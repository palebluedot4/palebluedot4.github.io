# One entry point for every check.
#
# `make check` is the definition of done: fast and offline, so it can run
# every time an agent stops. It never installs a tool; `make tools` does, and
# `make check` fails until it has. `make verify` adds whatever needs the
# network. A check is added when the first file it checks is added.
#
# On a fresh machine with pnpm, curl and jq installed, `make setup` installs
# everything else; pnpm fetches the Node.js that package.json pins.

# bash for every recipe. macOS ships GNU Make 3.81, which ignores .SHELLFLAGS,
# so a recipe of several steps starts with `set -euo pipefail` itself: a
# failed checksum must stop the install, not just print a warning.
SHELL := bash

# Release binaries, pinned here with the sha256 of each archive as GitHub
# reports it for the release asset, and installed into ./bin under versioned
# names, so a bump is a reinstall and local and CI cannot drift. Dependabot
# cannot see these lines: bump them by hand, digests included. Only the two
# platforms in use are pinned: macOS on Apple silicon, and CI's Linux x64.
LYCHEE_VERSION ?= v0.24.2
LYCHEE_SHA256_aarch64-apple-darwin := c9d3740ea2d891854d37116c9fba840f37b6e7c89d330e7db84ac333631c4977
LYCHEE_SHA256_x86_64-unknown-linux-gnu := 1f4e0ef7f6554a6ed33dd7ac144fb2e1bbed98598e7af973042fc5cd43951c9a
LYCHEE := bin/lychee-$(LYCHEE_VERSION)

OS := $(shell uname -s | tr '[:upper:]' '[:lower:]')
ARCH := $(shell uname -m)
RUST_TARGET := $(patsubst arm64,aarch64,$(ARCH))-$(patsubst darwin,apple-darwin,$(patsubst linux,unknown-linux-gnu,$(OS)))

# Node tools are pinned, with their whole dependency tree, by pnpm-lock.yaml;
# package.json pins pnpm and Node.js, and pnpm-workspace.yaml holds overrides.
# `make tools` reinstalls them when the content of those files changes, not
# their timestamps, which a git checkout rewrites.
NODE_LOCK_SUM := $(shell cat package.json pnpm-lock.yaml pnpm-workspace.yaml | shasum -a 256 | cut -d' ' -f1)
PRETTIER := node_modules/.bin/prettier
MARKDOWNLINT := node_modules/.bin/markdownlint-cli2
HTML_VALIDATE := node_modules/.bin/html-validate

# Every file git would track: committed or not, never ignored. $(wildcard)
# drops a tracked file deleted from the working tree but not from the index.
FILES = git ls-files --cached --others --exclude-standard
tracked = $(wildcard $(shell $(FILES) -- $(1)))
PRETTIER_FILES = $(call tracked,'*.html' '*.css' '*.js' '*.md' '*.yml' '*.yaml' '*.json' '*.jsonc')
HTML_FILES = $(call tracked,'*.html')
LINK_FILES = $(call tracked,'*.html' '*.md')

# lychee skips mailto: links unless told otherwise. LinkedIn answers automated
# requests with its own status 999, so that code counts as reachable.
LYCHEE_FLAGS := --no-progress --include-fragments

.DEFAULT_GOAL := help
.PHONY: help setup tools node-tools installed check verify fmt format-check \
	markdown-lint html-lint link-check link-check-online

help: ## Show the available targets
	@awk 'BEGIN { FS = ":.*## " } /^[a-z%-]+:.*## / { printf "  %-18s %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

setup: tools ## Once per clone: pinned tools

tools: $(LYCHEE) node-tools ## Install every pinned tool

check: format-check markdown-lint html-lint link-check ## Fast, offline gate; the definition of done

verify: check link-check-online ## Full gate: check, plus external links (needs the network)

fmt: installed ## Format everything in place
	$(PRETTIER) --write --log-level warn $(PRETTIER_FILES)
	$(MARKDOWNLINT) --fix

format-check: installed ## Check formatting
	$(PRETTIER) --check --log-level warn $(PRETTIER_FILES)

markdown-lint: installed ## Lint Markdown
	$(MARKDOWNLINT)

html-lint: installed ## Validate HTML
	$(HTML_VALIDATE) $(HTML_FILES)

link-check: installed ## Check local links and anchors, offline
	$(LYCHEE) $(LYCHEE_FLAGS) --offline $(LINK_FILES)

link-check-online: installed ## Check every link, external ones included
	$(LYCHEE) $(LYCHEE_FLAGS) --accept '200..=299,999' $(LINK_FILES)

# Fails, rather than installing, when a tool is missing or stale: the gate
# may run inside the sandbox, and tools are installed only by `make tools`.
installed:
	@set -euo pipefail; for t in $(LYCHEE) $(PRETTIER) $(MARKDOWNLINT) $(HTML_VALIDATE); do \
		[[ -x $$t ]] || { echo "$$t is not installed; run \`make tools\`." >&2; exit 1; }; \
	done
	@[[ $$(cat node_modules/.lock-sum 2>/dev/null) == "$(NODE_LOCK_SUM)" ]] \
		|| { echo "node_modules does not match pnpm-lock.yaml; run \`make tools\`." >&2; exit 1; }

$(LYCHEE):
	@mkdir -p bin
	@set -euo pipefail; archive=lychee-$(RUST_TARGET).tar.gz; \
	sum=$(LYCHEE_SHA256_$(RUST_TARGET)); \
	if [[ -z $$sum ]]; then echo "no pinned checksum for $$archive" >&2; exit 1; fi; \
	tmp=$$(mktemp -d); trap 'rm -rf "$$tmp"' EXIT; \
	curl -fsSL -o "$$tmp/$$archive" "https://github.com/lycheeverse/lychee/releases/download/lychee-$(LYCHEE_VERSION)/$$archive"; \
	echo "$$sum  $$archive" | (cd "$$tmp" && shasum -a 256 -c - >/dev/null); \
	tar -xzf "$$tmp/$$archive" -C "$$tmp"; \
	mv "$$(find "$$tmp" -type f -name lychee | head -n 1)" $@
	@echo "installed $@"

node-tools:
	@set -euo pipefail; if [[ $$(cat node_modules/.lock-sum 2>/dev/null) != "$(NODE_LOCK_SUM)" ]]; then \
		pnpm install --frozen-lockfile && echo "$(NODE_LOCK_SUM)" > node_modules/.lock-sum; \
	fi

print-%: ## Print a variable, e.g. make print-LYCHEE_VERSION
	@echo $($*)
