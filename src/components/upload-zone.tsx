"use client";

import { useCallback } from "react";
import Image from "next/image";
import { UploadCloud, X } from "lucide-react";
import { useDropzone } from "react-dropzone";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { UploadedImage } from "@/lib/types";

interface UploadZoneProps {
  title: string;
  description: string;
  files: UploadedImage[];
  onFilesChange: (files: UploadedImage[]) => void;
}

async function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function UploadZone({
  title,
  description,
  files,
  onFilesChange,
}: UploadZoneProps) {
  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const mapped = await Promise.all(
        acceptedFiles.map(async (file) => ({
          id: crypto.randomUUID(),
          name: file.name,
          dataUrl: await fileToDataUrl(file),
        })),
      );

      onFilesChange([...files, ...mapped]);
    },
    [files, onFilesChange],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".webp"],
    },
    multiple: true,
    onDrop,
  });

  const removeFile = (id: string) => {
    onFilesChange(files.filter((file) => file.id !== id));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
        <p className="text-sm text-muted-foreground">{description}</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          {...getRootProps()}
          className={`cursor-pointer rounded-xl border border-dashed p-8 text-center transition ${
            isDragActive
              ? "border-primary bg-primary/5"
              : "border-muted-foreground/30 hover:bg-muted/50"
          }`}
        >
          <input {...getInputProps()} />
          <div className="mx-auto mb-3 flex w-fit rounded-full bg-muted p-3">
            <UploadCloud className="h-5 w-5" />
          </div>
          <p className="font-medium">
            {isDragActive
              ? "Suelta aqui las imagenes..."
              : "Arrastra imagenes o haz click para subir"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Formatos: JPG, PNG, WEBP
          </p>
        </div>

        {files.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {files.map((file) => (
              <div
                key={file.id}
                className="relative overflow-hidden rounded-lg border bg-card"
              >
                <div className="relative h-32 w-full">
                  <Image
                    src={file.dataUrl}
                    alt={file.name}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 p-2">
                  <p className="truncate text-xs">{file.name}</p>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7"
                    onClick={() => removeFile(file.id)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
