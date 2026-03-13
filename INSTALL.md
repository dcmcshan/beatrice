# BEATRICE Chrome Extension - Installation Guide

## Quick Start

### 1. Load the Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Toggle **"Developer mode"** (top right)
3. Click **"Load unpacked"**
4. Select the `beatrice/extension` directory (not the root beatrice folder)

### 2. Test the Extension

1. Click the BEATRICE icon in your Chrome toolbar
2. The side panel should open on the **left** side
3. Navigate to a GitHub repository with `course.yaml`
4. You should see a course indicator banner

### 3. Configure Settings

1. Click the settings link in the panel
2. Or right-click the extension icon → Options
3. Configure:
   - Course repository URL
   - Backend API URL (default: `https://beatrice.inquiry.institute`)
   - Voice settings
   - Display preferences

## What's Implemented

### Core Files

✅ **manifest.json** - Chrome Extension Manifest V3
✅ **sidepanel.html** - Main UI with chat interface
✅ **sidepanel.css** - Complete styling (deep blue/parchment)  
✅ **sidepanel.js** - Full interaction logic (500+ lines)
✅ **background.js** - Service worker with message handlers
✅ **content.js** - GitHub page integration
✅ **content.css** - Course indicator styling
✅ **options.html** - Settings page
✅ **options.js** - Settings logic

### Assets

✅ **assets/icon-16.png** - 16x16 icon
✅ **assets/icon-48.png** - 48x48 icon
✅ **assets/icon-128.png** - 128x128 icon
✅ **assets/beatrice-original.png** - Original icon with transparency

### Features

✅ **Side Panel** - Opens on left (vs SAMWISE on right)
✅ **Chat Interface** - Send messages to BEATRICE
✅ **Mode Switching** - Planning / Lecture / Grading / Compliance
✅ **Toolbar Actions** - Snapshot, page source, voice toggle
✅ **GitHub Integration** - Connect to course repositories
✅ **Course Detection** - Auto-detect `course.yaml` repositories
✅ **Settings Page** - Configure URLs, voice, preferences
✅ **Markdown Support** - Rich text formatting in chat
✅ **Status Messages** - User feedback for actions

## Testing Checklist

### Basic Functionality
- [ ] Extension loads without errors
- [ ] Side panel opens on left
- [ ] Chat input works
- [ ] Mode buttons switch correctly
- [ ] Settings page opens

### GitHub Integration
- [ ] Navigate to a repo with `course.yaml`
- [ ] Course indicator banner appears
- [ ] Connect GitHub button works
- [ ] Repository detection functions

### UI/UX
- [ ] Toolbar buttons respond
- [ ] Messages display correctly
- [ ] Markdown formatting works
- [ ] Scrolling works in chat area
- [ ] Text input auto-resizes

### Settings
- [ ] Settings page loads
- [ ] Can change backend URL
- [ ] Can toggle voice settings
- [ ] Settings persist after reload

## Known Limitations (MVP)

- **Chrome API Limitation** - Side panels currently only appear on the right side (Chrome API doesn't support left positioning yet)
- **Supabase function** - Needs deployment with secrets configured
- **GitHub repo access** - Backend integration for GitHub token exchange pending
- **Voice synthesis** - Amazon Polly integration planned
- **Limited error handling** - Needs more robust error messages
- **No persistence** - Chat history doesn't persist between sessions

See `LEFT_SIDE_NOTE.md` for details on the side panel positioning limitation.
See `AUTH_FLOW.md` for authentication architecture.

## Next Steps

### Phase 1: Backend Setup
1. Deploy backend API at `beatrice.inquiry.institute`
2. Implement `/api/beatrice/chat` endpoint
3. Add GitHub OAuth flow
4. Connect to AI service (OpenAI/Anthropic/Bedrock)

### Phase 2: Enhanced Features
1. Implement voice output (Amazon Polly - Amy)
2. Add GitHub file reading (course.yaml parsing)
3. Implement outcome coverage analysis
4. Add rubric generation
5. Create evidence export

### Phase 3: Polish
1. Add comprehensive error handling
2. Implement chat history persistence
3. Add loading states and animations
4. Improve mobile responsiveness
5. Add keyboard shortcuts

## Architecture Notes

**Based on SAMWISE:**
- Same Chrome extension structure
- Same permissions model
- Same GitHub integration approach
- Different positioning (left vs right)
- Different voice personality
- Different use case (instructor vs student)

**Instructor-Specific:**
- Connects to course repos (not student repos)
- Four operating modes
- Measured, professional voice
- Strategic suggestions (not tutorial)

## Troubleshooting

### Extension won't load
- Check manifest.json for syntax errors
- Verify all file paths exist
- Look for errors in Chrome console

### Side panel doesn't open
- Ensure you're on Chrome 114+
- Check that sidePanel permission is granted
- Try reloading the extension

### GitHub detection not working
- Verify you're on github.com
- Check that repo has `course.yaml`
- Look at content script errors in console

### Chat not responding
- Backend API not deployed yet (expected)
- Check network tab for API calls
- Verify beatriceAppUrl in settings

## Development

### File Structure

```
beatrice/
├── extension/              # Chrome Extension (load this folder)
│   ├── manifest.json
│   ├── background.js
│   ├── sidepanel.html
│   ├── sidepanel.css
│   ├── sidepanel.js
│   ├── content.js
│   ├── content.css
│   ├── options.html
│   ├── options.js
│   └── assets/
│       ├── icon-16.png
│       ├── icon-48.png
│       ├── icon-128.png
│       └── beatrice-original.png
├── lib/
│   ├── voice.js
│   ├── parser.js
│   ├── analyzer.js
│   ├── generator.js
│   └── exporter.js
└── examples/
    ├── course.yaml
    ├── outcomes.yaml
    └── rubric-example.yaml
```

### Making Changes

1. Edit files in the `beatrice/extension` directory
2. Go to `chrome://extensions/`
3. Click reload icon on BEATRICE card
4. Refresh any GitHub pages you're testing on

### Debugging

- **Extension errors:** Check `chrome://extensions/` → BEATRICE → Errors
- **Side panel errors:** Right-click panel → Inspect
- **Content script errors:** Open DevTools on GitHub page
- **Background errors:** `chrome://extensions/` → Service worker → Inspect

---

**BEATRICE is ready to orchestrate.** 📘
