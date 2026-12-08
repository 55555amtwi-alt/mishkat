#!/usr/bin/env bash
# Explicit review-only local installation. No hooks, deployment or app changes.
set -euo pipefail
umask 077
root="$(cd -- "$(dirname -- "$0")/../.." && pwd -P)"
if [ "$#" -ne 1 ]; then echo 'Usage: bash docs/mishkat-skills/prepare-review-tools.sh /absolute/new/directory' >&2; exit 2; fi
case "$1" in /*) ;; *) echo 'Use a new absolute directory outside the Mishkat checkout.' >&2; exit 2;; esac
dest="$(realpath -m -- "$1")"
case "$dest/" in "$root/"*) echo 'Destination must be outside the app checkout.' >&2; exit 2;; esac
test ! -e "$dest" && test ! -L "$dest" || { echo 'Destination already exists; refusing to overwrite.' >&2; exit 2; }
command -v git >/dev/null; command -v curl >/dev/null; command -v node >/dev/null
mkdir -- "$dest"
mkdir "$dest/upstream" "$dest/bin" "$dest/review"
# No user git config, credential helpers, prompts, submodule checkout or hooks.
fetch_source() {
  local repo="$1" sha="$2" folder="$3"
  mkdir "$folder"
  GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null git -C "$folder" init -q
  GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null GIT_TERMINAL_PROMPT=0 git -C "$folder" -c credential.helper= -c core.hooksPath=/dev/null fetch --depth=1 "https://github.com/$repo.git" "$sha"
  GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null GIT_LFS_SKIP_SMUDGE=1 git -C "$folder" -c core.hooksPath=/dev/null checkout --quiet --detach FETCH_HEAD
  test "$(git -C "$folder" rev-parse HEAD)" = "$sha"
}
fetch_source pbakaus/impeccable 9196bd73e0dd7c6b949ace432922ed1fbc1236e8 "$dest/upstream/impeccable"
fetch_source Leonxlnx/taste-skill 952435f63acece7d2fcb4b4d3c1786c1c43603e0 "$dest/upstream/taste"
fetch_source Manavarya09/design-extract 795aac2f28ae9a7957307f22f8181997edc73ea6 "$dest/upstream/designlang"
test "$(git -C "$dest/upstream/impeccable" hash-object .agents/skills/impeccable/SKILL.md)" = 082a05163636913a90babf6d3570075bcb0431a7
test "$(git -C "$dest/upstream/taste" hash-object skills/taste-skill/SKILL.md)" = 7dc7a9fed097364515581a28ec45ef955620eede
test "$(git -C "$dest/upstream/designlang" hash-object package-lock.json)" = 5a989d3c6fe9c2cc2db9f195ceb99f294ee5fe6e
test "$(git -C "$dest/upstream/designlang" hash-object package.json)" = 05b88b95b5c1b622dc7069f0f0f50756403f9203
# Deliberately target the previously smoke-tested Linux x86_64 engine.
test "$(uname -s)" = Linux && test "$(uname -m)" = x86_64
curl --fail --location --proto '=https' --tlsv1.2 --retry 2 --max-time 180 -o "$dest/bin/impeccable" https://github.com/pbakaus/impeccable/releases/download/engine-v0.1.35/impeccable-linux-x64
printf '%s  %s\n' a11f6e63263cb2f8e7500aea6c1f9a46194a7ed305c2c22054f166c019fb8334 "$dest/bin/impeccable" | sha256sum -c -
chmod 555 "$dest/bin/impeccable"
# A separate synthetic workspace. Only read SKILL.md files, never activate hooks.
mkdir -p "$dest/review/.agents/skills"
cp -a "$root/.agents/skills/." "$dest/review/.agents/skills/"
# Store complete original source in upstream/; the isolated discovery fixture
# receives only two definitions, not their executables/assets.
mkdir "$dest/review/.agents/skills/impeccable" "$dest/review/.agents/skills/design-taste-frontend"
cp "$dest/upstream/impeccable/.agents/skills/impeccable/SKILL.md" "$dest/review/.agents/skills/impeccable/"
cp "$dest/upstream/impeccable/LICENSE" "$dest/review/.agents/skills/impeccable/LICENSE"
node --input-type=module - "$dest/upstream/taste/skills/taste-skill/SKILL.md" "$dest/review/.agents/skills/design-taste-frontend/SKILL.md" <<'NODE'
import {readFileSync,writeFileSync} from 'node:fs';
const [source,target]=process.argv.slice(2);
const input=readFileSync(source,'utf8');
const fm=input.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/);
if(!fm)throw Error('missing frontmatter');
const safe=fm[1].replace(/^hooks:\r?\n(?:[ \t].*(?:\r?\n|$))*/m,'').trimEnd();
if(safe===fm[1]||/^hooks:/m.test(safe))throw Error('hook removal failed');
writeFileSync(target,'---\n'+safe+'\n---\n\n'+input.slice(fm[0].length));
NODE
cp "$dest/upstream/taste/LICENSE" "$dest/review/.agents/skills/design-taste-frontend/LICENSE"
for s in impeccable design-taste-frontend; do
 mkdir -p "$dest/review/.agents/skills/$s/agents"
 printf 'policy:\n  allow_implicit_invocation: false\n' > "$dest/review/.agents/skills/$s/agents/openai.yaml"
done
printf '%s\n' 'Discovery-only synthetic workspace; do not invoke tools or start a model turn. No application data.' > "$dest/review/AGENTS.md"
GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_SYSTEM=/dev/null git -C "$dest/review" init -q
echo "Prepared pinned sources and verified engine in $dest; no app dependencies or automatic hooks installed."
echo 'Designlang runtime dependencies require a separate isolated npm ci; review workspace is for discovery only.'
