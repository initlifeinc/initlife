#!/bin/sh
# Prepare a complete static release without changing the public site.
set -eu
if [ "$#" -ne 1 ]; then
  echo "Usage: $0 <pushed-commit-or-remote-branch>" >&2
  exit 2
fi
commit=$(git rev-parse --verify --end-of-options "$1^{commit}")
sha=$(git rev-parse --short=7 "$commit")
archive=$(mktemp)
trap 'unlink "$archive"' EXIT
git archive --format=tar "$commit:dist" > "$archive"
digest=$(shasum -a 256 "$archive" | cut -d ' ' -f 1)
ssh -o BatchMode=yes root@aliyun_server "
  set -eu
  cd /root/workspace/initlife_website/releases
  exec 9>../.activate.lock
  flock -x 9
  if [ -e '$sha' ] || [ -L '$sha' ]; then
    echo 'Release $sha already exists' >&2
    exit 1
  fi
  staging=\$(mktemp -d .stage-$sha.XXXXXXXX)
  cd \"\$staging\"
  cat > site.tar
  echo '$digest  site.tar' | sha256sum -c -
  mkdir site
  tar --no-same-owner -xf site.tar -C site
  unlink site.tar
  for file in index.html en/index.html assets/site.js sitemap.xml blog.html; do
    test -s \"site/\$file\"
  done
  mv -T site '../$sha'
  cd ..
  rmdir \"\$staging\"
  echo 'Prepared $sha'
" < "$archive"
