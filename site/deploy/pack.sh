#!/bin/sh
# Packs site/public and the Kubernetes files into the directory given as $1.
# The result depends only on the content, so an unchanged site gives equal files.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$1"
find "$here/../public" -type f \( -name '*.html' -o -name '*.js' -o -name '*.css' -o -name '*.svg' -o -name '*.xml' -o -name '*.txt' \) -exec gzip -9nkf {} +
tar -C "$here/../public" --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner --mode='a+rX,u+w,go-w' -cf - . | gzip -9n > "$1/site.tar.gz"
install -m 644 "$here/k8s.yaml" "$here/kustomization.yaml" "$here/sws.toml" "$1/"
# Kubernetes does not accept more than 1 MiB of data in one ConfigMap.
size=$(base64 "$1/site.tar.gz" | wc -c)
test "$size" -lt 1000000 || { echo "The packed site is too large: $size bytes" >&2; exit 1; }
