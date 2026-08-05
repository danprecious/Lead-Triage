import { UploadCloud, FileText, Download } from 'lucide-react';
import { Button } from '../ui/Button';
import { useRef, useState } from 'react';

export function UploadView({ onFileSelect }: { onFileSelect: (file: File) => void }) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Handles manual selection via the button
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  // --- Drag and Drop Handlers ---
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault(); // Stops the browser from opening the file
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      // Basic check to ensure it's a CSV
      if (file.type === "text/csv" || file.name.endsWith('.csv')) {
        onFileSelect(file);
      } else {
        alert("Please upload a valid .csv file.");
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-[calc(100vh-100px)] w-full max-w-2xl mx-auto">
      {/* 
        Attach the drag handlers to this container. 
        We also change the border/bg color dynamically if isDragging is true.
      */}
      <div 
        onDragOver={handleDragOver}
        onDragEnter={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`w-full p-8 border border-dashed rounded-lg text-center transition-all duration-200 ${
          isDragging 
            ? 'border-emerald-500 bg-emerald-500/10' 
            : 'border-zinc-700 bg-zinc-900/50 hover:bg-zinc-900/80'
        }`}
      >
        <div className={`mx-auto w-12 h-12 flex items-center justify-center rounded-full mb-4 transition-colors ${
          isDragging ? 'bg-emerald-500/20' : 'bg-zinc-800'
        }`}>
          <UploadCloud className={`w-5 h-5 ${isDragging ? 'text-emerald-400' : 'text-zinc-400'}`} />
        </div>
        
        <h2 className="text-lg font-medium text-zinc-100 mb-2">
          {isDragging ? 'Drop CSV here...' : 'Upload Raw Leads CSV'}
        </h2>
        
        <p className="text-sm text-zinc-400 mb-6 max-w-sm mx-auto">
          Upload your unstructured lead data. The AI engine will parse firmographics, score intent, and assign triage status automatically.
        </p>
        
        <div className="flex items-center justify-center gap-3">
          <Button variant="outline" size="sm" onClick={(e) => e.stopPropagation()}>
            <Download className="w-4 h-4 mr-2" /> Sample CSV
          </Button>
          
          <input 
            type="file" 
            accept=".csv"
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileChange}
          />
          <Button onClick={() => fileInputRef.current?.click()}>
            Select File
          </Button>
        </div>
      </div>

      <div className="mt-8 w-full">
        <h3 className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-3">Required Columns</h3>
        <div className="grid grid-cols-2 gap-2 text-sm text-zinc-400">
          <div className="flex items-center gap-2"><FileText className="w-3 h-3 text-zinc-600"/> Name or Full_Name</div>
          <div className="flex items-center gap-2"><FileText className="w-3 h-3 text-zinc-600"/> Email</div>
          <div className="flex items-center gap-2"><FileText className="w-3 h-3 text-zinc-600"/> Company_Name (Optional)</div>
          <div className="flex items-center gap-2"><FileText className="w-3 h-3 text-zinc-600"/> Notes / Raw_Text</div>
        </div>
      </div>
    </div>
  );
}