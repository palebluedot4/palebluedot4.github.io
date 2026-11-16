#!/usr/bin/env bash
#
# Checks a commit message header against Conventional Commits 1.0.0, without
# a scope: a known type, an optional "!", a description that does not open
# with a capitalized word (an acronym such as OTLP is fine), has no leading
# or trailing whitespace and no trailing period, and at most 72 characters.
# Used by the commit-msg hook and by CI, so the rule has one definition.
#
# Options, which CI passes:
#   --pushed      The commit is already shared. Headers git writes for
#                 commits meant to be squashed before sharing (fixup!,
#                 squash!, amend!) fail, and so does a hand-written "Merge"
#                 header: CI lists commits with --no-merges, so a real merge
#                 never reaches this script there.
#   --dependabot  For pull requests that dependabot[bot] opened. The
#                 description may open with a capitalized word and the header
#                 may be longer, since Dependabot writes "ci: Bump <action>
#                 from <version> to <version>" and neither can be configured.
#                 Its own default header, "Bump <dependency> from ...", which
#                 it uses for security updates, is accepted as is.

set -euo pipefail

pushed=false
dependabot=false
while [[ ${1:-} == --* ]]; do
	case $1 in
	--pushed) pushed=true ;;
	--dependabot) dependabot=true ;;
	*)
		echo "unknown option: $1" >&2
		exit 2
		;;
	esac
	shift
done
readonly pushed dependabot
# A usage error exits 2, so it is never mistaken for a message that fails
# the rules, which exits 1.
if [[ $# -ne 1 || ! -r $1 ]]; then
	echo "usage: check-commit-msg.sh [--pushed] [--dependabot] <readable-commit-message-file>" >&2
	exit 2
fi
readonly message_file=$1
readonly max_header=72
readonly types='build|chore|ci|docs|feat|fix|perf|refactor|revert|style|test'

# The first line that is neither a comment nor blank, without a carriage
# return a Windows editor may leave. Characters are counted as UTF-8
# whatever the caller's locale, in the first UTF-8 locale the system has.
utf8_locale=$(locale -a 2>/dev/null | grep -i -m1 -E '^(c|en_us)\.utf-?8$' || true)
if [[ -n ${utf8_locale} ]]; then
	export LC_ALL=${utf8_locale}
fi
header=$(awk '!/^#/ && NF { sub(/\r$/, ""); print; exit }' "${message_file}")

if [[ -z ${header} ]]; then
	echo "The commit message is empty." >&2
	exit 1
fi

fail() {
	{
		echo "$1"
		echo
		echo "  got: ${header}"
		echo
		echo "Expected: <type>[!]: <description>   (no scope)"
		echo "Types:    ${types//|/, }"
	} >&2
	exit 1
}

# Git writes these itself.
case "${header}" in
fixup!\ * | squash!\ * | amend!\ *)
	${pushed} && fail "A fixup!, squash! or amend! commit must be squashed before it is pushed."
	exit 0
	;;
Merge\ *)
	${pushed} && fail "A merge header on a commit that is not a merge."
	exit 0
	;;
Revert\ \"*) exit 0 ;;
Bump\ *)
	${dependabot} && exit 0
	;;
esac

if [[ ${header} =~ ^(${types})\( ]]; then
	fail "The header has a scope; this repository does not use scopes."
fi
if ! [[ ${header} =~ ^(${types})!?:\ (.+)$ ]]; then
	fail "The header does not follow Conventional Commits."
fi
description=${BASH_REMATCH[2]}

if [[ ${description} =~ ^[[:space:]] || ${description} =~ [[:space:]]$ ]]; then
	fail "The description has leading or trailing whitespace."
fi
if ! ${dependabot} && [[ ${description} =~ ^[A-Z]([^A-Z0-9]|$) ]]; then
	fail "The description starts with a capitalized word."
fi
if [[ ${description} == *. ]]; then
	fail "The description ends with a period."
fi
if ! ${dependabot} && ((${#header} > max_header)); then
	fail "The header is ${#header} characters; the limit is ${max_header}."
fi
