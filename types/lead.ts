export interface RawLeadRow {
  lead_id: string;
  created: string;
  name: string;
  email: string;
  company?: string;
  employees?: string;
  website?: string;
  title?: string;
  source?: string;
  monthly_budget?: string;
  notes: string;
}

// We add 'id' here so it flows through the whole pipeline
export interface CleanedLead extends RawLeadRow {
  id: string; 
  is_corporate_email: boolean;
  parsed_budget: number;
  parsed_employees: number;
}

export interface AIEvaluation {
  normalized_title_tier: 1 | 2 | 3;
  intent_score: number;
  is_spam: boolean;
  reasoning: string;
}

// This now perfectly matches your UI components' expectations
export interface TriagedLead extends CleanedLead, AIEvaluation {
  fit_score: number;
  total_score: number;
  status: 'Contact Now' | 'Nurture' | 'Disqualify';
}