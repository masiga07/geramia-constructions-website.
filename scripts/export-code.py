"""Bundles the project's hand-written source into one readable Markdown file."""

import os
from pathlib import Path

ROOT = Path("/home/ubuntu/geramia")
OUT = Path("/home/ubuntu/geramia-code-export.md")

FILES = [
    "README.md",
    "TODO.md",
    "package.json",
    "app.config.ts",
    "vite.config.ts",
    "tsconfig.json",
    "client/index.html",
    "client/public/manus-routes.json",
    "client/public/favicon.svg",
    "client/src/main.tsx",
    "client/src/App.tsx",
    "client/src/index.css",
    "client/src/lib/site.ts",
    "client/src/lib/utils.ts",
    "client/src/pages/Home.tsx",
    "client/src/pages/NotFound.tsx",
    "client/src/components/motion/Reveal.tsx",
    "client/src/components/motion/SplitWords.tsx",
    "client/src/components/motion/Counter.tsx",
    "client/src/components/motion/Magnetic.tsx",
    "client/src/components/site/Logo.tsx",
    "client/src/components/site/Nav.tsx",
    "client/src/components/site/ScrollProgress.tsx",
    "client/src/components/site/Hero.tsx",
    "client/src/components/site/Marquee.tsx",
    "client/src/components/site/SectionHeading.tsx",
    "client/src/components/site/About.tsx",
    "client/src/components/site/Services.tsx",
    "client/src/components/site/Projects.tsx",
    "client/src/components/site/Stats.tsx",
    "client/src/components/site/Process.tsx",
    "client/src/components/site/Testimonials.tsx",
    "client/src/components/site/Contact.tsx",
    "client/src/components/site/Footer.tsx",
    "scripts/make-logo.py",
    "scripts/export-code.py",
]

LANG = {
    ".ts": "ts",
    ".tsx": "tsx",
    ".css": "css",
    ".html": "html",
    ".json": "json",
    ".py": "python",
    ".md": "markdown",
}

parts: list[str] = []
parts.append("# Geramia Construction Ltd — complete source code\n")
parts.append(
    "Every file below is the exact source used to build the site. `node_modules/`, "
    "`dist/` and the untouched Express/tRPC starter backend are excluded; the site "
    "itself is a static React + Vite build and never calls the backend.\n"
)
parts.append(
    "```bash\n# run it\npnpm install\npnpm dev:static      # development on :3000\npnpm build:static    # production build to dist/public\n```\n"
)

total_lines = 0
missing: list[str] = []

for rel in FILES:
    path = ROOT / rel
    if not path.exists():
        missing.append(rel)
        continue
    text = path.read_text(encoding="utf-8").rstrip("\n")
    total_lines += text.count("\n") + 1
    lang = LANG.get(path.suffix, "")
    parts.append(f"\n---\n\n## `{rel}`\n\n```{lang}\n{text}\n```\n")

OUT.write_text("\n".join(parts), encoding="utf-8")
print(f"wrote {OUT} — {len(FILES) - len(missing)} files, {total_lines} lines")
if missing:
    print("missing:", ", ".join(missing))
