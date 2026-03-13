/**
 * BEATRICE Options Page
 */

const DEFAULT_APP_URL = 'https://beatrice.inquiry.institute';

// Load saved settings
document.addEventListener('DOMContentLoaded', async () => {
  const settings = await chrome.storage.local.get([
    'courseRepoUrl',
    'autoDetectCourse',
    'beatriceAppUrl',
    'authApiUrl',
    'voiceEnabled',
    'voiceRate',
    'showOutcomeCoverage',
    'showConfusionSignals',
    'showSessionTimer'
  ]);

  // Populate form
  document.getElementById('courseRepoUrl').value = settings.courseRepoUrl || '';
  document.getElementById('autoDetectCourse').checked = settings.autoDetectCourse !== false;
  document.getElementById('beatriceAppUrl').value = settings.beatriceAppUrl || DEFAULT_APP_URL;
  document.getElementById('authApiUrl').value = settings.authApiUrl || '';
  document.getElementById('voiceEnabled').checked = settings.voiceEnabled || false;
  document.getElementById('voiceRate').value = settings.voiceRate || '0.9';
  document.getElementById('showOutcomeCoverage').checked = settings.showOutcomeCoverage !== false;
  document.getElementById('showConfusionSignals').checked = settings.showConfusionSignals !== false;
  document.getElementById('showSessionTimer').checked = settings.showSessionTimer !== false;
});

// Save settings
document.getElementById('saveBtn').addEventListener('click', async () => {
  const settings = {
    courseRepoUrl: document.getElementById('courseRepoUrl').value.trim(),
    autoDetectCourse: document.getElementById('autoDetectCourse').checked,
    beatriceAppUrl: document.getElementById('beatriceAppUrl').value.trim() || DEFAULT_APP_URL,
    authApiUrl: document.getElementById('authApiUrl').value.trim(),
    voiceEnabled: document.getElementById('voiceEnabled').checked,
    voiceRate: document.getElementById('voiceRate').value,
    showOutcomeCoverage: document.getElementById('showOutcomeCoverage').checked,
    showConfusionSignals: document.getElementById('showConfusionSignals').checked,
    showSessionTimer: document.getElementById('showSessionTimer').checked
  };

  await chrome.storage.local.set(settings);

  // Show confirmation
  const statusMessage = document.getElementById('statusMessage');
  statusMessage.classList.add('show');
  setTimeout(() => {
    statusMessage.classList.remove('show');
  }, 3000);
});
