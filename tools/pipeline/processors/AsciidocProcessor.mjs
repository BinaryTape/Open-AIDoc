/**
 * Antora / AsciiDoc → Markdown, for upstreams published with Antora
 * (docs.spring.io/spring-ai). The rest of the pipeline and the site only know
 * Markdown, so the pages are converted before they are translated.
 *
 * Asciidoctor.js parses the page (includes, attributes, conditionals, tables)
 * and a converter of our own writes Markdown instead of HTML:
 *
 * - section ids are kept as `{#id}`, so `xref:page.adoc#_some_title` keeps
 *   landing on its section after the heading is translated;
 * - Antora xrefs, which are relative to the module's pages, become relative
 *   `.md` links that VitePress resolves (and checks) in every locale;
 * - admonitions, sidebars and examples become VitePress containers, and
 *   `[tabs]` of code blocks a `::: code-group`;
 * - inline markup is written as tags first and turned into Markdown at the
 *   end (see INLINE), as Asciidoctor goes on reading the text it is put in.
 */
import Asciidoctor from "@asciidoctor/core";
import fs from "fs-extra";
import path from "path";
import yaml from "js-yaml";
import { slugify } from "@mdit-vue/shared";

const asciidoctor = Asciidoctor();

const ADMONITIONS = {
  note: "info",
  tip: "tip",
  important: "warning",
  warning: "warning",
  caution: "danger",
};

// Comment markers for a callout number at the end of a code line, by language.
const HASH_COMMENT = new Set(["yaml", "yml", "properties", "shell", "sh", "bash", "python", "toml", "dockerfile"]);
const XML_COMMENT = new Set(["xml", "html"]);

/**
 * Read the module's settings: the AsciiDoc attributes from antora.yml and the
 * paths the converter needs.
 * @param {string} antoraDir - The directory holding antora.yml (…/src/main/antora)
 */
export async function loadAntoraModule(antoraDir, moduleName = "ROOT") {
  const descriptor = yaml.load(await fs.readFile(path.join(antoraDir, "antora.yml"), "utf8")) ?? {};
  const moduleDir = path.join(antoraDir, "modules", moduleName);
  return {
    moduleDir,
    pagesDir: path.join(moduleDir, "pages"),
    partialsDir: path.join(moduleDir, "partials"),
    imagesDir: path.join(moduleDir, "images"),
    navFile: path.join(moduleDir, "nav.adoc"),
    attributes: { ...(descriptor.asciidoc?.attributes ?? {}) },
  };
}

/**
 * Antora resource ids (`partial$x.adoc`) are not paths Asciidoctor can open.
 * @param {string} source
 * @param {string} partialsDir
 */
export function resolveAntoraIncludes(source, partialsDir) {
  const dir = path.resolve(partialsDir).replaceAll("\\", "/");
  return source.replace(/^include::partial\$/gm, `include::${dir}/`);
}

/**
 * Convert one Antora page.
 * @param {string} source - The page's AsciiDoc
 * @param {object} options
 * @param {string} options.page - Its path under pages/, without extension (`chatclient/basics`)
 * @param {object} options.module - From loadAntoraModule
 * @param {Map<string, string>} [options.pageTitles] - Page path → title, for xrefs written without text
 * @param {string} [options.imageBase] - Site path of the module's images (`/spring-ai/`)
 * @param {Map<string, string>} [options.movedPages] - Old page path → the page that replaces it (:page-aliases:)
 * @returns {string} Markdown
 */
export function convertAntoraPage(source, { page, module, pageTitles = new Map(), imageBase = "/", movedPages = new Map() }) {
  const converter = new MarkdownConverter({ page, pageTitles, imageBase, movedPages });
  const doc = asciidoctor.load(resolveAntoraIncludes(source, module.partialsDir), {
    safe: "unsafe",
    // Includes are relative to the page (`include::bedrock.adoc[]` in api/bedrock-chat.adoc)
    base_dir: path.resolve(module.pagesDir, path.dirname(page)),
    attributes: {
      docdir: path.resolve(module.pagesDir, path.dirname(page)),
      ...module.attributes,
      // Antora's defaults
      idprefix: "_",
      idseparator: "_",
      "hide-uri-scheme": "",
      "outfilesuffix": ".adoc",
    },
    converter,
  });
  converter.document = doc;
  return tidy(inlineMarkdown(doc.convert(), converter.links, source));
}

/**
 * The title of every page, read from its header only.
 * @param {object} module - From loadAntoraModule
 * @param {string[]} pages - Paths under pages/ without extension
 */
export async function readPageTitles(module, pages) {
  const titles = new Map();
  for (const page of pages) {
    const file = path.join(module.pagesDir, `${page}.adoc`);
    if (!(await fs.pathExists(file))) continue;
    const doc = asciidoctor.load(await fs.readFile(file, "utf8"), {
      safe: "unsafe",
      parse_header_only: true,
      // A page can start with an include (api/bedrock-chat.adoc), relative to the page
      base_dir: path.resolve(module.pagesDir, path.dirname(page)),
      attributes: { ...module.attributes, docdir: path.resolve(module.pagesDir, path.dirname(page)) },
    });
    const title = doc.getDocumentTitle({ sanitize: true });
    if (title) titles.set(page, decodeEntities(title));
  }
  return titles;
}

class MarkdownConverter {
  constructor({ page, pageTitles, imageBase, movedPages }) {
    this.page = page;
    this.pageTitles = pageTitles;
    this.movedPages = movedPages;
    // The links written so far: a link's tag holds its number here
    this.links = [];
    this.imageBase = imageBase.endsWith("/") ? imageBase : `${imageBase}/`;
    this.document = null;
    this.backend = "markdown";
    this.basebackend = "html";
    this.outfilesuffix = ".md";
    this.filetype = "md";
    this.htmlsyntax = "html";
  }

  // Asciidoctor.js asks a converter for these (Converter API)
  $respond_to(name) {
    return name === "convert" || typeof this[name] === "function";
  }

  convert(node, transform) {
    const name = transform ?? node.getNodeName();
    const handler = this[`convert_${name}`];
    // Unknown block: its content, so no text is lost
    let out = handler ? handler.call(this, node) : node.getContent?.() ?? "";
    // Links point at a block by its id ([[my-id]], [#my-id]): every block keeps
    // it, whatever converts it (P3-65: an admonition's was dropped)
    if (node.isBlock?.() && !name.startsWith("inline_") && !NO_ANCHOR.has(name)) out = withAnchor(node, out);
    // Asciidoctor joins sibling blocks with one newline; Markdown needs a blank line
    return node.isBlock?.() && !name.startsWith("inline_") ? `${out}\n` : out;
  }

  /* ---------- blocks ---------- */

  convert_document(node) {
    return this.convert_embedded(node);
  }

  convert_embedded(node) {
    const out = [];
    const title = node.getDocumentTitle();
    if (title && !node.getNoheader?.()) {
      const heading = inlineText(title);
      // VitePress gives the H1 the id slugify(title); a section often has that
      // id too (`[[defining-tools]] == Defining Tools`), and two headings with
      // one id fail the build
      const taken = Object.keys(node.getRefs?.() ?? {});
      const id = slugify(stripTags(decodeEntities(heading)));
      if (taken.includes(id)) {
        // VitePress would take the attribute into the page title: name it in the front matter
        out.push(`---\ntitle: ${JSON.stringify(decodeEntities(stripTags(heading)))}\n---`, `# ${heading} {#_title}`);
      } else {
        out.push(`# ${heading}`);
      }
    }
    out.push(node.getContent());
    const footnotes = node.getFootnotes?.() ?? [];
    if (footnotes.length) {
      out.push(footnotes.map((f) => `[^${f.getIndex()}]: ${inlineText(f.getText())}`).join("\n"));
    }
    return out.join("\n\n");
  }

  convert_preamble(node) {
    return node.getContent();
  }

  convert_section(node) {
    const level = Math.min(node.getLevel() + 1, 6);
    const id = node.getId();
    const heading = `${"#".repeat(level)} ${inlineText(node.getTitle())}${id ? ` {#${id}}` : ""}`;
    return `${heading}\n\n${node.getContent()}`;
  }

  convert_floating_title(node) {
    const level = Math.min(node.getLevel() + 1, 6);
    const id = node.getId();
    return `${"#".repeat(level)} ${inlineText(node.getTitle())}${id ? ` {#${id}}` : ""}`;
  }

  convert_paragraph(node) {
    const text = inlineText(node.getContent());
    return withTitle(node, anchorBefore(node, text));
  }

  convert_listing(node) {
    const language = node.getAttribute("language") || (node.getStyle() === "source" ? "" : "text");
    const code = withCallouts(codeSource(node), language);
    return withTitle(node, anchorBefore(node, fence(code, language)));
  }

  convert_literal(node) {
    return withTitle(node, anchorBefore(node, fence(codeSource(node), "text")));
  }

  convert_admonition(node) {
    const kind = ADMONITIONS[(node.getAttribute("name") || "note").toLowerCase()] ?? "info";
    return container(kind, node.getTitle() ? inlineText(node.getTitle()) : "", blockContent(node));
  }

  convert_sidebar(node) {
    return container("info", node.getTitle() ? inlineText(node.getTitle()) : "", blockContent(node));
  }

  convert_example(node) {
    if (node.getStyle() === "tabs") return this.convertTabs(node);
    if (node.isOption?.("collapsible")) {
      return container("details", node.getTitle() ? inlineText(node.getTitle()) : "", blockContent(node));
    }
    return withTitle(node, blockContent(node));
  }

  convert_open(node) {
    if (node.getStyle() === "abstract") return quote(blockContent(node));
    return withTitle(node, blockContent(node));
  }

  convert_quote(node) {
    const attribution = node.getAttribute("attribution");
    const body = blockContent(node) + (attribution ? `\n\n— ${inlineText(attribution)}` : "");
    return withTitle(node, quote(body));
  }

  convert_verse(node) {
    const lines = inlineText(node.getContent()).split("\n").join("<br>\n");
    return withTitle(node, quote(lines));
  }

  convert_pass(node) {
    return node.getContent();
  }

  convert_thematic_break() {
    return "---";
  }

  convert_page_break() {
    return "";
  }

  convert_toc() {
    return "";
  }

  convert_image(node) {
    const target = this.imageHref(node.getAttribute("target"));
    const alt = node.getAttribute("alt") || "";
    const image = `![${alt}](${target})`;
    const title = node.getTitle() ? `\n\n*${inlineText(node.getTitle())}*` : "";
    return anchorBefore(node, image) + title;
  }

  convert_ulist(node) {
    const items = node.getItems().map((item) => {
      let marker = "- ";
      if (item.getAttribute?.("checkbox") !== undefined && item.getAttribute?.("checkbox") !== null) {
        marker = item.getAttribute("checked") !== undefined && item.getAttribute("checked") !== null ? "- [x] " : "- [ ] ";
      }
      return listItem(marker, item);
    });
    return withTitle(node, items.join("\n"));
  }

  convert_olist(node) {
    const start = Number(node.getAttribute("start") || 1);
    const items = node.getItems().map((item, i) => listItem(`${start + i}. `, item));
    return withTitle(node, items.join("\n"));
  }

  convert_colist(node) {
    // Numbered like the (1) markers the listing above keeps as comments
    const items = node.getItems().map((item, i) => listItem(`${i + 1}. `, item));
    return items.join("\n");
  }

  convert_dlist(node) {
    const items = node.getItems().map(([terms, description]) => {
      const term = terms.map((t) => `**${inlineText(t.getText())}**`).join(", ");
      const parts = [];
      if (description?.hasText?.()) parts.push(inlineText(description.getText()));
      if (description?.hasBlocks?.()) parts.push(description.getContent());
      const body = parts.join("\n\n");
      return body ? `- ${term}\n\n${indent(body, "  ")}\n` : `- ${term}\n`;
    });
    return withTitle(node, items.join("\n"));
  }

  convert_table(node) {
    const rows = node.getRows();
    const head = rows.getHead();
    const body = rows.getBody();
    const foot = rows.getFoot();
    const all = [...head, ...body, ...foot];
    const simple =
      head.length === 1 &&
      all.every((row) =>
        row.every(
          (cell) =>
            cell.getStyle() !== "asciidoc" &&
            (cell.getColumnSpan() || 1) === 1 &&
            (cell.getRowSpan() || 1) === 1 &&
            !/\n\s*\n/.test(cellText(cell)),
        ),
      );
    const table = simple ? pipeTable(head[0], [...body, ...foot]) : htmlTable(head, body, foot);
    return withTitle(node, anchorBefore(node, table));
  }

  convertTabs(node) {
    // [tabs] holds a description list: each term is a tab, its description the panel
    const list = node.getBlocks()[0];
    const tabs = list?.getNodeName?.() === "dlist" ? list.getItems() : [];
    const codeOnly = tabs.length > 0 && tabs.every(([, d]) => {
      const blocks = d?.getBlocks?.() ?? [];
      return !d?.hasText?.() && blocks.length === 1 && blocks[0].getNodeName() === "listing";
    });
    if (codeOnly) {
      const fences = tabs.map(([terms, d]) => {
        const listing = d.getBlocks()[0];
        const language = listing.getAttribute("language") || "text";
        const label = terms.map((t) => decodeEntities(t.getText())).join(" / ");
        return fence(withCallouts(codeSource(listing), language), `${language} [${label}]`);
      });
      return `::: code-group\n\n${fences.join("\n\n")}\n\n:::`;
    }
    // Mixed panels: one titled part after another
    return tabs
      .map(([terms, d]) => {
        const label = terms.map((t) => inlineText(t.getText())).join(" / ");
        const parts = [];
        if (d?.hasText?.()) parts.push(inlineText(d.getText()));
        if (d?.hasBlocks?.()) parts.push(d.getContent());
        return `**${label}**\n\n${parts.join("\n\n")}`;
      })
      .join("\n\n");
  }

  /* ---------- inline ---------- */

  convert_inline_quoted(node) {
    const text = node.getText();
    switch (node.getType()) {
      case "monospaced":
        return monospaced(text);
      case "strong":
        return tag("b", text);
      case "emphasis":
        return tag("i", text);
      case "mark":
        return `<mark>${text}</mark>`;
      case "superscript":
        return `<sup>${text}</sup>`;
      case "subscript":
        return `<sub>${text}</sub>`;
      case "double":
        return `“${text}”`;
      case "single":
        return `‘${text}’`;
      // The site draws both with MathJax (markdown-it-ws-math.ts)
      case "asciimath":
        return `<math type="asciimath">${decodeEntities(text).trim()}</math>`;
      case "latexmath":
        return `<math>${decodeEntities(text).trim()}</math>`;
      default:
        return text;
    }
  }

  convert_inline_anchor(node) {
    const type = node.getType();
    if (type === "link") {
      const target = node.getTarget();
      const text = node.getText() || target.replace(/^(?:https?|mailto):(?:\/\/)?/, "");
      return this.link(text, target, { bare: node.getRoles().includes("bare") });
    }
    if (type === "xref") return this.xref(node);
    if (type === "ref" || type === "bibref") return `<a id="${node.getId?.() ?? node.getTarget()}"></a>`;
    return node.getText() ?? "";
  }

  convert_inline_break(node) {
    return `${node.getText()}<br>`;
  }

  convert_inline_image(node) {
    const alt = node.getAttribute("alt") || "";
    return `![${alt}](${this.imageHref(node.getTarget())})`;
  }

  convert_inline_footnote(node) {
    const index = node.getAttribute("index");
    return index ? `[^${index}]` : "";
  }

  convert_inline_callout(node) {
    return `(${node.getText()})`;
  }

  convert_inline_kbd(node) {
    const keys = node.getAttribute("keys") ?? [];
    return keys.map((k) => `<kbd>${k}</kbd>`).join("+");
  }

  convert_inline_button(node) {
    return `**${node.getText()}**`;
  }

  convert_inline_menu(node) {
    const items = [node.getAttribute("menu"), ...(node.getAttribute("submenus") ?? []), node.getAttribute("menuitem")];
    return `**${items.filter(Boolean).join(" > ")}**`;
  }

  convert_inline_indexterm(node) {
    return node.getType() === "visible" ? node.getText() : "";
  }

  /* ---------- helpers ---------- */

  /** An xref, within the page (`<<id>>`) or to another page (`xref:a/b.adoc#id[]`). */
  xref(node) {
    const pathAttr = node.getAttribute("path");
    const fragment = node.getAttribute("fragment");
    const refid = node.getAttribute("refid");
    let text = node.getText();

    if (!pathAttr) {
      // Within the page: Asciidoctor has resolved `<<Section Title>>` to its id
      const ref = this.document?.getRefs?.()[refid];
      const id = ref?.getId?.() ?? refid;
      if (!text) text = ref?.getTitle?.() ? ref.getTitle() : ref?.getReftext?.() ?? refid;
      return this.link(inlineText(text), `#${id}`);
    }

    // Antora page ids are relative to the module's pages, not to this page.
    // `xref::other#x` (empty component and module) is the same module too.
    const named = pathAttr.replace(/^(?:[\w.-]*:){1,2}/, "").replace(/\.adoc$/, "");
    // Antora also takes the address a page had before it moved (:page-aliases:)
    const target = this.movedPages.get(named) ?? named;
    if (!text) text = this.pageTitles.get(target) ?? target;
    let relative = path.posix.relative(path.posix.dirname(this.page), target) || path.posix.basename(target);
    if (!relative.startsWith(".")) relative = `./${relative}`;
    return this.link(inlineText(text), `${relative}.md${fragment ? `#${fragment}` : ""}`);
  }

  /** A link, whose Markdown inlineMarkdown() writes. `bare`: a URL written without a text. */
  link(text, href, { bare = false } = {}) {
    this.links.push({ href, bare });
    return tag("a", text, this.links.length - 1);
  }

  imageHref(target) {
    if (!target || /^(?:https?:|data:|\/)/.test(target)) return target;
    return `${this.imageBase}${target.replace(/^\.\//, "")}`;
  }
}

/* ---------- Markdown output ---------- */

/** Text from Asciidoctor: entities back to characters, except the ones markup needs. */
function inlineText(text) {
  if (text == null) return "";
  // `` `<name>`s ``: with no other backtick after it, Asciidoctor leaves it as text
  const spans = String(text).replace(/`([^`\n\uE000]+)`(?=[\w"'])/g, (_, code) => tag("c", code));
  return decodeEntities(codeAsWritten(spans), { keepMarkup: true });
}

/** What Asciidoctor's typographic replacements put for `->`, `<=` and so on (`…` reads the same, and stays). */
const REPLACED = [
  [/&#8201;&#8212;&#8201;/g, " -- "],
  [/&#8212;&#8203;/g, "--"],
  [/&#8594;/g, "-&gt;"],
  [/&#8658;/g, "=&gt;"],
  [/&#8592;/g, "&lt;-"],
  [/&#8656;/g, "&lt;="],
  [/&#8217;/g, "'"],
];

/** Code as it is in the source: `year <= 2025`, not `year ⇐ 2025`. */
function codeAsWritten(text) {
  return text.replace(/<\uE000c>[\s\S]*?<\/\uE000c>/g, (code) => REPLACED.reduce((t, [from, to]) => t.replace(from, to), code));
}

function decodeEntities(text, { keepMarkup = false } = {}) {
  return String(text)
    .replace(/&#8203;/g, "")
    // The thin spaces around an em dash (` -- `): plain spaces read and translate better
    .replace(/&#8201;/g, " ")
    .replace(/&#(\d+);/g, (m, code) => {
      const ch = String.fromCodePoint(Number(code));
      return keepMarkup && /[<>&{}]/.test(ch) ? m : ch;
    })
    .replace(/&#x([0-9a-f]+);/gi, (m, code) => {
      const ch = String.fromCodePoint(parseInt(code, 16));
      return keepMarkup && /[<>&{}]/.test(ch) ? m : ch;
    })
    .replace(/&(lt|gt|amp|quot|apos);/g, (m, name) => {
      if (keepMarkup && name !== "quot" && name !== "apos") return m;
      return { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" }[name];
    });
}

function stripTags(text) {
  return String(text).replace(/<[^>]+>/g, "");
}

/**
 * Inline markup as the converter writes it: a tag, `<\uE000b>bold</\uE000b>`.
 * Asciidoctor puts it in the text and goes on reading that text, for more
 * markup, for links and for section ids. It expects HTML there: it finds a
 * link after a `>` but not after `**`, takes tags out of an id but not a
 * Markdown link's address, and reads a Markdown backtick or `*` as its own
 * markup. So the Markdown is written last, by inlineMarkdown() (P1-19).
 * Kinds: c code, b strong, i emphasis, a link with its number in converter.links.
 */
const INLINE = "\uE000";

const tag = (kind, text, data = "") => `<${INLINE}${kind}${data}>${text}</${INLINE}${kind}>`;

/**
 * `` `ToolCallPart`s become `tool_calls` `` is one span to Asciidoctor, as no
 * letter or quote may follow the closing backtick. The author meant two: a
 * backtick right after a character and before a letter or quote closes a span.
 */
function monospaced(text) {
  const parts = text.split("`");
  const swallowed = parts.length > 1 && parts.length % 2 === 1 && /^\S/.test(text) && /\S$/.test(parts[0]) && /^[\w"']/.test(parts[1]);
  if (!swallowed) return tag("c", text);
  return parts.map((part, i) => (i % 2 ? part : tag("c", part))).join("");
}

/**
 * The tags of tag() as Markdown.
 * @param {string} text
 * @param {{href: string, bare: boolean}[]} links - converter.links
 * @param {string} source - The page's AsciiDoc, to tell `*` from `**` in code
 */
function inlineMarkdown(text, links, source) {
  // [text, tag, text, tag, …, text]
  const parts = codeAsWritten(text).split(/(<\/?\uE000[a-z]\d*>)/).map((part, i) => {
    if (i % 2 === 0) return { text: part };
    const [, slash, kind, data] = part.match(/^<(\/?)\uE000([a-z])(\d*)>$/);
    return { kind, close: slash === "/", data };
  });
  const open = {};
  let code = 0;
  let span = 0;
  parts.forEach((part, i) => {
    if (part.kind === "c" && !part.close && code++ === 0) span++;
    part.span = code ? span : 0;
    if (part.kind === "c" && part.close) code--;
    if (!part.kind) return;
    if (!part.close) (open[part.kind] ??= []).push(i);
    else {
      const from = open[part.kind]?.pop();
      if (from === undefined) return;
      part.pair = from;
      parts[from].pair = i;
    }
  });
  // A strong or emphasis that begins or ends inside code is no markup: its
  // characters belong to the code (`classpath*:` … `a.*`)
  const literal = (part) => part.pair === undefined || part.span > 0 || parts[part.pair].span > 0;

  const codeMarkdown = (from, to) => {
    const inner = parts.slice(from + 1, to);
    const read = (strong) =>
      decodeEntities(
        stripTags(
          inner
            .map((part, i) => {
              if (part.kind === undefined) {
                // A URL Asciidoctor made a link shows in full, not without its scheme
                const before = inner[i - 1];
                return before?.kind === "a" && !before.close && links[before.data].bare ? links[before.data].href : part.text;
              }
              return { c: "`", b: strong, i: "_" }[part.kind] ?? "";
            })
            .join(""),
        ),
      );
    const single = read("*");
    const double = read("**");
    const content = !source.includes(`\`${single}\``) && source.includes(`\`${double}\``) ? double : single;
    // Code that is a link: Markdown has the link around the code
    const [first, last] = [inner[1], inner[inner.length - 2]];
    if (first?.kind === "a" && !links[first.data].bare && inner[first.pair - from - 1] === last && !inner[0].text && !inner.at(-1).text) {
      return `[${codeSpan(content)}](${links[first.data].href})`;
    }
    return codeSpan(content);
  };

  let out = "";
  let inLink = false;
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (!part.kind) out += part.text;
    else if (part.kind === "c") {
      if (part.close || part.pair === undefined) continue;
      out += codeMarkdown(i, part.pair);
      i = part.pair;
    } else if (part.kind === "a") {
      // No link inside a link: a heading with one, linked by its title
      if (!part.close && !inLink) {
        out += "[";
        inLink = part;
      } else if (part.close && parts[part.pair] === inLink) {
        out += `](${links[inLink.data].href})`;
        inLink = false;
      }
    } else out += part.kind === "b" ? (literal(part) ? "*" : "**") : literal(part) ? "_" : "*";
  }
  return out;
}

function codeSpan(text) {
  const runs = text.match(/`+/g) ?? [];
  const ticks = "`".repeat(Math.max(0, ...runs.map((r) => r.length)) + 1);
  const pad = text.startsWith("`") || text.endsWith("`") ? " " : "";
  return `${ticks}${pad}${text}${pad}${ticks}`;
}

/** The code of a block, its attributes filled in when it asks for that (subs="attributes+"). */
function codeSource(node) {
  const code = node.getSource();
  return node.hasSubstitution("attributes") ? node.applySubstitutions(code, ["attributes"]) : code;
}

/** What a delimited block holds: blocks, or the text of a one-paragraph one (`NOTE: …`). */
function blockContent(node) {
  return node.getContentModel() === "simple" ? inlineText(node.getContent()) : node.getContent();
}

function fence(code, info) {
  const runs = code.match(/^\s*`{3,}/gm) ?? [];
  const ticks = "`".repeat(Math.max(3, ...runs.map((r) => r.trim().length + 1)));
  return `${ticks}${info ?? ""}\n${code}\n${ticks}`;
}

/** `<1>` at the end of a code line → a comment the reader can match with the list below. */
export function withCallouts(code, language) {
  const lang = (language || "").toLowerCase();
  return code.replace(/[ \t]*(?:(?:\/\/|#|--)[ \t]*)?(?:<!--(\d+)-->|<(\d+)>)[ \t]*$/gm, (m, xmlN, n) => {
    const num = xmlN ?? n;
    if (XML_COMMENT.has(lang)) return ` <!-- (${num}) -->`;
    if (HASH_COMMENT.has(lang)) return ` # (${num})`;
    return ` // (${num})`;
  });
}

/** A VitePress custom container; one more colon than any container inside it. */
function container(kind, title, body) {
  const inner = (body.match(/^:{3,}/gm) ?? []).map((m) => m.length);
  const colons = ":".repeat(Math.max(3, ...inner.map((n) => n + 1)));
  return `${colons} ${kind}${title ? ` ${title}` : ""}\n${body.replace(/\n+$/, "")}\n${colons}`;
}

function quote(body) {
  return body
    .split("\n")
    .map((line) => (line ? `> ${line}` : ">"))
    .join("\n");
}

function indent(text, pad) {
  return text
    .split("\n")
    .map((line) => (line ? pad + line : line))
    .join("\n");
}

function listItem(marker, item, prefix = "") {
  const parts = [prefix + inlineText(item.getText())];
  if (item.hasBlocks?.()) parts.push(item.getContent());
  const pad = " ".repeat(marker.length);
  const [first, ...rest] = parts.join("\n\n").split("\n");
  const body = [first, ...rest.map((line) => (line ? pad + line : line))].join("\n");
  return `${marker}${body}${item.hasBlocks?.() ? "\n" : ""}`;
}

function withTitle(node, body) {
  const title = node.getTitle?.();
  return title ? `**${inlineText(title)}**\n\n${body}` : body;
}

/** Blocks whose Markdown has no place for an anchor before them. */
const NO_ANCHOR = new Set(["list_item", "table_cell", "document", "embedded"]);

/** The block's id before its Markdown, unless the Markdown already has it. */
function withAnchor(node, out) {
  const id = node.getId?.();
  if (!id || out.includes(`id="${id}"`) || out.includes(`{#${id}}`)) return out;
  return `<a id="${id}"></a>\n\n${out}`;
}

/** A block id (`[[my-id]]`, `[#my-id]`) other links point at. */
function anchorBefore(node, body) {
  const id = node.getId?.();
  return id ? `<a id="${id}"></a>\n\n${body}` : body;
}

function cellText(cell) {
  if (cell.getStyle() === "asciidoc") return cell.getContent();
  const text = cell.getText();
  return Array.isArray(text) ? text.join("\n\n") : String(text ?? "");
}

function pipeTable(head, rows) {
  const line = (row) => `| ${row.map((cell) => inlineText(cellText(cell)).replace(/\|/g, "\\|").replace(/\n/g, " ")).join(" | ")} |`;
  return [line(head), `| ${head.map(() => "---").join(" | ")} |`, ...rows.map(line)].join("\n");
}

function htmlTable(head, body, foot) {
  const cell = (tag) => (c) => {
    const span = `${(c.getColumnSpan() || 1) > 1 ? ` colspan="${c.getColumnSpan()}"` : ""}${(c.getRowSpan() || 1) > 1 ? ` rowspan="${c.getRowSpan()}"` : ""}`;
    // A blank line on each side lets markdown-it read the cell as Markdown
    return `<${tag}${span}>\n\n${inlineText(cellText(c))}\n\n</${tag}>`;
  };
  const rows = (rs, tag) => rs.map((r) => `<tr>\n${r.map(cell(tag)).join("\n")}\n</tr>`).join("\n");
  return [
    "<table>",
    head.length ? `<thead>\n${rows(head, "th")}\n</thead>` : "",
    `<tbody>\n${rows(body, "td")}\n</tbody>`,
    foot.length ? `<tfoot>\n${rows(foot, "td")}\n</tfoot>` : "",
    "</table>",
  ]
    .filter(Boolean)
    .join("\n");
}

/** One blank line between blocks, none at the ends. */
function tidy(markdown) {
  return `${markdown.replace(/\n{3,}/g, "\n\n").trim()}\n`;
}

/* ---------- nav.adoc → sidebar ---------- */

/**
 * Antora's nav.adoc is a nested list of xrefs and labels:
 *
 *     * Get Started
 *     ** xref:get-started/quickstart.adoc[Quickstart]
 *
 * @param {string} nav - nav.adoc
 * @param {object} options
 * @param {string} options.docType - Prefix of the locale keys (`spring-ai`)
 * @param {(page: string) => boolean} [options.isLocal] - Whether a page is on this site; other pages link to officialUrl
 * @param {(page: string) => string} [options.officialUrl]
 * @param {Map<string, string>} [options.pageTitles] - Page path → title, for entries written without text
 * @returns {{nodes: object[], translateKeys: Map<string, string>}}
 */
export function parseAntoraNav(nav, { docType, isLocal = () => true, officialUrl = (p) => p, pageTitles = new Map() }) {
  const translateKeys = new Map();
  const root = { items: [] };
  const stack = [{ depth: 0, node: root }];
  const usedKeys = new Set();

  const keyFor = (base) => {
    let key = `${docType}.${base}`;
    for (let i = 2; usedKeys.has(key); i++) key = `${docType}.${base}-${i}`;
    usedKeys.add(key);
    return key;
  };

  for (const raw of nav.split(/\r?\n/)) {
    const match = raw.match(/^(\*+)\s+(.*\S)\s*$/);
    if (!match) continue;
    const depth = match[1].length;
    const entry = match[2];
    const node = {};

    const xref = entry.match(/^xref:([^[]+)\[(.*)]$/);
    const link = entry.match(/^(?:link:)?(https?:\/\/[^[]+)\[(.*)]$/);
    if (xref) {
      const [file, fragment] = xref[1].replace(/^(?:[\w.-]*:){1,2}/, "").split("#");
      const page = file.replace(/\.adoc$/, "");
      // `xref:api/chatclient.adoc[]`: Antora shows the page's title
      const label = xref[2] || pageTitles.get(page) || page;
      node.text = keyFor(page.replace(/\/index$/, "").replace(/\//g, ".") || "index");
      translateKeys.set(node.text, label);
      if (isLocal(page)) {
        node.link = sidebarLink(page) + (fragment ? `#${fragment}` : "");
      } else {
        node.href = officialUrl(page) + (fragment ? `#${fragment}` : "");
      }
    } else if (link) {
      node.text = keyFor(slug(link[2]));
      translateKeys.set(node.text, link[2]);
      node.href = link[1];
    } else {
      node.text = keyFor(`group.${slug(entry)}`);
      translateKeys.set(node.text, entry);
    }

    while (stack.length > 1 && stack[stack.length - 1].depth >= depth) stack.pop();
    const parent = stack[stack.length - 1].node;
    (parent.items ??= []).push(node);
    stack.push({ depth, node });
  }

  // A group shows collapsed below the top level, as on docs.spring.io
  const finish = (nodes, level) =>
    nodes.map((n) => {
      if (n.items?.length) {
        n.items = finish(n.items, level + 1);
        n.collapsed = level > 0;
      }
      return n;
    });
  return { nodes: finish(root.items, 0), translateKeys };
}

/** `chatclient/index` → `chatclient/`, `index` → `` (directory routes end in a slash). */
export function sidebarLink(page) {
  if (page === "index") return "";
  return page.replace(/(^|\/)index$/, "$1");
}

function slug(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
