#!/bin/bash
set -euo pipefail
source "$(dirname "$0")/vercel-ignore-common.sh"
vercel_ignore_check "Storybook" "(^mobile/(\.storybook/|src/components/ui/|src/theme/|package\.json|package-lock\.json|vercel\.json)|\.stories\.(js|jsx|mjs|ts|tsx)$|^scripts/vercel-ignore-(storybook|common)\.sh$)"
