import { repositoryUrl } from '@/constants'

/**
 * Default branch of the walletbeat repository, used when building links to
 * files on GitHub (e.g. for in-repo files that the site does not serve).
 */
export const GITHUB_DEFAULT_BRANCH = 'master'

function githubRepoUrl(kind: 'blob' | 'tree', repoRelativePath: string): string {
	const pathWithoutQueryHash = repoRelativePath.split(/[?#]/)[0]

	return `${repositoryUrl}/${kind}/${GITHUB_DEFAULT_BRANCH}${pathWithoutQueryHash}`
}

/**
 * Build a GitHub blob URL for a repo-root-relative path (leading `/`).
 * E.g. `/governance/foo/bar.sh` → `https://github.com/walletbeat/walletbeat/blob/master/governance/foo/bar.sh`.
 */
export function githubBlobUrl(repoRelativePath: string): string {
	return githubRepoUrl('blob', repoRelativePath)
}

/**
 * Build a GitHub tree URL for a repo-root-relative directory path (leading `/`).
 */
export function githubTreeUrl(repoRelativePath: string): string {
	return githubRepoUrl('tree', repoRelativePath)
}
