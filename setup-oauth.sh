#!/bin/bash
set -e

echo "🐦 BEATRICE OAuth Setup with gcloud"
echo "===================================="
echo ""

# Check if gcloud is installed
if ! command -v gcloud &> /dev/null; then
    echo "❌ gcloud CLI not found."
    echo ""
    echo "Install gcloud:"
    echo "  macOS:  brew install google-cloud-sdk"
    echo "  Other:  https://cloud.google.com/sdk/docs/install"
    echo ""
    exit 1
fi

# Check if user is authenticated
if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" &> /dev/null; then
    echo "🔐 Please authenticate with Google Cloud..."
    gcloud auth login
fi

echo "✅ gcloud CLI ready"
echo ""

# Get extension ID
echo "📋 Step 1: Extension ID"
echo "   Open chrome://extensions/ and copy your BEATRICE extension ID"
echo ""
read -p "Enter your Chrome Extension ID: " EXTENSION_ID

if [ -z "$EXTENSION_ID" ]; then
    echo "❌ Extension ID is required"
    exit 1
fi

# Get user email
read -p "Enter your email address: " USER_EMAIL

if [ -z "$USER_EMAIL" ]; then
    echo "❌ Email is required"
    exit 1
fi

# Generate unique project ID
PROJECT_ID="beatrice-ext-$(date +%s)"

echo ""
echo "📋 Configuration Summary:"
echo "   Extension ID: $EXTENSION_ID"
echo "   Project ID:   $PROJECT_ID"
echo "   Email:        $USER_EMAIL"
echo ""
read -p "Continue? (y/n) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Setup cancelled"
    exit 1
fi

# Create project
echo ""
echo "1️⃣  Creating Google Cloud project..."
gcloud projects create $PROJECT_ID \
  --name="BEATRICE Extension" \
  --set-as-default

echo "✅ Project created: $PROJECT_ID"

# Check for billing account
echo ""
echo "2️⃣  Checking billing accounts..."
BILLING_ACCOUNTS=$(gcloud billing accounts list --format="value(name)" 2>/dev/null || echo "")

if [ -z "$BILLING_ACCOUNTS" ]; then
    echo "⚠️  No billing accounts found."
    echo "   OAuth requires a billing account (free tier available)"
    echo "   Set up billing at: https://console.cloud.google.com/billing"
    echo ""
    read -p "Enter billing account ID (or press Enter to skip): " BILLING_ACCOUNT
else
    echo "Available billing accounts:"
    gcloud billing accounts list
    echo ""
    read -p "Enter billing account ID: " BILLING_ACCOUNT
fi

if [ ! -z "$BILLING_ACCOUNT" ]; then
    echo "   Linking billing account..."
    gcloud billing projects link $PROJECT_ID \
      --billing-account=$BILLING_ACCOUNT
    echo "✅ Billing linked"
else
    echo "⚠️  Skipping billing (you'll need to add it later)"
fi

# Enable APIs
echo ""
echo "3️⃣  Enabling required APIs..."
gcloud services enable identitytoolkit.googleapis.com --project=$PROJECT_ID
gcloud services enable iam.googleapis.com --project=$PROJECT_ID
echo "✅ APIs enabled"

# Create OAuth brand
echo ""
echo "4️⃣  Creating OAuth consent screen..."

# Note: gcloud iap oauth-brands may not be available in all gcloud versions
# Fallback to manual instructions if command fails
if gcloud iap oauth-brands create \
  --application_title="BEATRICE" \
  --support_email="$USER_EMAIL" \
  --project=$PROJECT_ID 2>/dev/null; then
    
    BRAND_NAME=$(gcloud iap oauth-brands list --project=$PROJECT_ID --format="value(name)")
    echo "✅ OAuth brand created: $BRAND_NAME"
    
    # Create OAuth client
    echo ""
    echo "5️⃣  Creating OAuth client..."
    
    if gcloud iap oauth-clients create $BRAND_NAME \
      --display_name="BEATRICE Extension" 2>/dev/null; then
        
        CLIENT_ID=$(gcloud iap oauth-clients list $BRAND_NAME \
          --format="value(name)" | head -1)
        
        GOOGLE_CLIENT_ID=$(gcloud iap oauth-clients describe $CLIENT_ID \
          --format="value(name)" | awk -F'/' '{print $NF}')
        
        echo "✅ OAuth client created"
        echo ""
        echo "📝 Your Google Client ID:"
        echo "   $GOOGLE_CLIENT_ID"
        
        # Update extension code
        echo ""
        echo "6️⃣  Updating extension code..."
        if [ -f "extension/sidepanel.js" ]; then
            # Create backup
            cp extension/sidepanel.js extension/sidepanel.js.bak
            
            # Update client ID
            sed -i.tmp "s/YOUR_GOOGLE_CLIENT_ID\.apps\.googleusercontent\.com/$GOOGLE_CLIENT_ID/" extension/sidepanel.js
            rm extension/sidepanel.js.tmp 2>/dev/null || true
            
            echo "✅ Updated extension/sidepanel.js"
            echo "   (Backup saved as sidepanel.js.bak)"
        else
            echo "⚠️  Could not find extension/sidepanel.js"
            echo "   Please manually update GOOGLE_CLIENT_ID to:"
            echo "   $GOOGLE_CLIENT_ID"
        fi
        
        # Success summary
        echo ""
        echo "🎉 Setup Complete!"
        echo ""
        echo "Next steps:"
        echo "  1. Go to chrome://extensions/"
        echo "  2. Find BEATRICE and click the reload icon"
        echo "  3. Open BEATRICE side panel"
        echo "  4. Click 'Connect GitHub' to test authentication"
        echo ""
        echo "Configuration saved:"
        echo "  Project ID:  $PROJECT_ID"
        echo "  Client ID:   $GOOGLE_CLIENT_ID"
        echo ""
        
    else
        echo "⚠️  Could not create OAuth client via gcloud"
        echo "   Please complete setup manually in Google Cloud Console"
        MANUAL_SETUP=true
    fi
    
else
    echo "⚠️  Could not create OAuth brand via gcloud"
    echo "   This command may not be available in your gcloud version"
    MANUAL_SETUP=true
fi

# Manual setup instructions if gcloud commands failed
if [ "$MANUAL_SETUP" = true ]; then
    echo ""
    echo "📖 Manual Setup Required"
    echo "========================"
    echo ""
    echo "Complete these steps in Google Cloud Console:"
    echo ""
    echo "1. Go to: https://console.cloud.google.com/apis/credentials?project=$PROJECT_ID"
    echo ""
    echo "2. Configure OAuth Consent Screen:"
    echo "   - Click 'OAuth consent screen'"
    echo "   - User Type: External"
    echo "   - App name: BEATRICE"
    echo "   - User support email: $USER_EMAIL"
    echo "   - Developer contact: $USER_EMAIL"
    echo "   - Scopes: openid, email, profile"
    echo ""
    echo "3. Create OAuth Client:"
    echo "   - Click 'Credentials' → 'Create Credentials' → 'OAuth client ID'"
    echo "   - Application type: Chrome extension"
    echo "   - Name: BEATRICE Extension"
    echo "   - Item ID: $EXTENSION_ID"
    echo ""
    echo "4. Copy the Client ID and update extension/sidepanel.js:"
    echo "   const GOOGLE_CLIENT_ID = 'YOUR_CLIENT_ID_HERE';"
    echo ""
    echo "See extension/AUTH_SETUP.md for detailed instructions"
    echo ""
fi

# Save configuration
echo ""
echo "💾 Saving configuration..."
cat > .oauth-config << EOF
# BEATRICE OAuth Configuration
# Generated: $(date)

PROJECT_ID=$PROJECT_ID
EXTENSION_ID=$EXTENSION_ID
USER_EMAIL=$USER_EMAIL
${GOOGLE_CLIENT_ID:+GOOGLE_CLIENT_ID=$GOOGLE_CLIENT_ID}

# To view in Google Cloud Console:
# https://console.cloud.google.com/apis/credentials?project=$PROJECT_ID
EOF

echo "✅ Configuration saved to .oauth-config"
echo ""
