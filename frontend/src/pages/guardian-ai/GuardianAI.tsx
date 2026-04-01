import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { uploadZip, analysisApi, type UploadResult, type AnalysisResult, type AnalysisRecord } from "../../services/api";
import {
  ScanSearch,
  History,
  Settings as SettingsIcon,
  FileBox,
  LogOut,
  Search,
  AlertTriangle,
  Cpu,
  Sparkles,
  User,
  ShieldCheck,
  Check,
  Lightbulb,
  Globe,
  ChevronDown,
  Mail,
  Key,
  Camera,
  Loader2,
  UploadCloud,
  FileCode2,
  FolderArchive,
  CheckCircle2
} from "lucide-react";

export default function GuardianAI() {
  const navigate = useNavigate();
  const { tab } = useParams();
  const activeTab = tab || "new-scan";
  
  const { user, logout } = useAuth();
  const [activeSettingTab, setActiveSettingTab] = useState("general");

  // Upload state
  const [uploadPhase, setUploadPhase] = useState<'idle' | 'uploading' | 'processing' | 'done' | 'analyzing' | 'error'>('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Analysis + history state
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [pastScans, setPastScans] = useState<AnalysisRecord[]>([]);
  const [pastScansLoading, setPastScansLoading] = useState(false);
  const [selectedReport, setSelectedReport] = useState<AnalysisRecord | null>(null);
  const [expandedFinding, setExpandedFinding] = useState<number | null>(null);
  const [filterSeverity, setFilterSeverity] = useState<string>('all');

  // Reset filter/expand whenever a different report is viewed
  useEffect(() => {
    setExpandedFinding(null);
    setFilterSeverity('all');
  }, [selectedReport]);

  const handleLogout = async () => {
    await logout();
    navigate("/auth");
  };

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleUpload(file);
  }

  function handleCancel() {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
  }

  async function handleStartAnalysis() {
    if (!uploadResult) return;
    setUploadPhase('analyzing');
    setUploadError(null);
    try {
      const result = await analysisApi.analyzeFromUpload(uploadResult.uploadId, uploadResult.projectName);
      setAnalysisResult(result);
      // Refresh past scans list
      const history = await analysisApi.listMyAnalyses();
      setPastScans(history.analyses);
      // If there's an analysis_id, find the full record and open reports
      if (result.analysis_id) {
        const record = history.analyses.find(a => a._id === result.analysis_id) ?? null;
        setSelectedReport(record);
        navigate('/guardian-ai/reports');
      } else {
        // No DB (clean code case) - stay on new-scan and show result inline
        setUploadPhase('done');
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Analiz başarısız oldu.');
      setUploadPhase('error');
    }
  }

  useEffect(() => {
    if (activeTab === 'past-scan') {
      setPastScansLoading(true);
      analysisApi.listMyAnalyses()
        .then(r => setPastScans(r.analyses))
        .catch(() => {})
        .finally(() => setPastScansLoading(false));
    }
  }, [activeTab]);

  async function handleUpload(file: File) {
    if (!file.name.toLowerCase().endsWith('.zip')) {
      setUploadError('Sadece .zip dosyası yükleyebilirsiniz.');
      setUploadPhase('error');
      return;
    }
    const ac = new AbortController();
    abortControllerRef.current = ac;
    setSelectedFileName(file.name);
    setUploadPhase('uploading');
    setUploadProgress(0);
    setUploadError(null);
    try {
      const result = await uploadZip(file, (percent) => {
        setUploadProgress(percent);
        if (percent === 100) setUploadPhase('processing');
      }, ac.signal);
      setUploadResult(result);
      setUploadPhase('done');
    } catch (err) {
      if (err instanceof Error && err.message === 'Upload cancelled') {
        setUploadPhase('idle');
      } else {
        setUploadError(err instanceof Error ? err.message : 'Yükleme başarısız oldu.');
        setUploadPhase('error');
      }
    }
    abortControllerRef.current = null;
  }

  const menuItems = [
    { id: "new-scan", label: "Yeni Tarama", icon: ScanSearch },
    { id: "past-scan", label: "Geçmiş Taramalar", icon: History },
    { id: "settings", label: "Ayarlar", icon: SettingsIcon },
    { id: "reports", label: "Raporlar", icon: FileBox },
  ];

  return (
    <div className="flex h-screen w-full bg-[#111318] text-[#E2E8F0] font-sans overflow-hidden">
      {/* GLOW EFFECTS / SOFT LIGHTING (Premium hissiyat için yavanlığı alır) */}
      <div className="absolute top-[10%] left-[20%] h-[400px] w-[400px] rounded-full bg-blue-500/5 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[10%] h-[300px] w-[300px] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none"></div>

      {/* --- SIDEBAR --- */}
      <aside className="relative z-20 w-72 bg-[#0F1117] border-r border-[#1E232E] flex flex-col justify-between shadow-[8px_0_30px_rgba(0,0,0,0.3)]">
        <div>
          {/* Logo Area */}
          <div className="px-6 py-8 flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-blue-500 shadow-lg shadow-emerald-500/20">
              <ShieldCheck className="h-6 w-6 text-white" strokeWidth={2} />
            </div>
            <h1 className="text-[16px] font-black text-white tracking-wide leading-tight">
              Android Resource
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400 font-bold text-sm">
                Guardian AI
              </span>
            </h1>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-2 px-4 mt-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => navigate(`/guardian-ai/${item.id}`)}
                  className={`group relative flex items-center gap-3 px-4 py-3.5 rounded-xl text-[14px] font-bold transition-all duration-300 ${
                    isActive
                      ? "bg-gradient-to-r from-blue-500/10 to-transparent text-blue-400 border border-blue-500/20"
                      : "text-[#64748B] hover:bg-[#161920] hover:text-[#E2E8F0]"
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 ${isActive ? "text-blue-400" : "text-[#64748B] group-hover:text-white"} transition-colors`}
                    strokeWidth={isActive ? 2 : 1.5}
                  />
                  {item.label}

                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 h-8 w-1 rounded-r-md bg-blue-500 shadow-[0_0_12px_rgba(59,130,246,0.8)]"></span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Card & Log Out */}
        <div className="p-4 border-t border-[#1E232E] bg-[#12141A]">
          <div className="bg-[#1A1D24] border border-[#2B303B] rounded-xl p-3 mb-3 flex items-center gap-3 shadow-inner">
            <div className="h-10 w-10 shrink-0 rounded-full bg-[#2A3141] flex items-center justify-center border border-[#374151] text-[#94A3B8]">
              <User className="h-5 w-5" strokeWidth={2} />
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-bold text-white truncate">
                {user?.name ?? 'Kullanıcı'}
              </span>
              <span className="text-[11px] font-bold text-emerald-400 tracking-wide uppercase">
                Aktif Yönetici
              </span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-xl text-sm font-bold text-[#94A3B8] hover:bg-red-500/10 hover:text-red-400 transition-all border border-transparent hover:border-red-500/20"
          >
            <LogOut className="h-4 w-4" strokeWidth={2} />
            Sistemden Çıkış
          </button>
        </div>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className="relative z-10 flex-1 flex flex-col overflow-y-auto scrollbar-hide">
        {/* HEADER */}
        <header className="flex items-center justify-between px-10 py-8">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-bold text-white tracking-tight">
              {menuItems.find((m) => m.id === activeTab)?.label ||
                "Guardian AI"}
            </h2>
          </div>

          {/* Global User Badge */}
          <div className="flex items-center gap-3 bg-[#1A1D24] border border-[#2B303B] p-1.5 pr-5 rounded-full shadow-sm transition-all hover:border-[#374151] hover:bg-[#20252E] cursor-default">
            <div className="h-9 w-9 rounded-full bg-[#2A3141] flex items-center justify-center border border-[#374151] shadow-inner mb-0">
              <User className="h-4 w-4 text-blue-400" strokeWidth={2.5} />
            </div>
            <span className="text-[#F8FAFC] font-bold text-[14px] tracking-wide">
              {user?.name ?? 'Kullanıcı'}
            </span>
          </div>
        </header>

        {/* DASHBOARD CONTAINER */}
        <div className="px-10 pb-12 w-full max-w-[1400px]">
          {activeTab === "reports" && (
            <div className="w-full rounded-2xl bg-[#1A1D24] border border-[#2B303B] p-8 shadow-2xl relative overflow-hidden animate-in fade-in duration-500">

              {/* No report selected */}
              {!selectedReport && (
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
              )}

              {/* Real report */}
              {selectedReport && (() => {
                const findings = selectedReport.findings;
                const criticalCount = findings.filter(
                  f => f.report_structured?.severity === 'Yüksek' || f.report_structured?.severity === 'Ölümcül'
                ).length;
                const analysisDate = new Date(selectedReport.createdAt).toLocaleDateString('tr-TR', { day: '2-digit', month: 'long', year: 'numeric' });

                return (
                  <>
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

                    {/* Stats row */}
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

                    {/* Findings list */}
                    {(() => {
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
                        <div className="rounded-2xl border border-[#2B303B] bg-[#1F232B] overflow-hidden shadow-lg">
                          {/* Header with filter bar */}
                          <div className="px-5 py-3 border-b border-[#2B303B] bg-[#232731]">
                            <div className="flex items-center justify-between mb-2.5">
                              <span className="text-xs font-bold uppercase tracking-wider text-[#94A3B8]">
                                Uyarılar & Tespitler
                              </span>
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
                                      {/* Keyword badge — the thing that was found */}
                                      <code className={`text-[13px] font-bold shrink-0 px-1.5 py-0.5 rounded ${isCritical ? 'bg-red-500/10 text-red-300' : isNoAi ? 'bg-[#2A3141] text-[#94A3B8]' : 'bg-amber-500/10 text-amber-300'}`}>
                                        {finding.keyword}
                                      </code>
                                      {/* Line number */}
                                      {finding.line > 0 && (
                                        <span className="text-[11px] shrink-0 text-[#4B5563] font-mono">L{finding.line}</span>
                                      )}
                                      {/* Detection (LLM) or category (non-LLM) */}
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
                                      {/* LLM findings */}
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

                                      {/* Non-LLM findings — show extracted code context */}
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

                                      {/* Footer — always shown */}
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
                      );
                    })()}
                  </>
                );
              })()}
            </div>
          )}

          {activeTab === "past-scan" && (
            <div className="flex flex-col w-full rounded-2xl bg-[#1A1D24] border border-[#2B303B] shadow-2xl overflow-hidden min-h-[500px] animate-in fade-in slide-in-from-bottom-4 duration-500">

              {/* Loading state */}
              {pastScansLoading && (
                <div className="flex flex-col items-center justify-center flex-1 min-h-[400px] gap-4">
                  <Loader2 className="h-8 w-8 text-blue-400 animate-spin" />
                  <p className="text-[#8B98AB] text-sm">Geçmiş taramalar yükleniyor...</p>
                </div>
              )}

              {/* Empty state */}
              {!pastScansLoading && pastScans.length === 0 && (
                <div className="flex flex-col items-center justify-center flex-1 min-h-[400px] gap-4">
                  <div className="h-16 w-16 rounded-2xl bg-[#202830] border border-[#2B303B] flex items-center justify-center">
                    <History className="h-8 w-8 text-[#4B5563]" strokeWidth={1.5} />
                  </div>
                  <p className="text-white font-semibold text-lg">Henüz tarama yok</p>
                  <p className="text-[#8B98AB] text-sm text-center max-w-xs">
                    Yeni bir tarama başlatmak için "Yeni Tarama" sekmesine gidin.
                  </p>
                  <button
                    onClick={() => navigate("/guardian-ai/new-scan")}
                    className="mt-2 bg-[#407DE7] hover:bg-[#3267CC] text-white font-semibold px-6 py-2.5 rounded-lg flex items-center gap-2 transition-all text-sm"
                  >
                    <FileBox className="h-4 w-4" strokeWidth={2} />
                    İlk Taramayı Başlat
                  </button>
                </div>
              )}

              {/* Table with real data */}
              {!pastScansLoading && pastScans.length > 0 && (
                <>
                  <div className="overflow-x-auto flex-1 p-2">
                    <table className="w-full text-left border-collapse">
                      <thead className="border-b border-[#2B303B] text-[13px] font-semibold text-[#8B98AB]">
                        <tr>
                          <th className="px-6 py-4 whitespace-nowrap w-[30%] bg-[#1A1D24] sticky top-0">Proje Adı</th>
                          <th className="px-6 py-4 whitespace-nowrap w-[20%] bg-[#1A1D24] sticky top-0">Analiz Tarihi</th>
                          <th className="px-6 py-4 whitespace-nowrap w-[20%] bg-[#1A1D24] sticky top-0">Durum</th>
                          <th className="px-6 py-4 whitespace-nowrap text-center w-[10%] bg-[#1A1D24] sticky top-0">Risk</th>
                          <th className="px-6 py-4 whitespace-nowrap w-[20%] bg-[#1A1D24] sticky top-0">İşlemler</th>
                        </tr>
                      </thead>
                      <tbody className="text-[14px] text-[#E2E8F0] font-medium divide-y divide-[#2B303B]/50">
                        {pastScans.map((rec) => {
                          const hasCritical = rec.findings.some(
                            (f) => f.report_structured?.severity === 'Yüksek' || f.report_structured?.severity === 'Ölümcül'
                          );
                          const dateStr = new Date(rec.createdAt).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric' });
                          return (
                            <tr key={rec._id} className="hover:bg-[#20252E] transition-colors group">
                              <td className="px-6 py-4 text-white font-medium truncate max-w-[200px]">
                                {rec.projectName || '(adsız proje)'}
                              </td>
                              <td className="px-6 py-4 text-[#94A3B8]">{dateStr}</td>
                              <td className="px-6 py-4">
                                {hasCritical ? (
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#DC2626] text-white text-xs font-bold shadow-sm">
                                    <AlertTriangle className="h-3.5 w-3.5" strokeWidth={2.5} /> Kritik Riskler
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-[#16A34A] text-white text-xs font-bold shadow-sm">
                                    <Check className="h-3.5 w-3.5" strokeWidth={3} /> Tamamlandı
                                  </span>
                                )}
                              </td>
                              <td className="px-6 py-4 text-lg font-semibold text-white text-center">
                                {rec.findings.length}
                              </td>
                              <td className="px-6 py-4">
                                <button
                                  onClick={() => { setSelectedReport(rec); navigate('/guardian-ai/reports'); }}
                                  className="flex items-center gap-1.5 bg-[#F1F5F9] text-[#0F1115] px-3 py-1.5 rounded-[5px] font-bold text-[13px] hover:bg-white transition-colors shadow-sm active:scale-95"
                                >
                                  <Search className="h-3.5 w-3.5" strokeWidth={2.5} /> Raporu Gör
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-auto p-4 bg-[#1A1D24] shadow-[0_-10px_20px_rgba(0,0,0,0.1)] relative z-10 mx-2 mb-2">
                    <button
                      onClick={() => navigate("/guardian-ai/new-scan")}
                      className="w-full bg-[#407DE7] hover:bg-[#3267CC] text-white font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-all shadow-md active:scale-[0.99] tracking-wide text-sm"
                    >
                      <FileBox className="h-4 w-4" strokeWidth={2} />
                      Yeni Tarama Başlat
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* NEW SCAN / UPLOAD TAB */}
          {activeTab === "new-scan" && (
            <div className="w-full flex flex-col rounded-2xl bg-[#1A1D24] border border-[#2B303B] shadow-2xl relative overflow-hidden animate-in fade-in zoom-in-95 duration-500">

              {/* Hidden real file input */}
              <input
                ref={fileInputRef}
                type="file"
                accept=".zip"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUpload(f);
                  e.target.value = '';
                }}
              />

              {/* ── IDLE ── */}
              {uploadPhase === 'idle' && (
                <div className="flex flex-col h-full items-center justify-center p-12 min-h-[500px]">
                  <div className="flex items-center gap-4 mb-3">
                    <div className="h-16 w-16 bg-[#202E3E] border border-blue-500/20 text-blue-400 rounded-2xl flex items-center justify-center shadow-lg">
                      <FolderArchive className="h-8 w-8" strokeWidth={1.5} />
                    </div>
                    <div className="h-16 w-16 bg-[#2D243E] border border-purple-500/20 text-purple-400 rounded-full flex items-center justify-center shadow-lg -ml-6 relative z-10">
                      <FileCode2 className="h-8 w-8" strokeWidth={1.5} />
                    </div>
                  </div>

                  <h3 className="text-2xl font-bold text-white tracking-wide mt-6 mb-2">Android Projenizi Yükleyin</h3>
                  <p className="text-[#8B98AB] text-center max-w-md mb-8">
                    Uygulamanızın kaynak kodunu (.zip) analiz etmek için bu alana sürükleyin veya bilgisayarınızdan seçin.
                  </p>

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`w-full max-w-2xl border-2 border-dashed rounded-2xl p-10 flex flex-col items-center justify-center gap-4 transition-all cursor-pointer group ${
                      isDragging
                        ? 'border-blue-500/70 bg-[#161E2A]'
                        : 'border-[#374151] hover:border-blue-500/50 bg-[#12141A] hover:bg-[#161A22]'
                    }`}
                  >
                    <div className="h-14 w-14 rounded-full bg-blue-500/10 text-blue-400 flex items-center justify-center group-hover:scale-110 group-hover:bg-blue-500/20 transition-all">
                      <UploadCloud className="h-7 w-7" strokeWidth={1.5} />
                    </div>
                    <div className="flex flex-col items-center text-center">
                      <span className="text-white font-medium text-lg">Dosya Seçin veya Sürükleyin</span>
                      <span className="text-[#64748B] text-sm mt-1">Yalnızca .zip — Maksimum 150 MB</span>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                      className="mt-4 bg-[#2A3141] hover:bg-[#374151] border border-[#374151] text-white px-6 py-2.5 rounded-lg text-sm font-bold transition-all shadow-sm"
                    >
                      Bilgisayara Göz At
                    </button>
                  </div>
                </div>
              )}

              {/* ── UPLOADING / PROCESSING ── */}
              {(uploadPhase === 'uploading' || uploadPhase === 'processing') && (
                <>
                  <div className="px-6 py-4 flex items-center justify-between border-b border-[#2B303B]">
                    <h3 className="text-[#E2E8F0] font-medium text-[15px] tracking-wide truncate max-w-[70%]">
                      {uploadPhase === 'uploading' ? 'Yükleniyor: ' : 'İşleniyor: '}{selectedFileName}
                    </h3>
                    <div className="h-8 w-8 rounded-full bg-[#2A3141] flex items-center justify-center border border-[#374151] shadow-inner">
                      <User className="h-4 w-4 text-blue-400" strokeWidth={2.5} />
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="rounded-xl border border-[#2B303B] bg-[#161920] p-6 min-h-[360px] shadow-inner font-mono text-[14px] leading-8">
                      <div className="text-[#4ADE80] mb-5">
                        <p>Android Resource Guardian AI</p>
                        <p>{uploadPhase === 'uploading' ? 'Dosya aktarılıyor...' : 'Dosyalar ayıklanıyor...'}</p>
                      </div>
                      <div className="flex flex-col text-[#E2E8F0] tracking-wide">
                        <div className="flex items-center">
                          <p><span className="text-[#94A3B8] mr-2">[1/2]</span> 📤 ZIP dosyası sunucuya aktarılıyor...</p>
                          {uploadPhase === 'uploading' && <Loader2 className="h-4 w-4 ml-2 text-[#64748B] animate-spin" />}
                          {uploadPhase === 'processing' && <span className="ml-2 text-emerald-400">✅</span>}
                        </div>
                        <div className={`flex items-center ${uploadPhase === 'uploading' ? 'opacity-40' : ''}`}>
                          <p><span className="text-[#94A3B8] mr-2">[2/2]</span> 📁 Dosyalar ayıklanıyor...</p>
                          {uploadPhase === 'processing' && <Loader2 className="h-4 w-4 ml-2 text-[#64748B] animate-spin" />}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 pb-6 flex items-center gap-4">
                    <div className="flex-1 h-[22px] bg-[#0F1115] rounded-md overflow-hidden border border-[#1E232E] shadow-inner">
                      <div
                        className="h-full bg-blue-600 rounded-r-sm transition-all duration-300"
                        style={{ width: uploadPhase === 'processing' ? '100%' : `${uploadProgress}%` }}
                      />
                    </div>
                    <div className="flex items-center gap-1.5 font-bold text-[#E2E8F0] text-[15px]">
                      {uploadPhase === 'processing' ? 100 : uploadProgress}%
                      <Sparkles className="h-4 w-4 text-[#94A3B8]" />
                    </div>
                    {uploadPhase === 'uploading' && (
                      <button
                        onClick={handleCancel}
                        className="ml-4 border border-red-500/20 bg-red-500/10 text-red-500 hover:bg-red-500/20 px-4 py-2 text-sm font-bold rounded-lg transition-colors"
                      >
                        İptal Et
                      </button>
                    )}
                  </div>
                </>
              )}

              {/* ── DONE (after upload, before analysis) ── */}
              {uploadPhase === 'done' && uploadResult && (
                <div className="flex flex-col h-full items-center justify-center p-12 min-h-[500px]">
                  <div className="h-20 w-20 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-6">
                    <CheckCircle2 className="h-10 w-10 text-emerald-400" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-2xl font-bold text-white tracking-wide mb-2">Dosyalar Başarıyla Ayıklandı</h3>
                  <p className="text-[#8B98AB] text-center max-w-md mb-1">
                    <span className="text-white font-medium">{uploadResult.projectName}</span>
                  </p>
                  <p className="text-[#8B98AB] text-center max-w-md mb-6">
                    <span className="text-emerald-400 font-bold">{uploadResult.kotlinCount}</span> Kotlin dosyası
                    {' • '}
                    <span className="text-white font-medium">{uploadResult.totalFiles}</span> toplam dosya
                  </p>

                  {uploadResult.kotlinFiles.length > 0 && (
                    <div className="w-full max-w-2xl rounded-xl border border-[#2B303B] bg-[#12141A] p-4 mb-6 max-h-48 overflow-y-auto scrollbar-hide">
                      {uploadResult.kotlinFiles.slice(0, 25).map((f, i) => (
                        <div key={i} className="flex items-center gap-2 py-1.5 border-b border-[#2B303B]/50 last:border-0">
                          <FileCode2 className="h-3.5 w-3.5 text-blue-400 shrink-0" strokeWidth={2} />
                          <span className="text-sm text-[#94A3B8] font-mono truncate">{f}</span>
                        </div>
                      ))}
                      {uploadResult.kotlinFiles.length > 25 && (
                        <p className="text-xs text-[#64748B] text-center pt-2">
                          ...ve {uploadResult.kotlinFiles.length - 25} dosya daha
                        </p>
                      )}
                    </div>
                  )}

                  {analysisResult && analysisResult.results.length === 0 && (
                    <p className="text-emerald-400 font-medium text-center mb-4">✅ Kod tertemiz! Herhangi bir risk bulunmadı.</p>
                  )}

                  <div className="flex gap-3">
                    <button
                      onClick={() => { setUploadPhase('idle'); setUploadResult(null); setSelectedFileName(''); setAnalysisResult(null); }}
                      className="bg-[#2A3141] hover:bg-[#374151] border border-[#374151] text-white px-8 py-3 rounded-xl text-sm font-bold transition-all shadow-sm"
                    >
                      Yeni Dosya Yükle
                    </button>
                    {!analysisResult && (
                      <button
                        onClick={handleStartAnalysis}
                        className="bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white px-8 py-3 rounded-xl text-sm font-bold transition-all shadow-lg shadow-blue-500/20 flex items-center gap-2"
                      >
                        <Sparkles className="h-4 w-4" />
                        Analizi Başlat
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* ── ANALYZING (LLM in progress) ── */}
              {uploadPhase === 'analyzing' && uploadResult && (
                <>
                  <div className="px-6 py-4 flex items-center justify-between border-b border-[#2B303B]">
                    <h3 className="text-[#E2E8F0] font-medium text-[15px] tracking-wide truncate max-w-[70%]">
                      Analiz Ediliyor: {uploadResult.projectName}
                    </h3>
                    <div className="h-8 w-8 rounded-full bg-[#2A3141] flex items-center justify-center border border-[#374151] shadow-inner">
                      <User className="h-4 w-4 text-blue-400" strokeWidth={2.5} />
                    </div>
                  </div>

                  <div className="p-6">
                    <div className="rounded-xl border border-[#2B303B] bg-[#161920] p-6 min-h-[360px] shadow-inner font-mono text-[14px] leading-8">
                      <div className="text-[#4ADE80] mb-5">
                        <p>Android Resource Guardian AI</p>
                        <p>Analiz başlatıldı: {uploadResult.kotlinCount} Kotlin dosyası</p>
                      </div>
                      <div className="flex flex-col text-[#E2E8F0] tracking-wide">
                        <p><span className="text-[#94A3B8] mr-2">[1/4]</span> ✅ ZIP dosyası ayıklandı.</p>
                        <p><span className="text-[#94A3B8] mr-2">[2/4]</span> ✅ Kotlin dosyaları okunuyor...</p>
                        <div className="flex items-center">
                          <p><span className="text-[#94A3B8] mr-2">[3/4]</span> 🔍 AST Statik Analiz çalışıyor...</p>
                          <Loader2 className="h-4 w-4 ml-2 text-[#64748B] animate-spin" />
                        </div>
                        <p className="opacity-40"><span className="text-[#94A3B8] mr-2">[4/4]</span> 🧠 Gemini AI Risk Raporu oluşturuluyor...</p>
                      </div>
                    </div>
                  </div>

                  <div className="px-6 pb-6 flex items-center gap-4">
                    <div className="flex-1 h-[22px] bg-[#0F1115] rounded-md overflow-hidden border border-[#1E232E] shadow-inner">
                      <div className="h-full bg-gradient-to-r from-blue-600 to-purple-600 rounded-r-sm animate-pulse" style={{ width: '75%' }} />
                    </div>
                    <div className="flex items-center gap-1.5 font-bold text-[#E2E8F0] text-[15px]">
                      <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
                    </div>
                  </div>
                </>
              )}

              {/* ── ERROR ── */}
              {uploadPhase === 'error' && (
                <div className="flex flex-col h-full items-center justify-center p-12 min-h-[500px]">
                  <div className="h-20 w-20 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-6">
                    <AlertTriangle className="h-10 w-10 text-red-400" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-2xl font-bold text-white tracking-wide mb-2">Yükleme Başarısız</h3>
                  <p className="text-[#8B98AB] text-center max-w-md mb-8">
                    {uploadError ?? 'Bilinmeyen bir hata oluştu.'}
                  </p>
                  <button
                    onClick={() => { setUploadPhase('idle'); setUploadError(null); }}
                    className="bg-[#2A3141] hover:bg-[#374151] border border-[#374151] text-white px-8 py-3 rounded-xl text-sm font-bold transition-all shadow-sm"
                  >
                    Tekrar Dene
                  </button>
                </div>
              )}

            </div>
          )}

          {/* SETTINGS TAB */}
          {activeTab === "settings" && (
            <div className="flex flex-col md:flex-row gap-6 w-full min-h-[500px] animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Left Menu / Settings Sidebar */}
              <div className="w-full md:w-[280px] bg-[#1A1D24] border border-[#2B303B] rounded-2xl p-4 flex flex-col gap-2 shadow-lg h-fit">
                <button
                  onClick={() => setActiveSettingTab("profile")}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] font-medium transition-all ${
                    activeSettingTab === "profile"
                      ? "bg-[#2A3141] text-white border border-[#374151] shadow-sm"
                      : "text-[#8B98AB] hover:bg-[#20252E] hover:text-[#E2E8F0]"
                  }`}
                >
                  <User
                    className={`h-4 w-4 ${activeSettingTab === "profile" ? "text-blue-400" : ""}`}
                  />
                  Profil
                </button>
                <button
                  onClick={() => setActiveSettingTab("general")}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] font-medium transition-all ${
                    activeSettingTab === "general"
                      ? "bg-[#2A3141] text-white border border-[#374151] shadow-sm"
                      : "text-[#8B98AB] hover:bg-[#20252E] hover:text-[#E2E8F0]"
                  }`}
                >
                  <SettingsIcon
                    className={`h-4 w-4 ${activeSettingTab === "general" ? "text-blue-400" : ""}`}
                  />
                  Genel
                </button>
              </div>

              {/* Right Content / Settings Detail */}
              <div className="flex-1 bg-[#1A1D24] border border-[#2B303B] rounded-2xl flex flex-col shadow-lg relative overflow-hidden">
                {activeSettingTab === "general" && (
                  <>
                    {/* Header Title */}
                    <div className="px-6 py-5 border-b border-[#2B303B]">
                      <h3 className="text-[17px] font-bold text-white tracking-wide">
                        Genel Ayarlar
                      </h3>
                    </div>

                    {/* Settings Form Body */}
                    <div className="p-6 flex-1 flex flex-col gap-8">
                      {/* LLM Engine Setting */}
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-2.5 text-white font-medium text-[15px]">
                            <Lightbulb
                              className="h-5 w-5 text-[#EAB308] fill-[#eab308]/20"
                              strokeWidth={2}
                            />
                            LLM Motoru: GPT-4 (Varsayılan)
                          </div>
                          <span className="text-[13px] font-medium text-[#8B98AB]">
                            Parametreleri değiştir.
                          </span>
                        </div>
                        <button className="bg-[#E2E8F0] text-[#0F1115] px-5 py-2.5 rounded-[8px] font-bold text-[13px] hover:bg-white hover:shadow-lg hover:shadow-white/10 transition-all active:scale-95">
                          Değiştir
                        </button>
                      </div>

                      {/* Language Setting */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5 text-white font-medium text-[15px]">
                          <Globe
                            className="h-5 w-5 text-blue-400"
                            strokeWidth={2}
                          />
                          Dil:
                        </div>
                        <div className="relative">
                          <select className="appearance-none bg-transparent border border-[#374151] hover:border-[#4B5563] text-[#E2E8F0] font-medium text-sm rounded-lg pl-4 pr-10 py-2.5 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors cursor-pointer w-56">
                            <option className="bg-[#1A1D24]">Türkçe</option>
                            <option className="bg-[#1A1D24]">İngilizce</option>
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8B98AB] pointer-events-none" />
                        </div>
                      </div>
                    </div>

                    {/* Save Settings Button */}
                    <div className="p-4 mt-auto border-t border-[#2B303B]/50">
                      <button className="w-full bg-[#407DE7] hover:bg-[#3267CC] text-white font-bold py-3.5 flex items-center justify-center rounded-[8px] transition-all shadow-[0_4px_14px_rgba(64,125,231,0.3)] active:scale-[0.99] tracking-wide text-sm">
                        Değişiklikleri Kaydet
                      </button>
                    </div>
                  </>
                )}

                {activeSettingTab === "profile" && (
                  <div className="animate-in fade-in duration-300 flex-1 flex flex-col">
                    {/* Header Title */}
                    <div className="px-6 py-5 border-b border-[#2B303B]">
                      <h3 className="text-[17px] font-bold text-white tracking-wide">
                        Profil Ayarları
                      </h3>
                    </div>

                    <div className="p-8 flex-1 flex flex-col max-w-2xl">
                      {/* Profile Picture Section */}
                      <div className="flex items-center gap-6 mb-10">
                        <div className="relative group">
                          <div className="h-24 w-24 rounded-full bg-[#2A3141] flex items-center justify-center border-4 border-[#1A1D24] outline outline-1 outline-[#374151] shadow-lg text-[#94A3B8] transition-transform group-hover:scale-105">
                            <User
                              className="h-10 w-10 text-blue-400"
                              strokeWidth={2}
                            />
                          </div>
                          <button className="absolute bottom-0 right-0 p-2 bg-blue-500 rounded-full text-white shadow-lg shadow-blue-500/40 hover:bg-blue-600 transition-colors border-2 border-[#1A1D24]">
                            <Camera className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="flex flex-col">
                          <h4 className="text-xl font-bold text-white">
                            {user?.name ?? 'Kullanıcı'}
                          </h4>
                          <p className="text-sm text-[#8B98AB] mt-1">
                            Sistem Yöneticisi • Katılım: 2024
                          </p>
                          <div className="flex gap-3 mt-3">
                            <button className="px-4 py-1.5 bg-[#2A3141] hover:bg-[#374151] text-white text-xs font-bold rounded-md transition-colors border border-[#374151]">
                              Fotoğraf Yükle
                            </button>
                            <button className="px-4 py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold rounded-md transition-colors">
                              Kaldır
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Form Fields */}
                      <div className="space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-[#8B98AB]">
                              Kullanıcı Adı
                            </label>
                            <div className="relative">
                              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-[#475569]" />
                              <input
                                type="text"
                                defaultValue={user?.name ?? ''}
                                className="w-full bg-[#0F1115] border border-[#2B303B] rounded-xl px-4 py-3 pl-11 text-sm text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-wider text-[#8B98AB]">
                              E-Posta Adresi
                            </label>
                            <div className="relative">
                              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-[#475569]" />
                              <input
                                type="email"
                                placeholder="ornek@sirket.com"
                                className="w-full bg-[#0F1115] border border-[#2B303B] rounded-xl px-4 py-3 pl-11 text-sm text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all placeholder-[#475569]"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-2 pt-2">
                          <label className="text-xs font-bold uppercase tracking-wider text-[#8B98AB]">
                            Mevcut Şifre
                          </label>
                          <div className="relative">
                            <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-[#475569]" />
                            <input
                              type="password"
                              defaultValue=""
                              className="w-full bg-[#0F1115] border border-[#2B303B] rounded-xl px-4 py-3 pl-11 text-sm text-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Save Profile Button */}
                    <div className="p-4 mt-auto border-t border-[#2B303B]/50 flex justify-end gap-3 bg-[#161920]/50">
                      <button className="px-6 py-2.5 rounded-[8px] text-sm font-bold text-[#8B98AB] hover:text-white hover:bg-[#20252E] transition-all">
                        İptal
                      </button>
                      <button className="bg-[#10B981] hover:bg-[#059669] text-white font-bold px-8 py-2.5 rounded-[8px] transition-all shadow-[0_4px_14px_rgba(16,185,129,0.3)] active:scale-[0.99] text-sm flex items-center gap-2">
                        Profili Güncelle
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
