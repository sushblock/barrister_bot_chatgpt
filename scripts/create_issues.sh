#!/usr/bin/env bash
# Requires: gh CLI, jq
# Usage: ./scripts/create_issues.sh <owner/repo> <project_id> <issues_csv_path>

set -euo pipefail

REPO="${1:?owner/repo}"
PROJECT_ID="${2:?project id}"
CSV_PATH="${3:-issues.csv}"

echo "Creating labels..."
for L in E1 E2 E3 E4 E5 E6 E7 backend frontend ai billing security P0 P1 P2; do
  gh label create "$L" -R "$REPO" -f || true
done

echo "Creating milestones..."
gh api -X POST repos/$REPO/milestones -f title='M1' -f description='Week 1 MVP foundations' || true
gh api -X POST repos/$REPO/milestones -f title='M2' -f description='Week 2 push + RAG + billing' || true

echo "Creating issues and adding to project..."
tail -n +2 "$CSV_PATH" | while IFS=, read -r title body labels milestone; do
  ISSUE_URL=$(gh issue create -R "$REPO" --title "$title" --body "$body" --label $(echo "$labels" | tr -d '"') --milestone "$milestone" --format json | jq -r '.url')
  gh project item-add --project "$PROJECT_ID" --url "$ISSUE_URL" >/dev/null
  echo "Created: $ISSUE_URL"
done

echo "Done."
