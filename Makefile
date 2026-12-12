# SPDX-FileCopyrightText: 2026 Sebastien Rousseau <sebastian.rousseau@gmail.com>
# SPDX-License-Identifier: Apache-2.0 OR MIT

# POSIX-compatible Makefile for @sebastienrousseau/config.

.PHONY: all test lint family sbom clean

all:
	$(MAKE) test
	$(MAKE) lint

test:
	npm test

lint:
	npm run lint

family:
	npm run check:family

sbom:
	npm sbom --sbom-format cyclonedx --omit dev > sbom.cdx.json
	@echo 'wrote sbom.cdx.json'

clean:
	rm -rf node_modules sbom.cdx.json
