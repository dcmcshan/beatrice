# BEATRICE Chrome Extension

This directory contains the BEATRICE Chrome Extension source code.

## Directory Structure

```
beatrice/
├── manifest.json           # Extension manifest (v3)
├── background.js           # Service worker
├── sidepanel.html          # Main UI
├── sidepanel.css           # Styling
├── sidepanel.js            # UI logic
├── content.js              # GitHub integration
├── content.css             # Content styles
├── lib/                    # Core libraries
│   ├── parser.js           # YAML parsing
│   ├── analyzer.js         # Signal clustering
│   ├── generator.js        # Content generation
│   └── exporter.js         # Evidence export
├── assets/                 # Icons (to be added)
│   ├── icon-16.png
│   ├── icon-48.png
│   └── icon-128.png
└── README.md               # This file
```

## Installation (Development)

1. Open Chrome/Chromium
2. Navigate to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select this `beatrice` directory

## Usage

1. Navigate to a GitHub course repository
2. Click the BEATRICE extension icon
3. Side panel opens on the left
4. Click "Detect Course" to connect

## TODO

- [ ] Create placeholder icons (16x16, 48x48, 128x128)
- [ ] Implement GitHub API integration
- [ ] Add AI service connection
- [ ] Implement YAML parser
- [ ] Add error handling
- [ ] Create settings page
- [ ] Add authentication

## Design System

Colors:
- Navy: `#1e3a5f`
- Blue: `#2c5f8d`
- Parchment: `#f5f1e8`
- Graphite: `#3a3a3a`

Fonts:
- Serif: Georgia (headings)
- Mono: SF Mono (data/checklists)
- Sans: System UI (body)
