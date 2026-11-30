---
name: editorial-studio
description: Create branded ebooks, editorial publications, interactive web books, audiobooks, two-host podcasts and launch assets. Use for editorial production, brand onboarding, multimedia publishing or converting manuscripts into accessible deliverables.
---
# Editorial Studio
Use the host agent for research, writing, editing and orchestration by default. Never assume its subscription includes external APIs. Read references/workflow.md and references/providers.md. Use templates/brand.json and templates/project.json as starter configuration. Work in a user-selected project directory, never modify the installed skill to store private brand data.

1. Load the selected brand profile or onboard the user: audience, tone, identity, logo variants, typography, color, composition, motion, photography, illustration, 3D, audio identity, rights, accessibility, output and budget. Ask only unresolved consequential questions. Save preferences in the project with approval; do not store secrets.
2. Create a source register, claim ledger and editorial brief. Distinguish sourced fact from opinion. Draft outline, chapter samples, then manuscript; review for accuracy, originality, accessibility and consistency. Do not invent citations.
3. Build a visual system from brand tokens; use supplied assets first. Produce a cover and representative interior page before scaling when approval is requested. Track asset provenance and licenses. Use native/vector elements or approved generators; never claim unavailable media was generated. Motion and interactive 3D belong to HTML; supply static alternatives for print and EPUB.
4. Maintain canonical Markdown manuscript, local images, metadata and output-specific styles. Use scripts/studio.py export for baseline conversions; use custom layout tooling for premium output. Validate every deliverable visually and structurally. Read references/workflow.md for gates.
5. Generate audiobook narration faithful to the manuscript, separated by chapter. Generate podcast as a distinct grounded conversation, not a reading. Store structured dialogue and pronunciation notes. Use scripts/studio.py audio for local/system voices or a configured Gemini adapter; other providers require integration or manual import. Always test short sample first, estimate cost, obtain approval before paid calls or uploading private content. No unauthorized voice cloning.
6. Deliver selected artifacts, source files, transcript, source/asset ledger, build commands, QA report and explicit limitations. Never mark failed or missing outputs complete.
