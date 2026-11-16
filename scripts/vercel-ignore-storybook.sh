#!/bin/bash
set -e

# Determine base reference to compare against
BASE_REF=""

if [ -n "$VERCEL_GIT_PREVIOUS_SHA" ] && git rev-parse --verify "$VERCEL_GIT_PREVIOUS_SHA" >/dev/null 2>&1; then
  BASE_REF="$VERCEL_GIT_PREVIOUS_SHA"
elif [ "$VERCEL_ENV" = "production" ] || [ "$VERCEL_GIT_COMMIT_REF" = "main" ]; then
  # On main, compare with the parent commit of the merge/push
  if git rev-parse --verify HEAD^ >/dev/null 2>&1; then
    BASE_REF="HEAD^"
  fi
else
  # On a PR branch, compare against origin/main
  git fetch origin main --depth=1 >/dev/null 2>&1 || true
  if git rev-parse --verify origin/main >/dev/null 2>&1; then
    BASE_REF="origin/main"
  elif git rev-parse --verify HEAD^ >/dev/null 2>&1; then
    BASE_REF="HEAD^"
  fi
fi

if [ -z "$BASE_REF" ]; then
  echo "⚠ No base git ref found: proceeding with build as safe fallback."
  exit 1
fi

echo "Checking for Storybook changes between $BASE_REF and HEAD..."

# Check if changes touch Storybook configuration, stories anywhere, UI components, theme or dependencies
if git diff --name-only "$BASE_REF" HEAD | grep -qE '(^mobile/(\.storybook/|src/components/ui/|src/theme/|package\.json|package-lock\.json|vercel\.json)|\.stories\.(js|jsx|mjs|ts|tsx)$|^scripts/vercel-ignore-storybook\.sh)'; then
  echo "✓ Changes detected in Storybook files. Proceeding with deployment."
  exit 1
fi

echo "🛑 No Storybook changes detected in this commit. Skipping deployment."
exit 0
