import {
  AlertTriangle,
  CheckCircle2,
  Film,
  Headphones,
  Lock,
  Play,
  RotateCcw,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { ENDING_IDS, FILM_META, STORY_NODES } from '../data/storyData';

const ENDING_STYLES = {
  ending_bad: {
    label: 'BAD',
    activeClass: 'border-red-500/40 bg-red-950/25 text-red-300',
    dotClass: 'bg-red-500',
  },
  ending_neutral: {
    label: 'NEUTRAL',
    activeClass: 'border-amber-500/40 bg-amber-950/20 text-amber-200',
    dotClass: 'bg-amber-400',
  },
  ending_true: {
    label: 'TRUE',
    activeClass: 'border-emerald-500/40 bg-emerald-950/20 text-emerald-200',
    dotClass: 'bg-emerald-400',
  },
};

export default function LandingPage({
  unlockedEndings,
  onStartFilm,
  onResetProgress,
}) {
  const unlockedCount = unlockedEndings.length;
  const totalEndings = ENDING_IDS.length;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#09090B] text-[#F4F4F5]">
      {/* Ambient cinematic red glow & subtle scanlines */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,rgba(220,38,38,0.16),transparent_55%)]"
      />
      <div
        aria-hidden="true"
        className="cinema-scanlines pointer-events-none fixed inset-0 opacity-60"
      />

      {/* Top Navigation / Status Strip */}
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-6 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-2 w-2 rounded-full bg-[#DC2626] shadow-[0_0_10px_#DC2626]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-zinc-400">
            {FILM_META.credits.team}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-[#18181B]/90 px-3.5 py-1.5 backdrop-blur-md">
            <Film className="h-3.5 w-3.5 text-[#DC2626]" />
            <span className="font-mono text-xs text-zinc-300">
              Ending Terbuka:{' '}
              <strong className="text-white">
                {unlockedCount} / {totalEndings}
              </strong>
            </span>
          </div>
          {unlockedCount > 0 && (
            <button
              type="button"
              onClick={onResetProgress}
              title="Reset progres ending"
              className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-[#18181B]/80 px-2.5 py-1.5 text-xs text-zinc-400 transition hover:border-zinc-700 hover:text-zinc-200 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-16 pt-6 sm:px-8 sm:pt-12">
        {/* Hero Section */}
        <section className="animate-fade-in-up mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#DC2626]/30 bg-[#DC2626]/10 px-4 py-1.5">
            <ShieldAlert className="h-3.5 w-3.5 text-[#DC2626]" />
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-red-300">
              {FILM_META.genre}
            </span>
          </div>

          <h1
            data-text={FILM_META.title}
            className="glitch-title font-display text-4xl font-bold tracking-tight text-[#F4F4F5] sm:text-6xl md:text-7xl"
          >
            {FILM_META.title}
          </h1>

          <p className="mt-5 font-display text-lg font-medium italic tracking-wide text-zinc-300 sm:text-2xl">
            &ldquo;{FILM_META.tagline}&rdquo;
          </p>

          {/* Primary CTA */}
          <div className="mt-10 flex flex-col items-center justify-center gap-4">
            <button
              type="button"
              onClick={onStartFilm}
              className="btn-glitch group relative inline-flex items-center gap-3 overflow-hidden rounded-lg bg-[#DC2626] px-8 py-4 font-display text-base font-semibold uppercase tracking-[0.14em] text-white shadow-[0_0_32px_rgba(220,38,38,0.35)] transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-[#DC2626] focus:ring-offset-2 focus:ring-offset-[#09090B] cursor-pointer sm:px-10 sm:text-lg"
            >
              <Play className="h-5 w-5 fill-current transition-transform group-hover:scale-110" />
              <span>Mulai Film</span>
            </button>

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Headphones className="h-3.5 w-3.5 text-zinc-500" />
                Gunakan suara / earphone untuk atmosfer maksimal
              </span>
              <span className="hidden text-zinc-700 sm:inline">•</span>
              <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                2 Decision Points • 3 Endings
              </span>
            </div>
          </div>
        </section>

        {/* Ending Collection Tracker Strip */}
        <section
          aria-label="Progres Ending"
          className="animate-fade-in-up mt-14 rounded-2xl border border-zinc-800/90 bg-[#18181B]/70 p-5 backdrop-blur-sm sm:p-6"
          style={{ animationDelay: '100ms' }}
        >
          <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-zinc-400">
                Koleksi Akhir Cerita
              </h2>
              <p className="mt-0.5 text-sm text-zinc-300">
                Setiap keputusan menentukan nasib Keenan. Temukan ketiga akhir cerita.
              </p>
            </div>
            <div className="font-mono text-xs text-zinc-400">
              Progres:{' '}
              <span className="font-semibold text-white">
                {unlockedCount} / {totalEndings} Ending Terbuka
              </span>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {ENDING_IDS.map((endingId) => {
              const node = STORY_NODES[endingId];
              const isUnlocked = unlockedEndings.includes(endingId);
              const style = ENDING_STYLES[endingId];

              return (
                <div
                  key={endingId}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3.5 transition ${
                    isUnlocked
                      ? style.activeClass
                      : 'border-zinc-800/80 bg-[#09090B]/60 text-zinc-500'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isUnlocked ? style.dotClass : 'bg-zinc-700'
                        }`}
                      />
                      <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em]">
                        {style.label} ENDING
                      </span>
                    </div>
                    <p
                      className={`mt-1 truncate text-sm font-medium ${
                        isUnlocked ? 'text-white' : 'text-zinc-500'
                      }`}
                    >
                      {isUnlocked ? node.endingMeta.shortName : 'Belum Terbuka'}
                    </p>
                  </div>
                  {isUnlocked ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 opacity-90" />
                  ) : (
                    <Lock className="h-4 w-4 shrink-0 text-zinc-600" />
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Info Grid: Synopsis + Deepfake Fact (550% Kemkomdigi) + Team Credits */}
        <section
          className="animate-fade-in-up mt-6 grid gap-5 lg:grid-cols-12"
          style={{ animationDelay: '180ms' }}
        >
          {/* Synopsis Card */}
          <article className="rounded-2xl border border-zinc-800/90 bg-[#18181B]/75 p-6 backdrop-blur-sm lg:col-span-7">
            <div className="mb-3 flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
              <span className="h-px w-5 bg-[#DC2626]" />
              Sinopsis
            </div>
            <h2 className="font-display text-xl font-semibold text-white">
              Ketika wajah yang paling kamu percaya menjadi senjata.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
              {FILM_META.synopsis}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="rounded-md border border-zinc-800 bg-[#09090B] px-2.5 py-1 font-mono text-[11px] text-zinc-400">
                Deepfake AI
              </span>
              <span className="rounded-md border border-zinc-800 bg-[#09090B] px-2.5 py-1 font-mono text-[11px] text-zinc-400">
                Digital Fraud
              </span>
              <span className="rounded-md border border-zinc-800 bg-[#09090B] px-2.5 py-1 font-mono text-[11px] text-zinc-400">
                Verify Before You Trust
              </span>
            </div>
          </article>

          {/* Deepfake 550% Kemkomdigi Highlight */}
          <aside className="relative overflow-hidden rounded-2xl border border-[#DC2626]/35 bg-gradient-to-br from-[#DC2626]/15 via-[#18181B] to-[#18181B] p-6 lg:col-span-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-red-400">
                <AlertTriangle className="h-3.5 w-3.5" />
                Fakta Keamanan Digital
              </span>
              <span className="rounded border border-red-500/30 bg-red-950/50 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-red-300">
                {FILM_META.deepfakeStat.source}
              </span>
            </div>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="font-display text-5xl font-bold tracking-tight text-[#DC2626] sm:text-6xl">
                {FILM_META.deepfakeStat.percentage}
              </span>
              <span className="text-sm font-medium leading-snug text-zinc-200">
                {FILM_META.deepfakeStat.headline}
              </span>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-zinc-300">
              {FILM_META.deepfakeStat.detail}
            </p>
          </aside>

          {/* Team Credits */}
          <footer className="rounded-2xl border border-zinc-800/80 bg-[#18181B]/60 p-6 lg:col-span-12">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-zinc-400">
                  <Users className="h-3.5 w-3.5 text-[#DC2626]" />
                  Kredit Tim Produksi
                </div>
                <p className="mt-1 font-display text-lg font-semibold text-white">
                  {FILM_META.credits.team}
                  <span className="ml-2 font-sans text-xs font-normal text-zinc-400">
                    — {FILM_META.credits.course}
                  </span>
                </p>
              </div>

              <ul className="flex flex-wrap gap-2">
                {FILM_META.credits.members.map((member) => (
                  <li
                    key={member}
                    className="rounded-lg border border-zinc-800 bg-[#09090B]/80 px-3 py-1.5 text-xs font-medium text-zinc-200"
                  >
                    {member}
                  </li>
                ))}
              </ul>
            </div>
          </footer>
        </section>
      </main>
    </div>
  );
}

