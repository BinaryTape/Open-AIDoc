# Document Transformer

## TextSplitter {#_textsplitter}

`TextSplitter` は、AI モデルのコンテキストウィンドウに合わせてドキュメントを分割するのに役立つ抽象基底クラスです。

## TokenTextSplitter {#_tokentextsplitter}

`TokenTextSplitter` は、トークン数に基づいてテキストをチャンクに分割する `TextSplitter` の実装です。
設定可能なエンコーディングタイプ（例: `CL100K_BASE`、`P50K_BASE`、`O200K_BASE`）をサポートしており、デフォルトは `CL100K_BASE` です。

### 使用法 {#_usage}

#### 基本的な使用法 {#_basic_usage}

```java
@Component
class MyTokenTextSplitter {

    public List<Document> splitDocuments(List<Document> documents) {
        TokenTextSplitter splitter = TokenTextSplitter.builder().build();
        return splitter.apply(documents);
    }

    public List<Document> splitCustomized(List<Document> documents) {
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(1000)
            .withMinChunkSizeChars(400)
            .withMinChunkLengthToEmbed(10)
            .withMaxNumChunks(5000)
            .withKeepSeparator(true)
            .build();
        return splitter.apply(documents);
    }
}
```

#### カスタムエンコーディングタイプ {#_custom_encoding_type}

トークン化に使用されるエンコーディングタイプを設定できます。
これは、異なるトークナイザーを使用するモデルを扱う場合に便利です。

```java
TokenTextSplitter splitter = TokenTextSplitter.builder()
    .withEncodingType(EncodingType.O200K_BASE)
    .withChunkSize(1000)
    .build();
```

#### カスタム区切り文字 {#_custom_punctuation_marks}

テキストを意味のあるチャンクに分割するために使用する句読点・区切り文字をカスタマイズできます。
これは特に国際化（i18n）において役立ちます。

```java
@Component
class MyInternationalTextSplitter {

    public List<Document> splitChineseText(List<Document> documents) {
        // 中国語の句読点を使用
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(800)
            .withMinChunkSizeChars(350)
            .withPunctuationMarks(List.of('。', '？', '！', '；'))  // 中国語の句読点
            .build();

        return splitter.apply(documents);
    }

    public List<Document> splitWithCustomMarks(List<Document> documents) {
        // 英語とその他の句読点の組み合わせ
        TokenTextSplitter splitter = TokenTextSplitter.builder()
            .withChunkSize(800)
            .withPunctuationMarks(List.of('.', '?', '!', '\n', ';', ':', '。'))
            .build();

        return splitter.apply(documents);
    }
}
```

#### チャンクのオーバーラップ {#_chunk_overlap}

デフォルトでは、連続するチャンク間でテキストは共有されません。
そのため、チャンクの境界にかかる文は2つのチャンクにまたがって分割され、どちらのチャンクにも完全な形では保持されません。
チャンクのオーバーラップを設定すると、各チャンクがその前のチャンクの末尾のトークンから開始されるようになります。

```java
TokenTextSplitter splitter = TokenTextSplitter.builder()
    .withChunkSize(800)
    .withChunkOverlap(100)
    .build();
```

オーバーラップを設定すると、「set the timeout to 30 seconds」のような境界付近のテキストが少なくとも1つのチャンク内に完全な形で含まれるため、検索で見つけられるようになります。
オーバーラップはチャンクサイズにカウントされるため、チャンクが `chunkSize` より大きくなることはありません。
共有されたトークンは出現するチャンクごとに1回ずつ保存および埋め込み（embedding）されるため、ストレージと埋め込みのコストが増加します。
オーバーラップは0以上、かつ `chunkSize` 未満である必要があります。

### 設定 {#_configuration}

インスタンスを作成するには `TokenTextSplitter.builder()` を使用します。
すべてのコンストラクタは非推奨となっており、ビルダーの使用が推奨されています。

### パラメータ {#_parameters}

- `encodingType`: 使用するトークナイザーのエンコーディングタイプ（デフォルト: `CL100K_BASE`）。
  サポートされている値には、`CL100K_BASE`、`P50K_BASE`、`O200K_BASE` が含まれます。
- `chunkSize`: トークン単位での各テキストチャンクの目標サイズ（デフォルト: 800）。
- `chunkOverlap`: 各チャンクが前のチャンクの末尾から繰り返すトークン数（デフォルト: 0、オーバーラップなし）。
- `minChunkSizeChars`: 文字単位での各テキストチャンクの最小サイズ（デフォルト: 350）。
- `minChunkLengthToEmbed`: 含めるチャンクの最小長（デフォルト: 5）。
- `maxNumChunks`: テキストから生成するチャンクの最大数（デフォルト: 10000）。
- `keepSeparator`: チャンク内にセパレータ（改行など）を保持するかどうか（デフォルト: true）。
- `punctuationMarks`: 分割の文境界として使用する文字のリスト（デフォルト: `.`, `?`, `!`, `\n`）。

### 動作 {#_behavior}

`TokenTextSplitter` はテキストコンテンツを以下のように処理します。

1. 設定された `encodingType`（デフォルトは `CL100K_BASE`）を使用して、入力テキストをトークンにエンコードします。
2. `chunkSize` に基づいて、エンコードされたテキストをチャンクに分割します。
3. 各チャンクに対して:

   1. チャンクをテキストにデコードします。
   2. **合計トークン数がチャンクサイズを超えている場合にのみ**、`minChunkSizeChars` の後に適切な区切り位置（設定された `punctuationMarks` を使用）を見つけようと試みます。
   3. 区切り位置が見つかった場合、その位置でチャンクを切り詰めます。
   4. チャンクをトリムし、`keepSeparator` の設定に基づいて改行文字をオプションで削除します。
   5. 結果のチャンクが `minChunkLengthToEmbed` より長い場合、出力に追加されます。
   6. 次のチャンクは、現在のチャンクが終了した位置から開始するか、オーバーラップが設定されている場合は `chunkOverlap` トークン分前から開始します。

4. この処理は、すべてのトークンが処理されるか、`maxNumChunks` に達するまで続けられます。
5. 残りのテキストがある場合、`minChunkLengthToEmbed` より長ければ最後のチャンクとして追加されます。

::: warning
句読点に基づく分割は、トークン数がチャンクサイズを超えた場合にのみ適用されます。
チャンクサイズと完全に一致するか、それより小さいテキストは、句読点に基づく切り詰めを行わずに単一のチャンクとして返されます。
これにより、小さなテキストの不要な分割を防ぎます。
:::

### 例 {#_example}

```java
Document doc1 = new Document("This is a long piece of text that needs to be split into smaller chunks for processing.",
        Map.of("source", "example.txt"));
Document doc2 = new Document("Another document with content that will be split based on token count.",
        Map.of("source", "example2.txt"));

TokenTextSplitter splitter = TokenTextSplitter.builder().build();
List<Document> splitDocuments = splitter.apply(List.of(doc1, doc2));

for (Document doc : splitDocuments) {
    System.out.println("Chunk: " + doc.getText());
    System.out.println("Metadata: " + doc.getMetadata());
}
```

### 注意事項 {#_notes}

- `TokenTextSplitter` は `jtokkit` ライブラリと設定されたエンコーディング（デフォルトは `CL100K_BASE`）を使用してトークンをカウントします。ビルダーの `withEncodingType()` メソッドで別のエンコーディングを設定できます。
- スプリッターは、可能な限り文の境界で区切ることで、意味のあるチャンクを作成しようとします。
- 元のドキュメントのメタデータは保持され、そのドキュメントから生成されたすべてのチャンクにコピーされます。
- 元のドキュメントのコンテンツフォーマッター（設定されている場合）も、`copyContentFormatter` が `true`（デフォルト動作）に設定されている場合、生成されたチャンクにコピーされます。
- このスプリッターは、トークン制限がある大規模言語モデル向けにテキストを準備するのに特に役立ち、各チャンクがモデルの処理能力内に収まるようにします。
- **カスタム句読点**: デフォルトの句読点（`.`, `?`, `!`, `\n`）は英文テキストに適しています。他の言語や特殊なコンテンツの場合は、ビルダーの `withPunctuationMarks()` メソッドを使用して句読点をカスタマイズしてください。
- **パフォーマンスに関する考慮事項**: スプリッターは任意の数の句読点を処理できますが、チャンクごとに各記号がチェックされるため、最適なパフォーマンスを得るにはリストを適度に小さく（20文字未満）保つことをお勧めします。
- **拡張性**: `getLastPunctuationIndex(String)` メソッドは `protected` であるため、サブクラスで句読点検出ロジックをオーバーライドして特殊なユースケースに対応できます。
- **小さなテキストの処理**: バージョン 2.0 以降、小さなテキスト（トークン数がチャンクサイズ以下）は句読点で分割されなくなり、すでにサイズ制限内に収まっているコンテンツの不要な断片化を防ぎます。

## ContentFormatTransformer {#_contentformattransformer}

すべてのドキュメント間で均一なコンテンツフォーマットを保証します。

## KeywordMetadataEnricher {#_keywordmetadataenricher}

`KeywordMetadataEnricher` は、生成 AI モデルを使用してドキュメントのコンテンツからキーワードを抽出し、メタデータとして追加する `DocumentTransformer` です。

### 使用法 {#_usage_2}

```java
@Component
class MyKeywordEnricher {

    private final ChatModel chatModel;

    MyKeywordEnricher(ChatModel chatModel) {
        this.chatModel = chatModel;
    }

    List<Document> enrichDocuments(List<Document> documents) {
        KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
                .keywordCount(5)
                .build();

        // またはカスタムテンプレートを使用
        KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
               .keywordsTemplate(YOUR_CUSTOM_TEMPLATE)
               .build();

        return enricher.apply(documents);
    }
}
```

### コンストラクタのオプション {#_constructor_options}

`KeywordMetadataEnricher` は2つのコンストラクタオプションを提供します。

1. `KeywordMetadataEnricher(ChatModel chatModel, int keywordCount)`: デフォルトのテンプレートを使用し、指定された数のキーワードを抽出します。
2. `KeywordMetadataEnricher(ChatModel chatModel, PromptTemplate keywordsTemplate)`: キーワード抽出にカスタムテンプレートを使用します。

### 動作 {#_behavior_2}

`KeywordMetadataEnricher` はドキュメントを以下のように処理します。

1. 入力ドキュメントごとに、ドキュメントのコンテンツを使用してプロンプトを作成します。
2. このプロンプトを指定された `ChatModel` に送信してキーワードを生成します。
3. 生成されたキーワードは、"excerpt_keywords" というキーでドキュメントのメタデータに追加されます。
4. エンリッチされたドキュメントが返されます。

### カスタマイズ {#_customization}

デフォルトのテンプレートを使用するか、`keywordsTemplate` パラメータを使用してテンプレートをカスタマイズできます。
デフォルトのテンプレートは以下のとおりです。

```java
\{context_str}. Give %s unique keywords for this document. Format as comma separated. Keywords:
```

ここで、`{context_str}` はドキュメントのコンテンツに置き換えられ、`%s` は指定されたキーワード数に置き換えられます。

### 例 {#_example_2}

```java
ChatModel chatModel = // チャットモデルを初期化
KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
                .keywordCount(5)
                .build();

// またはカスタムテンプレートを使用
KeywordMetadataEnricher enricher = KeywordMetadataEnricher.builder(chatModel)
                .keywordsTemplate(new PromptTemplate("Extract 5 important keywords from the following text and separate them with commas:\n{context_str}"))
                .build();

Document doc = new Document("This is a document about artificial intelligence and its applications in modern technology.");

List<Document> enrichedDocs = enricher.apply(List.of(this.doc));

Document enrichedDoc = this.enrichedDocs.get(0);
String keywords = (String) this.enrichedDoc.getMetadata().get("excerpt_keywords");
System.out.println("Extracted keywords: " + keywords);
```

### 注意事項 {#_notes_2}

- `KeywordMetadataEnricher` がキーワードを生成するには、正常に動作する `ChatModel` が必要です。
- キーワード数は 1 以上である必要があります。
- このエンリッチャーは、処理された各ドキュメントに "excerpt_keywords" メタデータフィールドを追加します。
- 生成されたキーワードはカンマ区切りの文字列として返されます。
- このエンリッチャーは、ドキュメントの検索性を向上させたり、ドキュメントのタグやカテゴリを生成したりするのに特に役立ちます。
- Builder パターンでは、`keywordsTemplate` パラメータが設定されている場合、`keywordCount` パラメータは無視されます。

## SummaryMetadataEnricher {#_summarymetadataenricher}

`SummaryMetadataEnricher` は、生成 AI モデルを使用してドキュメントの要約を作成し、メタデータとして追加する `DocumentTransformer` です。
現在のドキュメントだけでなく、隣接するドキュメント（前後のドキュメント）の要約も生成できます。

### 使用法 {#_usage_3}

```java
@Configuration
class EnricherConfig {

    @Bean
    public SummaryMetadataEnricher summaryMetadata(OpenAiChatModel aiClient) {
        return new SummaryMetadataEnricher(aiClient,
            List.of(SummaryType.PREVIOUS, SummaryType.CURRENT, SummaryType.NEXT));
    }
}

@Component
class MySummaryEnricher {

    private final SummaryMetadataEnricher enricher;

    MySummaryEnricher(SummaryMetadataEnricher enricher) {
        this.enricher = enricher;
    }

    List<Document> enrichDocuments(List<Document> documents) {
        return this.enricher.apply(documents);
    }
}
```

### コンストラクタ {#_constructor}

`SummaryMetadataEnricher` は2つのコンストラクタを提供します。

1. `SummaryMetadataEnricher(ChatModel chatModel, List<SummaryType> summaryTypes)`
2. `SummaryMetadataEnricher(ChatModel chatModel, List<SummaryType> summaryTypes, String summaryTemplate, MetadataMode metadataMode)`

### パラメータ {#_parameters_2}

- `chatModel`: 要約の生成に使用される AI モデル。
- `summaryTypes`: 生成する要約を示す `SummaryType` 列挙値のリスト（PREVIOUS、CURRENT、NEXT）。
- `summaryTemplate`: 要約生成用のカスタムテンプレート（オプション）。
- `metadataMode`: 要約を生成する際にドキュメントのメタデータをどのように処理するかを指定（オプション）。

### 動作 {#_behavior_3}

`SummaryMetadataEnricher` はドキュメントを以下のように処理します。

1. 入力ドキュメントごとに、ドキュメントのコンテンツと指定された要約テンプレートを使用してプロンプトを作成します。
2. このプロンプトを指定された `ChatModel` に送信して要約を生成します。
3. 指定された `summaryTypes` に応じて、各ドキュメントに以下のメタデータを追加します。

   - `section_summary`: 現在のドキュメントの要約。
   - `prev_section_summary`: 前のドキュメントの要約（利用可能かつ要求された場合）。
   - `next_section_summary`: 次のドキュメントの要約（利用可能かつ要求された場合）。

4. エンリッチされたドキュメントが返されます。

### カスタマイズ {#_customization_2}

カスタム `summaryTemplate` を提供することで、要約生成プロンプトをカスタマイズできます。
デフォルトのテンプレートは以下のとおりです。

```java
"""
Here is the content of the section:
{context_str}

Summarize the key topics and entities of the section.

Summary:
"""
```

### 例 {#_example_3}

```java
ChatModel chatModel = // チャットモデルを初期化
SummaryMetadataEnricher enricher = new SummaryMetadataEnricher(chatModel,
    List.of(SummaryType.PREVIOUS, SummaryType.CURRENT, SummaryType.NEXT));

Document doc1 = new Document("Content of document 1");
Document doc2 = new Document("Content of document 2");

List<Document> enrichedDocs = enricher.apply(List.of(this.doc1, this.doc2));

// エンリッチされたドキュメントのメタデータを確認
for (Document doc : enrichedDocs) {
    System.out.println("Current summary: " + doc.getMetadata().get("section_summary"));
    System.out.println("Previous summary: " + doc.getMetadata().get("prev_section_summary"));
    System.out.println("Next summary: " + doc.getMetadata().get("next_section_summary"));
}
```

提供されている例は、期待される動作を示しています。

- 2つのドキュメントのリストに対して、両方のドキュメントが `section_summary` を受け取ります。
- 最初のドキュメントは `next_section_summary` を受け取りますが、`prev_section_summary` は受け取りません。
- 2番目のドキュメントは `prev_section_summary` を受け取りますが、`next_section_summary` は受け取りません。
- 最初のドキュメントの `section_summary` は、2番目のドキュメントの `prev_section_summary` と一致します。
- 最初のドキュメントの `next_section_summary` は、2番目のドキュメントの `section_summary` と一致します。

### 注意事項 {#_notes_3}

- `SummaryMetadataEnricher` が要約を生成するには、正常に動作する `ChatModel` が必要です。
- このエンリッチャーは任意のサイズのドキュメントリストを処理でき、先頭および末尾のドキュメントのエッジケースも適切に処理します。
- このエンリッチャーは、コンテキストを考慮した要約を作成するのに特に役立ち、一連のドキュメントにおける関係性をより深く理解できるようになります。
- `MetadataMode` パラメータを使用すると、既存のメタデータを要約生成プロセスにどのように組み込むかを制御できます。