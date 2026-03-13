# BEATRICE Extension - Quick Reference

## Installation

```bash
chrome://extensions/
→ Developer mode: ON
→ Load unpacked
→ Select: beatrice/extension/
```

## Side Panel Positioning ⚠️

**Current Status:** BEATRICE appears on the **RIGHT** side (same as SAMWISE).

**Why?** Chrome's Side Panel API does not support left-side positioning at the extension level as of Chrome 126 (Feb 2026).

**Design Intent:** BEATRICE should appear on the left (instructor) while SAMWISE appears on the right (student), but Chrome API limitations prevent this.

**Workaround:** Users may change panel position in Chrome settings (affects all side panel extensions).

See `LEFT_SIDE_NOTE.md` for full details.

## Files

- `manifest.json` - Extension manifest
- `background.js` - Service worker
- `sidepanel.html/css/js` - Main UI
- `content.js/css` - GitHub integration
- `options.html/js` - Settings
- `assets/` - Icons

## Features

✅ Side panel interface (right side)
✅ Chat with BEATRICE
✅ Mode switching (Plan/Lecture/Grade/Audit)
✅ GitHub course detection
✅ Settings page
✅ Page snapshots
✅ Markdown formatting

## What Needs Backend

- Chat API endpoint
- GitHub OAuth
- Voice synthesis (Amy)
- Course file parsing
- Rubric generation
- Evidence export

---

**BEATRICE v0.1.0** — Instructor Orchestrator for Inquiry Institute
