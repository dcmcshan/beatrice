/**
 * BEATRICE Side Panel — Instructor Orchestrator
 * Adapted from SAMWISE architecture for course repository management
 */

(function () {
  'use strict';

  const BEATRICE_APP_URL = 'https://beatrice.inquiry.institute';
  const SUPABASE_CHAT_URL = 'https://pexbjquuvlrzsjibmeqn.supabase.co/functions/v1/beatrice-chat';
  // NOTE: This client ID needs to be configured in Google Cloud Console
  // See AUTH_SETUP.md for instructions
  const GOOGLE_CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com';
  const LOG_PREFIX = '[BEATRICE]';

  /** Get app URL from settings */
  async function getAppUrl() {
    const stored = await chrome.storage.local.get(['beatriceAppUrl']);
    return (stored.beatriceAppUrl || BEATRICE_APP_URL).replace(/\/$/, '');
  }

  function log(level, ...args) {
    const fn = level === 'error' ? console.error : console.log;
    fn(LOG_PREFIX, ...args);
  }

  /** Get Google ID token for authentication */
  function getGoogleIdToken() {
    // Check if client ID is configured
    if (GOOGLE_CLIENT_ID === 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com') {
      return Promise.reject(new Error(
        'Google OAuth not configured. Please set up OAuth credentials in Google Cloud Console. See AUTH_SETUP.md for instructions.'
      ));
    }
    
    const redirectUri = `https://${chrome.runtime.id}.chromiumapp.org/`;
    const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)))
      .map((b) => b.toString(16).padStart(2, '0')).join('');
    const params = new URLSearchParams({
      client_id: GOOGLE_CLIENT_ID,
      redirect_uri: redirectUri,
      response_type: 'id_token',
      scope: 'openid email profile',
      nonce,
    });
    const url = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    
    return new Promise((resolve, reject) => {
      if (!chrome.identity?.launchWebAuthFlow) {
        reject(new Error('Sign in with Google is not available'));
        return;
      }
      chrome.identity.launchWebAuthFlow({ url, interactive: true }, (callbackUrl) => {
        if (chrome.runtime.lastError) {
          const errorMsg = chrome.runtime.lastError.message;
          if (errorMsg.includes('OAuth2') || errorMsg.includes('invalid_client')) {
            reject(new Error(
              'OAuth configuration error. Please verify your Google Client ID is correct and the extension ID is authorized. See AUTH_SETUP.md'
            ));
          } else {
            reject(new Error(errorMsg));
          }
          return;
        }
        if (!callbackUrl) {
          reject(new Error('Sign-in was cancelled'));
          return;
        }
        const hash = new URL(callbackUrl).hash.slice(1);
        const search = new URLSearchParams(hash);
        const idToken = search.get('id_token');
        if (!idToken) reject(new Error('No token returned'));
        else resolve(idToken);
      });
    });
  }

  /** Get cached session or request new Google token */
  async function getAuthToken() {
    try {
      const stored = await chrome.storage.local.get(['beatriceAuthToken', 'beatriceUserEmail']);
      if (stored.beatriceAuthToken) {
        return { token: stored.beatriceAuthToken, email: stored.beatriceUserEmail };
      }
      
      // Request new token
      const idToken = await getGoogleIdToken();
      
      // Decode token to get email (simple base64 decode, no verification needed)
      const payload = JSON.parse(atob(idToken.split('.')[1]));
      const email = payload.email;
      
      // Cache token and email
      await chrome.storage.local.set({
        beatriceAuthToken: idToken,
        beatriceUserEmail: email
      });
      
      return { token: idToken, email };
    } catch (error) {
      log('error', 'Auth error:', error);
      return { token: null, email: null };
    }
  }

  /** Sign in with Google */
  async function doGoogleSignIn() {
    try {
      showStatus('Signing in with Google...');
      const { token, email } = await getAuthToken();
      
      if (token && email) {
        showStatus(`Signed in as ${email}`);
        await checkConnection();
        return true;
      } else {
        showStatus('Sign-in failed');
        return false;
      }
    } catch (error) {
      log('error', 'Sign-in error:', error);
      showStatus('Sign-in error: ' + error.message);
      return false;
    }
  }

  /** Sign out */
  async function signOut() {
    await chrome.storage.local.remove(['beatriceAuthToken', 'beatriceUserEmail', 'beatriceGithubToken']);
    showStatus('Signed out');
    await checkConnection();
  }

  // DOM Elements
  const welcome = document.getElementById('welcome');
  const messages = document.getElementById('messages');
  const inputForm = document.getElementById('inputForm');
  const input = document.getElementById('input');
  const sendBtn = document.getElementById('sendBtn');
  const modeSelector = document.getElementById('modeSelector');

  // State
  let currentMode = 'planning';
  let conversationHistory = [];
  let snapshotDataUrl = null;
  let pageSource = null;
  let courseRepo = null;
  let codespaceContext = null;
  let assignmentContext = null;

  /** Markdown to HTML converter */
  function markdownToHtml(text) {
    if (!text || !text.trim()) return '';
    let html = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    
    // Code blocks
    html = html.replace(/```([\s\S]*?)```/g, (_, code) => {
      const escaped = code.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
      return '<pre><code>' + escaped + '</code></pre>';
    });
    
    html = html.replace(/\n/g, '<br>');
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');
    
    return html;
  }

  /** Add message to chat */
  function addMessage(role, content) {
    if (welcome && welcome.style.display !== 'none') {
      welcome.style.display = 'none';
    }

    const messageEl = document.createElement('div');
    messageEl.className = `message message-${role}`;
    
    const html = role === 'assistant' ? markdownToHtml(content) : content;
    messageEl.innerHTML = html;
    
    messages.appendChild(messageEl);
    messages.scrollTop = messages.scrollHeight;

    return messageEl;
  }

  /** Show status message */
  function showStatus(text, duration = 3000) {
    const statusEl = document.getElementById('statusMessage');
    if (!statusEl) return;
    
    statusEl.textContent = text;
    statusEl.hidden = false;
    
    setTimeout(() => {
      statusEl.hidden = true;
    }, duration);
  }

  /** Send message to chat API */
  async function sendChat(userMessage) {
    conversationHistory.push({
      role: 'user',
      content: userMessage
    });

    // Build system prompt with context
    let contextInfo = '';
    
    if (codespaceContext && codespaceContext.isCodespace) {
      contextInfo += `\nEnvironment: GitHub Codespace`;
      if (codespaceContext.repository) {
        contextInfo += ` (${codespaceContext.repository})`;
      }
    }
    
    if (assignmentContext && assignmentContext.summary) {
      contextInfo += `\n\nCurrent Assignment Context:\n${assignmentContext.summary}`;
    }

    const systemPrompt = `You are BEATRICE (Benchmarking & Evidence Assistant for Teaching, Rubrics, Instructional Curriculum & Export).

You are an instructor-side orchestrator. Be calm, structured, professional. Provide brief suggestions, not monologues. Use measured language.

Current mode: ${currentMode}${contextInfo}

Voice characteristics: Rate 90%, pitch -2%, 400ms pauses between statements.

Examples:
- "82% completion rate. Lab 2 difficulty index: moderate. Recommend small clarification in Step 3."
- "Outcome 3 has no summative assessment artifact. Would you like to review where it should appear?"

Keep responses concise and actionable.`;

    const payload = {
      messages: [
        { role: 'system', content: systemPrompt },
        ...conversationHistory
      ],
      max_tokens: 1024
    };

    try {
      // Get auth token
      const { token } = await getAuthToken();
      
      if (!token) {
        throw new Error('Not authenticated. Please sign in with Google.');
      }

      // Call Supabase Edge Function
      const response = await fetch(SUPABASE_CHAT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
          'X-Google-ID-Token': token
        },
        body: JSON.stringify(payload)
      });

      if (response.status === 401) {
        // Token expired, clear cache and prompt sign-in
        await chrome.storage.local.remove(['beatriceAuthToken', 'beatriceUserEmail']);
        throw new Error('Session expired. Please sign in again.');
      }

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      const assistantMessage = data.content || data.message || 'No response';

      conversationHistory.push({
        role: 'assistant',
        content: assistantMessage
      });

      return assistantMessage;
    } catch (error) {
      log('error', 'Chat API error:', error);
      
      if (error.message.includes('Not authenticated') || error.message.includes('Session expired')) {
        return error.message + ' Click "Connect GitHub" to sign in.';
      }
      
      return 'Connection error: ' + error.message;
    }
  }

  /** Handle form submission */
  async function handleSubmit(e) {
    e.preventDefault();
    
    const text = input.value.trim();
    if (!text) return;

    // Add user message
    addMessage('user', text);
    input.value = '';
    input.style.height = 'auto';

    // Show loading
    const loadingEl = addMessage('assistant', '...');

    try {
      const response = await sendChat(text);
      loadingEl.remove();
      addMessage('assistant', response);
    } catch (error) {
      loadingEl.remove();
      addMessage('assistant', 'Error: ' + error.message);
    }
  }

  /** Handle mode switching */
  function switchMode(mode) {
    currentMode = mode;
    
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });

    showStatus(`Switched to ${mode} mode`);
  }

  /** Extract lecture/exercise notes from page */
  async function extractNotes() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) return;

      showStatus('Extracting notes from page...');

      // Inject content script if needed
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js']
      });

      // Extract structured content from the page
      const [result] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const extractedNotes = {
            title: document.title,
            url: window.location.href,
            sections: []
          };

          // Try to identify lecture/exercise structure
          // Look for common patterns in educational content
          
          // Extract main heading
          const mainHeading = document.querySelector('h1');
          if (mainHeading) {
            extractedNotes.title = mainHeading.textContent.trim();
          }

          // Extract assignment/lecture metadata
          const metadata = {};
          
          // Look for common metadata patterns
          const metaPatterns = [
            { key: 'week', selectors: ['[class*="week"]', '[id*="week"]'] },
            { key: 'topic', selectors: ['[class*="topic"]', '[id*="topic"]'] },
            { key: 'due', selectors: ['[class*="due"]', '[class*="deadline"]'] },
            { key: 'points', selectors: ['[class*="points"]', '[class*="score"]'] }
          ];

          metaPatterns.forEach(({ key, selectors }) => {
            for (const selector of selectors) {
              const el = document.querySelector(selector);
              if (el) {
                metadata[key] = el.textContent.trim();
                break;
              }
            }
          });

          extractedNotes.metadata = metadata;

          // Extract sections (h2, h3 with content)
          const headings = document.querySelectorAll('h2, h3');
          headings.forEach(heading => {
            const section = {
              level: heading.tagName.toLowerCase(),
              title: heading.textContent.trim(),
              content: []
            };

            // Get content until next heading
            let nextEl = heading.nextElementSibling;
            while (nextEl && !['H1', 'H2', 'H3'].includes(nextEl.tagName)) {
              if (nextEl.tagName === 'P') {
                section.content.push({
                  type: 'paragraph',
                  text: nextEl.textContent.trim()
                });
              } else if (nextEl.tagName === 'UL' || nextEl.tagName === 'OL') {
                const items = Array.from(nextEl.querySelectorAll('li')).map(li => li.textContent.trim());
                section.content.push({
                  type: nextEl.tagName.toLowerCase(),
                  items
                });
              } else if (nextEl.tagName === 'PRE' || nextEl.querySelector('code')) {
                section.content.push({
                  type: 'code',
                  text: nextEl.textContent.trim()
                });
              }
              nextEl = nextEl.nextElementSibling;
            }

            if (section.content.length > 0) {
              extractedNotes.sections.push(section);
            }
          });

          // If no sections found, try to extract main content
          if (extractedNotes.sections.length === 0) {
            const mainContent = document.querySelector('main, article, [role="main"], .content, #content');
            if (mainContent) {
              const paragraphs = mainContent.querySelectorAll('p');
              if (paragraphs.length > 0) {
                extractedNotes.sections.push({
                  level: 'h2',
                  title: 'Overview',
                  content: Array.from(paragraphs).slice(0, 5).map(p => ({
                    type: 'paragraph',
                    text: p.textContent.trim()
                  }))
                });
              }
            }
          }

          return extractedNotes;
        }
      });

      const notes = result.result;

      // Display notes in the panel
      displayNotes(notes);

      showStatus('Notes extracted successfully');
    } catch (error) {
      log('error', 'Extract notes error:', error);
      showStatus('Failed to extract notes');
    }
  }

  /** Display extracted notes */
  function displayNotes(notes) {
    const previewWrap = document.getElementById('previewsWrap');
    const notesPreview = document.getElementById('notesPreview');
    const notesContent = document.getElementById('notesContent');

    if (!previewWrap || !notesPreview || !notesContent) return;

    // Build notes HTML
    let html = '';

    // Add metadata if available
    if (notes.metadata && Object.keys(notes.metadata).length > 0) {
      html += '<div class="notes-meta">';
      for (const [key, value] of Object.entries(notes.metadata)) {
        if (value) {
          html += `<div class="notes-meta-item"><span class="notes-meta-label">${key}:</span><span>${value}</span></div>`;
        }
      }
      html += '</div>';
    }

    // Add sections
    notes.sections.forEach(section => {
      html += '<div class="notes-section">';
      html += `<${section.level}>${section.title}</${section.level}>`;
      
      section.content.forEach(item => {
        if (item.type === 'paragraph') {
          html += `<p>${item.text}</p>`;
        } else if (item.type === 'ul') {
          html += '<ul>';
          item.items.forEach(li => {
            html += `<li>${li}</li>`;
          });
          html += '</ul>';
        } else if (item.type === 'ol') {
          html += '<ol>';
          item.items.forEach(li => {
            html += `<li>${li}</li>`;
          });
          html += '</ol>';
        } else if (item.type === 'code') {
          html += `<pre><code>${item.text}</code></pre>`;
        }
      });
      
      html += '</div>';
    });

    if (html === '') {
      html = '<p style="color: var(--beatrice-silver); font-style: italic;">No structured notes found on this page.</p>';
    }

    notesContent.innerHTML = html;
    previewWrap.hidden = false;
    notesPreview.hidden = false;
  }

  /** Close notes preview */
  function closeNotes() {
    const notesPreview = document.getElementById('notesPreview');
    if (notesPreview) {
      notesPreview.hidden = true;
    }
    
    // Hide preview wrap if all previews are hidden
    const previewWrap = document.getElementById('previewsWrap');
    const snapshotPreview = document.getElementById('snapshotPreview');
    const sourcePreview = document.getElementById('sourcePreview');
    
    if (previewWrap && snapshotPreview?.hidden && sourcePreview?.hidden && notesPreview?.hidden) {
      previewWrap.hidden = true;
    }
  }

  /** Take page snapshot */
  async function takeSnapshot() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) return;

      const dataUrl = await chrome.tabs.captureVisibleTab(null, {
        format: 'png',
        quality: 85
      });

      snapshotDataUrl = dataUrl;
      
      const previewWrap = document.getElementById('previewsWrap');
      const snapshotPreview = document.getElementById('snapshotPreview');
      const snapshotThumb = document.getElementById('snapshotThumb');
      const snapshotMeta = document.getElementById('snapshotMeta');

      if (previewWrap && snapshotPreview && snapshotThumb && snapshotMeta) {
        previewWrap.hidden = false;
        snapshotPreview.hidden = false;
        snapshotThumb.src = dataUrl;
        snapshotMeta.textContent = `${tab.title} — ${new Date().toLocaleTimeString()}`;
      }

      showStatus('Snapshot captured');
    } catch (error) {
      log('error', 'Snapshot error:', error);
      showStatus('Failed to capture snapshot');
    }
  }

  /** Include page source */
  async function includePageSource() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) return;

      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content.js']
      });

      const [result] = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => ({
          title: document.title,
          url: window.location.href,
          excerpt: document.body.innerText.slice(0, 2000)
        })
      });

      pageSource = result.result;

      const previewWrap = document.getElementById('previewsWrap');
      const sourcePreview = document.getElementById('sourcePreview');
      const sourceMeta = document.getElementById('sourceMeta');

      if (previewWrap && sourcePreview && sourceMeta) {
        previewWrap.hidden = false;
        sourcePreview.hidden = false;
        sourceMeta.textContent = `${pageSource.title} — ${pageSource.url}`;
      }

      showStatus('Page source included');
    } catch (error) {
      log('error', 'Page source error:', error);
      showStatus('Failed to capture page source');
    }
  }

  /** Connect with GitHub (uses Google Sign-In first) */
  async function connectGitHub() {
    try {
      // First ensure Google auth
      const { token, email } = await getAuthToken();
      
      if (!token) {
        showStatus('Please sign in with Google first');
        return;
      }

      showStatus('Connecting to GitHub...');
      
      // TODO: Use inquiry.institute backend to exchange Google token for GitHub access
      const appUrl = await getAppUrl();
      const response = await fetch(`${appUrl}/api/auth/github`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        await chrome.storage.local.set({ beatriceGithubToken: data.github_token });
        showStatus('GitHub connected');
      } else {
        showStatus('GitHub connection pending backend');
      }
      
      await checkConnection();
    } catch (error) {
      log('error', 'GitHub connection error:', error);
      showStatus('GitHub connection: ' + error.message);
    }
  }

  /** Check repository connection */
  async function checkConnection() {
    const connectionStatus = document.getElementById('connectionStatus');
    const connectionActions = document.getElementById('connectionActions');
    const repoGreeting = document.getElementById('repoGreeting');
    
    if (!connectionStatus) return;

    try {
      const stored = await chrome.storage.local.get([
        'beatriceUserEmail',
        'beatriceAuthToken',
        'courseRepoUrl',
        'beatriceGithubToken'
      ]);
      
      if (stored.beatriceUserEmail) {
        connectionStatus.textContent = `Signed in as ${stored.beatriceUserEmail}`;
        connectionStatus.className = 'repo-status connected';
        
        if (repoGreeting) {
          repoGreeting.textContent = `Good morning.`;
          repoGreeting.hidden = false;
        }
        
        if (stored.courseRepoUrl) {
          connectionStatus.textContent += ` · ${stored.courseRepoUrl}`;
        }
      } else {
        connectionStatus.textContent = 'Not connected';
        connectionStatus.className = 'repo-status';
        
        if (repoGreeting) {
          repoGreeting.hidden = true;
        }
      }
      
      // Check for Codespace context
      await detectCodespaceContext();
    } catch (error) {
      log('error', 'Connection check error:', error);
      connectionStatus.textContent = 'Connection check failed';
    }
  }

  /** Detect if running in GitHub Codespace and load context */
  async function detectCodespaceContext() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab?.id) return;

      // Check if current tab is a Codespace
      const url = new URL(tab.url);
      const hostname = url.hostname;
      
      if (hostname.includes('github.dev') || hostname.includes('githubpreview.dev')) {
        codespaceContext = {
          isCodespace: true,
          url: tab.url,
          hostname: hostname
        };
        
        // Try to extract repository info from URL or page
        await extractRepositoryInfo(tab.id);
        
        // Load assignment context if we have repo info
        if (codespaceContext.owner && codespaceContext.repo) {
          await loadAssignmentContext();
        }
        
        // Update UI to show Codespace status
        showCodespaceStatus();
      } else {
        codespaceContext = null;
        assignmentContext = null;
      }
    } catch (error) {
      log('error', 'Codespace detection error:', error);
    }
  }

  /** Extract repository information from Codespace */
  async function extractRepositoryInfo(tabId) {
    try {
      // Inject content script to extract repo info from page
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ['content.js']
      });

      const [result] = await chrome.scripting.executeScript({
        target: { tabId },
        func: () => {
          // Try to find repository info in the page
          // GitHub Codespaces typically show repo info in the UI
          
          // Check for repo info in meta tags
          const repoMeta = document.querySelector('meta[name="octolytics-dimension-repository_nwo"]');
          if (repoMeta) {
            const [owner, repo] = repoMeta.content.split('/');
            return { owner, repo, repository: repoMeta.content };
          }
          
          // Try to extract from page title or breadcrumbs
          const title = document.title;
          const match = title.match(/([^\/]+)\/([^\/\s]+)/);
          if (match) {
            return {
              owner: match[1],
              repo: match[2],
              repository: `${match[1]}/${match[2]}`
            };
          }
          
          return null;
        }
      });

      if (result?.result) {
        codespaceContext = {
          ...codespaceContext,
          ...result.result
        };
      }
    } catch (error) {
      log('error', 'Repository extraction error:', error);
    }
  }

  /** Load assignment context from repository */
  async function loadAssignmentContext() {
    try {
      const stored = await chrome.storage.local.get(['beatriceGithubToken']);
      if (!stored.beatriceGithubToken) {
        log('log', 'No GitHub token available for assignment context');
        return;
      }

      if (!codespaceContext?.owner || !codespaceContext?.repo) {
        log('log', 'No repository info available');
        return;
      }

      showStatus('Loading assignment context...');

      // Use background script to fetch assignment info
      const response = await chrome.runtime.sendMessage({
        type: 'GET_ASSIGNMENT_CONTEXT',
        payload: {
          token: stored.beatriceGithubToken,
          owner: codespaceContext.owner,
          repo: codespaceContext.repo
        }
      });

      if (response.success) {
        assignmentContext = response.context;
        showStatus('Assignment context loaded');
        
        // Update UI to show assignment info
        displayAssignmentInfo();
      } else {
        log('error', 'Failed to load assignment context:', response.error);
      }
    } catch (error) {
      log('error', 'Assignment context loading error:', error);
    }
  }

  /** Show Codespace status in UI */
  function showCodespaceStatus() {
    const connectionStatus = document.getElementById('connectionStatus');
    if (!connectionStatus) return;
    
    if (codespaceContext && codespaceContext.isCodespace) {
      const repoText = codespaceContext.repository 
        ? ` · Codespace: ${codespaceContext.repository}`
        : ' · GitHub Codespace';
      
      connectionStatus.textContent += repoText;
      connectionStatus.className = 'repo-status connected codespace';
    }
  }

  /** Display assignment information */
  function displayAssignmentInfo() {
    if (!assignmentContext || !assignmentContext.parsed?.assignment) return;
    
    const assignment = assignmentContext.parsed.assignment;
    
    // Add assignment info to welcome section or create a dedicated section
    const welcome = document.getElementById('welcome');
    if (welcome && assignment.title) {
      const assignmentBanner = document.createElement('div');
      assignmentBanner.className = 'assignment-banner';
      assignmentBanner.innerHTML = `
        <div class="assignment-title">${assignment.title}</div>
        ${assignment.deadline ? `<div class="assignment-deadline">Due: ${assignment.deadline}</div>` : ''}
        ${assignment.points ? `<div class="assignment-points">${assignment.points} points</div>` : ''}
      `;
      
      // Insert at top of welcome
      welcome.insertBefore(assignmentBanner, welcome.firstChild);
    }
  }

  /** Refresh assignment context */
  async function refreshAssignmentContext() {
    if (codespaceContext && codespaceContext.owner && codespaceContext.repo) {
      await loadAssignmentContext();
      showStatus('Assignment context refreshed');
    } else {
      showStatus('Not in a Codespace');
    }
  }

  /** Auto-resize textarea */
  function autoResizeTextarea() {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 150) + 'px';
  }

  /** Initialize */
  async function init() {
    // Event listeners
    inputForm.addEventListener('submit', handleSubmit);
    input.addEventListener('input', autoResizeTextarea);
    
    // Enter to send (Shift+Enter for new line)
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit(e);
      }
    });

    // Toolbar buttons
    document.getElementById('extractNotes')?.addEventListener('click', extractNotes);
    document.getElementById('takeSnapshot')?.addEventListener('click', takeSnapshot);
    document.getElementById('includePageSource')?.addEventListener('click', includePageSource);
    document.getElementById('githubConnectBtn')?.addEventListener('click', doGoogleSignIn);
    document.getElementById('connectWithGitHub')?.addEventListener('click', connectGitHub);
    document.getElementById('refreshConnection')?.addEventListener('click', async (e) => {
      e.preventDefault();
      await signOut();
    });
    document.getElementById('refreshAssignment')?.addEventListener('click', async (e) => {
      e.preventDefault();
      await refreshAssignmentContext();
    });
    document.getElementById('reloadExtension')?.addEventListener('click', (e) => {
      e.preventDefault();
      chrome.runtime.reload();
    });
    document.getElementById('openSettingsLink')?.addEventListener('click', (e) => {
      e.preventDefault();
      chrome.runtime.openOptionsPage();
    });

    // Notes close button
    document.getElementById('closeNotes')?.addEventListener('click', closeNotes);

    // Mode buttons
    document.querySelectorAll('.mode-btn').forEach(btn => {
      btn.addEventListener('click', () => switchMode(btn.dataset.mode));
    });

    // Voice toggle
    document.getElementById('voiceToggle')?.addEventListener('click', () => {
      showStatus('Voice toggle (coming soon)');
    });

    // GitHub Classroom handlers
    initClassroomHandlers();

    // Check connection status
    await checkConnection();

    log('log', 'BEATRICE initialized');
  }

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();


  // GitHub Classroom Integration

  /** Initialize classroom handlers */
  function initClassroomHandlers() {
    // Add classroom button to toolbar or mode selector
    const classroomBtn = document.createElement('button');
    classroomBtn.className = 'quick-action-btn';
    classroomBtn.textContent = 'GitHub Classroom';
    classroomBtn.title = 'Open GitHub Classroom panel';
    classroomBtn.addEventListener('click', openClassroomPanel);
    
    // Add to repo actions
    const connectionActions = document.getElementById('connectionActions');
    if (connectionActions) {
      const classroomLink = document.createElement('a');
      classroomLink.href = '#';
      classroomLink.className = 'repo-settings-link';
      classroomLink.textContent = 'GitHub Classroom';
      classroomLink.addEventListener('click', (e) => {
        e.preventDefault();
        openClassroomPanel();
      });
      connectionActions.appendChild(classroomLink);
    }

    // Classroom panel handlers
    document.getElementById('closeClassroomPanel')?.addEventListener('click', closeClassroomPanel);
    document.getElementById('createAssignmentBtn')?.addEventListener('click', handleCreateAssignment);
    document.getElementById('analyzeAssignmentBtn')?.addEventListener('click', handleAnalyzeAssignment);
  }

  /** Open classroom panel */
  async function openClassroomPanel() {
    const panel = document.getElementById('classroomPanel');
    if (!panel) return;

    panel.hidden = false;

    // Load organizations
    try {
      const stored = await chrome.storage.local.get(['beatriceGithubToken']);
      if (!stored.beatriceGithubToken) {
        showStatus('Please connect GitHub first');
        return;
      }

      const response = await chrome.runtime.sendMessage({
        type: 'GET_CLASSROOM_ORGS',
        payload: { token: stored.beatriceGithubToken }
      });

      if (response.success) {
        const orgSelect = document.getElementById('classroomOrg');
        if (orgSelect) {
          orgSelect.innerHTML = '<option value="">Select organization...</option>';
          response.organizations.forEach(org => {
            const option = document.createElement('option');
            option.value = org.login;
            option.textContent = org.name;
            orgSelect.appendChild(option);
          });
        }
      }
    } catch (error) {
      log('error', 'Failed to load organizations:', error);
      showStatus('Failed to load organizations');
    }
  }

  /** Close classroom panel */
  function closeClassroomPanel() {
    const panel = document.getElementById('classroomPanel');
    if (panel) {
      panel.hidden = true;
    }
  }

  /** Handle create assignment */
  async function handleCreateAssignment() {
    try {
      const org = document.getElementById('classroomOrg')?.value;
      const title = document.getElementById('assignmentTitle')?.value;
      const type = document.getElementById('assignmentType')?.value;
      const deadline = document.getElementById('assignmentDeadline')?.value;
      const isPublic = document.getElementById('assignmentPublic')?.checked;
      const feedbackPRs = document.getElementById('assignmentFeedback')?.checked;

      if (!org || !title) {
        showStatus('Please fill in required fields');
        return;
      }

      const stored = await chrome.storage.local.get(['beatriceGithubToken']);
      if (!stored.beatriceGithubToken) {
        showStatus('Please connect GitHub first');
        return;
      }

      showStatus('Creating assignment...');

      const assignmentData = {
        title,
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        type,
        public_repo: isPublic,
        invitations_enabled: true,
        feedback_pull_requests_enabled: feedbackPRs
      };

      if (deadline) {
        assignmentData.deadline = new Date(deadline).toISOString();
      }

      const response = await chrome.runtime.sendMessage({
        type: 'CREATE_CLASSROOM_ASSIGNMENT',
        payload: {
          token: stored.beatriceGithubToken,
          classroomId: org, // Note: This should be classroom ID, not org
          assignmentData
        }
      });

      if (response.success) {
        const resultsDiv = document.getElementById('classroomResults');
        if (resultsDiv) {
          resultsDiv.hidden = false;
          resultsDiv.innerHTML = `
            <h4>Assignment Created</h4>
            <p><strong>${response.assignment.title}</strong></p>
            <p>Invitation URL: <a href="${response.assignment.invitation_link}" target="_blank">${response.assignment.invitation_link}</a></p>
            <p>Share this link with students to accept the assignment.</p>
          `;
        }
        showStatus('Assignment created successfully');
      } else {
        showStatus('Failed to create assignment: ' + response.error);
      }
    } catch (error) {
      log('error', 'Create assignment error:', error);
      showStatus('Error creating assignment');
    }
  }

  /** Handle analyze assignment */
  async function handleAnalyzeAssignment() {
    try {
      // This would need assignment ID input
      showStatus('Analysis feature coming soon');
      
      // Example implementation:
      const stored = await chrome.storage.local.get(['beatriceGithubToken']);
      if (!stored.beatriceGithubToken) {
        showStatus('Please connect GitHub first');
        return;
      }

      // For demo, show sample analysis
      const resultsDiv = document.getElementById('classroomResults');
      if (resultsDiv) {
        resultsDiv.hidden = false;
        resultsDiv.innerHTML = `
          <h4>Assignment Analysis</h4>
          <div class="analysis-grid">
            <div class="analysis-stat">
              <span class="stat-value">24</span>
              <span class="stat-label">Total Students</span>
            </div>
            <div class="analysis-stat">
              <span class="stat-value">18</span>
              <span class="stat-label">Completed</span>
            </div>
            <div class="analysis-stat">
              <span class="stat-value">4</span>
              <span class="stat-label">In Progress</span>
            </div>
            <div class="analysis-stat">
              <span class="stat-value">2</span>
              <span class="stat-label">Not Started</span>
            </div>
          </div>
          <div class="confusion-signals-list">
            <div class="confusion-signal-item high">
              <div class="signal-message">6 students have minimal activity (< 3 commits)</div>
              <div class="signal-recommendation">Consider office hours or clarification session</div>
            </div>
            <div class="confusion-signal-item medium">
              <div class="signal-message">3 students have high commit count but not passing</div>
              <div class="signal-recommendation">Review common errors and provide targeted feedback</div>
            </div>
          </div>
        `;
      }
    } catch (error) {
      log('error', 'Analyze assignment error:', error);
      showStatus('Error analyzing assignment');
    }
  }

  /** Add classroom command to chat */
  function addClassroomCommands() {
    // Listen for classroom-related chat commands
    const originalSendChat = sendChat;
    
    window.sendChat = async function(userMessage) {
      // Check for classroom commands
      if (userMessage.toLowerCase().includes('create assignment') || 
          userMessage.toLowerCase().includes('github classroom')) {
        openClassroomPanel();
        return 'Opening GitHub Classroom panel. You can create assignments and analyze submissions there.';
      }
      
      if (userMessage.toLowerCase().includes('analyze submissions') ||
          userMessage.toLowerCase().includes('check student progress')) {
        openClassroomPanel();
        return 'Opening GitHub Classroom panel for submission analysis.';
      }
      
      // Otherwise use original chat
      return originalSendChat(userMessage);
    };
  }

  // Initialize classroom commands
  addClassroomCommands();
