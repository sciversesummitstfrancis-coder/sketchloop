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
mkdir -p "$root/opt" "$root/usr/bin" "$root/DEBIAN"
cp -a "$app" "$root/opt/sketchloop"
install -m 755 /dev/stdin "$root/usr/bin/sketchloop" <<'EOF'
#!/bin/sh
exec /opt/sketchloop/Start-Sketchloop.sh "$@"
EOF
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

cat > "$stage/sketchloop.spec" <<EOF
%global debug_package %{nil}
%global __os_install_post %{nil}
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
mkdir -p "%{buildroot}/opt" "%{buildroot}/usr/bin"
cp -a "$root/opt/sketchloop" "%{buildroot}/opt/"
cp -a "$root/usr/bin/sketchloop" "%{buildroot}/usr/bin/"

%files
/opt/sketchloop
/usr/bin/sketchloop
EOF
rpmbuild -bb --define "_topdir $stage/rpm" "$stage/sketchloop.spec"
cp "$stage/rpm/RPMS/x86_64/sketchloop-$version-1.x86_64.rpm" "$dist/sketchloop-linux-x64.rpm"
