# Project files and archives

All paths below are relative to the selected story directory. Recognize a project only when it is a direct child with a regular file `<slug>/<slug>.yaml` containing nonempty company and project names, plus a real `<slug>/source-data/` directory. Exclude hidden folders, symlinks, `evaluations/` and `just-talk-archive/`. Leave unfamiliar layouts alone and ask about possible legacy projects. Use the same recognition rules in every mode.

## After the user confirms the destinations

1. Re-read the scratch file. For a new project use the agreed lowercase hyphenated slug, such as `api-migration`. Reserve the excluded names. Check for collisions and never reuse another company's folder. Create the directory and its source folder. For existing projects, merge with the current metadata.
2. Write only relevant excerpts to `<slug>/source-data/YYYY-MM-DD-talk-<topic>.md`. Preserve original phrasing, numbers, uncertainty and attribution. Include an excerpt in multiple projects only when confirmed. Add a numeric suffix to conflicting filenames throughout the workflow. On retries, check for already filed excerpts first.
3. Use this schema. Keep existing keys and entries, enrich the description, append unique themes and matching questions, and add two or three interview questions grounded in what this story demonstrates. Never fill gaps with invented results.

```yaml
company: "Company name"
project: "Project display name"
description: "One or two sentences about the work"
key_themes: []
answers_interview_questions: []
source_data: "source-data/"
```

4. Verify every new file and parse the updated YAML. If a write fails, preserve the scratch file and identify the remaining work before retrying.
5. Save `just-talk-archive/just-talk-YYYY-MM-DD-HHMM.md` with a **Verbatim conversation** section containing the full transcript in order, followed by a **Summary** with the key details, destinations and new questions. Verify the archive against the scratch file before retiring the completed scratch file. Keep unfinished material intact.
