"use client";

import { useMemo, useState } from "react";
import { Loader2 } from "lucide-react";

import { RecipeReview, type EditableOcrRecipe } from "@/components/recipe-review";
import { StepIndicator } from "@/components/step-indicator";
import { UploadZone } from "@/components/upload-zone";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { downloadBatchZip, downloadSinglePdf } from "@/lib/pdf-generator";
import type {
  GenerateRecipeResponse,
  OcrBatchResponse,
  RecipeWithDishPhoto,
  UploadedImage,
} from "@/lib/types";

const steps = ["Subida", "Revision", "PDF final"];

export default function Home() {
  const [currentStep, setCurrentStep] = useState(0);
  const [recipeImages, setRecipeImages] = useState<UploadedImage[]>([]);
  const [dishPhotos, setDishPhotos] = useState<UploadedImage[]>([]);
  const [ocrRecipes, setOcrRecipes] = useState<EditableOcrRecipe[]>([]);
  const [generatedRecipes, setGeneratedRecipes] = useState<RecipeWithDishPhoto[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isOcrLoading, setIsOcrLoading] = useState(false);
  const [isGeneratingLoading, setIsGeneratingLoading] = useState(false);
  const [isZipLoading, setIsZipLoading] = useState(false);

  const dishPhotoById = useMemo(
    () => new Map(dishPhotos.map((photo) => [photo.id, photo])),
    [dishPhotos],
  );

  const canRunOcr = recipeImages.length > 0 && !isOcrLoading;
  const canGenerateRecipes = ocrRecipes.length > 0 && !isGeneratingLoading;
  const canDownloadZip = generatedRecipes.length > 0 && !isZipLoading;

  const runOcr = async () => {
    setError(null);
    setWarnings([]);
    setIsOcrLoading(true);

    try {
      const response = await fetch("/api/ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ images: recipeImages }),
      });

      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.error ?? "Error al ejecutar OCR.");
      }

      const data = (await response.json()) as OcrBatchResponse;
      const editable: EditableOcrRecipe[] = data.recipes.map((recipe) => ({
        ...recipe,
        dishPhotoId: undefined,
      }));

      setOcrRecipes(editable);
      setWarnings(data.warnings);
      setCurrentStep(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setIsOcrLoading(false);
    }
  };

  const generateStructuredRecipes = async () => {
    setError(null);
    setIsGeneratingLoading(true);

    try {
      const responses = await Promise.all(
        ocrRecipes.map(async (recipe) => {
          const response = await fetch("/api/generate-recipe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              recipeName: recipe.nombre_receta,
              ingredientes: recipe.ingredientes,
            }),
          });

          if (!response.ok) {
            const payload = await response.json();
            throw new Error(payload.error ?? `Error generando ${recipe.nombre_receta}`);
          }

          const data = (await response.json()) as GenerateRecipeResponse;
          const dishPhoto = recipe.dishPhotoId
            ? dishPhotoById.get(recipe.dishPhotoId)
            : undefined;

          return {
            ...data.recipe,
            sourceImageName: recipe.sourceImageName,
            imagen_plato: dishPhoto?.dataUrl,
            dishPhotoName: dishPhoto?.name,
          } as RecipeWithDishPhoto;
        }),
      );

      setGeneratedRecipes(responses);
      setCurrentStep(2);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado.");
    } finally {
      setIsGeneratingLoading(false);
    }
  };

  const downloadAll = async () => {
    setIsZipLoading(true);
    try {
      await downloadBatchZip(generatedRecipes);
    } finally {
      setIsZipLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6">
      <StepIndicator currentStep={currentStep} steps={steps} />

      {error ? (
        <Card className="border-destructive">
          <CardContent className="pt-6 text-sm text-destructive">{error}</CardContent>
        </Card>
      ) : null}

      {warnings.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Avisos del OCR</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 text-sm">
            {warnings.map((warning, index) => (
              <p key={`${warning}-${index}`}>• {warning}</p>
            ))}
          </CardContent>
        </Card>
      ) : null}

      {currentStep === 0 ? (
        <div className="space-y-4">
          <UploadZone
            title="Recetas manuscritas (OCR)"
            description="Sube una o varias fotos con ingredientes manuscritos."
            files={recipeImages}
            onFilesChange={setRecipeImages}
          />

          <UploadZone
            title="Fotos del plato final"
            description="Estas imagenes se insertan en el PDF final (paso 4)."
            files={dishPhotos}
            onFilesChange={setDishPhotos}
          />

          <div className="flex justify-end">
            <Button onClick={runOcr} disabled={!canRunOcr}>
              {isOcrLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Extrayendo ingredientes...
                </>
              ) : (
                "Ejecutar OCR"
              )}
            </Button>
          </div>
        </div>
      ) : null}

      {currentStep === 1 ? (
        <div className="space-y-4">
          <RecipeReview recipes={ocrRecipes} dishPhotos={dishPhotos} onChange={setOcrRecipes} />
          <div className="flex flex-wrap justify-between gap-2">
            <Button variant="outline" onClick={() => setCurrentStep(0)}>
              Volver a subida
            </Button>
            <Button onClick={generateStructuredRecipes} disabled={!canGenerateRecipes}>
              {isGeneratingLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generando recetas...
                </>
              ) : (
                "Generar receta estructurada"
              )}
            </Button>
          </div>
        </div>
      ) : null}

      {currentStep === 2 ? (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recetas generadas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {generatedRecipes.map((recipe) => (
                <div key={`${recipe.titulo}-${recipe.sourceImageName}`} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-medium">{recipe.titulo}</p>
                      <p className="text-xs text-muted-foreground">
                        Fuente OCR: {recipe.sourceImageName}
                        {recipe.dishPhotoName ? ` · Foto: ${recipe.dishPhotoName}` : ""}
                      </p>
                    </div>
                    <Button size="sm" variant="outline" onClick={() => downloadSinglePdf(recipe)}>
                      Descargar PDF
                    </Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Ingredientes: {recipe.ingredientes.length} · Pasos:{" "}
                    {recipe.proceso_elaboracion.length}
                  </p>
                  <Separator />
                </div>
              ))}
            </CardContent>
          </Card>

          <div className="flex flex-wrap justify-between gap-2">
            <Button variant="outline" onClick={() => setCurrentStep(1)}>
              Volver a revision
            </Button>
            <Button onClick={downloadAll} disabled={!canDownloadZip}>
              {isZipLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generando ZIP...
                </>
              ) : (
                "Descargar lote ZIP"
              )}
            </Button>
          </div>
        </div>
      ) : null}
    </main>
  );
}
