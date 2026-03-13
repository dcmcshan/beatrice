# GitHub Codespace Integration - Feature Summary

## Overview

Beatrice can now access GitHub Codespace repositories to retrieve assignment information and instructor notes, providing context-aware assistance to both students and instructors.

## What Was Implemented

### 1. Core Library Functions (`lib/classroom.js`)

Added comprehensive Codespace integration functions:

#### Detection & Context
- `isInCodespace()` - Detects if running in a GitHub Codespace environment
- `getCodespaceContext()` - Extracts Codespace metadata (name, repository info)
- `getRepositoryInfo()` - Fetches repository details from GitHub API

#### File Access
- `getFileContents()` - Retrieves individual file contents from repository
- `getDirectoryContents()` - Lists files in a directory
- `getAssignmentInfo()` - Fetches all assignment-related files:
  - README.md (assignment instructions)
  - rubric.md (grading criteria)
  - REQUIREMENTS.md (detailed specs)
  - outcomes.yaml (learning outcomes)
  - .instructor/*.md (instructor notes)

#### Parsing
- `parseAssignmentReadme()` - Extracts structured data from README:
  - Title
  - Learning outcomes
  - Instructions
  - Requirements
  - Deadline
  - Points
  
- `parseRubric()` - Parses rubric into structured criteria:
  - Criterion title
  - Points
  - Performance levels
  - Descriptions

#### Context Building
- `getAssignmentContext()` - Combines all information into chat-ready context

### 2. Extension Integration (`extension/sidepanel.js`)

Enhanced the side panel with Codespace awareness:

#### State Management
- Added `codespaceContext` and `assignmentContext` state variables
- Tracks current Codespace and loaded assignment information

#### Detection Functions
- `detectCodespaceContext()` - Automatically detects Codespace on page load
- `extractRepositoryInfo()` - Extracts repo owner/name from page
- `loadAssignmentContext()` - Fetches assignment info via background script

#### UI Updates
- `showCodespaceStatus()` - Displays Codespace indicator in connection status
- `displayAssignmentInfo()` - Shows assignment banner with title, deadline, points
- `refreshAssignmentContext()` - Manual refresh button for assignment data

#### Chat Integration
- Modified `sendChat()` to include assignment context in system prompt
- Beatrice now has access to assignment details when responding

### 3. Background Script Handler (`extension/background.js`)

Added message handler for assignment context:

#### New Message Type
- `GET_ASSIGNMENT_CONTEXT` - Fetches assignment files from GitHub API

#### Implementation
- `handleGetAssignmentContext()` - Processes request and returns parsed data
- Fetches multiple files in parallel
- Handles missing files gracefully
- Parses README and rubric
- Builds summary for chat context

#### Helper Functions
- `parseAssignmentReadme()` - Duplicated in background for server-side parsing
- `parseRubric()` - Duplicated in background for server-side parsing

### 4. Styling (`extension/sidepanel.css`)

Added visual elements for Codespace features:

#### Codespace Status
- `.repo-status.codespace` - Blue highlight with lightning bolt icon
- Indicates active Codespace connection

#### Assignment Banner
- `.assignment-banner` - Gradient banner showing assignment info
- `.assignment-title` - Prominent assignment name
- `.assignment-deadline` - Due date with calendar icon
- `.assignment-points` - Point value with star icon

#### Context Card
- `.assignment-context-card` - Bordered card for detailed context
- Displays learning outcomes and requirements

#### Refresh Button
- `.btn-refresh-assignment` - Button to reload assignment context
- Includes refresh icon

### 5. Documentation

Created comprehensive documentation:

#### `extension/CODESPACE_INTEGRATION.md`
- Complete feature documentation
- Setup instructions for instructors and students
- Usage examples and workflows
- API reference
- File format guidelines
- Troubleshooting guide
- Security considerations
- Best practices

#### `examples/instructor-notes-example.md`
- Example instructor notes structure
- Sample notes.md with teaching tips
- Complete solution.md with implementation
- Common errors guide
- Detailed grading rubric
- Feedback templates

## How It Works

### For Students

1. **Open Assignment in Codespace**
   - Student accepts GitHub Classroom assignment
   - Opens repository in Codespace
   - Installs Beatrice extension

2. **Automatic Context Loading**
   - Beatrice detects Codespace environment
   - Extracts repository information
   - Fetches README.md and rubric.md
   - Displays assignment banner

3. **Context-Aware Chat**
   - Student asks questions about assignment
   - Beatrice has full assignment context
   - Responses reference requirements and rubric
   - Provides targeted guidance

### For Instructors

1. **Create Assignment Repository**
   - Add README.md with instructions
   - Add rubric.md with grading criteria
   - Create .instructor/ directory
   - Add instructor notes and solutions

2. **Access in Codespace**
   - Open assignment repo in Codespace
   - Beatrice loads all files including instructor notes
   - Full context available for grading and support

3. **Student Support**
   - Review common errors from notes
   - Reference solution guide
   - Provide consistent feedback
   - Track grading criteria

## File Structure

### Student-Visible Files
```
assignment-repo/
├── README.md              # Assignment instructions
├── rubric.md              # Grading rubric
├── REQUIREMENTS.md        # Detailed specifications (optional)
├── outcomes.yaml          # Learning outcomes (optional)
├── starter/               # Starter code
└── tests/                 # Test cases
```

### Instructor-Only Files
```
assignment-repo/
└── .instructor/           # Hidden from students
    ├── notes.md          # Teaching notes
    ├── solution.md       # Complete solution
    ├── common-errors.md  # Common mistakes
    └── grading-guide.md  # Grading instructions
```

## Key Features

### Automatic Detection
- No manual configuration needed
- Works automatically in any GitHub Codespace
- Detects repository from URL and page content

### Comprehensive Parsing
- Extracts structured data from markdown
- Identifies sections (outcomes, requirements, instructions)
- Parses rubric tables
- Handles missing files gracefully

### Context-Aware Assistance
- Assignment details included in chat context
- Beatrice can reference specific requirements
- Answers aligned with rubric criteria
- Understands learning outcomes

### Instructor Support
- Private notes accessible only to instructors
- Solution guides for reference
- Common error patterns documented
- Grading guidelines standardized

### Security
- Instructor notes protected in .instructor/ directory
- GitHub token required for access
- Respects repository permissions
- No data transmitted to external servers

## Usage Examples

### Student Questions

**"What are the requirements?"**
```
Beatrice: This assignment requires:
- Implement Perceptron class with forward/backward pass
- Pass all unit tests
- Write analysis of results
- Follow code style guidelines

Due: March 15, 2026 | 100 points
```

**"How is this graded?"**
```
Beatrice: Grading Criteria:
- Implementation (40 points): Correct perceptron with proper gradient descent
- Testing (30 points): All unit tests pass, edge cases handled
- Code Quality (20 points): Clean code, documentation, style guide
- Analysis (10 points): Written analysis of results
```

### Instructor Queries

**"Show common errors"**
```
Beatrice: From instructor notes:

Common Student Mistakes:
1. Incorrect gradient direction (using += instead of -=)
2. Forgetting to average gradients over batch size
3. Missing bias term in forward pass
4. Wrong activation derivative calculation

See common-errors.md for detailed explanations.
```

## Technical Details

### API Calls
- Uses GitHub Contents API: `/repos/{owner}/{repo}/contents/{path}`
- Requires GitHub token with `repo` scope
- Handles rate limiting gracefully
- Caches results to minimize API calls

### Parsing Strategy
- Regex-based section detection
- Markdown table parsing for rubrics
- Flexible format handling
- Graceful degradation for malformed files

### Performance
- Parallel file fetching
- Client-side parsing
- Minimal API calls
- Cached context

## Future Enhancements

Possible additions:
- Real-time file watching for updates
- Diff-based context updates
- Integration with GitHub Actions for auto-grading
- Progress tracking dashboard
- Peer review features
- Voice-based assistance
- Code analysis and suggestions

## Testing Recommendations

### For Instructors
1. Create test assignment repository
2. Add sample README and rubric
3. Create .instructor/ directory with notes
4. Open in Codespace
5. Verify Beatrice loads context correctly
6. Test chat with assignment questions

### For Students
1. Accept test assignment
2. Open in Codespace
3. Install Beatrice extension
4. Verify assignment banner appears
5. Ask questions about requirements
6. Verify responses reference assignment context

## Deployment

### Prerequisites
- GitHub Classroom account
- Repository with assignment files
- Beatrice extension installed
- GitHub token configured

### Setup Steps
1. Create assignment repository structure
2. Add README.md and rubric.md
3. (Optional) Add .instructor/ notes
4. Create GitHub Classroom assignment
5. Enable Codespaces for assignment
6. Share invitation link with students

## Support Resources

- Main documentation: `extension/CODESPACE_INTEGRATION.md`
- Instructor examples: `examples/instructor-notes-example.md`
- Classroom guide: `extension/CLASSROOM.md`
- Setup guide: `CLASSROOM_QUICKSTART.md`

## Summary

This implementation enables Beatrice to provide context-aware assistance in GitHub Codespaces by automatically detecting the environment, fetching assignment files, parsing structured information, and including it in chat context. Both students and instructors benefit from having assignment details, rubrics, and (for instructors) private notes readily accessible through natural conversation with Beatrice.
