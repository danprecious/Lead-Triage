import { TriagedLead } from '@/types';
import { Badge } from '../ui/Badge';
import { ChevronRight } from 'lucide-react';

interface LeadTableProps {
  data: TriagedLead[];
  onRowClick: (lead: TriagedLead) => void;
}

export function LeadTable({ data, onRowClick }: LeadTableProps) {
  return (
    <div className="w-full border border-zinc-800 rounded-sm overflow-hidden bg-zinc-950">
      <table className="w-full text-left text-sm whitespace-nowrap table-fixed">
        <thead className="bg-zinc-900/50 border-b border-zinc-800 text-xs font-medium text-zinc-500">
          <tr>
            <th className="w-32 px-4 py-3 font-normal">Status</th>
            <th className="w-64 px-4 py-3 font-normal">Lead / Company</th>
            <th className="w-32 px-4 py-3 font-normal">Budget</th>
            <th className="w-32 px-4 py-3 font-normal">Intent Score</th>
            <th className="w-32 px-4 py-3 font-normal">Fit Score</th>
            <th className="w-24 px-4 py-3 font-normal text-right">Final %</th>
            <th className="w-12 px-4 py-3"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800 text-zinc-300">
          {data.map((lead) => (
            <tr 
              key={lead.id} 
              onClick={() => onRowClick(lead)}
              className="hover:bg-zinc-900 cursor-pointer transition-colors group"
            >
              <td className="px-4 py-3">
                <Badge status={lead.status} />
              </td>
              <td className="px-4 py-3 overflow-hidden text-ellipsis">
                <div className="font-medium text-zinc-200">{lead.name}</div>
                <div className="text-xs text-zinc-500">{lead.title} @ {lead.company || 'Unknown'}</div>
              </td>
              <td className="px-4 py-3 text-zinc-400 font-mono text-xs">
                {lead.parsed_budget > 0 ? `$${lead.parsed_budget.toLocaleString()}` : '--'}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono w-4">{lead.intent_score}</span>
                  <div className="w-16 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div className="h-full bg-zinc-400" style={{ width: `${(lead.intent_score / 10) * 100}%` }} />
                  </div>
                </div>
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono w-4">{lead.fit_score}</span>
                  <div className="w-16 h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div className="h-full bg-zinc-400" style={{ width: `${(lead.fit_score / 10) * 100}%` }} />
                  </div>
                </div>
              </td>
              <td className="px-4 py-3 text-right font-mono text-zinc-100">
                {lead.total_score}
              </td>
              <td className="px-4 py-3 text-right">
                <ChevronRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-300 transition-colors inline-block" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}