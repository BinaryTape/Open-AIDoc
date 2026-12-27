# ドキュメントリーダー

::: warning
以下で説明するほとんどの `DocumentReader` および `DocumentWriter` 実装は、`Resource` またはリソースパターンを使用して構築され、ストレージへのアクセスに内部で `DefaultResourceLoader` またはその派生を使用します。
セキュリティ上の影響があるため、ユーザーから直接提供された URL を使用してこのようなインスタンスを構築しないよう注意してください。
:::

## 本セクションの内容 {#_in_this_section}

- [PDF](./pdf.md)
- [Tika (DOCX、PPTX など)](./tika.md)
- [HTML (jsoup)](./html.md)
- [Markdown](./markdown.md)
- [JSON およびプレーンテキスト](./json-text.md)