'use client';

import {useEffect, useRef, type ReactNode} from 'react';
import {Minus, Plus} from 'lucide-react';
import {useTranslation} from '@/components/language-provider';
import {ZOOM_MIN, ZOOM_MAX} from './renderers/staff-renderer';

function clampZoom(z: number): number {
  return Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z));
}

// Wraps the scrolling notation area and turns trackpad/Safari pinch gestures
// into zoom changes. Plain mouse-wheel still scrolls; only ctrl+wheel (the
// trackpad pinch signal) and Safari gesture events zoom. rAF-coalesced so a
// fast pinch doesn't rebuild the staff more than once per frame.
export function NotationZoomLayer({
  zoom,
  onZoom,
  className,
  children,
}: {
  zoom: number;
  onZoom: (z: number) => void;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const zoomRef = useRef(zoom);
  const onZoomRef = useRef(onZoom);
  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);
  useEffect(() => {
    onZoomRef.current = onZoom;
  }, [onZoom]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let raf = 0;
    let pending: number | null = null;
    const flush = () => {
      raf = 0;
      if (pending !== null) {
        onZoomRef.current(pending);
        pending = null;
      }
    };
    const queue = (z: number) => {
      pending = clampZoom(z);
      if (!raf) raf = requestAnimationFrame(flush);
    };

    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return; // trackpad pinch / ctrl+wheel only
      e.preventDefault();
      queue(zoomRef.current * Math.exp(-e.deltaY * 0.0032));
    };
    el.addEventListener('wheel', onWheel, { passive: false });

    let gestureStart = 1;
    const onGestureStart = (e: Event) => {
      e.preventDefault();
      gestureStart = zoomRef.current;
    };
    const onGestureChange = (e: Event) => {
      e.preventDefault();
      const scale = (e as unknown as { scale: number }).scale;
      // Square the pinch ratio so the zoom rate is ~2× the raw gesture.
      queue(gestureStart * scale * scale);
    };
    el.addEventListener('gesturestart', onGestureStart as EventListener);
    el.addEventListener('gesturechange', onGestureChange as EventListener);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('gesturestart', onGestureStart as EventListener);
      el.removeEventListener('gesturechange', onGestureChange as EventListener);
    };
  }, []);

  return (
    <div ref={ref} tabIndex={0} className={className}>
      {children}
    </div>
  );
}

// Shared zoom control: docked for stacked viewing, floating otherwise.
export function NotationZoomControl({
  zoom,
  onZoom,
  docked = false,
  defaultZoom = 0.5,
}: {
  docked?: boolean;
  defaultZoom?: number;
  zoom: number;
  onZoom: (z: number) => void;
}) {
  const {locale} = useTranslation();
  const es = locale === 'es';
  return (
    <div className={`${docked ? 'relative ml-auto shrink-0' : 'absolute bottom-3 right-3 z-20'} flex items-center gap-1 rounded-full border border-border bg-popover/90 px-1.5 py-1 backdrop-blur`}>
      <button
        type="button"
        onClick={() => onZoom(clampZoom(zoom - 0.2))}
        title={es ? "Reducir partitura" : "Zoom out"}
        aria-label={es ? "Reducir partitura" : "Zoom out"}
        className="grid h-6 w-6 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <Minus className="h-3.5 w-3.5" />
      </button>
      <input
        type="range"
        min={ZOOM_MIN}
        max={ZOOM_MAX}
        step={0.05}
        value={zoom}
        onChange={(e) => onZoom(Number(e.target.value))}
        aria-label={es ? "Tamaño de la partitura" : "Notation zoom"}
        className="h-1 w-20 cursor-pointer accent-primary sm:w-24"
      />
      <button
        type="button"
        onClick={() => onZoom(clampZoom(zoom + 0.2))}
        title={es ? "Ampliar partitura" : "Zoom in"}
        aria-label={es ? "Ampliar partitura" : "Zoom in"}
        className="grid h-6 w-6 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
      <button
        type="button"
        onClick={() => onZoom(defaultZoom)}
        title={es ? "Restablecer tamaño" : "Reset zoom"}
        className="min-w-[34px] rounded-full px-1 text-center text-[10px] font-semibold tabular-nums text-muted-foreground transition-colors hover:text-foreground"
      >
        {Math.round(zoom * 100)}%
      </button>
    </div>
  );
}

