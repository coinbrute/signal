export interface RoundScoreInput {
  elapsedSeconds: number;
  safeReveals: number;
  flagPlacements: number;
  correctFlags: number;
  hintsUsed: number;
}

export function calculateAccuracy(input: RoundScoreInput): number {
  const totalActions = input.safeReveals + input.flagPlacements + input.hintsUsed;
  if (totalActions <= 0) {
    return 1;
  }

  const successfulActions = input.safeReveals + input.correctFlags;
  const rawAccuracy = successfulActions / totalActions;
  return Math.max(0, Math.min(1, rawAccuracy));
}

export function calculateRoundScore(input: RoundScoreInput): number {
  const accuracy = calculateAccuracy(input);
  const timePenalty = Math.floor(Math.max(0, input.elapsedSeconds) * 8);
  const hintPenalty = input.hintsUsed * 120;
  const accuracyBonus = Math.round(accuracy * 400);
  const baseScore = 1000;

  return Math.max(100, baseScore + accuracyBonus - timePenalty - hintPenalty);
}
