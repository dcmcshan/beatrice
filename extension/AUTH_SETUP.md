# Google OAuth Setup for BEATRICE

This guide walks you through setting up Google OAuth authentication for BEATRICE.

## Why OAuth Setup is Required

BEATRICE uses Google Sign-In to:
- Authenticate users with Inquiry Institute
- Access GitHub via backend token exchange
- Secure communication with Supabase Edge Functions

## Prerequisites

- Google Cloud Console access OR gcloud CLI installed
- BEATRICE extension loaded in Chrome
- Extension ID (found in `chrome://extensions/`)

## Setup Methods

Choose one:
- **Method A**: [gcloud CLI Setup](#method-a-gcloud-cli-setup) (Recommended - Fast & Scriptable)
- **Method B**: [Web Console Setup](#method-b-web-console-setup) (Manual)

---

## Method A: gcloud CLI Setup

### Prerequisites

1. Install gcloud CLI:
   ```bash
   # macOS
   brew install google-cloud-sdk
   
   # Or download from: https://cloud.google.com/sdk/docs/install
   ```

2. Authenticate:
   ```bash
   gcloud auth login
   ```

### Step 1: Get Your Extension ID

```bash
# Open Chrome extensions page
open "chrome://extensions/"

# Or get it programmatically (if extension is loaded)
# The ID is in the format: abcdefghijklmnopqrstuvwxyz123456
```

Copy your extension ID and set it as a variable:

```bash
export EXTENSION_ID="your_extension_id_here"
export PROJECT_ID="beatrice-extension-$(date +%s)"
```

### Step 2: Create Google Cloud Project

```bash
# Create project
gcloud projects create $PROJECT_ID \
  --name="BEATRICE Extension" \
  --set-as-default

# Link billing account (required for OAuth)
# List billing accounts
gcloud billing accounts list

# Link billing (replace BILLING_ACCOUNT_ID)
gcloud billing projects link $PROJECT_ID \
  --billing-account=BILLING_ACCOUNT_ID
```

### Step 3: Enable Required APIs

```bash
# Enable Identity Toolkit API
gcloud services enable identitytoolkit.googleapis.com

# Enable IAM API
gcloud services enable iam.googleapis.com
```

### Step 4: Configure OAuth Consent Screen

```bash
# Create OAuth brand (consent screen)
gcloud iap oauth-brands create \
  --application_title="BEATRICE" \
  --support_email="your-email@example.com"

# Get brand name
export BRAND_NAME=$(gcloud iap oauth-brands list --format="value(name)")
```

### Step 5: Create OAuth Client

```bash
# Create OAuth client for Chrome extension
gcloud iap oauth-clients create $BRAND_NAME \
  --display_name="BEATRICE Extension" \
  --allowed_redirect_uris="https://${EXTENSION_ID}.chromiumapp.org/"

# Get client ID
export CLIENT_ID=$(gcloud iap oauth-clients list $BRAND_NAME \
  --format="value(name)" | head -1)

# Display client ID
gcloud iap oauth-clients describe $CLIENT_ID --format="value(secret)"
```

### Step 6: Get Client Credentials

```bash
# Get the full client ID
gcloud iap oauth-clients describe $CLIENT_ID \
  --format="json" | jq -r '.name'

# This will output something like:
# projects/123456789/brands/123456789/identityAwareProxyClients/123456789-abc123.apps.googleusercontent.com

# Extract just the client ID part (after the last /)
export GOOGLE_CLIENT_ID=$(gcloud iap oauth-clients describe $CLIENT_ID \
  --format="value(name)" | awk -F'/' '{print $NF}')

echo "Your Client ID: $GOOGLE_CLIENT_ID"
```

### Step 7: Update Extension Code

```bash
# Navigate to extension directory
cd extension

# Update sidepanel.js with your client ID
sed -i.bak "s/YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com/$GOOGLE_CLIENT_ID/" sidepanel.js

echo "✅ Updated sidepanel.js with Client ID: $GOOGLE_CLIENT_ID"
```

### Step 8: Reload Extension

```bash
# Open Chrome extensions page
open "chrome://extensions/"

# Manually click the reload button for BEATRICE
# Or use AppleScript (macOS only)
osascript -e 'tell application "Google Chrome" to reload active tab of window 1'
```

### Complete Setup Script

Save this as `setup-oauth.sh`:

```bash
#!/bin/bash
set -e

echo "🐦 BEATRICE OAuth Setup"
echo "======================="

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "❌ gcloud CLI not found. Install from: https://cloud.google.com/sdk/docs/install"
    exit 1
fi

# Get extension ID
read -p "Enter your Chrome Extension ID: " EXTENSION_ID
read -p "Enter your email: " USER_EMAIL
read -p "Enter billing account ID (from 'gcloud billing accounts list'): " BILLING_ACCOUNT

# Generate project ID
PROJECT_ID="beatrice-ext-$(date +%s)"

echo ""
echo "📋 Configuration:"
echo "  Extension ID: $EXTENSION_ID"
echo "  Project ID: $PROJECT_ID"
echo "  Email: $USER_EMAIL"
echo ""

# Create project
echo "1️⃣ Creating Google Cloud project..."
gcloud projects create $PROJECT_ID \
  --name="BEATRICE Extension" \
  --set-as-default

# Link billing
echo "2️⃣ Linking billing account..."
gcloud billing projects link $PROJECT_ID \
  --billing-account=$BILLING_ACCOUNT

# Enable APIs
echo "3️⃣ Enabling required APIs..."
gcloud services enable identitytoolkit.googleapis.com
gcloud services enable iam.googleapis.com

# Create OAuth brand
echo "4️⃣ Creating OAuth consent screen..."
gcloud iap oauth-brands create \
  --application_title="BEATRICE" \
  --support_email="$USER_EMAIL"

BRAND_NAME=$(gcloud iap oauth-brands list --format="value(name)")

# Create OAuth client
echo "5️⃣ Creating OAuth client..."
gcloud iap oauth-clients create $BRAND_NAME \
  --display_name="BEATRICE Extension"

CLIENT_ID=$(gcloud iap oauth-clients list $BRAND_NAME \
  --format="value(name)" | head -1)

# Get client credentials
GOOGLE_CLIENT_ID=$(gcloud iap oauth-clients describe $CLIENT_ID \
  --format="value(name)" | awk -F'/' '{print $NF}')

echo ""
echo "✅ OAuth Setup Complete!"
echo ""
echo "📝 Your Client ID:"
echo "   $GOOGLE_CLIENT_ID"
echo ""

# Update extension code
echo "6️⃣ Updating extension code..."
if [ -f "extension/sidepanel.js" ]; then
    sed -i.bak "s/YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com/$GOOGLE_CLIENT_ID/" extension/sidepanel.js
    echo "✅ Updated extension/sidepanel.js"
else
    echo "⚠️  Could not find extension/sidepanel.js"
    echo "   Please manually update GOOGLE_CLIENT_ID to: $GOOGLE_CLIENT_ID"
fi

echo ""
echo "🎉 Setup complete! Next steps:"
echo "   1. Go to chrome://extensions/"
echo "   2. Reload BEATRICE extension"
echo "   3. Click 'Connect GitHub' to test"
echo ""
```

Make it executable and run:

```bash
chmod +x setup-oauth.sh
./setup-oauth.sh
```

### Verification

```bash
# Verify project exists
gcloud projects describe $PROJECT_ID

# Verify OAuth client
gcloud iap oauth-clients list $BRAND_NAME

# Test configuration
echo "Client ID configured: $GOOGLE_CLIENT_ID"
```

---

## Method B: Web Console Setup

### Step 1: Get Your Extension ID

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable "Developer mode" (top right)
3. Find BEATRICE in the list
4. Copy the **Extension ID** (looks like: `abcdefghijklmnopqrstuvwxyz123456`)

## Step 2: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" → "New Project"
3. Name: `BEATRICE Extension`
4. Click "Create"

## Step 3: Configure OAuth Consent Screen

1. In Google Cloud Console, go to **APIs & Services** → **OAuth consent screen**
2. Choose **External** user type
3. Click "Create"

### App Information

- **App name**: `BEATRICE`
- **User support email**: Your email
- **App logo**: Upload `assets/icon-128.png` (optional)
- **Application home page**: `https://beatrice.inquiry.institute`
- **Developer contact**: Your email

### Scopes

Click "Add or Remove Scopes" and add:
- `openid`
- `email`
- `profile`

### Test Users (Development)

Add your email and any other testers.

Click "Save and Continue" through remaining steps.

## Step 4: Create OAuth Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click "Create Credentials" → "OAuth client ID"
3. Application type: **Chrome extension**
4. Name: `BEATRICE Extension`
5. **Item ID**: Paste your extension ID from Step 1

Click "Create"

## Step 5: Copy Client ID

1. You'll see a dialog with your **Client ID**
2. It looks like: `123456789-abc123def456.apps.googleusercontent.com`
3. Copy this entire string

## Step 6: Update Extension Code

1. Open `extension/sidepanel.js`
2. Find this line:
   ```javascript
   const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com';
   ```
3. Replace with your actual Client ID:
   ```javascript
   const GOOGLE_CLIENT_ID = '123456789-abc123def456.apps.googleusercontent.com';
   ```
4. Save the file

## Step 7: Reload Extension

1. Go to `chrome://extensions/`
2. Find BEATRICE
3. Click the **reload icon** (circular arrow)

## Step 8: Test Authentication

1. Open BEATRICE side panel
2. Click "Connect GitHub"
3. You should see Google Sign-In dialog
4. Sign in with your Google account
5. Authorize BEATRICE

Success! You should see: `Signed in as [your-email]`

## Troubleshooting

### Error: "The OAuth client was not found"

**Cause**: Client ID is incorrect or not configured

**Fix**:
1. Verify you copied the entire Client ID
2. Check for extra spaces or characters
3. Ensure the extension ID in Google Cloud matches your actual extension ID

### Error: "Access blocked: Authorization Error"

**Cause**: Extension ID mismatch

**Fix**:
1. Get your current extension ID from `chrome://extensions/`
2. Update the OAuth client in Google Cloud Console:
   - Go to Credentials
   - Click your OAuth client
   - Update the Item ID
   - Save

### Error: "redirect_uri_mismatch"

**Cause**: Chrome extension redirect URI not authorized

**Fix**:
1. The redirect URI should be: `https://[EXTENSION_ID].chromiumapp.org/`
2. This is automatically configured for Chrome extensions
3. If error persists, recreate the OAuth client

### Sign-in dialog doesn't appear

**Cause**: Extension permissions or popup blocker

**Fix**:
1. Check extension has `identity` permission in `manifest.json`
2. Disable popup blockers for Chrome
3. Try reloading the extension

### "Sign in with Google is not available"

**Cause**: Missing Chrome identity API

**Fix**:
1. Ensure you're using Chrome 114+ (not Firefox or other browsers)
2. Check `manifest.json` has `"identity"` in permissions
3. Reload extension

## Development vs Production

### Development (Current Setup)

- OAuth consent screen: External
- Publishing status: Testing
- Limited to test users only
- No verification required

### Production (Future)

When ready to publish:

1. Complete OAuth verification process
2. Submit app for review
3. Change to "In production" status
4. Available to all users

## Security Best Practices

### Protect Your Client ID

- Don't commit real Client IDs to public repos
- Use environment variables for production
- Rotate credentials if exposed

### Scope Minimization

Only request necessary scopes:
- ✅ `openid`, `email`, `profile` - Required for authentication
- ❌ Don't request additional Google APIs unless needed

### Token Storage

- Tokens stored in `chrome.storage.local` (encrypted by Chrome)
- Cleared on sign-out
- Automatically refreshed on expiration

## Alternative: GitHub OAuth Direct

If you prefer to skip Google OAuth and use GitHub directly:

### Option 1: GitHub OAuth App

1. Create GitHub OAuth App
2. Update `connectGitHub()` function
3. Use GitHub's OAuth flow directly

### Option 2: Personal Access Token

For development/testing only:

1. Generate GitHub Personal Access Token
2. Store in extension settings
3. Skip Google OAuth entirely

See `extension/AUTH_FLOW.md` for details.

## Configuration File (Optional)

For easier management, create `extension/config.js`:

```javascript
// extension/config.js
export const CONFIG = {
  GOOGLE_CLIENT_ID: 'YOUR_CLIENT_ID.apps.googleusercontent.com',
  BEATRICE_APP_URL: 'https://beatrice.inquiry.institute',
  SUPABASE_CHAT_URL: 'https://pexbjquuvlrzsjibmeqn.supabase.co/functions/v1/beatrice-chat'
};
```

Then import in `sidepanel.js`:

```javascript
import { CONFIG } from './config.js';
const GOOGLE_CLIENT_ID = CONFIG.GOOGLE_CLIENT_ID;
```

Add `config.js` to `.gitignore` to keep credentials private.

## Verification Checklist

Before testing, verify:

- [ ] Google Cloud project created
- [ ] OAuth consent screen configured
- [ ] OAuth client created with correct extension ID
- [ ] Client ID copied to `sidepanel.js`
- [ ] Extension reloaded in Chrome
- [ ] Test user added (if in testing mode)

## Support Resources

- [Chrome Identity API Docs](https://developer.chrome.com/docs/extensions/reference/identity/)
- [Google OAuth 2.0 Guide](https://developers.google.com/identity/protocols/oauth2)
- [Chrome Extension OAuth](https://developer.chrome.com/docs/extensions/mv3/tut_oauth/)

## Quick Reference

### Extension ID Location
```
chrome://extensions/ → BEATRICE → ID field
```

### Client ID Format
```
123456789-abc123def456.apps.googleusercontent.com
```

### Redirect URI Format
```
https://[EXTENSION_ID].chromiumapp.org/
```

### Code Location
```
extension/sidepanel.js
Line ~11: const GOOGLE_CLIENT_ID = '...';
```

---

**Need Help?**

1. Check troubleshooting section above
2. Review Chrome extension OAuth documentation
3. Verify all steps completed in order
4. Contact Inquiry Institute support

🐦 **BEATRICE** — *Secure authentication for the classroom producer.*
