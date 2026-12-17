#!/bin/sh
set -eu
export DISABLE_TELEMETRY=1
root=$(cd "$(dirname "$0")/.." && pwd)
sandbox=$(mktemp -d)
trap 'rm -rf "$sandbox"' EXIT
cd "$sandbox"
npx --yes skills@1.11.0 add "$root" --list
npx --yes skills@1.11.0 add "$root" --skill '*' --agent codex claude-code --copy --yes
for agent in .agents .claude; do
  for package in "$root"/skills/*; do
    diff -qr "$package" "$agent/skills/$(basename "$package")"
  done
done
