import { useState, useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { profileApi } from "../../services/api";
import {
  User,
  Shield,
  ScanSearch,
  Bell,
  Info,
  ShieldCheck,
  Key,
  Lightbulb,
  Globe,
  ChevronDown,
  Mail,
  Loader2,
  Check,
} from "lucide-react";

export default function SettingsTab() {
  const { user, updateUser } = useAuth();
  const [activeSettingTab, setActiveSettingTab] = useState("profile");

  // profile state
  const [profileName, setProfileName] = useState(user?.name ?? "");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    setProfileName(user?.name ?? "");
  }, [user?.name]);

  async function handleProfileSave() {
    setProfileSaving(true);
    setProfileMsg(null);
    try {
      const res = await profileApi.update({ name: profileName.trim() });
      updateUser(res.user);
      setProfileMsg({ type: "ok", text: "Profil güncellendi." });
    } catch (err) {
      setProfileMsg({ type: "err", text: err instanceof Error ? err.message : "Bir hata oluştu." });
    } finally {
      setProfileSaving(false);
    }
  }

  return (
    <div className="flex flex-col md:flex-row gap-6 w-full min-h-[600px] animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Settings Sidebar */}
      <div className="w-full md:w-[220px] bg-[#1A1D24] border border-[#2B303B] rounded-2xl p-3 flex flex-col gap-1 shadow-lg h-fit">
        {([
          { id: "profile",       label: "Profil",              Icon: User },
          { id: "security",      label: "Güvenlik",            Icon: Shield },
          { id: "analysis",      label: "Analiz Tercihleri",   Icon: ScanSearch },
          { id: "notifications", label: "Bildirimler",         Icon: Bell },
          { id: "about",         label: "Uygulama Hakkında",   Icon: Info },
        ] as { id: string; label: string; Icon: React.ElementType }[]).map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setActiveSettingTab(id)}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13px] font-medium transition-all text-left ${
              activeSettingTab === id
                ? "bg-[#2A3141] text-white border border-[#374151] shadow-sm"
                : "text-[#8B98AB] hover:bg-[#20252E] hover:text-[#E2E8F0]"
            }`}
          >
            <Icon className={`h-4 w-4 shrink-0 ${activeSettingTab === id ? "text-blue-400" : ""}`} strokeWidth={1.75} />
            {label}
          </button>
        ))}
      </div>

      {/* Settings Content */}
      <div className="flex-1 bg-[#1A1D24] border border-[#2B303B] rounded-2xl flex flex-col shadow-lg overflow-hidden min-h-[500px]">

        {/* PROFILE — simple, backend-integrated */}
        {activeSettingTab === "profile" && (
          <div className="animate-in fade-in duration-300 flex-1 flex flex-col">
            <div className="px-6 py-5 border-b border-[#2B303B]">
              <h3 className="text-[17px] font-bold text-white">Profil</h3>
              <p className="text-sm text-[#64748B] mt-0.5">Kişisel bilgilerinizi yönetin.</p>
            </div>
            <div className="p-6 flex-1 overflow-y-auto">
              {/* Avatar + info */}
              <div className="flex items-center gap-5 mb-8 pb-8 border-b border-[#2B303B]/60">
                <div className="h-20 w-20 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 border-2 border-[#374151] flex items-center justify-center shadow-lg">
                  <User className="h-9 w-9 text-blue-400" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="font-bold text-white text-lg">{user?.name ?? "Kullanıcı"}</p>
                  <p className="text-sm text-[#64748B]">{user?.email ?? ""}</p>
                  <div className="flex gap-2 mt-2">
                    <span className="px-2 py-0.5 text-xs font-bold rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Aktif</span>
                  </div>
                </div>
              </div>

              {/* Editable fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-lg">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#64748B]">Ad Soyad</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#475569]" />
                    <input
                      type="text"
                      value={profileName}
                      onChange={e => { setProfileName(e.target.value); setProfileMsg(null); }}
                      className="w-full bg-[#0F1115] border border-[#2B303B] rounded-xl px-4 py-2.5 pl-10 text-sm text-white focus:border-blue-500 outline-none transition-all"
                    />
                  </div>
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#64748B]">E-Posta</label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#475569]" />
                    <input
                      type="email"
                      value={user?.email ?? ""}
                      disabled
                      className="w-full bg-[#0F1115] border border-[#2B303B] rounded-xl px-4 py-2.5 pl-10 text-sm text-[#64748B] cursor-not-allowed"
                    />
                  </div>
                  <p className="text-xs text-[#4B5563]">E-posta değiştirilemez.</p>
                </div>
              </div>

              {profileMsg && (
                <div className={`mt-4 flex items-center gap-2 text-sm font-medium ${profileMsg.type === "ok" ? "text-emerald-400" : "text-red-400"}`}>
                  {profileMsg.type === "ok" ? <Check className="h-4 w-4" /> : null}
                  {profileMsg.text}
                </div>
              )}
            </div>
            <div className="p-4 border-t border-[#2B303B]/50 flex justify-end gap-3">
              <button
                onClick={() => { setProfileName(user?.name ?? ""); setProfileMsg(null); }}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-[#64748B] hover:text-white hover:bg-[#20252E] transition-all"
              >
                İptal
              </button>
              <button
                onClick={handleProfileSave}
                disabled={profileSaving || profileName.trim() === "" || profileName.trim() === user?.name}
                className="bg-blue-500 hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold px-7 py-2.5 rounded-xl transition-all text-sm shadow-lg shadow-blue-500/20 flex items-center gap-2"
              >
                {profileSaving && <Loader2 className="h-4 w-4 animate-spin" />}
                Kaydet
              </button>
            </div>
          </div>
        )}

        {/* SECURITY */}
        {activeSettingTab === "security" && (
          <div className="animate-in fade-in duration-300 flex-1 flex flex-col">
            <div className="px-6 py-5 border-b border-[#2B303B]">
              <h3 className="text-[17px] font-bold text-white">Güvenlik</h3>
              <p className="text-sm text-[#64748B] mt-0.5">Şifrenizi ve güvenlik ayarlarınızı yönetin.</p>
            </div>
            <div className="p-6 flex-1 flex flex-col gap-8 overflow-y-auto">
              <div>
                <p className="text-sm font-bold text-white mb-4">Şifre Değiştir</p>
                <div className="space-y-4 max-w-md">
                  {[
                    { label: "Mevcut Şifre" },
                    { label: "Yeni Şifre" },
                    { label: "Yeni Şifre (Tekrar)" },
                  ].map(({ label }) => (
                    <div key={label} className="space-y-1.5">
                      <label className="text-xs font-bold uppercase tracking-wider text-[#64748B]">{label}</label>
                      <div className="relative">
                        <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#475569]" />
                        <input type="password" placeholder="••••••••" className="w-full bg-[#0F1115] border border-[#2B303B] rounded-xl px-4 py-2.5 pl-10 text-sm text-white focus:border-blue-500 outline-none transition-all placeholder-[#475569]" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="border-t border-[#2B303B]/50 pt-6">
                <div className="flex items-center justify-between max-w-md">
                  <div>
                    <p className="text-sm font-bold text-white">İki Faktörlü Doğrulama</p>
                    <p className="text-xs text-[#64748B] mt-0.5">Hesabınıza ekstra güvenlik katmanı ekleyin.</p>
                  </div>
                  <div className="rounded-full relative cursor-pointer bg-[#2B303B] hover:bg-[#374151] transition-colors flex-shrink-0" style={{ height: "22px", width: "40px" }}>
                    <div className="absolute top-1 left-1 w-3.5 h-3.5 rounded-full bg-[#64748B] transition-all" />
                  </div>
                </div>
              </div>
              <div className="border-t border-[#2B303B]/50 pt-6">
                <p className="text-sm font-bold text-white mb-3">Aktif Oturumlar</p>
                <div className="space-y-2 max-w-md">
                  {[
                    { device: "Windows PC — Chrome", location: "Istanbul, TR", time: "Şu an aktif", active: true },
                    { device: "Android — Chrome",    location: "Ankara, TR",   time: "2 gün önce",  active: false },
                  ].map((s, i) => (
                    <div key={i} className="flex items-center justify-between bg-[#0F1115] border border-[#2B303B] rounded-xl px-4 py-3">
                      <div>
                        <p className="text-sm text-white font-medium">{s.device}</p>
                        <p className="text-xs text-[#64748B]">{s.location} · {s.time}</p>
                      </div>
                      {s.active
                        ? <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Aktif</span>
                        : <button className="text-xs text-red-400 hover:text-red-300 font-medium transition-colors">Sonlandır</button>
                      }
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-[#2B303B]/50 flex justify-end gap-3">
              <button className="px-5 py-2.5 rounded-xl text-sm font-bold text-[#64748B] hover:text-white hover:bg-[#20252E] transition-all">İptal</button>
              <button className="bg-blue-500 hover:bg-blue-600 text-white font-bold px-7 py-2.5 rounded-xl transition-all text-sm shadow-lg shadow-blue-500/20">Şifreyi Güncelle</button>
            </div>
          </div>
        )}

        {/* ANALYSIS PREFERENCES */}
        {activeSettingTab === "analysis" && (
          <div className="animate-in fade-in duration-300 flex-1 flex flex-col">
            <div className="px-6 py-5 border-b border-[#2B303B]">
              <h3 className="text-[17px] font-bold text-white">Analiz Tercihleri</h3>
              <p className="text-sm text-[#64748B] mt-0.5">Tarama motoru davranışını özelleştirin.</p>
            </div>
            <div className="p-6 flex-1 flex flex-col gap-6 overflow-y-auto">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-white flex items-center gap-2"><Lightbulb className="h-4 w-4 text-yellow-400" /> AI Motoru</p>
                  <p className="text-xs text-[#64748B] mt-0.5">Analiz için kullanılacak dil modelini seçin.</p>
                </div>
                <div className="relative">
                  <select className="appearance-none bg-[#0F1115] border border-[#2B303B] text-sm text-white rounded-xl pl-4 pr-8 py-2.5 outline-none focus:border-blue-500 cursor-pointer">
                    <option>Gemini 2.5 Flash</option>
                    <option>Gemini 1.5 Pro</option>
                    <option>GPT-4o</option>
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#64748B] pointer-events-none" />
                </div>
              </div>
              <div className="border-t border-[#2B303B]/50 pt-5 flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-white flex items-center gap-2"><Globe className="h-4 w-4 text-blue-400" /> Dil</p>
                  <p className="text-xs text-[#64748B] mt-0.5">Arayüz ve rapor çıktı dilini belirleyin.</p>
                </div>
                <div className="relative">
                  <select className="appearance-none bg-[#0F1115] border border-[#2B303B] text-sm text-white rounded-xl pl-4 pr-8 py-2.5 outline-none focus:border-blue-500 cursor-pointer">
                    <option>Türkçe</option>
                    <option>İngilizce</option>
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#64748B] pointer-events-none" />
                </div>
              </div>
              <div className="border-t border-[#2B303B]/50 pt-5 space-y-6">
                {[
                  { label: "Maksimum Aday Sayısı", desc: "AI tarafından analiz edilecek risk adayı limiti.", min: 5, max: 100, defaultValue: 40 },
                  { label: "Eşzamanlı AI İsteği",  desc: "Aynı anda gönderilecek paralel AI isteği sayısı.", min: 1, max: 10, defaultValue: 3 },
                ].map(({ label, desc, min, max, defaultValue }) => (
                  <div key={label}>
                    <p className="text-sm font-bold text-white mb-0.5">{label}</p>
                    <p className="text-xs text-[#64748B] mb-3">{desc}</p>
                    <div className="flex items-center gap-3 max-w-md">
                      <input type="range" min={min} max={max} defaultValue={defaultValue} className="flex-1 accent-blue-500 cursor-pointer" />
                      <span className="text-sm font-bold text-white w-8 text-right">{defaultValue}</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t border-[#2B303B]/50 pt-5">
                {[
                  { label: "Raporları Otomatik Kaydet",     desc: "Analiz tamamlanınca raporu otomatik olarak kaydet.", on: true },
                  { label: "Kırpılmış Analiz Uyarısı",      desc: "Maksimum sınırı aşıldığında uyarı göster.", on: true },
                  { label: "Import-only Adayları Dahil Et", desc: "Yalnızca import satırlarındaki eşleşmeleri tara.", on: false },
                ].map((item, i) => (
                  <div key={i} className={`flex items-center justify-between py-3.5 ${i > 0 ? "border-t border-[#2B303B]/40" : ""}`}>
                    <div>
                      <p className="text-sm font-medium text-white">{item.label}</p>
                      <p className="text-xs text-[#64748B] mt-0.5">{item.desc}</p>
                    </div>
                    <div className={`rounded-full relative cursor-pointer transition-colors flex-shrink-0 ${item.on ? "bg-blue-500" : "bg-[#2B303B]"}`} style={{ height: "22px", width: "40px" }}>
                      <div className={`absolute top-1 w-3.5 h-3.5 rounded-full bg-white shadow-sm transition-all ${item.on ? "right-1" : "left-1"}`} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-4 border-t border-[#2B303B]/50 flex justify-end gap-3">
              <button className="px-5 py-2.5 rounded-xl text-sm font-bold text-[#64748B] hover:text-white hover:bg-[#20252E] transition-all">Varsayılan</button>
              <button className="bg-blue-500 hover:bg-blue-600 text-white font-bold px-7 py-2.5 rounded-xl transition-all text-sm shadow-lg shadow-blue-500/20">Kaydet</button>
            </div>
          </div>
        )}

        {/* NOTIFICATIONS */}
        {activeSettingTab === "notifications" && (
          <div className="animate-in fade-in duration-300 flex-1 flex flex-col">
            <div className="px-6 py-5 border-b border-[#2B303B]">
              <h3 className="text-[17px] font-bold text-white">Bildirimler</h3>
              <p className="text-sm text-[#64748B] mt-0.5">Hangi olaylardan haberdar olmak istediğinizi belirleyin.</p>
            </div>
            <div className="p-6 flex-1 overflow-y-auto">
              {[
                { label: "Analiz Tamamlandı",         desc: "Bir tarama başarıyla tamamlandığında bildirim al.",            on: true },
                { label: "Kritik Risk Tespit Edildi",  desc: "Yüksek veya Ölümcül seviyede risk bulunduğunda uyar.",          on: true },
                { label: "Haftalık Özet",              desc: "Haftanın tarama özetini e-posta ile al.",                      on: false },
                { label: "Sistem Güncellemeleri",      desc: "GuardianAI yeni özellik veya güncelleme aldığında bilgilendir.", on: true },
                { label: "AI Kota Uyarısı",            desc: "Günlük AI kotasının 80 yüzdesine gelindiğinde uyar.",           on: true },
                { label: "Oturum Uyarısı",             desc: "Bilinmeyen bir cihazdan giriş yapıldığında bildir.",           on: false },
              ].map((item, i) => (
                <div key={i} className={`flex items-center justify-between py-4 ${i > 0 ? "border-t border-[#2B303B]/40" : ""}`}>
                  <div>
                    <p className="text-sm font-medium text-white">{item.label}</p>
                    <p className="text-xs text-[#64748B] mt-0.5">{item.desc}</p>
                  </div>
                  <div className={`rounded-full relative cursor-pointer transition-colors flex-shrink-0 ${item.on ? "bg-blue-500" : "bg-[#2B303B]"}`} style={{ height: "22px", width: "40px" }}>
                    <div className={`absolute top-1 w-3.5 h-3.5 rounded-full bg-white shadow-sm transition-all ${item.on ? "right-1" : "left-1"}`} />
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-[#2B303B]/50 flex justify-end">
              <button className="bg-blue-500 hover:bg-blue-600 text-white font-bold px-7 py-2.5 rounded-xl transition-all text-sm shadow-lg shadow-blue-500/20">Kaydet</button>
            </div>
          </div>
        )}

        {/* ABOUT */}
        {activeSettingTab === "about" && (
          <div className="animate-in fade-in duration-300 flex-1 flex flex-col">
            <div className="px-6 py-5 border-b border-[#2B303B]">
              <h3 className="text-[17px] font-bold text-white">Uygulama Hakkında</h3>
              <p className="text-sm text-[#64748B] mt-0.5">Sürüm bilgileri ve lisans.</p>
            </div>
            <div className="p-6 flex-1 flex flex-col gap-6 overflow-y-auto">
              <div className="flex items-center gap-5 pb-6 border-b border-[#2B303B]/50">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-emerald-400 to-blue-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 flex-shrink-0">
                  <ShieldCheck className="h-8 w-8 text-white" strokeWidth={2} />
                </div>
                <div>
                  <p className="text-lg font-bold text-white">Android Resource Guardian AI</p>
                  <p className="text-xs text-[#64748B] mt-0.5">Sürüm 1.0.0 · Build 20260401</p>
                  <span className="inline-block mt-1.5 px-2 py-0.5 text-xs font-bold rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Stabil</span>
                </div>
              </div>
              {[
                { label: "Geliştirici",   value: "GuardianAI Labs" },
                { label: "Lisans",         value: "MIT License" },
                { label: "Backend",        value: "Node.js 22 · Express 5 · MongoDB" },
                { label: "AI Motoru",      value: "Google Gemini 2.5 Flash" },
                { label: "Frontend",       value: "React 18 · TypeScript · Vite" },
                { label: "Son Güncelleme", value: "1 Nisan 2026" },
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center justify-between py-2 border-b border-[#2B303B]/30 last:border-0">
                  <span className="text-sm text-[#64748B]">{label}</span>
                  <span className="text-sm font-medium text-white">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
