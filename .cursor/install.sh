#!/usr/bin/env bash
# Cloud Agent install step.
#
# The repository currently ships only a README, so there is nothing to build
# yet. This script is written to stay a safe no-op today and to automatically
# pick up dependencies for the common ecosystems the base image already
# supports (Node, Python, Rust, Go) as soon as a matching manifest is added.
# It is idempotent and safe to run repeatedly.
set -euo pipefail

echo "== Cloud Agent install =="
echo "Toolchains available in the base image:"
for tool in node npm pnpm yarn python3 pip3 cargo go java; do
  if command -v "$tool" >/dev/null 2>&1; then
    if [ "$tool" = "go" ]; then
      version="$(go version 2>&1 | head -1)"
    else
      version="$("$tool" --version 2>&1 | head -1)"
    fi
    printf '  %-7s %s\n' "$tool" "$version"
  fi
done

# Node.js
if [ -f package-lock.json ]; then
  echo "-> npm ci"
  npm ci
elif [ -f pnpm-lock.yaml ]; then
  echo "-> pnpm install --frozen-lockfile"
  corepack pnpm install --frozen-lockfile
elif [ -f yarn.lock ]; then
  echo "-> yarn install --frozen-lockfile"
  yarn install --frozen-lockfile
elif [ -f package.json ]; then
  echo "-> npm install"
  npm install
fi

# Python
if [ -f requirements.txt ]; then
  echo "-> pip install -r requirements.txt"
  pip3 install --user -r requirements.txt
fi
if [ -f pyproject.toml ] && command -v uv >/dev/null 2>&1; then
  echo "-> uv sync"
  uv sync
fi

# Rust
if [ -f Cargo.toml ]; then
  echo "-> cargo fetch"
  cargo fetch
fi

# Go
if [ -f go.mod ]; then
  echo "-> go mod download"
  go mod download
fi

echo "== install complete =="
