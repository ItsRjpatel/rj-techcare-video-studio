import React, {useMemo} from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import type {StudioTheme} from '../lib/themes';

interface Scene3DProps {
  objectType?: 'cube' | 'torus' | 'network-sphere' | 'server-rack' | 'chip';
  text3d?: string;
  theme: StudioTheme;
  accent?: string;
  size?: number;
}

/**
 * Deterministic CPU-safe 3D renderer using Three.js math (Vector3/Euler/Quaternion projection)
 * projected onto crisp SVG vectors. Guarantees 100% reproducible frames and zero WebGL crashes
 * on AMD integrated graphics or headless servers.
 */
export const Scene3D: React.FC<Scene3DProps> = ({
  objectType = 'network-sphere',
  text3d,
  theme,
  accent,
  size = 420,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const accentColor = accent || theme.primary;

  const {vertices, edges} = useMemo(() => {
    const v: THREE.Vector3[] = [];
    const e: [number, number][] = [];

    if (objectType === 'cube' || objectType === 'chip') {
      const s = 1.05;
      const h = objectType === 'chip' ? 0.34 : s;
      const pts = [
        [-s, -h, -s], [s, -h, -s], [s, h, -s], [-s, h, -s],
        [-s, -h, s],  [s, -h, s],  [s, h, s],  [-s, h, s],
      ];
      pts.forEach(([x, y, z]) => v.push(new THREE.Vector3(x, y, z)));
      const cubeEdges: [number, number][] = [
        [0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7],
      ];
      e.push(...cubeEdges);
      if (objectType === 'chip') {
        // Add inner die
        const d = 0.48;
        const base = v.length;
        [[-d, h, -d],[d, h, -d],[d, h, d],[-d, h, d]].forEach(([x,y,z]) => v.push(new THREE.Vector3(x,y+0.08,z)));
        e.push([base,base+1],[base+1,base+2],[base+2,base+3],[base+3,base]);
      }
    } else if (objectType === 'server-rack') {
      for (let tier = 0; tier < 4; tier++) {
        const y0 = -1.1 + tier * 0.62;
        const y1 = y0 + 0.42;
        const b = v.length;
        const w = 1.15;
        const d = 0.72;
        v.push(
          new THREE.Vector3(-w, y0, -d), new THREE.Vector3(w, y0, -d),
          new THREE.Vector3(w, y1, -d), new THREE.Vector3(-w, y1, -d),
          new THREE.Vector3(-w, y0, d), new THREE.Vector3(w, y0, d),
          new THREE.Vector3(w, y1, d), new THREE.Vector3(-w, y1, d)
        );
        e.push(
          [b,b+1],[b+1,b+2],[b+2,b+3],[b+3,b],
          [b+4,b+5],[b+5,b+6],[b+6,b+7],[b+7,b+4],
          [b,b+4],[b+1,b+5],[b+2,b+6],[b+3,b+7]
        );
      }
    } else if (objectType === 'torus') {
      const rings = 14;
      const segs = 12;
      const R = 1.05;
      const r = 0.36;
      for (let i = 0; i < rings; i++) {
        const u = (i / rings) * Math.PI * 2;
        for (let j = 0; j < segs; j++) {
          const w = (j / segs) * Math.PI * 2;
          v.push(new THREE.Vector3((R + r * Math.cos(w)) * Math.cos(u), r * Math.sin(w), (R + r * Math.cos(w)) * Math.sin(u)));
          const idx = i * segs + j;
          const nextJ = i * segs + ((j + 1) % segs);
          const nextI = ((i + 1) % rings) * segs + j;
          e.push([idx, nextJ], [idx, nextI]);
        }
      }
    } else {
      // network-sphere (Fibonacci lattice)
      const count = 26;
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < count; i++) {
        const y = 1 - (i / (count - 1)) * 2;
        const radius = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = golden * i;
        v.push(new THREE.Vector3(Math.cos(theta) * radius * 1.25, y * 1.25, Math.sin(theta) * radius * 1.25));
      }
      for (let i = 0; i < v.length; i++) {
        for (let j = i + 1; j < v.length; j++) {
          if (v[i].distanceTo(v[j]) < 1.08) e.push([i, j]);
        }
      }
    }
    return {vertices: v, edges: e};
  }, [objectType]);

  const euler = new THREE.Euler(t * 0.45 + 0.35, t * 0.72, Math.sin(t * 0.3) * 0.14);
  const camZ = 4.2;
  const scale = size * 0.39;
  const cx = size / 2;
  const cy = size / 2;

  const projected = vertices.map((pt) => {
    const p = pt.clone().applyEuler(euler);
    const depth = camZ / (camZ - p.z);
    return {
      x: cx + p.x * scale * depth,
      y: cy - p.y * scale * depth,
      z: p.z,
      depth,
    };
  });

  return (
    <div style={{position: 'relative', width: size, height: size, margin: '0 auto'}}>
      {/* Ambient Halo */}
      <div
        style={{
          position: 'absolute',
          inset: '14%',
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accentColor}2e 0%, ${theme.secondary}14 48%, transparent 72%)`,
        }}
      />
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{position: 'relative', zIndex: 2}}>
        {edges.map(([a, b], i) => {
          const p1 = projected[a];
          const p2 = projected[b];
          const avgZ = (p1.z + p2.z) / 2;
          const op = Math.max(0.18, Math.min(0.95, 0.52 + avgZ * 0.32));
          return (
            <line
              key={i}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={i % 3 === 0 ? theme.secondary : accentColor}
              strokeWidth={1.6 + op * 1.4}
              opacity={op}
            />
          );
        })}
        {projected.map((p, i) => {
          const r = Math.max(2.6, 4.2 * p.depth);
          const op = Math.max(0.25, Math.min(1, 0.6 + p.z * 0.35));
          return (
            <circle
              key={i}
              cx={p.x}
              cy={p.y}
              r={r}
              fill={i % 4 === 0 ? theme.accent : '#ffffff'}
              stroke={accentColor}
              strokeWidth={1.4}
              opacity={op}
            />
          );
        })}
      </svg>
      {text3d && (
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: `translate(-50%, -50%) perspective(700px) rotateY(${Math.sin(t * 0.9) * 14}deg)`,
            fontSize: Math.min(54, Math.max(28, Math.round(size / Math.max(5, text3d.length * 0.72)))),
            fontWeight: 900,
            letterSpacing: '0.04em',
            color: theme.text,
            textShadow: `0 6px 0 ${accentColor}55, 0 0 36px ${accentColor}66`,
            whiteSpace: 'nowrap',
            zIndex: 3,
            fontFamily: 'Inter, sans-serif',
          }}
        >
          {text3d}
        </div>
      )}
    </div>
  );
};
