/**
 * BEATRICE GitHub Classroom Integration
 * Manages assignment creation, distribution, and tracking
 */

const GITHUB_API_BASE = 'https://api.github.com';
const CLASSROOM_API_BASE = 'https://api.github.com';

/**
 * Get GitHub Classroom organizations for the authenticated user
 */
export async function getClassroomOrganizations(token) {
  try {
    const response = await fetch(`${GITHUB_API_BASE}/user/memberships/orgs`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch organizations: ${response.status}`);
    }
    
    const orgs = await response.json();
    return orgs.map(org => ({
      id: org.organization.id,
      login: org.organization.login,
      name: org.organization.name || org.organization.login,
      role: org.role
    }));
  } catch (error) {
    console.error('[BEATRICE] Error fetching organizations:', error);
    throw error;
  }
}

/**
 * Get classrooms for an organization
 */
export async function getClassrooms(token, orgId) {
  try {
    const response = await fetch(`${CLASSROOM_API_BASE}/classrooms`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch classrooms: ${response.status}`);
    }
    
    const classrooms = await response.json();
    return classrooms.filter(c => c.organization.id === orgId);
  } catch (error) {
    console.error('[BEATRICE] Error fetching classrooms:', error);
    throw error;
  }
}

/**
 * Create a GitHub Classroom assignment
 */
export async function createClassroomAssignment(token, classroomId, assignmentData) {
  const {
    title,
    slug,
    type = 'individual', // 'individual' or 'group'
    public_repo = false,
    deadline,
    starter_code_repo,
    invitations_enabled = true,
    max_teams,
    max_members,
    editor = 'codespaces',
    feedback_pull_requests_enabled = true
  } = assignmentData;
  
  try {
    const payload = {
      title,
      slug,
      type,
      public_repo,
      invitations_enabled,
      editor,
      feedback_pull_requests_enabled
    };
    
    if (deadline) {
      payload.deadline = deadline;
    }
    
    if (starter_code_repo) {
      payload.starter_code_repository = starter_code_repo;
    }
    
    if (type === 'group') {
      if (max_teams) payload.max_teams = max_teams;
      if (max_members) payload.max_members = max_members;
    }
    
    const response = await fetch(
      `${CLASSROOM_API_BASE}/classrooms/${classroomId}/assignments`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      }
    );
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || `Failed to create assignment: ${response.status}`);
    }
    
    return await response.json();
  } catch (error) {
    console.error('[BEATRICE] Error creating assignment:', error);
    throw error;
  }
}

/**
 * Get assignment submissions/accepted assignments
 */
export async function getAssignmentSubmissions(token, assignmentId) {
  try {
    const response = await fetch(
      `${CLASSROOM_API_BASE}/assignments/${assignmentId}/accepted_assignments`,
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
    
    return await response.json();
  } catch (error) {
    console.error('[BEATRICE] Error fetching submissions:', error);
    throw error;
  }
}

/**
 * Analyze submission patterns and confusion signals
 */
export async function analyzeSubmissions(token, assignmentId) {
  try {
    const submissions = await getAssignmentSubmissions(token, assignmentId);
    
    const analysis = {
      total: submissions.length,
      completed: submissions.filter(s => s.passing).length,
      pending: submissions.filter(s => !s.passing && s.commit_count > 0).length,
      notStarted: submissions.filter(s => s.commit_count === 0).length,
      averageCommits: 0,
      confusionSignals: []
    };
    
    if (submissions.length > 0) {
      analysis.averageCommits = submissions.reduce((sum, s) => sum + s.commit_count, 0) / submissions.length;
    }
    
    // Detect confusion signals
    const lowActivityStudents = submissions.filter(s => s.commit_count < 3);
    if (lowActivityStudents.length > submissions.length * 0.3) {
      analysis.confusionSignals.push({
        type: 'low_activity',
        severity: 'high',
        message: `${lowActivityStudents.length} students have minimal activity (< 3 commits)`,
        recommendation: 'Consider office hours or clarification session'
      });
    }
    
    const stuckStudents = submissions.filter(s => s.commit_count > 10 && !s.passing);
    if (stuckStudents.length > 0) {
      analysis.confusionSignals.push({
        type: 'stuck_pattern',
        severity: 'medium',
        message: `${stuckStudents.length} students have high commit count but not passing`,
        recommendation: 'Review common errors and provide targeted feedback'
      });
    }
    
    return analysis;
  } catch (error) {
    console.error('[BEATRICE] Error analyzing submissions:', error);
    throw error;
  }
}

/**
 * Generate assignment from course module
 */
export function generateAssignmentFromModule(module, outcomes, rubric) {
  const outcomeDescriptions = module.outcomes
    .map(id => outcomes.find(o => o.id === id))
    .filter(Boolean)
    .map(o => `- ${o.description}`)
    .join('\n');
  
  const assignmentData = {
    title: module.labs?.[0]?.title || module.topic,
    slug: module.topic.toLowerCase().replace(/\s+/g, '-'),
    description: `## ${module.topic}\n\n### Learning Outcomes\n${outcomeDescriptions}\n\n### Instructions\n\nComplete the lab exercises as described in the starter code.\n\n### Rubric\n\nSee rubric.md in the repository for grading criteria.`,
    type: 'individual',
    public_repo: false,
    invitations_enabled: true,
    feedback_pull_requests_enabled: true,
    editor: 'codespaces'
  };
  
  return assignmentData;
}

/**
 * Create starter repository for assignment
 */
export async function createStarterRepo(token, org, repoName, content) {
  try {
    // Create repository
    const createResponse = await fetch(`${GITHUB_API_BASE}/orgs/${org}/repos`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: repoName,
        description: 'Starter code for assignment',
        private: false,
        auto_init: true
      })
    });
    
    if (!createResponse.ok) {
      throw new Error(`Failed to create starter repo: ${createResponse.status}`);
    }
    
    const repo = await createResponse.json();
    
    // Add content files
    for (const [path, fileContent] of Object.entries(content)) {
      await fetch(
        `${GITHUB_API_BASE}/repos/${org}/${repoName}/contents/${path}`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/vnd.github.v3+json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            message: `Add ${path}`,
            content: btoa(fileContent)
          })
        }
      );
    }
    
    return repo;
  } catch (error) {
    console.error('[BEATRICE] Error creating starter repo:', error);
    throw error;
  }
}

/**
 * Get assignment invitation URL
 */
export function getAssignmentInvitationUrl(assignment) {
  return assignment.invitation_link || `https://classroom.github.com/a/${assignment.id}`;
}

/**
 * Export assignment data for LMS integration
 */
export function exportAssignmentForLMS(assignment, submissions) {
  return {
    title: assignment.title,
    type: 'external_tool',
    external_url: getAssignmentInvitationUrl(assignment),
    points_possible: 100,
    submission_types: ['external_tool'],
    due_at: assignment.deadline,
    description: assignment.description,
    published: true
  };
}
/**
 * CODESPACE INTEGRATION
 * Functions for accessing assignment information from within GitHub Codespaces
 */

/**
 * Detect if running in a GitHub Codespace
 */
export function isInCodespace() {
  // Check for Codespace environment variables
  return !!(
    typeof process !== 'undefined' &&
    (process.env?.CODESPACE_NAME ||
     process.env?.GITHUB_CODESPACE_TOKEN ||
     window.location.hostname.includes('github.dev') ||
     window.location.hostname.includes('githubpreview.dev'))
  );
}

/**
 * Get Codespace context information
 */
export async function getCodespaceContext() {
  try {
    // Try to extract from URL or environment
    const hostname = window.location.hostname;

    // GitHub Codespaces URL patterns:
    // https://{codespace-name}.github.dev
    // https://{codespace-name}-{port}.preview.app.github.dev

    let context = {
      isCodespace: false,
      codespaceName: null,
      repository: null,
      owner: null,
      repo: null
    };

    if (hostname.includes('github.dev') || hostname.includes('githubpreview.dev')) {
      context.isCodespace = true;

      // Extract codespace name from hostname
      const parts = hostname.split('.');
      if (parts.length > 0) {
        context.codespaceName = parts[0].split('-')[0];
      }

      // Try to get repo info from git remote
      // This would need to be called from content script with access to terminal
      // For now, we'll try to extract from page context
    }

    return context;
  } catch (error) {
    console.error('[BEATRICE] Error getting Codespace context:', error);
    return { isCodespace: false };
  }
}

/**
 * Get repository information from GitHub API
 */
export async function getRepositoryInfo(token, owner, repo) {
  try {
    const response = await fetch(`${GITHUB_API_BASE}/repos/${owner}/${repo}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch repository: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('[BEATRICE] Error fetching repository info:', error);
    throw error;
  }
}

/**
 * Get file contents from repository
 */
export async function getFileContents(token, owner, repo, path, ref = 'main') {
  try {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${owner}/${repo}/contents/${path}?ref=${ref}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      }
    );

    if (!response.ok) {
      if (response.status === 404) {
        return null; // File doesn't exist
      }
      throw new Error(`Failed to fetch file: ${response.status}`);
    }

    const data = await response.json();

    // Decode base64 content
    if (data.content) {
      return {
        path: data.path,
        content: atob(data.content.replace(/\n/g, '')),
        sha: data.sha,
        size: data.size
      };
    }

    return null;
  } catch (error) {
    console.error(`[BEATRICE] Error fetching file ${path}:`, error);
    throw error;
  }
}

/**
 * Get directory contents from repository
 */
export async function getDirectoryContents(token, owner, repo, path = '', ref = 'main') {
  try {
    const response = await fetch(
      `${GITHUB_API_BASE}/repos/${owner}/${repo}/contents/${path}?ref=${ref}`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      }
    );

    if (!response.ok) {
      if (response.status === 404) {
        return [];
      }
      throw new Error(`Failed to fetch directory: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`[BEATRICE] Error fetching directory ${path}:`, error);
    throw error;
  }
}

/**
 * Get assignment information from repository
 */
export async function getAssignmentInfo(token, owner, repo, ref = 'main') {
  try {
    const assignmentInfo = {
      readme: null,
      rubric: null,
      instructorNotes: null,
      requirements: null,
      outcomes: null
    };

    // Fetch README.md
    try {
      const readme = await getFileContents(token, owner, repo, 'README.md', ref);
      if (readme) {
        assignmentInfo.readme = readme.content;
      }
    } catch (error) {
      console.warn('[BEATRICE] README.md not found');
    }

    // Fetch rubric.md
    try {
      const rubric = await getFileContents(token, owner, repo, 'rubric.md', ref);
      if (rubric) {
        assignmentInfo.rubric = rubric.content;
      }
    } catch (error) {
      console.warn('[BEATRICE] rubric.md not found');
    }

    // Fetch instructor notes from .instructor/ directory
    try {
      const instructorDir = await getDirectoryContents(token, owner, repo, '.instructor', ref);
      if (instructorDir && instructorDir.length > 0) {
        assignmentInfo.instructorNotes = {};

        for (const file of instructorDir) {
          if (file.type === 'file' && file.name.endsWith('.md')) {
            const content = await getFileContents(token, owner, repo, file.path, ref);
            if (content) {
              assignmentInfo.instructorNotes[file.name] = content.content;
            }
          }
        }
      }
    } catch (error) {
      console.warn('[BEATRICE] .instructor/ directory not found');
    }

    // Fetch REQUIREMENTS.md if exists
    try {
      const requirements = await getFileContents(token, owner, repo, 'REQUIREMENTS.md', ref);
      if (requirements) {
        assignmentInfo.requirements = requirements.content;
      }
    } catch (error) {
      console.warn('[BEATRICE] REQUIREMENTS.md not found');
    }

    // Fetch outcomes.yaml if exists
    try {
      const outcomes = await getFileContents(token, owner, repo, 'outcomes.yaml', ref);
      if (outcomes) {
        assignmentInfo.outcomes = outcomes.content;
      }
    } catch (error) {
      console.warn('[BEATRICE] outcomes.yaml not found');
    }

    return assignmentInfo;
  } catch (error) {
    console.error('[BEATRICE] Error fetching assignment info:', error);
    throw error;
  }
}

/**
 * Parse assignment README for structured information
 */
export function parseAssignmentReadme(readmeContent) {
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

/**
 * Parse rubric for grading criteria
 */
export function parseRubric(rubricContent) {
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

/**
 * Get comprehensive assignment context for chat
 */
export async function getAssignmentContext(token, owner, repo, ref = 'main') {
  try {
    const assignmentInfo = await getAssignmentInfo(token, owner, repo, ref);

    const context = {
      raw: assignmentInfo,
      parsed: {
        assignment: parseAssignmentReadme(assignmentInfo.readme),
        rubric: parseRubric(assignmentInfo.rubric)
      },
      summary: ''
    };

    // Build summary for chat context
    let summary = '';

    if (context.parsed.assignment) {
      const a = context.parsed.assignment;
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

    if (context.parsed.rubric && context.parsed.rubric.criteria.length > 0) {
      summary += '\nGrading Criteria:\n';
      context.parsed.rubric.criteria.forEach(c => {
        summary += `- ${c.title}`;
        if (c.points) summary += ` (${c.points} points)`;
        summary += '\n';
      });
    }

    context.summary = summary;

    return context;
  } catch (error) {
    console.error('[BEATRICE] Error getting assignment context:', error);
    throw error;
  }
}
