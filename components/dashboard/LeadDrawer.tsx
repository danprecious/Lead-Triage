import { TriagedLead } from '@/types';
import { Badge } from '../ui/Badge';
import { X, Sparkles, Building2, UserCircle, Briefcase } from 'lucide-react';

interface LeadDrawerProps {
  lead: TriagedLead | null;
  isOpen: boolean;
  onClose: () => void;
}

export function LeadDrawer({ lead, isOpen, onClose }: LeadDrawerProps) {
  if (!lead) return null;

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-zinc-950/50 backdrop-blur-sm z-40 transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Drawer Panel */}
      <div 
        className={`fixed inset-y-0 right-0 w-[480px] bg-zinc-950 border-l border-zinc-800 z-50 transform transition-transform duration-200 ease-in-out flex flex-col ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-5 border-b border-zinc-800">
          <div>
            <h2 className="text-lg font-medium text-zinc-100 leading-tight">{lead.name}</h2>
            <p className="text-sm text-zinc-500 mt-0.5">{lead.email}</p>
          </div>
          <button onClick={onClose} className="p-1.5 text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 rounded-sm transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          
          {/* AI Analysis Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                <Sparkles className="w-3 h-3 text-emerald-400" /> AI Engine Analysis
              </h3>
              <Badge status={lead.status} />
            </div>
            
            <div className="bg-zinc-900/50 border border-zinc-800/50 p-4 rounded-sm text-sm text-zinc-300 leading-relaxed">
              {lead.reasoning}
            </div>

            <div className="grid grid-cols-2 gap-3 mt-3">
              <div className="border border-zinc-800 bg-zinc-900/30 p-3 rounded-sm">
                <div className="text-xs text-zinc-500 mb-1">Total Score</div>
                <div className="text-xl font-mono text-zinc-100">{lead.total_score}/100</div>
              </div>
              <div className="border border-zinc-800 bg-zinc-900/30 p-3 rounded-sm">
                <div className="text-xs text-zinc-500 mb-1">Tier & Quality</div>
                <div className="text-sm font-medium text-zinc-200">
                  {lead.is_corporate_email ? 'Corp Domain' : 'Personal Email'} • T{lead.normalized_title_tier}
                </div>
              </div>
            </div>
          </div>

          <hr className="border-zinc-800" />

          {/* Firmographics */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Firmographics</h3>
            
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <UserCircle className="w-4 h-4 text-zinc-500 mt-0.5" />
                <div>
                  <div className="text-zinc-200 font-medium">{lead.title}</div>
                  <div className="text-zinc-500 text-xs">Normalized Job Title</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Building2 className="w-4 h-4 text-zinc-500 mt-0.5" />
                <div>
                  <div className="text-zinc-200 font-medium">{lead.company || 'Not Provided'}</div>
                  <div className="text-zinc-500 text-xs">Company Name</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Briefcase className="w-4 h-4 text-zinc-500 mt-0.5" />
                <div>
                  <div className="text-zinc-200 font-medium">{lead.employees} Employees</div>
                  <div className="text-zinc-500 text-xs">Estimated Size</div>
                </div>
              </div>
            </div>
          </div>

          <hr className="border-zinc-800" />

          {/* Raw Source Data */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Raw Input Notes</h3>
            <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-sm text-sm text-zinc-400 font-mono whitespace-pre-wrap leading-relaxed">
              {lead.notes}
            </div>
          </div>

        </div>
      </div>
    </>
  );
}