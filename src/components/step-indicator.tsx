import { Check } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface StepIndicatorProps {
  currentStep: number;
  steps: string[];
}

export function StepIndicator({ currentStep, steps }: StepIndicatorProps) {
  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold">Escandallo inteligente</h2>
        <Badge variant="secondary">
          Paso {currentStep + 1}/{steps.length}
        </Badge>
      </div>
      <Progress value={progress} />
      <div className="grid gap-2 sm:grid-cols-3">
        {steps.map((step, index) => {
          const done = index < currentStep;
          const active = index === currentStep;
          return (
            <div
              key={step}
              className={`flex items-center gap-2 rounded-md border p-2 text-sm ${
                active ? "border-primary bg-primary/5" : ""
              }`}
            >
              <span
                className={`inline-flex h-5 w-5 items-center justify-center rounded-full border text-xs ${
                  done ? "border-primary bg-primary text-primary-foreground" : ""
                }`}
              >
                {done ? <Check className="h-3 w-3" /> : index + 1}
              </span>
              <span>{step}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
