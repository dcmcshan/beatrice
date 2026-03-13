# BEATRICE Supabase Edge Function

## Deploy

```bash
# Set secrets in Supabase Dashboard first
npx supabase functions deploy beatrice-chat --no-verify-jwt
```

## Required Secrets

Set in Supabase Dashboard → Project Settings → Edge Functions → Secrets:

```bash
GOOGLE_CLIENT_ID=603680748652-i6hj5kkd1uo9t2lq3o6psc76bt0n0j8k.apps.googleusercontent.com
```

**Choose one AI provider:**

### Option 1: AWS Bedrock (Recommended)
```bash
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_REGION=us-east-1
BEATRICE_BEDROCK_MODEL_ID=anthropic.claude-3-5-sonnet-20241022-v2:0
```

### Option 2: OpenRouter (Fallback)
```bash
OPENROUTER_API_KEY=your_key
```

## Endpoint

```
https://pexbjquuvlrzsjibmeqn.supabase.co/functions/v1/beatrice-chat
```

## Request Format

```bash
curl -X POST https://pexbjquuvlrzsjibmeqn.supabase.co/functions/v1/beatrice-chat \
  -H "Content-Type: application/json" \
  -H "X-Google-ID-Token: YOUR_GOOGLE_ID_TOKEN" \
  -d '{
    "messages": [
      {"role": "system", "content": "You are BEATRICE, an instructor orchestrator."},
      {"role": "user", "content": "Analyze outcome coverage"}
    ],
    "max_tokens": 1024
  }'
```

## Response Format

```json
{
  "content": "82% completion rate. Lab 2 difficulty index: moderate.",
  "usage": {
    "prompt_tokens": 150,
    "completion_tokens": 50
  },
  "model": "bedrock",
  "user_email": "instructor@university.edu"
}
```

## Error Responses

**401 Unauthorized:**
```json
{
  "error": "Invalid or expired token",
  "code": "TOKEN_INVALID"
}
```

**503 Service Unavailable:**
```json
{
  "error": "AI service unavailable",
  "details": "Connection timeout"
}
```

## Security

✅ Google ID token verified server-side  
✅ No client-side API keys  
✅ CORS restricted  
✅ Request logging with user email  
✅ `--no-verify-jwt` (validates Google token instead)

## Testing

```bash
# Get Google ID token from Chrome extension
# In extension console:
chrome.storage.local.get(['beatriceAuthToken'], (r) => console.log(r.beatriceAuthToken))

# Use in curl request
curl -X POST https://pexbjquuvlrzsjibmeqn.supabase.co/functions/v1/beatrice-chat \
  -H "X-Google-ID-Token: PASTE_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"Hello"}]}'
```

## Cost Tracking

Uses same models as SAMWISE:
- AWS Bedrock Claude 3.5 Sonnet
- Input: $0.003/1K tokens
- Output: $0.015/1K tokens

## Shared with SAMWISE

Both functions use:
- Same Google Client ID
- Same Supabase project
- Same AI service (Bedrock/OpenRouter)
- Similar code structure

Different:
- Function names: `samwise-chat` vs `beatrice-chat`
- System prompts (student vs instructor)
- Model selection (if needed)
