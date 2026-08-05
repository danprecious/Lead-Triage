import { RawLeadRow, CleanedLead } from '../types/lead';

// A basic set of common free email providers
const FREE_EMAIL_PROVIDERS = new Set([
  'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 
  'proton.me', 'icloud.com', 'aol.com', 'mail.com'
]);

/**
 * Checks if an email belongs to a corporate domain.
 */
export function isCorporateEmail(email: string): boolean {
  if (!email || !email.includes('@')) return false;
  const domain = email.split('@')[1].toLowerCase();
  return !FREE_EMAIL_PROVIDERS.has(domain);
}

/**
 * Extracts a normalized integer from messy budget strings.
 * Handles: "5,000/mo", "$6k/mo", "6k", "$6-8k"
 */
export function parseBudget(budgetStr?: string): number {
  if (!budgetStr) return 0;
  
  // Remove commas and dollar signs for easier regex matching
  const cleanedStr = budgetStr.replace(/[,$\s]/g, '').toLowerCase();
  
  // Match the first sequence of numbers, optionally followed by 'k'
  const match = cleanedStr.match(/(\d+)(k?)/);
  if (!match) return 0;

  let value = parseInt(match[1], 10);
  const isThousand = match[2] === 'k';

  if (isThousand) {
    value *= 1000;
  }
  
  return value;
}

/**
 * Extracts the lower bound of an employee count string.
 * Handles: "19+", "35-55", "20", "1"
 */
export function parseEmployees(empStr?: string): number {
  if (!empStr) return 0;
  
  const match = empStr.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 0;
}

/**
 * Main function to transform a RawLead into a CleanedLead
 */
export function cleanLeadData(rawLead: RawLeadRow): CleanedLead {
  return {
    ...rawLead,
    // THE FIX: Ignore the CSV's ID for React's internal tracking. 
    // Force a guaranteed unique UUID for every single row.
    id: crypto.randomUUID(), 
    
    email: rawLead.email?.toLowerCase().trim() || '',
    name: rawLead.name?.trim() || 'Unknown',
    
    is_corporate_email: isCorporateEmail(rawLead.email),
    parsed_budget: parseBudget(rawLead.monthly_budget),
    parsed_employees: parseEmployees(rawLead.employees),
  };
}