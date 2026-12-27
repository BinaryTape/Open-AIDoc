# 문서 리더

::: warning
아래에 설명된 대부분의 `DocumentReader` 및 `DocumentWriter` 구현체는 `Resource` 또는 리소스 패턴을 사용하여 생성되며, 스토리지에 접근하기 위해 내부적으로 `DefaultResourceLoader` 또는 그 변형을 사용합니다.
보안상의 위험이 발생할 수 있으므로, 사용자가 직접 제공한 URL을 사용하여 이러한 인스턴스를 생성하지 않도록 주의해야 합니다.
:::

## 이 섹션의 내용 {#_in_this_section}

- [PDF](./pdf.md)
- [Tika (DOCX, PPTX 등)](./tika.md)
- [HTML (jsoup)](./html.md)
- [Markdown](./markdown.md)
- [JSON 및 일반 텍스트](./json-text.md)