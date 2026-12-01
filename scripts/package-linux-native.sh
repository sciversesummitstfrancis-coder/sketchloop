#!/usr/bin/env bash
set -euo pipefail

app="$1"
dist="$2"
version="${GITHUB_REF_NAME:-}"
version="${version#v}"
if [[ ! "$version" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  version="$(node -p "require('./package.json').version")"
fi
stage="$(mktemp -d)"
trap 'rm -rf -- "$stage"' EXIT
root="$stage/root"
mkdir -p "$root/opt" "$root/usr/bin" "$root/DEBIAN" \
  "$root/usr/share/applications" "$root/usr/share/metainfo" \
  "$root/usr/share/icons/hicolor/scalable/apps"
cp -a "$app" "$root/opt/sketchloop"
install -m 644 scripts/sketchloop.desktop "$root/usr/share/applications/org.sketchloop.Sketchloop.desktop"
install -m 644 scripts/sketchloop.metainfo.xml "$root/usr/share/metainfo/org.sketchloop.Sketchloop.metainfo.xml"
install -m 644 scripts/sketchloop.svg "$root/usr/share/icons/hicolor/scalable/apps/org.sketchloop.Sketchloop.svg"
install -m 755 /dev/stdin "$root/usr/bin/sketchloop" <<'EOF'
#!/bin/sh
set -eu
PORT="${PORT:-3131}"
URL="http://127.0.0.1:$PORT/"
(
  sleep 2
  if command -v google-chrome >/dev/null 2>&1; then
    google-chrome --app="$URL" >/dev/null 2>&1 &
  elif command -v google-chrome-stable >/dev/null 2>&1; then
    google-chrome-stable --app="$URL" >/dev/null 2>&1 &
  elif command -v chromium-browser >/dev/null 2>&1; then
    chromium-browser --app="$URL" >/dev/null 2>&1 &
  elif command -v chromium >/dev/null 2>&1; then
    chromium --app="$URL" >/dev/null 2>&1 &
  elif command -v microsoft-edge >/dev/null 2>&1; then
    microsoft-edge --app="$URL" >/dev/null 2>&1 &
  else
    xdg-open "$URL" >/dev/null 2>&1 || true
  fi
) &
exec /opt/sketchloop/Start-Sketchloop.sh "$@"
EOF
if command -v dpkg-deb >/dev/null; then
  cat > "$root/DEBIAN/control" <<EOF
Package: sketchloop
Version: $version
Section: education
Priority: optional
Architecture: amd64
Depends: bash, libc6 (>= 2.35), libstdc++6
Maintainer: Sketchloop <https://github.com/sciversesummitstfrancis-coder/sketchloop>
Description: Voice-first whiteboard tutor
 Sketchloop runs locally and opens in a web browser.
EOF
  dpkg-deb --root-owner-group --build "$root" "$dist/sketchloop-linux-x64.deb"
else
  echo "dpkg-deb not found; skipping .deb (CI builds it on Ubuntu)." >&2
fi

cat > "$stage/sketchloop.spec" <<EOF
%global debug_package %{nil}
%global __os_install_post %{nil}
%global __requires_exclude ^libc\.musl.*$
Name: sketchloop
Version: $version
Release: 1
Summary: Voice-first whiteboard tutor
License: See project documentation
URL: https://github.com/sciversesummitstfrancis-coder/sketchloop
Requires: bash

%description
Sketchloop runs locally and opens in a web browser.

%install
mkdir -p "%{buildroot}/opt" "%{buildroot}/usr/bin" "%{buildroot}/usr/share/applications" \
  "%{buildroot}/usr/share/metainfo" "%{buildroot}/usr/share/icons/hicolor/scalable/apps"
cp -a "$root/opt/sketchloop" "%{buildroot}/opt/"
cp -a "$root/usr/bin/sketchloop" "%{buildroot}/usr/bin/"
cp -a "$root/usr/share/applications/." "%{buildroot}/usr/share/applications/"
cp -a "$root/usr/share/metainfo/." "%{buildroot}/usr/share/metainfo/"
cp -a "$root/usr/share/icons/." "%{buildroot}/usr/share/icons/"

%files
/opt/sketchloop
/usr/bin/sketchloop
/usr/share/applications/org.sketchloop.Sketchloop.desktop
/usr/share/metainfo/org.sketchloop.Sketchloop.metainfo.xml
/usr/share/icons/hicolor/scalable/apps/org.sketchloop.Sketchloop.svg
EOF
rpmbuild -bb --define "_topdir $stage/rpm" "$stage/sketchloop.spec"
cp "$stage/rpm/RPMS/x86_64/sketchloop-$version-1.x86_64.rpm" "$dist/sketchloop-linux-x64.rpm"
