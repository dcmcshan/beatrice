# BEATRICE Setup Checklist

Use this checklist to ensure complete setup of BEATRICE with OAuth and GitHub Classroom.

## Pre-Setup

- [ ] Chrome/Chromium browser installed (version 114+)
- [ ] gcloud CLI installed (`brew install google-cloud-sdk`)
- [ ] Google account with Cloud Console access
- [ ] GitHub account with organization access
- [ ] Course repository with `course.yaml` structure

## OAuth Setup

- [ ] Authenticated with gcloud (`gcloud auth login`)
- [ ] Extension loaded in Chrome to get Extension ID
- [ ] Extension ID copied from `chrome://extensions/`
- [ ] Run `./setup-oauth.sh`
- [ ] Provided Extension ID when prompted
- [ ] Provided email address when prompted
- [ ] (Optional) Linked billing account
- [ ] Setup completed successfully
- [ ] `.oauth-config` file created
- [ ] `extension/sidepanel.js` updated with Client ID
- [ ] Run `./test-oauth.sh` - all tests pass

## Extension Installation

- [ ] Opened `chrome://extensions/`
- [ ] Enabled "Developer mode" (top right toggle)
- [ ] Clicked "Load unpacked"
- [ ] Selected `beatrice/extension` directory
- [ ] Extension appears in list with 🐦 icon
- [ ] No errors shown in extension card
- [ ] Extension pinned to toolbar

## Authentication Test

- [ ] Clicked BEATRICE icon in toolbar
- [ ] Side panel opened
- [ ] Clicked "Connect GitHub" button
- [ ] Google Sign-In dialog appeared
- [ ] Signed in with Google account
- [ ] Authorization granted
- [ ] Saw "Signed in as [email]" message
- [ ] No error messages displayed

## GitHub Classroom Setup

- [ ] Navigated to course repository on GitHub
- [ ] BEATRICE detected course repository
- [ ] Clicked "GitHub Classroom" link
- [ ] Classroom panel opened
- [ ] Organizations loaded in dropdown
- [ ] Selected organization
- [ ] Can see assignment creation form

## First Assignment Test

- [ ] Entered assignment title
- [ ] Selected assignment type (Individual/Group)
- [ ] (Optional) Set deadline
- [ ] Clicked "Create Assignment"
- [ ] Assignment created successfully
- [ ] Invitation URL displayed
- [ ] Can copy invitation link

## Chat Integration Test

- [ ] Asked BEATRICE: "Create assignment for Week 1 lab"
- [ ] BEATRICE responded appropriately
- [ ] Classroom panel opened automatically
- [ ] Can interact via natural language

## Verification

- [ ] `.oauth-config` file exists and contains credentials
- [ ] `.oauth-config` is in `.gitignore`
- [ ] Extension code updated (no "YOUR_GOOGLE_CLIENT_ID" placeholder)
- [ ] Can sign in and out successfully
- [ ] Can create assignments
- [ ] Can view submission analysis
- [ ] No console errors in extension

## Documentation Review

- [ ] Read `OAUTH_QUICKSTART.md`
- [ ] Read `CLASSROOM_QUICKSTART.md`
- [ ] Reviewed `extension/AUTH_SETUP.md`
- [ ] Reviewed `extension/CLASSROOM.md`
- [ ] Understand troubleshooting steps

## Security

- [ ] `.oauth-config` added to `.gitignore`
- [ ] Backup files excluded from git
- [ ] No credentials committed to repository
- [ ] OAuth scopes reviewed and minimized
- [ ] Test users configured in Google Cloud Console

## Optional Enhancements

- [ ] Configured voice settings
- [ ] Set up LMS integration
- [ ] Customized rubric templates
- [ ] Added course-specific tools
- [ ] Configured auto-grading workflows

## Troubleshooting (If Needed)

- [ ] Ran `./test-oauth.sh` to diagnose issues
- [ ] Checked Google Cloud Console configuration
- [ ] Verified Extension ID matches in both places
- [ ] Reviewed Chrome extension console for errors
- [ ] Checked `extension/AUTH_SETUP.md` for solutions

## Production Readiness

- [ ] OAuth consent screen configured
- [ ] Test users added
- [ ] Billing account linked (if required)
- [ ] Extension tested with multiple users
- [ ] Documentation reviewed by team
- [ ] Backup and recovery plan in place

## Success Criteria

You should be able to:

- [x] Sign in with Google
- [x] Connect to GitHub
- [x] Open GitHub Classroom panel
- [x] Create assignments
- [x] Monitor submissions
- [x] Get confusion signals
- [x] Generate feedback
- [x] Export evidence

## Next Steps After Setup

### Immediate (Today)
- [ ] Create first assignment
- [ ] Share invitation link with students
- [ ] Test student workflow

### This Week
- [ ] Monitor first submissions
- [ ] Review confusion signals
- [ ] Provide feedback to students
- [ ] Adjust assignment based on signals

### Ongoing
- [ ] Weekly lab creation
- [ ] Regular progress monitoring
- [ ] Outcome coverage tracking
- [ ] Evidence packet generation

## Support Resources

If you encounter issues:

1. **Run diagnostics**: `./test-oauth.sh`
2. **Check documentation**: `extension/AUTH_SETUP.md`
3. **Review console**: Chrome DevTools → Console
4. **Verify configuration**: `cat .oauth-config`
5. **Contact support**: Inquiry Institute

## Completion

- [ ] All checklist items completed
- [ ] Setup verified and tested
- [ ] Ready to use BEATRICE in production
- [ ] Team trained on usage

---

**Setup Date**: _______________

**Completed By**: _______________

**Notes**:
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________

---

🐦 **BEATRICE** — *Setup checklist for the classroom producer.*
