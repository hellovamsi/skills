# Interview practice

Run a timed behavioral interview using saved stories. Tell the user that practice leaves projects untouched and saves a report and question history under `evaluations/`. Skip setup, scratch files, filing and archiving.

## Plan

1. Read `settings.yaml` in the selected story directory, using [defaults](../assets/settings.yaml) for missing keys. Use `test_me.session_duration` in minutes. Load `evaluations/state.yaml` if present. Treat missing history as empty.
2. Accept a professional focus such as mentorship, crisis management or cross-functional collaboration. For an unrelated focus, ask the user to choose another or use rotation. Without a focus, use the defaults followed by discovered categories, removing duplicates in order. Start at index zero. Reduce the saved index modulo the current pool size before selecting.
3. Read metadata and notes for [recognized projects](filing.md). Identify stories that demonstrate the focus. For zero matches offer another focus or a separate capture session. For one match explain the limited material and wait for confirmation to continue.
4. Combine [interview questions](interview-questions.md) with all project `answers_interview_questions`. Remove duplicates. Prioritize relevance, then unasked questions, then the least recently asked. Never repeat a question in the session.

## Interview

Start the clock at the first question. Ask one direct, formal question at a time. Avoid coaching, follow-ups and interim scores. Record actual question and answer timestamps and elapsed seconds. If timing is unavailable, disclose that and agree on a question count instead. Never fabricate timestamps or speed assessments.

After each answer, check for a stop request, elapsed seconds ≥ 60 × session duration, or an exhausted pool. Finish after the current answer when any applies. Respect cancellation without saving if requested.

## Report and history

Show each question, timestamps, elapsed seconds and feedback on situation, task, action and result (STAR). Compare factual claims with the saved evidence, distinguishing missing support from contradictions. Evaluate relevance, coherence, personal contribution, specific details and measurable outcomes.

Summarize patterns across answers, inconsistencies, terminology, impact and timing (90–180 seconds is a practice target). End with three concrete priorities. Save the report as `evaluations/eval-YYYY-MM-DD-HHMM.md`, adding a suffix on collision. Only after verifying the report, merge the session into `evaluations/state.yaml`.

```yaml
focus_area_rotation:
  discovered: []
  defaults: [leadership, conflict, execution]
  current_index: 0
last_session:
  date: YYYY-MM-DD
  focus_area: leadership
  duration_minutes: 30
  questions_asked: 1
question_history:
  - text: "Tell me about a time you had to align stakeholders with competing priorities."
    source: interview-questions.md
    focus_area: leadership
    times_asked: 1
    last_asked: YYYY-MM-DD
```

Record real session values. Increment each used question's count and date once. Append new user-supplied categories only if absent from both lists. Advance and wrap the rotation index only after an automatically chosen session. Preserve history for unused questions.
