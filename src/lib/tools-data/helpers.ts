import type { ToolDefinition } from "../tools-types";

export function buildPrivacyDefault(mode: ToolDefinition["processingMode"]): string {
  if (mode === "hybrid-ai") {
    return "Your PDF is parsed locally in your browser. Document text is sent to our secure AI endpoint only when you explicitly run cloud AI synthesis or translation—and never stored after completion.";
  }
  return "100% browser-based local processing: your files stay inside your device memory and are never uploaded to any external server.";
}

export function defineTool(
  input: Omit<ToolDefinition, "privacyNote"> & { privacyNote?: string }
): ToolDefinition {
  return {
    ...input,
    privacyNote: input.privacyNote ?? buildPrivacyDefault(input.processingMode),
  };
}
