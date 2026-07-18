import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getScoreVisualProperties(score: number) {
  const cleanScore = Math.min(100, Math.max(0, score));
  if (cleanScore < 40) {
    return { strokeColor: "#E4574A", labelText: "LOW FEASIBILITY" };
  } else if (cleanScore < 70) {
    return { strokeColor: "#C9A24B", labelText: "MEDIUM FEASIBILITY" };
  }
  return { strokeColor: "#C9A24B", labelText: "HIGH FEASIBILITY" };
}
