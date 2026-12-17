# Maintenance

Run only the command explicitly requested. Preview the exact paths affected, wait for confirmation and stop on refusal or ambiguity. If paths or contents change after confirmation, show the revised plan again.

## reset-settings

Replace only the selected story directory's `settings.yaml` with [the defaults](../assets/settings.yaml). This restarts setup on next capture. Leave scratch notes, archives, evaluations and projects intact.

## clear-content

1. Identify only [recognized projects](filing.md) in the selected store. Exclude archives, evaluations, settings, scratch notes, unrelated folders and all symlinks. Skip projects with unexpected files, nested directories or links. A project eligible for clearing contains only its matching YAML and a source-data directory of regular Markdown notes.
2. Show the company, project, absolute paths and note counts. Explain that clearing permanently deletes these project notes and metadata while the archive retains transcripts. If there are no eligible projects, stop.
3. After the user approves the listed targets, recheck each path and its contents. Delete only the enumerated regular files, then remove the empty source and project directories. Never use wildcards or recursive deletion. Report what was cleared and anything skipped.
