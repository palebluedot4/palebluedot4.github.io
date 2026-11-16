#!/usr/bin/env bash
#
# Stop: runs `make check` before Claude may finish. -k reports every failing
# check at once, not just the first.
#
# The result is keyed to the content of the working tree, including untracked
# files. A tree that already passed is not checked again, and a failure is
# reported only once per tree: if Claude stops again without changing
# anything, it is let go rather than trapped in a loop, and the failure stays
# in the transcript for the human. Any edit makes the next stop check again.
#
# If the tree cannot be fingerprinted, nothing is cached: the check always
# runs, and Claude Code's own loop guard (stop_hook_active) lets it go.

set -uo pipefail

input=$(cat)
cd "${CLAUDE_PROJECT_DIR}" || exit 0
git_dir=$(git rev-parse --absolute-git-dir) || exit 0
state_file="${git_dir}/claude-stop-check"

# Hash the working tree through a throwaway index beside the real one, which
# is left untouched; its name is this process's, so two sessions stopping at
# once do not share it. A repository with no commits yet has no index to
# copy. The blobs `git add` writes are unreachable, and `git gc` removes them.
# The copy keeps the index's timestamp (-p): git rereads a file whose stat
# matches but whose timestamp is not older than the index's, and a copy dated
# now would hide an edit made in the same second as the last `git add`.
index="${git_dir}/claude-stop-check.$$.index"
tree=""
if { [[ ! -e "${git_dir}/index" ]] || cp -p "${git_dir}/index" "${index}" 2>/dev/null; } &&
	GIT_INDEX_FILE=${index} git add -A >/dev/null 2>&1; then
	tree=$(GIT_INDEX_FILE=${index} git write-tree 2>/dev/null) || tree=""
fi
rm -f "${index}"

if [[ -n ${tree} ]]; then
	previous=$(cat "${state_file}" 2>/dev/null || true)
	if [[ ${previous} == "pass ${tree}" || ${previous} == "fail ${tree}" ]]; then
		exit 0
	fi
elif [[ $(jq -r '.stop_hook_active // false' <<<"${input}") == true ]]; then
	exit 0
fi

if out=$(make -k check 2>&1); then
	[[ -n ${tree} ]] && echo "pass ${tree}" >"${state_file}"
	exit 0
fi

[[ -n ${tree} ]] && echo "fail ${tree}" >"${state_file}"
{
	echo "make check failed. Fix the cause, or say why it cannot be fixed; this failure is reported once for this tree."
	echo
	# Its first lines and its last, so neither the first failing check nor
	# make's summary is cut off.
	lines=$(printf '%s\n' "${out}" | wc -l)
	if ((lines > 120)); then
		printf '%s\n' "${out}" | head -n 40
		echo "... $((lines - 120)) lines omitted ..."
		printf '%s\n' "${out}" | tail -n 80
	else
		printf '%s\n' "${out}"
	fi
} >&2
exit 2
