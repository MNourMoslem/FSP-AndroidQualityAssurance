import { useNavigate } from "react-router-dom";
import { FaGithub } from "react-icons/fa";
import {
  ShieldCheck,
  ScanSearch,
  Cpu,
  Sparkles,
  ArrowRight,
  Lock,
  Zap,
  FileCode2,
  ChevronRight,
} from "lucide-react";

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#0B0D12] text-[#E2E8F0] font-sans overflow-x-hidden">
      {/* NAV */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-[#0B0D12]/80 border-b border-[#1E232E]/60">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-blue-500 shadow-lg shadow-emerald-500/20">
              <ShieldCheck className="h-5 w-5 text-white" strokeWidth={2} />
            </div>
            <span className="text-[15px] font-black text-white tracking-wide">
              Guardian<span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-400"> AI</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-[#8B98AB] hover:text-white transition-colors font-medium">Özellikler</a>
            <a href="#how-it-works" className="text-sm text-[#8B98AB] hover:text-white transition-colors font-medium">Nasıl Çalışır</a>
            <a href="#tech" className="text-sm text-[#8B98AB] hover:text-white transition-colors font-medium">Teknoloji</a>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/auth")}
              className="text-sm font-bold text-[#94A3B8] hover:text-white transition-colors px-4 py-2"
            >
              Giriş Yap
            </button>
            <button
              onClick={() => navigate("/register")}
              className="text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-blue-500/20"
            >
              Ücretsiz Başla
            </button>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative pt-32 pb-24 md:pt-44 md:pb-32">
        {/* Glow effects */}
        <div className="absolute top-[10%] left-[15%] h-[500px] w-[500px] rounded-full bg-blue-500/8 blur-[150px] pointer-events-none" />
        <div className="absolute top-[30%] right-[10%] h-[400px] w-[400px] rounded-full bg-emerald-500/6 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-[300px] w-[600px] rounded-full bg-purple-500/5 blur-[100px] pointer-events-none" />

        <div className="relative max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#1A1D24] border border-[#2B303B] text-xs font-bold text-[#94A3B8] mb-8">
            <Sparkles className="h-3.5 w-3.5 text-blue-400" />
            Gemini AI destekli statik analiz motoru
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.1] mb-6">
            Android Kodunuzu{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-blue-400 to-purple-400">
              AI ile Koruyun
            </span>
          </h1>

          <p className="text-lg md:text-xl text-[#8B98AB] max-w-2xl mx-auto mb-10 leading-relaxed">
            Kotlin ve Android projelerinizi yükleyin, güvenlik açıklarını otomatik tespit edin.
            AST statik analiz + Gemini AI ile derinlemesine risk raporu alın.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigate("/register")}
              className="group flex items-center gap-2.5 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold px-8 py-4 rounded-2xl transition-all shadow-2xl shadow-blue-500/25 text-[15px]"
            >
              Hemen Başla
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => navigate("/auth")}
              className="flex items-center gap-2.5 bg-[#1A1D24] border border-[#2B303B] hover:border-[#374151] text-white font-bold px-8 py-4 rounded-2xl transition-all text-[15px]"
            >
              Giriş Yap
              <ChevronRight className="h-4 w-4 text-[#64748B]" />
            </button>
          </div>

          {/* Stats row */}
          <div className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto">
            {[
              { value: "50+", label: "Güvenlik Kuralı" },
              { value: "AI", label: "Gemini 2.5 Flash" },
              { value: "<30s", label: "Ortalama Tarama" },
            ].map(({ value, label }) => (
              <div key={label} className="text-center">
                <p className="text-2xl md:text-3xl font-black text-white">{value}</p>
                <p className="text-xs text-[#64748B] font-medium mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="relative py-24 md:py-32">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-4">
              Neden Guardian AI?
            </h2>
            <p className="text-[#8B98AB] text-lg max-w-xl mx-auto">
              Android uygulamalarınızın güvenliğini tek bir platform üzerinden yönetin.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: ScanSearch,
                color: "blue",
                title: "AST Statik Analiz",
                desc: "Kotlin dosyalarınızı soyut sözdizimi ağacı ile tarar, güvenlik açığı adaylarını otomatik tespit eder.",
              },
              {
                icon: Cpu,
                color: "emerald",
                title: "Gemini AI Raporu",
                desc: "Her risk adayı Google Gemini AI'a gönderilir ve detaylı problem-etki-çözüm raporu oluşturulur.",
              },
              {
                icon: Lock,
                color: "purple",
                title: "Güvenli Altyapı",
                desc: "JWT tabanlı kimlik doğrulama, rate limiting, request audit ve helmet güvenlik katmanları.",
              },
              {
                icon: Zap,
                color: "amber",
                title: "Hızlı Tarama",
                desc: "ZIP dosyanızı yükleyin, saniyeler içinde analiz sonuçlarına ulaşın. Paralel AI istekleri ile hızlandırılmış.",
              },
              {
                icon: FileCode2,
                color: "rose",
                title: "Detaylı Raporlama",
                desc: "Severity bazlı sıralama, filtreleme ve şüpheli/önerilen kod karşılaştırmalı bulgu detayları.",
              },
              {
                icon: FaGithub,
                color: "cyan",
                title: "Açık Kaynak",
                desc: "MIT lisansı ile açık kaynak. Kendi altyapınızda barındırın, ihtiyaçlarınıza göre özelleştirin.",
              },
            ].map(({ icon: Icon, color, title, desc }) => {
              const colorMap: Record<string, string> = {
                blue: "bg-blue-500/10 text-blue-400 border-blue-500/20",
                emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
                purple: "bg-purple-500/10 text-purple-400 border-purple-500/20",
                amber: "bg-amber-500/10 text-amber-400 border-amber-500/20",
                rose: "bg-rose-500/10 text-rose-400 border-rose-500/20",
                cyan: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
              };
              return (
                <div
                  key={title}
                  className="group rounded-2xl bg-[#12151B] border border-[#1E232E] p-7 hover:border-[#2B303B] hover:bg-[#161920] transition-all"
                >
                  <div className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border ${colorMap[color]} mb-5`}>
                    <Icon className="h-6 w-6" strokeWidth={1.5} />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
                  <p className="text-sm text-[#8B98AB] leading-relaxed">{desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="relative py-24 md:py-32 bg-[#0D0F14]">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-4">
              Nasıl Çalışır?
            </h2>
            <p className="text-[#8B98AB] text-lg max-w-xl mx-auto">
              3 basit adımda Android projenizin güvenlik analizini tamamlayın.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "ZIP Yükleyin",
                desc: "Android projenizi .zip olarak yükleyin. Sistem otomatik olarak Kotlin dosyalarını ayıklar.",
                gradient: "from-blue-500 to-cyan-400",
              },
              {
                step: "02",
                title: "AI Analizi",
                desc: "AST parser risk adaylarını belirler, Gemini AI her adayı derinlemesine analiz eder.",
                gradient: "from-emerald-500 to-blue-400",
              },
              {
                step: "03",
                title: "Rapor Alın",
                desc: "Severity, problem, etki, çözüm ve kod önerileri içeren detaylı raporu inceleyin.",
                gradient: "from-purple-500 to-pink-400",
              },
            ].map(({ step, title, desc, gradient }) => (
              <div key={step} className="relative text-center">
                <div className={`inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} shadow-lg mb-6`}>
                  <span className="text-xl font-black text-white">{step}</span>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
                <p className="text-sm text-[#8B98AB] leading-relaxed max-w-xs mx-auto">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TECH STACK */}
      <section id="tech" className="relative py-24 md:py-32">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-4">
              Teknoloji Yığını
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              "React 18", "TypeScript", "TailwindCSS", "Vite",
              "Node.js 22", "Express 5", "MongoDB", "Gemini AI",
            ].map((tech) => (
              <div
                key={tech}
                className="rounded-xl bg-[#12151B] border border-[#1E232E] px-5 py-4 text-center text-sm font-bold text-[#94A3B8] hover:text-white hover:border-[#2B303B] transition-all"
              >
                {tech}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-24 md:py-32 bg-[#0D0F14]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[500px] w-[500px] rounded-full bg-blue-500/8 blur-[150px]" />
        </div>
        <div className="relative max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight mb-4">
            Kodunuzu Korumaya Başlayın
          </h2>
          <p className="text-[#8B98AB] text-lg mb-10 max-w-xl mx-auto">
            Ücretsiz hesap oluşturun ve Android projenizin güvenlik analizini hemen başlatın.
          </p>
          <button
            onClick={() => navigate("/register")}
            className="group inline-flex items-center gap-2.5 bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold px-10 py-4 rounded-2xl transition-all shadow-2xl shadow-blue-500/25 text-[15px]"
          >
            Ücretsiz Hesap Oluştur
            <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#1E232E] py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-400" strokeWidth={2} />
            <span className="text-sm font-bold text-[#64748B]">
              Android Resource Guardian AI
            </span>
          </div>
          <p className="text-xs text-[#4B5563]">
            MIT License · GuardianAI Labs · 2026
          </p>
        </div>
      </footer>
    </div>
  );
}
