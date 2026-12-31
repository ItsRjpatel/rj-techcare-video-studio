import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import type {SceneItem, StudioVideoProps, WordTimestamp} from '../types';
import {getTheme, type StudioTheme} from '../lib/themes';
import {getActiveKeyword, gsapEase} from '../lib/timing';
import {ParticleBg} from '../components/ParticleBg';
import {KineticText} from '../components/KineticText';
import {TerminalWindow} from '../components/TerminalWindow';
import {CodeBlock} from '../components/CodeBlock';
import {KeyboardShortcut} from '../components/KeyboardShortcut';
import {NetworkDiagram} from '../components/NetworkDiagram';
import {ChecklistCards, ComparisonView, StatsChart} from '../components/ProgressAndStats';
import {Scene3D} from '../components/Scene3D';
import {SubtitleOverlay} from '../components/SubtitleOverlay';
import {BrandCTA, BrandWatermark} from '../components/BrandOverlay';
import {AvatarPiP} from '../components/AvatarPiP';

const SceneRenderer: React.FC<{
  scene: SceneItem;
  theme: StudioTheme;
  brand: StudioVideoProps['brand'];
  words: WordTimestamp[];
  width: number;
  height: number;
  durationInFrames: number;
}> = ({scene, theme, brand, words, width, height, durationInFrames}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const isPortrait = height > width;
  const accent = scene.accentColor || theme.primary;
  const localSec = frame / fps;
  const globalSec = scene.startTime + localSec;

  // Deterministic transition envelope (in + out)
  const enterProgress = gsapEase(Math.min(1, frame / Math.max(1, fps * 0.38)), 'power3.out');
  const exitProgress =
    durationInFrames > 14 ? gsapEase(Math.min(1, (durationInFrames - frame) / 10), 'power2.in') : 1;
  const opacity = scene.transition === 'none' ? 1 : Math.min(enterProgress, exitProgress);

  let transTransform = '';
  if (scene.transition === 'slide-up') {
    transTransform = `translateY(${(1 - enterProgress) * 48}px)`;
  } else if (scene.transition === 'slide-left') {
    transTransform = `translateX(${(1 - enterProgress) * 60}px)`;
  } else if (scene.transition === 'zoom') {
    transTransform = `scale(${0.9 + enterProgress * 0.1})`;
  }

  // Deterministic camera motion
  const camP = frame / Math.max(1, durationInFrames);
  let camTransform = '';
  if (scene.cameraMotion === 'zoom-in') {
    camTransform = `scale(${1 + camP * 0.045})`;
  } else if (scene.cameraMotion === 'zoom-out') {
    camTransform = `scale(${1.045 - camP * 0.045})`;
  } else if (scene.cameraMotion === 'pan-left') {
    camTransform = `translateX(${(0.5 - camP) * 18}px)`;
  } else if (scene.cameraMotion === 'pan-right') {
    camTransform = `translateX(${(camP - 0.5) * 18}px)`;
  }

  // Active keyword spoken right now (from Whisper word-level timestamps)
  const spokenKeyword = getActiveKeyword(words, globalSec, scene.triggerKeywords || []);
  const badgePop = spring({frame, fps, config: {damping: 14, stiffness: 170}});

  const padTop = isPortrait ? 150 : 96;
  const padBottom = isPortrait ? 310 : 145;
  const padX = isPortrait ? 64 : 108;

  const renderVisualBody = () => {
    switch (scene.visualType) {
      case 'title':
        return (
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28, width: '100%'}}>
            <Scene3D
              objectType={scene.object3d || 'network-sphere'}
              theme={theme}
              accent={accent}
              size={isPortrait ? 320 : 250}
            />
            <KineticText
              text={scene.title}
              theme={theme}
              accent={accent}
              highlightWords={scene.triggerKeywords}
              fontSize={isPortrait ? 68 : 60}
              staggerFrames={3}
            />
            {scene.subtitle && (
              <div
                style={{
                  fontSize: isPortrait ? 30 : 26,
                  color: theme.muted,
                  textAlign: 'center',
                  maxWidth: isPortrait ? '92%' : '76%',
                  lineHeight: 1.4,
                  fontWeight: 500,
                  opacity: Math.min(1, Math.max(0, (frame - 8) / 10)),
                }}
              >
                {scene.subtitle}
              </div>
            )}
          </div>
        );

      case 'terminal':
        return (
          <div style={{display: 'flex', flexDirection: 'column', gap: 28, width: '100%'}}>
            <KineticText
              text={scene.title}
              theme={theme}
              accent={accent}
              highlightWords={scene.triggerKeywords}
              fontSize={isPortrait ? 52 : 44}
              align="left"
            />
            <TerminalWindow
              lines={
                scene.terminalLines?.length
                  ? scene.terminalLines
                  : [
                      {type: 'comment', text: '# Run diagnostic command'},
                      {type: 'cmd', text: 'sfc /scannow'},
                      {type: 'output', text: 'Beginning system scan...'},
                      {type: 'success', text: 'Windows Resource Protection found no issues.'},
                    ]
              }
              title={scene.subtitle || 'PowerShell — Administrator'}
              theme={theme}
              accent={accent}
              fontSize={isPortrait ? 26 : 23}
            />
          </div>
        );

      case 'code':
        return (
          <div style={{display: 'flex', flexDirection: 'column', gap: 26, width: '100%'}}>
            <KineticText
              text={scene.title}
              theme={theme}
              accent={accent}
              highlightWords={scene.triggerKeywords}
              fontSize={isPortrait ? 50 : 42}
              align="left"
            />
            <CodeBlock
              code={scene.codeSnippet || '# PowerShell Automation\nGet-Process | Sort-Object CPU -Desc | Select-Object -First 5'}
              language={scene.codeLanguage || 'powershell'}
              theme={theme}
              accent={accent}
              fontSize={isPortrait ? 24 : 22}
            />
          </div>
        );

      case 'shortcut':
        return (
          <div style={{display: 'flex', flexDirection: 'column', gap: 28, width: '100%'}}>
            <KineticText
              text={scene.title}
              theme={theme}
              accent={accent}
              highlightWords={scene.triggerKeywords}
              fontSize={isPortrait ? 52 : 44}
            />
            <KeyboardShortcut
              shortcuts={
                scene.shortcuts?.length
                  ? scene.shortcuts
                  : [{keys: ['Win', 'Shift', 'S'], label: 'Instant Snipping Tool'}]
              }
              theme={theme}
              accent={accent}
              compact={!isPortrait}
            />
          </div>
        );

      case 'network':
      case 'architecture':
        return (
          <div style={{display: 'flex', flexDirection: 'column', gap: 24, width: '100%'}}>
            <KineticText
              text={scene.title}
              theme={theme}
              accent={accent}
              highlightWords={scene.triggerKeywords}
              fontSize={isPortrait ? 50 : 42}
            />
            <NetworkDiagram
              nodes={
                scene.diagramNodes?.length
                  ? scene.diagramNodes
                  : [
                      {id: 'client', label: 'Client PC', sublabel: '192.168.1.10', icon: '💻', x: 20, y: 50},
                      {id: 'dns', label: 'DNS Server', sublabel: 'Port 53', icon: '🧭', x: 50, y: 24},
                      {id: 'server', label: 'Web Server', sublabel: 'HTTPS 443', icon: '🖥️', x: 80, y: 50},
                    ]
              }
              edges={
                scene.diagramEdges?.length
                  ? scene.diagramEdges
                  : [
                      {from: 'client', to: 'dns', label: 'Query'},
                      {from: 'dns', to: 'server', label: 'IP Addr'},
                    ]
              }
              theme={theme}
              accent={accent}
              height={isPortrait ? 520 : 390}
            />
          </div>
        );

      case 'stats':
        return (
          <div style={{display: 'flex', flexDirection: 'column', gap: 26, width: '100%'}}>
            <KineticText
              text={scene.title}
              theme={theme}
              accent={accent}
              highlightWords={scene.triggerKeywords}
              fontSize={isPortrait ? 52 : 44}
            />
            <StatsChart
              stats={
                scene.stats?.length
                  ? scene.stats
                  : [
                      {label: 'Boot Speed Gain', value: '+64%', percent: 64},
                      {label: 'RAM Freed', value: '3.2 GB', percent: 78},
                    ]
              }
              theme={theme}
              accent={accent}
            />
          </div>
        );

      case 'checklist':
      case 'timeline':
        return (
          <div style={{display: 'flex', flexDirection: 'column', gap: 26, width: '100%'}}>
            <KineticText
              text={scene.title}
              theme={theme}
              accent={accent}
              highlightWords={scene.triggerKeywords}
              fontSize={isPortrait ? 52 : 44}
              align="left"
            />
            <ChecklistCards
              items={scene.bullets?.length ? scene.bullets : [scene.subtitle || scene.narration.slice(0, 80)]}
              theme={theme}
              accent={accent}
            />
          </div>
        );

      case 'comparison':
        return (
          <div style={{display: 'flex', flexDirection: 'column', gap: 26, width: '100%'}}>
            <KineticText
              text={scene.title}
              theme={theme}
              accent={accent}
              highlightWords={scene.triggerKeywords}
              fontSize={isPortrait ? 50 : 42}
            />
            <ComparisonView
              beforeLabel={scene.beforeLabel}
              afterLabel={scene.afterLabel}
              beforeItems={scene.beforeItems}
              afterItems={scene.afterItems}
              theme={theme}
            />
          </div>
        );

      case 'scene3d':
        return (
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, width: '100%'}}>
            <Scene3D
              objectType={scene.object3d || 'server-rack'}
              text3d={scene.text3d}
              theme={theme}
              accent={accent}
              size={isPortrait ? 440 : 340}
            />
            <KineticText
              text={scene.title}
              theme={theme}
              accent={accent}
              highlightWords={scene.triggerKeywords}
              fontSize={isPortrait ? 52 : 42}
            />
            {scene.subtitle && (
              <div style={{fontSize: 26, color: theme.muted, textAlign: 'center', maxWidth: '88%'}}>
                {scene.subtitle}
              </div>
            )}
          </div>
        );

      case 'broll':
        return (
          <div style={{display: 'flex', flexDirection: 'column', gap: 24, width: '100%', alignItems: 'center'}}>
            <KineticText
              text={scene.title}
              theme={theme}
              accent={accent}
              highlightWords={scene.triggerKeywords}
              fontSize={isPortrait ? 52 : 44}
            />
            {scene.mediaUrl && (
              <div
                style={{
                  width: '100%',
                  height: isPortrait ? 540 : 380,
                  borderRadius: 24,
                  overflow: 'hidden',
                  border: `2px solid ${accent}55`,
                  boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
                }}
              >
                {scene.mediaType === 'video' ? (
                  <OffthreadVideo src={scene.mediaUrl} style={{width: '100%', height: '100%', objectFit: 'cover'}} muted />
                ) : (
                  <Img src={scene.mediaUrl} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
                )}
              </div>
            )}
            {scene.subtitle && (
              <div style={{fontSize: 26, color: theme.muted, textAlign: 'center'}}>{scene.subtitle}</div>
            )}
          </div>
        );

      case 'cta':
        return <BrandCTA brand={brand} theme={theme} ctaText={scene.subtitle || brand.ctaText} />;

      default:
        // kinetic card
        return (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 28,
              width: '100%',
              padding: isPortrait ? '44px 36px' : '38px 48px',
              borderRadius: 28,
              background: theme.cardBg,
              border: `1.5px solid ${accent}44`,
              boxShadow: `0 28px 70px rgba(0,0,0,0.38), 0 0 40px ${accent}1a`,
            }}
          >
            {scene.icon && <div style={{fontSize: isPortrait ? 78 : 64}}>{scene.icon}</div>}
            <KineticText
              text={scene.title}
              theme={theme}
              accent={accent}
              highlightWords={scene.triggerKeywords}
              fontSize={isPortrait ? 58 : 48}
            />
            {scene.subtitle && (
              <div
                style={{
                  fontSize: isPortrait ? 30 : 25,
                  color: theme.muted,
                  textAlign: 'center',
                  lineHeight: 1.4,
                  fontWeight: 500,
                }}
              >
                {scene.subtitle}
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <AbsoluteFill style={{opacity, transform: `${transTransform} ${camTransform}`}}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          padding: `${padTop}px ${padX}px ${padBottom}px ${padX}px`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 24,
        }}
      >
        {/* Top scene badge */}
        {scene.badge && (
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 22px',
              borderRadius: 999,
              background: `${accent}1e`,
              border: `1.5px solid ${accent}66`,
              color: accent,
              fontSize: isPortrait ? 21 : 18,
              fontWeight: 800,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              fontFamily: '"JetBrains Mono", monospace',
              transform: `scale(${0.86 + badgePop * 0.14})`,
            }}
          >
            <span
              style={{
                width: 9,
                height: 9,
                borderRadius: '50%',
                background: accent,
                boxShadow: `0 0 10px ${accent}`,
              }}
            />
            {scene.badge}
          </div>
        )}

        {renderVisualBody()}

        {/* Synced Keyword Callout Pill triggered when term is spoken */}
        {spokenKeyword && (
          <div
            style={{
              position: 'absolute',
              top: isPortrait ? 128 : 80,
              right: isPortrait ? 44 : 42,
              padding: '8px 18px',
              borderRadius: 12,
              background: accent,
              color: '#03121e',
              fontSize: 18,
              fontWeight: 900,
              fontFamily: '"JetBrains Mono", monospace',
              boxShadow: `0 0 24px ${accent}88`,
            }}
          >
            ⚡ {spokenKeyword.toUpperCase()}
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

export const StudioVideo: React.FC<StudioVideoProps> = (props) => {
  const frame = useCurrentFrame();
  const {fps, durationInFrames, width, height} = useVideoConfig();
  const theme = getTheme(props.theme || 'dark', props.brand?.primaryColor);
  const progress = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const activeScene =
    props.scenes.find((s) => {
      const t = frame / fps;
      return t >= s.startTime && t < s.startTime + s.duration;
    }) || props.scenes[0];

  return (
    <AbsoluteFill style={{fontFamily: 'Inter, "Noto Sans Devanagari", system-ui, sans-serif'}}>
      {/* Dynamic Animated Background */}
      <ParticleBg theme={theme} accent={activeScene?.accentColor || props.brand?.primaryColor} />

      {/* Audio Tracks */}
      {props.voiceoverUrl && <Audio src={props.voiceoverUrl} volume={props.voiceoverVolume ?? 1} />}
      {props.musicUrl && <Audio src={props.musicUrl} volume={props.musicVolume ?? 0.14} loop />}

      {/* Scene Sequences */}
      {props.scenes.map((scene) => {
        const from = Math.max(0, Math.round(scene.startTime * fps));
        const dur = Math.max(1, Math.round(scene.duration * fps));
        return (
          <Sequence key={scene.id} from={from} durationInFrames={dur} name={scene.title}>
            <SceneRenderer
              scene={scene}
              theme={theme}
              brand={props.brand}
              words={props.words || []}
              width={width}
              height={height}
              durationInFrames={dur}
            />
          </Sequence>
        );
      })}

      {/* Timeline Text Overlays */}
      {(props.overlays || []).map((ov) => {
        if (ov.track !== 'text' || !ov.text) return null;
        const from = Math.max(0, Math.round(ov.startTime * fps));
        const dur = Math.max(1, Math.round(ov.duration * fps));
        return (
          <Sequence key={ov.id} from={from} durationInFrames={dur}>
            <div
              style={{
                position: 'absolute',
                left: `${ov.x ?? 50}%`,
                top: `${ov.y ?? 18}%`,
                transform: 'translate(-50%, -50%)',
                padding: '10px 22px',
                borderRadius: 12,
                background: 'rgba(9,13,24,0.84)',
                border: `1.5px solid ${ov.color || theme.primary}`,
                color: '#ffffff',
                fontWeight: 800,
                fontSize: 28,
                zIndex: 36,
              }}
            >
              {ov.text}
            </div>
          </Sequence>
        );
      })}

      {/* Top Reading Progress Bar */}
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 7, background: 'rgba(255,255,255,0.08)', zIndex: 50}}>
        <div
          style={{
            width: `${progress}%`,
            height: '100%',
            background: `linear-gradient(90deg, ${props.brand.primaryColor}, ${props.brand.secondaryColor}, ${props.brand.accentColor})`,
            boxShadow: `0 0 14px ${props.brand.primaryColor}`,
          }}
        />
      </div>

      {/* RJ TechCare Branding Watermark */}
      <BrandWatermark brand={props.brand} theme={theme} width={width} height={height} />

      {/* Optional Avatar PiP */}
      <AvatarPiP avatar={props.avatar} width={width} height={height} />

      {/* Synchronized Word-Level Subtitles */}
      <SubtitleOverlay words={props.words || []} config={props.subtitles} width={width} height={height} />

      {/* Optional Safe-Zone Preview Guide (never exported unless enabled) */}
      {props.showSafeZones && (
        <div
          style={{
            position: 'absolute',
            inset: '6% 8% 18% 8%',
            border: '2px dashed rgba(245, 158, 11, 0.7)',
            borderRadius: 16,
            zIndex: 60,
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              position: 'absolute',
              top: 8,
              left: 12,
              fontSize: 16,
              color: '#fbbf24',
              background: 'rgba(0,0,0,0.65)',
              padding: '2px 8px',
              borderRadius: 6,
              fontFamily: '"JetBrains Mono", monospace',
            }}
          >
            SAFE ZONE
          </span>
        </div>
      )}
    </AbsoluteFill>
  );
};
