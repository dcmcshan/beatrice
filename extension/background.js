/**
 * BEATRICE Background Service Worker
 * Manages extension lifecycle and side panel behavior
 */

// Open side panel when extension icon is clicked
chrome.action.onClicked.addListener((tab) => {
  chrome.sidePanel.open({ tabId: tab.id });
});

// Initialize on installation
chrome.runtime.onInstalled.addListener(() => {
  console.log('[BEATRICE] Extension installed');
  
  // Set default state
  chrome.storage.local.set({
    mode: 'planning',
    currentCourse: null,
    sessionActive: false,
    beatriceAppUrl: 'https://beatrice.inquiry.institute',
    voiceEnabled: false,
    voiceRate: '0.9',
    autoDetectCourse: true,
    showOutcomeCoverage: true,
    showConfusionSignals: true,
    showSessionTimer: true
  });
});

// Listen for messages from content script or side panel
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case 'DETECT_COURSE_REPO':
      handleCourseDetection(message.payload, sendResponse);
      return true;
    
    case 'GENERATE_RUBRIC':
      handleRubricGeneration(message.payload, sendResponse);
      return true;
    
    case 'ANALYZE_SUBMISSIONS':
      handleSubmissionAnalysis(message.payload, sendResponse);
      return true;
    
    case 'EXPORT_EVIDENCE':
      handleEvidenceExport(message.payload, sendResponse);
      return true;
    
    case 'GET_PAGE_CONTEXT':
      handleGetPageContext(sender, sendResponse);
      return true;
    
    case 'GET_CLASSROOM_ORGS':
      handleGetClassroomOrgs(message.payload, sendResponse);
      return true;
    
    case 'CREATE_CLASSROOM_ASSIGNMENT':
      handleCreateClassroomAssignment(message.payload, sendResponse);
      return true;
    
    case 'GET_ASSIGNMENT_SUBMISSIONS':
      handleGetAssignmentSubmissions(message.payload, sendResponse);
      return true;
    
    case 'ANALYZE_ASSIGNMENT':
      handleAnalyzeAssignment(message.payload, sendResponse);
      return true;
    
    case 'GET_ASSIGNMENT_CONTEXT':
      handleGetAssignmentContext(message.payload, sendResponse);
      return true;
  }
});

async function handleCourseDetection(payload, sendResponse) {
  const { repoUrl, owner, repo } = payload;
  
  try {
    // Check if this looks like a course repository
    const isCourseRepo = await checkIfCourseRepo(owner, repo);
    
    if (isCourseRepo) {
      await chrome.storage.local.set({
        currentCourse: {
          owner,
          repo,
          url: repoUrl,
          detectedAt: Date.now()
        }
      });
      
      sendResponse({ 
        success: true, 
        course: { owner, repo, detected: true }
      });
    } else {
      sendResponse({ 
        success: false, 
        error: 'No course.yaml detected in repository' 
      });
    }
  } catch (error) {
    console.error('[BEATRICE] Course detection error:', error);
    sendResponse({ success: false, error: error.message });
  }
}

async function checkIfCourseRepo(owner, repo) {
  try {
    // Check for course.yaml or outcomes.yaml
    const response = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/contents`,
      {
        headers: {
          'Accept': 'application/vnd.github.v3+json'
        }
      }
    );
    
    if (!response.ok) return false;
    
    const files = await response.json();
    const hasCourseFiles = files.some(f => 
      f.name === 'course.yaml' || 
      f.name === 'outcomes.yaml' ||
      f.name === 'syllabus.md'
    );
    
    return hasCourseFiles;
  } catch (error) {
    console.error('[BEATRICE] checkIfCourseRepo error:', error);
    return false;
  }
}

async function handleRubricGeneration(payload, sendResponse) {
  // TODO: Call AI service to generate rubric from learning outcome
  sendResponse({ 
    success: true, 
    rubric: 'Rubric generation placeholder' 
  });
}

async function handleSubmissionAnalysis(payload, sendResponse) {
  // TODO: Aggregate submission data, cluster confusion signals
  sendResponse({ 
    success: true, 
    analysis: {
      confusionClusters: [],
      commonErrors: [],
      completionRate: 0
    }
  });
}

async function handleEvidenceExport(payload, sendResponse) {
  // TODO: Generate evidence packet for accreditation
  sendResponse({ 
    success: true, 
    exported: true,
    format: 'pdf'
  });
}

async function handleGetPageContext(sender, sendResponse) {
  if (!sender.tab) {
    sendResponse({ error: 'No tab context' });
    return;
  }
  
  try {
    const [result] = await chrome.scripting.executeScript({
      target: { tabId: sender.tab.id },
      func: () => ({
        title: document.title,
        url: window.location.href,
        excerpt: document.body.innerText.slice(0, 2000)
      })
    });
    
    sendResponse({ success: true, context: result.result });
  } catch (error) {
    console.error('[BEATRICE] Get page context error:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Handle side panel opening
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

console.log('[BEATRICE] Background service worker loaded');


// GitHub Classroom Integration Handlers

async function handleGetClassroomOrgs(payload, sendResponse) {
  const { token } = payload;
  
  try {
    const response = await fetch('https://api.github.com/user/memberships/orgs', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch organizations: ${response.status}`);
    }
    
    const orgs = await response.json();
    const formattedOrgs = orgs.map(org => ({
      id: org.organization.id,
      login: org.organization.login,
      name: org.organization.name || org.organization.login,
      role: org.role
    }));
    
    sendResponse({ success: true, organizations: formattedOrgs });
  } catch (error) {
    console.error('[BEATRICE] Get classroom orgs error:', error);
    sendResponse({ success: false, error: error.message });
  }
}

async function handleCreateClassroomAssignment(payload, sendResponse) {
  const { token, classroomId, assignmentData } = payload;
  
  try {
    // Note: GitHub Classroom API requires special access
    // This is a placeholder for the actual implementation
    const response = await fetch(
      `https://api.github.com/classrooms/${classroomId}/assignments`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(assignmentData)
      }
    );
    
    if (!response.ok) {
      throw new Error(`Failed to create assignment: ${response.status}`);
    }
    
    const assignment = await response.json();
    sendResponse({ success: true, assignment });
  } catch (error) {
    console.error('[BEATRICE] Create assignment error:', error);
    sendResponse({ success: false, error: error.message });
  }
}

async function handleGetAssignmentSubmissions(payload, sendResponse) {
  const { token, assignmentId } = payload;
  
  try {
    const response = await fetch(
      `https://api.github.com/assignments/${assignmentId}/accepted_assignments`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`Failed to fetch submissions: ${response.status}`);
    }
    
    const submissions = await response.json();
    sendResponse({ success: true, submissions });
  } catch (error) {
    console.error('[BEATRICE] Get submissions error:', error);
    sendResponse({ success: false, error: error.message });
  }
}

async function handleAnalyzeAssignment(payload, sendResponse) {
  const { token, assignmentId } = payload;
  
  try {
    // Get submissions
    const response = await fetch(
      `https://api.github.com/assignments/${assignmentId}/accepted_assignments`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      }
    );
    
    if (!response.ok) {
      throw new Error(`Failed to fetch submissions: ${response.status}`);
    }
    
    const submissions = await response.json();
    
    // Analyze patterns
    const analysis = {
      total: submissions.length,
      completed: submissions.filter(s => s.passing).length,
      pending: submissions.filter(s => !s.passing && s.commit_count > 0).length,
      notStarted: submissions.filter(s => s.commit_count === 0).length,
      averageCommits: 0,
      confusionSignals: []
    };
    
    if (submissions.length > 0) {
      analysis.averageCommits = Math.round(
        submissions.reduce((sum, s) => sum + s.commit_count, 0) / submissions.length
      );
    }
    
    // Detect confusion signals
    const lowActivityStudents = submissions.filter(s => s.commit_count < 3);
    if (lowActivityStudents.length > submissions.length * 0.3) {
      analysis.confusionSignals.push({
        type: 'low_activity',
        severity: 'high',
        count: lowActivityStudents.length,
        message: `${lowActivityStudents.length} students have minimal activity`,
        recommendation: 'Consider office hours or clarification session'
      });
    }
    
    const stuckStudents = submissions.filter(s => s.commit_count > 10 && !s.passing);
    if (stuckStudents.length > 0) {
      analysis.confusionSignals.push({
        type: 'stuck_pattern',
        severity: 'medium',
        count: stuckStudents.length,
        message: `${stuckStudents.length} students have high commit count but not passing`,
        recommendation: 'Review common errors and provide targeted feedback'
      });
    }
    
    sendResponse({ success: true, analysis });
  } catch (error) {
    console.error('[BEATRICE] Analyze assignment error:', error);
    sendResponse({ success: false, error: error.message });
  }
}

async function handleGetAssignmentContext(payload, sendResponse) {
  const { token, owner, repo, ref = 'main' } = payload;
  
  try {
    // Fetch assignment files from repository
    const assignmentInfo = {
      readme: null,
      rubric: null,
      instructorNotes: null,
      requirements: null,
      outcomes: null
    };
    
    // Helper function to fetch file
    async function fetchFile(path) {
      try {
        const response = await fetch(
          `https://api.github.com/repos/${owner}/${repo}/contents/${path}?ref=${ref}`,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Accept': 'application/vnd.github.v3+json'
            }
          }
        );
        
        if (!response.ok) {
          if (response.status === 404) return null;
          throw new Error(`Failed to fetch ${path}: ${response.status}`);
        }
        
        const data = await response.json();
        if (data.content) {
          return atob(data.content.replace(/\n/g, ''));
        }
        return null;
      } catch (error) {
        console.warn(`[BEATRICE] Could not fetch ${path}:`, error.message);
        return null;
      }
    }
    
    // Fetch key files
    assignmentInfo.readme = await fetchFile('README.md');
    assignmentInfo.rubric = await fetchFile('rubric.md');
    assignmentInfo.requirements = await fetchFile('REQUIREMENTS.md');
    assignmentInfo.outcomes = await fetchFile('outcomes.yaml');
    
    // Fetch instructor notes directory
    try {
      const dirResponse = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/contents/.instructor?ref=${ref}`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        }
      );
      
      if (dirResponse.ok) {
        const files = await dirResponse.json();
        assignmentInfo.instructorNotes = {};
        
        for (const file of files) {
          if (file.type === 'file' && file.name.endsWith('.md')) {
            const content = await fetchFile(file.path);
            if (content) {
              assignmentInfo.instructorNotes[file.name] = content;
            }
          }
        }
      }
    } catch (error) {
      console.warn('[BEATRICE] No instructor notes found');
    }
    
    // Parse assignment information
    const parsed = {
      assignment: parseAssignmentReadme(assignmentInfo.readme),
      rubric: parseRubric(assignmentInfo.rubric)
    };
    
    // Build summary
    let summary = '';
    
    if (parsed.assignment) {
      const a = parsed.assignment;
      summary += `Assignment: ${a.title || 'Untitled'}\n\n`;
      
      if (a.learningOutcomes.length > 0) {
        summary += 'Learning Outcomes:\n';
        a.learningOutcomes.forEach(o => summary += `- ${o}\n`);
        summary += '\n';
      }
      
      if (a.requirements.length > 0) {
        summary += 'Requirements:\n';
        a.requirements.forEach(r => summary += `- ${r}\n`);
        summary += '\n';
      }
      
      if (a.deadline) {
        summary += `Deadline: ${a.deadline}\n`;
      }
      
      if (a.points) {
        summary += `Points: ${a.points}\n`;
      }
    }
    
    if (parsed.rubric && parsed.rubric.criteria.length > 0) {
      summary += '\nGrading Criteria:\n';
      parsed.rubric.criteria.forEach(c => {
        summary += `- ${c.title}`;
        if (c.points) summary += ` (${c.points} points)`;
        summary += '\n';
      });
    }
    
    const context = {
      raw: assignmentInfo,
      parsed,
      summary
    };
    
    sendResponse({ success: true, context });
  } catch (error) {
    console.error('[BEATRICE] Get assignment context error:', error);
    sendResponse({ success: false, error: error.message });
  }
}

// Helper functions for parsing

function parseAssignmentReadme(readmeContent) {
  if (!readmeContent) return null;
  
  const parsed = {
    title: null,
    description: null,
    learningOutcomes: [],
    instructions: [],
    requirements: [],
    deadline: null,
    points: null
  };
  
  const lines = readmeContent.split('\n');
  let currentSection = null;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Extract title (first h1)
    if (!parsed.title && line.startsWith('# ')) {
      parsed.title = line.substring(2).trim();
      continue;
    }
    
    // Detect sections
    if (line.match(/^##\s+(Learning Outcomes?|Objectives?)/i)) {
      currentSection = 'outcomes';
      continue;
    } else if (line.match(/^##\s+(Instructions?|Tasks?|Steps?)/i)) {
      currentSection = 'instructions';
      continue;
    } else if (line.match(/^##\s+(Requirements?|Specifications?)/i)) {
      currentSection = 'requirements';
      continue;
    } else if (line.startsWith('## ')) {
      currentSection = null;
    }
    
    // Extract deadline
    if (line.match(/deadline|due date/i)) {
      const dateMatch = line.match(/\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{4}/);
      if (dateMatch) {
        parsed.deadline = dateMatch[0];
      }
    }
    
    // Extract points
    if (line.match(/points?|score/i)) {
      const pointsMatch = line.match(/(\d+)\s*points?/i);
      if (pointsMatch) {
        parsed.points = parseInt(pointsMatch[1]);
      }
    }
    
    // Collect section content
    if (currentSection && line.startsWith('- ')) {
      const content = line.substring(2).trim();
      if (currentSection === 'outcomes') {
        parsed.learningOutcomes.push(content);
      } else if (currentSection === 'instructions') {
        parsed.instructions.push(content);
      } else if (currentSection === 'requirements') {
        parsed.requirements.push(content);
      }
    }
  }
  
  return parsed;
}

function parseRubric(rubricContent) {
  if (!rubricContent) return null;
  
  const criteria = [];
  const lines = rubricContent.split('\n');
  
  let currentCriterion = null;
  
  for (const line of lines) {
    const trimmed = line.trim();
    
    // Detect criterion headers (## or ###)
    if (trimmed.match(/^###?\s+(.+)/)) {
      if (currentCriterion) {
        criteria.push(currentCriterion);
      }
      
      const title = trimmed.replace(/^###?\s+/, '');
      currentCriterion = {
        title,
        points: null,
        levels: [],
        description: ''
      };
      
      // Extract points from title
      const pointsMatch = title.match(/\((\d+)\s*points?\)/i);
      if (pointsMatch) {
        currentCriterion.points = parseInt(pointsMatch[1]);
      }
      continue;
    }
    
    // Collect description
    if (currentCriterion && trimmed && !trimmed.startsWith('|') && !trimmed.startsWith('-')) {
      currentCriterion.description += trimmed + ' ';
    }
    
    // Parse table rows for levels
    if (currentCriterion && trimmed.startsWith('|') && !trimmed.includes('---')) {
      const cells = trimmed.split('|').map(c => c.trim()).filter(c => c);
      if (cells.length >= 2) {
        currentCriterion.levels.push({
          level: cells[0],
          description: cells[1]
        });
      }
    }
  }
  
  if (currentCriterion) {
    criteria.push(currentCriterion);
  }
  
  return { criteria };
}

