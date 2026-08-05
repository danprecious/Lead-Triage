// src/lib/scoring.ts
import { CleanedLead, AIEvaluation, TriagedLead } from '../types/lead';

/**
 * Calculates a deterministic Fit Score (1-10) based on firmographic facts.
 */
export function calculateFitScore(lead: CleanedLead, aiEval: AIEvaluation): number {
  let score = 0;

  // 1. Title Authority (Max 3.5 points)
  if (aiEval.normalized_title_tier === 1) {
    score += 3.5; // Decision maker (Owner, VP, C-Level, Head of)
  } else if (aiEval.normalized_title_tier === 2) {
    score += 2.0; // Influencer / Manager
  } else {
    score += 0.0; // Student / Intern / Individual Contributor
  }

  // 2. Monthly Budget Capacity (Max 3.5 points)
  if (lead.parsed_budget >= 5000) {
    score += 3.5;
  } else if (lead.parsed_budget >= 2000) {
    score += 2.5;
  } else if (lead.parsed_budget > 0) {
    score += 1.5;
  }

  // 3. Email Domain Trust (Max 1.5 points)
  if (lead.is_corporate_email) {
    score += 1.5;
  }

  // 4. Company Scale / Employee Count (Max 1.5 points)
  if (lead.parsed_employees >= 20) {
    score += 1.5;
  } else if (lead.parsed_employees >= 5) {
    score += 1.0;
  } else if (lead.parsed_employees > 0) {
    score += 0.5;
  }

  // Round and clamp between 1 and 10
  return Math.min(10, Math.max(1, Math.round(score)));
}

/**
 * Calculates the weighted Total Score (0-100%).
 * Intent is weighted at 60%, Fit is weighted at 40%.
 */
export function calculateTotalScore(fitScore: number, intentScore: number): number {
  const weighted = (intentScore * 0.6) + (fitScore * 0.4);
  return Math.round(weighted * 10); // Scale to 100
}

/**
 * Determines the final triage status based on strict rules.
 */
export function determineStatus(
  lead: CleanedLead, 
  aiEval: AIEvaluation, 
  fitScore: number
): 'Contact Now' | 'Nurture' | 'Disqualify' {
  // Hard Disqualification Rules (Zero-tolerance)
  if (aiEval.is_spam) return 'Disqualify';
  if (aiEval.normalized_title_tier === 3 && lead.parsed_budget === 0) return 'Disqualify';

  const intent = aiEval.intent_score;

  // High Fit + High Intent -> Immediate Sales Outreach
  if (fitScore >= 6 && intent >= 6) {
    return 'Contact Now';
  }

  // Low Fit + Low Intent -> Filter out
  if (fitScore <= 3 && intent <= 3) {
    return 'Disqualify';
  }

  // Mixed Signals (e.g., High Intent + Low Budget, or High Fit + Browsing) -> Marketing Nurture
  return 'Nurture';
}

/**
 * Master function to combine Cleaned Data + AI Output into a complete Triaged Lead.
 */
export function finalizeLeadTriage(lead: CleanedLead, aiEval: AIEvaluation): TriagedLead {
  const fit_score = calculateFitScore(lead, aiEval);
  const total_score = calculateTotalScore(fit_score, aiEval.intent_score);
  const status = determineStatus(lead, aiEval, fit_score);

  return {
    ...lead,
    ...aiEval,
    fit_score,
    total_score,
    status,
  };
}