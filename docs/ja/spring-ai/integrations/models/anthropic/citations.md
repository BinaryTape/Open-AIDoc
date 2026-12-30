# Anthropic Citations

Anthropicの[Citations API](https://docs.anthropic.com/en/docs/build-with-claude/citations)を使用すると、Claudeが応答を生成する際に、提供されたドキュメントの特定の部分を参照できるようになります。
プロンプトに引用ドキュメントが含まれている場合、Claudeは情報ソースを引用でき、引用メタデータ（文字範囲、ページ番号、またはコンテンツブロック）が応答メタデータとして返されます。

引用機能（Citations）は以下を向上させるのに役立ちます：

- ***精度の検証***: ユーザーはClaudeの応答を元のソース資料と照らし合わせて検証できます
- ***透明性***: ドキュメントのどの部分が応答の基になったかを正確に確認できます
- ***コンプライアンス***: 規制対象の業界における情報ソースの帰属表示（attribution）要件を満たします
- ***信頼性***: 情報の出所を示すことで信頼を高めます

::: info
**サポートされているモデル**

アクティブなすべてのClaudeモデルが引用をサポートしています。

**ドキュメントの種類**

3つのタイプの引用ドキュメントがサポートされています：

- ***プレーンテキスト（Plain Text）***: 文字レベルの引用を含むテキストコンテンツ
- ***PDF***: ページレベルの引用を含むPDFドキュメント
- ***カスタムコンテンツ（Custom Content）***: ブロックレベルの引用を含むユーザー定義のコンテンツブロック
:::

## 引用ドキュメントの作成 {#_creating_citation_documents}

引用可能なドキュメントを作成するには、`AnthropicCitationDocument` ビルダーを使用します：

### プレーンテキストドキュメント {#_plain_text_documents}

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was completed in 1889 in Paris, France. " +
               "It stands 330 meters tall and was designed by Gustave Eiffel.")
    .title("Eiffel Tower Facts")
    .citationsEnabled(true)
    .build();
```

### PDFドキュメント {#_pdf_documents}

```java
// ファイルパスから
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdfFile("path/to/document.pdf")
    .title("Technical Specification")
    .citationsEnabled(true)
    .build();

// バイト配列から
byte[] pdfBytes = loadPdfBytes();
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdf(pdfBytes)
    .title("Product Manual")
    .citationsEnabled(true)
    .build();
```

### カスタムコンテンツブロック {#_custom_content_blocks}

きめ細かな引用制御を行うには、カスタムコンテンツブロックを使用します：

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .customContent(
        "The Great Wall of China is approximately 21,196 kilometers long.",
        "It was built over many centuries, starting in the 7th century BC.",
        "The wall was constructed to protect Chinese states from invasions."
    )
    .title("Great Wall Facts")
    .citationsEnabled(true)
    .build();
```

## リクエストでの引用の使用 {#_using_citations_in_requests}

チャットオプションに引用ドキュメントを含めます：

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "When was the Eiffel Tower built and how tall is it?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
            .maxTokens(1024)
            .citationDocuments(document)
            .build()
    )
);
```

### 複数ドキュメント {#_multiple_documents}

Claudeが参照できるように複数のドキュメントを提供できます：

```java
AnthropicCitationDocument parisDoc = AnthropicCitationDocument.builder()
    .plainText("Paris is the capital city of France with a population of 2.1 million.")
    .title("Paris Information")
    .citationsEnabled(true)
    .build();

AnthropicCitationDocument eiffelDoc = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was designed by Gustave Eiffel for the 1889 World's Fair.")
    .title("Eiffel Tower History")
    .citationsEnabled(true)
    .build();

ChatResponse response = chatModel.call(
    new Prompt(
        "What is the capital of France and who designed the Eiffel Tower?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
            .citationDocuments(parisDoc, eiffelDoc)
            .build()
    )
);
```

## 引用ドキュメントのキャッシュ {#_caching_citation_documents}

引用ドキュメントは最初のユーザーメッセージの一部として送信され、通常はサイズが大きくリクエスト間で同一であるため、[プロンプトキャッシュ](./prompt-caching.md)に非常に適しています。
`NONE` または `TOOLS_ONLY` 以外のキャッシュ戦略がアクティブな場合、最後の引用ドキュメントブロックにキャッシュブレークポイントが配置されます。
このブレークポイントはリクエスト内のすべてのドキュメントを対象とし、後続のリクエストで同じドキュメントが送信された場合、Anthropicはそれらをキャッシュから読み込みます。

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .pdf(pdfBytes)
    .title("Annual Report")
    .citationsEnabled(true)
    .build();

AnthropicChatOptions options = AnthropicChatOptions.builder()
    .citationDocuments(document)
    .cacheOptions(AnthropicCacheOptions.builder()
        .strategy(AnthropicCacheStrategy.SYSTEM_ONLY)
        .build())
    .build();
```

ドキュメントのブレークポイントは `MessageType.SYSTEM` のTTLを使用し、リクエストあたりに許可されている4つのキャッシュブレークポイントのうち1つを消費します。
`TOOLS_ONLY` はドキュメントをキャッシュしません。ドキュメントブロック上にブレークポイントを配置すると、その前にあるシステムプロンプトもキャッシュされてしまうためです。

マルチターンの会話では、ドキュメントは最初のユーザーメッセージにのみ添付されるため、会話が進んでもキャッシュされたプレフィックスは安定した状態を維持します。

## 引用へのアクセス {#_accessing_citations}

引用は応答メタデータで返されます：

```java
ChatResponse response = chatModel.call(prompt);

// メタデータから引用を取得
@SuppressWarnings("unchecked")
List<Citation> citations = (List<Citation>) response.getMetadata().get("citations");

// オプション: メタデータから直接引用数を取得
Integer citationCount = (Integer) response.getMetadata().get("citationCount");
System.out.println("Total citations: " + citationCount);

// 各引用を処理
for (Citation citation : citations) {
    System.out.println("Document: " + citation.getDocumentTitle());
    System.out.println("Location: " + citation.getLocationDescription());
    System.out.println("Cited text: " + citation.getCitedText());
    System.out.println("Document index: " + citation.getDocumentIndex());
    System.out.println();
}
```

## 引用の種類 {#_citation_types}

引用には、ドキュメントタイプに応じて異なる位置情報が含まれます：

### 文字位置 (プレーンテキスト) {#_character_location_plain_text}

プレーンテキストドキュメントの場合、引用には文字インデックスが含まれます：

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.CHAR_LOCATION) {
    int start = citation.getStartCharIndex();
    int end = citation.getEndCharIndex();
    String text = citation.getCitedText();
    System.out.println("Characters " + start + "-" + end + ": " + text);
}
```

### ページ位置 (PDF) {#_page_location_pdf}

PDFドキュメントの場合、引用にはページ番号が含まれます：

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.PAGE_LOCATION) {
    int startPage = citation.getStartPageNumber();
    int endPage = citation.getEndPageNumber();
    System.out.println("Pages " + startPage + "-" + endPage);
}
```

### コンテンツブロック位置 (カスタムコンテンツ) {#_content_block_location_custom_content}

カスタムコンテンツの場合、引用は特定のコンテンツブロックを参照します：

```java
Citation citation = citations.get(0);
if (citation.getType() == Citation.LocationType.CONTENT_BLOCK_LOCATION) {
    int startBlock = citation.getStartBlockIndex();
    int endBlock = citation.getEndBlockIndex();
    System.out.println("Content blocks " + startBlock + "-" + endBlock);
}
```

## 完全な例 {#_complete_example}

以下は、引用の使用方法を示す完全な例です：

```java
// 引用ドキュメントを作成
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("Spring AI is an application framework for AI engineering. " +
               "It provides a Spring-friendly API for developing AI applications. " +
               "The framework includes abstractions for chat models, embedding models, " +
               "and vector databases.")
    .title("Spring AI Overview")
    .citationsEnabled(true)
    .build();

// ドキュメントを指定してモデルを呼び出す
ChatResponse response = chatModel.call(
    new Prompt(
        "What is Spring AI?",
        AnthropicChatOptions.builder()
            .model("claude-sonnet-4-6")
            .maxTokens(1024)
            .citationDocuments(document)
            .build()
    )
);

// 応答を表示
System.out.println("Response: " + response.getResult().getOutput().getText());
System.out.println("\nCitations:");

// 引用を処理
List<Citation> citations = (List<Citation>) response.getMetadata().get("citations");

if (citations != null && !citations.isEmpty()) {
    for (int i = 0; i < citations.size(); i++) {
        Citation citation = citations.get(i);
        System.out.println("\n[" + (i + 1) + "] " + citation.getDocumentTitle());
        System.out.println("    Location: " + citation.getLocationDescription());
        System.out.println("    Text: " + citation.getCitedText());
    }
} else {
    System.out.println("No citations were provided in the response.");
}
```

## ベストプラクティス {#_best_practices}

1. ***分かりやすいタイトルを使用する***: ユーザーが引用内の情報ソースを特定しやすいよう、引用ドキュメントには意味のあるタイトルを指定します。
2. ***引用がnullでないか確認する***: すべての応答に引用が含まれるわけではないため、アクセスする前に引用メタデータが存在することを必ず検証してください。
3. ***ドキュメントのサイズを考慮する***: ドキュメントのサイズが大きいほどコンテキストは増えますが、消費される入力トークンが増加し、応答時間に影響を与える可能性があります。
4. ***複数ドキュメントを活用する***: 複数のソースにまたがる質問に回答する場合は、複数回呼び出すのではなく、1回のリクエストで関連するすべてのドキュメントを提供します。
5. ***適切なドキュメントタイプを使用する***: 単純なコンテンツにはプレーンテキスト、既存のドキュメントにはPDF、引用の粒度をきめ細かく制御したい場合にはカスタムコンテンツブロックを選択します。

## 引用ドキュメントのオプション {#_citation_document_options}

### Contextフィールド {#_context_field}

オプションとして、引用自体はされないものの、Claudeの理解を助けるためのドキュメントに関するコンテキスト（背景情報）を提供できます：

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("...")
    .title("Legal Contract")
    .context("This is a merger agreement dated January 2024 between Company A and Company B")
    .build();
```

### 引用の制御 {#_controlling_citations}

デフォルトでは、すべてのドキュメントで引用が無効になっています（オプトイン動作）。
引用を有効にするには、明示的に `citationsEnabled(true)` を設定します：

```java
AnthropicCitationDocument document = AnthropicCitationDocument.builder()
    .plainText("The Eiffel Tower was completed in 1889...")
    .title("Historical Facts")
    .citationsEnabled(true)  // このドキュメントの引用を明示的に有効化
    .build();
```

背景コンテキストとして引用なしのドキュメントを提供することもできます：

```java
AnthropicCitationDocument backgroundDoc = AnthropicCitationDocument.builder()
    .plainText("Background information about the industry...")
    .title("Context Document")
    // citationsEnabledのデフォルトはfalse - Claudeはこれを使用しますが引用はしません
    .build();
```

::: info
Anthropicでは、リクエスト内のすべてのドキュメントで引用設定が一貫している必要があります。
同一リクエスト内で、引用が有効なドキュメントと無効なドキュメントを混在させることはできません。
:::