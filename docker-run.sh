#!/bin/bash
set -e

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

export PAGER=cat
export GIT_PAGER=cat

# If GH_TOKEN is not in environment, try retrieving from host gh if available
if [ -z "$GH_TOKEN" ] && [ -z "$GITHUB_TOKEN" ]; then
  if command -v gh >/dev/null 2>&1; then
    TOKEN=$(gh auth token 2>/dev/null || true)
    if [ -n "$TOKEN" ]; then
      export GH_TOKEN="$TOKEN"
    fi
  fi
fi

exec docker compose -f "$REPO_ROOT/docker-compose.yml" run --rm -e PAGER=cat -e GIT_PAGER=cat agent "$@"
