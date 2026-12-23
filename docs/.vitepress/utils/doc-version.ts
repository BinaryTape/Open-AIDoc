/**
 * The version a page's documentation is for, shown above its title as on
 * insert-koin.io ("Version: 4.2", P2-91). The docs pipeline records it on
 * every sync (tools/pipeline/sync-strategies/strategy-koin.mjs); the build puts
 * it on the page data (config.mts) and component/DocVersion.vue shows it.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { isDocusaurusDoc } from './doctype-utils'

/** The recorded Koin version, or undefined when there is none */
export function readKoinVersion(variablesDir: string): string | undefined {
  try {
    const { version } = JSON.parse(readFileSync(join(variablesDir, 'koinVer.json'), 'utf8'))
    return typeof version === 'string' && version ? version : undefined
  } catch {
    return undefined
  }
}

/** The version to show on a page: Koin's pages have one, in every locale */
export function docVersionOf(relativePath: string, koinVersion: string | undefined): string | undefined {
  return isDocusaurusDoc({ relativePath }) ? koinVersion : undefined
}
