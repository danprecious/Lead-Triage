import { Search, Filter, ArrowUpDown, Download } from 'lucide-react';

interface DashboardControlsProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  statusFilter: string | null;
  setStatusFilter: (status: string | null) => void;
  sortOrder: 'desc' | 'asc';
  setSortOrder: (order: 'desc' | 'asc') => void;
  onExport: () => void;
}

export function DashboardControls({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  sortOrder,
  setSortOrder,
  onExport
}: DashboardControlsProps) {
  
  // Cycle through filter states: All -> Contact Now -> Nurture -> Disqualify
  const handleFilterClick = () => {
    if (!statusFilter) setStatusFilter('Contact Now');
    else if (statusFilter === 'Contact Now') setStatusFilter('Nurture');
    else if (statusFilter === 'Nurture') setStatusFilter('Disqualify');
    else setStatusFilter(null);
  };

  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input 
            type="text" 
            placeholder="Search leads..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 text-zinc-200 text-sm rounded-sm pl-9 pr-4 py-2 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 w-64 placeholder:text-zinc-600 transition-all"
          />
        </div>

        {/* Status Filter Toggle */}
        <button 
          onClick={handleFilterClick}
          className={`flex items-center gap-2 px-3 py-2 text-sm border rounded-sm transition-colors ${
            statusFilter ? 'bg-zinc-800 border-zinc-700 text-zinc-100' : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-300 hover:bg-zinc-800'
          }`}
        >
          <Filter className="w-4 h-4" /> 
          {statusFilter ? `Status: ${statusFilter}` : 'All Statuses'}
        </button>

        {/* Sort Toggle */}
        <button 
          onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
          className="flex items-center gap-2 px-3 py-2 text-sm border border-zinc-800 bg-zinc-900 rounded-sm text-zinc-400 hover:text-zinc-300 hover:bg-zinc-800 transition-colors"
        >
          <ArrowUpDown className="w-4 h-4" /> 
          Sort by Score ({sortOrder === 'desc' ? 'High-Low' : 'Low-High'})
        </button>
      </div>

      {/* Export CSV Button */}
      <button 
        onClick={onExport}
        className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-zinc-100 text-zinc-900 rounded-sm hover:bg-white transition-colors"
      >
        <Download className="w-4 h-4" /> Export CSV
      </button>
    </div>
  );
}