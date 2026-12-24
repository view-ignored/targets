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
	const PACKLIST_DIR = "src/test-npm-packlist/"
	const README_PATH = "README.md"

	const packlistValue = runTestSuite(PACKLIST_DIR, "TEST_PACKLIST")
	console.log(`npm-packlist Test Results: ${packlistValue}`)

	let readmeContent = ""
	try {
		readmeContent = readFileSync(README_PATH, "utf8")
	} catch (cause) {
		console.error(`Error: Could not read ${README_PATH}`, { cause })
		exit(1)
	}

	const packlistRegex =
		/\[!\[npm-packlist-tests\]\(https:\/\/img\.shields\.io\/badge\/npm--packlist-(.*?)-blue\)\]\([^)]*\)/

	const existingMatch = readmeContent.match(packlistRegex)
	const oldValue = existingMatch ? decodeURIComponent(existingMatch[1]).replace(/--/g, "-") : null

	if (argv.includes("--check")) {
		if (!oldValue) {
			console.error("npm-packlist-tests badge is missing from README.md")
			exit(1)
		} else if (packlistValue !== oldValue) {
			console.error(
				`npm-packlist badge is outdated. Current: ${oldValue}, Expected: ${packlistValue}`,
			)
			exit(1)
		}
		console.log("Badge is up to date.")
		return
	}

	const encodedValue = packlistValue.replace(/-/g, "--").replace(/\//g, "%2F")
	const newBadge = `[![npm-packlist-tests](https://img.shields.io/badge/npm--packlist-${encodedValue}-blue)](https://github.com/view-ignored/targets/tree/main/packages/target-npm/src/test-npm-packlist/)`

	if (packlistRegex.test(readmeContent)) {
		readmeContent = readmeContent.replace(packlistRegex, newBadge)
	} else {
		console.error("Error: npm-packlist-tests badge not found in README.md")
		exit(1)
	}

	writeFileSync(README_PATH, readmeContent, "utf8")
	console.log(`Successfully updated ${README_PATH} with npm-packlist badge value ${packlistValue}`)
}

updateBadge()
