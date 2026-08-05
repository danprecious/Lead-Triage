import { TriagedLead } from '@/types';

export function DashboardStats({ data }: { data: TriagedLead[] }) {
  const stats = [
    { label: "Total Processed", value: data.length, color: "text-zinc-100" },
    { label: "Contact Now", value: data.filter(d => d.status === 'Contact Now').length, color: "text-emerald-400" },
    { label: "Nurture", value: data.filter(d => d.status === 'Nurture').length, color: "text-amber-400" },
    { label: "Disqualified", value: data.filter(d => d.status === 'Disqualify').length, color: "text-zinc-500" },
  ];

  return (
    <div className="grid grid-cols-4 gap-4 mb-6">
      {stats.map((stat, i) => (
        <div key={i} className="bg-zinc-900 border border-zinc-800 p-4 rounded-sm flex flex-col">
          <span className="text-xs font-medium text-zinc-500 mb-1">{stat.label}</span>
          <span className={`text-2xl font-semibold ${stat.color}`}>{stat.value}</span>
        </div>
      ))}
    </div>
  );
}