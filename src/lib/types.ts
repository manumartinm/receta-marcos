export type YesNo = "SI" | "NO";

export interface Ingredient {
  id: string;
  nombre: string;
  cantidad: string;
  unidad: string;
}

export interface AllergenMap {
  lacteos: boolean;
  crustaceos: boolean;
  huevo: boolean;
  pescados: boolean;
  cereales: boolean;
  altramuces: boolean;
  frutos_secos: boolean;
  apio: boolean;
  cacahuetes: boolean;
  sulfitos: boolean;
  moluscos: boolean;
  mostaza: boolean;
  soja: boolean;
  sesamo: boolean;
}

export interface RecipeStructuredData {
  titulo: string;
  tipo: string;
  raciones: number;
  temperatura_servicio: string;
  tecnica: string;
  tiempo_elaboracion: string;
  alergenos: AllergenMap;
  ingredientes: Ingredient[];
  proceso_elaboracion: string[];
  utensilios: string[];
  acabado_presentacion: string;
  imagen_plato?: string;
}

export interface OcrRecipe {
  id: string;
  nombre_receta: string;
  ingredientes: Ingredient[];
  sourceImageName: string;
}

export interface OcrBatchResponse {
  recipes: OcrRecipe[];
  warnings: string[];
}

export interface OcrBatchRequest {
  images: UploadedImage[];
}

export interface GenerateRecipeRequest {
  recipeName: string;
  ingredientes: Ingredient[];
}

export interface GenerateRecipeResponse {
  recipe: RecipeStructuredData;
}

export interface RecipeWithDishPhoto extends RecipeStructuredData {
  sourceImageName: string;
  dishPhotoName?: string;
}

export interface UploadedImage {
  id: string;
  name: string;
  dataUrl: string;
}
