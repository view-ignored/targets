import path from "node:path"
import { pathToFileURL } from "node:url"

const VIEW_IGNORED_DIR = process.env.VIEW_IGNORED_DIR
	? path.resolve(process.env.VIEW_IGNORED_DIR)
	: path.resolve(import.meta.dir, "../view-ignored")

const load = (file) => import(pathToFileURL(path.join(VIEW_IGNORED_DIR, "out", file)).href)

const [{ scan }, { scan: browserScan }, { matcherContextAddPath, matcherContextRemovePath, resolveSources }] =
	await Promise.all([load("index.js"), load("browser.js"), load("patterns/index.js")])

export { browserScan, matcherContextAddPath, matcherContextRemovePath, resolveSources, scan }
