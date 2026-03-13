# OAuth Setup Quick Start

Set up Google OAuth for BEATRICE in 5 minutes using gcloud CLI.

## Prerequisites

```bash
# Install gcloud (macOS)
brew install google-cloud-sdk

# Or download from:
# https://cloud.google.com/sdk/docs/install
```

## One-Command Setup

```bash
./setup-oauth.sh
```

The script will:
1. ✅ Create Google Cloud project
2. ✅ Configure OAuth consent screen
3. ✅ Create OAuth client credentials
4. ✅ Update extension code automatically
5. ✅ Save configuration

## What You'll Need

1. **Extension ID**: Get from `chrome://extensions/`
2. **Email**: Your Google account email
3. **Billing Account**: Optional (free tier available)

## Step-by-Step

### 1. Get Extension ID

```bash
# Open Chrome extensions
open "chrome://extensions/"

# Enable Developer Mode (top right)
# Find BEATRICE → Copy the ID
```

### 2. Run Setup Script

```bash
./setup-oauth.sh
```

Follow the prompts:
- Enter extension ID
- Enter your email
- Confirm configuration
- (Optional) Link billing account

### 3. Reload Extension

```bash
# Open extensions page
open "chrome://extensions/"

# Click reload icon on BEATRICE
```

### 4. Test Authentication

1. Open BEATRICE side panel
2. Click "Connect GitHub"
3. Sign in with Google
4. Success! ✅

## Manual Setup (If Script Fails)

If the automated script doesn't work:

```bash
# Follow web console guide
cat extension/AUTH_SETUP.md
```

Or use the Google Cloud Console:
1. Create project
2. Configure OAuth consent screen
3. Create OAuth client (Chrome extension type)
4. Copy Client ID to `extension/sidepanel.js`

## Troubleshooting

### "gcloud: command not found"

Install gcloud CLI:
```bash
brew install google-cloud-sdk
```

### "User not authenticated"

Login to gcloud:
```bash
gcloud auth login
```

### "Billing account required"

OAuth requires billing (free tier available):
1. Go to https://console.cloud.google.com/billing
2. Create billing account
3. Run script again with billing account ID

### "OAuth brand creation failed"

Your gcloud version may not support this command. Use manual setup:
```bash
cat extension/AUTH_SETUP.md
```

## Configuration File

After setup, configuration is saved to `.oauth-config`:

```bash
# View configuration
cat .oauth-config

# Project ID
PROJECT_ID=beatrice-ext-1234567890

# Extension ID
EXTENSION_ID=abcdefghijklmnopqrstuvwxyz123456

# Client ID
GOOGLE_CLIENT_ID=123456789-abc123.apps.googleusercontent.com
```

## Verify Setup

```bash
# Check project exists
gcloud projects describe $(grep PROJECT_ID .oauth-config | cut -d= -f2)

# Check OAuth client
gcloud iap oauth-clients list --project=$(grep PROJECT_ID .oauth-config | cut -d= -f2)

# Verify extension code updated
grep "GOOGLE_CLIENT_ID" extension/sidepanel.js
```

## Next Steps

After OAuth is configured:

1. **Test Authentication**:
   - Open BEATRICE
   - Click "Connect GitHub"
   - Sign in with Google

2. **Connect GitHub Classroom**:
   ```bash
   cat CLASSROOM_QUICKSTART.md
   ```

3. **Create First Assignment**:
   - Open GitHub Classroom panel
   - Select organization
   - Create assignment

## Resources

- Full setup guide: `extension/AUTH_SETUP.md`
- Classroom integration: `CLASSROOM_QUICKSTART.md`
- Main documentation: `README.md`

## Support

Issues with setup?

1. Check `.oauth-config` file exists
2. Verify extension ID is correct
3. Ensure billing is linked (if required)
4. Try manual setup via web console

---

🐦 **BEATRICE** — *Quick OAuth setup for the classroom producer.*
