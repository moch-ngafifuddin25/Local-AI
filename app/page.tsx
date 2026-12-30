'use client';

import { useEffect, useRef, useState } from 'react';

type Scene = {
  id: number;
  label: string;
  tag: string;
  headline: string;
  voiceover: string;
  duration: number;
};

type SkillItem = {
  id: string;
  name: string;
};

const DEFAULT_SCENES: Scene[] = [
  {
    id: 1,
    label: 'Scene 1: Hook',
    tag: 'Hook',
    headline: 'Bangun Pagi Tapi Tetap Sulit Fokus?',
    voiceover: 'Coba ubah 15 menit pertama setelah bangun tidur dengan tiga kebiasaan kecil ini.',
    duration: 5,
  },
  {
    id: 2,
    label: 'Scene 2: Poin Utama',
    tag: 'Poin Utama',
    headline: 'Tunda Layar HP, Minum Air & Tulis 1 Prioritas',
    voiceover: 'Hindari membuka media sosial, minum segelas air putih, dan tentukan satu tugas paling penting hari ini.',
    duration: 5,
  },
  {
    id: 3,
    label: 'Scene 3: Call to Action',
    tag: 'Call to Action',
    headline: 'Simpan & Coba Besok Pagi!',
    voiceover: 'Ikuti akun ini untuk tips produktivitas sederhana lainnya yang bisa langsung kamu praktikkan.',
    duration: 5,
  },
];

const SCRIPT_PRESETS: Scene[][] = [
  [
    {
      id: 1,
      label: 'Scene 1: Hook',
      tag: 'Hook',
      headline: 'Kenapa Konten AI Lokal Lebih Hemat?',
      voiceover: 'Kamu tidak perlu bayar langganan mahal tiap bulan untuk produksi video pendek yang konsisten.',
      duration: 5,
    },
    {
      id: 2,
      label: 'Scene 2: Poin Utama',
      tag: 'Poin Utama',
      headline: 'Gabungkan qwen3:8b & Kode Remotion',
      voiceover: 'Gunakan qwen3 untuk menulis naskah terstruktur, lalu biar qwen2.5-coder merakit animasi visualnya secara otomatis.',
      duration: 5,
    },
    {
      id: 3,
      label: 'Scene 3: Call to Action',
      tag: 'Call to Action',
      headline: 'Mulai Studio AI di Laptopmu!',
      voiceover: 'Simpan panduan ini dan coba bangun workflow konten lokal pertamamu sekarang.',
      duration: 5,
    },
  ],
  [
    {
      id: 1,
      label: 'Scene 1: Hook',
      tag: 'Hook',
      headline: 'Baterai Laptop Cepat Habis?',
      voiceover: 'Tiga pengaturan ringan ini sering terlewat, padahal bisa menghemat daya hingga dua jam lebih lama.',
      duration: 5,
    },
    {
      id: 2,
      label: 'Scene 2: Poin Utama',
      tag: 'Poin Utama',
      headline: 'Batasi Aplikasi Background & Kecerahan',
      voiceover: 'Aktifkan mode hemat baterai, matikan aplikasi startup yang tidak penting, dan turunkan refresh rate saat bekerja.',
      duration: 5,
    },
    {
      id: 3,
      label: 'Scene 3: Call to Action',
      tag: 'Call to Action',
      headline: 'Bagikan ke Teman Kerjamu!',
      voiceover: 'Cek pengaturan laptopmu sekarang dan rasakan bedanya di aktivitas harian.',
      duration: 5,
    },
  ],
];

const ACCENT_COLORS = [
  { color: '#E84C2B', title: 'Vermilion' },
  { color: '#0F766E', title: 'Emerald Gelap' },
  { color: '#D97706', title: 'Amber Hangat' },
  { color: '#2563EB', title: 'Cobalt Bersih' },
  { color: '#F4F4F5', title: 'Putih Editorial' },
];

export default function LokalFrameStudioPage() {
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '16:9'>('9:16');
  const [topic, setTopic] = useState('3 kebiasaan pagi sederhana agar fokus kerja meningkat 2x lipat');
  const [template, setTemplate] = useState('Motion Explainer');
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [selectedSkill, setSelectedSkill] = useState('explainer-video');

  const [scenes, setScenes] = useState<Scene[]>(DEFAULT_SCENES);
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [animKey, setAnimKey] = useState(0);

  const [accentColor, setAccentColor] = useState('#E84C2B');
  const [captionSize, setCaptionSize] = useState(12);
  const [transitionClass, setTransitionClass] = useState('anim-slide-up');
  const [subtitlePos, setSubtitlePos] = useState<'bottom' | 'center' | 'compact'>('bottom');
  const [inspectorTab, setInspectorTab] = useState<'visual' | 'code'>('visual');

  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [ttsStatus, setTtsStatus] = useState('Voiceover (TTS Lokal) • Siap disinkronisasi');
  const [isSyncingTTS, setIsSyncingTTS] = useState(false);

  const [showExportModal, setShowExportModal] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [renderStatus, setRenderStatus] = useState('Menyiapkan komposisi Remotion...');
  const [renderDone, setRenderDone] = useState(false);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const presetCounterRef = useRef(0);
  const renderTimerRef = useRef<NodeJS.Timeout | null>(null);
  const toastTimerRef = useRef<NodeJS.Timeout | null>(null);

  const totalDuration = scenes.reduce((acc, s) => acc + s.duration, 0) || 15;
  const activeScene = scenes[activeSceneIndex] || scenes[0];

  // Muat daftar skill GitHub jika route /api/skills sudah ada
  useEffect(() => {
    fetch('/api/skills')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.skills?.length) {
          setSkills(data.skills);
          setSelectedSkill(data.skills[0].id);
        }
      })
      .catch(() => {});
  }, []);

  // Playback Timeline Sequencer
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + 0.1;
        const wrapped = next >= totalDuration ? 0 : next;
        const newIdx = Math.min(scenes.length - 1, Math.floor(wrapped / 5));
        if (newIdx !== activeSceneIndex) {
          setActiveSceneIndex(newIdx);
          setAnimKey((k) => k + 1);
        }
        return wrapped;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [isPlaying, totalDuration, scenes.length, activeSceneIndex]);

  function showToast(msg: string) {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 2600);
  }

  function selectScene(idx: number, jumpPlayhead = false) {
    setActiveSceneIndex(idx);
    setAnimKey((k) => k + 1);
    if (jumpPlayhead) {
      setCurrentTime(idx * 5);
    }
  }

  function updateSceneField(idx: number, field: 'headline' | 'voiceover', value: string) {
    setScenes((prev) => {
      const next = [...prev];
      next[idx] = { ...next[idx], [field]: value };
      return next;
    });
  }

  async function handleGenerateScript() {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/generate-script', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, skillId: selectedSkill, ratio: aspectRatio }),
      });

      if (!res.ok) throw new Error('API fallback');
      const data = await res.json();
      if (data?.scenes?.length) {
        const mapped: Scene[] = data.scenes.map((s: any, i: number) => ({
          id: s.id || i + 1,
          label: `Scene ${i + 1}: ${s.type || s.tag || 'Adegan'}`,
          tag: s.type || s.tag || 'Adegan',
          headline: s.caption || s.headline || '',
          voiceover: s.voiceover || '',
          duration: s.duration || 5,
        }));
        setScenes(mapped);
        setActiveSceneIndex(0);
        setCurrentTime(0);
        setAnimKey((k) => k + 1);
        showToast('Naskah baru berhasil dibuat oleh qwen3:8b');
        return;
      }
      throw new Error('Format tidak sesuai');
    } catch {
      // Fallback ke preset lokal jika Ollama belum berjalan
      const nextPreset = SCRIPT_PRESETS[presetCounterRef.current % SCRIPT_PRESETS.length];
      presetCounterRef.current += 1;
      setScenes(nextPreset.map((s) => ({ ...s })));
      setActiveSceneIndex(0);
      setCurrentTime(0);
      setAnimKey((k) => k + 1);
      showToast('Naskah simulasi dimuat (pastikan Ollama aktif untuk live qwen3:8b)');
    } finally {
      setIsGenerating(false);
    }
  }

  function handleSyncTTS() {
    setIsSyncingTTS(true);
    setTimeout(() => {
      setIsSyncingTTS(false);
      setTtsStatus(`Voiceover (TTS Lokal) • Tersinkronisasi ${totalDuration.toFixed(1)}s (44.1kHz)`);
      showToast('Audio voiceover berhasil disinkronisasi ke timeline');
    }, 750);
  }

  function getRemotionCode(): string {
    const [width, height] = aspectRatio === '9:16' ? [1080, 1920] : [1920, 1080];
    return `// Dihasilkan untuk qwen2.5-coder:7b
import { AbsoluteFill, useCurrentFrame, spring } from 'remotion';

export const Scene${activeScene.id} = () => {
  const frame = useCurrentFrame();
  const scale = spring({ frame, fps: 30, config: { damping: 14 } });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#121211',
        fontFamily: 'Poppins, sans-serif',
        justifyContent: 'center',
        alignItems: 'center',
        padding: ${aspectRatio === '9:16' ? 64 : 96},
      }}
    >
      {/* Config: ${width}x${height} | Template: ${template} */}
      <h1 style={{
        color: '#FFFFFF',
        fontSize: ${aspectRatio === '9:16' ? 54 : 62},
        fontWeight: 700,
        textAlign: 'center',
        transform: \`scale(\${scale})\`,
      }}>
        "${activeScene.headline.replace(/"/g, '\\"')}"
      </h1>

      <div style={{
        width: 56, height: 4,
        backgroundColor: '${accentColor}',
        margin: '24px 0',
      }} />

      <p style={{
        color: '#E4E4E7',
        fontSize: ${Math.round(captionSize * 2.2)},
        textAlign: 'center',
      }}>
        "${activeScene.voiceover.replace(/"/g, '\\"')}"
      </p>
    </AbsoluteFill>
  );
};`;
  }

  function handleCopyCode() {
    navigator.clipboard.writeText(getRemotionCode());
    showToast('Kode Remotion disalin ke clipboard');
  }

  function openExportModal() {
    if (isPlaying) setIsPlaying(false);
    setShowExportModal(true);
    setRenderProgress(0);
    setRenderStatus('Menyiapkan komposisi Remotion...');
    setRenderDone(false);

    if (renderTimerRef.current) clearInterval(renderTimerRef.current);
    let progress = 0;
    renderTimerRef.current = setInterval(() => {
      progress += Math.floor(Math.random() * 14) + 8;
      if (progress >= 100) {
        progress = 100;
        if (renderTimerRef.current) clearInterval(renderTimerRef.current);
        setRenderStatus('Proses selesai');
        setRenderDone(true);
      } else if (progress > 65) {
        setRenderStatus('Menggabungkan audio & encoding FFmpeg...');
      } else if (progress > 30) {
        setRenderStatus('Merender frame motion graphics...');
      }
      setRenderProgress(progress);
    }, 220);
  }

  function closeExportModal() {
    if (renderTimerRef.current) clearInterval(renderTimerRef.current);
    setShowExportModal(false);
  }

  const formattedCurrentTime = `00:${currentTime.toFixed(1).padStart(4, '0')}`;
  const formattedTotalTime = `00:${totalDuration.toFixed(1).padStart(4, '0')}`;
  const playheadPercent = (currentTime / totalDuration) * 100;

  return (
    <div className="h-screen flex flex-col bg-canvas text-ink">
      {/* 1. HEADER BAR ATAS (56px) */}
      <header className="h-14 shrink-0 bg-surface border-b border-line px-4 lg:px-5 flex items-center justify-between gap-4 z-30">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-ink flex items-center justify-center shrink-0">
            <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="16" rx="2.5" />
              <path d="M10 9l5 3-5 3V9z" fill="currentColor" />
            </svg>
          </div>
          <div className="leading-none truncate">
            <div className="text-sm font-semibold tracking-tight text-ink">
              LokalFrame <span className="font-normal text-ink-muted">Studio</span>
            </div>
            <div className="text-[10px] text-ink-dim mt-0.5 hidden sm:block">
              Workstation Produksi Video AI Lokal
            </div>
          </div>

          <div className="h-5 w-px bg-line hidden md:block mx-1" />

          <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-full bg-emeraldPro-soft border border-emerald-200/80">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-50" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emeraldPro" />
            </span>
            <span className="text-[11px] font-medium text-emeraldPro whitespace-nowrap">
              Ollama Aktif • qwen3:8b &amp; qwen2.5-coder:7b
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className="hidden sm:flex items-center bg-canvas border border-line rounded-lg p-0.5">
            <button
              onClick={() => setAspectRatio('9:16')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                aspectRatio === '9:16'
                  ? 'bg-surface text-ink shadow-sm border border-line/80'
                  : 'text-ink-muted hover:text-ink border border-transparent'
              }`}
            >
              9:16 <span className="hidden lg:inline text-ink-muted font-normal">Reels/TikTok</span>
            </button>
            <button
              onClick={() => setAspectRatio('16:9')}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                aspectRatio === '16:9'
                  ? 'bg-surface text-ink shadow-sm border border-line/80'
                  : 'text-ink-muted hover:text-ink border border-transparent'
              }`}
            >
              16:9 <span className="hidden lg:inline text-ink-dim font-normal">YouTube</span>
            </button>
          </div>

          <button
            onClick={openExportModal}
            className="flex items-center gap-2 bg-vermilion hover:bg-vermilion-hover active:scale-[0.98] text-white font-medium text-xs px-4 py-2 rounded-lg transition-all shadow-sm cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            <span>Export MP4</span>
          </button>
        </div>
      </header>

      {/* 2. AREA KERJA UTAMA (3 KOLOM) */}
      <main className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto lg:overflow-hidden">
        {/* KOLOM KIRI: IDE & NASKAH (HULU) */}
        <aside className="w-full lg:w-[320px] xl:w-[350px] shrink-0 bg-surface border-b lg:border-b-0 lg:border-r border-line flex flex-col min-h-0">
          <div className="px-4 py-3 border-b border-line flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-vermilion" />
              <h2 className="text-xs font-semibold tracking-tight text-ink">
                Ide &amp; Naskah <span className="font-normal text-ink-dim">• Hulu</span>
              </h2>
            </div>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-canvas border border-line text-ink-muted">
              {scenes.length} Adegan
            </span>
          </div>

          <div className="p-4 border-b border-line bg-canvas/50 space-y-3">
            <div>
              <label className="block text-[11px] font-medium text-ink-muted mb-1.5">Topik Konten</label>
              <textarea
                rows={2}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Masukkan ide video singkat..."
                className="w-full bg-surface border border-line rounded-lg px-3 py-2 text-xs text-ink placeholder-ink-dim focus:outline-none focus:border-vermilion transition-colors resize-none leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-ink-muted mb-1.5">Gaya Visual / Template</label>
              <select
                value={template}
                onChange={(e) => {
                  setTemplate(e.target.value);
                  setAnimKey((k) => k + 1);
                }}
                className="w-full bg-surface border border-line rounded-lg px-3 py-2 text-xs font-medium text-ink focus:outline-none focus:border-vermilion cursor-pointer"
              >
                <option value="Motion Explainer">Motion Explainer</option>
                <option value="Tipografi Kinetik">Tipografi Kinetik</option>
                <option value="Storytelling">Storytelling</option>
              </select>
            </div>

            {skills.length > 0 && (
              <div>
                <label className="block text-[11px] font-medium text-ink-muted mb-1.5">Skill GitHub Aktif</label>
                <select
                  value={selectedSkill}
                  onChange={(e) => setSelectedSkill(e.target.value)}
                  className="w-full bg-surface border border-line rounded-lg px-3 py-2 text-xs font-medium text-ink focus:outline-none focus:border-vermilion cursor-pointer"
                >
                  {skills.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <button
              onClick={handleGenerateScript}
              disabled={isGenerating}
              className={`w-full flex items-center justify-center gap-2 bg-vermilion hover:bg-vermilion-hover active:scale-[0.99] text-white font-medium text-xs py-2.5 rounded-lg transition-all shadow-sm cursor-pointer ${
                isGenerating ? 'opacity-80' : ''
              }`}
            >
              <svg
                className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6l2.1 2.1M5.6 18.4l2.1-2.1m8.6-8.6l2.1-2.1" />
              </svg>
              <span>{isGenerating ? 'Menyusun naskah via qwen3:8b...' : 'Generate Naskah (qwen3:8b)'}</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
            {scenes.map((scene, idx) => {
              const isActive = idx === activeSceneIndex;
              return (
                <div
                  key={scene.id}
                  onClick={() => selectScene(idx)}
                  className={`rounded-xl border p-3 transition-all cursor-pointer ${
                    isActive
                      ? 'bg-surface border-vermilion shadow-sm ring-1 ring-vermilion/20'
                      : 'bg-canvas/70 border-line hover:bg-surface'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-[11px] font-semibold ${isActive ? 'text-vermilion' : 'text-ink'}`}>
                      {scene.label}
                    </span>
                    <span className="text-[10px] font-mono text-ink-dim">{scene.duration}s</span>
                  </div>
                  <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
                    <div>
                      <label className="block text-[10px] text-ink-dim mb-0.5">Teks Layar</label>
                      <input
                        type="text"
                        value={scene.headline}
                        onChange={(e) => updateSceneField(idx, 'headline', e.target.value)}
                        className="w-full bg-surface border border-line rounded-md px-2.5 py-1.5 text-[11px] font-medium text-ink focus:outline-none focus:border-vermilion"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-ink-dim mb-0.5">Narasi Voiceover</label>
                      <textarea
                        rows={2}
                        value={scene.voiceover}
                        onChange={(e) => updateSceneField(idx, 'voiceover', e.target.value)}
                        className="w-full bg-surface border border-line rounded-md px-2.5 py-1.5 text-[11px] text-ink-muted focus:outline-none focus:border-vermilion resize-none leading-snug"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </aside>

        {/* KOLOM TENGAH: LIVE STUDIO PREVIEW MONITOR */}
        <section className="flex-1 bg-canvas flex flex-col min-w-0 min-h-[430px] relative">
          <div className="px-5 py-3 flex items-center justify-between border-b border-line bg-surface/60">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-semibold text-ink">Live Preview Monitor</span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-canvas border border-line text-ink-muted">
                {aspectRatio === '9:16' ? '1080×1920 · 30fps' : '1920×1080 · 30fps'}
              </span>
            </div>
            <span className="text-[11px] font-medium text-vermilion">{activeScene.label}</span>
          </div>

          <div className="flex-1 bg-monitor monitor-grid flex items-center justify-center p-5 sm:p-8 overflow-hidden relative">
            <div
              className={`relative bg-[#1A1A18] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col justify-between transition-all duration-300 ${
                aspectRatio === '9:16' ? 'aspect-[9/16] h-full max-h-[460px]' : 'aspect-video w-full max-w-[680px]'
              }`}
            >
              <div className="absolute top-0 left-0 right-0 h-1 transition-colors" style={{ backgroundColor: accentColor }} />

              <div className="relative z-10 px-5 pt-5 flex items-center justify-between">
                <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-zinc-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accentColor }} />
                  <span>{template.toUpperCase()}</span>
                </span>
                <span className="text-[10px] font-mono text-zinc-500">
                  0{activeSceneIndex + 1} / 0{scenes.length}
                </span>
              </div>

              <div className="relative z-10 px-6 flex-1 flex flex-col items-center justify-center text-center">
                <div className="mb-3 px-2.5 py-0.5 rounded-full border border-white/15 bg-white/5 text-[10px] font-semibold uppercase tracking-widest text-zinc-300">
                  {activeScene.tag}
                </div>
                <h3
                  key={animKey}
                  className={`text-white font-bold leading-tight tracking-tight text-2xl sm:text-3xl ${transitionClass}`}
                >
                  {activeScene.headline}
                </h3>
                <div className="w-10 h-0.5 my-4 rounded-full transition-colors" style={{ backgroundColor: accentColor }} />
              </div>

              <div
                className={`relative z-10 transition-all ${
                  subtitlePos === 'bottom'
                    ? 'px-5 pb-6'
                    : subtitlePos === 'center'
                    ? 'px-5 pb-20'
                    : 'px-8 pb-4 opacity-90'
                }`}
              >
                <div className="bg-black/55 backdrop-blur-md border border-white/10 rounded-xl px-4 py-2.5 text-center">
                  <p
                    className="text-zinc-100 leading-relaxed font-medium"
                    style={{ fontSize: `${captionSize}px` }}
                  >
                    {activeScene.voiceover}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="px-5 py-3 bg-surface border-t border-line flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsPlaying((p) => !p)}
                className="flex items-center gap-2 bg-ink hover:bg-zinc-800 text-white text-xs font-medium px-3.5 py-1.5 rounded-lg transition-all cursor-pointer"
              >
                {isPlaying ? (
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
                  </svg>
                ) : (
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
                <span>{isPlaying ? 'Jeda' : 'Putar'}</span>
              </button>

              <div className="text-xs font-mono tabular-nums text-ink-muted">
                <span className="text-ink font-medium">{formattedCurrentTime}</span>
                <span className="mx-1 text-ink-dim">/</span>
                <span>{formattedTotalTime}</span>
              </div>
            </div>

            <button
              onClick={handleSyncTTS}
              className="flex items-center gap-1.5 bg-canvas hover:bg-line/70 border border-line text-ink text-xs font-medium px-3 py-1.5 rounded-lg transition-all cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 text-emeraldPro" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="23" />
                <line x1="8" y1="23" x2="16" y2="23" />
              </svg>
              <span>{isSyncingTTS ? 'Menyinkronkan...' : 'Sinkronisasi Audio (TTS)'}</span>
            </button>
          </div>
        </section>

        {/* KOLOM KANAN: INSPECTOR & KODE MOTION */}
        <aside className="w-full lg:w-[320px] xl:w-[360px] shrink-0 bg-surface border-t lg:border-t-0 lg:border-l border-line flex flex-col min-h-0">
          <div className="p-2 border-b border-line bg-canvas/50">
            <div className="grid grid-cols-2 gap-1 bg-canvas border border-line rounded-lg p-0.5">
              <button
                onClick={() => setInspectorTab('visual')}
                className={`py-1.5 px-2 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                  inspectorTab === 'visual'
                    ? 'bg-surface text-ink shadow-sm border border-line/70'
                    : 'text-ink-muted hover:text-ink border border-transparent'
                }`}
              >
                Properti Visual
              </button>
              <button
                onClick={() => setInspectorTab('code')}
                className={`py-1.5 px-2 rounded-md text-[11px] font-medium transition-all cursor-pointer ${
                  inspectorTab === 'code'
                    ? 'bg-surface text-ink shadow-sm border border-line/70'
                    : 'text-ink-muted hover:text-ink border border-transparent'
                }`}
              >
                Kode Remotion
              </button>
            </div>
          </div>

          {inspectorTab === 'visual' ? (
            <div className="flex-1 overflow-y-auto p-4 space-y-5">
              <div>
                <label className="block text-[11px] font-semibold text-ink mb-2">Warna Aksen Video</label>
                <div className="flex items-center gap-2.5">
                  {ACCENT_COLORS.map((item) => (
                    <button
                      key={item.color}
                      title={item.title}
                      onClick={() => setAccentColor(item.color)}
                      className={`w-7 h-7 rounded-full border border-line/60 ring-offset-2 transition-all cursor-pointer ${
                        accentColor === item.color ? 'ring-2' : 'hover:ring-2'
                      }`}
                      style={{
                        backgroundColor: item.color,
                        ['--tw-ring-color' as any]: item.color === '#F4F4F5' ? '#14141366' : item.color,
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="h-px bg-line" />

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-[11px] font-semibold text-ink">Ukuran Font Caption</label>
                  <span className="text-[11px] font-mono text-ink-muted">{captionSize}px</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={18}
                  value={captionSize}
                  onChange={(e) => setCaptionSize(Number(e.target.value))}
                  className="w-full studio-slider"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-ink mb-2">Gaya &amp; Kecepatan Transisi</label>
                <select
                  value={transitionClass}
                  onChange={(e) => {
                    setTransitionClass(e.target.value);
                    setAnimKey((k) => k + 1);
                  }}
                  className="w-full bg-canvas border border-line rounded-lg px-3 py-2 text-xs font-medium text-ink focus:outline-none focus:border-vermilion cursor-pointer"
                >
                  <option value="anim-slide-up">Slide Up (Halus - 0.55s)</option>
                  <option value="anim-zoom-in">Zoom In (Cepat - 0.50s)</option>
                  <option value="anim-pop">Pop Elastic (Dinamis - 0.48s)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-ink mb-2">Posisi Subtitle</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'bottom', label: 'Bawah' },
                    { id: 'center', label: 'Tengah' },
                    { id: 'compact', label: 'Minimal' },
                  ].map((pos) => (
                    <button
                      key={pos.id}
                      onClick={() => setSubtitlePos(pos.id as 'bottom' | 'center' | 'compact')}
                      className={`py-1.5 rounded-lg text-[11px] font-medium border cursor-pointer transition-all ${
                        subtitlePos === pos.id
                          ? 'border-vermilion bg-vermilion-soft text-vermilion'
                          : 'border-line bg-canvas text-ink-muted hover:text-ink'
                      }`}
                    >
                      {pos.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-canvas border border-line">
                <div className="flex items-center gap-2 text-[11px] font-semibold text-ink mb-1">
                  <span className="w-2 h-2 rounded-full bg-emeraldPro" />
                  Model Coder Terhubung
                </div>
                <p className="text-[11px] text-ink-muted leading-relaxed">
                  Setiap perubahan properti di atas langsung disinkronkan ke tab{' '}
                  <span className="font-medium text-ink">Kode Remotion (qwen2.5-coder:7b)</span>.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="px-4 py-2.5 border-b border-line flex items-center justify-between bg-canvas/40">
                <span className="text-[11px] font-medium text-ink-muted">
                  SceneComponent.tsx <span className="text-ink-dim">(qwen2.5-coder:7b)</span>
                </span>
                <button
                  onClick={handleCopyCode}
                  className="text-[11px] font-medium text-vermilion hover:text-vermilion-hover flex items-center gap-1 cursor-pointer"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                  Salin Kode
                </button>
              </div>
              <div className="flex-1 bg-monitor p-4 overflow-auto dark-scroll">
                <pre className="text-[11px] leading-relaxed text-zinc-300 font-mono whitespace-pre">
                  {getRemotionCode()}
                </pre>
              </div>
            </div>
          )}
        </aside>
      </main>

      {/* 3. BOTTOM DOCK: TIMELINE SEQUENCER */}
      <footer className="h-[136px] shrink-0 bg-surface border-t border-line px-4 lg:px-5 py-3 flex flex-col justify-between z-20">
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Timeline Sequencer
            </span>
            <span className="text-[10px] text-ink-dim">• Klik adegan untuk lompat</span>
          </div>
          <div className="flex items-center gap-3 text-[10px] text-ink-muted font-mono">
            <span>00s</span>
            <span>05s</span>
            <span>10s</span>
            <span>{totalDuration}s</span>
          </div>
        </div>

        <div className="relative flex-1 flex flex-col justify-center gap-1.5 overflow-hidden">
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-vermilion z-20 pointer-events-none transition-all duration-75"
            style={{ left: `${playheadPercent}%` }}
          >
            <div className="w-2.5 h-2.5 bg-vermilion rounded-full -ml-[4px] -mt-0.5 shadow-sm" />
          </div>

          <div className="h-9 flex gap-1.5 w-full relative z-10">
            {scenes.map((scene, idx) => {
              const isActive = idx === activeSceneIndex;
              return (
                <button
                  key={scene.id}
                  onClick={() => selectScene(idx, true)}
                  className={`flex-1 h-full rounded-md border px-3 flex items-center justify-between transition-all cursor-pointer overflow-hidden ${
                    isActive
                      ? 'bg-vermilion-soft border-vermilion text-vermilion shadow-sm'
                      : 'bg-canvas border-line text-ink-muted hover:bg-surface hover:text-ink'
                  }`}
                >
                  <span className="text-[11px] font-medium truncate">{scene.label}</span>
                  <span className="text-[10px] font-mono opacity-75 ml-2 shrink-0">{scene.duration}s</span>
                </button>
              );
            })}
          </div>

          <div className="h-6 bg-emeraldPro-soft border border-emerald-200/80 rounded-md px-3 flex items-center gap-2 relative overflow-hidden">
            <svg className="w-3 h-3 text-emeraldPro shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
            <span className="text-[10px] font-medium text-emeraldPro truncate">{ttsStatus}</span>
            <div className="flex-1 flex items-center gap-0.5 h-3 opacity-45 overflow-hidden ml-2">
              {[6, 12, 8, 10, 4, 12, 8, 6, 12, 8, 4, 10, 12, 6, 8].map((h, i) => (
                <span key={i} className="w-0.5 bg-emeraldPro rounded-full" style={{ height: `${h}px` }} />
              ))}
            </div>
          </div>
        </div>
      </footer>

      {/* MODAL EXPORT MP4 */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface border border-line rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-4 border-b border-line flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-ink">Render &amp; Export Video MP4</h3>
                <p className="text-[11px] text-ink-muted">Mesin lokal: Remotion + FFmpeg</p>
              </div>
              <button
                onClick={closeExportModal}
                className="text-ink-dim hover:text-ink p-1 rounded-lg hover:bg-canvas transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-canvas border border-line rounded-xl p-3">
                  <div className="text-[10px] text-ink-dim uppercase font-medium">Resolusi</div>
                  <div className="font-semibold text-ink mt-0.5">
                    {aspectRatio === '9:16' ? '1080 × 1920 (9:16)' : '1920 × 1080 (16:9)'}
                  </div>
                </div>
                <div className="bg-canvas border border-line rounded-xl p-3">
                  <div className="text-[10px] text-ink-dim uppercase font-medium">Durasi Total</div>
                  <div className="font-semibold text-ink mt-0.5">{totalDuration} Detik • 30fps</div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-ink">{renderStatus}</span>
                  <span className="font-mono font-semibold text-vermilion">{renderProgress}%</span>
                </div>
                <div className="w-full h-2.5 bg-canvas border border-line rounded-full overflow-hidden">
                  <div
                    className="h-full bg-vermilion rounded-full transition-all duration-150"
                    style={{ width: `${renderProgress}%` }}
                  />
                </div>
              </div>

              {renderDone && (
                <div className="p-3 rounded-xl bg-emeraldPro-soft border border-emerald-200 flex items-center gap-2.5">
                  <svg className="w-5 h-5 text-emeraldPro shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <polyline points="22 4 12 14.01 9 11.01" />
                  </svg>
                  <div className="text-xs">
                    <div className="font-semibold text-emeraldPro">Video berhasil dirender!</div>
                    <div className="text-ink-muted text-[11px]">output/lokalframe-export.mp4 siap diunggah.</div>
                  </div>
                </div>
              )}
            </div>

            <div className="px-5 py-3.5 bg-canvas border-t border-line flex items-center justify-end gap-2">
              <button
                onClick={closeExportModal}
                className="px-4 py-2 rounded-lg text-xs font-medium text-ink-muted hover:text-ink hover:bg-line/50 transition-colors cursor-pointer"
              >
                Tutup
              </button>
              {renderDone && (
                <button
                  onClick={() => {
                    closeExportModal();
                    showToast('File lokalframe-export.mp4 disimpan ke folder output/');
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-medium bg-emeraldPro hover:opacity-90 text-white transition-all cursor-pointer"
                >
                  Simpan File MP4
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TOAST NOTIFICATION */}
      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-ink text-white text-xs font-medium px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 toast-enter">
          <span className="w-2 h-2 rounded-full bg-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}