"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

type Props = {
  src?: string;
  srcWebm?: string;
  poster: string;
  youtubeId?: string;
  aspect?: string;
  title?: string;
};

export default function VideoPlayer({
  src,
  srcWebm,
  poster,
  youtubeId,
  aspect = "16 / 9",
  title = "App walkthrough video",
}: Props) {
  const [playing, setPlaying] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Pause (never auto-resume) when the player scrolls out of view
  useEffect(() => {
    if (!playing) return;

    const el = boxRef.current;
    if (!el) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) return;

        if (youtubeId) {
          iframeRef.current?.contentWindow?.postMessage(
            JSON.stringify({
              event: "command",
              func: "pauseVideo",
              args: [],
            }),
            "*",
          );
        } else {
          videoRef.current?.pause();
        }
      },
      { threshold: 0.25 },
    );

    io.observe(el);
    return () => io.disconnect();
  }, [playing, youtubeId]);

  return (
    <div
      ref={boxRef}
      className="relative mx-auto w-full overflow-hidden rounded-3xl bg-[#052E10]"
      style={{ aspectRatio: aspect }}
    >
      {playing ? (
        youtubeId ? (
          <iframe
            ref={iframeRef}
            className="absolute inset-0 h-full w-full"
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&enablejsapi=1`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <video
            ref={videoRef}
            className="absolute inset-0 h-full w-full object-contain"
            controls
            autoPlay
            playsInline
            preload="auto"
            poster={poster}
          >
            {srcWebm && <source src={srcWebm} type="video/webm" />}
            {src && <source src={src} type="video/mp4" />}
            Your browser does not support video.
          </video>
        )
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play video: ${title}`}
          className="group absolute inset-0 h-full w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#16A34A]"
        >
          <Image
            src={poster}
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 1100px"
            className="object-cover"
          />

          <span className="absolute inset-0 bg-[#052E10]/30" />

          <span className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#16A34A] text-3xl text-white sm:h-24 sm:w-24">
            <span className="ml-1">▶</span>
          </span>
        </button>
      )}
    </div>
  );
}