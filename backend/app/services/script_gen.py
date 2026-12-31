from __future__ import annotations

import json
import re
from typing import Any
import httpx


DURATION_SCENE_COUNT = {
    15: 3,
    30: 4,
    45: 5,
    60: 6,
    90: 7,
    180: 9,
    300: 11,
    600: 14,
}


def _slug_keywords(topic: str) -> list[str]:
    stop = {"how", "to", "the", "a", "an", "in", "on", "of", "for", "and", "your", "with", "is", "are", "explained"}
    words = [w for w in re.findall(r"[A-Za-z0-9]+", topic) if w.lower() not in stop and len(w) > 2]
    return words[:6] or ["Tech", "IT", "Tutorial"]


def _detect_domain(topic: str) -> str:
    t = topic.lower()
    if any(k in t for k in ["powershell", "cmd", "command", "terminal", "script", "bash"]):
        return "powershell"
    if any(k in t for k in ["dns", "dhcp", "osi", "tcp", "ip", "router", "firewall", "vpn", "network"]):
        return "networking"
    if any(k in t for k in ["active directory", "domain controller", "gpo", "group policy", "raid", "hyper-v", "windows server"]):
        return "server"
    if any(k in t for k in ["azure", "entra", "cloud", "vnet", "nsg", "storage", "intune", "hybrid"]):
        return "azure"
    if any(k in t for k in ["shortcut", "keyboard", "hotkey"]):
        return "shortcut"
    if any(k in t for k in ["cpu", "ram", "ssd", "hdd", "motherboard", "gpu", "hardware", "laptop", "repair"]):
        return "hardware"
    return "windows"


def _offline_script_pack(topic: str, language: str, duration_seconds: int, template_id: str) -> dict[str, Any]:
    domain = _detect_domain(topic)
    kws = _slug_keywords(topic)
    num_scenes = DURATION_SCENE_COUNT.get(duration_seconds, max(3, min(14, duration_seconds // 12 + 2)))
    per_scene = round(duration_seconds / num_scenes, 1)

    if language == "hi":
        hook = f"क्या आप जानते हैं {topic} को आसान तरीके से कैसे समझें? आइए 30 सेकंड में जानते हैं!"
        cta = "ऐसे ही प्रैक्टिकल IT और टेक्नोलॉजी टिप्स के लिए RJ TechCare को फॉलो करें और rjtechcare.tech पर जाएं!"
    elif language == "hinglish":
        hook = f"Agar aapko {topic} confusing lagta hai, toh ye video bilkul miss mat karna!"
        cta = "Aise hi practical Windows, Azure aur IT tips ke liye RJ TechCare ko follow karein aur rjtechcare.tech visit karein!"
    else:
        hook = f"Stop guessing about {topic} — here is the clear, practical breakdown you need right now."
        cta = "Follow RJ TechCare for practical IT tutorials, and explore more guides at rjtechcare.tech."

    domain_visuals: dict[str, list[dict[str, Any]]] = {
        "powershell": [
            {
                "badge": "TERMINAL",
                "title": "Run Your First PowerShell Check",
                "visualType": "terminal",
                "terminalLines": [
                    {"type": "comment", "text": "# Check top CPU processes", "appearAt": 0.2},
                    {"type": "cmd", "text": "Get-Process | Sort-Object CPU -Desc | Select -First 5", "appearAt": 0.7},
                    {"type": "output", "text": "Handles  CPU(s)  ProcessName", "appearAt": 2.4},
                    {"type": "success", "text": "Top resource consumers listed cleanly!", "appearAt": 3.4},
                ],
                "narration": "Open PowerShell as Administrator and list the top CPU-consuming processes in one single line.",
            },
            {
                "badge": "SCRIPT BLOCK",
                "title": "Automate Diagnostics Faster",
                "visualType": "code",
                "codeLanguage": "powershell",
                "codeSnippet": "# Quick System Health Check\nClear-DnsClientCache\nsfc /scannow\nGet-Service | Where-Object {$_.Status -eq 'Stopped'}",
                "narration": "You can also combine DNS cache cleanup, system file scanning, and service checks into a reusable script.",
            },
        ],
        "networking": [
            {
                "badge": "PACKET FLOW",
                "title": f"How {topic} Moves Packets",
                "visualType": "network",
                "diagramNodes": [
                    {"id": "client", "label": "Client PC", "sublabel": "192.168.1.10", "icon": "💻", "x": 18, "y": 52},
                    {"id": "router", "label": "Resolver / Router", "sublabel": "Port 53 / Gateway", "icon": "🛰️", "x": 50, "y": 24},
                    {"id": "target", "label": "Destination Server", "sublabel": "Resolved IP", "icon": "🖥️", "x": 82, "y": 52},
                ],
                "diagramEdges": [
                    {"from": "client", "to": "router", "label": "Request"},
                    {"from": "router", "to": "target", "label": "Lookup"},
                    {"from": "target", "to": "client", "label": "Response"},
                ],
                "narration": "Your client sends a query packet through the local resolver or gateway, finds the exact destination address, and receives the response in milliseconds.",
            },
            {
                "badge": "VERIFY CLI",
                "title": "Test Connectivity Instantly",
                "visualType": "terminal",
                "terminalLines": [
                    {"type": "cmd", "text": "nslookup rjtechcare.tech", "appearAt": 0.4},
                    {"type": "output", "text": "Non-authoritative answer:", "appearAt": 1.8},
                    {"type": "success", "text": "Address resolved in 14 ms", "appearAt": 2.9},
                ],
                "narration": "Run nslookup or Test-NetConnection anytime to verify routing and name resolution right from the command line.",
            },
        ],
        "server": [
            {
                "badge": "DOMAIN TOPOLOGY",
                "title": "Core Server Architecture",
                "visualType": "architecture",
                "diagramNodes": [
                    {"id": "dc", "label": "Domain Controller", "sublabel": "AD DS + DNS", "icon": "🏛️", "x": 50, "y": 22},
                    {"id": "gpo", "label": "Group Policy", "sublabel": "Central Rules", "icon": "🛡️", "x": 22, "y": 64},
                    {"id": "pc", "label": "Workstations", "sublabel": "Users & Devices", "icon": "🖥️", "x": 78, "y": 64},
                ],
                "diagramEdges": [
                    {"from": "dc", "to": "gpo", "label": "Policies"},
                    {"from": "gpo", "to": "pc", "label": "Enforce"},
                    {"from": "dc", "to": "pc", "label": "Auth (Kerberos)"},
                ],
                "narration": "The Domain Controller centralizes identity, DNS, and Group Policy so every workstation receives consistent authentication and security settings.",
            },
            {
                "badge": "KEY BENEFITS",
                "title": "Why Enterprises Rely On It",
                "visualType": "checklist",
                "bullets": [
                    "Single sign-on across every domain PC",
                    "Centralized Group Policy security controls",
                    "Role-based permissions with OUs & groups",
                    "Scalable backup & disaster recovery",
                ],
                "narration": "That means single sign-on, centralized security policies, and fast management even across thousands of endpoints.",
            },
        ],
        "azure": [
            {
                "badge": "CLOUD DESIGN",
                "title": "Cloud Resource Topology",
                "visualType": "architecture",
                "diagramNodes": [
                    {"id": "entra", "label": "Entra ID", "sublabel": "Identity & MFA", "icon": "🔐", "x": 20, "y": 50},
                    {"id": "vnet", "label": "Azure VNet", "sublabel": "NSG Protected", "icon": "☁️", "x": 50, "y": 24},
                    {"id": "vm", "label": "Azure VM", "sublabel": "Compute + Storage", "icon": "⚡", "x": 80, "y": 50},
                ],
                "diagramEdges": [
                    {"from": "entra", "to": "vnet", "label": "Zero Trust"},
                    {"from": "vnet", "to": "vm", "label": "Private IP"},
                ],
                "narration": "Pair Microsoft Entra ID authentication with a Virtual Network and Network Security Group rules to keep every cloud VM locked down.",
            },
        ],
        "shortcut": [
            {
                "badge": "SHORTCUTS",
                "title": "Must-Know Keyboard Combos",
                "visualType": "shortcut",
                "shortcuts": [
                    {"keys": ["Win", "V"], "label": "Clipboard History"},
                    {"keys": ["Win", "Shift", "S"], "label": "Instant Screen Snip"},
                    {"keys": ["Ctrl", "Shift", "Esc"], "label": "Direct Task Manager"},
                    {"keys": ["Win", "L"], "label": "Lock PC Immediately"},
                ],
                "narration": "Memorize these four keyboard combos to save hours every single week on Windows.",
            },
        ],
        "hardware": [
            {
                "badge": "PERFORMANCE",
                "title": "Hardware Bottleneck Impact",
                "visualType": "stats",
                "stats": [
                    {"label": "NVMe SSD vs HDD Boot", "value": "5× Faster", "percent": 92},
                    {"label": "16 GB Dual-Channel RAM", "value": "+42% Smooth", "percent": 76},
                    {"label": "Clean Thermal Paste", "value": "-12°C Temp", "percent": 68},
                ],
                "narration": "Upgrading from a spinning hard drive to an NVMe SSD and ensuring adequate dual-channel RAM gives the biggest real-world speed jump.",
            },
        ],
        "windows": [
            {
                "badge": "QUICK FIX",
                "title": "Disable Startup Apps First",
                "visualType": "shortcut",
                "shortcuts": [
                    {"keys": ["Ctrl", "Shift", "Esc"], "label": "Open Task Manager"},
                    {"keys": ["Win", "R"], "label": "Open Run Box"},
                ],
                "narration": "Start by pressing Control Shift Escape to open Task Manager and turn off heavy apps that launch on startup.",
            },
            {
                "badge": "SYSTEM REPAIR",
                "title": "Clean & Verify System Files",
                "visualType": "terminal",
                "terminalLines": [
                    {"type": "comment", "text": "# Verify protected Windows files", "appearAt": 0.2},
                    {"type": "cmd", "text": "sfc /scannow", "appearAt": 0.8},
                    {"type": "output", "text": "Verification 100% complete.", "appearAt": 2.6},
                    {"type": "success", "text": "System integrity verified!", "appearAt": 3.6},
                ],
                "narration": "Next, run sfc scannow inside an administrator terminal to detect and repair corrupted Windows system files.",
            },
        ],
    }

    scenes: list[dict[str, Any]] = []
    t = 0.0

    # Scene 1: Title / Hook
    s1_dur = round(min(per_scene, max(4.0, duration_seconds * 0.2)), 1)
    scenes.append({
        "id": "s1",
        "badge": domain.upper(),
        "title": topic,
        "subtitle": f"Practical breakdown by RJ TechCare",
        "narration": hook,
        "visualType": "title",
        "startTime": t,
        "duration": s1_dur,
        "transition": "fade",
        "object3d": "server-rack" if domain in ("server", "azure") else ("network-sphere" if domain == "networking" else "chip"),
        "triggerKeywords": kws[:3],
        "cameraMotion": "zoom-in",
    })
    t = round(t + s1_dur, 1)

    middle_slots = max(1, num_scenes - 2)
    cta_dur = round(min(per_scene, max(4.0, duration_seconds * 0.18)), 1)
    rem_dur = max(4.0, duration_seconds - s1_dur - cta_dur)
    slot_dur = round(rem_dur / middle_slots, 1)

    templates = domain_visuals.get(domain, domain_visuals["windows"])
    extra_pool = [
        {
            "badge": "BEFORE vs AFTER",
            "title": "Real-World Result",
            "visualType": "comparison",
            "beforeLabel": "Before Fix",
            "afterLabel": "After Fix",
            "beforeItems": ["Slow response times", "Manual guesswork", "Frequent errors"],
            "afterItems": ["Snappy workflow", "Repeatable steps", "Clean diagnostics"],
            "narration": "Compare before and after: clean configuration turns frustrating delays into a fast, repeatable workflow.",
        },
        {
            "badge": "IMPACT",
            "title": "Measured Improvement",
            "visualType": "stats",
            "stats": [
                {"label": "Time Saved", "value": "+65%", "percent": 65},
                {"label": "Reliability", "value": "99.2%", "percent": 94},
                {"label": "Ease of Setup", "value": "Beginner", "percent": 82},
            ],
            "narration": "These simple steps dramatically reduce troubleshooting time while improving system stability.",
        },
        {
            "badge": "3D CONCEPT",
            "title": f"Inside {kws[0] if kws else 'The System'}",
            "visualType": "scene3d",
            "object3d": "torus" if domain == "azure" else "cube",
            "text3d": (kws[0] if kws else "TECH").upper()[:10],
            "subtitle": "Modular architecture you can troubleshoot step-by-step",
            "narration": f"Understanding how {topic} fits together makes every future fix twice as fast.",
        },
        {
            "badge": "CHECKLIST",
            "title": "Quick Recap Steps",
            "visualType": "checklist",
            "bullets": [
                f"Audit current {kws[0] if kws else 'system'} status",
                "Apply the verified configuration change",
                "Test and confirm with CLI or Task Manager",
                "Document the fix for your team",
            ],
            "narration": "Always audit first, apply one verified change at a time, test the result, and keep quick notes.",
        },
    ]

    pool = templates + extra_pool
    for i in range(middle_slots):
        tpl = dict(pool[i % len(pool)])
        d = slot_dur if i < middle_slots - 1 else round(max(2.0, duration_seconds - cta_dur - t), 1)
        tpl["id"] = f"s{i + 2}"
        tpl["startTime"] = t
        tpl["duration"] = d
        tpl["transition"] = ["slide-up", "slide-left", "zoom", "fade"][i % 4]
        tpl["triggerKeywords"] = kws
        tpl["cameraMotion"] = "zoom-in" if i % 2 == 0 else "static"
        scenes.append(tpl)
        t = round(t + d, 1)

    # Final CTA scene
    scenes.append({
        "id": f"s{len(scenes) + 1}",
        "badge": "RJ TECHCARE",
        "title": "Save & Share This Guide",
        "subtitle": "Follow for practical IT tips • rjtechcare.tech",
        "narration": cta,
        "visualType": "cta",
        "startTime": t,
        "duration": round(max(3.0, duration_seconds - t), 1),
        "transition": "zoom",
        "triggerKeywords": ["RJ", "TechCare"],
    })

    full_narration = " ".join(s["narration"] for s in scenes)
    hashtags = [f"#{k.replace(' ', '')}" for k in kws[:5]] + ["#RJTechCare", "#TechTips", "#ITSupport", "#TechReels"]
    broll_keywords = [f"{topic} laptop", "computer screen code", "network server rack", "office IT technician", "modern desk setup"]

    blog_article = (
        f"# {topic} — Practical Guide by RJ TechCare\n\n"
        f"{hook}\n\n"
        + "\n\n".join(f"## {i+1}. {s['title']}\n\n{s['narration']}" for i, s in enumerate(scenes[:-1]))
        + f"\n\n## Conclusion\n\n{cta}\n"
    )

    return {
        "engine": "rj-local-script-engine",
        "title": f"{topic} Explained in {duration_seconds} Seconds" if duration_seconds <= 90 else f"Complete Guide: {topic}",
        "hook": hook,
        "language": language,
        "duration_seconds": duration_seconds,
        "template_id": template_id,
        "domain": domain,
        "narration_script": full_narration,
        "scenes": scenes,
        "on_screen_text": [s["title"] for s in scenes],
        "broll_keywords": broll_keywords,
        "cta": cta,
        "social_description": f"{hook}\n\nLearn {topic} step-by-step with RJ TechCare.\n🌐 https://rjtechcare.tech\n\n{' '.join(hashtags)}",
        "seo_keywords": kws + ["RJ TechCare", f"{topic} tutorial", f"{topic} guide", "IT troubleshooting"],
        "hashtags": hashtags,
        "blog_article": blog_article,
    }


async def generate_script(
    topic: str,
    language: str = "en",
    duration_seconds: int = 30,
    tone: str = "clear, practical, energetic",
    template_id: str = "technical-explainer",
    use_ollama: bool = False,
    ollama_model: str = "llama3.2",
) -> dict[str, Any]:
    """Generate structured script & storyboard. Uses Ollama locally if enabled and reachable; otherwise uses smart local engine."""
    base = _offline_script_pack(topic, language, duration_seconds, template_id)

    if not use_ollama:
        return base

    prompt = (
        f"You are a senior IT educator for RJ TechCare (https://rjtechcare.tech). "
        f"Create a concise {duration_seconds}-second video script about '{topic}' in language '{language}'. "
        f"Tone: {tone}. Return strict JSON with keys: title, hook, narration_script, cta, "
        f"seo_keywords (array), hashtags (array), social_description, broll_keywords (array)."
    )
    try:
        async with httpx.AsyncClient(timeout=25.0) as client:
            resp = await client.post(
                "http://127.0.0.1:11434/api/generate",
                json={"model": ollama_model, "prompt": prompt, "format": "json", "stream": False},
            )
            if resp.status_code == 200:
                raw = resp.json().get("response", "{}")
                parsed = json.loads(raw)
                for key in ("title", "hook", "narration_script", "cta", "social_description"):
                    if parsed.get(key):
                        base[key] = parsed[key]
                for key in ("seo_keywords", "hashtags", "broll_keywords"):
                    if isinstance(parsed.get(key), list) and parsed[key]:
                        base[key] = parsed[key]
                base["engine"] = f"ollama ({ollama_model})"
    except Exception as e:
        base["ollama_note"] = f"Ollama unavailable; used built-in local engine ({e})"
    return base
