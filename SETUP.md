# BEATRICE Chrome Extension - Setup Guide

## Quick Start

### 1. Install the Extension

```bash
cd /path/to/beatrice
```

1. Open Chrome/Chromium
2. Navigate to `chrome://extensions/`
3. Toggle "Developer mode" (top right)
4. Click "Load unpacked"
5. Select the `beatrice` directory

### 2. Icon Files

✅ **Icons already generated** from `beatrice.png`:
- `assets/icon-16.png` (16x16)
- `assets/icon-48.png` (48x48)
- `assets/icon-128.png` (128x128)

### 3. Set Up a Test Course Repository

Create a test repository on GitHub:

```bash
mkdir my-test-course
cd my-test-course
git init

# Copy example files
cp /path/to/beatrice/examples/course.yaml .
cp /path/to/beatrice/examples/outcomes.yaml .
mkdir -p modules rubrics .beatrice

# Commit and push to GitHub
git add .
git commit -m "Initial course structure"
git remote add origin https://github.com/yourname/my-test-course.git
git push -u origin main
```

### 4. Test the Extension

1. Navigate to your test course repository on GitHub
2. Click the BEATRICE extension icon in Chrome toolbar
3. Side panel should open on the left
4. Click "Detect Course"
5. Extension should recognize the course structure

## Development Workflow

### File Watching (Optional)

For live development, you can use a simple file watcher:

```bash
# Install nodemon
npm install -g nodemon

# Watch for changes
nodemon --watch . --ext js,html,css --exec "echo 'Files changed - reload extension in Chrome'"
```

After changes:
1. Go to `chrome://extensions/`
2. Click the refresh icon on BEATRICE card
3. Reload any GitHub pages you're testing on

### Testing

Test these workflows:

#### Planning Mode
- [ ] Switch to Planning mode
- [ ] Generate session plan
- [ ] Evaluate outcome coverage
- [ ] Export evidence packet

#### Lecture Mode
- [ ] Switch to Lecture mode
- [ ] View session timer
- [ ] Check agenda checklist
- [ ] Receive timing prompts

#### Grading Mode
- [ ] Switch to Grading mode
- [ ] View confusion signals
- [ ] Analyze student submissions
- [ ] Generate rubric suggestions

#### Compliance Mode
- [ ] Switch to Compliance mode
- [ ] View outcome coverage matrix
- [ ] Export evidence packet
- [ ] Generate alignment report

## Troubleshooting

### Extension doesn't load
- Check for syntax errors in JSON (manifest.json)
- Verify all file paths exist
- Check Chrome console for errors

### Side panel doesn't open
- Ensure you're on Chrome 114+ (Side Panel API requirement)
- Check extension permissions
- Try clicking extension icon while on GitHub page

### Course not detected
- Verify `course.yaml` exists in repository root
- Check GitHub API rate limits
- Look at browser console for errors

### Styles not loading
- Hard refresh the side panel (Cmd/Ctrl + Shift + R)
- Check for CSS syntax errors
- Verify file paths in manifest.json

## Next Steps

### Immediate TODOs

1. **Create real icons**: Replace placeholder SVG with designed icons
2. **Add AI integration**: Connect to OpenAI/Anthropic API
3. **GitHub API**: Implement proper GitHub API calls
4. **YAML parser**: Add js-yaml library
5. **Error handling**: Add comprehensive error boundaries

### Architecture Improvements

1. **MCP Server**: Create Model Context Protocol server
2. **Background processing**: Move heavy tasks to service worker
3. **State management**: Implement proper state sync
4. **Authentication**: Add GitHub OAuth
5. **Settings page**: Create options UI

### Feature Additions

1. **Session timer**: Real-time lecture tracking
2. **Live analytics**: Real-time student signal monitoring
3. **LMS integration**: Connect to Canvas/Moodle
4. **Export formats**: PDF/CSV/JSON evidence packets
5. **Rubric editor**: Visual rubric builder

## Resources

- [Chrome Extension Docs](https://developer.chrome.com/docs/extensions/)
- [Side Panel API](https://developer.chrome.com/docs/extensions/reference/sidePanel/)
- [GitHub REST API](https://docs.github.com/en/rest)
- [YAML Spec](https://yaml.org/spec/)

## Architecture Notes

### Data Flow

```
GitHub Repository (course.yaml)
  ↓ fetch
Content Script (detect)
  ↓ message
Background Service Worker (parse)
  ↓ storage
Side Panel UI (display)
  ↓ user action
Background Worker (process)
  ↓ API call
AI Service / GitHub API
```

### Storage

Uses `chrome.storage.local`:
- `mode`: Current operating mode
- `currentCourse`: Active course data
- `sessionActive`: Lecture session state
- `settings`: User preferences

### Permissions

- `storage`: Save state
- `sidePanel`: Display left panel
- `activeTab`: Read current GitHub page
- `github.com/*`: Access GitHub repositories

## Contributing

BEATRICE is part of the Inquiry Institute teaching platform.

Sister project: **SAMWISE** (student-side companion)

---

**Ready to orchestrate.** 📘
