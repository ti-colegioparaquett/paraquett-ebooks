# Editorial Studio v0.1
Portable Agent Skill for Codex and Claude Code. Copy the entire `editorial-studio` folder to `~/.agents/skills/` (Codex) or `~/.claude/skills/` (Claude Code). Project-local alternatives: `.agents/skills/` or `.claude/skills/`. Restart agent if necessary. Invoke by name and describe your project.

Example: “Use editorial-studio. Configure my brand from the assets in ./brand, create a 10-chapter ebook, audiobook and 12-minute two-host podcast, using only local tools unless I approve otherwise.”

Copy `templates/brand.json` and `templates/project.json` into your own project. Keep brand assets and secrets outside the installed skill. The agent translates brand tokens into actual styles; the baseline CSS is a starter, not an automatic token compiler.

Dependencies: Python 3.10+, Pandoc, FFmpeg, macOS say or espeak; PDF additionally requires XeLaTeX or another configured Pandoc PDF engine. Optional Gemini: `pip install google-genai`, set GEMINI_API_KEY and configure current TTS model + voice_map. External requests require approval flags; budget_limit is a declaration, not an enforced billing cap. Set a provider-side spending limit separately. Use a short sample before a full run.

```sh
python scripts/studio.py export manuscript.md book.html
python scripts/studio.py export manuscript.md book.epub
python scripts/studio.py export manuscript.md book.docx
python scripts/studio.py export manuscript.md book.pdf
python scripts/studio.py audio project.json dialogue.json podcast.mp3
```
For audiobook, create one dialogue JSON per chapter with one narrator; render separately. M4B, native Gemini multi-speaker scenes, image APIs, 3D generation and advanced layouts are agent-guided workflows, not packaged production adapters. No guarantees about API pricing, availability, voice fidelity or commercial licensing. Review all outputs before publishing.
