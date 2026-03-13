# 🔄 Extension Reload Required

The error shows Chrome is using a cached version of the extension with the old URL.

## To Fix:

### 1. Hard Reload the Extension

```bash
chrome://extensions/
→ Find BEATRICE
→ Click the reload icon (circular arrow)
```

### 2. Close and Reopen the Side Panel

- Close the BEATRICE side panel
- Click the BEATRICE icon again to reopen

### 3. Clear Extension Storage (if still issues)

```bash
# In Chrome DevTools Console (right-click panel → Inspect):
chrome.storage.local.clear()
```

Then reload the extension again.

## Expected Behavior After Reload:

✅ Console should show: `[BEATRICE] BEATRICE initialized`  
✅ When signed in and sending message:
   - Should call: `https://pexbjquuvlrzsjibmeqn.supabase.co/functions/v1/beatrice-chat`
   - NOT: `beatrice.aurnova.org` or `beatrice.inquiry.institute`

## Why This Happened:

The extension uses the **Supabase Edge Function** directly for chat:
```javascript
const SUPABASE_CHAT_URL = 'https://pexbjquuvlrzsjibmeqn.supabase.co/functions/v1/beatrice-chat';
```

The `beatrice.inquiry.institute` URL is only for:
- Future GitHub OAuth token exchange
- Optional custom backend endpoints
- Not used for chat API

## Current Architecture:

```
BEATRICE Extension
  ↓ Direct call
Supabase Edge Function (beatrice-chat)
  ↓
AWS Bedrock / OpenRouter
  ↓
Response
```

After reloading, the extension will use the correct Supabase endpoint!
