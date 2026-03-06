"use client";

import JSZip from "jszip";
import { pdf } from "@react-pdf/renderer";

import { RecipePdfDocument } from "@/components/recipe-pdf";
import type { RecipeWithDishPhoto } from "@/lib/types";

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export async function generateRecipePdfBlob(recipe: RecipeWithDishPhoto) {
  return pdf(<RecipePdfDocument recipe={recipe} />).toBlob();
}

export async function downloadSinglePdf(recipe: RecipeWithDishPhoto) {
  const blob = await generateRecipePdfBlob(recipe);
  triggerDownload(blob, `${slugify(recipe.titulo || "receta")}.pdf`);
}

export async function downloadBatchZip(recipes: RecipeWithDishPhoto[]) {
  const zip = new JSZip();

  for (const recipe of recipes) {
    const blob = await generateRecipePdfBlob(recipe);
    zip.file(`${slugify(recipe.titulo || "receta")}.pdf`, blob);
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });
  triggerDownload(zipBlob, "recetas-escandallo.zip");
}
