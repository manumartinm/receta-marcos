# Escandallo Recetas (Next.js + OpenAI)

Aplicacion para automatizar el flujo de escandallo:

1. Subes imagenes manuscritas con ingredientes (batch).
2. OCR con OpenAI Vision para extraer receta + ingredientes.
3. Generacion de receta estructurada (estilo ficha tecnica).
4. Generacion de PDF final (estilo paso_4) con foto del plato.
5. Descarga individual o lote ZIP.

## Stack

- Next.js 16 (App Router) + TypeScript
- Tailwind + shadcn/ui
- OpenAI API (`gpt-4o`)
- `@react-pdf/renderer` para PDF
- `react-dropzone` para subida en lote
- `jszip` para descarga batch

## Flujo UI

- Paso 1: Subida de imagenes
  - Zona A: recetas manuscritas (OCR)
  - Zona B: fotos del plato final (se insertan en PDF)
- Paso 2: Revision OCR
  - Editar nombre receta e ingredientes
  - Asignar foto del plato a cada receta
- Paso 3: Generacion y descarga
  - Generar receta estructurada
  - Descargar PDF individual o ZIP

## Variables de entorno

Crea `.env.local`:

```bash
OPENAI_API_KEY=tu_api_key
```

Tambien tienes `.env.example` como referencia.

## Desarrollo local

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Endpoints

- `POST /api/ocr`
  - Input: `{ images: [{ id, name, dataUrl }] }`
  - Output: recetas detectadas con ingredientes
- `POST /api/generate-recipe`
  - Input: `{ recipeName, ingredientes }`
  - Output: receta completa estructurada

## Despliegue en Vercel

Si este repo contiene mas carpetas, configura en Vercel:

- **Root Directory**: `escandallo-app`
- **Framework Preset**: Next.js
- **Build Command**: `npm run build` (default)
- **Install Command**: `npm install` (default)

Y en Variables de entorno del proyecto:

- `OPENAI_API_KEY`

Luego deploy normal en Vercel.

## Verificacion realizada

```bash
npm run lint
npm run build
```

Ambos comandos pasan correctamente.
