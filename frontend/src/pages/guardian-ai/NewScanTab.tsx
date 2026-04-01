import { useState, useRef } from "react";
import {
  Loader2,
  UploadCloud,
  FileCode2,
  FolderArchive,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  User,
} from "lucide-react";
import { uploadZip, analysisApi, type UploadResult, type AnalysisResult, type AnalysisRecord } from "../../services/api";

interface Props {
  onAnalysisComplete: (record: AnalysisRecord) => void;
  onHistoryRefresh: (analyses: AnalysisRecord[]) => void;
}

export default function NewScanTab({ onAnalysisComplete, onHistoryRefresh }: Props) {
  const [uploadPhase, setUploadPhase] = useState<'idle' | 'uploading' | 'processing' | 'done' | 'analyzing' | 'error'>('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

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

  async function handleStartAnalysis() {
    if (!uploadResult) return;
    setUploadPhase('analyzing');
    setUploadError(null);
    try {
      const result = await analysisApi.analyzeFromUpload(uploadResult.uploadId, uploadResult.projectName);
      setAnalysisResult(result);
      const history = await analysisApi.listMyAnalyses();
      onHistoryRefresh(history.analyses);
      if (result.analysis_id) {
        const record = history.analyses.find(a => a._id === result.analysis_id) ?? null;
        if (record) {
          setUploadPhase('idle');
          setUploadResult(null);
          setSelectedFileName('');
          onAnalysisComplete(record);
        }
      } else {
        setUploadPhase('done');
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Analiz başarısız oldu.');
      setUploadPhase('error');
    }
  }

  return (
    <div className="w-full flex flex-col rounded-2xl bg-[#1A1D24] border border-[#2B303B] shadow-2xl relative overflow-hidden animate-in fade-in zoom-in-95 duration-500">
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

      {/* IDLE */}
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

      {/* UPLOADING / PROCESSING */}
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
              <div className="h-full bg-blue-600 rounded-r-sm transition-all duration-300" style={{ width: uploadPhase === 'processing' ? '100%' : `${uploadProgress}%` }} />
            </div>
            <div className="flex items-center gap-1.5 font-bold text-[#E2E8F0] text-[15px]">
              {uploadPhase === 'processing' ? 100 : uploadProgress}%
              <Sparkles className="h-4 w-4 text-[#94A3B8]" />
            </div>
            {uploadPhase === 'uploading' && (
              <button onClick={handleCancel} className="ml-4 border border-red-500/20 bg-red-500/10 text-red-500 hover:bg-red-500/20 px-4 py-2 text-sm font-bold rounded-lg transition-colors">
                İptal Et
              </button>
            )}
          </div>
        </>
      )}

      {/* DONE */}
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

      {/* ANALYZING */}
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

      {/* ERROR */}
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
  );
}
