# Install and upgrade

Run one of the commands in the [README](../README.md) from your chosen project. Select the target agent if prompted. In Codex invoke `$city-flythrough` or `$just-talk`. In Claude Code use `/city-flythrough` or `/just-talk`. You can also describe the task in plain language.

## Local development

From the repository root, list the packages or install one locally.

```sh
npx skills add . --list
npx skills add . --skill city-flythrough
npx skills add . --skill just-talk
```

If installing manually, copy the entire matching folder under `skills/` into your agent's skill directory. Keep the references, assets and scripts together. In a chat without a filesystem you can use the interview prompts and copy the notes yourself. Rendering requires a local environment.

## Upgrading an earlier checkout

Both package names are unchanged. Update any paths pointing into `city-flythrough-skill/skills/` or `just-talk-skill/` to point into `skills/`. Back up customized files before updating an installed copy.

Just Talk now reads preferences from `career-stories/settings.yaml`. Copy the old customized `just-talk/settings.yaml` there once if the destination is absent. Leave your projects, reports and archive in place. If you have custom interview questions, merge them into [the question list](../skills/just-talk/references/interview-questions.md) of your own copy.
