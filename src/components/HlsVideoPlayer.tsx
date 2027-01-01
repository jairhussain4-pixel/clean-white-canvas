import { useEffect, useRef, useState } from "react";

interface HlsInstance {
  loadSource: (url: string) => void;
  attachMedia: (media: HTMLMediaElement) => void;
  on: (event: string, callback: () => void) => void;
  destroy: () => void;
}

interface HlsConstructor {
  new (config: { maxBufferLength: number }): HlsInstance;
  isSupported: () => boolean;
  Events: {
    MANIFEST_PARSED: string;
  };
}

declare global {
  interface Window {
    Hls?: HlsConstructor;
  }
}

let hlsScriptPromise: Promise<HlsConstructor | null> | null = null;

function loadHlsScript(): Promise<HlsConstructor | null> {
  if (typeof window === "undefined") {
    return Promise.resolve(null);
  }
  if (window.Hls) {
    return Promise.resolve(window.Hls);
  }
  if (!hlsScriptPromise) {
    hlsScriptPromise = new Promise((resolve) => {
      const existing = document.querySelector<HTMLScriptElement>('script[data-hls-loader="true"]');
      if (existing) {
        existing.addEventListener("load", () => resolve(window.Hls ?? null), { once: true });
        existing.addEventListener("error", () => resolve(null), { once: true });
        return;
      }
      const script = document.createElement("script");
      script.src = "/hls.js";
      script.async = true;
      script.dataset["hlsLoader"] = "true";
      script.addEventListener("load", () => resolve(window.Hls ?? null), { once: true });
      script.addEventListener("error", () => resolve(null), { once: true });
      document.head.appendChild(script);
    });
  }
  return hlsScriptPromise;
}

interface HlsVideoPlayerProps {
  src: string;
  poster: string;
  estimatedDuration: number;
  unmuteLabel: string;
}

export function HlsVideoPlayer({
  src,
  poster,
  estimatedDuration,
  unmuteLabel,
}: HlsVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const maxTimeRef = useRef(0);
  const [progress, setProgress] = useState(0);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      return;
    }

    let cancelled = false;
    let hlsInstance: HlsInstance | null = null;
    maxTimeRef.current = 0;

    const handleTimeUpdate = () => {
      if (video.currentTime > maxTimeRef.current) {
        maxTimeRef.current = video.currentTime;
      }
      const duration = video.duration && Number.isFinite(video.duration)
        ? video.duration
        : estimatedDuration;
      const ratio = duration > 0 ? Math.min(video.currentTime / duration, 1) : 0;
      setProgress(Number((100 * Math.pow(ratio, 0.55)).toFixed(1)));
    };

    const handleSeeking = () => {
      if (video.currentTime > maxTimeRef.current + 0.4) {
        video.currentTime = maxTimeRef.current;
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    video.addEventListener("timeupdate", handleTimeUpdate);
    video.addEventListener("seeking", handleSeeking);
    video.addEventListener("contextmenu", handleContextMenu);

    const playSafe = () => {
      void video.play().catch(() => {
        // Autoplay may be blocked until user clicks Listen.
      });
    };

    if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
      video.load();
      playSafe();
    } else {
      void loadHlsScript().then((Hls) => {
        if (cancelled || !Hls || !Hls.isSupported()) {
          return;
        }
        hlsInstance = new Hls({ maxBufferLength: 30 });
        hlsInstance.loadSource(src);
        hlsInstance.attachMedia(video);
        hlsInstance.on(Hls.Events.MANIFEST_PARSED, playSafe);
      });
    }

    return () => {
      cancelled = true;
      video.removeEventListener("timeupdate", handleTimeUpdate);
      video.removeEventListener("seeking", handleSeeking);
      video.removeEventListener("contextmenu", handleContextMenu);
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    };
  }, [src, estimatedDuration]);

  const handleUnmute = () => {
    const video = videoRef.current;
    if (!video) {
      return;
    }
    video.muted = false;
    setIsMuted(false);
    void video.play().catch(() => {
      // Ignore playback interruption errors.
    });
  };

  return (
    <>
      <div className="angel-vslbox">
        <video
          ref={videoRef}
          playsInline
          preload="auto"
          muted
          poster={poster}
          aria-label="Personalized Angel Video"
        />
        <div className="angel-pbar">
          <i style={{ width: `${progress}%` }} />
        </div>
      </div>
      {isMuted ? (
        <button type="button" className="angel-ouvir" onClick={handleUnmute}>
          {unmuteLabel}
        </button>
      ) : null}
    </>
  );
}
