import { NextResponse } from "next/server";
import { z } from "zod";

import { getOpenAIClient } from "@/lib/openai";
import type { GenerateRecipeResponse, RecipeStructuredData } from "@/lib/types";

const ingredientInputSchema = z.object({
  id: z.string().optional(),
  nombre: z.string().min(1),
  cantidad: z.string().min(1),
  unidad: z.string().min(1),
});

const requestSchema = z.object({
  recipeName: z.string().min(1),
  ingredientes: z.array(ingredientInputSchema).min(1),
});

const responseSchema = z.object({
  titulo: z.string().min(1),
  tipo: z.string().min(1),
  raciones: z.number().int().positive(),
  temperatura_servicio: z.string().min(1),
  tecnica: z.string().min(1),
  tiempo_elaboracion: z.string().min(1),
  alergenos: z.object({
    lacteos: z.boolean(),
    crustaceos: z.boolean(),
    huevo: z.boolean(),
    pescados: z.boolean(),
    cereales: z.boolean(),
    altramuces: z.boolean(),
    frutos_secos: z.boolean(),
    apio: z.boolean(),
    cacahuetes: z.boolean(),
    sulfitos: z.boolean(),
    moluscos: z.boolean(),
    mostaza: z.boolean(),
    soja: z.boolean(),
    sesamo: z.boolean(),
  }),
  ingredientes: z.array(
    z.object({
      id: z.string().optional(),
      nombre: z.string().min(1),
      cantidad: z.string().min(1),
      unidad: z.string().min(1),
    }),
  ),
  proceso_elaboracion: z.array(z.string().min(1)).min(1),
  utensilios: z.array(z.string().min(1)).min(1),
  acabado_presentacion: z.string().min(1),
});

const recipeJsonSchema = {
  name: "structured_recipe",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      titulo: { type: "string" },
      tipo: { type: "string" },
      raciones: { type: "integer", minimum: 1 },
      temperatura_servicio: { type: "string" },
      tecnica: { type: "string" },
      tiempo_elaboracion: { type: "string" },
      alergenos: {
        type: "object",
        additionalProperties: false,
        properties: {
          lacteos: { type: "boolean" },
          crustaceos: { type: "boolean" },
          huevo: { type: "boolean" },
          pescados: { type: "boolean" },
          cereales: { type: "boolean" },
          altramuces: { type: "boolean" },
          frutos_secos: { type: "boolean" },
          apio: { type: "boolean" },
          cacahuetes: { type: "boolean" },
          sulfitos: { type: "boolean" },
          moluscos: { type: "boolean" },
          mostaza: { type: "boolean" },
          soja: { type: "boolean" },
          sesamo: { type: "boolean" },
        },
        required: [
          "lacteos",
          "crustaceos",
          "huevo",
          "pescados",
          "cereales",
          "altramuces",
          "frutos_secos",
          "apio",
          "cacahuetes",
          "sulfitos",
          "moluscos",
          "mostaza",
          "soja",
          "sesamo",
        ],
      },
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
      proceso_elaboracion: {
        type: "array",
        items: { type: "string" },
      },
      utensilios: {
        type: "array",
        items: { type: "string" },
      },
      acabado_presentacion: { type: "string" },
    },
    required: [
      "titulo",
      "tipo",
      "raciones",
      "temperatura_servicio",
      "tecnica",
      "tiempo_elaboracion",
      "alergenos",
      "ingredientes",
      "proceso_elaboracion",
      "utensilios",
      "acabado_presentacion",
    ],
  },
} as const;

export async function POST(req: Request) {
  try {
    const payload = requestSchema.parse(await req.json());
    const client = getOpenAIClient();

    const completion = await client.chat.completions.create({
      model: "gpt-4o",
      temperature: 0.2,
      messages: [
        {
          role: "system",
          content:
            "Eres un chef profesional. Crea una receta completa en espanol con formato tecnico de cocina " +
            "a partir del nombre e ingredientes. No inventes ingredientes adicionales principales.",
        },
        {
          role: "user",
          content:
            `Nombre de receta: ${payload.recipeName}\n` +
            `Ingredientes base (obligatorios): ${JSON.stringify(payload.ingredientes)}\n` +
            "Genera todos los campos con estilo como ficha profesional de cocina.",
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: recipeJsonSchema,
      },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      return NextResponse.json(
        { error: "OpenAI no devolvio contenido estructurado." },
        { status: 502 },
      );
    }

    const recipe = responseSchema.parse(JSON.parse(content));
    const normalized: RecipeStructuredData = {
      ...recipe,
      ingredientes: recipe.ingredientes.map((ingredient) => ({
        id: ingredient.id ?? crypto.randomUUID(),
        nombre: ingredient.nombre.trim(),
        cantidad: ingredient.cantidad.trim(),
        unidad: ingredient.unidad.trim(),
      })),
      proceso_elaboracion: recipe.proceso_elaboracion.map((step) => step.trim()),
      utensilios: recipe.utensilios.map((utensil) => utensil.trim()),
      acabado_presentacion: recipe.acabado_presentacion.trim(),
    };

    return NextResponse.json<GenerateRecipeResponse>({ recipe: normalized });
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
