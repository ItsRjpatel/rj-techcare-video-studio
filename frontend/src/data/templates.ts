import type {SceneItem, StudioVideoProps} from '@remotion-studio/types';

export interface VideoTemplate {
  id: string;
  name: string;
  category:
    | 'Windows'
    | 'PowerShell & CMD'
    | 'Windows Server'
    | 'Azure & Cloud'
    | 'Networking'
    | 'Endpoint Management'
    | 'Computer Hardware'
    | 'Marketing & General';
  description: string;
  theme: StudioVideoProps['theme'];
  accent: string;
  defaultDuration: number;
  icon: string;
  scenes: SceneItem[];
}

const mkScene = (partial: Partial<SceneItem> & {id: string; title: string; visualType: SceneItem['visualType']; startTime: number; duration: number}): SceneItem => ({
  narration: partial.narration || partial.subtitle || partial.title,
  transition: partial.transition || 'slide-up',
  ...partial,
});

// 20 reusable RJ TechCare video templates covering all requested IT domains & marketing formats
export const VIDEO_TEMPLATES: VideoTemplate[] = [
  {
    id: 'technical-explainer',
    name: 'Technical Explainer',
    category: 'Marketing & General',
    description: 'High-retention hook, animated concept diagram, checklist, and branded CTA.',
    theme: 'dark', accent: '#00d4ff', defaultDuration: 30, icon: '🧠',
    scenes: [
      mkScene({id: 't1', badge: 'TECH EXPLAINED', title: 'How Modern Tech Works', subtitle: 'Broken down visually in 30s', visualType: 'title', startTime: 0, duration: 6, object3d: 'network-sphere'}),
      mkScene({id: 't2', badge: 'FLOW', title: 'Core Architecture', visualType: 'architecture', startTime: 6, duration: 10}),
      mkScene({id: 't3', badge: 'KEY TAKEAWAYS', title: '3 Things To Remember', visualType: 'checklist', startTime: 16, duration: 8, bullets: ['Start with the fundamentals', 'Verify with real diagnostics', 'Document repeatable steps']}),
      mkScene({id: 't4', badge: 'RJ TECHCARE', title: 'Follow RJ TechCare', visualType: 'cta', startTime: 24, duration: 6}),
    ],
  },
  {
    id: 'windows-tips',
    name: 'Windows Tips',
    category: 'Windows',
    description: 'Settings walkthroughs, Task Manager, Registry, Disk Management & troubleshooting.',
    theme: 'dark', accent: '#00d4ff', defaultDuration: 30, icon: '🪟',
    scenes: [
      mkScene({id: 'w1', badge: 'WINDOWS 11', title: 'Windows Speed Fix', subtitle: 'Boost performance cleanly', visualType: 'title', startTime: 0, duration: 6, object3d: 'chip'}),
      mkScene({id: 'w2', badge: 'SHORTCUT', title: 'Task Manager & Run', visualType: 'shortcut', startTime: 6, duration: 8, shortcuts: [{keys: ['Ctrl','Shift','Esc'], label: 'Task Manager'}, {keys: ['Win','R'], label: 'Run Dialog'}]}),
      mkScene({id: 'w3', badge: 'REPAIR', title: 'System File Checker', visualType: 'terminal', startTime: 14, duration: 10, terminalLines: [{type: 'cmd', text: 'sfc /scannow', appearAt: 0.4}, {type: 'cmd', text: 'DISM /Online /Cleanup-Image /RestoreHealth', appearAt: 2.8}, {type: 'success', text: 'Health check complete!', appearAt: 5.5}]}),
      mkScene({id: 'w4', badge: 'RJ TECHCARE', title: 'Save This Tip', visualType: 'cta', startTime: 24, duration: 6}),
    ],
  },
  {
    id: 'powershell-commands',
    name: 'PowerShell Commands',
    category: 'PowerShell & CMD',
    description: 'Animated terminal typing, syntax highlights, command output & error fixes.',
    theme: 'cyber', accent: '#a855f7', defaultDuration: 30, icon: '⌨️',
    scenes: [
      mkScene({id: 'p1', badge: 'POWERSHELL', title: 'Essential Admin Commands', visualType: 'title', startTime: 0, duration: 6, object3d: 'cube'}),
      mkScene({id: 'p2', badge: 'TERMINAL', title: 'Live Command Execution', visualType: 'terminal', startTime: 6, duration: 12, terminalLines: [{type: 'cmd', text: 'Get-Process | Sort CPU -Desc | Select -First 5', appearAt: 0.3}, {type: 'cmd', text: 'Clear-DnsClientCache', appearAt: 3.5}, {type: 'success', text: 'DNS Cache Cleared!', appearAt: 5.8}]}),
      mkScene({id: 'p3', badge: 'CODE', title: 'Reusable Script Block', visualType: 'code', startTime: 18, duration: 6, codeLanguage: 'powershell', codeSnippet: 'Get-Service | Where-Object {\n  $_.Status -eq "Stopped"\n}'}),
      mkScene({id: 'p4', badge: 'RJ TECHCARE', title: 'More Scripts Online', visualType: 'cta', startTime: 24, duration: 6}),
    ],
  },
  {
    id: 'keyboard-shortcuts',
    name: 'Keyboard Shortcuts',
    category: 'Windows',
    description: 'Press-animated 3D keycaps for productivity & troubleshooting reels.',
    theme: 'dark', accent: '#22d3ee', defaultDuration: 30, icon: '⚡',
    scenes: [
      mkScene({id: 'k1', badge: 'SHORTCUTS', title: '5 Power User Shortcuts', visualType: 'title', startTime: 0, duration: 6, object3d: 'torus'}),
      mkScene({id: 'k2', badge: 'COMBOS', title: 'Work 2x Faster', visualType: 'shortcut', startTime: 6, duration: 18, shortcuts: [{keys: ['Win','V'], label: 'Clipboard History'}, {keys: ['Win','Shift','S'], label: 'Screen Snip'}, {keys: ['Win','L'], label: 'Instant Lock'}, {keys: ['Win','D'], label: 'Show Desktop'}]}),
      mkScene({id: 'k3', badge: 'RJ TECHCARE', title: 'Save For Later', visualType: 'cta', startTime: 24, duration: 6}),
    ],
  },
  {
    id: 'azure-tutorials',
    name: 'Azure Tutorials',
    category: 'Azure & Cloud',
    description: 'Azure VMs, VNets, NSGs, Entra ID, Storage & Hybrid Cloud diagrams.',
    theme: 'cloud', accent: '#38bdf8', defaultDuration: 35, icon: '☁️',
    scenes: [
      mkScene({id: 'az1', badge: 'MICROSOFT AZURE', title: 'Azure Cloud Architecture', visualType: 'title', startTime: 0, duration: 6, object3d: 'network-sphere'}),
      mkScene({id: 'az2', badge: 'TOPOLOGY', title: 'Entra ID → VNet → VM', visualType: 'architecture', startTime: 6, duration: 13, diagramNodes: [{id: 'e', label: 'Entra ID', sublabel: 'MFA + RBAC', icon: '🔐', x: 18, y: 50}, {id: 'v', label: 'Azure VNet', sublabel: 'NSG Rules', icon: '☁️', x: 50, y: 24}, {id: 'm', label: 'Azure VM', sublabel: 'Private IP', icon: '⚡', x: 82, y: 50}], diagramEdges: [{from: 'e', to: 'v', label: 'Zero Trust'}, {from: 'v', to: 'm', label: 'Secured'}]}),
      mkScene({id: 'az3', badge: 'BEST PRACTICE', title: 'Cloud Security Checklist', visualType: 'checklist', startTime: 19, duration: 10, bullets: ['Enforce MFA via Entra ID', 'Restrict NSG ports (no open RDP)', 'Enable Azure Backup & Alerts']}),
      mkScene({id: 'az4', badge: 'RJ TECHCARE', title: 'Follow For Cloud Labs', visualType: 'cta', startTime: 29, duration: 6}),
    ],
  },
  {
    id: 'windows-server-tutorials',
    name: 'Windows Server Tutorials',
    category: 'Windows Server',
    description: 'Active Directory, DNS, DHCP, GPO, RAID, Hyper-V & Backup explainers.',
    theme: 'slate', accent: '#22c55e', defaultDuration: 35, icon: '🗄️',
    scenes: [
      mkScene({id: 'ws1', badge: 'WINDOWS SERVER', title: 'Active Directory & GPO', visualType: 'title', startTime: 0, duration: 6, object3d: 'server-rack'}),
      mkScene({id: 'ws2', badge: 'DOMAIN', title: 'Centralized Management', visualType: 'architecture', startTime: 6, duration: 13, diagramNodes: [{id: 'dc', label: 'Domain Controller', sublabel: 'AD DS + DNS', icon: '🏛️', x: 50, y: 20}, {id: 'g', label: 'Group Policy', sublabel: 'Rules', icon: '🛡️', x: 25, y: 68}, {id: 'c', label: 'Endpoints', sublabel: 'Domain PCs', icon: '💻', x: 75, y: 68}], diagramEdges: [{from: 'dc', to: 'g', label: 'Push'}, {from: 'g', to: 'c', label: 'Apply'}]}),
      mkScene({id: 'ws3', badge: 'IMPACT', title: 'Workgroup vs Domain', visualType: 'comparison', startTime: 19, duration: 10, beforeLabel: 'Workgroup', afterLabel: 'Domain', beforeItems: ['Manual local setup', 'No central policy'], afterItems: ['Single sign-on', 'Automated GPOs']}),
      mkScene({id: 'ws4', badge: 'RJ TECHCARE', title: 'Learn Enterprise IT', visualType: 'cta', startTime: 29, duration: 6}),
    ],
  },
  {
    id: 'networking-explainers',
    name: 'Networking Explainers',
    category: 'Networking',
    description: 'OSI model, TCP/IP, DNS, DHCP, Firewall, VPN & animated packet flows.',
    theme: 'cloud', accent: '#00d4ff', defaultDuration: 30, icon: '🌐',
    scenes: [
      mkScene({id: 'n1', badge: 'NETWORKING', title: 'Packet Flow Visualized', visualType: 'title', startTime: 0, duration: 6, object3d: 'network-sphere'}),
      mkScene({id: 'n2', badge: 'DNS / DHCP', title: 'Client → Router → Server', visualType: 'network', startTime: 6, duration: 18}),
      mkScene({id: 'n3', badge: 'RJ TECHCARE', title: 'Follow For Networking', visualType: 'cta', startTime: 24, duration: 6}),
    ],
  },
  {
    id: 'cybersecurity-awareness',
    name: 'Cybersecurity Awareness',
    category: 'Endpoint Management',
    description: 'Intune compliance, phishing defense, MFA, patching & remote hardening.',
    theme: 'cyber', accent: '#f43f5e', defaultDuration: 30, icon: '🛡️',
    scenes: [
      mkScene({id: 'cs1', badge: 'SECURITY ALERT', title: 'Stay Safe From Phishing', visualType: 'title', startTime: 0, duration: 6, object3d: 'cube'}),
      mkScene({id: 'cs2', badge: 'PROTECT', title: '4 Endpoint Defense Rules', visualType: 'checklist', startTime: 6, duration: 18, bullets: ['Turn on Phishing-Resistant MFA', 'Keep OS & browsers patched', 'Verify sender domain before clicking', 'Use Intune / EDR compliance checks']}),
      mkScene({id: 'cs3', badge: 'RJ TECHCARE', title: 'Share To Protect Your Team', visualType: 'cta', startTime: 24, duration: 6}),
    ],
  },
  {
    id: 'computer-repair-tips',
    name: 'Computer Repair Tips',
    category: 'Computer Hardware',
    description: 'CPU, RAM, SSD/HDD, motherboard, thermals & laptop diagnostics.',
    theme: 'dark', accent: '#f59e0b', defaultDuration: 30, icon: '🔧',
    scenes: [
      mkScene({id: 'hw1', badge: 'HARDWARE', title: 'Upgrade Priority Guide', visualType: 'title', startTime: 0, duration: 6, object3d: 'chip'}),
      mkScene({id: 'hw2', badge: 'BENCHMARK', title: 'Biggest Speed Gains', visualType: 'stats', startTime: 6, duration: 18, stats: [{label: 'NVMe SSD Upgrade', value: '5× Boot', percent: 94}, {label: 'Dual-Channel 16GB RAM', value: '+42%', percent: 76}, {label: 'Fan & Thermal Clean', value: '-12°C', percent: 65}]}),
      mkScene({id: 'hw3', badge: 'RJ TECHCARE', title: 'Need PC Help?', visualType: 'cta', startTime: 24, duration: 6}),
    ],
  },
  {
    id: 'software-installation',
    name: 'Software Installation',
    category: 'Endpoint Management',
    description: 'Winget, Intune packaging, SCCM/ConfigMgr & LANDesk silent deploys.',
    theme: 'slate', accent: '#10b981', defaultDuration: 30, icon: '📦',
    scenes: [
      mkScene({id: 'si1', badge: 'DEPLOYMENT', title: 'Silent Install via Winget', visualType: 'title', startTime: 0, duration: 6}),
      mkScene({id: 'si2', badge: 'CLI', title: 'Deploy Apps In Seconds', visualType: 'terminal', startTime: 6, duration: 18, terminalLines: [{type: 'cmd', text: 'winget install OpenJS.NodeJS.LTS --silent', appearAt: 0.4}, {type: 'output', text: 'Downloading verified installer...', appearAt: 2.5}, {type: 'success', text: 'Successfully installed!', appearAt: 4.8}]}),
      mkScene({id: 'si3', badge: 'RJ TECHCARE', title: 'Follow For Endpoint Tips', visualType: 'cta', startTime: 24, duration: 6}),
    ],
  },
  {
    id: 'before-and-after',
    name: 'Before and After',
    category: 'Marketing & General',
    description: 'High-contrast transformation card for repairs, cleanups & optimizations.',
    theme: 'dark', accent: '#10b981', defaultDuration: 25, icon: '🔀',
    scenes: [
      mkScene({id: 'ba1', badge: 'TRANSFORMATION', title: 'Before vs After Fix', visualType: 'title', startTime: 0, duration: 5}),
      mkScene({id: 'ba2', badge: 'RESULT', title: 'Clear Performance Jump', visualType: 'comparison', startTime: 5, duration: 14, beforeLabel: 'Before', afterLabel: 'After', beforeItems: ['110s boot time', '92% RAM usage', 'Random freezes'], afterItems: ['14s boot time', '38% RAM usage', 'Smooth multitasking']}),
      mkScene({id: 'ba3', badge: 'RJ TECHCARE', title: 'Optimize Your PC Today', visualType: 'cta', startTime: 19, duration: 6}),
    ],
  },
  {
    id: 'top-five-tools',
    name: 'Top Five Tools',
    category: 'Marketing & General',
    description: 'Numbered countdown cards for free utilities & IT toolkits.',
    theme: 'cyber', accent: '#38bdf8', defaultDuration: 30, icon: '🏆',
    scenes: [
      mkScene({id: 'tf1', badge: 'TOP 5 TOOLS', title: '5 Free IT Tools You Need', visualType: 'title', startTime: 0, duration: 6}),
      mkScene({id: 'tf2', badge: 'LIST', title: 'Save This Toolkit', visualType: 'checklist', startTime: 6, duration: 18, bullets: ['Sysinternals Process Explorer', 'Wireshark Packet Analyzer', 'PowerToys for Windows 11', '7-Zip Open Source Archiver', 'Rufus Bootable USB Tool']}),
      mkScene({id: 'tf3', badge: 'RJ TECHCARE', title: 'Follow For More Lists', visualType: 'cta', startTime: 24, duration: 6}),
    ],
  },
  {
    id: 'technical-facts',
    name: 'Technical Facts',
    category: 'Marketing & General',
    description: 'Punchy kinetic stat cards for educational shorts.',
    theme: 'dark', accent: '#a855f7', defaultDuration: 25, icon: '💡',
    scenes: [
      mkScene({id: 'fa1', badge: 'DID YOU KNOW?', title: 'Fast Tech Fact', subtitle: 'Most Windows lags are caused by startup bloat — not bad CPUs.', visualType: 'kinetic', icon: '💡', startTime: 0, duration: 19}),
      mkScene({id: 'fa2', badge: 'RJ TECHCARE', title: 'Follow For Daily Facts', visualType: 'cta', startTime: 19, duration: 6}),
    ],
  },
  {
    id: 'ai-tools',
    name: 'AI Tools Spotlight',
    category: 'Marketing & General',
    description: 'Showcase local-first open-source AI workflows like Whisper & Ollama.',
    theme: 'cyber', accent: '#22d3ee', defaultDuration: 30, icon: '🤖',
    scenes: [
      mkScene({id: 'ai1', badge: 'LOCAL AI', title: 'Free Local AI Tools', visualType: 'title', startTime: 0, duration: 6, object3d: 'torus'}),
      mkScene({id: 'ai2', badge: 'STACK', title: 'Run Offline — No Subscriptions', visualType: 'checklist', startTime: 6, duration: 18, bullets: ['Ollama — Local LLM Scripts', 'Faster-Whisper — Word Timestamps', 'Piper TTS — Local Voiceovers', 'Remotion + FFmpeg — Video Render']}),
      mkScene({id: 'ai3', badge: 'RJ TECHCARE', title: 'Build Local-First', visualType: 'cta', startTime: 24, duration: 6}),
    ],
  },
  {
    id: 'programming-tutorials',
    name: 'Programming Tutorials',
    category: 'PowerShell & CMD',
    description: 'Line-highlighted code walkthroughs for Python, JS, TypeScript & Bash.',
    theme: 'dark', accent: '#38bdf8', defaultDuration: 30, icon: '💻',
    scenes: [
      mkScene({id: 'pr1', badge: 'CODE GUIDE', title: 'Clean Automation Snippet', visualType: 'title', startTime: 0, duration: 6}),
      mkScene({id: 'pr2', badge: 'SOURCE', title: 'Step-by-Step Code', visualType: 'code', startTime: 6, duration: 18, codeLanguage: 'powershell', codeSnippet: 'param([string]$Target = "rjtechcare.tech")\nTest-NetConnection -ComputerName $Target -Port 443\nClear-DnsClientCache'}),
      mkScene({id: 'pr3', badge: 'RJ TECHCARE', title: 'More Code Guides', visualType: 'cta', startTime: 24, duration: 6}),
    ],
  },
  {
    id: 'animated-infographics',
    name: 'Animated Infographics',
    category: 'Marketing & General',
    description: 'Data bars, metrics, percentages and 3D hero labels.',
    theme: 'light', accent: '#0284c7', defaultDuration: 30, icon: '📊',
    scenes: [
      mkScene({id: 'in1', badge: 'INFOGRAPHIC', title: 'IT Efficiency Metrics', visualType: 'title', startTime: 0, duration: 6}),
      mkScene({id: 'in2', badge: 'DATA', title: 'Key Benchmarks', visualType: 'stats', startTime: 6, duration: 18, stats: [{label: 'Automated Patching', value: '96%', percent: 96}, {label: 'Ticket Reduction', value: '-58%', percent: 58}, {label: 'Uptime Target', value: '99.9%', percent: 99}]}),
      mkScene({id: 'in3', badge: 'RJ TECHCARE', title: 'Get Full Report', visualType: 'cta', startTime: 24, duration: 6}),
    ],
  },
  {
    id: 'business-advertisement',
    name: 'Business Advertisement',
    category: 'Marketing & General',
    description: 'High-impact RJ TechCare promo reel with brand kit colors & CTA.',
    theme: 'dark', accent: '#00d4ff', defaultDuration: 25, icon: '📢',
    scenes: [
      mkScene({id: 'ad1', badge: 'RJ TECHCARE', title: 'Reliable IT Support & Automation', subtitle: 'Windows • Azure • Networking • Endpoint Mgmt', visualType: 'title', startTime: 0, duration: 8, object3d: 'network-sphere'}),
      mkScene({id: 'ad2', badge: 'SERVICES', title: 'Built For Speed & Security', visualType: 'checklist', startTime: 8, duration: 11, bullets: ['PC Optimization & Repair', 'Microsoft 365 & Azure Setup', 'Active Directory & Intune Support']}),
      mkScene({id: 'ad3', badge: 'VISIT US', title: 'Let’s Fix It Right', visualType: 'cta', startTime: 19, duration: 6}),
    ],
  },
  {
    id: 'service-promotion',
    name: 'Service Promotion',
    category: 'Marketing & General',
    description: 'Focused single-service spotlight card with benefits and website CTA.',
    theme: 'cloud', accent: '#10b981', defaultDuration: 25, icon: '🚀',
    scenes: [
      mkScene({id: 'sp1', badge: 'FEATURED SERVICE', title: 'Endpoint & Cloud Management', subtitle: 'Keep every device compliant and fast', visualType: 'scene3d', object3d: 'server-rack', text3d: 'PRO IT', startTime: 0, duration: 10}),
      mkScene({id: 'sp2', badge: 'RESULTS', title: 'Measurable Peace of Mind', visualType: 'stats', startTime: 10, duration: 9, stats: [{label: 'Patch Compliance', value: '99%', percent: 99}, {label: 'Issue Response', value: 'Fast', percent: 90}]}),
      mkScene({id: 'sp3', badge: 'RJ TECHCARE', title: 'Explore rjtechcare.tech', visualType: 'cta', startTime: 19, duration: 6}),
    ],
  },
  {
    id: 'technology-news',
    name: 'Technology News',
    category: 'Marketing & General',
    description: 'Breaking update format with crisp kinetic headlines & summary bullets.',
    theme: 'slate', accent: '#f59e0b', defaultDuration: 30, icon: '📰',
    scenes: [
      mkScene({id: 'tn1', badge: 'TECH UPDATE', title: 'What Changed This Week', subtitle: 'Key IT news in 30 seconds', visualType: 'title', startTime: 0, duration: 6}),
      mkScene({id: 'tn2', badge: 'HIGHLIGHTS', title: '3 Things Admins Should Know', visualType: 'checklist', startTime: 6, duration: 18, bullets: ['Security patch baseline updated', 'New PowerShell tooling improvements', 'Cloud identity hardening defaults']}),
      mkScene({id: 'tn3', badge: 'RJ TECHCARE', title: 'Follow For Weekly News', visualType: 'cta', startTime: 24, duration: 6}),
    ],
  },
  {
    id: 'screen-recording-tutorial',
    name: 'Screen Recording Tutorial',
    category: 'Windows',
    description: 'Combine real captured Windows demos with animated titles & captions.',
    theme: 'dark', accent: '#00d4ff', defaultDuration: 30, icon: '🎥',
    scenes: [
      mkScene({id: 'sr1', badge: 'DEMO', title: 'Live Windows Walkthrough', subtitle: 'Drop your screen recording into Scene 2', visualType: 'title', startTime: 0, duration: 6}),
      mkScene({id: 'sr2', badge: 'RECORDING', title: 'Step-by-Step Demo', subtitle: 'Attach a recorded video or B-roll clip', visualType: 'broll', startTime: 6, duration: 18}),
      mkScene({id: 'sr3', badge: 'RJ TECHCARE', title: 'Try It & Share', visualType: 'cta', startTime: 24, duration: 6}),
    ],
  },
];

export const TEMPLATE_CATEGORIES = [
  'All',
  'Windows',
  'PowerShell & CMD',
  'Windows Server',
  'Azure & Cloud',
  'Networking',
  'Endpoint Management',
  'Computer Hardware',
  'Marketing & General',
] as const;

export const DURATION_PRESETS = [
  {label: '15s', seconds: 15},
  {label: '30s', seconds: 30},
  {label: '45s', seconds: 45},
  {label: '60s', seconds: 60},
  {label: '90s', seconds: 90},
  {label: '3m', seconds: 180},
  {label: '5m', seconds: 300},
  {label: '10m', seconds: 600},
];
