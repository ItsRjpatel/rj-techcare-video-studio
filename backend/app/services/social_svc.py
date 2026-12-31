from __future__ import annotations

from typing import Any


def build_social_package(project: dict[str, Any]) -> dict[str, Any]:
    title = project.get("title", "RJ TechCare Tech Guide")
    topic = project.get("topic", title)
    brand = project.get("brand", {})
    website = brand.get("website", "https://rjtechcare.tech")
    handle = brand.get("socialHandle", "@rjtechcare")
    scenes = project.get("scenes", [])
    script = " ".join(s.get("narration", "") for s in scenes)
    bullets = [f"• {s.get('title')}" for s in scenes if s.get("visualType") != "cta"]
    hashtags_core = ["#RJTechCare", "#TechTips", "#ITSupport", "#WindowsTips", "#TechReels"]
    tags_str = " ".join(hashtags_core)

    article_md = (
        f"# {title}\n\n"
        f"> Practical tutorial by **RJ TechCare** — {website}\n\n"
        f"{script}\n\n"
        "## Quick Summary\n\n"
        + "\n".join(f"- {s.get('title')}: {s.get('narration')}" for s in scenes[:-1])
        + f"\n\n---\n\nVisit [{website}]({website}) for more IT tutorials and support guides.\n"
    )

    return {
        "youtube_shorts": {
            "platform": "YouTube Shorts",
            "aspect": "9:16 (1080×1920)",
            "title": f"{title[:90]} #Shorts",
            "description": f"{title}\n\n" + "\n".join(bullets[:5]) + f"\n\n🌐 More guides: {website}\n{tags_str} #Shorts",
            "tags": ["RJ TechCare", topic, "IT tips", "Windows tutorial", "Shorts"],
            "publish_status": "ready_to_export",
        },
        "instagram_reels": {
            "platform": "Instagram Reels",
            "aspect": "9:16 (1080×1920)",
            "caption": f"⚡ {title}\n\n" + "\n".join(bullets[:4]) + f"\n\n💾 Save this reel for later!\nFollow {handle} & visit {website}\n\n{tags_str} #InstagramReels",
            "publish_status": "ready_to_export",
        },
        "facebook_reels": {
            "platform": "Facebook Reels",
            "aspect": "9:16 (1080×1920)",
            "caption": f"{title}\n\nQuick, practical tech tip from RJ TechCare.\n🌐 {website}\n\n{tags_str}",
            "publish_status": "ready_to_export",
        },
        "linkedin": {
            "platform": "LinkedIn",
            "aspect": "1:1 or 4:5 (1080×1350)",
            "post": (
                f"{title}\n\n"
                f"Here is a concise technical walkthrough I put together for IT admins and everyday power users:\n\n"
                + "\n".join(bullets[:5])
                + f"\n\nMore practical guides: {website}\n\n#ITInfrastructure #Windows #CloudComputing #RJTechCare"
            ),
            "publish_status": "ready_to_export",
        },
        "rj_techcare_website": {
            "platform": "RJ TechCare Website",
            "url": website,
            "seo_title": f"{title} | RJ TechCare",
            "meta_description": f"Step-by-step guide on {topic}. Clear commands, diagrams, and troubleshooting tips from RJ TechCare.",
            "markdown": article_md,
            "publish_status": "ready_to_export",
        },
        "blogger": {
            "platform": "Blogger",
            "title": title,
            "labels": ["Tech Tips", "IT Tutorial", "RJ TechCare"],
            "html_excerpt": f"<h2>{title}</h2><p>{script}</p><p>More guides at <a href='{website}'>{website}</a></p>",
            "publish_status": "ready_to_export",
        },
        "notice": "Export-ready packages generated locally. No posts are claimed as published until an authorized official API confirms success.",
    }
