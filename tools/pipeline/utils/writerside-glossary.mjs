/**
 * Writerside projects define their terms in cfg/glossary.xml:
 *
 *   <term name="classpath">A list of locations where the JVM looks for …</term>
 *
 * Pages refer to them by name (`<tooltip term="classpath">classpath</tooltip>`).
 * Each sync registers the definitions in the locale files, as
 * `glossary.<docType>.<name>`, where they are translated with the sidebar's
 * labels; markdown-it-ws-inline-tags.ts shows them (P2-71).
 */
import path from "node:path";
import fs from "fs-extra";
import { parseStringPromise } from "xml2js";
import { updateLocaleMessages } from "../processors/SidebarProcessor.mjs";

/**
 * @param {string} xml - glossary.xml
 * @returns {Promise<Record<string, string>>} name → definition, as text
 */
export async function parseGlossary(xml) {
  const { terms } = await parseStringPromise(xml, { explicitCharkey: true });
  const entries = (terms?.term ?? []).map((term) => [term.$?.name, (term._ ?? "").replace(/\s+/g, " ").trim()]);
  return Object.fromEntries(entries.filter(([name, text]) => name && text));
}

/**
 * Register the terms of the clone, when it has a glossary, in the locale files.
 * @returns {Promise<number>} How many terms it has
 */
export async function syncGlossary(repoPath, docType) {
  const file = path.join(repoPath, "cfg/glossary.xml");
  if (!(await fs.pathExists(file))) return 0;

  const terms = Object.entries(await parseGlossary(await fs.readFile(file, "utf8")));
  await updateLocaleMessages(new Map(terms.map(([name, text]) => [`glossary.${docType}.${name}`, text])));
  console.log(`  Glossary: ${terms.length} terms`);
  return terms.length;
}
