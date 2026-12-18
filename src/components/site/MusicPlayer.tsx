import { useEffect, useRef, useState } from "react";
import { ChevronUp, ListMusic, Music, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";
import type { Track } from "@/lib/site-types";

const fmt = (s: number) => {
  if (!Number.isFinite(s)) return "0:00";
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
};

export function MusicPlayer({ tracks, position }: { tracks: Track[]; position: "bottom-left" | "bottom-right" }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [open, setOpen] = useState(false);
  const wantPlay = useRef(false);

  const safeIndex = tracks.length ? Math.min(index, tracks.length - 1) : 0;
  const track = tracks[safeIndex];

  useEffect(() => {
    if (audio.current) audio.current.volume = volume;
  }, [volume]);

  // Load the new track; keep playing only if the visitor had pressed play.
  useEffect(() => {
    const el = audio.current;
    if (!el || !track) return;
    setTime(0);
    setDuration(0);
    if (wantPlay.current) void el.play().catch(() => setPlaying(false));
  }, [track?.id, track?.audio_url]);

  if (!track) return null;

  const go = (i: number) => {
    setIndex((i + tracks.length) % tracks.length);
  };
  const toggle = () => {
    const el = audio.current;
    if (!el) return;
    if (el.paused) {
      wantPlay.current = true;
      void el.play().catch(() => {
        wantPlay.current = false;
        setPlaying(false);
      });
    } else {
      wantPlay.current = false;
      el.pause();
    }
  };

  return (
    <aside
      aria-label="Player de música"
      className={cn(
        "fixed bottom-3 z-30 w-[calc(100vw-1.5rem)] sm:bottom-5 sm:w-[400px]",
        position === "bottom-left" ? "left-3 sm:left-5" : "right-3 sm:right-5",
      )}
    >
      <audio
        ref={audio}
        src={track.audio_url}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
        onEnded={() => {
          wantPlay.current = true;
          go(safeIndex + 1);
        }}
      />
      <div className="overflow-hidden rounded-2xl border border-border bg-popover/85 shadow-[var(--shadow-deep)] backdrop-blur-xl">
        {open && (
          <ul aria-label="Lista de músicas" className="max-h-56 overflow-y-auto border-b border-border p-2">
            {tracks.map((t, i) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => {
                    wantPlay.current = true;
                    if (i === safeIndex) void audio.current?.play().catch(() => undefined);
                    else go(i);
                  }}
                  className={cn(
                    "grid w-full grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-lg px-2 py-2 text-left text-sm transition-colors hover:bg-accent",
                    i === safeIndex ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  <span className="w-5 text-center text-xs tabular-nums">
                    {i === safeIndex && playing ? (
                      <span className="flex h-3 items-end justify-center gap-0.5" aria-hidden>
                        {[0, 1, 2].map((b) => (
                          <span key={b} className="w-0.5 origin-bottom bg-foreground" style={{ height: "100%", animation: `ecco-eq 0.9s ${b * 0.15}s ease-in-out infinite` }} />
                        ))}
                      </span>
                    ) : (
                      i + 1
                    )}
                  </span>
                  <span className="truncate">
                    {t.title}
                    {t.artist && <span className="text-muted-foreground"> · {t.artist}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 p-2.5">
          <div className="size-11 shrink-0 overflow-hidden rounded-lg border border-border bg-secondary">
            {track.cover_url ? (
              <img src={track.cover_url} alt="" className="size-full object-cover" />
            ) : (
              <div className="flex size-full items-center justify-center text-muted-foreground">
                <Music className="size-4" aria-hidden />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-foreground">{track.title}</p>
            <p className="truncate text-xs text-muted-foreground">{track.artist || `${fmt(time)} / ${fmt(duration)}`}</p>
          </div>
          <div className="flex shrink-0 items-center gap-0.5">
            {tracks.length > 1 && (
              <button type="button" aria-label="Música anterior" onClick={() => go(safeIndex - 1)} className="flex size-9 items-center justify-center rounded-full text-foreground/80 hover:bg-accent">
                <SkipBack className="size-4" />
              </button>
            )}
            <button
              type="button"
              aria-label={playing ? "Pausar" : "Tocar"}
              onClick={toggle}
              className="flex size-10 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105"
            >
              {playing ? <Pause className="size-4" /> : <Play className="size-4 translate-x-px" />}
            </button>
            {tracks.length > 1 && (
              <button type="button" aria-label="Próxima música" onClick={() => go(safeIndex + 1)} className="flex size-9 items-center justify-center rounded-full text-foreground/80 hover:bg-accent">
                <SkipForward className="size-4" />
              </button>
            )}
            <button
              type="button"
              aria-label={open ? "Fechar lista de músicas" : "Abrir lista de músicas"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="flex size-9 items-center justify-center rounded-full text-foreground/80 hover:bg-accent"
            >
              {open ? <ChevronUp className="size-4 rotate-180" /> : <ListMusic className="size-4" />}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-3 pb-3">
          <div className="flex items-center gap-2 text-[10px] tabular-nums text-muted-foreground">
            <span className="w-7">{fmt(time)}</span>
            <Slider
              aria-label="Progresso da música"
              value={[duration ? (time / duration) * 100 : 0]}
              max={100}
              step={0.1}
              onValueChange={([v]) => {
                if (audio.current && duration && v !== undefined) audio.current.currentTime = (v / 100) * duration;
              }}
            />
            <span className="w-7 text-right">{fmt(duration)}</span>
          </div>
          <div className="flex w-24 items-center gap-2">
            <button type="button" aria-label={volume === 0 ? "Ativar som" : "Silenciar"} onClick={() => setVolume((v) => (v === 0 ? 0.7 : 0))} className="text-muted-foreground hover:text-foreground">
              {volume === 0 ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
            </button>
            <Slider aria-label="Volume" value={[volume * 100]} max={100} step={1} onValueChange={([v]) => v !== undefined && setVolume(v / 100)} />
          </div>
        </div>
      </div>
    </aside>
  );
}
