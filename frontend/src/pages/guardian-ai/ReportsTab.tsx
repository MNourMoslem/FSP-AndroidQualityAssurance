import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  ScanSearch,
  History,
  Cpu,
  Sparkles,
  AlertTriangle,
  ChevronDown,
  CheckCircle2,
} from "lucide-react";
import type { AnalysisRecord } from "../../services/api";

interface Props {
  selectedReport: AnalysisRecord | null;
}

export default function ReportsTab({ selectedReport }: Props) {
  const navigate = useNavigate();
  const [expandedFinding, setExpandedFinding] = useState<number | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>('all');

  useEffect(() => {
    setExpandedFinding(null);
    setFilterSeverity('all');
  }, [selectedReport]);

  if (!selectedReport) {
    return (
      <div className="w-full rounded-2xl bg-[#1A1D24] border border-[#2B303B] p-8 shadow-2xl relative overflow-hidden animate-in fade-in duration-500">
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <div className="h-16 w-16 rounded-2xl bg-[#202830] border border-[#2B303B] flex items-center justify-center">
            <ScanSearch className="h-8 w-8 text-[#4B5563]" strokeWidth={1.5} />
          </div>
          <p className="text-white font-semibold text-lg">Görüntülenecek rapor yok</p>
          <p className="text-[#8B98AB] text-sm text-center max-w-xs">
            Bir analiz çalıştırın veya Geçmiş Taramalar sekmesinden bir rapor seçin.
          </p>
          <button
            onClick={() => navigate("/guardian-ai/past-scan")}
            className="mt-2 bg-[#2A3141] hover:bg-[#374151] border border-[#374151] text-white font-semibold px-6 py-2.5 rounded-lg flex items-center gap-2 transition-all text-sm"
          >
            <History className="h-4 w-4" strokeWidth={2} />
            Geçmiş Taramaları Gör
          </button>
        </div>
      </div>
    );
  }

  const findings = selectedReport.findings;
  const criticalCount = findings.filter(
    f => f.report_structured?.severity === 'Yüksek' || f.report_structured?.severity === 'Ölümcül'
  ).length;
  const analysisDate = new Date(selectedReport.createdAt).toLocaleDateString('tr-TR', { day: '2-digit', month: 'long', year: 'numeric' });

  const SEV_ORDER: Record<string, number> = { 'Ölümcül': 0, 'Yüksek': 1, 'Orta': 2, 'Düşük': 3, 'Bilinmiyor': 4, '': 5 };
  const sortedFindings = [...findings].sort((a, b) => {
    const sa = a.report_structured?.severity ?? '';
    const sb = b.report_structured?.severity ?? '';
    return (SEV_ORDER[sa] ?? 5) - (SEV_ORDER[sb] ?? 5);
  });
  const displayFindings = filterSeverity === 'all'
    ? sortedFindings
    : filterSeverity === 'ai-error'
      ? sortedFindings.filter(f => f.ai_status === 'error')
      : sortedFindings.filter(f => f.report_structured?.severity === filterSeverity);

  const filterOptions: Array<{ key: string; label: string }> = [
    { key: 'all', label: 'Tümü' },
    { key: 'Ölümcül', label: 'Ölümcül' },
    { key: 'Yüksek', label: 'Yüksek' },
    { key: 'Orta', label: 'Orta' },
    { key: 'Düşük', label: 'Düşük' },
    { key: 'ai-error', label: 'AI Hatası' },
  ];

  return (
    <div className="w-full rounded-2xl bg-[#1A1D24] border border-[#2B303B] p-8 shadow-2xl relative overflow-hidden animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <h3 className="text-xl font-bold text-white tracking-wide">
            {selectedReport.projectName || '(adsız proje)'}
          </h3>
          <span className="px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
            {analysisDate}
          </span>
        </div>
        <button
          onClick={() => navigate("/guardian-ai/past-scan")}
          className="flex items-center gap-2 rounded-xl bg-[#2A3141] border border-[#374151] px-4 py-2 text-sm font-medium text-[#94A3B8] hover:text-white transition-all"
        >
          <History className="h-4 w-4" strokeWidth={2} />
          Diğer Raporlar
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="group flex items-center gap-5 rounded-2xl border border-[#2B303B] bg-[#1F232B] p-5 hover:bg-[#232731] hover:border-[#374151] transition-all">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#202E3E] text-blue-400 border border-blue-400/10">
            <ScanSearch className="h-6 w-6" strokeWidth={1.5} />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-[#94A3B8] mb-0.5">Taranan Aday</span>
            <span className="text-3xl font-bold tracking-tight text-white">{selectedReport.candidateCount ?? findings.length}</span>
          </div>
        </div>
        <div className="group flex items-center gap-5 rounded-2xl border border-[#2B303B] bg-[#1F232B] p-5 hover:bg-[#232731] hover:border-[#374151] transition-all">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#3E2D20] text-amber-500 border border-amber-500/10">
            <Cpu className="h-6 w-6" strokeWidth={1.5} />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-[#94A3B8] mb-0.5">Bulunan Risk</span>
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-bold tracking-tight text-white">{findings.length}</span>
              {criticalCount > 0 && (
                <span className="text-sm font-bold text-red-500 bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">
                  Kritik: {criticalCount}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="group flex items-center gap-5 rounded-2xl border border-[#2B303B] bg-[#1F232B] p-5 hover:bg-[#232731] hover:border-[#374151] transition-all">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#2D243E] text-purple-400 border border-purple-400/10">
            <Sparkles className="h-6 w-6" strokeWidth={1.5} />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-medium text-[#94A3B8] mb-0.5">Kaynak</span>
            <span className="text-lg font-bold tracking-tight text-white capitalize">
              {selectedReport.source === 'zip_upload' ? 'ZIP Yükleme' : 'Manuel Giriş'}
            </span>
          </div>
        </div>
      </div>

      {/* Findings */}
      <div className="rounded-2xl border border-[#2B303B] bg-[#1F232B] overflow-hidden shadow-lg">
        <div className="px-5 py-3 border-b border-[#2B303B] bg-[#232731]">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">Uyarılar & Tespitler</span>
            <span className="text-xs text-[#64748B]">{displayFindings.length} / {findings.length} bulgu</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {filterOptions.map(({ key, label }) => {
              const count = key === 'all'
                ? findings.length
                : key === 'ai-error'
                  ? findings.filter(x => x.ai_status === 'error').length
                  : findings.filter(x => x.report_structured?.severity === key).length;
              if (key !== 'all' && count === 0) return null;
              const isActive = filterSeverity === key;
              const activeClass = key === 'Ölümcül' || key === 'Yüksek'
                ? 'bg-red-500/20 text-red-400 border-red-500/40'
                : key === 'Orta'
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                  : key === 'Düşük'
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                    : key === 'ai-error'
                      ? 'bg-[#2A3141] text-[#94A3B8] border-[#4B5563]'
                      : 'bg-blue-500/20 text-blue-400 border-blue-500/40';
              return (
                <button
                  key={key}
                  onClick={() => { setFilterSeverity(key); setExpandedFinding(null); }}
                  className={`text-xs px-2.5 py-1 rounded border font-semibold transition-all ${isActive ? activeClass : 'bg-transparent text-[#4B5563] border-[#2B303B] hover:text-[#94A3B8] hover:border-[#374151]'}`}
                >
                  {label} <span className="font-normal opacity-70">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {findings.length === 0 && (
          <div className="flex flex-col items-center justify-center p-12 gap-3">
            <CheckCircle2 className="h-10 w-10 text-emerald-400" strokeWidth={1.5} />
            <p className="text-emerald-400 font-semibold">Hiçbir risk bulunamadı!</p>
            <p className="text-[#64748B] text-sm">Bu proje tertemiz görünüyor.</p>
          </div>
        )}

        {findings.length > 0 && displayFindings.length === 0 && (
          <div className="flex flex-col items-center justify-center p-10 gap-2">
            <p className="text-[#64748B] text-sm">Bu filtre için bulgu yok.</p>
          </div>
        )}

        <div className="flex flex-col divide-y divide-[#2B303B]/50">
          {displayFindings.map((finding, idx) => {
            const sev = finding.report_structured?.severity ?? '';
            const isCritical = sev === 'Yüksek' || sev === 'Ölümcül';
            const isNoAi = finding.ai_status === 'error';
            const sevColor = sev === 'Ölümcül'
              ? 'text-red-400 bg-red-500/10 border border-red-500/20'
              : sev === 'Yüksek'
                ? 'text-orange-400 bg-orange-500/10 border border-orange-500/20'
                : sev === 'Orta'
                  ? 'text-amber-500 bg-amber-500/10 border border-amber-500/20'
                  : sev === 'Düşük'
                    ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
                    : 'text-[#64748B] bg-[#1F2330] border border-[#2B303B]';
            const isExpanded = expandedFinding === idx;

            return (
              <div key={idx} className={`relative ${isExpanded ? 'bg-[#252A34]' : 'hover:bg-[#252A34]'} transition-colors`}>
                {isCritical && <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500 rounded-r-md" />}
                <div
                  className="flex items-center gap-3 px-4 py-3 cursor-pointer"
                  onClick={() => setExpandedFinding(isExpanded ? null : idx)}
                >
                  <AlertTriangle
                    className={`h-4 w-4 shrink-0 ${isCritical ? 'text-red-500' : isNoAi ? 'text-[#4B5563]' : 'text-amber-500'}`}
                    strokeWidth={2}
                  />
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2.5 flex-1 min-w-0">
                    <code className={`text-[13px] font-bold shrink-0 px-1.5 py-0.5 rounded ${isCritical ? 'bg-red-500/10 text-red-300' : isNoAi ? 'bg-[#2A3141] text-[#94A3B8]' : 'bg-amber-500/10 text-amber-300'}`}>
                      {finding.keyword}
                    </code>
                    {finding.line > 0 && (
                      <span className="text-[11px] shrink-0 text-[#4B5563] font-mono">L{finding.line}</span>
                    )}
                    <span className="text-[13px] text-[#64748B] truncate">
                      {finding.report_structured?.detection ?? finding.category.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {sev ? (
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${sevColor}`}>{sev}</span>
                    ) : isNoAi ? (
                      <span className="text-xs font-medium px-2 py-0.5 rounded bg-[#1F2330] text-[#4B5563] border border-[#2B303B]">AI Hatası</span>
                    ) : null}
                    <ChevronDown className={`h-4 w-4 text-[#4B5563] transition-transform ${isExpanded ? 'rotate-180' : ''}`} strokeWidth={2} />
                  </div>
                </div>

                {isExpanded && (
                  <div className="px-12 pb-5 space-y-3">
                    {finding.report_structured?.problem && (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-1">Problem</p>
                        <p className="text-sm text-[#CBD5E1]">{finding.report_structured.problem}</p>
                      </div>
                    )}
                    {finding.report_structured?.impact && (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-1">Etki</p>
                        <p className="text-sm text-[#CBD5E1]">{finding.report_structured.impact}</p>
                      </div>
                    )}
                    {finding.report_structured?.solution && (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-1">Çözüm</p>
                        <p className="text-sm text-[#CBD5E1]">{finding.report_structured.solution}</p>
                      </div>
                    )}
                    {finding.report_structured?.suspicious_code && (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-1">Şüpheli Kod</p>
                        <pre className="text-xs bg-[#0F1115] rounded-lg p-3 text-red-300 overflow-x-auto border border-[#2B303B]">
                          {finding.report_structured.suspicious_code}
                        </pre>
                      </div>
                    )}
                    {finding.report_structured?.recommended_code && (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-1">Önerilen Kod</p>
                        <pre className="text-xs bg-[#0F1115] rounded-lg p-3 text-emerald-300 overflow-x-auto border border-[#2B303B]">
                          {finding.report_structured.recommended_code}
                        </pre>
                      </div>
                    )}
                    {isNoAi && finding.code && (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-1">Kod Bağlamı</p>
                        <pre className="text-xs bg-[#0F1115] rounded-lg p-3 text-[#94A3B8] overflow-x-auto border border-[#2B303B] max-h-60">
                          {finding.code}
                        </pre>
                      </div>
                    )}
                    {isNoAi && (
                      <p className="text-xs text-amber-500/70 italic">AI bu bulguyu analiz edemedi — kod bağlamı yukarıda gösterilmektedir.</p>
                    )}
                    <p className="text-xs text-[#4B5563] pt-1">
                      Satır: {finding.line} • Anahtar: <code className="text-blue-400">{finding.keyword}</code> • Kategori: {finding.category} • Konum: <span className="text-[#64748B] font-mono">{finding.hierarchy}</span>
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
