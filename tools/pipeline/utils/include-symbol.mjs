/**
 * Writerside's `include-symbol` for Kotlin sources: a code block shows the
 * declarations named, not the whole file.
 *
 *   {src="kotlinx-lincheck/CounterTest.kt" include-symbol="CounterTest"}
 *   {src="…/NonParallelGroupTest.kt" include-symbol="NonParallelGroupTest.poll,NonParallelGroupTest.peek"}
 *
 * A name is a top-level declaration or, with dots, a member of one. Each
 * declaration comes with the annotations, KDoc and line comments right above
 * it, as kotlinlang.org and ktor.io show it, and without its indent; several
 * are joined by an empty line.
 */

const MODIFIERS =
  "(?:(?:public|private|protected|internal|open|abstract|final|data|sealed|inner|enum|annotation|value|override|suspend|inline|operator|infix|tailrec|external|const|lateinit|expect|actual|fun)\\s+)*";
const KEYWORD = "(?:class|interface|object|fun|val|var|typealias)";

/**
 * @param {string} code - The source file
 * @param {string} symbols - The include-symbol value: names separated by commas
 * @returns {string} The declarations, or "" when one of them is not in the file
 */
export function includeSymbols(code, symbols) {
  const lines = code.split(/\r?\n/);
  const pieces = symbols
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean)
    .map((name) => declarationOf(lines, name));
  return pieces.length === 0 || pieces.includes(null) ? "" : pieces.join("\n\n");
}

/** The dedented declaration of a dotted name, or null */
function declarationOf(lines, name) {
  let from = 0;
  let to = lines.length;
  let found = null;
  for (const part of name.split(".")) {
    found = findDeclaration(lines, part, from, to);
    if (!found) return null;
    from = found.line + 1;
    to = found.end;
  }
  return dedent(lines.slice(found.start, found.end));
}

/**
 * The declaration of `name` among lines [from, to): the least indented one.
 * @returns {{start: number, line: number, end: number} | null} Its first line
 *   (annotations and comments included), the line naming it, and the line after it
 */
function findDeclaration(lines, name, from, to) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const declaration = new RegExp(`^(\\s*)${MODIFIERS}${KEYWORD}\\s+(?:<[^>]*>\\s*)?(?:[\\w.<>?, ]+\\.)?${escaped}\\b`);
  let best = null;
  for (let i = from; i < to; i++) {
    const match = declaration.exec(lines[i]);
    if (match && (!best || match[1].length < best.indent)) best = { line: i, indent: match[1].length };
  }
  if (!best) return null;

  let start = best.line;
  while (start > from) {
    const above = lines[start - 1].trim();
    if (above.startsWith("@") || above.startsWith("//")) {
      start--;
      continue;
    }
    if (above.endsWith("*/")) {
      let k = start - 1;
      while (k > from && !lines[k].trim().startsWith("/*")) k--;
      if (lines[k].trim().startsWith("/**")) {
        start = k;
        continue;
      }
    }
    break;
  }
  return { start, line: best.line, end: declarationEnd(lines, best.line, to) };
}

/** The line after a declaration: its brackets closed, and the next line not continuing it */
function declarationEnd(lines, line, to) {
  let depth = 0;
  for (let i = line; i < to; i++) {
    const text = lines[i].replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/.*$/g, "");
    for (const ch of text) {
      if ("({[".includes(ch)) depth++;
      else if (")}]".includes(ch)) depth--;
    }
    const next = (lines[i + 1] ?? "").trim();
    if (depth <= 0 && !/[=,(]\s*$/.test(text) && !/^(?:\.|\?\.|=|:)/.test(next)) return i + 1;
  }
  return to;
}

function dedent(piece) {
  const indent = Math.min(...piece.filter((line) => line.trim()).map((line) => /^\s*/.exec(line)[0].length));
  return piece.map((line) => line.slice(indent)).join("\n");
}
