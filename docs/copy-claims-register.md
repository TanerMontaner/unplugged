# Unplugged — Copy Claims Register

> Every science claim in user-facing copy must be approved here before shipping.
> CI pipeline checks for disallowed phrases.

## Approved Claims (Use These Exact Phrasings)

### Focus Interruption Cost
- **Approved:** "Research in knowledge work suggests interruptions can create a long recovery cost. Some studies cite ~23 minutes to fully resume an interrupted task."
- **Source:** Mark, Gonzalez & Harris (2005); subsequent work by Gloria Mark, Microsoft Research
- **Context:** Use in Focus Blocks education, "Why it works" screen

### 90-Minute Focus Cycles
- **Approved:** "Many people work best in cycles; studies on ultradian rhythms often discuss ~90-100 minute cycles."
- **Source:** PubMed (ultradian rhythms in task performance)
- **Context:** Use to explain Focus Block durations

### Implementation Intentions
- **Approved:** "If-then planning has meta-analytic support for improving goal attainment."
- **Source:** Gollwitzer & Sheeran (2006) meta-analysis
- **Context:** Use to explain pledge/commitment mechanism

### Mental Contrasting (MCII/WOOP)
- **Approved:** "Mental contrasting with implementation intentions shows small-to-moderate effect sizes for goal attainment."
- **Source:** Oettingen & Gollwitzer research program
- **Context:** Use in education content only

### Habit Formation
- **Approved:** "Building consistent routines can help reinforce intentional behavior over time."
- **Source:** General behavioral science (no specific citation needed for this level of claim)
- **Context:** General app copy, streak explanations

## Disallowed Claims (NEVER Use)

### Harvard Goals Study
- **BANNED:** "Harvard/Yale study proves writing goals makes you X% more successful"
- **Why:** Dominican University explicitly debunked this as an urban myth. The study never happened.

### Dopamine Reset Timelines
- **BANNED:** "Your dopamine receptors reset in exactly X days/weeks"
- **BANNED:** "Dopamine detox scientifically proven to..."
- **BANNED:** "Your brain resets exactly in X time"
- **Why:** Neuroscience does not support precise dopamine "reset" timelines. Oversimplification.

### Medical/Clinical Language
- **BANNED:** "clinically proven"
- **BANNED:** "medically recommended"
- **BANNED:** "treats addiction"
- **BANNED:** "cures"
- **BANNED:** "guaranteed results"
- **BANNED:** "scientifically guaranteed"
- **Why:** Unplugged is a wellness/habit app, not a medical device.

### Absolute Neuroscience Claims
- **BANNED:** "Your brain does X when you..."
- **BANNED:** "Dopamine does exactly..."
- **BANNED:** "Neural pathways rewire in..."
- **Why:** Oversimplified neuroscience undermines credibility.

## Banned Phrase List (For CI Scanner)

```
Harvard study proves
guaranteed
dopamine reset in exactly
clinically proven
medically recommended
treats addiction
cures addiction
scientifically guaranteed
your brain resets
neural pathways rewire in exactly
```

## Process

1. If you want to add a new science claim to the app, add it to the Approved section first with a source
2. Get approval before shipping
3. CI will reject any copy containing phrases from the Banned list
