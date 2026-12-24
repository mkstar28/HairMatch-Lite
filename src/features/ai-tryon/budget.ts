/**
 * Pure server-side credit & budget policy helpers.
 * Used both by unit tests (in-memory simulation) and API route formatting.
 */

export interface GenerationLimitCheckInput {
  isAuthenticated: boolean;
  isEmailVerified: boolean;
  consentAccepted: boolean;
  generationsDisabled: boolean;
  userCredits: number;
  dailyGlobalCount: number;
  dailyGlobalLimit: number;
  monthlySpendInr: number;
  monthlyBudgetInr: number;
  estimatedCostInr: number;
}

export type GenerationBlockReason =
  | "unauthenticated"
  | "email_unverified"
  | "missing_consent"
  | "disabled"
  | "insufficient_credits"
  | "daily_limit_reached"
  | "monthly_budget_exhausted";

export function checkGenerationEligibility(
  input: GenerationLimitCheckInput
): { allowed: true } | { allowed: false; reason: GenerationBlockReason } {
  if (!input.isAuthenticated) {
    return { allowed: false, reason: "unauthenticated" };
  }
  if (!input.isEmailVerified) {
    return { allowed: false, reason: "email_unverified" };
  }
  if (!input.consentAccepted) {
    return { allowed: false, reason: "missing_consent" };
  }
  if (input.generationsDisabled) {
    return { allowed: false, reason: "disabled" };
  }
  if (input.userCredits < 1) {
    return { allowed: false, reason: "insufficient_credits" };
  }
  if (input.dailyGlobalCount >= input.dailyGlobalLimit) {
    return { allowed: false, reason: "daily_limit_reached" };
  }
  if (
    input.monthlySpendInr + input.estimatedCostInr >
    input.monthlyBudgetInr
  ) {
    return { allowed: false, reason: "monthly_budget_exhausted" };
  }
  return { allowed: true };
}

/**
 * Computes conservative average cost per successful preview,
 * including failed provider attempts in total cost.
 */
export function calculateAverageCostPerSuccess(
  totalProviderCostInr: number,
  successfulGenerations: number
): number {
  if (successfulGenerations <= 0) return 0;
  return Number((totalProviderCostInr / successfulGenerations).toFixed(2));
}

export function calculatePercentage(numerator: number, denominator: number): number {
  if (denominator <= 0 || numerator <= 0) return 0;
  return Number(((numerator / denominator) * 100).toFixed(1));
}
