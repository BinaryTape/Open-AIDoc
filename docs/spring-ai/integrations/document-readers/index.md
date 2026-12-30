# 文档读取器

::: warning
下文介绍的大多数 `DocumentReader` 和 `DocumentWriter` 实现都是使用 `Resource` 或资源模式构建的，并在内部使用 `DefaultResourceLoader` 或其变体来访问存储。
应注意不要直接使用用户提供的 URL 构建此类实例，因为这会带来安全风险。
:::

## 本节内容 {#_in_this_section}

- [PDF](./pdf.md)
- [Tika (DOCX、PPTX 等)](./tika.md)
- [HTML (jsoup)](./html.md)
- [Markdown](./markdown.md)
- [JSON 与纯文本](./json-text.md)