#!/bin/sh
set -eu

# Writes runtime in-app passcode config from ACCESS_PASSCODE (never stores plaintext).
TARGET="${ACCESS_CONFIG_PATH:-/usr/share/nginx/html/access-config.js}"

if [ -n "${ACCESS_PASSCODE:-}" ]; then
  if command -v sha256sum >/dev/null 2>&1; then
    HASH="$(printf '%s' "star-tarot-access:v1:${ACCESS_PASSCODE}" | sha256sum | awk '{print $1}')"
  else
    HASH="$(printf '%s' "star-tarot-access:v1:${ACCESS_PASSCODE}" | shasum -a 256 | awk '{print $1}')"
  fi
  printf 'window.STAR_TAROT_ACCESS = { hash: "%s" };\n' "$HASH" > "$TARGET"
else
  printf 'window.STAR_TAROT_ACCESS = null;\n' > "$TARGET"
fi
