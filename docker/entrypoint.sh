#!/bin/sh
set -e

# Disable interactive pagers so commands never hang
export PAGER=cat
export GIT_PAGER=cat
git config --global core.pager cat

# Avoid git ownership issue across Docker mount
git config --global --add safe.directory /workspace
git config --global --add safe.directory '*'

# Configure git identity linked to verified GitHub account
export GIT_AUTHOR_NAME="${GIT_AUTHOR_NAME:-alexandre-em}"
export GIT_AUTHOR_EMAIL="${GIT_AUTHOR_EMAIL:-71043267+alexandre-em@users.noreply.github.com}"
export GIT_COMMITTER_NAME="${GIT_COMMITTER_NAME:-alexandre-em}"
export GIT_COMMITTER_EMAIL="${GIT_COMMITTER_EMAIL:-71043267+alexandre-em@users.noreply.github.com}"

git config --global user.name "$GIT_AUTHOR_NAME"
git config --global user.email "$GIT_AUTHOR_EMAIL"

# Configure GitHub authentication if token is provided
if [ -n "$GH_TOKEN" ] || [ -n "$GITHUB_TOKEN" ]; then
  export GH_TOKEN="${GH_TOKEN:-$GITHUB_TOKEN}"
  export GITHUB_TOKEN="$GH_TOKEN"
  gh auth setup-git 2>/dev/null || true
  git config --global url."https://github.com/".insteadOf "git@github.com:"
fi

exec "$@"
