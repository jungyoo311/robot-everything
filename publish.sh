#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
repo=jungyoo311/robot-everything
if [[ $(git remote get-url --push origin) != "https://github.com/$repo.git" ]]; then
  echo "origin 주소를 확인하세요." >&2
  exit 1
fi
if [[ $(git branch --show-current) != main || -n $(git status --porcelain) ]]; then
  echo "main 브랜치에서 변경 사항을 먼저 커밋하세요." >&2
  exit 1
fi
gh api "repos/$repo" --jq .full_name
git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push -u origin main
if [[ $(gh api "repos/$repo" --jq .has_pages) == false ]]; then
  gh api -X POST "repos/$repo/pages" -f 'source[branch]=main' -f 'source[path]=/docs' --jq .html_url
fi
gh api "repos/$repo/pages" --jq '{url: .html_url, status: .status, source: .source}'
