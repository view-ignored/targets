import type { Target } from "view-ignored/target"

import {
	type Extractor,
	ruleTest,
	type Rule,
	ruleCompile,
	extractJsrJson,
	type GlobRule,
	makeGitSkipRule,
} from "view-ignored/patterns"

import { makeJsrInit } from "./jsrManifest.js"

let cachedJSRRule: GlobRule | null = null

/**
 * @since 0.12.0
 */
export function makeJSR(): Target {
	const extractors: Extractor[] = [
		{ extract: extractJsrJson, path: "jsr.json" },
		{ extract: extractJsrJson, path: "jsr.jsonc" },
	]

	cachedJSRRule ||= ruleCompile({
		compiled: null,
		excludes: true,
		list: [".git", ".DS_Store", ".gitignore", "node_modules"],
	})

	const internal: Rule[] = [makeGitSkipRule(), cachedJSRRule]

	return {
		extractors,
		ignores: ruleTest,
		init: makeJsrInit("JSR", extractors),
		internalRules: internal,
		root: ".",
	}
}

export * from "./jsrManifest.js"
