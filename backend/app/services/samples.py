from __future__ import annotations

import json
from typing import Any

from ..config import DEFAULT_BRAND
from ..db import get_conn, utc_now


def _base_subtitles(keywords: list[str]) -> dict[str, Any]:
    return {
        "enabled": True,
        "preset": "karaoke",
        "fontSize": 44,
        "position": "bottom",
        "safeZoneBottom": 220,
        "highlightColor": "#00d4ff",
        "textColor": "#ffffff",
        "maxWordsPerLine": 4,
        "keywords": keywords,
    }


def _estimate_words(scenes: list[dict[str, Any]], keywords: list[str]) -> list[dict[str, Any]]:
    words: list[dict[str, Any]] = []
    kw_set = {k.lower() for k in keywords}
    for s in scenes:
        toks = str(s.get("narration", "")).split()
        if not toks:
            continue
        start = float(s["startTime"]) + 0.15
        dur = max(0.5, float(s["duration"]) - 0.35)
        step = dur / len(toks)
        for i, tok in enumerate(toks):
            clean = "".join(ch for ch in tok.lower() if ch.isalnum())
            words.append({
                "word": tok,
                "start": round(start + i * step, 3),
                "end": round(start + (i + 1) * step - 0.03, 3),
                "confidence": 0.9,
                "highlight": clean in kw_set,
            })
    return words


def build_sample_projects() -> list[dict[str, Any]]:
    samples = [
        {
            "id": "sample-slow-windows-pc",
            "title": "Make Your Slow Windows PC Faster",
            "topic": "Windows Performance Optimization",
            "templateId": "windows-tips",
            "theme": "dark",
            "language": "en",
            "durationInSeconds": 30,
            "keywords": ["Windows", "Task", "Manager", "startup", "sfc", "PowerShell", "faster"],
            "scenes": [
                {
                    "id": "s1", "badge": "WINDOWS 11 TIP", "title": "Make Your Slow Windows PC Faster",
                    "subtitle": "3 instant fixes — zero paid software!",
                    "narration": "Is your Windows PC feeling slow? Here are three quick fixes you can run right now.",
                    "visualType": "title", "startTime": 0, "duration": 6, "transition": "fade",
                    "object3d": "chip", "triggerKeywords": ["Windows", "slow"], "cameraMotion": "zoom-in",
                },
                {
                    "id": "s2", "badge": "STEP 01", "title": "Disable Heavy Startup Apps",
                    "narration": "First, press Control Shift Escape to open Task Manager and disable heavy startup apps.",
                    "visualType": "shortcut", "startTime": 6, "duration": 7.5, "transition": "slide-up",
                    "shortcuts": [
                        {"keys": ["Ctrl", "Shift", "Esc"], "label": "Open Task Manager"},
                        {"keys": ["Win", "R"], "label": "Clean temp files"},
                    ],
                    "triggerKeywords": ["Task", "Manager", "startup"],
                },
                {
                    "id": "s3", "badge": "STEP 02", "title": "Repair Windows System Files",
                    "subtitle": "PowerShell — Administrator",
                    "narration": "Next, run sfc scannow inside PowerShell to repair corrupted system files automatically.",
                    "visualType": "terminal", "startTime": 13.5, "duration": 9.5, "transition": "slide-left",
                    "terminalLines": [
                        {"type": "comment", "text": "# Check & repair protected OS files", "appearAt": 0.2},
                        {"type": "cmd", "text": "sfc /scannow", "appearAt": 0.7},
                        {"type": "output", "text": "Verification 100% complete.", "appearAt": 3.4},
                        {"type": "success", "text": "System files repaired successfully!", "appearAt": 4.9},
                    ],
                    "triggerKeywords": ["sfc", "PowerShell"],
                },
                {
                    "id": "s4", "badge": "RJ TECHCARE", "title": "Follow for Daily IT Tips",
                    "subtitle": "Save this reel & visit rjtechcare.tech",
                    "narration": "Follow RJ TechCare for practical Windows tips and visit rjtechcare.tech today.",
                    "visualType": "cta", "startTime": 23, "duration": 7, "transition": "zoom",
                    "triggerKeywords": ["TechCare"],
                },
            ],
        },
        {
            "id": "sample-powershell-commands",
            "title": "Five Useful PowerShell Commands",
            "topic": "PowerShell Commands for IT Admins",
            "templateId": "powershell-commands",
            "theme": "cyber",
            "language": "en",
            "durationInSeconds": 35,
            "keywords": ["PowerShell", "Get-Process", "DNS", "Test-NetConnection", "Windows"],
            "scenes": [
                {
                    "id": "p1", "badge": "POWERSHELL PRO", "title": "5 Useful PowerShell Commands",
                    "subtitle": "Save hours of IT troubleshooting",
                    "narration": "Stop clicking through endless menus. Here are five PowerShell commands every IT pro uses.",
                    "visualType": "title", "startTime": 0, "duration": 6, "transition": "fade",
                    "object3d": "cube", "triggerKeywords": ["PowerShell"],
                },
                {
                    "id": "p2", "badge": "DIAGNOSTICS", "title": "Top CPU & Memory Apps",
                    "narration": "Use Get-Process sorted by CPU to catch runaway apps, and Clear-DnsClientCache to fix broken domains.",
                    "visualType": "terminal", "startTime": 6, "duration": 11, "transition": "slide-up",
                    "terminalLines": [
                        {"type": "cmd", "text": "Get-Process | Sort CPU -Desc | Select -First 5", "appearAt": 0.3},
                        {"type": "cmd", "text": "Clear-DnsClientCache", "appearAt": 3.0},
                        {"type": "cmd", "text": "Test-NetConnection google.com -Port 443", "appearAt": 5.0},
                        {"type": "success", "text": "TcpTestSucceeded : True", "appearAt": 7.2},
                    ],
                    "triggerKeywords": ["Get-Process", "DNS"],
                },
                {
                    "id": "p3", "badge": "CHEAT SHEET", "title": "All 5 Commands at a Glance",
                    "narration": "Also keep Get-Service and systeminfo ready to audit services and Windows specs instantly.",
                    "visualType": "checklist", "startTime": 17, "duration": 11, "transition": "slide-left",
                    "bullets": [
                        "Get-Process — Spot CPU hogs",
                        "Clear-DnsClientCache — Flush stale DNS",
                        "Test-NetConnection — Verify open ports",
                        "Get-Service — Check service health",
                        "systeminfo — Instant OS & RAM summary",
                    ],
                    "triggerKeywords": ["Windows"],
                },
                {
                    "id": "p4", "badge": "RJ TECHCARE", "title": "Save This PowerShell Guide",
                    "subtitle": "More scripts at rjtechcare.tech",
                    "narration": "Save this post and follow RJ TechCare for more automation scripts.",
                    "visualType": "cta", "startTime": 28, "duration": 7, "transition": "zoom",
                },
            ],
        },
        {
            "id": "sample-how-dns-works",
            "title": "How DNS Works",
            "topic": "DNS Resolution Explained",
            "templateId": "networking-explainers",
            "theme": "cloud",
            "language": "en",
            "durationInSeconds": 32,
            "keywords": ["DNS", "IP", "Browser", "Resolver", "Root", "Server"],
            "scenes": [
                {
                    "id": "d1", "badge": "NETWORKING 101", "title": "How DNS Works in 30 Seconds",
                    "subtitle": "The phonebook of the entire internet",
                    "narration": "Every time you type a website name, DNS translates it into an IP address behind the scenes.",
                    "visualType": "title", "startTime": 0, "duration": 6, "transition": "fade",
                    "object3d": "network-sphere", "triggerKeywords": ["DNS", "IP"],
                },
                {
                    "id": "d2", "badge": "RESOLUTION FLOW", "title": "Browser to IP Address",
                    "narration": "Your browser asks the DNS resolver, which checks Root, TLD, and Authoritative servers to return the exact IP.",
                    "visualType": "network", "startTime": 6, "duration": 12, "transition": "slide-up",
                    "diagramNodes": [
                        {"id": "browser", "label": "Your Browser", "sublabel": "rjtechcare.tech", "icon": "🌐", "x": 18, "y": 50},
                        {"id": "resolver", "label": "DNS Resolver", "sublabel": "ISP / 8.8.8.8", "icon": "🧭", "x": 50, "y": 22},
                        {"id": "auth", "label": "Authoritative DNS", "sublabel": "Returns A Record", "icon": "🗂️", "x": 82, "y": 50},
                        {"id": "web", "label": "Web Server", "sublabel": "HTTPS Port 443", "icon": "⚡", "x": 50, "y": 78},
                    ],
                    "diagramEdges": [
                        {"from": "browser", "to": "resolver", "label": "1. Query"},
                        {"from": "resolver", "to": "auth", "label": "2. Lookup"},
                        {"from": "auth", "to": "browser", "label": "3. IP Addr"},
                        {"from": "browser", "to": "web", "label": "4. Connect"},
                    ],
                    "triggerKeywords": ["Resolver", "Server"],
                },
                {
                    "id": "d3", "badge": "TRY IT NOW", "title": "Check Any Domain's IP",
                    "narration": "Test it yourself with nslookup in Command Prompt or PowerShell.",
                    "visualType": "terminal", "startTime": 18, "duration": 8, "transition": "slide-left",
                    "terminalLines": [
                        {"type": "cmd", "text": "nslookup rjtechcare.tech", "appearAt": 0.4},
                        {"type": "output", "text": "Server:  dns.google (8.8.8.8)", "appearAt": 1.8},
                        {"type": "success", "text": "Resolved in 12 ms!", "appearAt": 3.2},
                    ],
                },
                {
                    "id": "d4", "badge": "RJ TECHCARE", "title": "Follow for Networking Visuals",
                    "subtitle": "Learn IT visually at rjtechcare.tech",
                    "narration": "Follow RJ TechCare for visual networking explainers.",
                    "visualType": "cta", "startTime": 26, "duration": 6, "transition": "zoom",
                },
            ],
        },
        {
            "id": "sample-active-directory",
            "title": "Active Directory Explained",
            "topic": "Windows Server Active Directory",
            "templateId": "windows-server-tutorials",
            "theme": "slate",
            "language": "en",
            "durationInSeconds": 34,
            "keywords": ["Active", "Directory", "Domain", "Controller", "GPO", "Kerberos"],
            "scenes": [
                {
                    "id": "a1", "badge": "WINDOWS SERVER", "title": "Active Directory Explained",
                    "subtitle": "How companies manage 10,000+ PCs",
                    "narration": "How does one IT admin manage thousands of office PCs? With Active Directory.",
                    "visualType": "title", "startTime": 0, "duration": 6, "transition": "fade",
                    "object3d": "server-rack", "triggerKeywords": ["Active", "Directory"],
                },
                {
                    "id": "a2", "badge": "ARCHITECTURE", "title": "Domain Controller & GPO Flow",
                    "narration": "A Domain Controller stores user identities, verifies logins via Kerberos, and pushes Group Policy rules to every machine.",
                    "visualType": "architecture", "startTime": 6, "duration": 12, "transition": "slide-up",
                    "diagramNodes": [
                        {"id": "dc", "label": "Domain Controller", "sublabel": "AD DS + DNS", "icon": "🏛️", "x": 50, "y": 20},
                        {"id": "ou", "label": "OUs & Users", "sublabel": "Sales / IT / HR", "icon": "👥", "x": 20, "y": 65},
                        {"id": "gpo", "label": "Group Policy", "sublabel": "Security Rules", "icon": "🛡️", "x": 50, "y": 65},
                        {"id": "ws", "label": "Client PCs", "sublabel": "Windows 11", "icon": "💻", "x": 80, "y": 65},
                    ],
                    "diagramEdges": [
                        {"from": "dc", "to": "ou", "label": "Identity"},
                        {"from": "dc", "to": "gpo", "label": "Policies"},
                        {"from": "gpo", "to": "ws", "label": "Apply"},
                    ],
                    "triggerKeywords": ["Domain", "Controller", "Kerberos"],
                },
                {
                    "id": "a3", "badge": "ENTERPRISE IMPACT", "title": "Why Every Business Needs AD",
                    "narration": "Centralized passwords, instant permissions, automated wallpaper or security lockdowns, and zero manual visits.",
                    "visualType": "comparison", "startTime": 18, "duration": 10, "transition": "slide-left",
                    "beforeLabel": "Workgroup Chaos",
                    "afterLabel": "Active Directory",
                    "beforeItems": ["Local accounts per PC", "Manual policy setup", "No central lockouts"],
                    "afterItems": ["One login everywhere", "Central Group Policy", "Instant access control"],
                },
                {
                    "id": "a4", "badge": "RJ TECHCARE", "title": "Master Windows Server",
                    "subtitle": "Guides & labs at rjtechcare.tech",
                    "narration": "Follow RJ TechCare for Windows Server, Intune, and Azure tutorials.",
                    "visualType": "cta", "startTime": 28, "duration": 6, "transition": "zoom",
                },
            ],
        },
        {
            "id": "sample-windows-shortcuts",
            "title": "Five Windows Keyboard Shortcuts",
            "topic": "Windows Productivity Shortcuts",
            "templateId": "keyboard-shortcuts",
            "theme": "dark",
            "language": "hinglish",
            "durationInSeconds": 30,
            "keywords": ["Windows", "Shortcuts", "Clipboard", "Snip", "Lock", "Task"],
            "scenes": [
                {
                    "id": "k1", "badge": "PRODUCTIVITY", "title": "5 Windows Keyboard Shortcuts",
                    "subtitle": "Ye shortcuts aapka daily time bachayenge!",
                    "narration": "Agar aap roz Windows use karte hain, toh ye paanch keyboard shortcuts zaroor yaad rakho.",
                    "visualType": "title", "startTime": 0, "duration": 5.5, "transition": "fade",
                    "object3d": "torus", "triggerKeywords": ["Windows", "shortcuts"],
                },
                {
                    "id": "k2", "badge": "SET 1", "title": "Speed & Capture Combos",
                    "narration": "Windows V se clipboard history khulti hai, aur Windows Shift S se instant screenshot snip milta hai.",
                    "visualType": "shortcut", "startTime": 5.5, "duration": 9, "transition": "slide-up",
                    "shortcuts": [
                        {"keys": ["Win", "V"], "label": "Clipboard History"},
                        {"keys": ["Win", "Shift", "S"], "label": "Instant Screen Snip"},
                        {"keys": ["Win", "D"], "label": "Show Desktop Fast"},
                    ],
                    "triggerKeywords": ["Clipboard", "Snip"],
                },
                {
                    "id": "k3", "badge": "SET 2", "title": "Security & Rescue Combos",
                    "narration": "PC hang ho toh Control Shift Escape dabao, aur desk se uthne se pehle Windows L se lock karo.",
                    "visualType": "shortcut", "startTime": 14.5, "duration": 9.5, "transition": "slide-left",
                    "shortcuts": [
                        {"keys": ["Ctrl", "Shift", "Esc"], "label": "Open Task Manager"},
                        {"keys": ["Win", "L"], "label": "Lock PC Instantly"},
                    ],
                    "triggerKeywords": ["Task", "Lock"],
                },
                {
                    "id": "k4", "badge": "RJ TECHCARE", "title": "Save & Share Karo!",
                    "subtitle": "Daily tech reels • rjtechcare.tech",
                    "narration": "Is reel ko save karo aur RJ TechCare ko follow karo daily tech tips ke liye.",
                    "visualType": "cta", "startTime": 24, "duration": 6, "transition": "zoom",
                },
            ],
        },
    ]

    output = []
    for s in samples:
        kws = s["keywords"]
        data = {
            "projectId": s["id"],
            "title": s["title"],
            "topic": s["topic"],
            "templateId": s["templateId"],
            "theme": s["theme"],
            "language": s["language"],
            "fps": 30,
            "width": 1080,
            "height": 1920,
            "durationInSeconds": s["durationInSeconds"],
            "scenes": s["scenes"],
            "words": _estimate_words(s["scenes"], kws),
            "overlays": [],
            "brand": DEFAULT_BRAND,
            "subtitles": _base_subtitles(kws),
            "avatar": {"enabled": False, "mediaType": "image", "position": "bottom-right", "size": 190, "shape": "circle"},
        }
        output.append(data)
    return output


def seed_sample_projects() -> int:
    count = 0
    now = utc_now()
    with get_conn() as conn:
        for p in build_sample_projects():
            exists = conn.execute("SELECT id FROM projects WHERE id = ?", (p["projectId"],)).fetchone()
            if not exists:
                conn.execute(
                    """
                    INSERT INTO projects (
                        id, title, topic, template_id, language, duration_seconds,
                        data_json, is_sample, created_at, updated_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
                    """,
                    (
                        p["projectId"], p["title"], p["topic"], p["templateId"],
                        p["language"], p["durationInSeconds"], json.dumps(p, ensure_ascii=False),
                        now, now,
                    ),
                )
                count += 1
    return count
