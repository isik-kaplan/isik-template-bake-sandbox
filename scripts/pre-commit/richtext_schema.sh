#!/usr/bin/env bash
# Rewrites the backend's rich text schema from the editor's extensions; fails, once, when that changed it.
set -euo pipefail

cd test_project-frontend/apps/web
before=$(cat ../../../test_project/richtext/tiptap-schema.json 2>/dev/null || true)
npm run --silent richtext:schema
if [ "$before" != "$(cat ../../../test_project/richtext/tiptap-schema.json)" ]; then
  echo "test_project/richtext/tiptap-schema.json updated; stage it, commit again."
  exit 1
fi
