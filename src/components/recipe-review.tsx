"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { IngredientsEditor } from "@/components/ingredients-editor";
import type { Ingredient, UploadedImage } from "@/lib/types";

export interface EditableOcrRecipe {
  id: string;
  nombre_receta: string;
  ingredientes: Ingredient[];
  sourceImageName: string;
  dishPhotoId?: string;
}

interface RecipeReviewProps {
  recipes: EditableOcrRecipe[];
  dishPhotos: UploadedImage[];
  onChange: (recipes: EditableOcrRecipe[]) => void;
}

export function RecipeReview({ recipes, dishPhotos, onChange }: RecipeReviewProps) {
  const updateRecipe = (
    recipeId: string,
    patch: Partial<Omit<EditableOcrRecipe, "id">>,
  ) => {
    onChange(
      recipes.map((recipe) =>
        recipe.id === recipeId ? { ...recipe, ...patch } : recipe,
      ),
    );
  };

  return (
    <div className="space-y-4">
      {recipes.map((recipe) => (
        <Card key={recipe.id}>
          <CardHeader className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle className="text-base">Receta detectada</CardTitle>
              <Badge variant="outline">{recipe.sourceImageName}</Badge>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Nombre de la receta</Label>
                <Input
                  value={recipe.nombre_receta}
                  onChange={(event) =>
                    updateRecipe(recipe.id, { nombre_receta: event.target.value })
                  }
                />
              </div>

              <div className="space-y-1">
                <Label>Foto del plato</Label>
                <Select
                  value={recipe.dishPhotoId ?? "none"}
                  onValueChange={(value) =>
                    updateRecipe(recipe.id, {
                      dishPhotoId: value === "none" ? undefined : value,
                    })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona una foto" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Sin foto asignada</SelectItem>
                    {dishPhotos.map((photo) => (
                      <SelectItem key={photo.id} value={photo.id}>
                        {photo.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <IngredientsEditor
              ingredients={recipe.ingredientes}
              onChange={(ingredients) => updateRecipe(recipe.id, { ingredientes: ingredients })}
            />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
