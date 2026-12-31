import React, {useEffect, useState} from 'react';
import {AnimatePresence, motion} from 'framer-motion';
import {
  Film,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Mic,
  Monitor,
  Share2,
  Sparkles,
  UserCircle2,
} from 'lucide-react';
import {api} from './api/client';
import {TopBar} from './components/TopBar';
import {VideoPreview} from './components/VideoPreview';
import {Timeline} from './components/Timeline';
import {Inspector} from './components/Inspector';
import {ScenesPanel} from './components/panels/ScenesPanel';
import {TemplatesPanel} from './components/panels/TemplatesPanel';
import {ScriptStudio} from './components/panels/ScriptStudio';
import {VoiceoverPanel} from './components/panels/VoiceoverPanel';
import {MediaLibrary} from './components/panels/MediaLibrary';
import {ScreenRecorder} from './components/panels/ScreenRecorder';
import {AvatarPanel} from './components/panels/AvatarPanel';
import {BatchHub} from './components/panels/BatchHub';
import {SocialHub} from './components/panels/SocialHub';
import {RenderQueueModal} from './components/modals/RenderQueueModal';
import {BrandSettingsModal} from './components/modals/BrandSettingsModal';
import {ProjectsModal} from './components/modals/ProjectsModal';
import {QuickWizard} from './components/modals/QuickWizard';
import {SettingsModal} from './components/modals/SettingsModal';
import {useStudioStore, type ActivePanel} from './store/useStudioStore';

const NAV_ITEMS: {id: ActivePanel; label: string; icon: React.ReactNode}[] = [
  {id: 'scenes', label: 'Scenes', icon: <Film className="w-4 h-4" />},
  {id: 'templates', label: 'Templates', icon: <LayoutGrid className="w-4 h-4" />},
  {id: 'script', label: 'AI Script', icon: <Sparkles className="w-4 h-4" />},
  {id: 'voice', label: 'Voice', icon: <Mic className="w-4 h-4" />},
  {id: 'media', label: 'B-Roll', icon: <ImageIcon className="w-4 h-4" />},
  {id: 'screen', label: 'Record', icon: <Monitor className="w-4 h-4" />},
  {id: 'avatar', label: 'Avatar', icon: <UserCircle2 className="w-4 h-4" />},
  {id: 'batch', label: 'Batch', icon: <Layers className="w-4 h-4" />},
  {id: 'social', label: 'Social', icon: <Share2 className="w-4 h-4" />},
];

export default function App() {
  const {activePanel, setActivePanel, loadProject, undo, redo, saveNow, toast} = useStudioStore();
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [renderOpen, setRenderOpen] = useState(false);
  const [brandOpen, setBrandOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);

  // Load first seeded sample project on startup
  useEffect(() => {
    void api
      .listProjects()
      .then(async (res) => {
        if (res.projects.length > 0) {
          const full = await api.getProject(res.projects[0].id);
          loadProject(full.data);
        }
      })
      .catch(() => {
        // Offline default props already loaded
      });
  }, [loadProject]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void saveNow();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo, redo, saveNow]);

  const renderLeftPanel = () => {
    switch (activePanel) {
      case 'scenes': return <ScenesPanel />;
      case 'templates': return <TemplatesPanel />;
      case 'script': return <ScriptStudio />;
      case 'voice': return <VoiceoverPanel />;
      case 'media': return <MediaLibrary />;
      case 'screen': return <ScreenRecorder />;
      case 'avatar': return <AvatarPanel />;
      case 'batch': return <BatchHub />;
      case 'social': return <SocialHub />;
      default: return <ScenesPanel />;
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col bg-studio-bg text-slate-100 overflow-hidden">
      <TopBar
        onOpenProjects={() => setProjectsOpen(true)}
        onOpenRender={() => setRenderOpen(true)}
        onOpenBrand={() => setBrandOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenWizard={() => setWizardOpen(true)}
      />

      {/* Main Editor Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Icon Navigation Rail */}
        <nav className="w-[62px] shrink-0 bg-studio-panel border-r border-studio-border flex flex-col items-center py-2 gap-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const active = activePanel === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePanel(item.id)}
                className={`w-12 py-1.5 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-all ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-white hover:bg-studio-elevated border border-transparent'
                }`}
              >
                {item.icon}
                <span className="text-[9px] font-semibold">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Left Drawer */}
        <aside className="w-72 shrink-0 bg-studio-panel/90 border-r border-studio-border overflow-y-auto p-3.5">
          <AnimatePresence mode="wait">
            <motion.div
              key={activePanel}
              initial={{opacity: 0, y: 6}}
              animate={{opacity: 1, y: 0}}
              exit={{opacity: 0, y: -4}}
              transition={{duration: 0.14}}
            >
              {renderLeftPanel()}
            </motion.div>
          </AnimatePresence>
        </aside>

        {/* Center Live Remotion Preview */}
        <VideoPreview />

        {/* Right Inspector */}
        <Inspector />
      </div>

      {/* Bottom Multi-Track Timeline */}
      <Timeline />

      {/* Modals */}
      <ProjectsModal open={projectsOpen} onClose={() => setProjectsOpen(false)} />
      <RenderQueueModal open={renderOpen} onClose={() => setRenderOpen(false)} />
      <BrandSettingsModal open={brandOpen} onClose={() => setBrandOpen(false)} />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <QuickWizard open={wizardOpen} onClose={() => setWizardOpen(false)} onOpenRender={() => setRenderOpen(true)} />

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{opacity: 0, y: 24}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: 12}}
            className={`fixed bottom-60 right-6 z-50 px-4 py-2.5 rounded-xl text-xs font-semibold shadow-2xl border ${
              toast.kind === 'err'
                ? 'bg-rose-950/95 border-rose-500 text-rose-100'
                : toast.kind === 'info'
                  ? 'bg-slate-900/95 border-cyan-500/60 text-cyan-100'
                  : 'bg-emerald-950/95 border-emerald-500 text-emerald-100'
            }`}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
