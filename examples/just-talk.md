# From a conversation to a project

Use a private working directory. On first capture, accept the defaults or choose a fixed number of questions, an adaptive conversation, a tone and a status line. Follow-ups draw out what changed without inventing detail.

## Fictional example

> **You** — At Harbor Books, we used to spend two hours reconciling orders every Friday. I wrote a script and got it down to 15 minutes.
>
> **Agent** — What still needed a person to look at it?
>
> **You** — Orders without a matching payment. The script listed those for us. That’s all I want to cover.
>
> **Agent** — Should I file this under Order reconciliation at Harbor Books in `order-reconciliation/`?
>
> **You** — Yes.

The agent creates the following project in `career-stories/` after confirmation.

```text
order-reconciliation/
├── order-reconciliation.yaml
└── source-data/
    └── 2026-03-01-talk-weekly-orders.md
```

```yaml
company: Harbor Books
project: Order reconciliation
description: A script cut weekly reconciliation from two hours to 15 minutes.
key_themes: [automation, operational_efficiency]
answers_interview_questions:
  - "How did you decide which manual process to automate?"
  - "How did you handle exceptions in an automated workflow?"
source_data: "source-data/"
```

The source note keeps the user's wording. The complete transcript and a summary go in `just-talk-archive/`. Say “talk without saving” at the start to keep the conversation in chat.

## Preferences and practice

Edit `career-stories/settings.yaml` or use `reset-settings` to repeat setup. [Settings](../skills/just-talk/references/setup.md) explains the tones, turn limits and status line. [Defaults](../skills/just-talk/assets/settings.yaml) show all supported keys.

Use `$just-talk test-me automation` to practice against saved stories. With no topic, the agent rotates through categories. Practice lasts 30 minutes by default. Change `test_me.session_duration` to 15, 30 or 45. Reports and question history live in `evaluations/`. Your project records stay unchanged.

Use `clear-content` to preview eligible project files. Deletion requires confirmation and leaves archives, evaluations, settings and unfinished scratch notes intact.
