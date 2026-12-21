"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useI18n } from "@/components/providers/locale-provider";
import { cn } from "@/lib/utils";

export type ShowcaseAd = {
  id: string;
  title: string | null;
  titleUr: string | null;
  videoUrl: string;
  linkUrl: string | null;
  ctaLabel: string | null;
  ctaLabelUr: string | null;
};

export function AdVideoShowcase({ ads }: { ads: ShowcaseAd[] }) {
  const { locale, t } = useI18n();
  const isUr = locale === "ur";
  const [index, setIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [failed, setFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const count = ads.length;
  const activeIndex = count > 0 ? index % count : 0;
  const active = ads[activeIndex];

  const goTo = useCallback(
    (next: number) => {
      if (count === 0) return;
      setIndex(((next % count) + count) % count);
      setMuted(true);
      setPlaying(true);
      setFailed(false);
    },
    [count]
  );

  useEffect(() => {
    const video = videoRef.current;
    if (!video || failed) return;
    let cancelled = false;
    video.muted = muted;
    if (playing) {
      const result = video.play();
      if (result && typeof result.catch === "function") {
        result.catch(() => {
          if (!cancelled) setPlaying(false);
        });
      }
    } else {
      video.pause();
    }
    return () => {
      cancelled = true;
    };
  }, [muted, playing, index, failed]);

  if (!active) return null;

  const title = isUr ? active.titleUr || active.title : active.title;
  const cta = isUr ? active.ctaLabelUr || active.ctaLabel : active.ctaLabel;
  const ctaText = cta || t("shopNow");
  const externalLink = Boolean(active.linkUrl && /^https?:\/\//i.test(active.linkUrl));

  return (
    <section className="container-x pt-8 lg:pt-10" aria-label={t("sponsoredVideo")}>
      <div className="overflow-hidden rounded-[2rem] border border-line bg-deep shadow-soft">
        <div className="flex items-center justify-between gap-3 px-4 pt-4 sm:px-6">
          <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-saffron">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-saffron" />
            {t("sponsoredVideo")}
          </p>
          {count > 1 && (
            <div className="flex items-center gap-1.5">
              {ads.map((ad, i) => (
                <button
                  key={ad.id}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={t("showVideo", { n: i + 1 })}
                  aria-current={i === activeIndex}
                  className={cn(
                    "h-1.5 rounded-full transition-all",
                    i === activeIndex ? "w-6 bg-saffron" : "w-1.5 bg-white/25 hover:bg-white/50"
                  )}
                />
              ))}
            </div>
          )}
        </div>

        <div className="relative mt-3 bg-black">
          {failed ? (
            <div className="flex aspect-video w-full items-center justify-center px-6 text-center text-sm text-cream/70">
              {t("videoUnavailable")}
            </div>
          ) : (
            <video
              key={active.id}
              ref={videoRef}
              src={active.videoUrl}
              muted={muted}
              autoPlay
              playsInline
              loop={count === 1}
              preload="metadata"
              className="mx-auto aspect-video max-h-[75vh] w-full cursor-pointer object-contain"
              onClick={() => setPlaying((value) => !value)}
              onEnded={() => {
                if (count > 1) goTo(activeIndex + 1);
              }}
              onError={() => setFailed(true)}
            />
          )}

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => goTo(activeIndex - 1)}
                aria-label={t("previousVideo")}
                className="absolute start-3 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white backdrop-blur transition hover:bg-black/75"
              >
                <ChevronLeft className="h-5 w-5 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => goTo(activeIndex + 1)}
                aria-label={t("nextVideo")}
                className="absolute end-3 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white backdrop-blur transition hover:bg-black/75"
              >
                <ChevronRight className="h-5 w-5 rtl:rotate-180" />
              </button>
            </>
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-3 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-4 sm:p-6">
            <div className="pointer-events-auto min-w-0 max-w-[70%]">
              {title && (
                <p className="font-display text-lg font-bold leading-tight text-white drop-shadow sm:text-2xl">
                  {title}
                </p>
              )}
            </div>

            <div className="pointer-events-auto flex flex-wrap items-center gap-2">
              {active.linkUrl &&
                (externalLink ? (
                  <a
                    href={active.linkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-saffron px-4 py-2.5 text-xs font-bold text-forest transition hover:bg-saffron/90"
                  >
                    {ctaText} <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <Link
                    href={active.linkUrl}
                    className="inline-flex items-center gap-2 rounded-full bg-saffron px-4 py-2.5 text-xs font-bold text-forest transition hover:bg-saffron/90"
                  >
                    {ctaText} <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                  </Link>
                ))}

              {!failed && (
                <>
                  <button
                    type="button"
                    onClick={() => setPlaying((value) => !value)}
                    aria-label={playing ? t("pauseVideo") : t("playVideo")}
                    className="grid h-9 w-9 place-items-center rounded-full bg-black/50 text-white backdrop-blur transition hover:bg-black/75"
                  >
                    {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMuted((value) => !value)}
                    aria-label={muted ? t("unmuteVideo") : t("muteVideo")}
                    className="grid h-9 w-9 place-items-center rounded-full bg-black/50 text-white backdrop-blur transition hover:bg-black/75"
                  >
                    {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
