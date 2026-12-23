import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  FastForward,
  Maximize,
  Minimize,
  Pause,
  Play,
  RefreshCw,
  SkipForward,
  SlidersHorizontal,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { NODE_ORDER, STORY_NODES } from '../data/storyData';
import { useYouTubePlayer } from '../hooks/useYouTubePlayer';
import DecisionOverlay from './DecisionOverlay';

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function CinemaPlayer({
  currentNodeId,
  onNavigateNode,
  onReachEnding,
  onExitToHome,
}) {
  const currentNode = STORY_NODES[currentNodeId];
  const hasDecision = Boolean(currentNode?.choices?.length);

  const playerContainerRef = useRef(null);
  const theaterWrapperRef = useRef(null);

  // Refs synced to latest node & decision state to keep YouTube callbacks race-free
  const currentNodeRef = useRef(currentNode);
  const showDecisionRef = useRef(false);
  const choiceTriggeredForNodeRef = useRef(null);
  const loadedNodeIdRef = useRef(currentNodeId);
  const glitchTimeoutRef = useRef(null);

  const [showDecision, setShowDecision] = useState(false);
  const [isSceneGlitch, setIsSceneGlitch] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [demoMode, setDemoMode] = useState(false);

  useEffect(() => {
    currentNodeRef.current = currentNode;
  }, [currentNode]);

  useEffect(() => {
    showDecisionRef.current = showDecision;
  }, [showDecision]);

  // Brief glitch overlay on every scene transition
  const triggerSceneGlitch = useCallback((durationMs = 520) => {
    if (glitchTimeoutRef.current) {
      window.clearTimeout(glitchTimeoutRef.current);
    }
    setIsSceneGlitch(true);
    glitchTimeoutRef.current = window.setTimeout(() => {
      setIsSceneGlitch(false);
      glitchTimeoutRef.current = null;
    }, durationMs);
  }, []);

  useEffect(() => {
    return () => {
      if (glitchTimeoutRef.current) {
        window.clearTimeout(glitchTimeoutRef.current);
      }
    };
  }, []);

  // Triggered every 250ms by useYouTubePlayer while video is playing
  const handleTimeUpdate = useCallback(({ remaining, duration }) => {
    const node = currentNodeRef.current;
    if (!node?.choices?.length) return;
    if (choiceTriggeredForNodeRef.current === node.id) return;

    const triggerBeforeEnd = node.choiceTriggerBeforeEnd ?? 10;
    if (duration > 0 && remaining <= triggerBeforeEnd) {
      choiceTriggeredForNodeRef.current = node.id;
      setShowDecision(true);
    }
  }, []);

  // Triggered when YouTube reports PLAYER_STATES.ENDED
  const handleVideoEnded = useCallback(() => {
    const node = currentNodeRef.current;
    if (!node) return;

    // If this node has choices and they haven't opened yet (e.g., short test clip),
    // open the decision overlay immediately instead of stalling.
    if (node.choices?.length) {
      if (!showDecisionRef.current) {
        choiceTriggeredForNodeRef.current = node.id;
        setShowDecision(true);
      }
      return;
    }

    if (node.isEnding) {
      onReachEnding(node.id);
      return;
    }

    if (node.autoNextNodeId) {
      onNavigateNode(node.autoNextNodeId);
    }
  }, [onNavigateNode, onReachEnding]);

  const {
    isReady,
    isPlaying,
    isPaused,
    isBuffering,
    isMuted,
    currentTime,
    duration,
    errorCode,
    loadVideo,
    play,
    togglePlay,
    toggleMute,
    seekTo,
  } = useYouTubePlayer({
    containerRef: playerContainerRef,
    initialVideoId: currentNode.youtubeId,
    onTimeUpdate: handleTimeUpdate,
    onEnded: handleVideoEnded,
  });

  // Initial entrance glitch fade-out
  useEffect(() => {
    const timer = window.setTimeout(() => setIsSceneGlitch(false), 620);
    return () => window.clearTimeout(timer);
  }, []);

  // Instantly switch YouTube clip via loadVideoById() whenever currentNodeId changes
  useEffect(() => {
    if (loadedNodeIdRef.current === currentNodeId) return;
    loadedNodeIdRef.current = currentNodeId;
    choiceTriggeredForNodeRef.current = null;
    setShowDecision(false);
    triggerSceneGlitch(560);
    loadVideo(STORY_NODES[currentNodeId].youtubeId);
  }, [currentNodeId, loadVideo, triggerSceneGlitch]);

  // Keep fullscreen state synced with browser events
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const target = theaterWrapperRef.current;
    if (!target) return;
    try {
      if (!document.fullscreenElement) {
        await target.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if fullscreen is unavailable on device
    }
  }, []);

  const handleSelectChoice = useCallback(
    (targetNodeId) => {
      setShowDecision(false);
      onNavigateNode(targetNodeId);
    },
    [onNavigateNode]
  );

  // Demo Mode: "Skip to Choice" on decision nodes
  const handleSkipToChoice = useCallback(() => {
    if (!hasDecision) return;
    const triggerBeforeEnd = currentNode.choiceTriggerBeforeEnd ?? 10;
    if (duration > triggerBeforeEnd + 1) {
      seekTo(Math.max(0, duration - triggerBeforeEnd));
    }
    choiceTriggeredForNodeRef.current = currentNode.id;
    setShowDecision(true);
    if (!isPlaying) {
      play();
    }
  }, [hasDecision, currentNode, duration, seekTo, isPlaying, play]);

  // Demo Mode: "Skip Scene" on non-decision / ending nodes
  const handleSkipScene = useCallback(() => {
    if (currentNode.isEnding) {
      onReachEnding(currentNode.id);
    } else if (currentNode.autoNextNodeId) {
      onNavigateNode(currentNode.autoNextNodeId);
    }
  }, [currentNode, onNavigateNode, onReachEnding]);

  const progressPercent =
    duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const showBufferingGlitch = (isBuffering || isSceneGlitch) && !errorCode;

  return (
    <div
      ref={theaterWrapperRef}
      className="relative flex min-h-screen w-full flex-col items-center justify-center bg-[#09090B] px-3 py-4 sm:px-6"
    >
      {/* Subtle ambient glow behind the 16:9 viewport */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.08),transparent_60%)]"
      />

      {/* Minimal Top HUD Bar */}
      <div className="relative z-20 mb-3 flex w-full max-w-6xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExitToHome}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#18181B]/90 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:text-white cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Beranda</span>
          </button>

          <div className="flex items-center gap-2 rounded-lg border border-zinc-800/80 bg-[#18181B]/70 px-3 py-1.5">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#DC2626]" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
              {currentNode.stageLabel}
            </span>
            <span className="hidden text-zinc-600 sm:inline">•</span>
            <span className="hidden font-display text-xs font-medium text-zinc-200 sm:inline">
              {currentNode.title}
            </span>
          </div>
        </div>

        {/* Right: Demo Mode Toggle + Compact Controls when Decision Overlay active */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setDemoMode((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-wider transition cursor-pointer ${
              demoMode
                ? 'border-[#DC2626]/70 bg-[#DC2626]/20 text-red-200 shadow-[0_0_14px_rgba(220,38,38,0.25)]'
                : 'border-zinc-800 bg-[#18181B]/90 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Demo Mode: {demoMode ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* Presentation Demo Mode Toolbar */}
      {demoMode && (
        <div className="animate-fade-in relative z-20 mb-3 flex w-full max-w-6xl flex-wrap items-center justify-between gap-2.5 rounded-xl border border-[#DC2626]/35 bg-[#18181B]/95 px-4 py-2.5 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-red-400">
              Presentation Controls
            </span>

            {hasDecision ? (
              <button
                type="button"
                onClick={handleSkipToChoice}
                disabled={showDecision}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#DC2626] px-3 py-1.5 font-mono text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-45 cursor-pointer"
              >
                <FastForward className="h-3.5 w-3.5" />
                <span>Skip to Choice</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSkipScene}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#DC2626] px-3 py-1.5 font-mono text-xs font-semibold text-white transition hover:bg-red-700 cursor-pointer"
              >
                <SkipForward className="h-3.5 w-3.5" />
                <span>
                  {currentNode.isEnding ? 'Buka Layar Akhir' : 'Skip ke Adegan Berikutnya'}
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="demo-node-select"
              className="font-mono text-[11px] text-zinc-400"
            >
              Lompat Node:
            </label>
            <select
              id="demo-node-select"
              value={currentNodeId}
              onChange={(e) => onNavigateNode(e.target.value)}
              className="rounded-md border border-zinc-700 bg-[#09090B] px-2.5 py-1 font-mono text-xs text-zinc-200 focus:border-[#DC2626] focus:outline-none"
            >
              {NODE_ORDER.map((nodeId) => (
                <option key={nodeId} value={nodeId}>
                  {STORY_NODES[nodeId].stageLabel} — {STORY_NODES[nodeId].title}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Main 16:9 Cinema Player Frame */}
      <div className="relative z-10 aspect-video w-full max-w-[min(72rem,calc((100vh-148px)*16/9))] overflow-hidden rounded-2xl border border-zinc-800/90 bg-black shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
        {/* Layer 1: YouTube IFrame API Mount Container */}
        <div
          ref={playerContainerRef}
          className="h-full w-full [&>iframe]:h-full [&>iframe]:w-full"
        />

        {/* Layer 2: Transparent Shield Overlay (Blocks YouTube pause/scrub/link clicks) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 bg-transparent select-none"
          onClick={(e) => e.preventDefault()}
          onDoubleClick={(e) => e.preventDefault()}
          onContextMenu={(e) => e.preventDefault()}
        />

        {/* Layer 3: Subtle Cinematic Vignette & Scanline Texture */}
        <div
          aria-hidden="true"
          className="cinema-vignette pointer-events-none absolute inset-0 z-20"
        />

        {/* Layer 4: Brief Glitch Loading Overlay during BUFFERING or Scene Switching */}
        {showBufferingGlitch && (
          <div className="glitch-transition-bars pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center">
            <div className="glitch-slice absolute inset-x-0 top-1/3 h-6 bg-[#DC2626]/20" />
            <div className="glitch-slice absolute inset-x-0 bottom-1/3 h-3 bg-sky-400/15" />

            <div className="relative z-10 flex flex-col items-center">
              <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-red-400">
                {currentNode.stageLabel}
              </span>
              <h2
                data-text={currentNode.title}
                className="glitch-title mt-1.5 font-display text-xl font-bold uppercase tracking-wider text-white sm:text-3xl"
              >
                {currentNode.title}
              </h2>
              <div className="mt-4 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                <span className="h-2 w-2 animate-ping rounded-full bg-[#DC2626]" />
                <span>Sinkronisasi Sinyal...</span>
              </div>
            </div>
          </div>
        )}

        {/* Layer 5: Graceful Fallback UI if YouTube Embed Fails (offline/blocked) */}
        {errorCode && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#09090B]/95 px-6 text-center">
            <AlertTriangle className="h-9 w-9 text-[#DC2626]" />
            <p className="mt-3 font-mono text-xs uppercase tracking-[0.2em] text-red-400">
              Sinyal Video Terputus (Kode: {String(errorCode)})
            </p>
            <h3 className="mt-2 font-display text-lg font-semibold text-white sm:text-xl">
              {currentNode.stageLabel} — {currentNode.title}
            </h3>
            <p className="mt-2 max-w-md text-xs leading-relaxed text-zinc-400 sm:text-sm">
              {currentNode.description}
            </p>
            <p className="mt-2 max-w-md font-mono text-[11px] text-zinc-500">
              Pastikan koneksi internet aktif dan video YouTube ({currentNode.youtubeId})
              mengaktifkan opsi Allow Embedding.
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() => loadVideo(currentNode.youtubeId)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-[#18181B] px-4 py-2 text-xs font-medium text-zinc-200 hover:border-zinc-500 cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Coba Muat Ulang</span>
              </button>
              <button
                type="button"
                onClick={hasDecision ? handleSkipToChoice : handleSkipScene}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
              >
                <FastForward className="h-3.5 w-3.5" />
                <span>{hasDecision ? 'Buka Pilihan Adegan' : 'Lanjutkan Cerita'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Layer 6: Bandersnatch-style Decision Overlay */}
        {showDecision && hasDecision && (
          <DecisionOverlay
            node={currentNode}
            isPaused={isPaused}
            isMuted={isMuted}
            onSelectChoice={handleSelectChoice}
          />
        )}

        {/* Subtle Non-interactive Progress Hairline (when decision overlay is closed) */}
        {!showDecision && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-0.5 bg-zinc-900/80"
          >
            <div
              className="h-full bg-[#DC2626]/80 transition-[width] duration-250 ease-linear"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}
      </div>

      {/* Minimal Custom Player Controls Bar (Outside iframe, always clickable) */}
      <div className="relative z-20 mt-3 flex w-full max-w-6xl items-center justify-between gap-3 rounded-xl border border-zinc-800/80 bg-[#18181B]/80 px-3.5 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            disabled={!isReady}
            aria-label={isPlaying ? 'Jeda video' : 'Putar video'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-700/80 bg-[#09090B] text-zinc-100 transition hover:border-[#DC2626] hover:text-white disabled:opacity-40 cursor-pointer"
          >
            {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 fill-current" />}
          </button>

          <button
            type="button"
            onClick={toggleMute}
            disabled={!isReady}
            aria-label={isMuted ? 'Aktifkan suara' : 'Bisukan suara'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-700/80 bg-[#09090B] text-zinc-100 transition hover:border-[#DC2626] hover:text-white disabled:opacity-40 cursor-pointer"
          >
            {isMuted ? <VolumeX className="h-4 w-4 text-red-400" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <div className="ml-1 hidden items-center gap-2 font-mono text-xs text-zinc-400 sm:flex">
            <span className="tabular-nums text-zinc-200">{formatTime(currentTime)}</span>
            <span className="text-zinc-600">/</span>
            <span className="tabular-nums">{formatTime(duration)}</span>
          </div>
        </div>

        <div className="hidden max-w-md truncate text-center text-xs text-zinc-400 md:block">
          {currentNode.subtitle}
        </div>

        <div className="flex items-center gap-2">
          {isMuted && isReady && (
            <button
              type="button"
              onClick={toggleMute}
              className="rounded-md border border-red-500/40 bg-red-950/40 px-2.5 py-1 font-mono text-[11px] text-red-300 transition hover:bg-red-950/70 cursor-pointer"
            >
              Suara Nonaktif
            </button>
          )}

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Keluar layar penuh' : 'Layar penuh'}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-700/80 bg-[#09090B] px-3 text-xs font-medium text-zinc-200 transition hover:border-[#DC2626] hover:text-white cursor-pointer"
          >
            {isFullscreen ? (
              <>
                <Minimize className="h-4 w-4" />
                <span className="hidden sm:inline">Keluar</span>
              </>
            ) : (
              <>
                <Maximize className="h-4 w-4" />
                <span className="hidden sm:inline">Fullscreen</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
