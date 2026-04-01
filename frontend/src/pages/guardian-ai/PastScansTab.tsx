import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  History,
  FileBox,
  Loader2,
  AlertTriangle,
  Check,
  Search,
} from "lucide-react";
import { analysisApi, type AnalysisRecord } from "../../services/api";

interface Props {
  pastScans: AnalysisRecord[];
  setPastScans: (scans: AnalysisRecord[]) => void;
  onSelectReport: (record: AnalysisRecord) => void;
}

export default function PastScansTab({ pastScans, setPastScans, onSelectReport }: Props) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    analysisApi.listMyAnalyses()
      .then(r => setPastScans(r.analyses))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [setPastScans]);

  if (loading) {
    return (
      <div className="flex flex-col w-full rounded-2xl bg-[#1A1D24] border border-[#2B303B] shadow-2xl overflow-hidden min-h-[500px] animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-col items-center justify-center flex-1 min-h-[400px] gap-4">
          <Loader2 className="h-8 w-8 text-blue-400 animate-spin" />
          <p className="text-[#8B98AB] text-sm">Geçmiş taramalar yükleniyor...</p>
        </div>
      </div>
    );
  }

  if (pastScans.length === 0) {
    return (
      <div className="flex flex-col w-full rounded-2xl bg-[#1A1D24] border border-[#2B303B] shadow-2xl overflow-hidden min-h-[500px] animate-in fade-in slide-in-from-bottom-4 duration-500">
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
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full rounded-2xl bg-[#1A1D24] border border-[#2B303B] shadow-2xl overflow-hidden min-h-[500px] animate-in fade-in slide-in-from-bottom-4 duration-500">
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
                      onClick={() => { onSelectReport(rec); navigate('/guardian-ai/reports'); }}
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
    </div>
  );
}
