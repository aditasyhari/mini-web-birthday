import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { birthdayConfig } from '../data/birthdayConfig';
import { fireRomanticBurst } from '../utils/confetti';

interface LyricVideoStepProps {
  onNext: () => void;
}

type FullscreenMode = 'none' | 'native' | 'fallback';

interface FullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
}

interface FullscreenElement extends HTMLDivElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

function getActiveFullscreenElement(): Element | null {
  const doc = document as FullscreenDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function LyricVideoStep({ onNext }: LyricVideoStepProps) {
  const { assets, step3 } = birthdayConfig;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fullscreenModeRef = useRef<FullscreenMode>('none');
  const volumeFadeRafRef = useRef<number | null>(null);

  const [fullscreenMode, setFullscreenMode] = useState<FullscreenMode>('none');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isBuffering, setIsBuffering] = useState<boolean>(false);
  const [isVideoVisible, setIsVideoVisible] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [hasCompleted, setHasCompleted] = useState<boolean>(false);
  const [pausedEarly, setPausedEarly] = useState<boolean>(false);
  const [videoError, setVideoError] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);

  const isVertical = assets.videoAspectRatio === '9/16';
  const isFullscreenActive = fullscreenMode !== 'none';

  const cancelVolumeFade = useCallback(() => {
    if (volumeFadeRafRef.current !== null) {
      window.cancelAnimationFrame(volumeFadeRafRef.current);
      volumeFadeRafRef.current = null;
    }
  }, []);

  const startAudioFadeIn = useCallback(
    (video: HTMLVideoElement, durationMs = 600) => {
      cancelVolumeFade();
      try {
        video.volume = 0;
      } catch {
        return;
      }

      const startTime = performance.now();
      const step = (now: number) => {
        const progress = Math.min(1, (now - startTime) / durationMs);
        // Ease-out curve keeps the initial beat gentle before reaching full volume
        const eased = 1 - Math.pow(1 - progress, 2);
        try {
          video.volume = eased;
        } catch {
          cancelVolumeFade();
          return;
        }

        if (progress < 1 && !video.paused && !video.ended) {
          volumeFadeRafRef.current = window.requestAnimationFrame(step);
        } else {
          volumeFadeRafRef.current = null;
        }
      };

      volumeFadeRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelVolumeFade]
  );

  useEffect(() => {
    return () => {
      cancelVolumeFade();
    };
  }, [cancelVolumeFade]);

  const updateFullscreenMode = useCallback((mode: FullscreenMode) => {
    fullscreenModeRef.current = mode;
    setFullscreenMode(mode);
  }, []);

  const exitFullscreenGracefully = useCallback(async () => {
    const activeEl = getActiveFullscreenElement();
    const doc = document as FullscreenDocument;
    try {
      if (activeEl) {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        }
      }
    } catch {
      // Ignore browser exit errors and ensure state resets cleanly
    }
    updateFullscreenMode('none');
  }, [updateFullscreenMode]);

  const handleAbortFullscreenEarly = useCallback(() => {
    cancelVolumeFade();
    setIsBuffering(false);
    setIsVideoVisible(false);
    const video = videoRef.current;
    if (video && !video.ended) {
      video.pause();
      try {
        video.volume = 1;
      } catch {
        // Ignore read-only volume on iOS Safari
      }
      setIsPlaying(false);
      setPausedEarly(true);
    }
    void exitFullscreenGracefully();
  }, [cancelVolumeFade, exitFullscreenGracefully]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const activeEl = getActiveFullscreenElement();
      if (!activeEl && fullscreenModeRef.current === 'native') {
        cancelVolumeFade();
        setIsBuffering(false);
        setIsVideoVisible(false);
        updateFullscreenMode('none');
        const video = videoRef.current;
        if (video && !video.ended) {
          video.pause();
          try {
            video.volume = 1;
          } catch {
            // Ignore read-only volume on iOS Safari
          }
          setIsPlaying(false);
          setPausedEarly(true);
        }
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, [updateFullscreenMode]);

  useEffect(() => {
    if (fullscreenMode !== 'fallback') return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleAbortFullscreenEarly();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fullscreenMode, handleAbortFullscreenEarly]);

  const handleEnterFullscreenAndPlay = async () => {
    const container = containerRef.current as FullscreenElement | null;
    const video = videoRef.current;
    if (!container || !video) return;

    setPausedEarly(false);
    setVideoError(false);
    setIsVideoVisible(false);
    setIsBuffering(video.readyState < 3);

    if (video.ended) {
      video.currentTime = 0;
    }

    const isStartingFromBeginning = video.currentTime < 0.8;
    video.muted = isMuted;
    if (!video.muted) {
      try {
        video.volume = isStartingFromBeginning ? 0.05 : 1;
      } catch {
        // Ignore read-only volume on iOS Safari
      }
    }

    // Activate fullscreen immediately and invoke video.play() in the same user-gesture tick
    // so mobile/desktop browsers never drop unmuted audio permissions across an async await.
    updateFullscreenMode('fallback');

    let fsPromise: Promise<void> | void | undefined;
    try {
      if (container.requestFullscreen) {
        fsPromise = container.requestFullscreen();
      } else if (container.webkitRequestFullscreen) {
        fsPromise = container.webkitRequestFullscreen();
      }
    } catch {
      fsPromise = undefined;
    }

    let playPromise: Promise<void> | undefined;
    try {
      playPromise = video.play();
    } catch {
      playPromise = undefined;
    }

    if (fsPromise) {
      try {
        await fsPromise;
        if (getActiveFullscreenElement()) {
          updateFullscreenMode('native');
        }
      } catch {
        // Keep active fallback overlay when native fullscreen is declined
      }
    }

    if (playPromise) {
      try {
        await playPromise;
        setIsPlaying(true);
      } catch {
        // Retry muted only if browser strictly blocks unmuted playback
        if (!video.muted) {
          try {
            video.muted = true;
            setIsMuted(true);
            await video.play();
            setIsPlaying(true);
            return;
          } catch {
            // Fall through to stopped state
          }
        }
        setIsPlaying(false);
        setIsBuffering(false);
      }
    }
  };

  const handleTogglePlayPause = async () => {
    const video = videoRef.current;
    if (!video || fullscreenModeRef.current === 'none') return;

    if (video.paused) {
      try {
        await video.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleToggleMute = () => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
    if (video.muted) {
      cancelVolumeFade();
    } else if (!volumeFadeRafRef.current) {
      try {
        video.volume = 1;
      } catch {
        // Ignore read-only volume on iOS Safari
      }
    }
  };

  const handleVideoPlayGuard = () => {
    const video = videoRef.current;
    if (!video) return;
    if (fullscreenModeRef.current === 'none') {
      video.pause();
      setIsPlaying(false);
      return;
    }
    setIsPlaying(true);
  };

  const handleVideoPlaying = () => {
    const video = videoRef.current;
    if (!video || fullscreenModeRef.current === 'none') return;
    setIsBuffering(false);
    setIsVideoVisible(true);
    if (!video.muted) {
      if (video.currentTime < 1) {
        startAudioFadeIn(video, 550);
      } else if (!volumeFadeRafRef.current) {
        try {
          video.volume = 1;
        } catch {
          // Ignore read-only volume on iOS Safari
        }
      }
    }
  };

  const handleVideoEnded = async () => {
    cancelVolumeFade();
    setIsPlaying(false);
    setIsBuffering(false);
    setIsVideoVisible(false);
    setPausedEarly(false);
    setHasCompleted(true);
    await exitFullscreenGracefully();
    fireRomanticBurst();
  };

  const progressPercent = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <section
      aria-labelledby="video-step-title"
      className="rounded-3xl border border-[#E7D2CA] bg-white px-5 py-6 shadow-[0_12px_32px_-16px_rgba(59,35,34,0.12)] sm:px-7"
    >
      <h2
        id="video-step-title"
        className="font-display text-3xl font-semibold text-[#3B2322]"
      >
        {step3.title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-[#6E4E4D] sm:text-base">{step3.subtitle}</p>

      {/* Player container: opaque mystery teaser cover when idle, full-viewport stage when fullscreen */}
      <div
        ref={containerRef}
        className={
          isFullscreenActive
            ? 'fixed inset-0 z-50 flex flex-col justify-between bg-[#190E10] text-white'
            : `relative mx-auto mt-5 overflow-hidden rounded-2xl border border-[#E7D2CA] bg-[#2D1518] ${
                isVertical ? 'aspect-[9/16] max-w-[235px]' : 'aspect-video w-full'
              }`
        }
      >
        {isFullscreenActive && (
          <div className="z-10 flex items-center justify-between gap-3 bg-gradient-to-b from-black/75 to-transparent px-4 py-3.5">
            <p className="text-xs font-medium text-[#F7E8E3] sm:text-sm">{step3.fullscreenHint}</p>
            <button
              type="button"
              onClick={handleAbortFullscreenEarly}
              className="min-h-[44px] shrink-0 cursor-pointer rounded-xl border border-white/30 bg-black/50 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-black/75"
            >
              {step3.exitFullscreenLabel}
            </button>
          </div>
        )}

        <div
          className={
            isFullscreenActive
              ? 'relative flex flex-1 items-center justify-center overflow-hidden px-2'
              : 'relative h-full w-full'
          }
        >
          {/* Video stays hidden behind opaque cover until fullscreen mode is active */}
          <video
            ref={videoRef}
            src={assets.videoUrl}
            playsInline
            preload="auto"
            controls={false}
            disablePictureInPicture
            onPlay={handleVideoPlayGuard}
            onPlaying={handleVideoPlaying}
            onWaiting={() => {
              if (fullscreenModeRef.current !== 'none') setIsBuffering(true);
            }}
            onCanPlay={() => setIsBuffering(false)}
            onPause={() => setIsPlaying(false)}
            onEnded={handleVideoEnded}
            onTimeUpdate={(e) => {
              const video = e.currentTarget;
              setCurrentTime(video.currentTime);
              if (
                video.currentTime >= 0.7 &&
                !volumeFadeRafRef.current &&
                !video.muted &&
                video.volume < 0.99
              ) {
                try {
                  video.volume = 1;
                } catch {
                  // Ignore read-only volume on iOS Safari
                }
              }
            }}
            onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
            onError={() => {
              setIsBuffering(false);
              setVideoError(true);
            }}
            onClick={isFullscreenActive ? handleTogglePlayPause : undefined}
            className={
              isFullscreenActive
                ? `max-h-full max-w-full cursor-pointer object-contain transition-opacity duration-500 ease-out ${
                    isVideoVisible ? 'opacity-100' : 'opacity-0'
                  }`
                : 'pointer-events-none h-full w-full object-cover opacity-0'
            }
          />

          {isFullscreenActive && isBuffering && (
            <div
              role="status"
              aria-live="polite"
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <span className="rounded-xl bg-black/60 px-4 py-2 text-xs font-medium text-[#F7E8E3]">
                Menyiapkan video...
              </span>
            </div>
          )}

          {/* Opaque mystery teaser cover before entering fullscreen */}
          {!isFullscreenActive && (
            <button
              type="button"
              onClick={handleEnterFullscreenAndPlay}
              aria-label={hasCompleted ? step3.replayFullscreenLabel : step3.playFullscreenLabel}
              className="group absolute inset-0 z-10 flex w-full cursor-pointer flex-col items-center justify-center bg-[#2D1518] px-5 text-center transition-colors hover:bg-[#381B1E]"
            >
              <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E5A09B]/35 bg-[#462126] text-[#F7E8E3] shadow-inner transition-transform group-hover:scale-105 group-hover:bg-[#5A2B31] group-active:scale-95">
                {hasCompleted ? (
                  <svg
                    aria-hidden="true"
                    className="h-7 w-7 text-[#E5A09B]"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                ) : (
                  <svg
                    aria-hidden="true"
                    className="ml-0.5 h-6 w-6 text-[#F7E8E3]"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M8 5.14v14l11-7-11-7z" />
                  </svg>
                )}
              </span>

              <div className="space-y-1.5">
                <p className="font-display text-2xl font-semibold leading-snug text-[#FDF7F2]">
                  {hasCompleted ? 'Video Sudah Ditonton' : step3.mysteryCoverTitle}
                </p>
                <p className="text-xs leading-relaxed text-[#E7D2CA]">
                  {hasCompleted
                    ? 'Ketuk untuk putar ulang atau tekan tombol lanjut di bawah.'
                    : step3.mysteryCoverSubtitle}
                </p>
              </div>
            </button>
          )}
        </div>

        {isFullscreenActive && (
          <div className="z-10 space-y-2.5 bg-gradient-to-t from-black/85 to-transparent px-4 py-4">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/25">
              <div
                className="h-full rounded-full bg-[#E5A09B] transition-[width] duration-200"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleTogglePlayPause}
                  className="min-h-[44px] cursor-pointer rounded-xl bg-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/25"
                >
                  {isPlaying ? 'Jeda' : 'Lanjut Putar'}
                </button>
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="min-h-[44px] cursor-pointer rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/25"
                >
                  {isMuted ? 'Nyalakan Suara' : 'Bisukan'}
                </button>
              </div>
              <span className="text-xs tabular-nums text-[#F7E8E3]">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Feedback states */}
      {videoError && (
        <div
          role="alert"
          className="mt-4 rounded-xl bg-[#FBEAE8] px-3.5 py-2.5 text-xs font-medium text-[#9E2A3B] sm:text-sm"
        >
          {step3.videoErrorMessage}
        </div>
      )}

      {pausedEarly && !hasCompleted && (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 rounded-xl border border-[#E5A09B] bg-[#FDF7F2] px-3.5 py-2.5 text-xs font-medium text-[#3B2322] sm:text-sm"
        >
          {step3.pausedEarlyMessage}
        </div>
      )}

      {hasCompleted && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          role="status"
          aria-live="polite"
          className="mt-4 rounded-xl border border-[#D4A5A2] bg-[#F7E8E3] px-3.5 py-3 text-xs font-semibold text-[#3B2322] sm:text-sm"
        >
          {step3.completedMessage}
        </motion.div>
      )}

      <div className="mt-5 space-y-3">
        <button
          type="button"
          onClick={handleEnterFullscreenAndPlay}
          className={`min-h-[48px] w-full cursor-pointer rounded-xl px-5 py-3 text-sm font-semibold transition-colors sm:text-base ${
            hasCompleted
              ? 'border border-[#B83B52] bg-white text-[#B83B52] hover:bg-[#FDF7F2]'
              : 'bg-[#B83B52] text-white shadow-sm hover:bg-[#9F2F45]'
          }`}
        >
          {hasCompleted ? step3.replayFullscreenLabel : step3.playFullscreenLabel}
        </button>

        {hasCompleted && (
          <motion.button
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            type="button"
            onClick={onNext}
            className="min-h-[48px] w-full cursor-pointer rounded-xl bg-[#B83B52] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#9F2F45] active:scale-[0.99] sm:text-base"
          >
            {step3.continueLabel}
          </motion.button>
        )}
      </div>
    </section>
  );
}
