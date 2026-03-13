#!/bin/bash

echo "🧪 BEATRICE OAuth Configuration Test"
echo "====================================="
echo ""

# Check if config file exists
if [ ! -f ".oauth-config" ]; then
    echo "❌ No .oauth-config file found"
    echo "   Run ./setup-oauth.sh first"
    exit 1
fi

echo "✅ Configuration file found"
echo ""

# Load configuration
source .oauth-config

# Test 1: Check project exists
echo "Test 1: Google Cloud Project"
echo "----------------------------"
if gcloud projects describe $PROJECT_ID &> /dev/null; then
    echo "✅ Project exists: $PROJECT_ID"
else
    echo "❌ Project not found: $PROJECT_ID"
    exit 1
fi
echo ""

# Test 2: Check extension code updated
echo "Test 2: Extension Code"
echo "----------------------"
if [ -f "extension/sidepanel.js" ]; then
    if grep -q "YOUR_GOOGLE_CLIENT_ID" extension/sidepanel.js; then
        echo "❌ Client ID not updated in extension/sidepanel.js"
        echo "   Still contains placeholder: YOUR_GOOGLE_CLIENT_ID"
        exit 1
    else
        CURRENT_CLIENT_ID=$(grep "const GOOGLE_CLIENT_ID" extension/sidepanel.js | cut -d"'" -f2)
        echo "✅ Client ID configured: $CURRENT_CLIENT_ID"
    fi
else
    echo "❌ extension/sidepanel.js not found"
    exit 1
fi
echo ""

# Test 3: Check OAuth client exists
echo "Test 3: OAuth Client"
echo "--------------------"
if [ ! -z "$GOOGLE_CLIENT_ID" ]; then
    echo "✅ Client ID in config: $GOOGLE_CLIENT_ID"
    
    # Try to verify it exists in GCP
    BRAND_NAME=$(gcloud iap oauth-brands list --project=$PROJECT_ID --format="value(name)" 2>/dev/null || echo "")
    if [ ! -z "$BRAND_NAME" ]; then
        echo "✅ OAuth brand exists"
        
        CLIENT_COUNT=$(gcloud iap oauth-clients list $BRAND_NAME --format="value(name)" 2>/dev/null | wc -l)
        if [ $CLIENT_COUNT -gt 0 ]; then
            echo "✅ OAuth client exists ($CLIENT_COUNT client(s))"
        else
            echo "⚠️  No OAuth clients found"
        fi
    else
        echo "⚠️  Could not verify OAuth brand (may require manual check)"
    fi
else
    echo "⚠️  No GOOGLE_CLIENT_ID in config"
    echo "   OAuth client may need to be created manually"
fi
echo ""

# Test 4: Check extension ID format
echo "Test 4: Extension ID Format"
echo "---------------------------"
if [[ $EXTENSION_ID =~ ^[a-z]{32}$ ]]; then
    echo "✅ Extension ID format valid: $EXTENSION_ID"
else
    echo "⚠️  Extension ID format unusual: $EXTENSION_ID"
    echo "   Should be 32 lowercase letters"
fi
echo ""

# Test 5: Check manifest.json
echo "Test 5: Extension Manifest"
echo "--------------------------"
if [ -f "extension/manifest.json" ]; then
    if grep -q '"identity"' extension/manifest.json; then
        echo "✅ Identity permission present in manifest.json"
    else
        echo "❌ Identity permission missing from manifest.json"
        echo "   Add '\"identity\"' to permissions array"
        exit 1
    fi
else
    echo "❌ extension/manifest.json not found"
    exit 1
fi
echo ""

# Summary
echo "📊 Test Summary"
echo "==============="
echo ""
echo "Configuration:"
echo "  Project ID:   $PROJECT_ID"
echo "  Extension ID: $EXTENSION_ID"
echo "  Client ID:    ${GOOGLE_CLIENT_ID:-Not set}"
echo "  User Email:   $USER_EMAIL"
echo ""

# Check if all tests passed
if [ $? -eq 0 ]; then
    echo "✅ All tests passed!"
    echo ""
    echo "Next steps:"
    echo "  1. Go to chrome://extensions/"
    echo "  2. Reload BEATRICE extension"
    echo "  3. Open BEATRICE side panel"
    echo "  4. Click 'Connect GitHub'"
    echo "  5. Sign in with Google"
    echo ""
    echo "If authentication fails, check:"
    echo "  - Extension ID matches in Google Cloud Console"
    echo "  - OAuth consent screen is configured"
    echo "  - You're added as a test user (if in testing mode)"
    echo ""
else
    echo "❌ Some tests failed"
    echo ""
    echo "Troubleshooting:"
    echo "  1. Run ./setup-oauth.sh again"
    echo "  2. Check extension/AUTH_SETUP.md for manual setup"
    echo "  3. Verify configuration in Google Cloud Console:"
    echo "     https://console.cloud.google.com/apis/credentials?project=$PROJECT_ID"
    echo ""
fi
