// SPDX-FileCopyrightText: 2026 Sebastien Rousseau <sebastienrousseau@users.noreply.github.com>
// SPDX-License-Identifier: Apache-2.0 OR MIT

/**
 * Fail when a preset drops or retypes a setting without announcing it.
 *
 * For a configuration package the public API is the shape of the object it
 * exports. A setting that is gone, or whose type changed, since the last
 * published release fails unless the changelog announces it: an entry marked
 * "**Breaking" in the section that is not released yet, naming the setting or
 * a parent of it in backticks. Added settings are fine.
 *
 * Usage: node check-api-shape.mjs --before OLD.cjs --after NEW.cjs
 *          --published 0.0.10 [--changelog CHANGELOG.md]
 */

import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { parseArgs } from "node:util";

const { values: options } = parseArgs({
  options: {
    before: { type: "string" },
    after: { type: "string" },
    published: { type: "string" },
    changelog: { type: "string", default: "CHANGELOG.md" },
  },
});
const require = createRequire(import.meta.url);

/** Each setting's path and type, three levels deep; an array is one setting. */
function settings(value, path = "", depth = 0) {
  if (value === null || typeof value !== "object" || depth > 2) {
    return [[path, Array.isArray(value) ? "array" : typeof value]];
  }
  if (Array.isArray(value)) {
    return [[path, "array"]];
  }
  return Object.keys(value).flatMap((key) =>
    settings(value[key], path ? `${path}.${key}` : key, depth + 1),
  );
}

/** The text of the newest changelog section, unless it is already published. */
function unreleased(changelog, published) {
  const [, section = ""] = changelog.split(/^## /m);
  return section.startsWith(`[${published}]`) ? "" : section;
}

/** Every name in backticks in an entry marked as breaking. */
function announced(section) {
  const entries = section.split(/^(?=- |#)/m);
  const breaking = entries.filter((entry) => /^- \*\*Breaking\b/.test(entry));
  return breaking.flatMap((entry) =>
    [...entry.matchAll(/`([^`]+)`/g)].map((match) => match[1]),
  );
}

const before = new Map(settings(require(resolve(options.before))));
const after = new Map(settings(require(resolve(options.after))));
const text = existsSync(options.changelog)
  ? readFileSync(options.changelog, "utf8")
  : "";
const names = announced(unreleased(text, options.published));
const changed = [...before].filter(([path, type]) => after.get(path) !== type);
const isAnnounced = ([path]) =>
  names.some((name) => path === name || path.startsWith(`${name}.`));

for (const change of changed) {
  const [path, type] = change;
  const what = after.has(path)
    ? `type changed from ${type} to ${after.get(path)}`
    : "removed";
  const level = isAnnounced(change) ? "notice" : "error";
  console.log(`::${level}::${path || "the export"}: ${what}`);
}
const silent = changed.filter((change) => !isAnnounced(change));
if (silent.length > 0) {
  console.log(
    `${silent.length} breaking change(s) since ${options.published} without a "**Breaking" changelog entry that names them`,
  );
  process.exit(1);
}
console.log(
  `compatible with ${options.published}, or announced: ${changed.length} breaking change(s)`,
);
