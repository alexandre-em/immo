#!/bin/bash
set -euo pipefail
source "$(dirname "$0")/vercel-ignore-common.sh"
vercel_ignore_check "Web" "^web/|^scripts/vercel-ignore-(web|common)\.sh$"
