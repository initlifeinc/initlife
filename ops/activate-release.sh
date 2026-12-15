#!/bin/sh
# Switch the entire public site to an existing release. Run from the repository.
set -eu
if [ "$#" -ne 1 ]; then
  echo "Usage: $0 <deployed-commit-or-branch>" >&2
  exit 2
fi
sha=$(git rev-parse --verify --short --end-of-options "$1^{commit}")
ssh -o BatchMode=yes root@aliyun_server sh -s -- "$sha" <<'REMOTE'
set -eu
cd /root/workspace/initlife_website
exec 9>.activate.lock
flock -x 9
target="releases/$1"
for file in index.html en/index.html assets/site.js blog.html sitemap.xml; do
  test -s "$target/$file" || { echo "Incomplete release: $target" >&2; exit 1; }
done
nginx -t
previous=$(readlink current)
echo "Current: $previous"
if [ "$target" != "$previous" ]; then
  tmp=".current.$$"
  trap 'if [ -L "$tmp" ]; then unlink "$tmp"; fi' EXIT
  ln -s "$target" "$tmp"
  mv -Tf "$tmp" current
fi
echo "Active: $(readlink current)"
REMOTE
