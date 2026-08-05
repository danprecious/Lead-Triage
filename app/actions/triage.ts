// src/app/actions/triage.ts
'use server';

import { RawLeadRow, TriagedLead } from '@/types/lead';
import { cleanLeadData } from '@/lib/cleaner';
import { evaluateLeadsBatch } from '@/lib/ai';
import { finalizeLeadTriage } from '@/lib/scoring';

/**
 * Server Action: Processes a chunk of leads synchronously using Bulk AI Prompting
 */
export async function triageBatchAction(rawBatch: RawLeadRow[]): Promise<TriagedLead[]> {
  // 1. Deterministically clean all leads in the batch instantly
  const cleanedBatch = rawBatch.map(lead => cleanLeadData(lead));
  
  // 2. Send the ENTIRE batch to the LLM in a single network request
  // Returns a dictionary mapping lead IDs to their AI Evaluation
  const aiEvaluationsMap = await evaluateLeadsBatch(cleanedBatch);
  
  // 3. Score & combine the data
  const results = cleanedBatch.map(cleanedLead => {
    const aiEval = aiEvaluationsMap[cleanedLead.id];
    return finalizeLeadTriage(cleanedLead, aiEval);
  });

  return results;
}