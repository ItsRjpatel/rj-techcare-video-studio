import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {StudioTheme} from '../lib/themes';

interface CodeBlockProps {
  code: string;
  language?: string;
  theme: StudioTheme;
  fontSize?: number;
  accent?: string;
}

const KEYWORD_RE =
  /\b(function|const|let|var|return|if|else|for|while|import|export|from|param|foreach|try|catch|class|async|await|Get-Process|Stop-Service|Get-Service|Restart-Computer|sfc|dism|ipconfig|Clear-DnsClientCache|Test-NetConnection|Get-ADUser|New-ADUser)\b/g;

function highlightLine(line: string): React.ReactNode {
  if (line.trim().startsWith('#') || line.trim().startsWith('//')) {
    return <span style={{color: '#64748b', fontStyle: 'italic'}}>{line}</span>;
  }
  const parts = line.split(/("[^"]*"|'[^']*')/g);
  return parts.map((part, idx) => {
    if (part.startsWith('"') || part.startsWith("'")) {
      return (
        <span key={idx} style={{color: '#86efac'}}>
          {part}
        </span>
      );
    }
    const tokens = part.split(KEYWORD_RE);
    return tokens.map((tok, tIdx) => {
      const isKw = KEYWORD_RE.test(tok);
      KEYWORD_RE.lastIndex = 0;
      if (isKw) {
        return (
          <span key={`${idx}-${tIdx}`} style={{color: '#38bdf8', fontWeight: 700}}>
            {tok}
          </span>
        );
      }
      if (/^-[A-Za-z]+/.test(tok.trim())) {
        return (
          <span key={`${idx}-${tIdx}`} style={{color: '#fbbf24'}}>
            {tok}
          </span>
        );
      }
      return <span key={`${idx}-${tIdx}`}>{tok}</span>;
    });
  });
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language = 'powershell',
  theme,
  fontSize = 24,
  accent,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 15, stiffness: 140}});
  const lines = code.split('\n');
  const accentColor = accent || theme.primary;

  return (
    <div
      style={{
        width: '100%',
        borderRadius: 20,
        background: '#0b1120',
        border: `1.5px solid ${accentColor}3d`,
        overflow: 'hidden',
        boxShadow: '0 24px 60px rgba(0,0,0,0.5)',
        transform: `translateY(${(1 - enter) * 24}px)`,
        opacity: Math.min(1, enter * 1.4),
        fontFamily: '"JetBrains Mono", monospace',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          padding: '12px 20px',
          background: 'rgba(15,23,42,0.95)',
          borderBottom: '1px solid rgba(148,163,184,0.14)',
        }}
      >
        <span style={{fontSize: 15, color: '#94a3b8'}}>script.{language === 'powershell' ? 'ps1' : language}</span>
        <span style={{fontSize: 13, color: accentColor, textTransform: 'uppercase', fontWeight: 700}}>
          {language}
        </span>
      </div>
      <div style={{padding: '22px 24px', display: 'flex', flexDirection: 'column', gap: 8}}>
        {lines.map((line, i) => {
          const lineStart = i * 6;
          const op = Math.max(0, Math.min(1, (frame - lineStart) / 8));
          const highlightActive = Math.floor(frame / 18) % lines.length === i;
          return (
            <div
              key={i}
              style={{
                display: 'flex',
                gap: 16,
                fontSize,
                lineHeight: 1.5,
                color: '#e2e8f0',
                opacity: op,
                padding: '2px 8px',
                borderRadius: 8,
                background: highlightActive ? `${accentColor}16` : 'transparent',
                borderLeft: highlightActive ? `3px solid ${accentColor}` : '3px solid transparent',
              }}
            >
              <span style={{color: '#475569', minWidth: 28, textAlign: 'right', userSelect: 'none'}}>{i + 1}</span>
              <span style={{whiteSpace: 'pre-wrap', wordBreak: 'break-word'}}>{highlightLine(line)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
