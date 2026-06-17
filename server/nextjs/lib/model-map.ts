export type ModelPreference = "default" | "fast" | "deep";

const MODEL_MAP: Record<ModelPreference, string> = {
  default: "@preset/mibyan-41",
  fast: "@preset/mibyan-41-fast",
  deep: "@preset/mibyan-41-deep",
};

export function resolveModelId(selectedModel: string, modelId?: string) {
  if (modelId?.trim()) return modelId.trim();
  if (selectedModel in MODEL_MAP) {
    return MODEL_MAP[selectedModel as ModelPreference];
  }
  return MODEL_MAP.default;
}
