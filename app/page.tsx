"use client";

import { useState, useMemo } from "react";
import Papa from "papaparse";
import { UploadView } from "@/components/views/UploadView";
import { ProcessingView } from "@/components/views/ProcessingView";
import { DashboardStats } from "@/components/dashboard/DashboardStats";
import { DashboardControls } from "@/components/dashboard/DashboardControls";
import { LeadTable } from "@/components/dashboard/LeadTable";
import { LeadDrawer } from "@/components/dashboard/LeadDrawer";
import { RawLeadRow, TriagedLead } from "@/types/lead";
import { triageBatchAction } from "@/app/actions/triage";

type AppState = "upload" | "processing" | "results";

export default function LeadTriageDashboard() {
  const [appState, setAppState] = useState<AppState>("upload");
  const [selectedLead, setSelectedLead] = useState<TriagedLead | null>(null);

  // Real Data State
  const [triagedLeads, setTriagedLeads] = useState<TriagedLead[]>([]);

  // Real Progress State
  const [progress, setProgress] = useState({
    currentBatch: 0,
    totalBatches: 0,
    processedCount: 0,
    totalCount: 0,
  });

  // --- NEW: Dashboard Control States ---
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  // --- NEW: Computed Data for the Table ---
  const displayLeads = useMemo(() => {
    let result = [...triagedLeads];

    // 1. Apply Search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (lead) =>
          lead.name.toLowerCase().includes(q) ||
          (lead.company && lead.company.toLowerCase().includes(q)) ||
          lead.email.toLowerCase().includes(q)
      );
    }

    // 2. Apply Status Filter
    if (statusFilter) {
      result = result.filter((lead) => lead.status === statusFilter);
    }

    // 3. Apply Sorting by Total Score
    result.sort((a, b) => {
      if (sortOrder === "desc") {
        return b.total_score - a.total_score;
      }
      return a.total_score - b.total_score;
    });

    return result;
  }, [triagedLeads, searchQuery, statusFilter, sortOrder]);

  /**
   * 1. Parses the CSV instantly in the browser
   */
  const handleFileUpload = (file: File) => {
    Papa.parse<RawLeadRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rawData = results.data;
        setAppState("processing");
        processLeadsInBatches(rawData);
      },
      error: (error) => {
        console.error("CSV Parse Error:", error);
        alert("Failed to parse CSV. Please check the format.");
      },
    });
  };

  /**
   * 2. The Client-Batched Engine (Prevents Serverless Timeouts)
   */
  const processLeadsInBatches = async (rawLeads: RawLeadRow[]) => {
    const BATCH_SIZE = 15;
    const totalBatches = Math.ceil(rawLeads.length / BATCH_SIZE);

    setProgress({
      currentBatch: 0,
      totalBatches,
      processedCount: 0,
      totalCount: rawLeads.length,
    });

    let allProcessed: TriagedLead[] = [];

    for (let i = 0; i < rawLeads.length; i += BATCH_SIZE) {
      const chunk = rawLeads.slice(i, i + BATCH_SIZE);
      const currentBatchNumber = Math.floor(i / BATCH_SIZE) + 1;

      // Update UI to show current batch starting
      setProgress((prev) => ({ ...prev, currentBatch: currentBatchNumber }));

      try {
        // Send batch to the Server Action (AI Engine)
        const processedChunk = await triageBatchAction(chunk);
        allProcessed = [...allProcessed, ...processedChunk];

        // Update UI with completed batch stats
        setTriagedLeads(allProcessed);
        setProgress((prev) => ({
          ...prev,
          processedCount: allProcessed.length,
        }));
      } catch (error) {
        console.error(`Error processing batch ${currentBatchNumber}:`, error);
      }
    }

    // Processing complete, move to results!
    setAppState("results");
  };

  // --- NEW: Export Function ---
  const handleExportCSV = () => {
    const csv = Papa.unparse(
      displayLeads.map((lead) => ({
        Lead_ID: lead.lead_id,
        Name: lead.name,
        Company: lead.company || "N/A",
        Email: lead.email,
        Final_Score: lead.total_score,
        Status: lead.status,
        Intent_Score: lead.intent_score,
        Fit_Score: lead.fit_score,
        AI_Reasoning: lead.reasoning,
      }))
    );

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "triaged_leads_export.csv");
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-300 font-sans selection:bg-zinc-800">
      {/* Global Header */}
      <header className="h-14 border-b border-zinc-800 bg-zinc-950 flex items-center px-6 sticky top-0 z-30">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-zinc-100 rounded-sm"></div>
          <h1 className="text-sm font-semibold text-zinc-100 tracking-tight">
            Acme AI Triage
          </h1>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {appState === "upload" && (
          <UploadView onFileSelect={handleFileUpload} />
        )}

        {appState === "processing" && <ProcessingView progress={progress} />}

        {appState === "results" && (
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <div className="mb-8">
              <h1 className="text-xl font-medium text-zinc-100 tracking-tight mb-1">
                Triage Results
              </h1>
              <p className="text-sm text-zinc-500">
                Processed {triagedLeads.length} leads successfully.
              </p>
            </div>

            <DashboardStats data={triagedLeads} />
            
            <DashboardControls
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              sortOrder={sortOrder}
              setSortOrder={setSortOrder}
              onExport={handleExportCSV}
            />
            
            <LeadTable
              data={displayLeads}
              onRowClick={(lead) => setSelectedLead(lead)}
            />
          </div>
        )}
      </main>

      {/* Drawer Portal */}
      <LeadDrawer
        lead={selectedLead}
        isOpen={selectedLead !== null}
        onClose={() => setSelectedLead(null)}
      />
    </div>
  );
}