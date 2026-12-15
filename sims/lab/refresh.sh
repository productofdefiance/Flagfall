#!/usr/bin/env bash
# Results refresh (Brief 016, F35), run by .github/workflows/results-refresh.yml.
# For every open pull request from a lab/* branch: merge main into it. If the only conflicts are results/INDEX.md and
# results/index.csv, rebuild both from the run folders (sims/lab/index.js --rebuild), commit, push, restart its checks and
# keep auto-merge on. Any other conflict, or a change outside results/ and studies/: leave it and warn.
# Brief 047-3 (F044-3-1): one behind main with no conflict is left alone, unless its latest `checks` run failed: then
# main is merged in, pushed, its checks restarted and auto-merge turned on again, as for a conflict.
# Brief 027 (F024-2): with the Editor's key the push itself restarts the pull request's checks, so they are only
# started from here when the workflow's own token is in use (lab_key.sh).
# Needs GH_TOKEN and a full clone (fetch-depth 0).
set -euo pipefail
. "$(dirname "$0")/lab_key.sh"
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git fetch -q origin main
prs=$(gh pr list --repo "$GITHUB_REPOSITORY" --state open --json number,headRefName --jq '.[] | select(.headRefName | startswith("lab/")) | "\(.number) \(.headRefName)"')
[ -z "$prs" ] && { echo "No open results pull requests."; exit 0; }
while read -r num branch; do
  echo "== #$num ($branch)"
  git fetch -q origin "$branch"
  git checkout -q -B "$branch" "origin/$branch"
  if git merge-base --is-ancestor origin/main HEAD; then echo "up to date with main"; continue; fi
  if git merge -q --no-edit -m "Merge main into lab results (Brief 047-3: its checks had failed)" origin/main >/dev/null 2>&1; then
    # Merged without a conflict: GitHub can merge it too, so normally leave it as it is (no push, no rerun of the checks).
    # Brief 047-3 (F044-3-1): unless its latest `checks` run failed. A failure on main's own tests (as #148) gets no new
    # run after main is fixed, so bring main in and restart them. Once merged, the branch is up to date with main, so
    # this happens once per move of main: a delivery that really fails can't loop.
    checks=$(gh api "repos/$GITHUB_REPOSITORY/actions/workflows/checks.yml/runs?head_sha=$(git rev-parse "origin/$branch")&per_page=1" \
      --jq '.workflow_runs[0].conclusion // ""' 2>/dev/null || echo unknown)
    if [ "$checks" != failure ] && [ "$checks" != timed_out ]; then
      git reset -q --hard "origin/$branch"
      echo "behind main but no conflict (checks: ${checks:-running or none}): left as it is"; continue
    fi
    outside=$(git diff --name-only origin/main HEAD | grep -v -E '^(results|studies)/' || true)
    if [ -n "$outside" ]; then
      echo "::warning::#$num would differ from main outside results/ and studies/; left for a person: $outside"
      git reset -q --hard "origin/$branch"; continue
    fi
    git push -q origin "HEAD:$branch"
    start_checks_unless_key "$branch"
    gh pr merge "$num" --auto --squash --delete-branch || echo "::warning::Could not turn on auto-merge for #$num."
    echo "refreshed #$num (behind main, its checks had failed: main merged in, checks restarted)"; continue
  fi
  conflicts=$(git diff --name-only --diff-filter=U)
  others=$(echo "$conflicts" | grep -v -E '^results/(INDEX\.md|index\.csv)$' || true)
  if [ -n "$others" ]; then
    echo "::warning::#$num conflicts outside the index files; left for a person: $others"
    git merge --abort; continue
  fi
  git checkout -q --theirs results/INDEX.md results/index.csv
  node sims/lab/index.js --rebuild results
  git add results/INDEX.md results/index.csv
  outside=$(git diff --cached --name-only origin/main | grep -v -E '^(results|studies)/' || true)
  if [ -n "$outside" ]; then
    echo "::warning::#$num would differ from main outside results/ and studies/; left for a person: $outside"
    git merge --abort; continue
  fi
  git commit -q -m "Merge main into lab results; index rebuilt from the run folders (Brief 016)"
  git push -q origin "HEAD:$branch"
  start_checks_unless_key "$branch"
  gh pr merge "$num" --auto --squash --delete-branch || echo "::warning::Could not turn on auto-merge for #$num."
  echo "refreshed #$num"
done <<< "$prs"
