# Course Repository Example Structure

This directory contains example YAML files showing the expected structure for course repositories that BEATRICE can parse.

## Files

- `course.yaml` - Course metadata, schedule, and assessments
- `outcomes.yaml` - Learning outcomes with Bloom taxonomy levels
- `rubric-example.yaml` - Example rubric structure

## Full Repository Structure

```
my-deep-learning-course/
├── course.yaml
├── outcomes.yaml
├── modules/
│   ├── week-01/
│   │   ├── lecture-01-intro.md
│   │   ├── lecture-02-activation.md
│   │   ├── lab-01-perceptron.md
│   │   └── assignment.yaml
│   ├── week-02/
│   │   └── ...
│   └── week-03/
│       └── ...
├── rubrics/
│   ├── lab-rubric.yaml
│   ├── midterm-rubric.yaml
│   └── final-project-rubric.yaml
├── lectures/
│   ├── slides/
│   └── recordings/
├── assignments/
│   ├── assignment-01/
│   └── assignment-02/
└── .beatrice/
    ├── session-plans/
    ├── evidence/
    └── analytics/
```

## YAML Schema Notes

### course.yaml
- Required fields: `code`, `title`, `term`, `instructor`
- Schedule includes week-by-week topics and outcome mappings
- Assessments include weights and types

### outcomes.yaml
- Each outcome has unique `id`
- Uses Bloom taxonomy levels
- Maps to specific assessments
- Lists required skills

### Rubric YAML
- Criterion-based structure
- 4-5 level scale
- Concrete indicators for each level
- Maps to learning outcomes
