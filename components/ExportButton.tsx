"use client";

import { useState } from "react";
import { Download, FileText, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { downloadTextExport, exportStudyPackPdf } from "@/lib/exportPdf";
import { recordStudyPackExport } from "@/lib/storage";
import type { StudyPack } from "@/lib/types";

interface ExportButtonProps {
  pack: StudyPack;
  onExport?: (message: string) => void;
}

export function ExportButton({ pack, onExport }: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  async function exportPdf() {
    setIsExporting(true);

    try {
      const exported = exportStudyPackPdf(pack);
      recordStudyPackExport(pack, "pdf");
      onExport?.(`Exported ${exported.fileName}`);
    } catch {
      const exported = downloadTextExport(pack);
      recordStudyPackExport(pack, "txt");
      onExport?.(`PDF export failed. Downloaded ${exported.fileName} instead.`);
    } finally {
      setIsExporting(false);
    }
  }

  function exportText() {
    const exported = downloadTextExport(pack);
    recordStudyPackExport(pack, "txt");
    onExport?.(`Exported ${exported.fileName}`);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <motion.button
        type="button"
        onClick={exportPdf}
        disabled={isExporting}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/8 px-4 py-2 text-sm font-bold text-zinc-100 transition hover:border-teal-300/40 hover:bg-teal-300/10 disabled:text-zinc-500"
      >
        {isExporting ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <Download size={16} />
        )}
        {isExporting ? "Exporting..." : "Export PDF"}
      </motion.button>
      <motion.button
        type="button"
        onClick={exportText}
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.97 }}
        className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/8 px-4 py-2 text-sm font-bold text-zinc-100 transition hover:border-orange-200/40 hover:bg-orange-300/10"
      >
        <FileText size={16} />
        Export TXT
      </motion.button>
    </div>
  );
}
