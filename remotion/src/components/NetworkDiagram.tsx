import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {DiagramEdge, DiagramNode} from '../types';
import type {StudioTheme} from '../lib/themes';

interface NetworkDiagramProps {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  theme: StudioTheme;
  accent?: string;
  height?: number;
}

export const NetworkDiagram: React.FC<NetworkDiagramProps> = ({
  nodes,
  edges,
  theme,
  accent,
  height = 520,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const accentColor = accent || theme.primary;

  // Compute safe default positions if x/y not supplied
  const positioned = nodes.map((n, i) => {
    const col = nodes.length <= 3 ? i : i % 2;
    const row = nodes.length <= 3 ? 0 : Math.floor(i / 2);
    const defaultX = nodes.length <= 3 ? 18 + i * (64 / Math.max(1, nodes.length - 1)) : col === 0 ? 24 : 76;
    const defaultY = nodes.length <= 3 ? 50 : 22 + row * 28;
    return {
      ...n,
      px: n.x ?? defaultX,
      py: n.y ?? defaultY,
    };
  });

  const nodeById = new Map(positioned.map((n) => [n.id, n]));

  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        height,
        borderRadius: 24,
        background: theme.cardBg,
        border: `1.5px solid ${theme.cardBorder}`,
        overflow: 'hidden',
        boxShadow: '0 24px 60px rgba(0,0,0,0.35)',
      }}
    >
      {/* Edges + Animated Packets */}
      <svg
        viewBox="0 0 1000 600"
        preserveAspectRatio="none"
        style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}
      >
        <defs>
          <filter id="packetGlow">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {edges.map((edge, i) => {
          const from = nodeById.get(edge.from);
          const to = nodeById.get(edge.to);
          if (!from || !to) return null;
          const x1 = from.px * 10;
          const y1 = from.py * 6;
          const x2 = to.px * 10;
          const y2 = to.py * 6;
          const c = edge.color || accentColor;
          const pProgress = ((t * 0.65 - i * 0.22) % 1 + 1) % 1;
          const px = x1 + (x2 - x1) * pProgress;
          const py = y1 + (y2 - y1) * pProgress;
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2 - 14;
          const lineVisible = Math.max(0, Math.min(1, (t - i * 0.18) * 3));

          return (
            <g key={`${edge.from}-${edge.to}-${i}`} opacity={lineVisible}>
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={c}
                strokeWidth="3.5"
                strokeDasharray="10 8"
                strokeDashoffset={-frame * 1.4}
                opacity="0.55"
              />
              {(edge.animated ?? true) && (
                <>
                  <circle cx={px} cy={py} r="10" fill={c} filter="url(#packetGlow)" />
                  <circle cx={px} cy={py} r="4.5" fill="#ffffff" />
                </>
              )}
              {edge.label && (
                <g transform={`translate(${mx}, ${my})`}>
                  <rect
                    x={-Math.max(54, edge.label.length * 6.5)}
                    y={-15}
                    width={Math.max(108, edge.label.length * 13)}
                    height={26}
                    rx={13}
                    fill="#0f172a"
                    stroke={`${c}88`}
                    strokeWidth="1.5"
                  />
                  <text
                    textAnchor="middle"
                    y="4"
                    fill="#e2e8f0"
                    fontSize="16"
                    fontFamily="Inter, sans-serif"
                    fontWeight="700"
                  >
                    {edge.label}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Nodes */}
      {positioned.map((node, i) => {
        const enter = spring({
          frame: Math.max(0, frame - i * 6),
          fps,
          config: {damping: 13, stiffness: 150},
        });
        const nodeColor = node.color || accentColor;
        const pulse = 1 + Math.sin(t * 2.4 + i) * 0.025;

        return (
          <div
            key={node.id}
            style={{
              position: 'absolute',
              left: `${node.px}%`,
              top: `${node.py}%`,
              transform: `translate(-50%, -50%) scale(${enter * pulse})`,
              opacity: Math.min(1, enter * 1.4),
              minWidth: 165,
              maxWidth: 230,
              padding: '16px 20px',
              borderRadius: 18,
              background: theme.isLight ? '#ffffff' : 'rgba(15, 23, 42, 0.94)',
              border: `2px solid ${nodeColor}`,
              boxShadow: `0 12px 30px rgba(0,0,0,0.4), 0 0 22px ${nodeColor}33`,
              textAlign: 'center',
            }}
          >
            <div style={{fontSize: 28, marginBottom: 4}}>{node.icon || '⬡'}</div>
            <div style={{fontSize: 21, fontWeight: 800, color: theme.text, lineHeight: 1.15}}>{node.label}</div>
            {node.sublabel && (
              <div style={{fontSize: 15, color: nodeColor, marginTop: 4, fontFamily: '"JetBrains Mono", monospace'}}>
                {node.sublabel}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
