# BEATRICE Extension Structure

The Chrome extension files are organized in the `extension/` directory, matching SAMWISE's structure.

## Directory Layout

```
beatrice/
├── extension/              ← Load this folder in Chrome
│   ├── manifest.json       # Chrome Extension Manifest V3
│   ├── background.js       # Service worker
│   ├── sidepanel.html      # Main UI
│   ├── sidepanel.css       # Styling (16 KB)
│   ├── sidepanel.js        # Logic (10 KB)
│   ├── content.js          # GitHub integration
│   ├── content.css         # Course indicator styles
│   ├── options.html        # Settings page
│   ├── options.js          # Settings logic
│   └── assets/             # Icons
│       ├── icon-16.png     # 16x16 toolbar icon
│       ├── icon-48.png     # 48x48 management icon
│       ├── icon-128.png    # 128x128 store icon
│       └── beatrice-original.png  # Source (222x227)
├── lib/                    # Supporting libraries (not in extension)
│   ├── voice.js
│   ├── parser.js
│   ├── analyzer.js
│   ├── generator.js
│   └── exporter.js
├── examples/               # Example course files
│   ├── course.yaml
│   ├── outcomes.yaml
│   └── rubric-example.yaml
├── README.md
├── INSTALL.md
└── STATUS.md
```

## Installation

```bash
# In Chrome
chrome://extensions/
→ Developer mode: ON
→ Load unpacked
→ Select: beatrice/extension/
```

## File Sizes

- manifest.json: 1.2 KB
- background.js: 4.5 KB
- sidepanel.html: 5.7 KB
- sidepanel.css: 15.9 KB
- sidepanel.js: 10.3 KB
- content.js: 2.0 KB
- content.css: 551 bytes
- options.html: 5.2 KB
- options.js: 2.3 KB

**Total:** ~48 KB (uncompressed)

## Same Structure as SAMWISE

```
SAMWISE/extension/    →  Right panel (student)
BEATRICE/extension/   →  Left panel (instructor)
```

Both use:
- Chrome Manifest V3
- Side Panel API
- Same permissions model
- Same GitHub integration approach
- Different positioning & purpose
