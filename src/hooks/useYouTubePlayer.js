import { useCallback, useEffect, useRef, useState } from 'react';

const YT_API_SRC = 'https://www.youtube.com/iframe_api';

export const PLAYER_STATES = {
  UNSTARTED: -1,
  ENDED: 0,
  PLAYING: 1,
  PAUSED: 2,
  BUFFERING: 3,
  CUED: 5,
};

let ytApiPromise = null;

/**
 * Race-condition-safe singleton loader for YouTube IFrame Player API.
 * Safe under React 18/19 StrictMode double-mounting and concurrent callers.
 */
function loadYouTubeIframeAPI() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window is unavailable'));
  }

  if (window.YT && typeof window.YT.Player === 'function') {
    return Promise.resolve(window.YT);
  }

  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise((resolve, reject) => {
    let settled = false;
    let pollInterval = null;
    let timeoutId = null;

    const cleanup = () => {
      if (pollInterval) clearInterval(pollInterval);
      if (timeoutId) clearTimeout(timeoutId);
    };

    const finish = () => {
      if (settled) return;
      if (window.YT && typeof window.YT.Player === 'function') {
        settled = true;
        cleanup();
        resolve(window.YT);
      }
    };

    // Preserve any existing global callback without overwriting it
    const previousCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof previousCallback === 'function') {
        try {
          previousCallback();
        } catch {
          // Ignore errors from external callbacks
        }
      }
      finish();
    };

    // Inject script only once
    const existingScript = document.querySelector(`script[src="${YT_API_SRC}"]`);
    if (!existingScript) {
      const script = document.createElement('script');
      script.src = YT_API_SRC;
      script.async = true;
      script.onerror = () => {
        if (!settled) {
          settled = true;
          cleanup();
          ytApiPromise = null;
          reject(new Error('Gagal memuat YouTube IFrame Player API.'));
        }
      };
      const firstScript = document.getElementsByTagName('script')[0];
      if (firstScript?.parentNode) {
        firstScript.parentNode.insertBefore(script, firstScript);
      } else {
        document.head.appendChild(script);
      }
    }

    // Fallback poll in case the API already loaded before our callback attached
    pollInterval = window.setInterval(finish, 100);

    // Safety timeout after 12 seconds
    timeoutId = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        cleanup();
        ytApiPromise = null;
        reject(new Error('Timeout saat memuat YouTube IFrame Player API.'));
      }
    }, 12000);
  });

  return ytApiPromise;
}

/**
 * Custom React hook wrapping YouTube IFrame Player API with:
 * - Zero-reload scene switching via loadVideoById()
 * - 250ms playback polling for getCurrentTime() & getDuration()
 * - Cinematic locked playerVars (controls: 0, disablekb: 1, etc.)
 * - Buffering & error state tracking
 */
export function useYouTubePlayer({
  containerRef,
  initialVideoId,
  onTimeUpdate,
  onEnded,
  onStateChange,
}) {
  const playerRef = useRef(null);
  const readyRef = useRef(false);
  const initialVideoIdRef = useRef(initialVideoId);
  const pendingVideoIdRef = useRef(initialVideoId);
  const activeVideoIdRef = useRef(initialVideoId);

  // Latest callbacks stored in refs so effects never teardown on re-render
  const onTimeUpdateRef = useRef(onTimeUpdate);
  const onEndedRef = useRef(onEnded);
  const onStateChangeRef = useRef(onStateChange);

  useEffect(() => {
    onTimeUpdateRef.current = onTimeUpdate;
  }, [onTimeUpdate]);

  useEffect(() => {
    onEndedRef.current = onEnded;
  }, [onEnded]);

  useEffect(() => {
    onStateChangeRef.current = onStateChange;
  }, [onStateChange]);

  const [isReady, setIsReady] = useState(false);
  const [playerState, setPlayerState] = useState(PLAYER_STATES.UNSTARTED);
  const [isBuffering, setIsBuffering] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [errorCode, setErrorCode] = useState(null);

  // Initialize YT.Player once
  useEffect(() => {
    let cancelled = false;
    let mountNode = null;
    const containerEl = containerRef.current;

    if (!containerEl) return undefined;

    loadYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled || !containerRef.current) return;

        // Create dedicated inner mount element so YT.Player.destroy() never
        // mutates React-managed DOM nodes
        mountNode = document.createElement('div');
        mountNode.style.width = '100%';
        mountNode.style.height = '100%';
        containerRef.current.innerHTML = '';
        containerRef.current.appendChild(mountNode);

        const videoToLoad = pendingVideoIdRef.current || initialVideoIdRef.current;
        activeVideoIdRef.current = videoToLoad;

        const player = new YT.Player(mountNode, {
          width: '100%',
          height: '100%',
          videoId: videoToLoad,
          playerVars: {
            autoplay: 1,
            controls: 0,
            rel: 0,
            modestbranding: 1,
            disablekb: 1,
            iv_load_policy: 3,
            playsinline: 1,
            fs: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              readyRef.current = true;
              setIsReady(true);
              setErrorCode(null);

              // Ensure audio is unmuted (triggered from "Mulai Film" user gesture)
              try {
                event.target.unMute();
                event.target.setVolume(100);
                setIsMuted(false);

                // If another clip was requested before player finished initializing
                if (
                  pendingVideoIdRef.current &&
                  pendingVideoIdRef.current !== activeVideoIdRef.current
                ) {
                  activeVideoIdRef.current = pendingVideoIdRef.current;
                  event.target.loadVideoById({
                    videoId: pendingVideoIdRef.current,
                    startSeconds: 0,
                  });
                } else {
                  event.target.playVideo();
                }
              } catch {
                // Fallback gracefully if player command fails
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              const nextState = event.data;
              setPlayerState(nextState);

              if (nextState === PLAYER_STATES.BUFFERING) {
                setIsBuffering(true);
              } else if (
                nextState === PLAYER_STATES.PLAYING ||
                nextState === PLAYER_STATES.PAUSED ||
                nextState === PLAYER_STATES.ENDED
              ) {
                setIsBuffering(false);
              }

              if (nextState === PLAYER_STATES.PLAYING) {
                setErrorCode(null);
                try {
                  setIsMuted(Boolean(event.target.isMuted()));
                } catch {
                  // ignore
                }
              }

              onStateChangeRef.current?.(nextState);

              if (nextState === PLAYER_STATES.ENDED) {
                onEndedRef.current?.();
              }
            },
            onError: (event) => {
              if (cancelled) return;
              setIsBuffering(false);
              setErrorCode(event.data ?? 'UNKNOWN');
            },
          },
        });

        playerRef.current = player;
      })
      .catch(() => {
        if (!cancelled) {
          setIsBuffering(false);
          setErrorCode('API_LOAD_FAILED');
        }
      });

    return () => {
      cancelled = true;
      readyRef.current = false;
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore cleanup errors
        }
        playerRef.current = null;
      }
      if (containerEl) {
        containerEl.innerHTML = '';
      }
    };
  }, [containerRef]);

  // Poll getCurrentTime() and getDuration() every 250ms
  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const player = playerRef.current;
      if (!player || !readyRef.current) return;

      try {
        const state = typeof player.getPlayerState === 'function' ? player.getPlayerState() : -1;
        if (state !== PLAYER_STATES.PLAYING && state !== PLAYER_STATES.PAUSED) {
          return;
        }

        const time = Number(player.getCurrentTime?.() || 0);
        const total = Number(player.getDuration?.() || 0);

        if (Number.isFinite(time) && Number.isFinite(total)) {
          setCurrentTime(time);
          setDuration(total);

          if (state === PLAYER_STATES.PLAYING && total > 0) {
            onTimeUpdateRef.current?.({
              currentTime: time,
              duration: total,
              remaining: Math.max(0, total - time),
            });
          }
        }
      } catch {
        // Ignore transient YouTube API bridge errors during clip switches
      }
    }, 250);

    return () => window.clearInterval(intervalId);
  }, []);

  const loadVideo = useCallback((videoId) => {
    pendingVideoIdRef.current = videoId;
    setErrorCode(null);
    setCurrentTime(0);
    setDuration(0);
    setIsBuffering(true);

    const player = playerRef.current;
    if (player && readyRef.current && typeof player.loadVideoById === 'function') {
      activeVideoIdRef.current = videoId;
      try {
        player.loadVideoById({ videoId, startSeconds: 0 });
      } catch {
        setErrorCode('LOAD_FAILED');
        setIsBuffering(false);
      }
    }
  }, []);

  const play = useCallback(() => {
    const player = playerRef.current;
    if (player && readyRef.current) {
      try {
        player.playVideo();
      } catch {
        // ignore
      }
    }
  }, []);

  const pause = useCallback(() => {
    const player = playerRef.current;
    if (player && readyRef.current) {
      try {
        player.pauseVideo();
      } catch {
        // ignore
      }
    }
  }, []);

  const togglePlay = useCallback(() => {
    if (playerState === PLAYER_STATES.PLAYING) {
      pause();
    } else {
      play();
    }
  }, [playerState, play, pause]);

  const toggleMute = useCallback(() => {
    const player = playerRef.current;
    if (!player || !readyRef.current) return;
    try {
      if (player.isMuted()) {
        player.unMute();
        player.setVolume(100);
        setIsMuted(false);
      } else {
        player.mute();
        setIsMuted(true);
      }
    } catch {
      // ignore
    }
  }, []);

  const seekTo = useCallback((seconds) => {
    const player = playerRef.current;
    if (!player || !readyRef.current) return;
    try {
      const target = Math.max(0, Number(seconds) || 0);
      player.seekTo(target, true);
      setCurrentTime(target);
    } catch {
      // ignore
    }
  }, []);

  return {
    isReady,
    playerState,
    isPlaying: playerState === PLAYER_STATES.PLAYING,
    isPaused: playerState === PLAYER_STATES.PAUSED,
    isBuffering,
    isMuted,
    currentTime,
    duration,
    errorCode,
    loadVideo,
    play,
    pause,
    togglePlay,
    toggleMute,
    seekTo,
  };
}
