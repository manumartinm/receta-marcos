import { NextResponse } from "next/server";
import { z } from "zod";

import { getOpenAIClient } from "@/lib/openai";
import type { Ingredient, OcrBatchResponse } from "@/lib/types";

const requestSchema = z.object({
  images: z
    .array(
      z.object({
        id: z.string().min(1),
        name: z.string().min(1),
        dataUrl: z.string().min(1),
      }),
    )
    .min(1),
});

const ocrOutputSchema = z.object({
  recipes: z.array(
    z.object({
      nombre_receta: z.string().min(1),
      ingredientes: z.array(
        z.object({
          nombre: z.string().min(1),
          cantidad: z.string().min(1),
          unidad: z.string().min(1),
        }),
      ),
    }),
  ),
  warnings: z.array(z.string()).default([]),
});

const ocrJsonSchema = {
  name: "ocr_recetas",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      recipes: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          properties: {
            nombre_receta: { type: "string" },
            ingredientes: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                properties: {
                  nombre: { type: "string" },
                  cantidad: { type: "string" },
                  unidad: { type: "string" },
                },
                required: ["nombre", "cantidad", "unidad"],
              },
            },
          },
          required: ["nombre_receta", "ingredientes"],
        },
      },
      warnings: {
        type: "array",
        items: { type: "string" },
      },
    },
    required: ["recipes", "warnings"],
  },
} as const;

function normalizeIngredient(ingredient: Ingredient): Ingredient {
  return {
    ...ingredient,
    nombre: ingredient.nombre.trim(),
    cantidad: ingredient.cantidad.trim(),
    unidad: ingredient.unidad.trim(),
  };
}

export async function POST(req: Request) {
  try {
    const body = requestSchema.parse(await req.json());
    const client = getOpenAIClient();
    const allRecipes: OcrBatchResponse["recipes"] = [];
    const allWarnings: string[] = [];

    for (const image of body.images) {
      const completion = await client.chat.completions.create({
        model: "gpt-4o",
        temperature: 0,
        messages: [
          {
            role: "system",
            content:
              "Eres un experto en lectura de recetas manuscritas. Extrae todas las recetas visibles de la imagen. " +
              "Para cada receta devuelve ingredientes con nombre, cantidad y unidad. " +
              "Si no hay unidad clara, usa 'ud'. Si no se lee cantidad, usa 'c/s'.",
          },
          {
            role: "user",
            content: [
              {
                type: "text",
                text:
                  "Extrae recetas e ingredientes de esta imagen manuscrita. " +
                  "Devuelve JSON estricto siguiendo el esquema.",
              },
              {
                type: "image_url",
                image_url: {
                  url: image.dataUrl,
                },
              },
            ],
          },
        ],
        response_format: {
          type: "json_schema",
          json_schema: ocrJsonSchema,
        },
      });

      const content = completion.choices[0]?.message?.content;
      if (!content) {
        allWarnings.push(`No se pudo leer contenido para ${image.name}.`);
        continue;
      }

      const parsed = ocrOutputSchema.parse(JSON.parse(content));
      allWarnings.push(...parsed.warnings.map((warning) => `${image.name}: ${warning}`));

      parsed.recipes.forEach((recipe) => {
        allRecipes.push({
          id: crypto.randomUUID(),
          nombre_receta: recipe.nombre_receta.trim(),
          sourceImageName: image.name,
          ingredientes: recipe.ingredientes.map((ingredient) =>
            normalizeIngredient({
              id: crypto.randomUUID(),
              nombre: ingredient.nombre,
              cantidad: ingredient.cantidad,
              unidad: ingredient.unidad,
            }),
          ),
        });
      });
    }

    return NextResponse.json<OcrBatchResponse>({
      recipes: allRecipes,
      warnings: allWarnings,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Payload invalido", details: error.issues },
        { status: 400 },
      );
    }

    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
