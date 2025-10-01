#!/usr/bin/env bash
# Requires: gh CLI (v2.32+), logged in: gh auth login
# Usage: ./scripts/create_project.sh <owner> "Court Alerts & Diary"

set -euo pipefail

OWNER="${1:?GitHub owner (user or org)}"
TITLE="${2:?Project title}"

PROJECT_ID=$(gh project create --owner "$OWNER" --title "$TITLE" --format json | jq -r '.id')
echo "Created project: $PROJECT_ID"
echo "Add fields/views in UI as needed. Next, run scripts/create_issues.sh $OWNER/<repo> $PROJECT_ID ./issues.csv"
