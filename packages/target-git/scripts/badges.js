import { spawnSync } from "node:child_process"
import { readFileSync, writeFileSync } from "node:fs"
import { argv, env, exit } from "node:process"

function runTestSuite(dirOrFile, envVar) {
	console.log(`Running tests in ${dirOrFile}...`)
	const testProcess = spawnSync("bun", ["test", dirOrFile], {
		encoding: "utf8",
		env: { ...env, [envVar]: "1" },
	})

	const output = (testProcess.stdout || "") + (testProcess.stderr || "")
	const passMatch = output.match(/(\d+) pass/)
	const totalMatch = output.match(/Ran (\d+) tests/)

	if (!totalMatch) {
		console.error(`Error: Could not parse total test count from Bun output for ${dirOrFile}.`)
		console.error(output)
		exit(1)
	}

	const passed = passMatch ? passMatch[1] : "0"
	const [, total] = totalMatch
	return `${passed}/${total}`
}

function updateBadge() {
	const WILDMATCH_FILE = "src/test-wildmatch/git-wildmatch.test.ts"
	const IGNORE_FILE = "src/test-wildmatch/node-ignore.test.ts"
	const README_PATH = "README.md"

	const wildmatchValue = runTestSuite(WILDMATCH_FILE, "TEST_WILDMATCH")
	const ignoreValue = runTestSuite(IGNORE_FILE, "TEST_NODEIGNORE")
	console.log(`wildmatch Test Results: ${wildmatchValue}`)
	console.log(`node-ignore Test Results: ${ignoreValue}`)

	let readmeContent = ""
	try {
		readmeContent = readFileSync(README_PATH, "utf8")
	} catch (cause) {
		console.error(`Error: Could not read ${README_PATH}`, { cause })
		exit(1)
	}

	const wildmatchRegex =
		/\[!\[wildmatch-tests\]\(https:\/\/img\.shields\.io\/badge\/wildmatch-(.*?)-blue\)\]\([^)]*\)/
	const ignoreRegex =
		/\[!\[node-ignore-tests\]\(https:\/\/img\.shields\.io\/badge\/node--ignore-(.*?)-blue\)\]\([^)]*\)/

	const oldWildmatch = readmeContent.match(wildmatchRegex)?.[1]
		? decodeURIComponent(readmeContent.match(wildmatchRegex)[1]).replace(/--/g, "-")
		: null
	const oldIgnore = readmeContent.match(ignoreRegex)?.[1]
		? decodeURIComponent(readmeContent.match(ignoreRegex)[1]).replace(/--/g, "-")
		: null

	if (argv.includes("--check")) {
		let mismatch = false
		if (!oldWildmatch) {
			console.error("wildmatch-tests badge missing")
			mismatch = true
		} else if (wildmatchValue !== oldWildmatch) {
			console.error(
				`wildmatch badge outdated. Current: ${oldWildmatch}, Expected: ${wildmatchValue}`,
			)
			mismatch = true
		}
		if (!oldIgnore) {
			console.error("node-ignore-tests badge missing")
			mismatch = true
		} else if (ignoreValue !== oldIgnore) {
			console.error(`node-ignore badge outdated. Current: ${oldIgnore}, Expected: ${ignoreValue}`)
			mismatch = true
		}
		if (mismatch) exit(1)
		console.log("All badges are up to date.")
		return
	}

	const encWildmatch = wildmatchValue.replace(/-/g, "--").replace(/\//g, "%2F")
	const newWildmatchBadge = `[![wildmatch-tests](https://img.shields.io/badge/wildmatch-${encWildmatch}-blue)](https://github.com/view-ignored/targets/tree/main/packages/target-git/src/test-wildmatch/git-wildmatch.test.ts)`

	const encIgnore = ignoreValue.replace(/-/g, "--").replace(/\//g, "%2F")
	const newIgnoreBadge = `[![node-ignore-tests](https://img.shields.io/badge/node--ignore-${encIgnore}-blue)](https://github.com/view-ignored/targets/tree/main/packages/target-git/src/test-wildmatch/node-ignore.test.ts)`

	if (!wildmatchRegex.test(readmeContent)) {
		console.error("Error: wildmatch-tests badge not found")
		exit(1)
	}
	readmeContent = readmeContent.replace(wildmatchRegex, newWildmatchBadge)

	readmeContent = ignoreRegex.test(readmeContent)
		? readmeContent.replace(ignoreRegex, newIgnoreBadge)
		: readmeContent.replace(newWildmatchBadge, `${newWildmatchBadge}\n${newIgnoreBadge}`)

	writeFileSync(README_PATH, readmeContent, "utf8")
	console.log(
		`Successfully updated ${README_PATH} with wildmatch: ${wildmatchValue}, node-ignore: ${ignoreValue}`,
	)
}

updateBadge()
