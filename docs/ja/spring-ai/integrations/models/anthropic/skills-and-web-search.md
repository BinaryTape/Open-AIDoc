# Anthropic Skills and Web Search

## Skills {#_skills}

Anthropicの[Skills API](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)は、ドキュメント生成に特化したパッケージ化済みの機能によってClaudeの能力を拡張します。
Skillsを使用することで、Claudeはドキュメントに何が含まれるかを説明するだけでなく、ダウンロード可能な実際のファイル（Excelスプレッドシート、PowerPointプレゼンテーション、Wordドキュメント、PDF）を作成できるようになります。

::: info
**サポートされているモデル**

SkillsはすべてのClaudeモデルで利用可能です。

**要件**

- Skillsにはコード実行機能が必要です（Skillsが設定されている場合、Spring AIによって自動的に有効化されます）
- 1リクエストあたり最大8個のスキル
- 生成されたファイルは、Files API経由で24時間ダウンロード可能です
:::

### ビルトインのAnthropicスキル {#_pre_built_anthropic_skills}

Spring AIは、`AnthropicSkill` enumを通じてAnthropicのビルトインスキルへの型安全なアクセスを提供します。

| スキル | 説明 | 生成されるファイル形式 |
| --- | --- | --- |
| `XLSX` | Excelスプレッドシートの生成および操作 | `.xlsx` (Microsoft Excel) |
| `PPTX` | PowerPointプレゼンテーションの作成 | `.pptx` (Microsoft PowerPoint) |
| `DOCX` | Wordドキュメントの生成 | `.docx` (Microsoft Word) |
| `PDF` | PDFドキュメントの作成 | `.pdf` (Portable Document Format) |

### 基本的な使用方法 {#_basic_usage}

`AnthropicChatOptions`にスキルを追加することで有効化します。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Create an Excel spreadsheet with Q1 2025 sales data. " +
        "Include columns for Month, Revenue, and Expenses with 3 rows of sample data.",
        AnthropicChatOptions.builder()
            .model(Model.CLAUDE_SONNET_4_6)
            .maxTokens(4096)
            .skill(AnthropicSkill.XLSX)
            .build()
    )
);

// Claudeは実際のExcelファイルを生成します
String responseText = response.getResult().getOutput().getText();
System.out.println(responseText);
// 出力: "I've created an Excel spreadsheet with your Q1 2025 sales data..."
```

### 複数のスキル {#_multiple_skills}

1つのリクエストで複数のスキル（最大8個）を有効にできます。

```java
ChatResponse response = chatModel.call(
    new Prompt(
        "Create a sales report with both an Excel file containing the raw data " +
        "and a PowerPoint presentation summarizing the key findings.",
        AnthropicChatOptions.builder()
            .model(Model.CLAUDE_SONNET_4_6)
            .maxTokens(8192)
            .skill(AnthropicSkill.XLSX)
            .skill(AnthropicSkill.PPTX)
            .build()
    )
);
```

### 高度な設定のためのAnthropicSkillContainerの使用 {#_using_anthropicskillcontainer_for_advanced_configuration}

スキルの種類やバージョンをより細かく制御するには、`AnthropicSkillContainer`を直接使用します。

```java
AnthropicSkillContainer container = AnthropicSkillContainer.builder()
    .skill(AnthropicSkill.XLSX)
    .skill(AnthropicSkill.PPTX, "20251013") // 特定のバージョン
    .build();

ChatResponse response = chatModel.call(
    new Prompt(
        "Generate the quarterly report",
        AnthropicChatOptions.builder()
            .model(Model.CLAUDE_SONNET_4_6)
            .maxTokens(4096)
            .skillContainer(container)
            .build()
    )
);
```

### 生成されたファイルのダウンロード {#_downloading_generated_files}

ClaudeがSkillsを使用してファイルを生成すると、レスポンスにはFiles API経由で実際のファイルをダウンロードするために使用できるファイルIDが含まれます。
Spring AIは、ファイルIDの抽出およびファイルのダウンロードを行うためのユーティリティクラス`AnthropicSkillsResponseHelper`を提供しています。

#### ファイルIDの抽出 {#_extracting_file_ids}

```java
import org.springframework.ai.anthropic.AnthropicSkillsResponseHelper;

ChatResponse response = chatModel.call(prompt);

// レスポンスからすべてのファイルIDを抽出
List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

for (String fileId : fileIds) {
    System.out.println("Generated file ID: " + fileId);
}
```

#### すべてのファイルのダウンロード {#_downloading_all_files}

`AnthropicSkillsResponseHelper`は、生成されたすべてのファイルを一度にダウンロードするための便利なメソッドを提供します。
これにはチャットモデルの`AnthropicClient`が必要であり、`AnthropicChatModel.getAnthropicClient()`から取得できます。

```java
import com.anthropic.client.AnthropicClient;

AnthropicClient anthropicClient = chatModel.getAnthropicClient(); // chatModelはAnthropicChatModelのインスタンス

// すべてのファイルを対象ディレクトリにダウンロード
Path targetDir = Path.of("generated-files");
Files.createDirectories(targetDir);

List<Path> savedFiles = AnthropicSkillsResponseHelper.downloadAllFiles(
        response, anthropicClient, targetDir);

for (Path file : savedFiles) {
    System.out.println("Downloaded: " + file.getFileName() +
                       " (" + Files.size(file) + " bytes)");
}
```

#### コンテナIDの抽出 {#_extracting_container_id}

Skillsを使用した複数ターンの会話では、再利用のためにコンテナIDを抽出できます。

```java
String containerId = AnthropicSkillsResponseHelper.extractContainerId(response);

if (containerId != null) {
    System.out.println("Container ID for reuse: " + containerId);
}
```

### 完全なサンプル {#_complete_example}

以下は、Skillsの使用とファイルのダウンロードを示す完全なサンプルです。

```java
@Service
public class DocumentGenerationService {

    private final AnthropicChatModel chatModel;

    public DocumentGenerationService(AnthropicChatModel chatModel) {
        this.chatModel = chatModel;
    }

    public Path generateSalesReport(String quarter, Path outputDir) throws IOException {
        // Skillsを使用してExcelレポートを生成
        ChatResponse response = chatModel.call(
            new Prompt(
                "Create an Excel spreadsheet with " + quarter + " sales data. " +
                "Include Month, Revenue, Expenses, and Profit columns.",
                AnthropicChatOptions.builder()
                    .model(Model.CLAUDE_SONNET_4_6)
                    .maxTokens(4096)
                    .skill(AnthropicSkill.XLSX)
                    .build()
            )
        );

        // レスポンスからファイルIDを抽出
        List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

        if (fileIds.isEmpty()) {
            throw new RuntimeException("No file was generated");
        }

        // 生成されたすべてのファイルをダウンロード
        List<Path> savedFiles = AnthropicSkillsResponseHelper.downloadAllFiles(
                response, chatModel.getAnthropicClient(), outputDir);

        return savedFiles.get(0);
    }
}
```

### ベストプラクティス {#_best_practices}

1. ***適切なモデルを使用する***: SkillsはClaude Sonnet 4以降のモデルで最適に動作します。サポートされているモデルを使用していることを確認してください。
2. ***十分なmax tokensを設定する***: ドキュメントの生成には大量のトークンが必要になる場合があります。複雑なドキュメントの場合は、`maxTokens(4096)`以上を使用してください。
3. ***プロンプトを具体的に記述する***: ドキュメントの構造、コンテンツ、フォーマットについて、明確で詳細な指示を提供してください。
4. ***ファイルのダウンロードを速やかに行う***: 生成されたファイルは24時間後に期限切れになります。生成後は速やかにファイルをダウンロードしてください。
5. ***ファイルIDの存在を確認する***: ダウンロードを試みる前に、必ずファイルIDが返されていることを確認してください。プロンプトによってはファイルが生成されず、テキストのみの応答になる場合があります。
6. ***防御的なエラーハンドリングを行う***: ネットワークの問題や期限切れのファイルに適切に対処できるよう、ファイル操作をtry-catchブロックで囲んでください。

```java
List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

if (fileIds.isEmpty()) {
    // Claudeがファイルを生成せずにテキストで応答した可能性があります
    String text = response.getResult().getOutput().getText();
    log.warn("No files generated. Response: {}", text);
    return;
}

try {
    List<Path> files = AnthropicSkillsResponseHelper.downloadAllFiles(
            response, chatModel.getAnthropicClient(), targetDir);
    // ファイルを処理...
} catch (IOException e) {
    log.error("Failed to download file: {}", e.getMessage());
}
```

### あらゆるモデル向けのSkills {#_skills_for_any_model}

このページのスキルはAnthropicの環境で実行され、Anthropicモデルでのみ動作します。

::: tip Community: Spring AI Agent Utils
[Spring AI Agent Utils](../../../agents/agent-utils.md#_agent_skills)は、アプリケーション内でAgent Skillsを実行します。スキルは`SKILL.md`ファイルを含むディレクトリであり、ツール呼び出しをサポートする任意のモデルで動作します。
:::

## Web検索 {#_web_search}

Anthropicの[Web Search](https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/web-search)ツールを使用すると、Claudeは会話中にWebを検索し、その結果を利用して引用付きの回答を生成できます。

::: info
- Web検索はビルトインのサーバー側ツールであり、外部ツールのコールバックは不要です
- Web検索結果には、URL付きの引用が自動的に含まれます
- 同じリクエスト内で、Web検索を他のツール（関数呼び出し、コード実行、スキル）と組み合わせることができます
:::

### 基本的な使用方法 {#_basic_usage_2}

チャットオプションに`AnthropicWebSearchTool`を追加することでWeb検索を有効にします。

```java
var webSearch = AnthropicWebSearchTool.builder().build();

ChatResponse response = chatModel.call(
    new Prompt("What is the latest released version of Spring AI?",
        AnthropicChatOptions.builder()
            .webSearchTool(webSearch)
            .build()));

String answer = response.getResult().getOutput().getText();
```

### 設定オプション {#_configuration_options}

| オプション | 説明 | デフォルト値 |
| --- | --- | --- |
| maxUses | Claudeが1リクエストあたりに実行できるWeb検索の最大回数 | - |
| allowedDomains | 検索結果をこれらのドメインのみに制限 | - |
| blockedDomains | これらのドメインを検索結果から除外 | - |
| userLocation | 結果をローカライズするためのユーザーのおおよその位置情報（市区町村、国、地域、タイムゾーン） | - |

### ドメインフィルタリング {#_domain_filtering}

検索結果において特定のドメインを制限または除外します。

```java
var webSearch = AnthropicWebSearchTool.builder()
    .allowedDomains(List.of("docs.spring.io", "github.com"))
    .blockedDomains(List.of("example.com"))
    .maxUses(5)
    .build();
```

### ユーザーの位置情報 {#_user_location}

検索結果をローカライズするために、おおよその位置情報を提供します。

```java
var webSearch = AnthropicWebSearchTool.builder()
    .userLocation("San Francisco", "US", "California", "America/Los_Angeles")
    .build();
```

### Web検索結果へのアクセス {#_accessing_web_search_results}

Web検索結果と引用はレスポンスのメタデータから取得できます。

```java
ChatResponse response = chatModel.call(
    new Prompt("What happened in tech news today?",
        AnthropicChatOptions.builder()
            .webSearchTool(AnthropicWebSearchTool.builder().build())
            .build()));

// Web検索結果を取得
@SuppressWarnings("unchecked")
List<AnthropicWebSearchResult> results =
    (List<AnthropicWebSearchResult>) response.getMetadata().get("web-search-results");

if (results != null) {
    for (AnthropicWebSearchResult result : results) {
        System.out.println("Title: " + result.title());
        System.out.println("URL: " + result.url());
        System.out.println("Page age: " + result.pageAge());
    }
}

// Web検索の引用を取得
@SuppressWarnings("unchecked")
List<Citation> citations =
    (List<Citation>) response.getMetadata().get("citations");

if (citations != null) {
    for (Citation citation : citations) {
        if (citation.getType() == Citation.LocationType.WEB_SEARCH_RESULT_LOCATION) {
            System.out.println("Source: " + citation.getUrl());
            System.out.println("Title: " + citation.getDocumentTitle());
            System.out.println("Cited text: " + citation.getCitedText());
        }
    }
}
```

### Spring Boot設定 {#_spring_boot_configuration}

`application.properties`または`application.yml`でWeb検索を設定します。

```properties
spring.ai.anthropic.chat.web-search-tool.max-uses=5
spring.ai.anthropic.chat.web-search-tool.allowed-domains=docs.spring.io,github.com
spring.ai.anthropic.chat.web-search-tool.user-location.city=San Francisco
spring.ai.anthropic.chat.web-search-tool.user-location.country=US
```