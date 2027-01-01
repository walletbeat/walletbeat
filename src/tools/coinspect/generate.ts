import fs from 'node:fs'
import path from 'node:path'

import { getRepositoryRoot } from '@/utils/codebase'

import { coinspectWalletFiles, existingCoinspectWalletFiles } from './coinspect-wallet-files'

const root = getRepositoryRoot()
const wanted = await coinspectWalletFiles()

for (const file of existingCoinspectWalletFiles()) {
	if (!wanted.has(file)) {
		fs.rmSync(path.join(root, file))
		process.stdout.write(`Removed ${file}\n`)
	}
}

for (const [file, content] of wanted) {
	const absolute = path.join(root, file)

	if (fs.existsSync(absolute) && fs.readFileSync(absolute, 'utf8') === content) {
		continue
	}

	fs.mkdirSync(path.dirname(absolute), { recursive: true })
	fs.writeFileSync(absolute, content)
	process.stdout.write(`Wrote ${file}\n`)
}
