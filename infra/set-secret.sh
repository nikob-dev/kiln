#!/usr/bin/env bash
# Set one Fly secret without it touching your shell history, the screen or argv.
# Usage: infra/set-secret.sh <app> <NAME>     e.g. infra/set-secret.sh kiln-prod RESEND_API_KEY
# Takes effect on the app's next deploy (--stage).
set -euo pipefail

app="${1:?usage: set-secret.sh <app> <NAME>}"
name="${2:?usage: set-secret.sh <app> <NAME>}"
[[ "$name" =~ ^[A-Z][A-Z0-9_]*$ ]] || { echo "NAME must be UPPER_SNAKE_CASE" >&2; exit 1; }

read -rsp "Paste $name for $app (input hidden), then Enter: " value
echo
[[ -n "$value" ]] || { echo "empty value, nothing set" >&2; exit 1; }
# fly secrets import parses quotes and # comments, so refuse values it could misread.
if [[ "$value" == *[\'\"\\]* ]]; then
  echo "value contains a quote or backslash; set it in the Fly dashboard instead" >&2
  exit 1
fi

printf "%s='%s'\n" "$name" "$value" | fly secrets import --app "$app" --stage
unset value
echo "Set $name on $app (applies on the next deploy)."
