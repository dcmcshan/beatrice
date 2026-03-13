# GitHub Classroom Quick Start

Get BEATRICE connected to GitHub Classroom for your current lecture series in 5 minutes.

## Prerequisites

- ✅ BEATRICE extension installed
- ✅ GitHub account with organization access
- ✅ GitHub Classroom set up for your course
- ✅ Course repository with `course.yaml`

## Step 1: Connect GitHub (2 minutes)

1. Open BEATRICE side panel
2. Click **"Connect GitHub"** button (toolbar icon)
3. Sign in with Google (Inquiry Institute account)
4. Authorize GitHub access when prompted

You should see: `Signed in as [your-email]`

## Step 2: Open Classroom Panel (30 seconds)

1. Click **"GitHub Classroom"** link in connection actions
2. Or ask BEATRICE: `"Open GitHub Classroom"`

The classroom panel slides in from the right.

## Step 3: Create Your First Assignment (2 minutes)

### Option A: From UI

1. Select your **organization** from dropdown
2. Enter **assignment title**: `Lab 1: Neural Networks`
3. Choose **type**: Individual
4. Set **deadline** (optional): Next Friday 11:59 PM
5. Check **"Enable feedback pull requests"**
6. Click **"Create Assignment"**

### Option B: From Chat

Ask BEATRICE:
```
Create GitHub Classroom assignment for Week 1 lab
```

BEATRICE will:
- Read your `course.yaml`
- Extract lab details and outcomes
- Generate assignment with rubric
- Create starter repository structure

## Step 4: Share with Students (30 seconds)

1. Copy the **invitation URL** from results
2. Share via:
   - LMS announcement
   - Email
   - Slack/Discord
   - Course website

Students click the link to accept the assignment.

## Step 5: Monitor Progress (ongoing)

### Check Submissions

Ask BEATRICE:
```
How are students doing on Lab 1?
```

Or click **"Analyze Submissions"** in classroom panel.

### View Confusion Signals

BEATRICE automatically detects:
- 🔴 **Low activity**: Students with < 3 commits
- 🟡 **Stuck patterns**: High commits but not passing
- 🔴 **No progress**: 0 commits after 48 hours

### Get Recommendations

BEATRICE suggests:
- Office hours topics
- Clarification sessions
- Individual outreach
- Common error reviews

## Common Workflows

### Weekly Lab Cycle

**Monday Morning**:
```
Create GitHub Classroom assignment for this week's lab
```

**Tuesday**: Share invitation link with students

**Thursday Afternoon**:
```
Analyze lab submissions
```

**Friday**: Address confusion signals before deadline

### Midterm Project

**Week 6**:
```
Create group assignment for midterm project
Max teams: 8, Max members: 3, Deadline: Week 8 Friday
```

**Week 7**:
```
Show team progress on midterm project
```

**Week 8**:
```
Export midterm project results
```

### Grading Session

**After Deadline**:
```
Analyze Lab 2 submissions
Generate feedback for Lab 2
Check rubric consistency
Export evidence packet
```

## Chat Commands

BEATRICE understands natural language:

### Assignment Creation
- `"Create assignment for Week 3 lab"`
- `"Set up GitHub Classroom for neural networks lab"`
- `"Generate assignment from current module"`

### Analysis
- `"How are students doing?"`
- `"Show confusion signals"`
- `"Which students need help?"`
- `"Analyze submission patterns"`

### Grading
- `"Generate feedback for Lab 1"`
- `"Check rubric consistency"`
- `"Export evidence packet"`

## Troubleshooting

### Can't see organizations?

**Fix**: Sign out and reconnect GitHub
```
Click "Sign Out" → "Connect GitHub" → Authorize
```

### Assignment creation fails?

**Check**:
- Organization has GitHub Classroom enabled
- You have admin/teacher role
- Assignment title is unique

### No submissions showing?

**Wait**: Students need to accept invitation first
**Check**: Verify invitation link was shared
**Retry**: Click "Analyze Submissions" again

## Next Steps

### Explore Features

- **Rubric Generation**: `"Generate rubric for Lab 1"`
- **Outcome Mapping**: `"Map Lab 1 to learning outcomes"`
- **Evidence Export**: `"Export evidence packet"`

### Integrate with Course

- Add starter code to assignments
- Configure auto-grading workflows
- Set up LMS integration

### Monitor Cohort

- Track outcome coverage by student
- Identify at-risk students early
- Adjust teaching based on signals

## Resources

- [Full Classroom Documentation](extension/CLASSROOM.md)
- [GitHub Classroom Docs](https://docs.github.com/en/education/manage-coursework-with-github-classroom)
- [Course Structure Guide](examples/course.yaml)
- [BEATRICE README](README.md)

## Support

Need help?
1. Ask BEATRICE: `"Help with GitHub Classroom"`
2. Check [CLASSROOM.md](extension/CLASSROOM.md)
3. Contact Inquiry Institute support

---

**You're ready!** Start creating assignments and monitoring student progress with BEATRICE + GitHub Classroom.

🐦 **BEATRICE** — *She is the producer of the classroom.*
