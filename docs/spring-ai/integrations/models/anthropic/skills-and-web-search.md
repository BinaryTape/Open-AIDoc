# Anthropic Skills 与 Web 搜索

## Skills {#_skills}

Anthropic 的 [Skills API](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) 扩展了 Claude 的能力，为其提供了用于文档生成的专业预打包能力。
Skills 使 Claude 能够创建实际可供下载的文件（Excel 电子表格、PowerPoint 演示文稿、Word 文档和 PDF），而不仅仅是描述这些文档可能包含的内容。

::: info
**支持的模型**

Skills 适用于所有 Claude 模型。

**要求**

- Skills 需要代码执行能力（在配置技能后，Spring AI 会自动启用该能力）
- 每次请求最多支持 8 个技能
- 生成的文件可通过 Files API 下载，有效期为 24 小时
:::

### 内置 Anthropic Skills {#_pre_built_anthropic_skills}

Spring AI 通过 `AnthropicSkill` 枚举提供了对 Anthropic 内置技能的类型安全访问：

| 技能 | 描述 | 生成的文件类型 |
| --- | --- | --- |
| `XLSX` | Excel 电子表格生成与操作 | `.xlsx` (Microsoft Excel) |
| `PPTX` | PowerPoint 演示文稿创建 | `.pptx` (Microsoft PowerPoint) |
| `DOCX` | Word 文档生成 | `.docx` (Microsoft Word) |
| `PDF` | PDF 文档创建 | `.pdf` (Portable Document Format) |

### 基本用法 {#_basic_usage}

通过将技能添加到 `AnthropicChatOptions` 中来启用它们：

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

// Claude 将生成一个真实的 Excel 文件
String responseText = response.getResult().getOutput().getText();
System.out.println(responseText);
// 输出："I've created an Excel spreadsheet with your Q1 2025 sales data..."
```

### 多个技能 {#_multiple_skills}

你可以在单个请求中启用多个技能（最多 8 个）：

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

### 使用 AnthropicSkillContainer 进行高级配置 {#_using_anthropicskillcontainer_for_advanced_configuration}

如需对技能类型和版本进行更细粒度的控制，可以直接使用 `AnthropicSkillContainer`：

```java
AnthropicSkillContainer container = AnthropicSkillContainer.builder()
    .skill(AnthropicSkill.XLSX)
    .skill(AnthropicSkill.PPTX, "20251013") // 指定版本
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

### 下载生成的文件 {#_downloading_generated_files}

当 Claude 使用 Skills 生成文件时，响应中会包含文件 ID，可用于通过 Files API 下载实际文件。
Spring AI 提供了 `AnthropicSkillsResponseHelper` 工具类，用于提取文件 ID 并下载文件。

#### 提取文件 ID {#_extracting_file_ids}

```java
import org.springframework.ai.anthropic.AnthropicSkillsResponseHelper;

ChatResponse response = chatModel.call(prompt);

// 从响应中提取所有文件 ID
List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

for (String fileId : fileIds) {
    System.out.println("Generated file ID: " + fileId);
}
```

#### 下载所有文件 {#_downloading_all_files}

`AnthropicSkillsResponseHelper` 提供了一个便捷方法来一次性下载所有生成的文件。
它需要聊天模型的 `AnthropicClient`，可以通过 `AnthropicChatModel.getAnthropicClient()` 获取：

```java
import com.anthropic.client.AnthropicClient;

AnthropicClient anthropicClient = chatModel.getAnthropicClient(); // chatModel 即 AnthropicChatModel

// 将所有文件下载到目标目录
Path targetDir = Path.of("generated-files");
Files.createDirectories(targetDir);

List<Path> savedFiles = AnthropicSkillsResponseHelper.downloadAllFiles(
        response, anthropicClient, targetDir);

for (Path file : savedFiles) {
    System.out.println("Downloaded: " + file.getFileName() +
                       " (" + Files.size(file) + " bytes)");
}
```

#### 提取容器 ID {#_extracting_container_id}

对于使用 Skills 的多轮对话，你可以提取容器 ID 以便复用：

```java
String containerId = AnthropicSkillsResponseHelper.extractContainerId(response);

if (containerId != null) {
    System.out.println("Container ID for reuse: " + containerId);
}
```

### 完整示例 {#_complete_example}

以下是展示结合文件下载使用 Skills 的完整示例：

```java
@Service
public class DocumentGenerationService {

    private final AnthropicChatModel chatModel;

    public DocumentGenerationService(AnthropicChatModel chatModel) {
        this.chatModel = chatModel;
    }

    public Path generateSalesReport(String quarter, Path outputDir) throws IOException {
        // 使用 Skills 生成 Excel 报告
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

        // 从响应中提取文件 ID
        List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

        if (fileIds.isEmpty()) {
            throw new RuntimeException("No file was generated");
        }

        // 下载所有生成的文件
        List<Path> savedFiles = AnthropicSkillsResponseHelper.downloadAllFiles(
                response, chatModel.getAnthropicClient(), outputDir);

        return savedFiles.get(0);
    }
}
```

### 最佳实践 {#_best_practices}

1. ***使用合适的模型***：Skills 在 Claude Sonnet 4 及更高版本模型上表现最佳。请确保使用受支持的模型。
2. ***设置足够的最大 Token 数***：文档生成可能需要消耗大量 Token。对于复杂文档，建议使用 `maxTokens(4096)` 或更高值。
3. ***编写具体的 Prompt***：提供关于文档结构、内容和格式的清晰详细说明。
4. ***及时处理文件下载***：生成的文件在 24 小时后过期。请在生成后尽快下载文件。
5. ***检查文件 ID***：在尝试下载之前，务必验证是否返回了文件 ID。某些 Prompt 可能会产生纯文本响应而未生成文件。
6. ***采用防御性错误处理***：将文件操作包裹在 try-catch 块中，以优雅地处理网络问题或文件过期异常。

```java
List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

if (fileIds.isEmpty()) {
    // Claude 可能返回了文本响应而没有生成文件
    String text = response.getResult().getOutput().getText();
    log.warn("No files generated. Response: {}", text);
    return;
}

try {
    List<Path> files = AnthropicSkillsResponseHelper.downloadAllFiles(
            response, chatModel.getAnthropicClient(), targetDir);
    // 处理文件...
} catch (IOException e) {
    log.error("Failed to download file: {}", e.getMessage());
}
```

### 适用于任何模型的 Skills {#_skills_for_any_model}

本页介绍的技能运行在 Anthropic 的环境中，并且仅适用于 Anthropic 模型。

::: tip 社区：Spring AI Agent Utils
[Spring AI Agent Utils](../../../agents/agent-utils.md#_agent_skills) 可以在你的应用程序内部运行 Agent Skills：一个技能就是一个包含 `SKILL.md` 文件的目录，它适用于任何支持工具调用的模型。
:::

## Web 搜索 {#_web_search}

Anthropic 的 [Web 搜索](https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/web-search)工具允许 Claude 在对话过程中检索 Web，并利用搜索结果生成带有引用的回答。

::: info
- Web 搜索是内置的服务端工具——无需外部工具回调
- Web 搜索结果会自动包含带有 URL 的引用
- 你可以在同一个请求中将 Web 搜索与其他工具（函数调用、代码执行、技能）结合使用
:::

### 基本用法 {#_basic_usage_2}

通过向聊天选项中添加 `AnthropicWebSearchTool` 来启用 Web 搜索：

```java
var webSearch = AnthropicWebSearchTool.builder().build();

ChatResponse response = chatModel.call(
    new Prompt("What is the latest released version of Spring AI?",
        AnthropicChatOptions.builder()
            .webSearchTool(webSearch)
            .build()));

String answer = response.getResult().getOutput().getText();
```

### 配置选项 {#_configuration_options}

| 选项 | 描述 | 默认值 |
| --- | --- | --- |
| maxUses | Claude 每次请求可执行的最大 Web 搜索次数 | - |
| allowedDomains | 仅将搜索结果限制在这些域名范围内 | - |
| blockedDomains | 从搜索结果中排除这些域名 | - |
| userLocation | 用于本地化结果的大致用户位置（城市、国家、地区、时区） | - |

### 域名过滤 {#_domain_filtering}

限制或排除搜索结果中的特定域名：

```java
var webSearch = AnthropicWebSearchTool.builder()
    .allowedDomains(List.of("docs.spring.io", "github.com"))
    .blockedDomains(List.of("example.com"))
    .maxUses(5)
    .build();
```

### 用户位置 {#_user_location}

提供大致位置以实现搜索结果的本地化：

```java
var webSearch = AnthropicWebSearchTool.builder()
    .userLocation("San Francisco", "US", "California", "America/Los_Angeles")
    .build();
```

### 访问 Web 搜索结果 {#_accessing_web_search_results}

Web 搜索结果和引用可以在响应元数据中获取：

```java
ChatResponse response = chatModel.call(
    new Prompt("What happened in tech news today?",
        AnthropicChatOptions.builder()
            .webSearchTool(AnthropicWebSearchTool.builder().build())
            .build()));

// 获取 Web 搜索结果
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

// 获取 Web 搜索引用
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

### Spring Boot 配置 {#_spring_boot_configuration}

通过 `application.properties` 或 `application.yml` 配置 Web 搜索：

```properties
spring.ai.anthropic.chat.web-search-tool.max-uses=5
spring.ai.anthropic.chat.web-search-tool.allowed-domains=docs.spring.io,github.com
spring.ai.anthropic.chat.web-search-tool.user-location.city=San Francisco
spring.ai.anthropic.chat.web-search-tool.user-location.country=US
```