#!/usr/bin/env bash
#
# PostToolUse: formats or checks the file Claude just wrote, and only that
# file, so its problems surface now rather than at the gate. Everything
# Prettier knows goes through it; then Markdown through markdownlint's fixes,
# HTML through html-validate, TypeScript and JavaScript through oxlint, GitHub
# workflows and dependabot.yml through zizmor, and shell scripts through shfmt
# and ShellCheck.
# Anything that cannot be fixed automatically is reported back to Claude. A
# file type gets a line here when the gate first checks it, and a file the
# gate skips because git ignores it is left alone here too.

set -euo pipefail

if ! command -v jq >/dev/null; then
	echo "jq is not installed; the format hook cannot read which file was edited." >&2
	exit 2
fi
file=$(jq -r '.tool_input.file_path // empty')
[[ -f ${file} ]] || exit 0
# Compare real paths, so ".." or a symlink cannot lead outside the project.
project=$(cd "${CLAUDE_PROJECT_DIR}" && pwd -P)
file="$(cd "$(dirname "${file}")" && pwd -P)/$(basename "${file}")"
[[ ${file} == "${project}"/* ]] || exit 0
cd "${project}"
if git check-ignore -q -- "${file}"; then
	exit 0
fi

run() {
	local out
	if [[ ! -x $1 ]]; then
		echo "$1 is not installed; the maintainer needs to run \`make setup\`." >&2
		exit 2
	fi
	if ! out=$("$@" 2>&1); then
		echo "$* reported problems in ${file}:" >&2
		echo "${out}" >&2
		exit 2
	fi
}

# The release binaries live under versioned names that only the Makefile
# knows.
bin() {
	make -s "print-$1"
}

case "${file}" in
*/CLAUDE.md)
	# A single import line, which markdownlint's config leaves alone.
	run node_modules/.bin/prettier --write --log-level warn "${file}"
	;;
*.md)
	run node_modules/.bin/prettier --write --log-level warn "${file}"
	run node_modules/.bin/markdownlint-cli2 --no-globs --fix "${file}"
	;;
*.html)
	run node_modules/.bin/prettier --write --log-level warn "${file}"
	run node_modules/.bin/html-validate "${file}"
	;;
*/.github/workflows/*.yml | */.github/dependabot.yml)
	run node_modules/.bin/prettier --write --log-level warn "${file}"
	run "$(bin ZIZMOR)" --offline --no-progress "${file}"
	;;
*.ts | *.tsx | *.js | *.mjs)
	run node_modules/.bin/prettier --write --log-level warn "${file}"
	run node_modules/.bin/oxlint --deny-warnings "${file}"
	;;
*.css | *.yml | *.yaml | *.json | *.jsonc)
	run node_modules/.bin/prettier --write --log-level warn "${file}"
	;;
*.sh | */.githooks/*)
	run "$(bin SHFMT)" -w "${file}"
	run "$(bin SHELLCHECK)" "${file}"
	;;
esac
