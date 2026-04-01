import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { analysisApi, type AnalysisRecord } from "../../services/api";
import {
  ScanSearch,
  History,
  Settings as SettingsIcon,
  FileBox,
  LogOut,
  User,
  ShieldCheck,
} from "lucide-react";
import NewScanTab from "./NewScanTab";
import PastScansTab from "./PastScansTab";
import ReportsTab from "./ReportsTab";
import SettingsTab from "./SettingsTab";

export default function GuardianAI() {
  const navigate = useNavigate();
  const { tab } = useParams();
  const activeTab = tab || "new-scan";
  const { user, logout } = useAuth();

  // Shared state
  const [pastScans, setPastScans] = useState<AnalysisRecord[]>([]);
  const [selectedReport, setSelectedReport] = useState<AnalysisRecord | null>(null);

  const handleLogout = async () => {
    await logout();
    navigate("/auth");
  };

  function handleAnalysisComplete(record: AnalysisRecord) {
    setSelectedReport(record);
    navigate("/guardian-ai/reports");
  }

  function handleHistoryRefresh(analyses: AnalysisRecord[]) {
    setPastScans(analyses);
  }

  function handleSelectReport(record: AnalysisRecord) {
    setSelectedReport(record);
    navigate("/guardian-ai/reports");
  }

  const menuItems = [
    { id: "new-scan", label: "Yeni Tarama", icon: ScanSearch },
    { id: "past-scan", label: "Geçmiş Taramalar", icon: History },
    { id: "settings", label: "Ayarlar", icon: SettingsIcon },
    { id: "reports", label: "Raporlar", icon: FileBox },
  ];

  return (
    <div className="flex h-screen w-full bg-[#111318] text-[#E2E8F0] font-sans overflow-hidden">
      {/* GLOW EFFECTS */}
      <div className="absolute top-[10%] left-[20%] h-[400px] w-[400px] rounded-full bg-blue-500/5 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[10%] h-[300px] w-[300px] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none"></div>

      {/* --- SIDEBAR --- */}
      <aside className="relative z-20 w-72 bg-[#0F1117] border-r border-[#1E232E] flex flex-col justify-between shadow-[8px_0_30px_rgba(0,0,0,0.3)]">
        <div>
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
        <header className="flex items-center justify-between px-10 py-8">
          <h2 className="text-2xl font-bold text-white tracking-tight">
            {menuItems.find((m) => m.id === activeTab)?.label || "Guardian AI"}
          </h2>
          <div className="flex items-center gap-3 bg-[#1A1D24] border border-[#2B303B] p-1.5 pr-5 rounded-full shadow-sm transition-all hover:border-[#374151] hover:bg-[#20252E] cursor-default">
            <div className="h-9 w-9 rounded-full bg-[#2A3141] flex items-center justify-center border border-[#374151] shadow-inner mb-0">
              <User className="h-4 w-4 text-blue-400" strokeWidth={2.5} />
            </div>
            <span className="text-[#F8FAFC] font-bold text-[14px] tracking-wide">
              {user?.name ?? 'Kullanıcı'}
            </span>
          </div>
        </header>

        <div className="px-10 pb-12 w-full max-w-[1400px]">
          {activeTab === "new-scan" && (
            <NewScanTab
              onAnalysisComplete={handleAnalysisComplete}
              onHistoryRefresh={handleHistoryRefresh}
            />
          )}
          {activeTab === "past-scan" && (
            <PastScansTab
              pastScans={pastScans}
              setPastScans={setPastScans}
              onSelectReport={handleSelectReport}
            />
          )}
          {activeTab === "reports" && (
            <ReportsTab selectedReport={selectedReport} />
          )}
          {activeTab === "settings" && <SettingsTab />}
        </div>
      </main>
    </div>
  );
}
