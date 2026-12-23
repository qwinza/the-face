import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  GitBranch,
  Home,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { EDUCATION_POINTS, ENDING_IDS, STORY_NODES } from '../data/storyData';

const BADGE_THEMES = {
  BAD: {
    icon: AlertOctagon,
    pill: 'border-red-500/45 bg-red-950/40 text-red-300',
    glow: 'from-[#DC2626]/20 via-[#18181B] to-[#18181B]',
    border: 'border-[#DC2626]/40',
    accentText: 'text-red-400',
  },
  NEUTRAL: {
    icon: AlertTriangle,
    pill: 'border-amber-500/45 bg-amber-950/35 text-amber-200',
    glow: 'from-amber-500/15 via-[#18181B] to-[#18181B]',
    border: 'border-amber-500/35',
    accentText: 'text-amber-300',
  },
  TRUE: {
    icon: ShieldCheck,
    pill: 'border-emerald-500/45 bg-emerald-950/35 text-emerald-200',
    glow: 'from-emerald-500/15 via-[#18181B] to-[#18181B]',
    border: 'border-emerald-500/35',
    accentText: 'text-emerald-300',
  },
};

export default function EndingScreen({
  endingNodeId,
  unlockedEndings,
  isNewlyUnlocked,
  onTryAnotherChoice,
  onRestartFilm,
  onFinishToHome,
}) {
  const endingNode = STORY_NODES[endingNodeId] || STORY_NODES.ending_bad;
  const meta = endingNode.endingMeta;
  const theme = BADGE_THEMES[meta.type] || BADGE_THEMES.BAD;
  const BadgeIcon = theme.icon;

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#09090B] px-5 py-10 text-[#F4F4F5] sm:px-8 sm:py-14">
      <div
        aria-hidden="true"
        className="cinema-scanlines pointer-events-none fixed inset-0 opacity-55"
      />

      <main className="relative z-10 mx-auto max-w-4xl">
        {/* Header */}
        <header className="animate-fade-in-up text-center">
          <span className="font-mono text-xs uppercase tracking-[0.28em] text-zinc-400">
            THE FACE YOU TRUST
          </span>
          <h1
            data-text="AKHIR CERITA"
            className="glitch-title mt-2 block font-display text-3xl font-bold tracking-tight text-white sm:text-5xl"
          >
            AKHIR CERITA
          </h1>
        </header>

        {/* Ending Outcome Summary Card */}
        <section
          className={`animate-fade-in-up mt-8 rounded-2xl border bg-gradient-to-br p-6 shadow-2xl sm:p-8 ${theme.border} ${theme.glow}`}
          style={{ animationDelay: '80ms' }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1 font-mono text-xs font-semibold uppercase tracking-[0.16em] ${theme.pill}`}
              >
                <BadgeIcon className="h-3.5 w-3.5" />
                {meta.badge}
              </span>

              {isNewlyUnlocked && (
                <span className="inline-flex items-center gap-1 rounded-full border border-zinc-700 bg-zinc-900/90 px-3 py-1 font-mono text-[11px] font-medium uppercase tracking-wider text-zinc-200">
                  <Sparkles className="h-3 w-3 text-[#DC2626]" />
                  Baru Terbuka
                </span>
              )}
            </div>

            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400">
              {meta.statusLabel}
            </span>
          </div>

          <h2 className="mt-5 font-display text-2xl font-bold text-white sm:text-3xl">
            {meta.title}
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-zinc-200 sm:text-base">
            {meta.consequence}
          </p>

          {/* Updated Ending Progress Tracker */}
          <div className="mt-6 border-t border-zinc-800/80 pt-5">
            <div className="mb-3 flex items-center justify-between text-xs">
              <span className="font-mono uppercase tracking-[0.18em] text-zinc-400">
                Tracker Ending
              </span>
              <span className="font-mono font-semibold text-white">
                Ending Terbuka: {unlockedEndings.length} / {ENDING_IDS.length}
              </span>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3">
              {ENDING_IDS.map((id) => {
                const node = STORY_NODES[id];
                const isUnlocked = unlockedEndings.includes(id);
                const isCurrent = id === endingNodeId;
                return (
                  <div
                    key={id}
                    className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-xs transition ${
                      isCurrent
                        ? `${theme.border} bg-[#09090B]/85 text-white`
                        : isUnlocked
                        ? 'border-zinc-700/80 bg-[#09090B]/60 text-zinc-200'
                        : 'border-zinc-800/80 bg-[#09090B]/40 text-zinc-500'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                        {node.endingMeta.badge}
                      </div>
                      <div className="mt-0.5 truncate font-medium">
                        {isUnlocked ? node.endingMeta.shortName : 'Belum Terbuka'}
                      </div>
                    </div>
                    {isUnlocked ? (
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 ${
                          isCurrent ? theme.accentText : 'text-zinc-400'
                        }`}
                      />
                    ) : (
                      <Lock className="h-3.5 w-3.5 shrink-0 text-zinc-600" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Education Section: Verify Before You Trust */}
        <section
          className="animate-fade-in-up mt-6 rounded-2xl border border-zinc-800/90 bg-[#18181B]/80 p-6 sm:p-8"
          style={{ animationDelay: '150ms' }}
        >
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#DC2626]">
                Pesan Edukasi Keamanan Digital
              </span>
              <h3 className="mt-1 font-display text-xl font-bold text-white sm:text-2xl">
                Verify Before You Trust
              </h3>
            </div>
            <span className="font-mono text-xs text-zinc-400">
              4 Prinsip Anti-Penipuan Deepfake
            </span>
          </div>

          <ol className="mt-5 grid gap-3 sm:grid-cols-2">
            {EDUCATION_POINTS.map((point) => (
              <li
                key={point.number}
                className="flex items-start gap-3.5 rounded-xl border border-zinc-800 bg-[#09090B]/75 p-4"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#DC2626]/40 bg-[#DC2626]/15 font-mono text-xs font-bold text-red-300">
                  {point.number}
                </span>
                <div>
                  <p className="text-sm font-medium leading-relaxed text-zinc-100">
                    {point.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Action Buttons */}
        <section
          className="animate-fade-in-up mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center"
          style={{ animationDelay: '220ms' }}
        >
          <button
            type="button"
            onClick={onTryAnotherChoice}
            className="btn-glitch inline-flex items-center justify-center gap-2 rounded-xl bg-[#DC2626] px-6 py-3.5 font-display text-sm font-semibold uppercase tracking-[0.12em] text-white shadow-[0_0_24px_rgba(220,38,38,0.3)] transition hover:bg-red-700 cursor-pointer"
          >
            <GitBranch className="h-4 w-4" />
            <span>Coba Pilihan Lain</span>
          </button>

          <button
            type="button"
            onClick={onRestartFilm}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-700 bg-[#18181B] px-6 py-3.5 font-display text-sm font-semibold uppercase tracking-[0.12em] text-zinc-100 transition hover:border-zinc-500 hover:bg-zinc-800 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Mulai Lagi</span>
          </button>

          <button
            type="button"
            onClick={onFinishToHome}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-transparent px-6 py-3.5 font-display text-sm font-semibold uppercase tracking-[0.12em] text-zinc-300 transition hover:border-zinc-700 hover:bg-[#18181B]/70 hover:text-white cursor-pointer"
          >
            <Home className="h-4 w-4" />
            <span>Selesai</span>
          </button>
        </section>
      </main>
    </div>
  );
}

