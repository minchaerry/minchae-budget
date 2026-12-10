#!/usr/bin/env bash
# 민채의 가계부 → GitHub Pages 배포 (저장소가 이미 있어야 함)
#
#   1) 저장소 만들기: https://github.com/new?name=minchae-budget&visibility=public
#   2) 이 스크립트 실행
#
# 저장소가 없으면 GitHub App 권한 때문에 만들 수 없어서 여기서 멈춥니다.
set -euo pipefail

REPO="minchaerry/minchae-budget"
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

if ! gh api "repos/$REPO" >/dev/null 2>&1; then
  echo "✗ $REPO 저장소가 아직 없어요."
  echo "  https://github.com/new?name=minchae-budget&visibility=public 에서 만든 뒤 다시 실행해 주세요."
  exit 1
fi

cd "$DIR"
if [ ! -d .git ]; then
  git init -q
  git checkout -q -b main
fi
git add -A
if ! git diff --cached --quiet; then
  git commit -q -m "민채의 가계부 PWA"
fi
git remote remove origin 2>/dev/null || true
git remote add origin "https://github.com/$REPO.git"
if ! git push -u origin main; then
  echo "… 원격에 이미 커밋이 있어요. 합쳐서 다시 올릴게요."
  git pull --rebase origin main
  git push -u origin main
fi

# GitHub Pages: main 브랜치 루트에서 배포
if ! gh api "repos/$REPO/pages" >/dev/null 2>&1; then
  gh api -X POST "repos/$REPO/pages" \
    -f "source[branch]=main" -f "source[path]=/" >/dev/null 2>&1 || \
    echo "! Pages 자동 설정 권한이 없어요. 저장소 Settings → Pages에서 main / (root)를 선택해 주세요."
fi

echo "✓ 올렸어요: https://github.com/$REPO"
echo "✓ 주소(1~2분 뒤 열려요): https://minchaerry.github.io/minchae-budget/"
