#!/bin/bash
set -euo pipefail

# Shared helper for Vercel Ignored Build Step scripts.
# Exit 1 => proceed with Vercel build; Exit 0 => skip Vercel build.
vercel_ignore_check() {
  local label="$1"
  local pattern="$2"
  local base_ref=""

  commit_exists() {
    git cat-file -e "${1}^{commit}" >/dev/null 2>&1
  }

  if [ -n "${VERCEL_GIT_PREVIOUS_SHA:-}" ]; then
    if ! commit_exists "$VERCEL_GIT_PREVIOUS_SHA"; then
      git fetch origin "$VERCEL_GIT_PREVIOUS_SHA" --depth=1 >/dev/null 2>&1 || true
    fi
    if commit_exists "$VERCEL_GIT_PREVIOUS_SHA"; then
      base_ref="$VERCEL_GIT_PREVIOUS_SHA"
    fi
  fi

  if [ -z "$base_ref" ]; then
    if [ "${VERCEL_ENV:-}" = "production" ] || [ "${VERCEL_GIT_COMMIT_REF:-}" = "main" ]; then
      if commit_exists "HEAD^"; then
        base_ref="HEAD^"
      fi
    else
      git fetch origin main --depth=1 >/dev/null 2>&1 || true
      if commit_exists "origin/main"; then
        base_ref="origin/main"
      elif commit_exists "HEAD^"; then
        base_ref="HEAD^"
      fi
    fi
  fi

  if [ -z "$base_ref" ]; then
    echo "⚠ No base git ref found: proceeding with build as safe fallback."
    exit 1
  fi

  echo "Checking for ${label} changes between $base_ref and HEAD..."

  local changed_files
  if ! changed_files=$(git diff --name-only "$base_ref" HEAD); then
    echo "⚠ Failed to diff against $base_ref: proceeding with build as safe fallback."
    exit 1
  fi

  if printf "%s\n" "$changed_files" | grep -qE "$pattern"; then
    echo "✓ Changes detected in ${label} files. Proceeding with deployment."
    exit 1
  fi

  echo "🛑 No ${label} changes detected in this commit. Skipping deployment."
  exit 0
}
