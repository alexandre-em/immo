#!/bin/bash
set -e

# Always build production deployments on main
if [ "$VERCEL_ENV" = "production" ] || [ "$VERCEL_GIT_COMMIT_REF" = "main" ]; then
  echo "✓ Production build on main: proceeding with Storybook build."
  exit 1
fi

# Determine base reference to compare against
BASE_REF=""
if [ -n "$VERCEL_GIT_PREVIOUS_SHA" ] && git rev-parse --verify "$VERCEL_GIT_PREVIOUS_SHA" >/dev/null 2>&1; then
  BASE_REF="$VERCEL_GIT_PREVIOUS_SHA"
else
  # Ensure origin/main is fetched to compare against PR target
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

# Check if changes touch Storybook configuration or UI components / stories / tokens
if git diff --name-only "$BASE_REF" HEAD | grep -qE '^mobile/(\.storybook/|src/components/ui/|src/theme/|package\.json|package-lock\.json|vercel\.json)'; then
  echo "✓ Changes detected in Storybook files. Proceeding with deployment."
  exit 1
fi

echo "🛑 No Storybook changes detected in this commit. Skipping deployment."
exit 0
