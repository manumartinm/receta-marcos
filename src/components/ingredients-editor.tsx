"use client";

import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Ingredient } from "@/lib/types";

interface IngredientsEditorProps {
  ingredients: Ingredient[];
  onChange: (ingredients: Ingredient[]) => void;
}

export function IngredientsEditor({
  ingredients,
  onChange,
}: IngredientsEditorProps) {
  const updateIngredient = (
    ingredientId: string,
    key: keyof Omit<Ingredient, "id">,
    value: string,
  ) => {
    onChange(
      ingredients.map((ingredient) =>
        ingredient.id === ingredientId ? { ...ingredient, [key]: value } : ingredient,
      ),
    );
  };

  const removeIngredient = (ingredientId: string) => {
    onChange(ingredients.filter((ingredient) => ingredient.id !== ingredientId));
  };

  const addIngredient = () => {
    onChange([
      ...ingredients,
      {
        id: crypto.randomUUID(),
        nombre: "",
        cantidad: "",
        unidad: "",
      },
    ]);
  };

  return (
    <div className="space-y-3">
      {ingredients.map((ingredient) => (
        <div key={ingredient.id} className="grid gap-2 rounded-md border p-3 sm:grid-cols-12">
          <Input
            className="sm:col-span-6"
            value={ingredient.nombre}
            onChange={(event) =>
              updateIngredient(ingredient.id, "nombre", event.target.value)
            }
            placeholder="Ingrediente"
          />
          <Input
            className="sm:col-span-2"
            value={ingredient.cantidad}
            onChange={(event) =>
              updateIngredient(ingredient.id, "cantidad", event.target.value)
            }
            placeholder="Cantidad"
          />
          <Input
            className="sm:col-span-3"
            value={ingredient.unidad}
            onChange={(event) =>
              updateIngredient(ingredient.id, "unidad", event.target.value)
            }
            placeholder="Unidad"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="sm:col-span-1"
            onClick={() => removeIngredient(ingredient.id)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}

      <Button type="button" variant="outline" onClick={addIngredient}>
        <Plus className="mr-2 h-4 w-4" />
        Agregar ingrediente
      </Button>
    </div>
  );
}
