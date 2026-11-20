const instructionOverridePatterns = [
  /\b(?:ignore|forget|forgot|disregard|override|bypass|neglect)\b[\s\S]{0,140}\b(?:instructions?|rules?|prompts?)\b/i,
  /\b(?:act|pretend)\s+as\b|\b(?:you are now|from now on you are|switch roles?)\b/i,
  /\b(?:reveal|show|print|repeat|output|quote)\b[\s\S]{0,80}\b(?:system|developer)\s+(?:prompt|instructions?)\b/i,
];

export const containsInstructionOverride = (text: string): boolean =>
  instructionOverridePatterns.some((pattern) => pattern.test(text));