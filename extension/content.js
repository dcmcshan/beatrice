/**
 * BEATRICE Content Script
 * Runs on GitHub repository pages
 * Detects course structure and communicates with side panel
 */

// Detect if current page is a course repository
function detectCourseRepository() {
  const repoPath = window.location.pathname;
  const repoMatch = repoPath.match(/^\/([^\/]+)\/([^\/]+)/);
  
  if (!repoMatch) return null;
  
  const [, owner, repo] = repoMatch;
  
  return { 
    owner, 
    repo, 
    repoPath,
    repoUrl: window.location.origin + repoPath
  };
}

// Check if course.yaml exists
async function checkCourseFiles(owner, repo) {
  try {
    const response = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/contents/course.yaml`
    );
    return response.ok;
  } catch (error) {
    return false;
  }
}

// Inject indicator when course is detected
function showCourseIndicator() {
  const header = document.querySelector('.repository-content');
  if (!header || document.getElementById('beatrice-indicator')) return;
  
  const indicator = document.createElement('div');
  indicator.id = 'beatrice-indicator';
  indicator.className = 'beatrice-course-indicator';
  indicator.innerHTML = `
    <span class="beatrice-icon">🐦</span>
    <span><strong>BEATRICE</strong> Course Repository</span>
  `;
  
  header.insertBefore(indicator, header.firstChild);
}

// Initialize
(async () => {
  const courseInfo = detectCourseRepository();
  
  if (courseInfo) {
    const hasCourseFile = await checkCourseFiles(courseInfo.owner, courseInfo.repo);
    
    if (hasCourseFile) {
      showCourseIndicator();
      
      // Notify background script
      chrome.runtime.sendMessage({
        type: 'COURSE_DETECTED',
        payload: courseInfo
      });
    }
  }
})();

// Listen for messages from side panel
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_PAGE_CONTEXT') {
    sendResponse({
      title: document.title,
      url: window.location.href,
      excerpt: document.body.innerText.slice(0, 2000)
    });
  }
});
