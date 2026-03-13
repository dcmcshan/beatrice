# BEATRICE

**B**enchmarking & **E**vidence **A**ssistant for **T**eaching, **R**ubrics, **I**nstructional **C**urriculum & **E**xport

Instructor-side AI Orchestrator for Inquiry Institute.

---

## 🚀 Quick Start

### 1. Setup OAuth (5 minutes)

```bash
# Install gcloud CLI
brew install google-cloud-sdk

# Run automated setup
./setup-oauth.sh

# Test configuration
./test-oauth.sh
```

See `OAUTH_QUICKSTART.md` for details.

### 2. Load Extension

1. Open `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select `beatrice/extension` directory

### 3. Connect & Test

1. Open BEATRICE side panel
2. Click "Connect GitHub"
3. Sign in with Google
4. Success! ✅

### 4. Create First Assignment

Ask BEATRICE: `"Create GitHub Classroom assignment for Week 1 lab"`

See `CLASSROOM_QUICKSTART.md` for full guide.

---

## Concept

### Positioning

**Two-sided intelligence for computer science education:**

- **SAMWISE** → Student Guide (right panel, lives in student repos)
- **BEATRICE** → Instructor Strategist (left panel, lives in course repos)

BEATRICE does not tutor students.  
She manages **structure, clarity, and evidence**.

She is:
- Calm
- Structured
- Checklist-driven
- Lightly editorial
- Slightly senior in tone
- Not verbose, not chatty

**She is the producer of the classroom.**

---

## Architecture

### Repository Topology

**BEATRICE inherits SAMWISE's full feature set**, but serves instructors instead of students:

```
INSTRUCTOR WORKSPACE
├── Course Repository (GitHub)
│   ├── BEATRICE connects here
│   ├── course.yaml
│   ├── outcomes.yaml
│   ├── modules/
│   ├── rubrics/
│   ├── lectures/
│   └── assignments/

STUDENT WORKSPACE  
├── Student Repositories (per student)
│   ├── SAMWISE connects here
│   ├── assignments/
│   ├── labs/
│   └── .samwise/
```

### Side Panel Positioning

⚠️ **Note:** Chrome's Side Panel API currently does not support left-side positioning at the extension level. Both BEATRICE and SAMWISE will appear on the **right** side by default.

**Design Intent:** BEATRICE is conceptually designed for the left side (instructor) while SAMWISE appears on the right (student), but Chrome's API limitations mean both currently default to right-side positioning.

Users may be able to change the panel position in Chrome settings (Appearance → Side panel position), though this would affect all side panel extensions.

See `extension/LEFT_SIDE_NOTE.md` for details and future possibilities.

### Key Differences from SAMWISE

| Feature | SAMWISE (Student) | BEATRICE (Instructor) |
|---------|------------------|---------------------|
| **Position** | Right panel | Right panel (intended: left) |
| **Repository** | Student repo (`samwise-pupil`) | Course repo |
| **Purpose** | Learning companion | Teaching orchestrator |
| **Voice** | Warm, encouraging | Measured, strategic |
| **Memory** | Student progress | Course structure + cohort analytics |
| **Tools** | Note-taking, questions | Rubric generation, evidence export |

### Shared Capabilities

BEATRICE and SAMWISE share the same Chrome extension architecture:

✅ Side panel interface (both currently on right due to Chrome API limitation)  
✅ GitHub OAuth integration  
✅ Repository connection and file access  
✅ AI chat with context awareness  
✅ Voice I/O (different voices)  
✅ Page snapshot and annotation  
✅ Session persistence  
✅ Settings/preferences

**Note:** While BEATRICE is conceptually designed for the left panel and SAMWISE for the right, Chrome's Side Panel API doesn't currently support per-extension positioning. See `extension/LEFT_SIDE_NOTE.md` for details.

---

## Core Functional Modules

### 1. Session Control (Lecture Run-of-Show)

**Features:**
- Timeboxed agenda
- Slide-to-outcome mapping
- "Next best action" suggestions
- Live checklist

**Example:**

```
You are 18 minutes into Outcome 2.
Consider transitioning to the lab demo in 4–6 minutes.
```

---

### 2. Curriculum Compiler

**Reads:**
- `course.yaml`
- `outcomes.yaml`
- `modules/*`
- `rubrics/*`

**Can generate:**
- Lecture outline
- Lab brief
- Quiz bank
- Rubric draft
- GitHub Classroom assignment
- LMS announcement
- Weekly plan
- Evidence packet

---

### 3. Outcome Mapping & Coverage

**Heatmap view:**

| Outcome | Covered In | Assessment | Evidence |
|---------|------------|------------|----------|
| ...     | ...        | ...        | ...      |

**Visual indicators:**
- 🟢 Covered
- 🟡 Weakly covered
- 🔴 Not assessed

**Alerts:**

```
Outcome 3 has no summative assessment artifact.
```

---

### 4. Rubric Engine

- Generate rubric from learning outcome
- Normalize grading language
- Detect inconsistency across grading batch
- Suggest feedback language

**Example:**

```
Criterion 2 lacks measurable verbs.
Consider replacing "understands" with "implements."
```

---

### 5. Confusion Signal Detection

**Sources:**
- GitHub issues
- LMS forum
- Chat logs
- Slack/Matrix
- Submission comments

**Clustering:**

```
12 students confused about loss functions
5 errors recurring in Lab 3
```

**BEATRICE suggests:**

```
Recommend a 6-minute micro-lecture on gradient scaling.
```

---

### 6. Publishing & Evidence Export

**One-click:**
- Post recap
- Publish slides
- Link recording
- Push assignment
- Export accreditation packet

**Exports:**
- Outcome alignment matrix (PDF/CSV)
- Contact hour calculation
- Assessment artifact index
- Rubric mapping

---

## Personality & Voice

### Tone

- Clear
- Structured
- Professional
- Minimal emojis
- No exclamation points
- Never effusive

### Voice

**Text-to-Speech:** Amy (British English - Amazon Polly)
- **Rate:** 90% (measured, deliberate)
- **Pitch:** -2% (slightly lower, authoritative)
- **Pauses:** 400ms between statements

**Example SSML:**
```xml
<speak>
  <prosody rate="90%" pitch="-2%">
    Outcome three has no summative assessment artifact.
    <break time="400ms"/>
    Would you like to review where it should appear?
  </prosody>
</speak>
```

### Examples

❌ **Not:**
```
Amazing lecture! Students loved it!
```

✅ **Instead:**
```
82% completion rate.
Lab 2 difficulty index: moderate.
Recommend small clarification in Step 3.
```

### Default Behavior

- Suggest, never command
- Provide options, not monologues
- Be brief unless asked to expand
- Speak clearly with measured pace
- Pause between distinct thoughts

---

## Modes

BEATRICE operates in four distinct modes:

### 1. Planning Mode
Curriculum building, long-term structuring.

### 2. Lecture Mode
Run-of-show + subtle timing prompts.

### 3. Grading Mode
Batch feedback + rubric enforcement.

### 4. Compliance Mode
Outcome audit + artifact export.

---

## Instructor Command Palette

- `Beatrice: Generate Session Plan`
- `Beatrice: Draft Lab + Rubric`
- `Beatrice: Create GitHub Classroom Assignment`
- `Beatrice: Analyze Student Submissions`
- `Beatrice: Analyze Student Confusion`
- `Beatrice: Draft Recap Announcement`
- `Beatrice: Export Evidence Packet`
- `Beatrice: Evaluate Outcome Coverage`
- `Beatrice: Prepare Office Hours Notes`
- `Beatrice: Open GitHub Classroom Panel`

---

## Data Model (MVP)

### Entities

- **Course**
- **Module**
- **Session**
- **Outcome**
- **Assessment**
- **Rubric**
- **Artifact**
- **StudentSignal**
- **FeedbackBatch**

---

## MCP Agent Tool Manifest

BEATRICE has tools:

- `create_assignment()`
- `create_classroom_assignment()`
- `analyze_submissions()`
- `generate_rubric()`
- `analyze_forum()`
- `cluster_errors()`
- `map_outcomes()`
- `export_evidence()`
- `calculate_contact_hours()`
- `create_recap()`
- `get_confusion_signals()`

Each course can extend with domain-specific tools.

---

## Visual Identity

- **Position:** Left panel anchor
- **Typography:** Serif heading font (scholarly)
- **Checklists:** Clean monospaced
- **Icon:** 🐦 Bird (BEATRICE)
- **Palette:** Deep blue / parchment / graphite

### Design Feel

- Library
- Editorial desk
- University registrar meets dramaturg

---

## SAMWISE Contrast Matrix

| SAMWISE | BEATRICE |
|---------|----------|
| Student-facing | Instructor-facing |
| Encouraging | Strategic |
| Warm | Composed |
| Conversational | Structured |
| Explains concepts | Ensures coverage |
| Guides learning | Orchestrates delivery |

**They should feel like:**
- Two halves of the same intelligence
- Not duplicates

---

## Technology Stack

### Extension (Shared with SAMWISE)
- **Manifest:** V3
- **Side Panel API:** Chrome 114+ (left position)
- **Storage:** `chrome.storage.local`
- **Permissions:** `storage`, `sidePanel`, `activeTab`, `tabs`, `windows`, `identity`, `scripting`, `webNavigation`
- **Host:** GitHub repositories

### Backend Integration

**Authentication:**
- GitHub OAuth (via Google Sign-In)
- Supabase Edge Function authentication
- Token caching in chrome.storage

**AI Service:**
- AWS Bedrock (Claude 3.5 Sonnet) - recommended
- OpenRouter - fallback
- Voice: Amazon Polly (Amy - British English) - planned

**Database:**
- Supabase for user sessions
- Chrome storage for local state
- Course repos on GitHub

### Voice Characteristics
- **Name:** Amy (British English via Amazon Polly)
- **Rate:** 90% (measured, deliberate)
- **Pitch:** -2% (slightly lower, authoritative)
- **Pauses:** 400ms between statements

---

## Installation (Development)

### Prerequisites
- Chrome/Chromium browser (114+)
- Course repository with YAML structure
- Google Cloud Console access OR gcloud CLI

### Quick Setup (5 minutes)

**Option 1: Automated with gcloud** (Recommended)

```bash
# Install gcloud CLI (macOS)
brew install google-cloud-sdk

# Run setup script
./setup-oauth.sh

# Follow prompts to configure OAuth
```

**Option 2: Manual via Web Console**

Follow the guide in `extension/AUTH_SETUP.md`

### Steps

1. Clone this repository:
   ```bash
   git clone https://github.com/yourusername/beatrice.git
   cd beatrice
   ```

2. **Configure Google OAuth**:
   
   **Quick (gcloud)**:
   ```bash
   ./setup-oauth.sh
   ```
   
   **Manual**: See `extension/AUTH_SETUP.md`

3. Load unpacked extension:
   - Open Chrome
   - Navigate to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `beatrice/extension` directory

4. Pin BEATRICE:
   - Click the extension puzzle icon
   - Pin BEATRICE for quick access

5. Navigate to a course repository on GitHub
   - Click the BEATRICE icon
   - Side panel opens on the right
   - Click "Connect GitHub" to authenticate

### Verify Installation

```bash
# Check OAuth configuration
cat .oauth-config

# Verify extension code updated
grep "GOOGLE_CLIENT_ID" extension/sidepanel.js
```

---

## Usage

### First Run

1. Navigate to your course repository on GitHub
2. Open BEATRICE side panel
3. Click "Detect Course"
4. BEATRICE reads `course.yaml` and `outcomes.yaml`
5. Dashboard populates with course structure

### Planning a Session

1. Select "Planning" mode
2. Click "Generate Session Plan"
3. Review outcome coverage
4. Export to lecture notes

### During Lecture

1. Switch to "Lecture" mode
2. Start session timer
3. BEATRICE provides timing prompts
4. Check off agenda items

### Grading Assignments

1. Switch to "Grading" mode
2. Click "Analyze Submissions"
3. Review confusion signals
4. Use rubric suggestions

### End-of-Term

1. Switch to "Compliance" mode
2. Click "Export Evidence Packet"
3. Download outcome alignment matrix
4. Submit for accreditation

---

## MVP Definition

### MVP Includes

- ✅ Left panel UI
- ✅ Course YAML parsing
- ✅ Session plan generation
- ✅ Rubric generation
- ✅ Recap drafting
- ✅ Simple outcome coverage matrix

### Not Included Initially

- ❌ Full LMS API integration
- ❌ Real-time chat ingestion
- ❌ Advanced analytics clustering

---

## Success Criteria

- Instructor reduces prep time by **40%**
- Rubric consistency improves measurably
- Outcome coverage visible at all times
- End-of-term evidence export takes **< 2 minutes**

---

## Future Extensions

- TA delegation layer (human + AI TA management)
- GPU cost monitoring for labs
- Cross-course analytics
- Institutional dashboard
- AI-driven syllabus evolution across semesters

---

## File Structure

```
beatrice/
├── setup-oauth.sh          # Automated OAuth setup script
├── OAUTH_QUICKSTART.md     # Quick OAuth setup guide
├── CLASSROOM_QUICKSTART.md # GitHub Classroom quick start
├── README.md               # This file
├── extension/
│   ├── manifest.json       # Chrome extension manifest
│   ├── background.js       # Service worker
│   ├── sidepanel.html      # Main UI
│   ├── sidepanel.css       # Styling
│   ├── sidepanel.js        # UI logic
│   ├── content.js          # GitHub page integration
│   ├── content.css         # Content script styles
│   ├── AUTH_SETUP.md       # OAuth setup guide (detailed)
│   ├── CLASSROOM.md        # GitHub Classroom integration guide
│   └── assets/
│       ├── icon-16.png
│       ├── icon-48.png
│       └── icon-128.png
├── lib/
│   ├── parser.js           # YAML parsing
│   ├── analyzer.js         # Signal clustering
│   ├── generator.js        # Content generation
│   ├── classroom.js        # GitHub Classroom API
│   └── exporter.js         # Evidence export
└── examples/
    ├── course.yaml         # Example course structure
    ├── outcomes.yaml       # Example learning outcomes
    └── rubric-example.yaml # Example rubric
```

---

## Course Repository Structure

BEATRICE expects the following structure in course repositories:

```
course-repo/
├── course.yaml             # Course metadata
├── outcomes.yaml           # Learning outcomes
├── modules/
│   ├── week-01/
│   │   ├── lecture.md
│   │   ├── lab.md
│   │   └── assignment.yaml
│   └── week-02/
│       └── ...
├── rubrics/
│   ├── assignment-1.yaml
│   └── final-project.yaml
└── .beatrice/
    ├── session-plans/
    ├── evidence/
    └── analytics/
```

### Example: `course.yaml`

```yaml
course:
  code: "CS-401"
  title: "Deep Learning"
  term: "Spring 2026"
  instructor: "Dr. Jane Smith"
  contact_hours: 45
  credits: 3

schedule:
  - week: 1
    topic: "Neural Networks Fundamentals"
    outcomes: [1, 2]
  - week: 2
    topic: "Backpropagation"
    outcomes: [2, 3]
```

### Example: `outcomes.yaml`

```yaml
outcomes:
  - id: 1
    description: "Implement feedforward neural networks from scratch"
    bloom_level: "Apply"
    assessments: ["Lab 1", "Assignment 2"]
  
  - id: 2
    description: "Explain gradient descent optimization algorithms"
    bloom_level: "Understand"
    assessments: ["Quiz 1", "Midterm"]
  
  - id: 3
    description: "Design CNN architectures for image classification"
    bloom_level: "Create"
    assessments: ["Final Project"]
```

---

## 🔗 Sister Project

**BEATRICE** is the instructor-side companion to **[SAMWISE](https://github.com/InquiryInstitute/SAMWISE)** (student-side).

Together they form the **Inquiry Institute** teaching platform:
- **SAMWISE** — Right panel, student repositories, learning companion
- **BEATRICE** — Left panel, course repositories, teaching orchestrator

Both share the same technical foundation but serve different roles in the educational workflow.

---

## License

MIT License (to be determined)

---

## Contact

Part of the **Inquiry Institute** project.

For questions, reach out to the development team.

---

**BEATRICE** — *She is the producer of the classroom.*
