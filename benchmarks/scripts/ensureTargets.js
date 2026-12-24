import { $ } from "bun"
import fs from "node:fs"
import path from "node:path"

const TARGETS = [
	{ dir: "target-git", name: "@view-ignored/target-git" },
	{ dir: "target-npm", name: "@view-ignored/target-npm" },
]

function isInstalled(name, cwd) {
	try {
		Bun.resolveSync(name, cwd)
		return true
	} catch {
		return false
	}
}

function findLocalTargets() {
	const candidates = [
		process.env.VIEW_IGNORED_TARGETS_DIR,
		path.resolve(import.meta.dir, "../.."),
		path.resolve(process.cwd(), ".."),
		path.resolve(process.cwd(), "../targets"),
	]
	for (const dir of candidates) {
		if (dir && fs.existsSync(path.join(dir, "packages"))) return dir
	}
	return null
}

async function installPackage(name, spec, cwd) {
	console.log(`Installing ${name} (${spec})...`)
	const res = await $`bun add --no-save --dev ${spec}`.cwd(cwd).nothrow()
	if (res.exitCode !== 0) {
		throw new Error(`Could not install ${name} (${spec})`)
	}
}

export async function ensureTargets(cwd = process.cwd(), localRoot = findLocalTargets()) {
	for (const target of TARGETS) {
		if (isInstalled(target.name, cwd)) continue

		const pkgDir = localRoot ? path.join(localRoot, "packages", target.dir) : null
		if (pkgDir && fs.existsSync(path.join(pkgDir, "package.json"))) {
			const outFile = path.join(pkgDir, "out", "index.js")
			if (!fs.existsSync(outFile)) {
				console.log(`Building ${target.dir}...`)
				const res = await $`bun run prod`.cwd(pkgDir).nothrow()
				if (res.exitCode !== 0) {
					throw new Error(`Could not build ${target.dir} in ${pkgDir}`)
				}
			}
			// oxlint-disable-next-line eslint/no-await-in-loop
			await installPackage(target.name, `link:${pkgDir}`, cwd)
		} else {
			// oxlint-disable-next-line eslint/no-await-in-loop
			await installPackage(target.name, `${target.name}@latest`, cwd)
		}

		if (!isInstalled(target.name, cwd)) {
			throw new Error(`Package ${target.name} is not available after install`)
		}
	}
}
