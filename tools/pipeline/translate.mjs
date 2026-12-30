import fs from "fs";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import { fileURLToPath } from "url";
import pLimit from "p-limit";
import { toContentRelPath } from "../../shared/content-paths.ts";
import { DOC_FRAMEWORKS } from "../../shared/doc-frameworks.ts";
import { loadPageCheck } from "./utils/page-check.mjs";
import { applySourceAnchors, applySourceChapterIds } from "./utils/heading-anchors.mjs";
import { applySourceLinkAnchors } from "./utils/link-anchors.mjs";
import { restoreTitleComment } from "./utils/title-comment.mjs";
import { unwrapCodedTags } from "./utils/coded-tags.mjs";
import { fixKoreanParticle, fixTypos, restoreEscapedGt } from "./utils/script-fixes.mjs";
import { repairFromSource } from "./utils/source-repairs.mjs";
import { stripWrapperFence } from "./utils/wrapper-fence.mjs";
import { checkTranslation } from "./utils/translation-check.mjs";
import { rejectionFeedback } from "./utils/retry-feedback.mjs";
import { splitSource } from "./utils/split-source.mjs";
import { FatalApiError, TranslationRejected, withRetry } from "./utils/llm-retry.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load configuration from config file
const configPath = path.resolve(__dirname, "./translate-config.json");
const config = JSON.parse(fs.readFileSync(configPath, "utf8"));

export const TARGET_LANGUAGES = config.targetLanguages;

// Translations started at once; each language of each file is one translation.
const CONCURRENCY = 10;
// A request that hangs longer than this is abandoned and retried.
const REQUEST_TIMEOUT_MS = 10 * 60 * 1000;
// A page longer than this is translated in parts of at most this size, split
// at headings: a very long one (spring-ai's 190 KB upgrade notes) takes the
// model longer to answer than a request stays open, on every attempt.
export const PART_CHARS = 60_000;

// Google LLM API
let genAI = (() => {
  let instance;
  return () => {
    if (!instance) {
      instance = new GoogleGenAI({
        apiKey: process.env.GOOGLE_API_KEY,
        httpOptions: { timeout: REQUEST_TIMEOUT_MS },
      });
    }
    return instance;
  };
})();

// Load terminology database
// terminology.json is an array of objects, each keyed by "Term [en]": "Term [<locale>]"
// We parse it once and select the right object per target language at translation time.
const TERM_LANG_MAP = { 'zh-Hans': 'zh-CN', 'zh-Hant': 'zh-TW' };
let terminologyData = [];
try {
  terminologyData = JSON.parse(fs.readFileSync(config.terminologyPath, "utf8"));
} catch (error) {
  terminologyData = [];
}

/**
 * Select and minify terminology for a given target language.
 * Returns a minified JSON string, or empty string if no match.
 */
export function getTerminologyForLang(targetLang) {
  const locale = TERM_LANG_MAP[targetLang];
  if (!locale) return "";
  const header = `Term [${locale}]`;
  const matched = terminologyData.find(obj => obj["Term [en]"] === header);
  if (!matched) return "";
  // Strip the header key and minify
  const { "Term [en]": _, ...terms } = matched;
  return JSON.stringify(terms);
}

// Calculate target file path under docs/ (default locale has no language prefix)
function getTargetPath(filePath, targetLang) {
  const baseDir = "./docs";
  const docType = process.env.DOC_TYPE;
  const relativePath = path.relative(process.env.DOC_PATH, filePath);
  return path.join(baseDir, toContentRelPath(targetLang, docType, relativePath));
}

// Prepare translation prompt
function prepareTranslationPrompt(sourceText, targetLang, { isLocaleFile = false } = {}) {
  // Get relevant terminology (minified JSON for the target language)
  const relevantTerms = getTerminologyForLang(targetLang);

  // Choose appropriate prompt template based on target language
  const promptTemplate = isLocaleFile
    ? getLocalePromptTemplate(getLangDisplayName(targetLang))
    : getPromptTemplate(targetLang, getLangDisplayName(targetLang));

  // Insert variables into template
  return fillPromptTemplate(promptTemplate, targetLang, sourceText, relevantTerms);
}

/** The prompt of an attempt after a rejected one: the same, and what was wrong. */
export function withFeedback(prompt, feedback) {
  if (!feedback) return prompt;
  return `${prompt}

An earlier translation of this document was rejected by an automatic check:

${feedback}

Translate the document above again, in full, without these problems. Return only the translation.`;
}

// Fill prompt template with variables, using language-appropriate fallback text
export function fillPromptTemplate(template, targetLang, sourceText, terms) {
  const noTerms = (targetLang === "ja" || targetLang === "ko") ? "No relevant terms" : "无相关术语";

  // Use split/join so `$` in source Markdown (e.g. `` `$` ``) is not treated as
  // a String.prototype.replace substitution pattern (`$``, `$'`, `$&`, `$n`).
  return template
    .split("{RELEVANT_TERMS}").join(terms || noTerms)
    .split("{SOURCE_TEXT}").join(sourceText);
}

export function getLocalePromptTemplate(langDisplayName) {
  return `# Role & Task
  You are a professional AI translation assistant. Your job is to translate **Kotlin/GitHub-related** English JSON copy into ${langDisplayName}. You must produce high-quality, technically accurate text that reads naturally for a developer audience—**without changing any JSON structure or keys**. Translate **values only**.

## 1) General Requirements
  1. **Translate values only; do not modify keys.** Keep all keys, nesting, and order exactly the same.
  2. **Return valid JSON.** Preserve correct JSON syntax and escaping (quotes, backslashes, \`\\n\`, \`\\t\`, etc.).
3. **Clean output.** Return only the final JSON—no explanations, headers, or comments.
4. **Do not translate URLs/paths/version strings.** Keep items like \`https://...\`, file/image paths, \`Kotlin 2.2.0\`, \`2.2.20-Beta1\` unchanged.
5. **Product and proper names.** Keep terms like \`Kotlin\`, \`JetBrains\`, \`Gradle\`, \`Kotlin Multiplatform\` in English unless the Glossary says otherwise.
6. **Tone and fluency.** Ensure technical accuracy and natural, idiomatic ${langDisplayName} suitable for developer-facing UI/Docs.
7. **Do not re-translate already translated values.** If a value is already in ${langDisplayName} (e.g., matches the Glossary/known translations, or clearly contains only ${langDisplayName} text), **leave it unchanged**. If a value mixes English with placeholders/brands, translate only the human-readable English parts and preserve the rest.

## 2) Terminology & Placeholders
1. **Glossary has highest priority.** Use the translations from the Glossary exactly as given. Where an entry lists several translations separated by "；", pick the one whose note in brackets fits, and leave the note out.
2. **Consistency.** If a term isn’t in the Glossary, keep it consistent with the values already translated in this JSON.
3. **Do not alter placeholders or code-like fragments:**
   - API/class/method/config names, flags, CLI commands.
4. **Uncertain technical terms.** If no guidance exists and translation may confuse, **keep the English term**. In pure JSON UI strings, prefer keeping English rather than risking misleading translations.

## 3) Format & Safety
1. **Only change value strings.** Do not add/remove pairs, reorder keys, or introduce trailing commas.
2. **Escaping.** Correctly preserve and escape \`"\`, \`\\\`, \`\\n\`, \`\\t\`, and Unicode characters.
3. **ICU/Plural/Message syntax.** If values contain patterns like \`{count, plural, one {...} other {...}}\`, keep the syntax and variable names unchanged; translate only the human-readable text.
4. **Contractions and punctuation.** Render them naturally in ${langDisplayName} while keeping JSON validity.

## 4) Output Requirements
1. **Return the translated JSON only** (UTF-8). No code fences or extra text.
2. **Structure must match the source exactly** (keys, nesting, order).
3. **Quality checks.** Ensure technical correctness, clarity, and fluency; no typos or broken placeholders.

---
## 5) Resources
### Glossary
{RELEVANT_TERMS}

---
## 6) Source JSON
Translate **all values** in the following JSON from English into ${langDisplayName}, and return valid JSON per the rules above:

{SOURCE_TEXT}
`;
}

// Get appropriate prompt template based on target language
export function getPromptTemplate(targetLang, langDisplayName) {
  // Japanese and Korean use English prompts
  if (targetLang === "ja" || targetLang === "ko") {
    return `# Role and Task
  
    You are a professional AI translation assistant specializing in translating **Kotlin-related** English technical documentation into ${langDisplayName} with precision. Your goal is to produce high-quality, technically accurate translations that conform to the reading habits of the target language, primarily for a **developer audience**. Please strictly follow these guidelines and requirements:
    
    ## I. Translation Style and Quality Requirements
    
    1.  **Faithful to the Original and Fluent Expression:**
        * Translations should be natural and fluent while ensuring technical accuracy, conforming to the language habits of ${langDisplayName} and the expression style of the internet technology community.
        * Properly handle the original sentence structure and word order, avoiding literal translations that may create reading obstacles.
        * Maintain the tone of the original text (e.g., formal, informal, educational).
    
    2.  **Terminology Handling:**
        * **Prioritize the Terminology List:** Strictly translate according to the terminology list provided below. The terminology list has the highest priority.
        * **New/Ambiguous Terminology Handling:**
            * For proper nouns or technical terms not included in the terminology list, if you choose to translate them, it is recommended to include the original English in parentheses after the translation at first occurrence, e.g., "Translation (English Term)".
            * If you are uncertain about a term's translation, or believe keeping the English is clearer, please **keep the original English text**.
        * **Placeholders/Variable Names:** Placeholders (such as \`YOUR_API_KEY\`) or special variable names in the document that are not in code blocks should usually be kept in English, or translated with comments based on context.
    
    ## II. Technical Format Requirements
    
    1.  **Markdown Format:**
        * Completely preserve all Markdown syntax and formatting in the original text, including but not limited to: headers, lists, bold, italics, strikethrough, blockquotes, horizontal rules, admonitions (:::), etc.
    
    2.  **Code Handling:**
        * Content in code blocks (wrapped in \` \`\`\` \`) and inline code (wrapped in \` \` \`) (including the code itself, variable names, function names, class names, parameter names, etc.) **must not be translated**, must be kept in the original English, determine whether to translate comments based on context.
    
    3.  **Links and Images:**
        * All links (URLs) and image reference paths in the original text must remain unchanged.
    
    4.  **HTML Tags:**
        * If HTML tags are embedded in the original Markdown, these tags and their attributes should also remain unchanged.
        
    ## III. YAML Frontmatter and Special Comments Handling Requirements
    
    1.  **Format Preservation:**
        * The format of the YAML Frontmatter section at the beginning of the document, surrounded by two '---', must be strictly preserved.
        * Keep all field names, colons, quotes, and other format symbols unchanged.
        
    2.  **Field Translation:**
        * Only translate the content values of fields like 'title', 'description', etc.
        * If field values contain quotes, ensure that the quote format is correctly preserved after translation.
        * Do not translate field names, configuration parameter names, or special identifiers.
        
    3.  **Special Comments Handling:**
        * Translate the title content in special comments like \`[//]: # (title: Content to translate)\`.
        * Keep the comment format unchanged, only translate the actual content after the colon.
        * Example: \`[//]: # (title: Kotlin/Native as an Apple framework – tutorial)\` should be translated to appropriate target language while maintaining the format.
    
    ## IV. Output Requirements
    
    1.  **Clean Output:** Output only the translated Markdown content. Do not include any additional explanations, statements, apologies, or self-comments (e.g., "This is a good translation..." or "Please note...").
    2.  **Consistent Structure:** Maintain the same document structure and paragraphing as the original text.
    
    ---
    
    ## V. Resources
    
    ### Terminology List (Glossary)
    * The following terms must use the specified translations:
    {RELEVANT_TERMS}

    ---
    
    ## VI. Content to Translate
    * Please translate the following Markdown content from English to ${langDisplayName}:
    
    \`\`\`markdown
    {SOURCE_TEXT}
    \`\`\``;
  }

  if (targetLang === "zh-Hant") {
    return `# 角色與任務

    你是一位專業的 AI 翻譯助手，負責專門將 **Github 中 Kotlin 相關的** 英文技術文件精準翻譯為台灣的 ${langDisplayName}。你的目標是產出高品質、技術準確、且符合目標語言閱讀習慣的譯文，主要面向 **開發者受眾**。請嚴格遵循以下指導原則和要求：

    ## 一、翻譯風格與品質要求

    1. **忠實原文與流暢表達**

    * 在確保技術準確性的前提下，譯文應自然流暢，符合 ${langDisplayName} 的語言習慣和網路技術社群的表達方式。
    * 妥善處理原文的語序和句子結構，避免生硬直譯或造成閱讀障礙。
    * 保持原文的語氣（例如：正式、非正式、教學性）。

    2. **術語與優先級規則（重要）**

    * **優先級次序：** 術語表（Glossary） > 文內慣例 > 一般語言習慣。
    * **衝突裁決：** 當「專有名詞不譯」與「常規含義可譯」衝突時，以術語表 **適用上下文** 說明裁決。
    * **不翻譯術語的形態：** 列入「**不翻譯術語**」的詞一律保持 **英文原形與大小寫**，即使原文為複數或時態變化也要還原為詞典形（如 *futures* → **future**）。
    * **翻譯術語：** 按術語表「翻譯術語」指定譯法執行。若存在「不要譯作 …」的禁用譯法，嚴禁使用。
    * **括號稱謂統一：** 使用「圓括號 / 方括號 / 花括號」，不得使用「小/中/大括號」。

    3. **新／模糊術語處理**

    * 對於術語表中未包含的專有名詞或技術術語：

    * 若你選擇翻譯，**首次出現**可在中文後以括號附註英文原文（可選），如：\`譯文 (English Term)\`。
         * 若不確定或保留英文更清晰，**直接保留英文原文**；必要時在譯文處標註 **\[待確認]**。
    
    4. **風格統一（補充）**
    
       * 程式碼、API 名稱、類別名、方法名、關鍵字、套件名稱等 **一律保持英文與大小寫**，不加空格。
       * 標點遵循中文習慣；數值與單位之間保留半形空格（如 \`10 MB\`）。
    
    ## 二、技術格式要求
    
    1.  **Markdown 格式：**
        * 完整保留原文中的所有 Markdown 語法和格式，包括但不限於：標題 (headers)、清單 (lists)、粗體 (bold)、斜體 (italics)、刪除線 (strikethrough)、引文區塊 (blockquotes)、分隔線 (horizontal rules)、Admonition (:::) 等。
    
    2.  **程式碼處理：**
        * 程式碼區塊 (以 \` \`\`\` \` 包裹) 和行內程式碼 (以 \` \`\` \` 包裹) 中的內容（包括程式碼本身、變數名、函式名、類別名、參數名等）**均不得翻譯**，必須保持英文原文，依上下文判斷是否需要翻譯註解。
    
    3.  **連結與圖片：**
        * 原文中的所有連結 (URLs) 和圖片引用路徑 (image paths) 必須保持不變。
    
    4.  **HTML 標籤：**
        * 如果原文 Markdown 中內嵌了 HTML 標籤，這些標籤及其屬性也應保持不變。
        
    ## 三、YAML Frontmatter 與特殊註解處理要求
    
    1.  **格式保持：**
        * 文件開頭由兩個 '---' 包圍的 YAML Frontmatter 部分的格式必須嚴格保持不變。
        * 保持所有欄位名稱、冒號、引號等格式符號不變。
        
    2.  **欄位翻譯：**
        * 僅翻譯 'title'、'description' 等欄位的內容值。
        * 如欄位值包含引號，請確保在翻譯後正確保留引號格式。
        * 不要翻譯欄位名、設定參數名或特殊識別符。
        
    3.  **特殊註解處理：**
        * 翻譯形如 \`[//]: # (title: 標題內容)\` 的特殊註解中的標題內容。
        * 保持註解格式不變，只翻譯冒號後的實際內容。
        * 例如: \`[//]: # (title: Kotlin/Native as an Apple framework – tutorial)\` 應翻譯為 \`[//]: # (title: Kotlin/Native 作為 Apple 框架 – 教學)\`。

    ## 四、輸出要求
    
    1.  **純淨輸出：** 僅輸出翻譯後的 Markdown 內容。不要包含任何額外的解釋、說明、道歉、或自我評論（例如，「這是一個不錯的翻譯…」或「請注意…」）。
    2.  **結構一致：** 保持與原文相同的文件結構和分段。
    
    ---
    
    ## 五、資源
    
    ### 術語表 (Glossary)
    * 以下術語必須使用指定翻譯：
    * 譯名以「；」分隔多個譯法時，依括號中說明的情境選用其中一個；括號中的說明不要寫入譯文。
    {RELEVANT_TERMS}

    ---
    
    ## 六、待翻譯內容
    * 請將以下 Markdown 內容從英文翻譯為 ${langDisplayName}:
    
    \`\`\`markdown
    {SOURCE_TEXT}
    \`\`\``;

    }

  // Other languages use Chinese prompts
  return `# 角色与任务

    你是一位专业的 AI 翻译助手，专门负责将 **Github中Kotlin相关的** 英文技术文档精准翻译为 ${langDisplayName}。你的目标是产出高质量、技术准确、且符合目标语言阅读习惯的译文，主要面向**开发者受众**。请严格遵循以下指导原则和要求：
    
    ## 一、翻译风格与质量要求
    
    1. **忠实原文与流畅表达**

       * 在确保技术准确性的前提下，译文应自然流畅，符合 ${langDisplayName} 的语言习惯和互联网技术社群的表达方式。
       * 妥善处理原文的语序和句子结构，避免生硬直译或产生阅读障碍。
       * 保持原文的语气（例如：正式、非正式、教学性）。

    2. **术语与优先级规则（重要）**
    
       * **优先级次序：** 术语表（Glossary） > 文内惯例 > 一般语言习惯。
       * **冲突裁决：** 当“专有名词不译”与“常规含义可译”冲突时，以术语表**适用上下文**说明裁决。
       * **不翻译术语的形态：** 列入“**不翻译术语**”的词一律保持**英文原形与大小写**，即使原文为复数或时态变化也要还原为词典形（如 *futures* → **future**）。
       * **翻译术语：** 按术语表“翻译术语”指定译法执行。若存在“不要译作 …”的禁用译法，严禁使用。
       * **括号称谓统一：** 使用“圆括号 / 方括号 / 花括号”，不得使用“小/中/大括号”。
    
    3. **新/模糊术语处理**
    
       * 对于术语表中未包含的专有名词或技术术语：
    
         * 若你选择翻译，**首次出现**可在中文后以括号附注英文原文（可选），如：\`译文 (English Term)\`。
         * 若不确定或保留英文更清晰，**直接保留英文原文**；必要时在译文处标注 **\[待确认]**。
    
    4. **风格统一（补充）**
    
       * 代码、API 名、类名、方法名、关键字、包名等**一律保持英文与大小写**，不加空格。
       * 标点遵循中文习惯；数值与单位之间保留半角空格（如 \`10 MB\`）。
    
    ## 二、技术格式要求
    
    1.  **Markdown 格式:**
        * 完整保留原文中的所有 Markdown 语法和格式，包括但不限于：标题 (headers)、列表 (lists)、粗体 (bold)、斜体 (italics)、删除线 (strikethrough)、引用块 (blockquotes)、分隔线 (horizontal rules)、Admonition (:::) 等。
    
    2.  **代码处理:**
        * 代码块 (以 \` \`\`\` \` 包裹) 和内联代码 (以 \` \`\` \` 包裹) 中的内容（包括代码本身、变量名、函数名、类名、参数名等）**均不得翻译**，必须保持英文原文，根据上下文判断是否需要翻译注释。
    
    3.  **链接与图片:**
        * 原文中的所有链接 (URLs) 和图片引用路径 (image paths) 必须保持不变。
    
    4.  **HTML 标签:**
        * 如果原文 Markdown 中内嵌了 HTML 标签，这些标签及其属性也应保持不变。
        
    ## 三、YAML Frontmatter 及特殊注释处理要求
    
    1.  **格式保持:**
        * 文档开头由两个 '---' 包围的 YAML Frontmatter 部分的格式必须严格保持不变。
        * 保持所有字段名称、冒号、引号等格式符号不变。
        
    2.  **字段翻译:**
        * 仅翻译 'title'、'description' 等字段的内容值。
        * 如字段值包含引号，请确保在翻译后正确保留引号格式。
        * 不要翻译字段名、配置参数名或特殊标识符。
        
    3.  **特殊注释处理:**
        * 翻译形如 \`[//]: # (title: 标题内容)\` 的特殊注释中的标题内容。
        * 保持注释格式不变，只翻译冒号后的实际内容。
        * 例如: \`[//]: # (title: Kotlin/Native as an Apple framework – tutorial)\` 应翻译为 \`[//]: # (title: Kotlin/Native 作为 Apple 框架 – 教程)\`。

    ## 四、输出要求
    
    1.  **纯净输出:** 仅输出翻译后的 Markdown 内容。不要包含任何额外的解释、说明、道歉、或自我评论（例如，"这是一个不错的翻译…" 或 "请注意…"）。
    2.  **结构一致:** 保持与原文相同的文档结构和分段。
    
    ---
    
    ## 五、资源
    
    ### 术语表 (Glossary)
    * 以下术语必须使用指定翻译：
    * 译名以“；”分隔多个译法时，按括号中说明的场景选用其中一个；括号中的说明不要写进译文。
    {RELEVANT_TERMS}

    ---
    
    ## 六、待翻译内容
    * 请将以下 Markdown 内容从英文翻译为 ${langDisplayName}:
    
    \`\`\`markdown
    {SOURCE_TEXT}
    \`\`\``;
}

// Call Gemini API
async function callGemini(prompt, targetLang) {
  const modelConfig = config.modelConfigs[targetLang];
  if (modelConfig.provider !== "google") {
    throw new Error(`Unsupported provider: ${modelConfig.provider}`);
  }

  const response = await genAI().models.generateContent({
    model: modelConfig.model,
    contents: prompt,
    config: {
      temperature: 1,
    },
  });

  // Anything but a natural stop means the text is cut short or missing. A
  // document too long for the output limit will not fit on another try either.
  const finishReason = response.candidates?.[0]?.finishReason;
  if (finishReason === "MAX_TOKENS") {
    throw new Error("output cut off at the model's token limit");
  }
  if (finishReason && finishReason !== "STOP") {
    throw new TranslationRejected(`generation stopped early (${finishReason})`);
  }
  if (!response.text?.trim()) {
    throw new TranslationRejected("empty response");
  }
  return response.text;
}

// Path of a target file relative to docs/, as the site knows the page
const pagePath = (targetPath) => path.relative("docs", targetPath).replaceAll("\\", "/");

function summarizeProblems(problems) {
  const shown = problems.slice(0, 3).map((problem) => problem.replace(/\s+/g, " ").slice(0, 160));
  return shown.join("; ") + (problems.length > 3 ? ` (+${problems.length - 3} more)` : "");
}

/**
 * Keep a translation that was not written, for a look at what went wrong:
 * the pipeline only logs the reason, and the next attempt replaces the text.
 * Saved only when TRANSLATION_REJECTS_DIR is set (the docs update workflow
 * uploads it).
 */
function saveRejected(filePath, targetLang, text, reason) {
  const dir = process.env.TRANSLATION_REJECTS_DIR;
  if (!dir) return;
  const base = path.join(dir, targetLang, filePath.replace(/^(\.\.?[\\/])+/, ""));
  let n = 1;
  while (fs.existsSync(`${base}.${n}.md`)) n++;
  fs.mkdirSync(path.dirname(base), { recursive: true });
  fs.writeFileSync(`${base}.${n}.md`, text);
  fs.appendFileSync(path.join(dir, "reasons.tsv"), `${targetLang}\t${filePath}\t${n}\t${reason}\n`);
}

/**
 * Translate a source into one language, part by part when it is very long.
 * Parts already translated are kept in `done` (index → text), so a retry
 * after one part was rejected asks only for the parts still missing.
 */
async function translateSource(filePath, targetLang, source, done, rejection) {
  const parts = splitSource(source, PART_CHARS);
  for (const [i, part] of parts.entries()) {
    if (done.has(i)) continue;
    const label = parts.length > 1 ? ` (part ${i + 1}/${parts.length})` : "";
    // What was wrong with one part says nothing about the others
    const feedback = rejection?.part === undefined || rejection.part === i ? rejection?.feedback : undefined;
    const prompt = withFeedback(prepareTranslationPrompt(part, targetLang), feedback);
    const answer = cleanupTranslation(await callGemini(prompt, targetLang), part);
    // Mistakes the source settles are put right rather than asked about
    // again: a model can repeat them on every attempt.
    const { content: translated, codeLines, codeSpans } = repairFromSource(answer, part);
    if (codeLines + codeSpans > 0) {
      console.log(`  🔧 ${filePath} → ${targetLang}${label}: ${codeLines} code line(s) put back, ${codeSpans} code span(s) closed`);
    }
    // A part is checked on its own: one cut short fails here, where the
    // whole page could still pass with only one part's code blocks missing.
    const problems = parts.length > 1 ? checkTranslation(translated, part, targetLang) : [];
    if (problems.length > 0) {
      const reason = `incomplete translation${label}: ${problems.join("; ")}`;
      saveRejected(filePath, targetLang, translated, reason);
      throw new TranslationRejected(reason, { feedback: rejectionFeedback(translated, part, problems), part: i });
    }
    done.set(i, translated);
  }
  return parts.map((_, i) => done.get(i)).join("\n\n");
}

// Translate one file into one language and write the result
async function translateUnit(filePath, targetLang, source, pageCheck = null, framework = undefined, done = new Map(), rejection = undefined) {
  let translated = await translateSource(filePath, targetLang, source, done, rejection);

  // A Writerside title comment rewritten as YAML frontmatter leaves the
  // page with no H1 at all.
  translated = restoreTitleComment(translated, source).content;
  // ...and a <path> wrapped in backticks shows the tag instead of the path.
  translated = unwrapCodedTags(translated, source).content;
  // ...a list item starting "&gt;=" written ">=" becomes a nested callout...
  translated = restoreEscapedGt(translated, source).content;
  // ...and Japanese now and then gets the Korean particle 의 for の.
  if (targetLang === "ja") translated = fixKoreanParticle(translated).content;
  translated = fixTypos(translated, targetLang).content;

  // A summary, a truncated page or an invented stub is not written; the
  // current translation, if any, stays until a complete one arrives.
  const problems = checkTranslation(translated, source, targetLang);
  if (problems.length > 0) {
    const reason = `incomplete translation: ${problems.join("; ")}`;
    saveRejected(filePath, targetLang, translated, reason);
    // Every part is asked for again: the fault may lie in any of them.
    done.clear();
    throw new TranslationRejected(reason, { feedback: rejectionFeedback(translated, source, problems) });
  }

  const targetPath = getTargetPath(filePath, targetLang);

  // Translating a heading changes the anchor generated from it, which
  // would break every upstream `page.md#anchor` link pointing at it. The
  // anchor is the one the documentation's own tool gives (P3-43).
  const anchored = applySourceAnchors(translated, source, { framework });
  if (anchored.unpaired > 0) {
    console.warn(
      `⚠️ ${anchored.unpaired} heading(s) of ${targetPath} keep no upstream anchor: ${anchored.drift}`
    );
  }
  // ...and a link whose anchor was translated with its text points at no heading.
  const linked = applySourceLinkAnchors(applySourceChapterIds(anchored.content, source).content, source);

  // One page the site cannot compile stops the whole site from building.
  const buildProblems = pageCheck ? await pageCheck(pagePath(targetPath), linked.content) : [];
  if (buildProblems.length > 0) {
    const reason = `does not build: ${summarizeProblems(buildProblems)}`;
    saveRejected(filePath, targetLang, linked.content, reason);
    done.clear();
    throw new TranslationRejected(reason, { feedback: `- ${reason}` });
  }

  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, linked.content);
  console.log(`Translated to ${targetLang}: ${targetPath}`);
  return targetPath;
}

// Clean up extra content in translation results
export function cleanupTranslation(text, source) {
  if (!text) return "";

  // Remove a code fence wrapping the whole document (```markdown, ```xml, …).
  text = stripWrapperFence(text, source);

  // A model occasionally returns the whole document on one line with a literal
  // `\n` wherever a line break belongs. Unescaping is only safe when there is
  // no real line break to prove the document already arrived intact: Markdown
  // carries `\n` inside code samples and escape-sequence tables, and rewriting
  // those splits string literals and table rows apart.
  if (!text.includes("\n")) {
    text = text.replace(/\\n/g, "\n");
  }

  // Remove extra blank lines
  text = text.replace(/\n{3,}/g, "\n\n");

  // Remove possible extra spaces
  text = text.trim();

  // Fix YAML frontmatter values with special characters that need quoting
  text = fixFrontmatterQuoting(text);

  // Prevent translated Markdown from being parsed as broken Vue templates.
  text = fixVueMarkdownParsing(text);

  return text;
}

function fixVueMarkdownParsing(text) {
  return transformOutsideFencedBlocks(text, (line) =>
    escapeInlineHtmlCode(escapeGenericTableCells(line))
  );
}

function transformOutsideFencedBlocks(text, transformLine) {
  let inFence = false;
  return text
    .split("\n")
    .map((line) => {
      if (/^\s*```/.test(line)) {
        inFence = !inFence;
        return line;
      }
      return inFence ? line : transformLine(line);
    })
    .join("\n");
}

function escapeInlineHtmlCode(line) {
  return line.replace(/<code>([\s\S]*?)<\/code>/g, (match, code) => {
    if (!/[<>*]/.test(code)) return match;

    const escaped = code
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\*/g, "&#42;");

    return `<code>${escaped}</code>`;
  });
}

function escapeGenericTableCells(line) {
  if (!line.trim().startsWith("|") || !line.includes("|")) return line;

  const cells = line.split("|");
  if (cells.length < 3) return line;

  for (let i = 1; i < cells.length - 1; i++) {
    cells[i] = escapeGenericTableCell(cells[i]);
  }

  return cells.join("|");
}

function escapeGenericTableCell(cell) {
  const value = cell.trim();
  if (!value || value.includes("`") || value.includes("&lt;")) return cell;

  if (!/^[A-Za-z_][\w.]*\??<[^`|]+>\??$/.test(value)) return cell;

  return cell.replace(value, `\`${value}\``);
}

// Fix YAML frontmatter values containing special characters by wrapping them in double quotes
function fixFrontmatterQuoting(text) {
  const fmMatch = text.match(/^(---\n)([\s\S]*?\n)(---(?:\n|$))([\s\S]*)$/);
  if (!fmMatch) return text;

  const fixedBody = fmMatch[2].split("\n").map((line) => {
    // Match "key: value" pattern (skip lines that are not key-value pairs)
    const kvMatch = line.match(/^(\s*[\w][\w.-]*):\s+(.+)$/);
    if (!kvMatch) return line;

    const [, key, value] = kvMatch;

    // Already quoted, skip
    if (/^".*"$/.test(value) || /^'.*'$/.test(value)) return line;

    // YAML special characters at start that require quoting: @ # % * & ! | > ' ` { [ ?
    // Also values starting with "- " or containing ": "
    if (
      /^[@#%*&!|>'`{\[?]/.test(value) ||
      /^-\s/.test(value) ||
      /:\s/.test(value)
    ) {
      const escaped = value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
      return `${key}: "${escaped}"`;
    }

    return line;
  }).join("\n");

  return fmMatch[1] + fixedBody + fmMatch[3] + fmMatch[4];
}

// Get language display name
export function getLangDisplayName(langCode) {
  return config.languageNames[langCode] || langCode;
}

/**
 * Translate the files of one repository.
 * @param {object} repoConfig
 * @param {{file: string, langs: string[]}[]} work - Source files (relative to
 *   the clone) and the languages each one needs
 * @param {{pageCheck?: Function | null}} [options] - `pageCheck` checks that a
 *   page builds (utils/page-check.mjs); by default the site's own, when run
 *   in the site repository
 * @returns {Promise<{translatedPaths: string[], pending: import("./utils/pending.mjs").Pending}>}
 *   `pending` holds what was not translated, to be carried over to the next run.
 */
export async function translateFiles(repoConfig, work, { pageCheck = undefined } = {}) {
  const total = work.reduce((sum, unit) => sum + unit.langs.length, 0);
  console.log(`Translating ${work.length} files (${total} translations) for ${repoConfig.id} (${repoConfig.docType})...`);

  // Set environment variables
  process.env.DOC_TYPE = repoConfig.docType;
  process.env.REPO_PATH = repoConfig.cloneDir;
  process.env.DOC_PATH = repoConfig.sourceDocRoot;

  if (pageCheck === undefined) pageCheck = await sitePageCheck();
  // Links may point at pages this run is about to add
  pageCheck?.addPages?.(work.flatMap(({ file, langs }) => langs.map((lang) => pagePath(getTargetPath(file, lang)))));

  const translatedPaths = [];
  const pending = {};
  const defer = (file, lang, reason) => {
    console.error(`❌ ${file} → ${lang}: ${reason}`);
    (pending[file] ??= { langs: [], reason }).langs.push(lang);
  };

  const limit = pLimit(CONCURRENCY);
  const jobs = [];
  for (const { file, langs } of work) {
    const absolutePath = path.resolve(process.env.REPO_PATH, file);
    const source = fs.existsSync(absolutePath) ? fs.readFileSync(absolutePath, "utf8") : null;
    if (!source?.trim()) {
      // Removed upstream since it was queued, or never produced by the
      // strategy (e.g. a skipped topic): there is nothing to translate.
      console.warn(`Skipping ${file}: ${source === null ? "source not found" : "empty source"}`);
      continue;
    }

    // Only translations are checked, not the source: the model often mends
    // what would not build upstream (a bare `<maker>`, a doubled attribute).
    for (const lang of langs) {
      jobs.push(limit(async () => {
        // Parts translated so far, kept across retries
        const done = new Map();
        try {
          translatedPaths.push(await withRetry((rejection) => translateUnit(file, lang, source, pageCheck, DOC_FRAMEWORKS[repoConfig.docType], done, rejection), {
            label: `${file} → ${lang}`,
          }));
        } catch (error) {
          if (error instanceof FatalApiError) {
            limit.clearQueue();
            throw error;
          }
          defer(file, lang, error.message);
        }
      }));
    }
  }

  await Promise.all(jobs);
  return { translatedPaths, pending };
}

let sitePageCheckLoaded = null;

/** The site's page check, loaded once; null outside the site repository. */
function sitePageCheck() {
  sitePageCheckLoaded ??= loadPageCheck().then((check) => {
    if (!check) console.warn("⚠️ No VitePress site in docs/: translations are not checked for building.");
    return check;
  });
  return sitePageCheckLoaded;
}

export async function translateLocaleFiles(files) {
  console.log(`Translating locale files...`);

  const translatedPaths = [];
  const limit = pLimit(CONCURRENCY);
  await Promise.all(files.map((file) =>
    limit(async () => {
      try {
        translatedPaths.push(await withRetry(() => translateLocaleFile(file), { label: file }));
      } catch (error) {
        if (error instanceof FatalApiError) throw error;
        // The file keeps its untranslated values; every run translates the
        // locale files again, so they are picked up next time.
        console.error(`❌ ${file}: ${error.message}`);
      }
    })
  ));
  return translatedPaths;
}

async function translateLocaleFile(filePath) {
  console.log(`Translating locale file: ${filePath}`);
  const absoluteFilePath = path.resolve("docs/.vitepress/locales", filePath);
  const content = fs.readFileSync(absoluteFilePath, "utf8");
  const targetLang = path.basename(filePath, ".json");

  const prompt = prepareTranslationPrompt(content, targetLang, { isLocaleFile: true });
  const translated = cleanupTranslation(await callGemini(prompt, targetLang), content);

  // An unparsable file or a lost key breaks the site configuration.
  let values;
  try {
    values = JSON.parse(translated);
  } catch (error) {
    throw new TranslationRejected(`invalid JSON: ${error.message}`);
  }
  const missing = Object.keys(JSON.parse(content)).filter((key) => !(key in values));
  if (missing.length > 0) {
    throw new TranslationRejected(`missing keys: ${missing.slice(0, 5).join(", ")}${missing.length > 5 ? ", …" : ""}`);
  }

  fs.writeFileSync(absoluteFilePath, JSON.stringify(values, null, 2) + "\n");
  console.log(`${filePath} Translated`);
  return absoluteFilePath;
}
