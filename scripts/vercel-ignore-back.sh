#!/bin/bash
set -euo pipefail
source "$(dirname "$0")/vercel-ignore-common.sh"
vercel_ignore_check "Backend" "^back/|^scripts/vercel-ignore-(back|common)\.sh$"
