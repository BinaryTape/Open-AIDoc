# 文件讀取器

::: warning
以下說明的大多數 `DocumentReader` 與 `DocumentWriter` 實作都是使用 `Resource` 或資源模式建構而成，且在內部使用 `DefaultResourceLoader` 或其變體來存取存儲。
請注意，切勿直接使用使用者提供的 URL 來建構此類執行個體，因為這會帶來安全性隱患。
:::

## 本節內容 {#_in_this_section}

- [PDF](./pdf.md)
- [Tika（DOCX、PPTX 及更多）](./tika.md)
- [HTML (jsoup)](./html.md)
- [Markdown](./markdown.md)
- [JSON 與純文字](./json-text.md)