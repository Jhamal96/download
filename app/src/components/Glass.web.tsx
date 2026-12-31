import { useEffect, useId, useRef, type CSSProperties } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';
import { useTheme } from '@/lib/theme';
import type { PaneProps } from './Glass';

export function GlassScene({ scene: _, ...props }: ViewProps & { scene: string }) {
  return <View {...props} />;
}

const SVG = 'http://www.w3.org/2000/svg';
/* Chromium can run an SVG filter on the backdrop, which bends it like the Android shader. Others show frosted glass. */
const bends = typeof window !== 'undefined' && 'chrome' in window && CSS.supports('backdrop-filter', 'url(#a)');

export function GlassPane({ radius, clear, style, children }: PaneProps) {
  const { c } = useTheme();
  const ref = useRef<HTMLDivElement>(null);
  const id = 'glass' + useId().replace(/\W/g, '');
  useEffect(() => {
    const el = ref.current;
    if (!el || !bends || matchMedia('(prefers-reduced-transparency: reduce)').matches) return;
    let filter: SVGSVGElement | null = null;
    const draw = () => {
      const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
      if (!w || !h) return;
      const r = Math.min(radius, w / 2, h / 2), rim = Math.min(clear ? 14 : 18, r), bend = clear ? 10 : 14;
      const canvas = document.createElement('canvas');
      canvas.width = w; canvas.height = h;
      const g = canvas.getContext('2d')!, map = g.createImageData(w, h);
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
        const dx = x + 0.5 - Math.max(r, Math.min(w - r, x + 0.5)), dy = y + 0.5 - Math.max(r, Math.min(h - r, y + 0.5));
        const d = Math.hypot(dx, dy), t = Math.max(0, 1 - (r - d) / rim), k = d ? (t * t) / d : 0;
        map.data.set([127.5 - dx * k * 127, 127.5 - dy * k * 127, 128, 255], i);
      }
      g.putImageData(map, 0, 0);
      filter?.remove();
      filter = document.createElementNS(SVG, 'svg');
      filter.setAttribute('style', 'position:absolute;width:0;height:0');
      filter.innerHTML = `<filter id="${id}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB"><feImage href="${canvas.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="map" preserveAspectRatio="none"/><feGaussianBlur in="SourceGraphic" stdDeviation="${clear ? 0 : 7}" result="soft"/><feDisplacementMap in="soft" in2="map" scale="${bend * 2}" xChannelSelector="R" yChannelSelector="G"/></filter>`;
      document.body.append(filter);
      el.style.backdropFilter = `url(#${id}) saturate(${clear ? 1 : 1.5})`;
    };
    draw();
    const watch = new ResizeObserver(draw);
    watch.observe(el);
    return () => { watch.disconnect(); filter?.remove(); };
  }, [id, radius, clear]);
  const light = (e: React.PointerEvent<HTMLDivElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--x', `${e.clientX - b.left}px`);
    e.currentTarget.style.setProperty('--y', `${e.clientY - b.top}px`);
    e.currentTarget.style.setProperty('--glow', '0.3');
  };
  const look: CSSProperties = {
    display: 'flex', flexDirection: 'column', position: 'relative', boxSizing: 'border-box', borderRadius: radius,
    background: `radial-gradient(110px circle at var(--x,50%) var(--y,50%), rgba(255,255,255,var(--glow,0)), transparent 70%), ${clear ? 'rgba(255,255,255,.05)' : c.glass}`,
    backdropFilter: clear ? 'none' : 'blur(14px) saturate(1.5)',
    boxShadow: `inset 0 1px 0 ${c.glassEdge}, inset 0 0 0 1px ${clear ? 'rgba(255,255,255,.5)' : 'rgba(255,255,255,.12)'}, ${clear ? 'inset 0 10px 18px -8px rgba(255,255,255,.38), inset 0 -12px 20px -10px rgba(8,14,44,.4), ' : ''}0 10px 28px rgba(10,18,50,${clear ? 0.34 : 0.16})`,
  };
  return (
    <div ref={ref} onPointerMove={light} onPointerDown={light} onPointerLeave={(e) => e.currentTarget.style.setProperty('--glow', '0')} style={{ ...look, ...(StyleSheet.flatten(style) as CSSProperties) }}>
      {children}
    </div>
  );
}

/** Android only. Browsers have no system bars over the page. */
export const EdgeVeil = (_: { scene: string; height: number; side: 'top' | 'bottom' }) => null;
