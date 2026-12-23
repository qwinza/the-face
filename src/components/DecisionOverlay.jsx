import { useEffect, useRef, useState } from 'react';
import { MessageSquareWarning, Timer } from 'lucide-react';
import { playChoiceConfirm, playCountdownTick } from '../utils/tickAudio';

/**
 * Bandersnatch-style timed decision overlay with:
 * - Symmetrical shrinking countdown bar (left & right edges -> center)
 * - Web Audio API ticking feedback synced to each countdown second
 * - Optional incoming message context banner (Stage 3 Kakak message)
 * - Automatic fallback to `defaultChoiceId` on timeout
 */
export default function DecisionOverlay({
  node,
  isPaused,
  isMuted,
  onSelectChoice,
}) {
  const durationSeconds = node.decisionTimerSeconds || 10;
  const totalMs = durationSeconds * 1000;

  const [remainingMs, setRemainingMs] = useState(totalMs);
  const [selectedChoiceId, setSelectedChoiceId] = useState(null);

  const remainingMsRef = useRef(totalMs);
  const lastWholeSecondRef = useRef(durationSeconds);
  const hasResolvedRef = useRef(false);
  const isPausedRef = useRef(isPaused);
  const isMutedRef = useRef(isMuted);

  useEffect(() => {
    isPausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  const commitChoice = (targetNodeId, choiceId) => {
    if (hasResolvedRef.current) return;
    hasResolvedRef.current = true;
    setSelectedChoiceId(choiceId || targetNodeId);
    playChoiceConfirm({ muted: isMutedRef.current });

    // Brief visual highlight before switching video clip
    window.setTimeout(() => {
      onSelectChoice(targetNodeId);
    }, 260);
  };

  // Smooth 60fps countdown loop with pause awareness & Web Audio ticking
  useEffect(() => {
    remainingMsRef.current = totalMs;
    lastWholeSecondRef.current = durationSeconds;
    hasResolvedRef.current = false;
    setRemainingMs(totalMs);
    setSelectedChoiceId(null);

    // Initial tick when decision HUD appears
    playCountdownTick({ urgent: durationSeconds <= 3, muted: isMutedRef.current });

    let rafId = null;
    let lastTimestamp = performance.now();

    const tick = (now) => {
      if (hasResolvedRef.current) return;

      const delta = now - lastTimestamp;
      lastTimestamp = now;

      if (!isPausedRef.current) {
        remainingMsRef.current = Math.max(0, remainingMsRef.current - delta);
        setRemainingMs(remainingMsRef.current);

        const currentWholeSecond = Math.ceil(remainingMsRef.current / 1000);
        if (
          currentWholeSecond < lastWholeSecondRef.current &&
          currentWholeSecond > 0
        ) {
          lastWholeSecondRef.current = currentWholeSecond;
          playCountdownTick({
            urgent: currentWholeSecond <= 3,
            muted: isMutedRef.current,
          });
        }

        if (remainingMsRef.current <= 0) {
          commitChoice(node.defaultChoiceId, '__timeout__');
          return;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node.id, totalMs, durationSeconds, node.defaultChoiceId]);

  // Keyboard shortcuts (A/B/C or 1/2/3) for rapid decision making
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (hasResolvedRef.current) return;
      const key = event.key.toUpperCase();
      const indexByNum = { '1': 0, '2': 1, '3': 2 };

      let matched = node.choices?.find((choice) => choice.key === key);
      if (!matched && key in indexByNum) {
        matched = node.choices?.[indexByNum[key]];
      }

      if (matched) {
        event.preventDefault();
        commitChoice(matched.targetNodeId, matched.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node.id, node.choices]);

  const progress = Math.max(0, Math.min(1, remainingMs / totalMs));
  const secondsDisplay = Math.ceil(remainingMs / 1000);
  const isUrgent = secondsDisplay <= 3;
  const choiceCount = node.choices?.length || 2;

  return (
    <div
      className="animate-fade-in absolute inset-x-0 bottom-0 z-40 flex flex-col justify-end bg-gradient-to-t from-[#09090B] via-[#09090B]/92 to-transparent px-4 pb-4 pt-16 sm:px-7 sm:pb-6 sm:pt-24"
      role="dialog"
      aria-label="Pilihan Interaktif"
    >
      <div className="mx-auto w-full max-w-4xl">
        {/* Incoming Kakak message context banner on Stage 3 */}
        {node.decisionContext && (
          <div className="animate-fade-in-up mb-3.5 flex items-start gap-3 rounded-xl border border-zinc-700/80 bg-[#18181B]/95 px-4 py-2.5 shadow-lg backdrop-blur-md">
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#DC2626]/20 text-red-400">
              <MessageSquareWarning className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-300">
                  Pesan Masuk • {node.decisionContext.sender}
                </span>
                <span className="font-mono text-[10px] text-zinc-500">
                  {node.decisionContext.timestamp}
                </span>
              </div>
              <p className="mt-0.5 text-xs font-medium text-white sm:text-sm">
                &ldquo;{node.decisionContext.message}&rdquo;
              </p>
            </div>
          </div>
        )}

        {/* Prompt Header & Countdown Number */}
        <div className="mb-2.5 flex items-center justify-between gap-3">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-300 sm:text-xs">
            {node.decisionPrompt}
          </span>
          <div
            className={`inline-flex shrink-0 items-center gap-1.5 font-mono text-xs font-bold tabular-nums sm:text-sm ${
              isUrgent ? 'text-[#DC2626]' : 'text-zinc-200'
            }`}
          >
            <Timer className="h-3.5 w-3.5" />
            <span>{String(secondsDisplay).padStart(2, '0')}s</span>
          </div>
        </div>

        {/* Bandersnatch-style shrinking countdown bar (shrinks from left & right toward center) */}
        <div className="relative mb-4 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800/90">
          <div
            className={`h-full w-full origin-center rounded-full transition-colors duration-200 ${
              isUrgent
                ? 'animate-urgent-bar bg-[#DC2626]'
                : 'bg-[#F4F4F5]/90 shadow-[0_0_12px_rgba(244,244,245,0.45)]'
            }`}
            style={{
              transform: `scaleX(${progress})`,
            }}
          />
        </div>

        {/* Choice Buttons */}
        <div
          className={`grid gap-2.5 sm:gap-3 ${
            choiceCount === 3 ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'
          }`}
        >
          {node.choices?.map((choice) => {
            const isSelected = selectedChoiceId === choice.id;
            const isDimmed = selectedChoiceId !== null && !isSelected;

            return (
              <button
                key={choice.id}
                type="button"
                disabled={selectedChoiceId !== null}
                onClick={() => commitChoice(choice.targetNodeId, choice.id)}
                className={`btn-glitch group relative flex items-start gap-3 rounded-xl border px-4 py-3 text-left transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#DC2626] cursor-pointer sm:py-3.5 ${
                  isSelected
                    ? 'scale-[1.01] border-[#DC2626] bg-[#DC2626]/25 text-white shadow-[0_0_24px_rgba(220,38,38,0.4)]'
                    : isDimmed
                    ? 'border-zinc-800/50 bg-[#18181B]/40 opacity-40'
                    : 'border-zinc-700/80 bg-[#18181B]/90 text-[#F4F4F5] hover:border-[#DC2626]/80 hover:bg-[#18181B] hover:shadow-[0_0_20px_rgba(220,38,38,0.2)]'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold transition ${
                    isSelected
                      ? 'border-[#DC2626] bg-[#DC2626] text-white'
                      : 'border-zinc-600 bg-[#09090B] text-zinc-300 group-hover:border-[#DC2626] group-hover:text-red-400'
                  }`}
                >
                  {choice.key}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="font-display text-sm font-semibold leading-snug text-white sm:text-[15px]">
                    {choice.label}
                  </div>
                  {choice.hint && (
                    <div className="mt-0.5 text-[11px] leading-snug text-zinc-400 group-hover:text-zinc-300">
                      {choice.hint}
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Pause notice if paused during decision */}
        {isPaused && (
          <p className="mt-2.5 text-center font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-400">
            Timer dijeda — klik Play untuk melanjutkan
          </p>
        )}
      </div>
    </div>
  );
}

