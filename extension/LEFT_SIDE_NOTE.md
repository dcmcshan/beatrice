# ⚠️ Side Panel Positioning

## Current Limitation

Chrome's Side Panel API (as of Chrome 126, February 2026) **does not allow extensions to specify left vs right positioning** in the manifest.

**By default, Chrome displays side panels on the RIGHT side.**

## User-Level Workaround

Users can potentially change the side panel position in Chrome settings:

1. Open Chrome Settings
2. Navigate to Appearance or Extensions settings
3. Look for "Side panel position" or similar option
4. Select "Left" if available

**Note:** This setting may not be available in all Chrome versions and would affect ALL side panel extensions, not just BEATRICE.

## Design Intent

BEATRICE is conceptually designed as a **left-side** instructor tool to complement SAMWISE (right-side student tool), creating a visual symmetry:

```
┌─────────────┬──────────────────┬─────────────┐
│  BEATRICE   │   Web Content    │  SAMWISE    │
│ (Instructor)│   (Course Page)  │  (Student)  │
│    Left     │                  │    Right    │
└─────────────┴──────────────────┴─────────────┘
```

However, due to Chrome API limitations, both will appear on the right by default unless the user changes their browser setting.

## Future Possibilities

If Chrome adds left-side positioning to the Side Panel API, we can add:

```json
"side_panel": {
  "default_path": "sidepanel.html",
  "position": "left"  // ← Not currently supported
}
```

Monitor Chrome extension API updates for this capability.

## Alternative Approaches

If left-side positioning is critical:

1. **Browser Window Popup** (less ideal)
   - Can be positioned anywhere
   - Not persistent like side panels
   - Requires different UX paradigm

2. **Content Script Injection** (not recommended)
   - Inject a fixed sidebar into pages
   - Conflicts with page content
   - Accessibility issues

3. **Standalone Web App**
   - Run BEATRICE as separate window
   - User positions manually
   - No native browser integration

**Recommendation:** Wait for Chrome API support or accept right-side positioning for now.

## Documentation References

- [Chrome Side Panel API](https://developer.chrome.com/docs/extensions/reference/api/sidePanel)
- [Side Panel Launch Blog](https://developer.chrome.com/blog/extension-side-panel-launch)
- Minimum Chrome version: 114
- Current Chrome version: 126+ (Feb 2026)

---

**Status:** BEATRICE currently appears on the **right** side by default, matching Chrome's Side Panel API behavior.
