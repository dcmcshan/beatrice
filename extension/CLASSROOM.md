# GitHub Classroom Integration

BEATRICE integrates with GitHub Classroom to streamline assignment creation, distribution, and analysis for the current lecture series.

## Features

### 1. Assignment Creation

Create GitHub Classroom assignments directly from BEATRICE:

- **Individual or Group assignments**
- **Starter code repositories**
- **Deadline management**
- **Automatic invitation links**
- **Feedback pull requests**

### 2. Submission Analysis

Analyze student submissions to detect patterns and confusion signals:

- **Completion rates**
- **Commit activity patterns**
- **Confusion signal detection**
- **Stuck student identification**
- **Actionable recommendations**

### 3. Course Integration

Seamlessly integrate with your course structure:

- **Generate assignments from course modules**
- **Map to learning outcomes**
- **Include rubrics automatically**
- **Export for LMS integration**

## Setup

### Prerequisites

1. **GitHub Account** with organization access
2. **GitHub Classroom** set up for your course
3. **BEATRICE Extension** installed and connected

### Connect GitHub

1. Open BEATRICE side panel
2. Click "Connect GitHub" in the toolbar
3. Sign in with Google (Inquiry Institute account)
4. Authorize GitHub access

### Access Classroom Panel

1. Click "GitHub Classroom" link in connection actions
2. Or ask BEATRICE: "Create assignment" or "Open GitHub Classroom"

## Creating Assignments

### From the UI

1. Open GitHub Classroom panel
2. Select your organization
3. Fill in assignment details:
   - **Title**: Assignment name (e.g., "Lab 1: Neural Networks")
   - **Type**: Individual or Group
   - **Deadline**: Optional due date
   - **Options**: Public repos, feedback PRs
4. Click "Create Assignment"
5. Share invitation URL with students

### From Course Module

BEATRICE can generate assignments from your `course.yaml` structure:

```yaml
schedule:
  - week: 1
    topic: "Neural Networks Fundamentals"
    outcomes: [1, 2]
    labs:
      - title: "Implement Perceptron"
        duration: 120
```

Ask BEATRICE:
```
Create GitHub Classroom assignment for Week 1 lab
```

BEATRICE will:
- Extract lab title and outcomes
- Generate assignment description
- Include rubric criteria
- Create starter repository structure

### Assignment Structure

Generated assignments include:

```
assignment-repo/
├── README.md              # Instructions and outcomes
├── rubric.md              # Grading criteria
├── starter/               # Starter code
│   ├── main.py
│   └── tests/
├── .github/
│   └── workflows/
│       └── classroom.yml  # Auto-grading
└── .gitignore
```

## Analyzing Submissions

### View Submission Status

1. Open GitHub Classroom panel
2. Click "Analyze Submissions"
3. Review metrics:
   - Total students
   - Completed assignments
   - In progress
   - Not started
   - Average commits

### Confusion Signals

BEATRICE detects patterns indicating student confusion:

#### Low Activity Signal
- **Trigger**: > 30% of students with < 3 commits
- **Severity**: High
- **Recommendation**: Office hours or clarification session

#### Stuck Pattern Signal
- **Trigger**: Students with > 10 commits but not passing
- **Severity**: Medium
- **Recommendation**: Review common errors, provide targeted feedback

#### No Progress Signal
- **Trigger**: Students with 0 commits after 48 hours
- **Severity**: High
- **Recommendation**: Individual outreach

### Chat Integration

Ask BEATRICE about submissions:

```
How are students doing on Lab 1?
```

```
Show me confusion signals for the current assignment
```

```
Which students need help?
```

BEATRICE will analyze and provide:
- Completion statistics
- Identified confusion patterns
- Specific recommendations
- Suggested interventions

## API Integration

### GitHub Classroom API

BEATRICE uses the GitHub Classroom API:

```javascript
// Get organizations
GET /user/memberships/orgs

// Create assignment
POST /classrooms/{classroom_id}/assignments

// Get submissions
GET /assignments/{assignment_id}/accepted_assignments
```

### Required Permissions

- `repo` - Repository access
- `read:org` - Organization membership
- `classroom` - GitHub Classroom access (if available)

### Token Management

- Tokens cached in `chrome.storage.local`
- Automatic refresh on expiration
- Secure transmission via HTTPS

## Workflow Examples

### Weekly Lab Assignment

1. **Monday**: Create assignment from course module
   ```
   Create GitHub Classroom assignment for Week 3 lab
   ```

2. **Tuesday**: Share invitation link with students
   ```
   Get invitation link for Lab 3
   ```

3. **Thursday**: Check progress
   ```
   Analyze Lab 3 submissions
   ```

4. **Friday**: Address confusion signals
   ```
   Show confusion signals for Lab 3
   ```

### Midterm Project

1. **Week 6**: Create group assignment
   - Type: Group
   - Max teams: 8
   - Max members: 3
   - Deadline: Week 8 Friday

2. **Week 7**: Monitor progress
   ```
   Show team progress on midterm project
   ```

3. **Week 8**: Final analysis
   ```
   Export midterm project results
   ```

## Grading Mode Integration

When in Grading mode, BEATRICE provides enhanced features:

### Batch Feedback

```
Generate feedback for Lab 2 submissions
```

BEATRICE will:
- Analyze all submissions
- Identify common errors
- Generate personalized feedback
- Suggest rubric scores

### Rubric Enforcement

```
Check rubric consistency for Lab 2
```

BEATRICE ensures:
- Consistent grading criteria
- Measurable verbs in feedback
- Alignment with learning outcomes

### Evidence Export

```
Export Lab 2 evidence packet
```

Generates:
- Submission statistics
- Outcome alignment matrix
- Rubric application report
- Confusion signal summary

## Troubleshooting

### "Please connect GitHub first"

**Solution**: Click "Connect GitHub" and authorize access

### "Failed to fetch organizations"

**Possible causes**:
- Token expired - Sign out and reconnect
- No organization membership - Join course organization
- API rate limit - Wait and retry

### "Failed to create assignment"

**Possible causes**:
- Invalid classroom ID - Verify organization
- Missing permissions - Check GitHub Classroom access
- Duplicate slug - Use unique assignment title

### No submissions showing

**Possible causes**:
- Students haven't accepted - Share invitation link
- Wrong assignment ID - Verify assignment
- API delay - Wait a few minutes and retry

## Best Practices

### Assignment Naming

Use consistent naming:
- `Lab 1: Topic Name`
- `Assignment 2: Project Title`
- `Midterm Project`

### Deadline Management

Set realistic deadlines:
- Labs: 1 week
- Assignments: 2 weeks
- Projects: 3-4 weeks

### Feedback Pull Requests

Enable for all assignments:
- Provides structured feedback
- Allows inline comments
- Tracks revision history

### Starter Code

Include comprehensive starter code:
- Clear instructions
- Test cases
- Example outputs
- Rubric criteria

### Regular Monitoring

Check submissions regularly:
- Daily during first 48 hours
- Every 2-3 days thereafter
- Final check before deadline

## Advanced Features

### Auto-Grading

Configure GitHub Actions for automatic testing:

```yaml
name: Classroom Autograding
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Run tests
        run: python -m pytest tests/
```

### LMS Integration

Export assignments to Canvas/Moodle:

```
Export Lab 1 for Canvas
```

Generates LMS-compatible format:
- External tool configuration
- Grade passback setup
- Due date synchronization

### Cohort Analytics

Track patterns across multiple assignments:

```
Show cohort analytics for all labs
```

Provides:
- Outcome coverage by student
- Skill progression tracking
- At-risk student identification

## API Reference

### Create Assignment

```javascript
chrome.runtime.sendMessage({
  type: 'CREATE_CLASSROOM_ASSIGNMENT',
  payload: {
    token: 'github_token',
    classroomId: 'classroom_id',
    assignmentData: {
      title: 'Lab 1: Neural Networks',
      slug: 'lab-1-neural-networks',
      type: 'individual',
      public_repo: false,
      deadline: '2026-03-15T23:59:59Z',
      invitations_enabled: true,
      feedback_pull_requests_enabled: true
    }
  }
});
```

### Analyze Submissions

```javascript
chrome.runtime.sendMessage({
  type: 'ANALYZE_ASSIGNMENT',
  payload: {
    token: 'github_token',
    assignmentId: 'assignment_id'
  }
});
```

### Get Organizations

```javascript
chrome.runtime.sendMessage({
  type: 'GET_CLASSROOM_ORGS',
  payload: {
    token: 'github_token'
  }
});
```

## Resources

- [GitHub Classroom Documentation](https://docs.github.com/en/education/manage-coursework-with-github-classroom)
- [GitHub Classroom API](https://docs.github.com/en/rest/classroom)
- [BEATRICE Documentation](README.md)
- [Course Structure Guide](../examples/course.yaml)

## Support

For issues or questions:
1. Check troubleshooting section above
2. Review GitHub Classroom documentation
3. Contact Inquiry Institute support

---

**BEATRICE** — *She is the producer of the classroom.*
