import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { defineHastPlugin } from 'satteri'

import { repositoryUrl } from '@/constants'
import { githubBlobUrl, githubTreeUrl } from '@/constants/github'
import {
	markdownPageSlug,
	NON_SERVED_EXTENSIONS,
	URL_REWRITE_MAPPINGS,
} from '@/constants/rendered-collections'
import { isRepoRelativeLink } from '@/schema/url'
import { assertStringHasPrefix } from '@/types/utils/text'
import { getRepositoryRoot, type RepositoryIndex } from '@/utils/codebase'

/**
 * Repository root, derived from this module's location so that URL
 * classification does not depend on the working directory of the invoking
 * process.
 */
const repoRoot = getRepositoryRoot()

/**
 * Implementation extensions of static Astro page routes. Used to test
 * whether an exact path is a page route the site serves.
 */
const PAGE_IMPLEMENTATION_EXTENSIONS = ['.astro', '.md', '.mdx', '.html', '.ts', '.js']

/**
 * Whether the site itself serves the given repo-root-relative path (no
 * leading or trailing slash): a public asset served verbatim, or a static
 * page route under `src/pages`. Dynamic bracketed routes cannot be
 * enumerated statically; collection routes are handled by
 * URL_REWRITE_MAPPINGS before this is consulted.
 */
function astroServesPath(rel: string, index: RepositoryIndex): boolean {
	if (index.files.has(`public/${rel}`)) {
		return true
	}

	if (index.directories.has(`src/pages/${rel}`)) {
		return true
	}

	return PAGE_IMPLEMENTATION_EXTENSIONS.some(extension =>
		index.files.has(`src/pages/${rel}${extension}`),
	)
}

/**
 * Extract the repo-root-relative path (leading `/`) from a GitHub blob/tree
 * URL of this repository, or null when the URL is not one. The branch
 * component may itself contain slashes, so split points are tried left to
 * right; fragments are ignored for root-entry matching but retained in the
 * extracted path. When more than one split point matches, the branch/path
 * boundary is genuinely ambiguous and null is returned, leaving the original
 * URL untouched.
 */
export function githubInRepoPath(url: string, index: RepositoryIndex): string | null {
	const blobPrefix = `${repositoryUrl}/blob/`
	const treePrefix = `${repositoryUrl}/tree/`
	const prefix = url.startsWith(blobPrefix)
		? blobPrefix
		: url.startsWith(treePrefix)
			? treePrefix
			: null

	if (prefix === null) {
		return null
	}

	const segments = url.slice(prefix.length).split('/')
	let matchSplit: number | null = null

	for (let split = 1; split < segments.length; split++) {
		if (index.rootEntries.has(segments[split].split(/[?#]/, 1)[0])) {
			if (matchSplit !== null) {
				return null
			}

			matchSplit = split
		}
	}

	return matchSplit === null ? null : '/' + segments.slice(matchSplit).join('/')
}

function resolveRelativeUrl(url: string, sourceDir: string): string {
	const baseParts = sourceDir.split('/').filter(Boolean)
	const urlParts = url.split('/')
	const resultParts = [...baseParts]
	const hasTrailingSlash = url.endsWith('/')

	for (const part of urlParts) {
		if (part === '' || part === '.') {
			continue
		}

		if (part === '..') {
			if (resultParts.length === 0) {
				throw new Error(`Relative path '${url}' tries to escape repository root`)
			}

			resultParts.pop()
			continue
		}

		resultParts.push(part)
	}

	let result = '/' + resultParts.join('/')

	if (hasTrailingSlash && !result.endsWith('/')) {
		result += '/'
	}

	return result
}

const markdownPagePath = (path: string) =>
	path.endsWith('.md') ? markdownPageSlug(path.slice(0, -3)) + '/' : path

/**
 * Rewrite a repository path to its published pathname, retaining an authored
 * section link. Native and external references are not rewritten.
 *
 * Returns the rewritten URL plus whether a source-tree mapping matched. When
 * no mapping matches the resolved path, the path is returned unchanged
 * (pass-through); the caller is responsible for flagging any such path that
 * is not actually published by the site.
 */
export function rewriteUrl(
	url: string,
	sourceDir: string,
	index: RepositoryIndex,
): { url: string; matched: boolean } {
	const rawPathname = url.split(/[?#]/, 1)[0]

	if (!rawPathname || !isRepoRelativeLink(url)) {
		return { url, matched: false }
	}

	const suffixIndex = url.search(/[?#]/)
	const suffix = suffixIndex === -1 ? '' : url.slice(suffixIndex)

	// URL paths are percent-encoded; decode before consulting the repository.
	let pathname = rawPathname

	try {
		pathname = decodeURIComponent(rawPathname)
	} catch {
		// Malformed encoding is left undecoded.
	}

	const resolved = pathname.startsWith('/')
		? path.posix.normalize(pathname)
		: resolveRelativeUrl(pathname, sourceDir)
	const extensionName = path.posix.extname(resolved).toLowerCase()
	const extension = extensionName === '' ? '' : assertStringHasPrefix(extensionName, '.')
	const rel = resolved.replace(/^\//, '').replace(/\/+$/, '')
	const isRepoFile = rel !== '' && index.files.has(rel)
	const isRepoDir = rel !== '' && index.directories.has(rel)
	const passThrough = { url: resolved + suffix, matched: false }

	// Extensions the site never serves are repository references when the file
	// is in the repository; a nonexistent one passes through unmatched so the
	// broken link surfaces as an internal one rather than a GitHub 404.
	if (extension !== '' && NON_SERVED_EXTENSIONS.has(extension)) {
		return isRepoFile ? { url: githubBlobUrl(resolved) + suffix, matched: true } : passThrough
	}

	const mapping = URL_REWRITE_MAPPINGS.find(
		m => resolved.startsWith(m.repoPrefix) || resolved === m.repoPrefix.slice(0, -1),
	)

	if (mapping !== undefined) {
		const relativePath = resolved.slice(mapping.repoPrefix.length)
		const mapIt = (path: string) =>
			mapping.urlPrefix + (mapping.kind === 'collection' ? markdownPagePath(path) : path) + suffix

		// Exact source-tree roots of non-collection mappings are repository
		// directories, not site routes; they fall through to repository
		// classification below.
		if (relativePath !== '' || mapping.kind === 'collection') {
			// Markdown pages map to their index routes syntactically, including
			// moved or renamed pages, so that redirects carry old links.
			if (mapping.kind === 'collection' && relativePath.endsWith('.md')) {
				return { url: mapIt(relativePath), matched: true }
			}

			if (mapping.kind === 'collection') {
				if (isRepoFile && extension === '') {
					// Files without an extension are not served as collection assets.
					return { url: githubBlobUrl(resolved) + suffix, matched: true }
				}

				if (isRepoDir && !index.markdownDirectories.has(rel)) {
					// Directories without Markdown descendants have no index route.
					return { url: githubTreeUrl(resolved) + suffix, matched: true }
				}

				if (isRepoFile || isRepoDir) {
					return { url: mapIt(relativePath), matched: true }
				}

				// Nonexistent collection content passes through unmatched, except
				// Markdown pages (handled above) whose redirects must keep working.
				return passThrough
			}

			if (mapping.kind === 'public') {
				// Public files are served verbatim; directories are not routes.
				if (isRepoFile) {
					return { url: mapIt(relativePath), matched: true }
				}
			}

			if (mapping.kind === 'pages') {
				// Page implementation sources are not served; their directories
				// are the routes.
				if (isRepoFile) {
					return { url: githubBlobUrl(resolved) + suffix, matched: true }
				}

				if (isRepoDir) {
					return { url: mapIt(relativePath), matched: true }
				}
			}
		}
	}

	// Nothing mapped: the path is either a published site path (pass through)
	// or repository content the site does not serve. Where repository content
	// collides with a path the site itself serves (a public asset or a static
	// page route), the site wins.
	if ((isRepoFile || isRepoDir) && !astroServesPath(rel, index)) {
		const githubUrl = isRepoDir ? githubTreeUrl(resolved) : githubBlobUrl(resolved)

		return { url: githubUrl + suffix, matched: true }
	}

	return passThrough
}

export function createUrlRewritePlugin(index: RepositoryIndex) {
	return defineHastPlugin({
		name: 'rewrite-urls',
		element: {
			filter: ['a', 'img'],
			visit(node, ctx) {
				const tagName = node.tagName
				const propKey = tagName === 'a' ? 'href' : 'src'

				const url = String(node.properties[propKey] ?? '')

				if (url === '') {
					return
				}

				// In-repo GitHub blob/tree URLs are transformed to their associated
				// site URLs at generation time rather than rewritten in document
				// sources. When the linked file is not served by the site, the
				// original branch-pinned GitHub URL is the correct target and is
				// kept as-is.
				const repoPath = githubInRepoPath(url, index)

				if (repoPath !== null) {
					const { url: rewritten, matched } = rewriteUrl(repoPath, '/', index)

					if (matched && !rewritten.startsWith(repositoryUrl)) {
						ctx.setProperty(node, propKey, rewritten)
					}

					return
				}

				// Derive source directory from fileURL
				let sourceDir = '/'

				if (ctx.fileURL) {
					try {
						// Convert the file URL to an OS-native path (handles Windows drive
						// letters, where URL pathnames carry a leading slash that would
						// otherwise break a plain string-prefix comparison).
						const filePath = fileURLToPath(ctx.fileURL)
						const relPath = path.relative(repoRoot, filePath)

						// Only derive a source dir when the file lives under the repo root
						// (i.e. `path.relative` does not escape it or span another drive).
						if (relPath && !relPath.startsWith('..') && !path.isAbsolute(relPath)) {
							const dir = path.dirname(relPath).split(path.sep).join('/')

							sourceDir = '/' + dir

							if (!sourceDir.endsWith('/')) {
								sourceDir += '/'
							}
						}
					} catch {
						// Ignore errors deriving source dir
					}
				}

				const { url: rewritten } = rewriteUrl(url, sourceDir, index)

				// An in-repo file not served by the site is rewritten to a GitHub link
				// by `rewriteUrl`, so the property is always safe to set.
				ctx.setProperty(node, propKey, rewritten)
			},
		},
	})
}

export const createMarkdownStructurePlugin = () =>
	defineHastPlugin({
		name: 'markdown-structure',
		element: {
			filter: ['h1', 'table', 'pre'],
			visit: (node, ctx) => {
				if (node.tagName === 'pre') {
					ctx.setProperty(node, 'data-card', 'secondary padding-3')
					ctx.setProperty(node, 'data-code-block', '')
				} else if (node.tagName === 'table') {
					ctx.setProperty(node, 'data-table', '')
					ctx.replaceNode(node, {
						type: 'element',
						tagName: 'div',
						properties: {
							'data-scroll-container': 'inline',
							tabindex: 0,
							role: 'region',
							'aria-label': 'Scrollable table',
						},
						children: [node],
					})
				} else if (!ctx.data.stripFirstH1Done) {
					ctx.data.stripFirstH1Done = true
					ctx.removeNode(node)
				}
			},
		},
	})
