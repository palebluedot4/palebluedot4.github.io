# One entry point for every check.
#
# `make check` is the definition of done: fast and offline, so it can run
# every time an agent stops. It never installs a tool; `make tools` does, and
# `make check` fails until it has. `make verify` adds whatever needs the
# network or a browser, which the agent sandbox cannot start. A check is
# added when the first file it checks is added.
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

SHELLCHECK_VERSION ?= v0.11.0
SHELLCHECK_SHA256_darwin_aarch64 := 56affdd8de5527894dca6dc3d7e0a99a873b0f004d7aabc30ae407d3f48b0a79
SHELLCHECK_SHA256_linux_x86_64 := 8c3be12b05d5c177a04c29e3c78ce89ac86f1595681cab149b65b97c4e227198
SHELLCHECK := bin/shellcheck-$(SHELLCHECK_VERSION)

SHFMT_VERSION ?= v3.14.1
SHFMT_SHA256_darwin_arm64 := b7c872db63553ccffc7253aba3ed7d4885a27d83f1ba567b1138c6315a5847e5
SHFMT_SHA256_linux_amd64 := 76e77641faa025814b77f153b29796b8e6fa2fca03e0c76a691608b86c7ea7bf
SHFMT := bin/shfmt-$(SHFMT_VERSION)

ZIZMOR_VERSION ?= v1.32.0
ZIZMOR_SHA256_aarch64-apple-darwin := 6efed18c4539a663fd3c851a2be9533fd8456c4e646d9416206da059154a0d3c
ZIZMOR_SHA256_x86_64-unknown-linux-gnu := bb110cc765eca9cd7efb2e284a956be5974c60027b0970f16397d86208a9957b
ZIZMOR := bin/zizmor-$(ZIZMOR_VERSION)

OS := $(shell uname -s | tr '[:upper:]' '[:lower:]')
ARCH := $(shell uname -m)
RUST_TARGET := $(patsubst arm64,aarch64,$(ARCH))-$(patsubst darwin,apple-darwin,$(patsubst linux,unknown-linux-gnu,$(OS)))
SHELLCHECK_ARCH := $(patsubst arm64,aarch64,$(ARCH))
GO_ARCH := $(patsubst x86_64,amd64,$(patsubst aarch64,arm64,$(ARCH)))

# Node tools are pinned, with their whole dependency tree, by pnpm-lock.yaml;
# package.json pins pnpm and Node.js, and pnpm-workspace.yaml holds overrides.
# `make tools` reinstalls them when the content of those files changes, not
# their timestamps, which a git checkout rewrites.
NODE_LOCK_SUM := $(shell cat package.json pnpm-lock.yaml pnpm-workspace.yaml | shasum -a 256 | cut -d' ' -f1)
PRETTIER := node_modules/.bin/prettier
MARKDOWNLINT := node_modules/.bin/markdownlint-cli2
HTML_VALIDATE := node_modules/.bin/html-validate
TSC := node_modules/.bin/tsc
OXLINT := node_modules/.bin/oxlint
VITE := node_modules/.bin/vite
PLAYWRIGHT := node_modules/.bin/playwright

# Each Playwright release pins its own browser build, which `make tools`
# installs into Playwright's cache: Chromium's headless shell, all the tests
# need. CI adds --with-deps, which also installs the system libraries it
# needs on Linux.
PLAYWRIGHT_INSTALL_FLAGS ?=

# Every file git would track: committed or not, never ignored. $(wildcard)
# drops a tracked file deleted from the working tree but not from the index.
FILES = git ls-files --cached --others --exclude-standard
tracked = $(wildcard $(shell $(FILES) -- $(1)))
PRETTIER_FILES = $(call tracked,'*.html' '*.css' '*.js' '*.mjs' '*.ts' '*.tsx' '*.md' '*.yml' '*.yaml' '*.json' '*.jsonc')
# HTML is checked as built: the source index.html holds the <head> and a
# placeholder, and the build prerenders the whole page into dist/index.html.
HTML_FILES = dist/index.html
LINK_FILES = dist/index.html $(call tracked,'*.md')
# shfmt takes its indentation from .editorconfig: tabs.
SHELL_SCRIPTS = $(call tracked,'*.sh' '.githooks/*')

# lychee skips mailto: links unless told otherwise. LinkedIn answers automated
# requests with its own status 999, so that code counts as reachable. Vite
# writes root-relative links such as /assets/..., which lychee resolves only
# against a --root-dir: the site's, dist/.
LYCHEE_FLAGS := --no-progress --include-fragments --root-dir $(CURDIR)/dist

.DEFAULT_GOAL := help
.PHONY: help setup tools hooks node-tools browser installed \
	browser-installed check verify fmt format-check markdown-lint typecheck \
	lint build html-lint link-check link-check-online e2e shell-lint \
	workflow-lint

help: ## Show the available targets
	@awk 'BEGIN { FS = ":.*## " } /^[a-z0-9%-]+:.*## / { printf "  %-18s %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

setup: tools hooks ## Once per clone: pinned tools and git hooks

tools: $(LYCHEE) $(SHELLCHECK) $(SHFMT) $(ZIZMOR) node-tools browser ## Install every pinned tool

hooks: ## Use the repository's git hooks
	git config core.hooksPath .githooks

check: format-check markdown-lint typecheck lint html-lint link-check shell-lint workflow-lint ## Fast, offline gate; the definition of done

verify: check e2e link-check-online ## Full gate: check, browser tests and external links

fmt: installed ## Format everything in place
	$(PRETTIER) --write --log-level warn $(PRETTIER_FILES)
	$(MARKDOWNLINT) --fix
	$(SHFMT) -w $(SHELL_SCRIPTS)

format-check: installed ## Check formatting
	$(PRETTIER) --check --log-level warn $(PRETTIER_FILES)

markdown-lint: installed ## Lint Markdown
	$(MARKDOWNLINT)

# The package.json scripts are the single definition of each command; the
# targets only run them.
typecheck: installed ## Type-check TypeScript
	pnpm run --silent typecheck

lint: installed ## Lint TypeScript and JavaScript, warnings included
	pnpm run --silent lint

# Vite loads vite.config.ts natively, as Node runs TypeScript itself, rather
# than bundling it to a temporary file in node_modules, which the sandbox
# cannot write; the type-check state and the server bundle go to .cache/
# for the same reason.
build: installed ## Build the site into dist/, with the page prerendered
	pnpm run --silent build

html-lint: build ## Validate the built HTML
	$(HTML_VALIDATE) $(HTML_FILES)

link-check: build ## Check local links and anchors, offline
	$(LYCHEE) $(LYCHEE_FLAGS) --offline $(LINK_FILES)

link-check-online: build ## Check every link, external ones included
	$(LYCHEE) $(LYCHEE_FLAGS) --accept '200..=299,999' $(LINK_FILES)

# Offline: the spec answers the page's requests from dist/ itself, with no
# server.
e2e: build browser-installed ## Run the browser tests against the built site
	pnpm run --silent e2e

shell-lint: installed ## Lint shell scripts and check their formatting
	$(SHELLCHECK) $(SHELL_SCRIPTS)
	$(SHFMT) -d $(SHELL_SCRIPTS)

# Offline: the workflows and dependabot.yml as written, with no token. Whether
# a pinned action has a known advisory is left to Dependabot.
workflow-lint: installed ## Lint GitHub Actions workflows for security problems
	$(ZIZMOR) --offline --strict-collection --no-progress .

# Fails, rather than installing, when a tool is missing or stale: the gate
# may run inside the sandbox, and tools are installed only by `make tools`.
installed:
	@set -euo pipefail; for t in $(LYCHEE) $(SHELLCHECK) $(SHFMT) $(ZIZMOR) $(PRETTIER) $(MARKDOWNLINT) $(HTML_VALIDATE) $(TSC) $(OXLINT) $(VITE) $(PLAYWRIGHT); do \
		[[ -x $$t ]] || { echo "$$t is not installed; run \`make tools\`." >&2; exit 1; }; \
	done
	@[[ $$(cat node_modules/.lock-sum 2>/dev/null) == "$(NODE_LOCK_SUM)" ]] \
		|| { echo "node_modules does not match pnpm-lock.yaml; run \`make tools\`." >&2; exit 1; }

# Only `make e2e` needs the browser, so `make check` does not look for it.
# Playwright names the directory its pinned build installs into.
browser-installed: installed
	@set -euo pipefail; dir=$$($(PLAYWRIGHT) install --dry-run chromium --only-shell | awk '/Install location:/ { print $$3; exit }'); \
	[[ -n $$dir && -d $$dir ]] || { echo "Playwright's Chromium is not installed; run \`make tools\`." >&2; exit 1; }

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

$(SHELLCHECK):
	@mkdir -p bin
	@set -euo pipefail; name=shellcheck-$(SHELLCHECK_VERSION); \
	archive=$$name.$(OS).$(SHELLCHECK_ARCH).tar.xz; \
	sum=$(SHELLCHECK_SHA256_$(OS)_$(SHELLCHECK_ARCH)); \
	if [[ -z $$sum ]]; then echo "no pinned checksum for $$archive" >&2; exit 1; fi; \
	tmp=$$(mktemp -d); trap 'rm -rf "$$tmp"' EXIT; \
	curl -fsSL -o "$$tmp/$$archive" "https://github.com/koalaman/shellcheck/releases/download/$(SHELLCHECK_VERSION)/$$archive"; \
	echo "$$sum  $$archive" | (cd "$$tmp" && shasum -a 256 -c - >/dev/null); \
	tar -xJf "$$tmp/$$archive" -C "$$tmp"; \
	mv "$$tmp/$$name/shellcheck" $@
	@echo "installed $@"

# shfmt ships a bare binary, not an archive.
$(SHFMT):
	@mkdir -p bin
	@set -euo pipefail; name=shfmt_$(SHFMT_VERSION)_$(OS)_$(GO_ARCH); \
	sum=$(SHFMT_SHA256_$(OS)_$(GO_ARCH)); \
	if [[ -z $$sum ]]; then echo "no pinned checksum for $$name" >&2; exit 1; fi; \
	tmp=$$(mktemp -d); trap 'rm -rf "$$tmp"' EXIT; \
	curl -fsSL -o "$$tmp/$$name" "https://github.com/mvdan/sh/releases/download/$(SHFMT_VERSION)/$$name"; \
	echo "$$sum  $$name" | (cd "$$tmp" && shasum -a 256 -c - >/dev/null); \
	chmod +x "$$tmp/$$name"; \
	mv "$$tmp/$$name" $@
	@echo "installed $@"

$(ZIZMOR):
	@mkdir -p bin
	@set -euo pipefail; archive=zizmor-$(RUST_TARGET).tar.gz; \
	sum=$(ZIZMOR_SHA256_$(RUST_TARGET)); \
	if [[ -z $$sum ]]; then echo "no pinned checksum for $$archive" >&2; exit 1; fi; \
	tmp=$$(mktemp -d); trap 'rm -rf "$$tmp"' EXIT; \
	curl -fsSL -o "$$tmp/$$archive" "https://github.com/zizmorcore/zizmor/releases/download/$(ZIZMOR_VERSION)/$$archive"; \
	echo "$$sum  $$archive" | (cd "$$tmp" && shasum -a 256 -c - >/dev/null); \
	tar -xzf "$$tmp/$$archive" -C "$$tmp"; \
	mv "$$(find "$$tmp" -type f -name zizmor | head -n 1)" $@
	@echo "installed $@"

node-tools:
	@set -euo pipefail; if [[ $$(cat node_modules/.lock-sum 2>/dev/null) != "$(NODE_LOCK_SUM)" ]]; then \
		pnpm install --frozen-lockfile && echo "$(NODE_LOCK_SUM)" > node_modules/.lock-sum; \
	fi

browser: node-tools
	$(PLAYWRIGHT) install chromium --only-shell $(PLAYWRIGHT_INSTALL_FLAGS)

print-%: ## Print a variable, e.g. make print-LYCHEE_VERSION
	@echo $($*)
