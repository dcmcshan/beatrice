# BEATRICE Authentication Flow

## Overview

BEATRICE uses the same authentication architecture as SAMWISE, connecting through inquiry.institute and Supabase.

## Authentication Flow

```
User in Chrome (already signed in with Google)
  ↓
Click GitHub icon in BEATRICE
  ↓
Google OAuth (chrome.identity API)
  ↓ ID Token
inquiry.institute backend
  ↓ Validates token
Supabase Edge Function (beatrice-chat)
  ↓ AI Response
BEATRICE Side Panel
```

## Implementation

### 1. Google Sign-In

BEATRICE uses Chrome's built-in Google account:

```javascript
const GOOGLE_CLIENT_ID = '603680748652-i6hj5kkd1uo9t2lq3o6psc76bt0n0j8k.apps.googleusercontent.com';

// Get Google ID token
const idToken = await getGoogleIdToken();
// Token cached in chrome.storage.local
```

### 2. Chat API Call

```javascript
fetch('https://pexbjquuvlrzsjibmeqn.supabase.co/functions/v1/beatrice-chat', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${idToken}`,
    'X-Google-ID-Token': idToken
  },
  body: JSON.stringify({ messages, max_tokens })
})
```

### 3. Supabase Edge Function

Located at: `supabase/functions/beatrice-chat/index.ts`

```typescript
// Verify Google ID token
// Call AI service (AWS Bedrock / OpenRouter)
// Return response
```

## Configuration

### Environment Variables (Supabase)

Set in Supabase Dashboard → Project Settings → Edge Functions → Secrets:

```bash
GOOGLE_CLIENT_ID=603680748652-i6hj5kkd1uo9t2lq3o6psc76bt0n0j8k.apps.googleusercontent.com

# AI Service (choose one)
# Option 1: AWS Bedrock (recommended)
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_REGION=us-east-1
BEATRICE_BEDROCK_MODEL_ID=anthropic.claude-3-5-sonnet-20241022-v2:0

# Option 2: OpenRouter (fallback)
OPENROUTER_API_KEY=your_key
```

### Deploy Function

```bash
npx supabase functions deploy beatrice-chat --no-verify-jwt
```

Note: `--no-verify-jwt` because we validate Google ID token directly (not Supabase JWT).

## Storage Keys

BEATRICE stores in `chrome.storage.local`:

- `beatriceAuthToken` - Google ID token
- `beatriceUserEmail` - User's email from token
- `beatriceGithubToken` - GitHub access token (future)
- `courseRepoUrl` - Connected course repository
- `beatriceAppUrl` - Backend URL (default: beatrice.inquiry.institute)

## Token Refresh

Google ID tokens expire after 1 hour. BEATRICE handles:

```javascript
// On 401 response
if (response.status === 401) {
  // Clear cached token
  await chrome.storage.local.remove(['beatriceAuthToken']);
  // Prompt user to sign in again
  throw new Error('Session expired. Please sign in again.');
}
```

## Shared with SAMWISE

Both use:
- Same Google OAuth client ID (Inquiry Institute)
- Same Supabase project
- Similar Edge Function architecture
- Different function names: `samwise-chat` vs `beatrice-chat`

## Security

✅ Google ID token verified server-side  
✅ Tokens never stored in cookies/localStorage  
✅ Chrome extension isolated storage  
✅ CORS restricted to extension origin  
✅ No client-side API keys

## Testing

1. Load extension in Chrome
2. Click GitHub icon
3. Sign in with Google (inquiry.institute account)
4. Token cached, chat enabled
5. Send message → Supabase → AI → Response

---

**Status:** Authentication flow implemented. Requires Supabase Edge Function deployment.
