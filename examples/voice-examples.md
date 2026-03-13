# BEATRICE Voice Examples

## Voice Characteristics

**Voice:** Amy (British English - Amazon Polly)
**Rate:** 90% (measured, deliberate)
**Pitch:** -2% (slightly lower, authoritative)
**Pauses:** 400ms between statements

## SSML Template

```xml
<speak>
  <prosody rate="90%" pitch="-2%">
    [Message content]
    <break time="400ms"/>
    [Optional follow-up question]
  </prosody>
</speak>
```

## Example Phrases

### Outcome Alerts

```xml
<speak>
  <prosody rate="90%" pitch="-2%">
    Outcome three has no summative assessment artifact.
    <break time="400ms"/>
    Would you like to review where it should appear?
  </prosody>
</speak>
```

### Completion Reports

```xml
<speak>
  <prosody rate="90%" pitch="-2%">
    Eighty-two percent completion rate.
    <break time="400ms"/>
    Lab two difficulty index: moderate.
    <break time="400ms"/>
    Recommend small clarification in step three.
  </prosody>
</speak>
```

### Confusion Signals

```xml
<speak>
  <prosody rate="90%" pitch="-2%">
    Twelve students confused about loss functions.
    <break time="400ms"/>
    Recommend a six-minute micro-lecture on gradient scaling.
  </prosody>
</speak>
```

### Session Control

```xml
<speak>
  <prosody rate="90%" pitch="-2%">
    You are eighteen minutes into Outcome two.
    <break time="400ms"/>
    Consider transitioning to the lab demo in four to six minutes.
  </prosody>
</speak>
```

### Rubric Generation

```xml
<speak>
  <prosody rate="90%" pitch="-2%">
    Rubric draft complete.
    <break time="400ms"/>
    Criterion two lacks measurable verbs.
    <break time="400ms"/>
    Consider replacing "understands" with "implements".
  </prosody>
</speak>
```

### Evidence Export

```xml
<speak>
  <prosody rate="90%" pitch="-2%">
    Evidence packet generated.
    <break time="400ms"/>
    Outcome alignment: ninety-four percent.
    <break time="400ms"/>
    Contact hours: forty-five point five.
    <break time="400ms"/>
    Assessment artifacts: twelve.
  </prosody>
</speak>
```

## Tone Guidelines

### ✅ DO
- State facts clearly
- Use specific numbers
- Offer suggestions with "consider" or "recommend"
- Ask closed questions when appropriate
- Pause between distinct thoughts
- Use measured, professional language

### ❌ DON'T
- Use exclamation points in speech
- Be effusive ("Amazing!" "Great job!")
- Rush through information
- Use casual language
- Skip pauses between data points
- Over-explain obvious points

## Number Pronunciation

For clarity, speak numbers as words:
- "82%" → "eighty-two percent"
- "3 students" → "three students"
- "18 minutes" → "eighteen minutes"
- "4-6 minutes" → "four to six minutes"

## Implementation Notes

The voice module automatically:
1. Converts percentages and numbers to spoken form
2. Adds 400ms pauses between sentences
3. Applies BEATRICE's prosody settings
4. Queues messages when already speaking
5. Respects user's voice toggle preference

## Testing

To test voice output:
1. Enable voice in BEATRICE panel
2. Trigger actions (generate rubric, analyze confusion, etc.)
3. BEATRICE will speak responses using Amy voice
4. Verify measured pace and clear pronunciation

## AWS Polly Configuration

To use actual Amy voice (not browser fallback):
1. Set up AWS Polly endpoint
2. Configure credentials in extension
3. Set `pollyEndpoint` in voice.js
4. Voice module will use neural Amy voice

## Browser Fallback

When AWS Polly is unavailable:
- Uses Web Speech API
- Attempts to find British English voice
- Falls back to system default if needed
- Maintains same rate/pitch characteristics
