// SPDX-FileCopyrightText: 2026 Sebastien Rousseau <sebastienrousseau@users.noreply.github.com>
// SPDX-License-Identifier: Apache-2.0 OR MIT

/**
 * Embed the checkers in scripts/ in the reusable workflows that run them.
 *
 * Consumers call the reusable workflow by a pinned SHA and check out only
 * their own repository, so each checker travels inside the workflow file: the
 * one pinned ref then covers both. This script is the only writer of those
 * copies; `--check` fails when an embedded copy and its source differ, and
 * the test suite runs it.
 *
 * Usage: node scripts/embed-audit-checker.mjs [--check]
 */

import { readFileSync, writeFileSync } from "node:fs";

const EMBEDDED = {
  "check-audit-exceptions.mjs": "reusable-security.yml",
  "check-api-shape.mjs": "reusable-ci.yml",
};
const START = `cat > "\${checker}" <<'CHECKER'`;
const INDENT = " ".repeat(10);
const END = `${INDENT}CHECKER`;

/** The workflow's text with the source between its CHECKER markers. */
function embed(workflowText, sourceText, name) {
  const lines = workflowText.split("\n");
  const start = lines.findIndex((line) => line.trim() === START);
  const end = lines.findIndex((line, i) => i > start && line === END);
  if (start < 0 || end < 0) {
    console.error(`${name} has no CHECKER heredoc to fill`);
    process.exit(1);
  }
  const body = sourceText
    .replace(/\n$/, "")
    .split("\n")
    .map((line) => (line ? INDENT + line : ""));
  return [...lines.slice(0, start + 1), ...body, ...lines.slice(end)].join(
    "\n",
  );
}

for (const [script, name] of Object.entries(EMBEDDED)) {
  const workflow = new URL(`../.github/workflows/${name}`, import.meta.url);
  const text = readFileSync(workflow, "utf8");
  const source = readFileSync(new URL(script, import.meta.url), "utf8");
  const updated = embed(text, source, name);
  if (!process.argv.includes("--check")) {
    writeFileSync(workflow, updated);
    console.log(`embedded scripts/${script} in ${name}`);
  } else if (updated === text) {
    console.log(`${name} embeds scripts/${script} as it is`);
  } else {
    console.error(
      `${name} embeds a stale ${script}; run node scripts/embed-audit-checker.mjs`,
    );
    process.exitCode = 1;
  }
}
