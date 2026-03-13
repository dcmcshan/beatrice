# GitHub Codespace Integration

BEATRICE can now access assignment information and instructor notes directly from GitHub Codespaces, providing context-aware assistance to students and instructors.

## Features

### 1. Automatic Codespace Detection

When you open BEATRICE in a GitHub Codespace, it automatically:
- Detects the Codespace environment
- Extracts repository information
- Loads assignment context
- Displays assignment details in the UI

### 2. Assignment Context Loading

BEATRICE fetches and parses key assignment files:

#### Standard Files
- `README.md` - Assignment instructions and requirements
- `rubric.md` - Grading criteria and rubric
- `REQUIREMENTS.md` - Detailed specifications
- `outcomes.yaml` - Learning outcomes

#### Instructor Notes
- `.instructor/*.md` - Private instructor notes and solutions
- Hidden from students in public repos
- Accessible to instructors with proper permissions

### 3. Context-Aware Chat

When assignment context is loaded, BEATRICE:
- Includes assignment details in chat context
- Can answer questions about requirements
- References rubric criteria
- Provides guidance based on learning outcomes

## Setup

### Prerequisites

1. **GitHub Classroom Assignment** with Codespaces enabled
2. **BEATRICE Extension** installed
3. **GitHub Token** with repo access

### For Instructors

#### 1. Create Assignment Repository Structure

```
assignment-repo/
├── README.md              # Assignment instructions
├── rubric.md              # Grading rubric
├── REQUIREMENTS.md        # Detailed requirements (optional)
├── outcomes.yaml          # Learning outcomes (optional)
├── .instructor/           # Instructor-only notes
│   ├── notes.md          # Teaching notes
│   ├── solution.md       # Solution guide
│   └── common-errors.md  # Common student mistakes
├── starter/               # Starter code
└── tests/                 # Test cases
```

#### 2. Configure Instructor Notes

Create `.instructor/` directory with markdown files:

```markdown
# notes.md

## Teaching Notes

Key concepts to emphasize:
- Concept 1
- Concept 2

## Common Pitfalls

Students often struggle with:
- Issue 1: Explanation
- Issue 2: Explanation

## Grading Guidelines

- Criterion 1: Look for X, Y, Z
- Criterion 2: Common mistakes include...
```

#### 3. Set Repository Permissions

- Make `.instructor/` directory private (use `.gitignore` or separate branch)
- Or use GitHub's CODEOWNERS to restrict access
- Ensure students cannot see instructor notes

### For Students

#### 1. Accept Assignment

1. Click GitHub Classroom invitation link
2. Accept assignment
3. Open in Codespace

#### 2. Open BEATRICE

1. Install BEATRICE extension in Codespace
2. Open side panel
3. Sign in with Google
4. Connect GitHub

#### 3. Use Context-Aware Features

Ask BEATRICE questions like:
- "What are the requirements for this assignment?"
- "How is this graded?"
- "What learning outcomes does this cover?"
- "Can you explain the rubric criteria?"

## Usage Examples

### Student Workflow

**Opening Assignment:**
```
Student: What am I supposed to do in this assignment?

BEATRICE: This assignment is "Lab 1: Neural Networks Fundamentals"

Learning Outcomes:
- Implement a basic perceptron
- Understand activation functions
- Apply gradient descent

Requirements:
- Complete the Perceptron class in perceptron.py
- Implement forward and backward pass
- Pass all unit tests

Due: March 15, 2026 | 100 points
```

**Checking Rubric:**
```
Student: How will this be graded?

BEATRICE: Grading Criteria:

- Implementation (40 points)
  Correct perceptron implementation with proper forward/backward pass

- Testing (30 points)
  All unit tests pass, edge cases handled

- Code Quality (20 points)
  Clean code, proper documentation, follows style guide

- Analysis (10 points)
  Written analysis of results and performance
```

**Getting Help:**
```
Student: I'm stuck on the backward pass

BEATRICE: The backward pass computes gradients for weight updates.

From the requirements:
"Implement backward pass using chain rule to compute gradients"

Key steps:
1. Compute output error
2. Calculate gradient with respect to weights
3. Update weights using learning rate

Would you like me to explain the chain rule application?
```

### Instructor Workflow

**Reviewing Assignment Context:**
```
Instructor: Show me the assignment context

BEATRICE: Assignment: Lab 1: Neural Networks Fundamentals

Learning Outcomes:
- Implement a basic perceptron
- Understand activation functions
- Apply gradient descent

Grading Criteria:
- Implementation (40 points)
- Testing (30 points)
- Code Quality (20 points)
- Analysis (10 points)

Instructor Notes Available:
- notes.md
- solution.md
- common-errors.md
```

**Accessing Instructor Notes:**
```
Instructor: What are common errors for this assignment?

BEATRICE: From instructor notes (common-errors.md):

Common Student Mistakes:

1. Incorrect gradient calculation
   - Students often forget to multiply by activation derivative
   - Solution: Review chain rule application

2. Wrong weight update direction
   - Using += instead of -= for gradient descent
   - Solution: Emphasize minimization vs maximization

3. Dimension mismatches
   - Not handling batch dimensions properly
   - Solution: Provide example with explicit shapes
```

## API Reference

### Codespace Detection

```javascript
// Check if running in Codespace
const context = await getCodespaceContext();
// Returns: { isCodespace, codespaceName, repository, owner, repo }
```

### Load Assignment Context

```javascript
// Fetch assignment information
const context = await chrome.runtime.sendMessage({
  type: 'GET_ASSIGNMENT_CONTEXT',
  payload: {
    token: githubToken,
    owner: 'org-name',
    repo: 'assignment-repo'
  }
});

// Returns:
// {
//   raw: { readme, rubric, instructorNotes, requirements, outcomes },
//   parsed: { assignment, rubric },
//   summary: "formatted summary text"
// }
```

### Assignment Structure

```javascript
// Parsed assignment object
{
  title: "Lab 1: Neural Networks",
  learningOutcomes: ["Outcome 1", "Outcome 2"],
  instructions: ["Step 1", "Step 2"],
  requirements: ["Req 1", "Req 2"],
  deadline: "2026-03-15",
  points: 100
}

// Parsed rubric object
{
  criteria: [
    {
      title: "Implementation",
      points: 40,
      levels: [
        { level: "Excellent", description: "..." },
        { level: "Good", description: "..." }
      ],
      description: "..."
    }
  ]
}
```

## File Format Guidelines

### README.md Structure

```markdown
# Assignment Title

Brief description of the assignment.

## Learning Outcomes

- Outcome 1
- Outcome 2
- Outcome 3

## Requirements

- Requirement 1
- Requirement 2
- Requirement 3

## Instructions

1. Step 1
2. Step 2
3. Step 3

## Submission

Due Date: YYYY-MM-DD
Points: 100

## Grading

See rubric.md for detailed grading criteria.
```

### rubric.md Structure

```markdown
# Grading Rubric

## Criterion 1 (40 points)

Description of what this criterion evaluates.

| Level | Description |
|-------|-------------|
| Excellent (36-40) | Detailed description |
| Good (32-35) | Detailed description |
| Satisfactory (28-31) | Detailed description |
| Needs Improvement (0-27) | Detailed description |

## Criterion 2 (30 points)

...
```

### outcomes.yaml Structure

```yaml
outcomes:
  - id: 1
    description: "Implement basic neural network components"
    level: "apply"
    
  - id: 2
    description: "Analyze neural network performance"
    level: "analyze"
```

## Troubleshooting

### Assignment Context Not Loading

**Symptoms:**
- No assignment banner shown
- Chat doesn't have assignment context

**Solutions:**
1. Check GitHub token is valid
2. Verify repository permissions
3. Ensure README.md exists in repo
4. Click "Refresh Assignment" button
5. Check browser console for errors

### Instructor Notes Not Accessible

**Symptoms:**
- `.instructor/` files not loading
- Permission errors

**Solutions:**
1. Verify GitHub token has repo access
2. Check file permissions in repository
3. Ensure `.instructor/` directory exists
4. Verify you're signed in as instructor

### Codespace Not Detected

**Symptoms:**
- No Codespace indicator in status
- Assignment context not auto-loading

**Solutions:**
1. Verify you're in a GitHub Codespace (URL contains `github.dev`)
2. Reload extension
3. Check repository info is extractable from page
4. Manually trigger detection with refresh button

## Security Considerations

### Instructor Notes Protection

- Store sensitive files in `.instructor/` directory
- Use `.gitignore` to prevent accidental commits
- Consider using separate private branch
- Verify student access restrictions

### Token Security

- GitHub tokens are stored locally in extension
- Tokens are transmitted over HTTPS only
- Tokens are not logged or exposed
- Use tokens with minimal required permissions

### Student Privacy

- Student code is not transmitted to BEATRICE servers
- Only assignment metadata is accessed
- No student data is collected or stored
- All processing happens client-side

## Best Practices

### For Instructors

1. **Comprehensive README**
   - Clear learning outcomes
   - Detailed requirements
   - Step-by-step instructions
   - Submission guidelines

2. **Detailed Rubric**
   - Specific criteria
   - Point breakdowns
   - Level descriptions
   - Examples of each level

3. **Helpful Instructor Notes**
   - Common mistakes
   - Teaching tips
   - Solution approaches
   - Grading guidelines

4. **Regular Updates**
   - Keep notes current
   - Add new common errors
   - Update based on student feedback
   - Refine rubric criteria

### For Students

1. **Read Assignment First**
   - Review README thoroughly
   - Understand learning outcomes
   - Check rubric criteria
   - Note deadline and points

2. **Use BEATRICE Effectively**
   - Ask specific questions
   - Reference requirements
   - Check rubric alignment
   - Verify understanding

3. **Regular Progress Checks**
   - Review requirements frequently
   - Self-assess against rubric
   - Ask for clarification early
   - Track completion status

## Advanced Features

### Custom Assignment Metadata

Add custom metadata to README:

```markdown
---
assignment_type: lab
difficulty: intermediate
estimated_time: 120
prerequisites: [lab-0, lecture-2]
---
```

### Outcome Tracking

Link code to specific outcomes:

```python
# @outcome: 1
# This function implements learning outcome 1
def perceptron_forward(x, weights):
    pass
```

### Auto-Grading Integration

BEATRICE can integrate with GitHub Actions:

```yaml
# .github/workflows/autograding.yml
name: Autograding
on: [push]
jobs:
  grade:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Run tests
        run: python -m pytest tests/
      - name: Update BEATRICE
        run: |
          # Post results to BEATRICE
```

## Future Enhancements

- Real-time collaboration features
- Peer review integration
- Progress tracking dashboard
- Automated feedback generation
- Integration with LMS systems
- Voice-based assistance
- Code analysis and suggestions

## Resources

- [GitHub Classroom Documentation](https://docs.github.com/en/education/manage-coursework-with-github-classroom)
- [GitHub Codespaces Documentation](https://docs.github.com/en/codespaces)
- [BEATRICE Main Documentation](README.md)
- [Classroom Integration Guide](CLASSROOM.md)

## Support

For issues or questions:
1. Check troubleshooting section above
2. Review GitHub Codespaces documentation
3. Contact Inquiry Institute support
4. Submit issue on GitHub

---

**BEATRICE** — *Context-aware assistance in your Codespace.*
