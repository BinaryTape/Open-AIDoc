# Anthropic 技能 (Skills) 與網路搜尋

## 技能 (Skills) {#_skills}

Anthropic 的 [Skills API](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) 透過專門、預先封裝的文件產生功能擴充了 Claude 的能力。
Skills 讓 Claude 能夠建立實際可下載的檔案 — Excel 試算表、PowerPoint 簡報、Word 文件和 PDF — 而不僅僅是描述這些文件可能包含的內容。

::: info
**支援的模型**

所有 Claude 模型均支援 Skills。

**需求**

- Skills 需要程式碼執行功能（當設定技能時由 Spring AI 自動啟用）
- 每個請求最多可使用 8 個技能
- 產生的檔案可透過 Files API 下載，保留時間為 24 小時
:::

### 預建的 Anthropic 技能 {#_pre_built_anthropic_skills}

Spring AI 透過 `AnthropicSkill` 列舉為 Anthropic 的預建技能提供型別安全 (type-safe) 的存取方式：

| 技能 | 描述 | 產生的檔案類型 |
| --- | --- | --- |
| `XLSX` | Excel 試算表產生與操作 | `.xlsx` (Microsoft Excel) |
| `PPTX` | PowerPoint 簡報建立 | `.pptx` (Microsoft PowerPoint) |
| `DOCX` | Word 文件產生 | `.docx` (Microsoft Word) |
| `PDF` | PDF 文件建立 | `.pdf` (Portable Document Format) |

### 基本用法 {#_basic_usage}

透過將技能新增至你的 `AnthropicChatOptions` 來啟用它們：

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

// Claude 將會產生一個實際的 Excel 檔案
String responseText = response.getResult().getOutput().getText();
System.out.println(responseText);
// Output: "I've created an Excel spreadsheet with your Q1 2025 sales data..."
```

### 多個技能 {#_multiple_skills}

你可以在單一請求中啟用多個技能（最多 8 個）：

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

### 使用 AnthropicSkillContainer 進行進階設定 {#_using_anthropicskillcontainer_for_advanced_configuration}

若要對技能類型和版本進行更多控制，可直接使用 `AnthropicSkillContainer`：

```java
AnthropicSkillContainer container = AnthropicSkillContainer.builder()
    .skill(AnthropicSkill.XLSX)
    .skill(AnthropicSkill.PPTX, "20251013") // Specific version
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

### 下載產生的檔案 {#_downloading_generated_files}

當 Claude 使用 Skills 產生檔案時，回應中會包含檔案 ID，可用於透過 Files API 下載實際檔案。
Spring AI 提供了 `AnthropicSkillsResponseHelper` 工具類別，用於擷取檔案 ID 並下載檔案。

#### 擷取檔案 ID {#_extracting_file_ids}

```java
import org.springframework.ai.anthropic.AnthropicSkillsResponseHelper;

ChatResponse response = chatModel.call(prompt);

// Extract all file IDs from the response
List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

for (String fileId : fileIds) {
    System.out.println("Generated file ID: " + fileId);
}
```

#### 下載所有檔案 {#_downloading_all_files}

`AnthropicSkillsResponseHelper` 提供了一個便捷方法，可以一次下載所有產生的檔案。
它需要聊天模型的 `AnthropicClient`，可由 `AnthropicChatModel.getAnthropicClient()` 傳回：

```java
import com.anthropic.client.AnthropicClient;

AnthropicClient anthropicClient = chatModel.getAnthropicClient(); // chatModel is the AnthropicChatModel

// Download all files to a target directory
Path targetDir = Path.of("generated-files");
Files.createDirectories(targetDir);

List<Path> savedFiles = AnthropicSkillsResponseHelper.downloadAllFiles(
        response, anthropicClient, targetDir);

for (Path file : savedFiles) {
    System.out.println("Downloaded: " + file.getFileName() +
                       " (" + Files.size(file) + " bytes)");
}
```

#### 擷取容器 ID (Container ID) {#_extracting_container_id}

對於使用 Skills 的多輪對話，你可以擷取容器 ID 以供重複使用：

```java
String containerId = AnthropicSkillsResponseHelper.extractContainerId(response);

if (containerId != null) {
    System.out.println("Container ID for reuse: " + containerId);
}
```

### 完整範例 {#_complete_example}

以下是展示 Skills 使用方式及檔案下載的完整範例：

```java
@Service
public class DocumentGenerationService {

    private final AnthropicChatModel chatModel;

    public DocumentGenerationService(AnthropicChatModel chatModel) {
        this.chatModel = chatModel;
    }

    public Path generateSalesReport(String quarter, Path outputDir) throws IOException {
        // Generate Excel report using Skills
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

        // Extract file IDs from the response
        List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

        if (fileIds.isEmpty()) {
            throw new RuntimeException("No file was generated");
        }

        // Download all generated files
        List<Path> savedFiles = AnthropicSkillsResponseHelper.downloadAllFiles(
                response, chatModel.getAnthropicClient(), outputDir);

        return savedFiles.get(0);
    }
}
```

### 最佳實務 {#_best_practices}

1. ***使用合適的模型***：Skills 在 Claude Sonnet 4 及更高版本模型上表現最佳。請確保你使用的是受支援的模型。
2. ***設定足夠的 max tokens***：文件產生可能需要大量的 Token。對於複雜文件，請使用 `maxTokens(4096)` 或更高值。
3. ***在提示中具體明確***：提供關於文件結構、內容和格式的清楚、詳細指示。
4. ***及時處理檔案下載***：產生的檔案會在 24 小時後過期。請在產生後儘快下載檔案。
5. ***檢查檔案 ID***：在嘗試下載之前，務必確認已傳回檔案 ID。某些提示可能會產生文字回應而未產生檔案。
6. ***使用防禦性錯誤處理***：將檔案操作包裝在 try-catch 區塊中，以平穩處理網路問題或檔案過期的情況。

```java
List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

if (fileIds.isEmpty()) {
    // Claude may have responded with text instead of generating a file
    String text = response.getResult().getOutput().getText();
    log.warn("No files generated. Response: {}", text);
    return;
}

try {
    List<Path> files = AnthropicSkillsResponseHelper.downloadAllFiles(
            response, chatModel.getAnthropicClient(), targetDir);
    // Process files...
} catch (IOException e) {
    log.error("Failed to download file: {}", e.getMessage());
}
```

### 適用於任何模型的技能 {#_skills_for_any_model}

本頁上的技能在 Anthropic 的環境中執行，且僅適用於 Anthropic 模型。

::: tip 社群：Spring AI Agent Utils
[Spring AI Agent Utils](../../../agents/agent-utils.md#_agent_skills) 在你的應用程式中執行 Agent Skills：技能是一個包含 `SKILL.md` 檔案的目錄，並且適用於任何支援工具呼叫 (tool calling) 的模型。
:::

## 網路搜尋 (Web Search) {#_web_search}

Anthropic 的 [Web Search](https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/web-search) 工具允許 Claude 在對話期間搜尋網路，並使用結果來產生附帶引用的回應。

::: info
- 網路搜尋是內建的伺服器端工具 — 不需要外部工具回呼 (callbacks)
- 網路搜尋結果會自動包含帶有 URL 的引用
- 你可以在同一個請求中將網路搜尋與其他工具（函式呼叫、程式碼執行、技能）結合使用
:::

### 基本用法 {#_basic_usage_2}

透過將 `AnthropicWebSearchTool` 新增至你的聊天選項來啟用網路搜尋：

```java
var webSearch = AnthropicWebSearchTool.builder().build();

ChatResponse response = chatModel.call(
    new Prompt("What is the latest released version of Spring AI?",
        AnthropicChatOptions.builder()
            .webSearchTool(webSearch)
            .build()));

String answer = response.getResult().getOutput().getText();
```

### 設定選項 {#_configuration_options}

| 選項 | 描述 | 預設值 |
| --- | --- | --- |
| maxUses | Claude 在每個請求中可以執行的最大網路搜尋次數 | - |
| allowedDomains | 將搜尋結果僅限制在這些網域中 | - |
| blockedDomains | 從搜尋結果中排除這些網域 | - |
| userLocation | 用於在地化結果的大致使用者位置（城市、國家、地區、時區） | - |

### 網域篩選 {#_domain_filtering}

限制或排除搜尋結果中的特定網域：

```java
var webSearch = AnthropicWebSearchTool.builder()
    .allowedDomains(List.of("docs.spring.io", "github.com"))
    .blockedDomains(List.of("example.com"))
    .maxUses(5)
    .build();
```

### 使用者位置 {#_user_location}

提供大致位置以在地化搜尋結果：

```java
var webSearch = AnthropicWebSearchTool.builder()
    .userLocation("San Francisco", "US", "California", "America/Los_Angeles")
    .build();
```

### 存取網路搜尋結果 {#_accessing_web_search_results}

網路搜尋結果和引用可從回應元資料 (metadata) 中取得：

```java
ChatResponse response = chatModel.call(
    new Prompt("What happened in tech news today?",
        AnthropicChatOptions.builder()
            .webSearchTool(AnthropicWebSearchTool.builder().build())
            .build()));

// Get web search results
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

// Get web search citations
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

### Spring Boot 設定 {#_spring_boot_configuration}

透過 `application.properties` 或 `application.yml` 設定網路搜尋：

```properties
spring.ai.anthropic.chat.web-search-tool.max-uses=5
spring.ai.anthropic.chat.web-search-tool.allowed-domains=docs.spring.io,github.com
spring.ai.anthropic.chat.web-search-tool.user-location.city=San Francisco
spring.ai.anthropic.chat.web-search-tool.user-location.country=US
```