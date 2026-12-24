import { $ } from "bun"
import fs from "node:fs"
import path from "node:path"

const ROOT = path.resolve(import.meta.dir, "..")
const PACKAGES_DIR = path.join(ROOT, "packages")
const VIEW_IGNORED_DIR = path.join(ROOT, "view-ignored")
const COVERAGE_DIR = path.join(ROOT, "coverage")
const LCOV_PATH = path.join(COVERAGE_DIR, "lcov.info")

const packages = fs
	.readdirSync(PACKAGES_DIR, { withFileTypes: true })
	.filter((entry) => entry.isDirectory() && entry.name.startsWith("target-"))
	.map((entry) => entry.name)
	.sort()

function ensureBuilds() {
	if (!fs.existsSync(path.join(VIEW_IGNORED_DIR, "out", "index.js"))) {
		console.log("Building view-ignored...")
		const res = Bun.spawnSync(["bun", "run", "prod"], {
			cwd: VIEW_IGNORED_DIR,
			stderr: "inherit",
			stdout: "inherit",
		})
		if (res.exitCode !== 0) {
			console.error("Failed to build view-ignored")
			process.exit(1)
		}
	}

	const missingOut = packages.some(
		(pkg) => !fs.existsSync(path.join(PACKAGES_DIR, pkg, "out", "index.js")),
	)
	if (missingOut) {
		console.log("Building target packages...")
		const res = Bun.spawnSync(["bun", "run", "build"], {
			cwd: ROOT,
			stderr: "inherit",
			stdout: "inherit",
		})
		if (res.exitCode !== 0) {
			console.error("Failed to build target packages")
			process.exit(1)
		}
	}
}

function mergePackageLcov(pkg) {
	const pkgDir = path.join(PACKAGES_DIR, pkg)
	const lcovPath = path.join(pkgDir, "coverage", "lcov.info")
	if (!fs.existsSync(lcovPath)) {
		throw new Error(`Coverage file not found for ${pkg}: ${lcovPath}`)
	}

	const lines = fs.readFileSync(lcovPath, "utf8").replace(/\r\n/g, "\n").split("\n")
	const merged = []
	let block = []
	let keep = true

	for (const line of lines) {
		if (line.startsWith("SF:")) {
			const raw = line.slice(3).replace(/\\/g, "/")
			const abs = path.resolve(pkgDir, raw)
			const rel = path.relative(pkgDir, abs).replace(/\\/g, "/")
			keep = rel !== "" && !rel.startsWith("..") && !path.isAbsolute(rel)
			if (keep) {
				block.push(`SF:${path.posix.join("packages", pkg, rel)}`)
			}
			continue
		}

		if (line === "end_of_record") {
			if (keep) {
				block.push(line)
				merged.push(...block)
			}
			block = []
			keep = true
			continue
		}

		if (keep) block.push(line)
	}

	if (block.length > 0 && keep) {
		merged.push(...block)
	}

	return merged
}

async function main() {
	ensureBuilds()

	const merged = []
	for (const pkg of packages) {
		console.log(`\nRunning coverage for ${pkg}...`)
		// oxlint-disable-next-line eslint/no-await-in-loop
		const res = await $`bun run coverage`.cwd(path.join(PACKAGES_DIR, pkg)).nothrow()
		if (res.exitCode !== 0) {
			console.error(`Coverage failed for ${pkg}`)
			process.exit(1)
		}
		// oxlint-disable-next-line eslint/no-await-in-loop
		merged.push(...mergePackageLcov(pkg))
	}

	if (merged.length === 0) {
		console.error("No coverage data found")
		process.exit(1)
	}

	fs.rmSync(COVERAGE_DIR, { force: true, recursive: true })
	fs.mkdirSync(COVERAGE_DIR, { recursive: true })
	fs.writeFileSync(LCOV_PATH, `${merged.join("\n")}\n`, "utf8")
	console.log(`\nMerged coverage written to ${LCOV_PATH}`)
}

main().catch((err) => {
	console.error(err)
	process.exit(1)
})
