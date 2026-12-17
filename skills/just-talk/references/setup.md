# Settings and conversation control

Read `settings.yaml` in the story directory, falling back to [defaults](../assets/settings.yaml) for missing keys. If upgrading and no workspace file exists, offer to import existing preferences from a previous installation's settings file. Preserve unrelated keys and the interview duration on every update.

On first capture, explain the storage location and offer the defaults together. For custom setup, ask one preference at a time, skipping answers already given. Save confirmed choices to the workspace settings with `first_run: false`. Never change the template.

## Follow-ups

Use a positive whole number, default 3. Count only follow-up questions and let the user answer the last one before proposing destinations.

- **Turn-based** (`turn_based`) ends after `turn_based.max_turns` follow-ups.
- **Semantic** (`semantic`) starts at `semantic.starting_turns`. Use the first story as a word-count baseline. Each longer answer adds one to the budget and each shorter answer subtracts one. Equal lengths leave it unchanged. End when the number asked reaches the adjusted budget or the user is done.

## Tone and status

- **Chatty** is warm and informal, like a colleague over coffee.
- **Freud** is formal and probes motives and feelings.
- **Bob** is a buttoned-up IBM manager from 1983. Ask directly and skip small talk.

When `show_status_line` is true, end listening and routing replies with an italic blockquote such as `> *Chatty*`. Include projects and companies only once confirmed, for example `> *Chatty | api-migration | Acme*`. Omit during setup and interview practice.

Use `test_me.session_duration` for interview length in minutes. Offer 15, 30 or 45, default 30.
