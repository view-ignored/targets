import { $ } from "bun"
import fs from "node:fs"
import path from "node:path"

const ROOT_DIR = path.resolve(import.meta.dir, "..")
const README_PATH = path.join(ROOT_DIR, "README.md")
const CHARTS_DIR = path.join(ROOT_DIR, "charts")
const VIEW_IGNORED_DIR = path.resolve(ROOT_DIR, "../view-ignored")
const UNIT_NS = { µs: 1e3, μs: 1e3, ms: 1e6, ns: 1, ps: 1e-3, s: 1e9, us: 1e3 }
const SVG_WIDTH = 1020
const LABEL_RIGHT_X = 322
const TRACK_X = 336
const TRACK_WIDTH = 409
const BAR_HEIGHT = 12
const BAR_RADIUS = 3
const TRACK_FILL = "#d3d3d3"
const ZIG_STEP = 150
const ZIG_AMP = 3
const ZIG_HALF = 4.5
const ROW_HEIGHT = 36
const FIRST_ROW_CENTER = 48
const FONT_DEFAULT = "ManropeChart, sans-serif"
const FONT_MONO = "ChartMono, monospace"
const CHART_FONT = fs
	.readFileSync(new URL("./chart-font.woff2", import.meta.url))
	.toString("base64")
const CHART_FONT_BOLD = fs
	.readFileSync(new URL("./chart-font-bold.woff2", import.meta.url))
	.toString("base64")
const CHART_FONT_MONO = fs
	.readFileSync(new URL("./chart-font-mono.woff2", import.meta.url))
	.toString("base64")

function cleanLine(line) {
	let clean = line.replace(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d+Z\s?/, "")
	clean = clean.replace(
		/[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g,
		"",
	)
	return clean
}

function toMs(value, unit) {
	return (Number(value) * UNIT_NS[unit]) / 1e6
}

function formatMs(ms) {
	if (ms < 0.001) return `${(ms * 1e6).toFixed(2)} ns`
	if (ms < 1) return `${(ms * 1000).toFixed(2)} µs`
	if (ms < 1000) return `${ms.toFixed(2)} ms`
	return `${(ms / 1000).toFixed(2)} s`
}

function isViewIgnored(name) {
	return name.replace(/'/g, "").startsWith("view-ignored.")
}

function getRuntime(lines, startIdx) {
	for (let j = startIdx; j < Math.min(lines.length, startIdx + 25); j++) {
		if (lines[j].includes("runtime: node")) return "node"
		if (lines[j].includes("runtime: bun")) return "bun"
	}
	return null
}

function isBenchmarkTitle(line) {
	return /^(?:Git|NPM)(?: Init)?(?: target)? benchmark$/.test(line.trim())
}

function extractRemoteBenchmarkSections(logText) {
	const lines = logText.split(/\r?\n/).map(cleanLine)
	const sections = { bun: [], node: [] }

	for (let i = 0; i < lines.length; i++) {
		const line = lines[i].trim()
		if (!isBenchmarkTitle(line)) continue

		const runtime = getRuntime(lines, i)
		if (!runtime) continue

		let end = i + 1
		while (end < lines.length) {
			const next = lines[end]
			if (
				isBenchmarkTitle(next) ||
				next.trim().startsWith("Running ") ||
				next.includes("Post Run") ||
				next.includes("Complete job") ||
				next.includes("Post job cleanup") ||
				next.includes("Cleaning up orphan processes") ||
				next.startsWith("##[") ||
				next.startsWith("[command]") ||
				next.startsWith("Post ")
			) {
				break
			}
			end++
		}

		const block = lines.slice(i, end).join("\n").trim()
		if (block) sections[runtime].push(block)
		i = end - 1
	}

	return { bun: sections.bun.join("\n\n"), node: sections.node.join("\n\n") }
}

function ensureMarkers(content) {
	if (content.includes("<!-- BENCH_NODE_START -->")) {
		return content
	}

	let newContent = content

	const nodeMatch = newContent.match(/(### Node\s*\r?\n\s*)(```txt[\s\S]*?```)/)
	if (nodeMatch) {
		newContent = newContent.replace(
			nodeMatch[0],
			`${nodeMatch[1]}<!-- BENCH_NODE_START -->\n${nodeMatch[2]}\n<!-- BENCH_NODE_END -->`,
		)
	}

	const bunMatch = newContent.match(/(### Bun\s*\r?\n\s*)(```txt[\s\S]*?```)/)
	if (bunMatch) {
		newContent = newContent.replace(
			bunMatch[0],
			`${bunMatch[1]}<!-- BENCH_BUN_START -->\n${bunMatch[2]}\n<!-- BENCH_BUN_END -->`,
		)
	}

	const nodeLowMatch = newContent.match(
		/(<!-- BENCH_NODE_END -->[\s\S]*?#### Low-end\s*\r?\n\s*)(```txt[\s\S]*?```)/,
	)
	if (nodeLowMatch) {
		newContent = newContent.replace(
			nodeLowMatch[0],
			`${nodeLowMatch[1]}<!-- BENCH_NODE_LOW_START -->\n${nodeLowMatch[2]}\n<!-- BENCH_NODE_LOW_END -->`,
		)
	}

	const bunLowMatch = newContent.match(
		/(<!-- BENCH_BUN_END -->[\s\S]*?#### Low-end\s*\r?\n\s*)(```txt[\s\S]*?```)/,
	)
	if (bunLowMatch) {
		newContent = newContent.replace(
			bunLowMatch[0],
			`${bunLowMatch[1]}<!-- BENCH_BUN_LOW_START -->\n${bunLowMatch[2]}\n<!-- BENCH_BUN_LOW_END -->`,
		)
	}

	return newContent
}

function removeLegacyTopGraph(content) {
	return content.replace(/<!-- BENCH_GRAPH_START -->[\s\S]*?<!-- BENCH_GRAPH_END -->\s*/, "")
}

function updateSection(content, startMarker, endMarker, newBlock) {
	const startIndex = content.indexOf(startMarker)
	const endIndex = content.indexOf(endMarker)
	if (startIndex === -1 || endIndex === -1 || !newBlock) {
		return content
	}

	const prefix = content.substring(0, startIndex + startMarker.length)
	const suffix = content.substring(endIndex)

	return `${prefix}\n\n${newBlock}\n\n${suffix}`
}

function splitBenchmarks(stdout) {
	const lines = stdout.split(/\r?\n/).map(cleanLine)
	const sections = []
	let currentSection = []

	for (const line of lines) {
		const isNewSection =
			isBenchmarkTitle(line) && !line.includes("You can use") && !line.startsWith("Running ")

		if (isNewSection) {
			if (currentSection.length > 0) {
				sections.push(currentSection.join("\n"))
			}
			currentSection = [line]
		} else if (currentSection.length > 0) {
			currentSection.push(line)
		}
	}
	if (currentSection.length > 0) {
		sections.push(currentSection.join("\n"))
	}
	return sections
}

function parseBenchmark(lines, j) {
	const line = lines[j]
	const avgMatch = line.match(/^(.+?)\s+(\d+(?:\.\d+)?)\s*(ps|ns|[µμu]s|ms|s)\/iter\b/)
	if (!avgMatch) return null

	const name = avgMatch[1].trim()
	const avgMs = toMs(avgMatch[2], avgMatch[3])
	let timeRange = ""
	let memRange = ""
	let memAvg = ""

	let offset = 1
	if (j + offset < lines.length && /^\s+\(/.test(lines[j + offset])) {
		const timeRangeLine = lines[j + offset]
		const timeRangeMatch = timeRangeLine.match(/\(([^)]+)\)/)
		if (timeRangeMatch) timeRange = timeRangeMatch[1].replace(/\s+/g, " ").trim()
		offset++
	}
	if (j + offset < lines.length && /^\s+\(/.test(lines[j + offset])) {
		const memRangeLine = lines[j + offset]
		const memRangeMatch = memRangeLine.match(/\(([^)]+)\)/)
		if (memRangeMatch) memRange = memRangeMatch[1].replace(/\s+/g, " ").trim()
		const idx = memRangeLine.indexOf(")")
		if (idx !== -1) {
			const after = memRangeLine.substring(idx + 1).trim()
			const memAvgMatch = after.match(/^(\d+(?:\.\d+)?\s*[a-zA-Z]+)/)
			if (memAvgMatch) memAvg = memAvgMatch[1].trim()
		}
		offset++
	}

	return { avgMs, memAvg, memRange, name, timeRange }
}

function shortGraphLabel(name) {
	const clean = name.replace(/'/g, "")
	if (clean.startsWith("view-ignored.")) {
		const rest = clean.slice("view-ignored.".length)
		return `view-ignored ${rest.replace("(", " (")}`
	}
	if (clean.startsWith("ignore-walk.")) {
		return clean.includes(".npmignore") ? "ignore-walk (NPM)" : "ignore-walk (Git)"
	}
	if (clean.startsWith("npm-packlist")) return "npm-packlist"
	if (clean.startsWith("npmcli/arborist")) return "npmcli/arborist"
	return clean
}

function parseBarplotGroups(lines, exactTimes) {
	const groups = []
	let current = null

	for (const rawLine of lines) {
		const line = cleanLine(rawLine)
		if (line.includes("┌")) {
			current = []
			continue
		}
		if (!current) continue
		if (line.includes("┘")) {
			if (current.length > 0) groups.push(current)
			current = null
			continue
		}
		const match = line.match(/^(.+?)\s*┤[^\d]*(\d+(?:[.,]\d+)?)\s*(ps|ns|[µμu]s|ms|s)\s*$/)
		if (!match) continue

		const name = match[1].trim()
		const displayMs = toMs(match[2].replace(",", "."), match[3])
		const timeMs = exactTimes.get(name) ?? displayMs
		current.push({ label: shortGraphLabel(name), name, timeMs })
	}

	return groups
}

function escapeXml(value) {
	return String(value)
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;")
}

function graphBaseName(title) {
	const clean = title.toLowerCase()
	if (clean.includes("git init")) return "git-init"
	if (clean.startsWith("git")) return "git-target"
	if (clean.includes("npm init")) return "npm-init"
	if (clean.startsWith("npm")) return "npm-target"
	return clean.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "graph"
}

function rowGradientStops(name) {
	return isViewIgnored(name)
		? [
				[0, "#00F2FE"],
				[0.6, "#4FACFE"],
				[1, "#4FACFE"],
			]
		: [
				[0, "#4FACFE"],
				[0.6, "#4FACFE"],
				[1, "#4FACFE"],
			]
}

function zigzagWave(x) {
	const i = Math.floor(x / ZIG_STEP)
	const f = x / ZIG_STEP - i
	const s0 = i % 2 === 0 ? -1 : 1
	const s1 = -s0
	return (s0 + (s1 - s0) * f) * ZIG_AMP
}

function zigzagRibbonPath(cy, width) {
	const xs = []
	for (let x = 0; x < width; x += ZIG_STEP) xs.push(x)
	xs.push(width)
	const pts = xs.map((x) => ({
		x: TRACK_X + x,
		top: cy - ZIG_HALF + zigzagWave(x),
		bottom: cy + ZIG_HALF + zigzagWave(x),
	}))
	return [
		...pts.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(2)} ${p.top.toFixed(1)}`),
		...pts
			.slice()
			.reverse()
			.map((p) => `L${p.x.toFixed(2)} ${p.bottom.toFixed(1)}`),
		"Z",
	].join(" ")
}

function buildGraphSvg(rows) {
	const sorted = rows.slice().sort((a, b) => a.timeMs - b.timeMs)
	const baseMs = sorted[sorted.length - 1].timeMs
	const height = FIRST_ROW_CENTER + (sorted.length - 1) * ROW_HEIGHT + BAR_HEIGHT / 2 + 12
	const title = "Time per run · lower is better"
	const clipParts = sorted
		.map((_, index) => {
			const barTop = FIRST_ROW_CENTER + index * ROW_HEIGHT - BAR_HEIGHT / 2
			return `    <clipPath id="barClip${index}">\n      <rect x="${TRACK_X}" y="${barTop.toFixed(1)}" width="${TRACK_WIDTH}" height="${BAR_HEIGHT}" rx="${BAR_RADIUS}"/>\n    </clipPath>`
		})
		.join("\n")
	const rowGradParts = sorted
		.map((row, index) => {
			const stops = rowGradientStops(row.name)
			const stopLines = stops
				.map(
					([offset, color]) =>
						`      <stop offset="${Math.round(offset * 100)}%" stop-color="${color}"/>`,
				)
				.join("\n")
			return `    <linearGradient id="rowGrad${index}" gradientUnits="userSpaceOnUse" x1="${SVG_WIDTH}" y1="0" x2="0" y2="0">\n${stopLines}\n    </linearGradient>`
		})
		.join("\n")

	const rowParts = sorted.map((row, index) => {
		const cy = FIRST_ROW_CENTER + index * ROW_HEIGHT
		const barWidth = Math.min(TRACK_WIDTH, Math.max(2, (TRACK_WIDTH * row.timeMs) / baseMs))
		const barTop = cy - BAR_HEIGHT / 2
		const bgPath = zigzagRibbonPath(cy, TRACK_WIDTH)
		const barPath = zigzagRibbonPath(cy, barWidth)
		const showRightBorder = TRACK_WIDTH - barWidth >= 1
		const barEnd = TRACK_X + barWidth
		const rightBorder = showRightBorder
			? `\n    <line x1="${barEnd.toFixed(2)}" y1="${barTop.toFixed(1)}" x2="${barEnd.toFixed(2)}" y2="${(barTop + BAR_HEIGHT).toFixed(1)}" stroke="#000000" stroke-width="1" clip-path="url(#barClip${index})"/>`
			: ""
		const textFill = `url(#rowGrad${index})`
		const dataLabel = formatMs(row.timeMs)
		const labelX = TRACK_X + TRACK_WIDTH + 10

		return `  <g>
    <path d="${bgPath}" fill="${TRACK_FILL}" clip-path="url(#barClip${index})"/>
    <path d="${barPath}" fill="${textFill}" clip-path="url(#barClip${index})"/>${rightBorder}
    <text x="${LABEL_RIGHT_X}" y="${cy + 6}" text-anchor="end" fill="${textFill}" font-family="${FONT_MONO}" font-size="16" font-weight="400">${escapeXml(row.label)}</text>
    <text x="${labelX.toFixed(1)}" y="${cy + 6}" fill="${textFill}" font-family="${FONT_MONO}" font-size="15" font-weight="400">${escapeXml(dataLabel)}</text>
  </g>`
	})

	return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${SVG_WIDTH}" height="${height}" viewBox="0 0 ${SVG_WIDTH} ${height}" role="img" aria-label="${escapeXml(title)}">
  <defs>
    <style>
      @font-face {
        font-family: "ManropeChart";
        src: url(data:font/woff2;base64,${CHART_FONT}) format("woff2");
        font-weight: 400;
        font-style: normal;
      }
      @font-face {
        font-family: "ManropeChart";
        src: url(data:font/woff2;base64,${CHART_FONT_BOLD}) format("woff2");
        font-weight: 700;
        font-style: normal;
      }
      @font-face {
        font-family: "ChartMono";
        src: url(data:font/woff2;base64,${CHART_FONT_MONO}) format("woff2");
        font-weight: 400;
        font-style: normal;
      }
    </style>
    <linearGradient id="titleGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="280" y2="0">
      <stop offset="0%" stop-color="#00F2FE"/>
      <stop offset="60%" stop-color="#4FACFE"/>
      <stop offset="100%" stop-color="#4FACFE"/>
    </linearGradient>
${clipParts}
${rowGradParts}
  </defs>
  <text x="2" y="18" fill="url(#titleGrad)" font-family="${FONT_DEFAULT}" font-size="20" font-style="italic" font-weight="700">${escapeXml(title)}</text>
  <rect x="0" y="24" width="120" height="3" fill="url(#titleGrad)" transform="translate(6 0) skewX(-12)"/>
${rowParts.join("\n")}
</svg>
`
}

function renderGraphs(groups, sectionTitle, baseName) {
	const filtered = groups.filter(
		(group) => group.length > 0 && group.some((row) => !isViewIgnored(row.name)),
	)
	if (filtered.length === 0) return ""
	fs.mkdirSync(CHARTS_DIR, { recursive: true })
	return filtered
		.map((group, index) => {
			const suffixNumber = filtered.length > 1 ? `-${index + 1}` : ""
			const suffixTitle = filtered.length > 1 ? ` (${index + 1})` : ""
			const file = `${baseName}${suffixNumber}.svg`
			fs.writeFileSync(`${CHARTS_DIR}/${file}`, buildGraphSvg(group), "utf8")
			return `![Speed comparison: ${sectionTitle}${suffixTitle}](./charts/${file})`
		})
		.join("\n\n")
}

function formatBenchmarkSections(stdout) {
	const rawSections = splitBenchmarks(stdout)

	return rawSections
		.map((section) => {
			const lines = section.split(/\r?\n/).map(cleanLine)

			const clk = lines.find((l) => l.startsWith("clk:"))
			const cpu = lines.find((l) => l.startsWith("cpu:"))
			const runtime = lines.find((l) => l.startsWith("runtime:"))
			const title = (lines[0] || "").trim()

			const benchmarks = []
			for (let j = 0; j < lines.length; j++) {
				const parsed = parseBenchmark(lines, j)
				if (parsed) benchmarks.push(parsed)
			}

			const barplotLines = []
			let inBarplot = false
			for (const line of lines) {
				if (line.includes("┌")) {
					inBarplot = true
					barplotLines.push(line)
					continue
				}
				if (inBarplot) {
					barplotLines.push(line)
					if (line.includes("┘")) {
						inBarplot = false
					}
				}
			}

			const summaryLines = []
			let inSummary = false
			for (const line of lines) {
				if (line.trim() === "summary") {
					inSummary = true
					summaryLines.push(line)
					continue
				}
				if (inSummary) {
					if (line.trim() === "" || isBenchmarkTitle(line)) {
						inSummary = false
					} else {
						summaryLines.push(line)
					}
				}
			}

			const outLines = []
			if (title) outLines.push(title)
			if (clk) outLines.push(clk)
			if (cpu) outLines.push(cpu)
			if (runtime) outLines.push(runtime)

			const hasMemory = benchmarks.some((b) => b.memAvg || b.memRange)
			if (hasMemory) {
				outLines.push("\nMemory Usage:")
				const maxNameLen = Math.max(...benchmarks.map((b) => b.name.length))
				for (const b of benchmarks) {
					if (b.memAvg || b.memRange) {
						const paddedName = b.name.padEnd(maxNameLen)
						const avgStr = b.memAvg ? `Avg: ${b.memAvg}` : ""
						const rangeStr = b.memRange ? `Range: ${b.memRange}` : ""
						outLines.push(`  ${paddedName}   ${avgStr.padEnd(15)} ${rangeStr}`)
					}
				}
			}

			if (barplotLines.length > 0) {
				outLines.push("")
				outLines.push(...barplotLines)
			}

			if (summaryLines.length > 0) {
				outLines.push("")
				outLines.push(...summaryLines)
			}

			return { graphs: "", text: outLines.join("\n").trim(), title }
		})
		.filter((section) => section.text.length > 0)
}

function sectionCommand(title, runtime) {
	const bin = runtime === "bun" ? "bun run" : "node"
	let file = null
	if (title.includes("Git Init")) file = "benchmarks/target_git_init.js"
	else if (title.includes("Git")) file = "benchmarks/target_git.js"
	else if (title.includes("NPM Init")) file = "benchmarks/target_npm_init.js"
	else if (title.includes("NPM")) file = "benchmarks/target_npm.js"
	if (!file) return null
	return `$ ${bin} --expose-gc ${file}`
}

function renderDetails(stdout, runtime, fallbackCommand) {
	const sections = formatBenchmarkSections(stdout)
	return sections
		.map((section) => {
			const command = sectionCommand(section.title, runtime) || fallbackCommand
			const graphBlock = section.graphs ? `${section.graphs}\n\n` : ""
			return `<details>\n<summary>${section.title}</summary>\n\n${graphBlock}\`\`\`txt\n${command}\n\n${section.text}\n\`\`\`\n\n</details>`
		})
		.join("\n\n")
}

function updateDetailsBlock(full, runtime, lowEnd) {
	const match = full.match(/<details>\s*<summary>([\s\S]*?)<\/summary>\s*([\s\S]*?)<\/details>/)
	if (!match) return full

	const title = match[1].trim()
	const body = match[2]
	const fenceIndex = body.indexOf("```txt")
	if (fenceIndex === -1) return full

	const codePart = body.slice(fenceIndex).trim()
	const lines = codePart.split(/\r?\n/).map(cleanLine)
	const exactTimes = new Map()
	for (let j = 0; j < lines.length; j++) {
		const parsed = parseBenchmark(lines, j)
		if (parsed) exactTimes.set(parsed.name, parsed.avgMs)
	}
	const groups = parseBarplotGroups(lines, exactTimes)
	const baseName = `${runtime}${lowEnd ? "-low-end" : ""}-${graphBaseName(title)}`
	const graphBlock = renderGraphs(groups, title, baseName)
	const graphPart = graphBlock ? `${graphBlock}\n\n` : ""
	return `<details>\n<summary>${title}</summary>\n\n${graphPart}${codePart}\n\n</details>`
}

function updateDetailsGraphs(content) {
	fs.rmSync(CHARTS_DIR, { recursive: true, force: true })
	fs.mkdirSync(CHARTS_DIR, { recursive: true })

	let runtime = "node"
	let lowEnd = false
	let output = ""
	let last = 0
	const tokenPattern =
		/^### (Node|Bun)\b[^\n]*|^#### Low-end\b[^\n]*|<details>[\s\S]*?<\/details>/gm

	for (const match of content.matchAll(tokenPattern)) {
		const start = match.index
		const token = match[0]
		output += content.slice(last, start)
		if (match[1]) {
			runtime = match[1].toLowerCase()
			lowEnd = false
			output += token
		} else if (token.startsWith("#### Low-end")) {
			lowEnd = true
			output += token
		} else {
			output += updateDetailsBlock(token, runtime, lowEnd)
		}
		last = start + token.length
	}

	output += content.slice(last)
	return output
}

async function remote(o) {
	const token = process.env.GITHUB_TOKEN
	let remoteNode = null
	let remoteBun = null
	if (!token) {
		console.warn(
			"Warning: GITHUB_TOKEN environment variable is not set. Skipping remote benchmark updates.",
		)
		return
	}

	console.log("Fetching latest run of benchmark.yml workflow...")
	try {
		const headers = {
			Accept: "application/vnd.github.v3+json",
			Authorization: `token ${token}`,
			"User-Agent": "view-ignored-benchreadme",
		}

		const runsRes = await fetch(
			"https://api.github.com/repos/view-ignored/targets/actions/workflows/benchmark.yml/runs?status=success&per_page=1",
			{ headers },
		)

		if (!runsRes.ok) {
			throw new Error(`Failed to list workflow runs: ${runsRes.statusText}`)
		}

		const runsData = await runsRes.json()
		const run = runsData.workflow_runs?.[0]

		if (!run) {
			throw new Error("No successful runs found for benchmark.yml")
		}

		console.log(`Found successful run ID ${run.id}. Fetching jobs...`)
		const jobsRes = await fetch(run.jobs_url, { headers })

		if (!jobsRes.ok) {
			throw new Error(`Failed to fetch jobs: ${jobsRes.statusText}`)
		}

		const jobsData = await jobsRes.json()
		const job = jobsData.jobs?.find((j) => j.name === "benchmark")

		if (!job) {
			throw new Error("Could not find job 'benchmark' in workflow run")
		}

		console.log(`Found job ID ${job.id}. Fetching raw log output...`)
		const logRes = await fetch(
			`https://api.github.com/repos/view-ignored/targets/actions/jobs/${job.id}/logs`,
			{ headers },
		)

		if (!logRes.ok) {
			throw new Error(`Failed to fetch job log: ${logRes.statusText}`)
		}

		const logText = await logRes.text()
		console.log("Parsing remote benchmark logs...")
		const remoteResults = extractRemoteBenchmarkSections(logText)

		if (remoteResults.node) {
			remoteNode = renderDetails(
				remoteResults.node,
				"node",
				"$ node --expose-gc benchmarks/target_git.js && node --expose-gc benchmarks/target_npm.js",
			)
			console.log("Successfully parsed remote Node.js benchmark.")
		} else {
			console.warn("Could not find remote Node.js benchmark in logs.")
		}

		if (remoteResults.bun) {
			remoteBun = renderDetails(
				remoteResults.bun,
				"bun",
				"$ bun run --expose-gc benchmarks/target_git.js && bun run --expose-gc benchmarks/target_npm.js",
			)
			console.log("Successfully parsed remote Bun benchmark.")
		} else {
			console.warn("Could not find remote Bun benchmark in logs.")
		}
	} catch (err) {
		console.error("Error fetching/parsing remote benchmarks:", err.message || err)
	}
	o.readmeContent = updateSection(
		o.readmeContent,
		"<!-- BENCH_NODE_START -->",
		"<!-- BENCH_NODE_END -->",
		remoteNode,
	)
	o.readmeContent = updateSection(
		o.readmeContent,
		"<!-- BENCH_BUN_START -->",
		"<!-- BENCH_BUN_END -->",
		remoteBun,
	)
}

async function local(o) {
	console.log("Building view-ignored...")
	if (!process.argv.includes("--no-build")) await $`bun run prod`.cwd(VIEW_IGNORED_DIR).quiet()
	console.log("Running local Node.js benchmarks (Low-end)...")
	const localNodeStdout = await $`bun scripts/bench.js target_git target_npm --node`.cwd(ROOT_DIR).text()
	const localNode = renderDetails(
		localNodeStdout,
		"node",
		"$ node --expose-gc benchmarks/target_git.js && node --expose-gc benchmarks/target_npm.js",
	)

	console.log("Running local Bun benchmarks (Low-end)...")
	const localBunStdout = await $`bun scripts/bench.js target_git target_npm`.cwd(ROOT_DIR).text()
	const localBun = renderDetails(
		localBunStdout,
		"bun",
		"$ bun run --expose-gc benchmarks/target_git.js && bun run --expose-gc benchmarks/target_npm.js",
	)

	o.readmeContent = updateSection(
		o.readmeContent,
		"<!-- BENCH_NODE_LOW_START -->",
		"<!-- BENCH_NODE_LOW_END -->",
		localNode,
	)
	o.readmeContent = updateSection(
		o.readmeContent,
		"<!-- BENCH_BUN_LOW_START -->",
		"<!-- BENCH_BUN_LOW_END -->",
		localBun,
	)
}

async function main() {
	if (process.argv.includes("-h") || process.argv.includes("--help")) {
		console.log("Updates README.md")
		console.log("No flags: rebuild charts from the existing README.")
		console.log("Options: --remote fetch latest CI logs; --local run local benchmarks.")
		return
	}
	const o = { readmeContent: "" }
	try {
		o.readmeContent = fs.readFileSync(README_PATH, "utf8")
	} catch (err) {
		console.error(`Could not read ${README_PATH}:`, err)
		process.exit(1)
	}

	o.readmeContent = ensureMarkers(o.readmeContent)
	o.readmeContent = removeLegacyTopGraph(o.readmeContent)

	if (process.argv.includes("--local")) {
		await local(o)
	}
	if (process.argv.includes("--remote")) {
		await remote(o)
	}
	o.readmeContent = updateDetailsGraphs(o.readmeContent)

	try {
		fs.writeFileSync(README_PATH, o.readmeContent, "utf8")
		console.log(`Successfully updated ${README_PATH}`)
	} catch (err) {
		console.error(`Could not write to ${README_PATH}:`, err)
		process.exit(1)
	}
}

main().catch((err) => {
	console.error(err)
	process.exit(1)
})
