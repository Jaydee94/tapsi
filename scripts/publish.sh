#!/usr/bin/env bash
# Veröffentlicht Image und Helm-Chart auf GHCR. semantic-release ruft das vor dem Taggen auf:
# Schlägt es fehl, gibt es kein Release, und ein erneuter Lauf des Workflows holt alles nach.
set -euo pipefail
version="${1:?Version fehlt, z. B. 1.2.3}"
image=ghcr.io/jaydee94/tapsi

docker buildx build --platform linux/amd64,linux/arm64 -t "$image:$version" -t "$image:latest" --push .

out="$(mktemp -d)"
helm package charts/tapsi --version "$version" --app-version "$version" --destination "$out"
helm push "$out/tapsi-$version.tgz" oci://ghcr.io/jaydee94/charts
