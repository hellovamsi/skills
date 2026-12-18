# Vamsi’s agent skills

[City Fly-Through](#city-fly-through) turns a city name into a 3D film with original music. [Just Talk](#just-talk) helps you remember a project, capture the details and practice telling the story in an interview.

## City Fly-Through

[![Four moments from the Berlin film, from sunrise over the Spree to the night skyline above the Fernsehturm](examples/berlin.gif)](https://github.com/hellovamsi/berlin-flythrough)

[City Fly-Through on skills.sh](https://skills.sh/hellovamsi/skills/city-flythrough) · [Watch the original Berlin project offline](https://github.com/hellovamsi/berlin-flythrough) · [Try the working starter](skills/city-flythrough/references/starter.md) · [Read the skill](skills/city-flythrough/SKILL.md)

```sh
npx skills add hellovamsi/skills --skill city-flythrough
```

**Local is the default.** Supply map, photo and music references or a validated city pack. The agent builds the city in Three.js and composes an original score. [Choose a mode](skills/city-flythrough/references/permissions.md) per project.

| Mode | Access |
| --- | --- |
| Private | Source and notes only. No execution. |
| Local | Offline production with preinstalled tools. |
| Assisted | Optional read-only lookups at approved providers. |
| Full | Optional read-only public web research. |

Both research modes require explicit approval for each session and an isolated research tool supplied by the host. Without it, use local references. No mode automatically installs dependencies or publishes files.

Ask for a landscape film (80–100 seconds), a vertical reel (20–40 seconds) or both. You get MP4s, an offline player, editable source, scores and research notes. The defaults take 4,500 frames to render.

- “Fly through Lisbon from the Tagus. Make an 86-second landscape film and a 35-second vertical cut.”
- “Make a 30-second vertical Kyoto reel. Finish above the city at night.”
- “Create a wide film of San Francisco. Start at the waterfront and end with a full turn from Twin Peaks.”

Rendering requires a [separate pinned toolchain](skills/city-flythrough/references/export.md#provisioning-outside-the-skill), Node.js 22+, WebGL-capable Chromium, FFmpeg and ffprobe. [See the render workflow](examples/city-flythrough.md).

## Just Talk

```sh
npx skills add hellovamsi/skills --skill just-talk
```

Start in a private folder with an agent that can read and write files. Just Talk takes notes as you speak or type, asks follow-ups and confirms the destination before filing. Keep `career-stories/` out of shared repositories. It can contain full transcripts.

**An example with fictional data**

> “At Harbor Books, we used to spend two hours reconciling orders every Friday. I wrote a script and got it down to 15 minutes.”

After you confirm the company and project, the agent saves the original account in `order-reconciliation/source-data/` and adds searchable details to the project file.

```yaml
company: Harbor Books
project: Order reconciliation
description: A script cut weekly reconciliation from two hours to 15 minutes.
key_themes: [automation, operational_efficiency]
answers_interview_questions:
  - "How did you decide which manual process to automate?"
```

- “Help me talk through a difficult launch. Ask two questions before we file it.”
- “I want to capture what happened on two projects at the same company.”
- “Use Just Talk to run a mock interview about leadership using my saved stories.”

[Just Talk on skills.sh](https://skills.sh/hellovamsi/skills/just-talk) · [See a complete example and settings](examples/just-talk.md) · [Read the skill](skills/just-talk/SKILL.md)

## Installation and testing

Run `npx skills add hellovamsi/skills --list` to preview the collection. [Setup and migration](examples/setup.md) covers local installs and older copies. [Test cases](tests/evaluations.md) cover expected behavior, including requests where neither skill should activate.

## Contributing

Run `node --test tests/*.test.cjs`, `python3 tests/links.py` and `sh tests/install.sh` from the repository root. With the renderer provisioned, run `node --test tests/browser.cjs` to check network isolation and bundle restrictions. The install check compares both skills against their installed copies for Codex and Claude Code in a temporary project. [GitHub Actions](.github/workflows/skills.yml) also runs the Agent Skills reference validator.

[MIT license](LICENSE)
