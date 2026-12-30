// SPDX-FileCopyrightText: 2026 Sebastien Rousseau <sebastienrousseau@users.noreply.github.com>
// SPDX-License-Identifier: Apache-2.0 OR MIT

/**
 * The API-shape gate fails closed: a dropped or retyped setting passes only
 * when a breaking entry of the unreleased changelog section names it.
 */

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(
  new URL("../scripts/check-api-shape.mjs", import.meta.url),
);
const OLD = { linter: { rules: { recommended: true, extra: 1 } }, files: [] };
const DROPPED = { linter: { rules: { extra: 1 } }, files: [] };

function run(after, changelog, before = OLD) {
  const dir = mkdtempSync(join(tmpdir(), "api-shape-"));
  const file = (name, text) => {
    writeFileSync(join(dir, name), text);
    return join(dir, name);
  };
  const module = (value) => `module.exports = ${JSON.stringify(value)};`;
  const { status, stdout } = spawnSync(process.execPath, [
    script,
    ...["--before", file("before.cjs", module(before))],
    ...["--after", file("after.cjs", module(after))],
    ...["--changelog", file("CHANGELOG.md", changelog)],
    ...["--published", "0.0.10"],
  ]);
  return { status, out: stdout.toString() };
}

const log = (heading, entry) =>
  `# Changelog\n\n## [${heading}]\n\n${entry}\n\n## [0.0.9]\n\n- **Breaking:** \`linter\` went.\n`;
const BREAK = "- **Breaking:** no longer has\n  `linter.rules.recommended`.";

const CASES = [
  ["an added setting passes", { ...OLD, added: 1 }, log("Unreleased", ""), 0],
  ["a silent removal fails", DROPPED, log("Unreleased", "- Tidy."), 1],
  ["an announced removal passes", DROPPED, log("Unreleased", BREAK), 0],
  [
    "an announced parent covers its settings",
    DROPPED,
    log("0.0.11", "- **Breaking:** `linter.rules` is new."),
    0,
  ],
  [
    "an entry of the published release does not count",
    DROPPED,
    log("0.0.10", BREAK),
    1,
  ],
  [
    "a name outside a breaking entry does not count",
    DROPPED,
    log(
      "Unreleased",
      "- **Breaking:** a change.\n- `linter.rules.recommended` is documented.",
    ),
    1,
  ],
  [
    "a longer name does not cover a shorter one",
    DROPPED,
    log("Unreleased", "- **Breaking:** `linter.rules.recommendedOnly` went."),
    1,
  ],
  ["a missing changelog section fails", DROPPED, "", 1],
  [
    "a retyped setting fails",
    { ...OLD, files: "x" },
    log("Unreleased", BREAK),
    1,
  ],
];
for (const [name, after, changelog, status] of CASES) {
  const result = run(after, changelog);
  assert.equal(result.status, status, `${name}\n${result.out}`);
}
assert.equal(
  run("FROM b", "", "FROM a").status,
  0,
  "a text export compares by type",
);
assert.equal(
  run({}, "", "FROM a").status,
  1,
  "a text export that became an object fails",
);
console.log(`api shape: ${CASES.length + 2} cases pass`);
