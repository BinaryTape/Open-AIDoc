# Anthropic Skills 및 Web Search

## Skills {#_skills}

Anthropic의 [Skills API](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)는 문서 생성을 위한 사전 패키징된 특화 기능을 통해 Claude의 역량을 확장합니다.
Skills를 사용하면 Claude가 문서에 어떤 내용이 들어갈지 설명하는 데 그치지 않고, Excel 스프레드시트, PowerPoint 프레젠테이션, Word 문서, PDF와 같이 실제로 다운로드할 수 있는 파일을 생성할 수 있습니다.

::: info
**지원되는 모델**

Skills는 모든 Claude 모델에서 사용할 수 있습니다.

**요구 사항**

- Skills는 코드 실행(code execution) 기능이 필요합니다 (스킬 설정 시 Spring AI에 의해 자동으로 활성화됨).
- 요청당 최대 8개의 스킬 지원
- 생성된 파일은 Files API를 통해 24시간 동안 다운로드 가능
:::

### 사전 구축된 Anthropic Skills {#_pre_built_anthropic_skills}

Spring AI는 `AnthropicSkill` enum을 통해 Anthropic의 사전 구축된 스킬에 대한 타입 세이프(type-safe)한 접근을 제공합니다.

| Skill | 설명 | 생성되는 파일 형식 |
| --- | --- | --- |
| `XLSX` | Excel 스프레드시트 생성 및 조작 | `.xlsx` (Microsoft Excel) |
| `PPTX` | PowerPoint 프레젠테이션 생성 | `.pptx` (Microsoft PowerPoint) |
| `DOCX` | Word 문서 생성 | `.docx` (Microsoft Word) |
| `PDF` | PDF 문서 생성 | `.pdf` (Portable Document Format) |

### 기본 사용법 {#_basic_usage}

`AnthropicChatOptions`에 스킬을 추가하여 활성화합니다.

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

// Claude가 실제 Excel 파일을 생성합니다
String responseText = response.getResult().getOutput().getText();
System.out.println(responseText);
// 출력: "I've created an Excel spreadsheet with your Q1 2025 sales data..."
```

### 여러 스킬 사용하기 {#_multiple_skills}

단일 요청에서 여러 스킬을 활성화할 수 있습니다 (최대 8개).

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

### 고급 설정을 위한 AnthropicSkillContainer 사용 {#_using_anthropicskillcontainer_for_advanced_configuration}

스킬 유형 및 버전을 더욱 세밀하게 제어하려면 `AnthropicSkillContainer`를 직접 사용하세요.

```java
AnthropicSkillContainer container = AnthropicSkillContainer.builder()
    .skill(AnthropicSkill.XLSX)
    .skill(AnthropicSkill.PPTX, "20251013") // 특정 버전 지정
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

### 생성된 파일 다운로드하기 {#_downloading_generated_files}

Claude가 Skills를 사용하여 파일을 생성하면, 응답에 Files API를 통해 실제 파일을 다운로드하는 데 사용할 수 있는 파일 ID가 포함됩니다.
Spring AI는 파일 ID 추출 및 파일 다운로드를 위한 `AnthropicSkillsResponseHelper` 유틸리티 클래스를 제공합니다.

#### 파일 ID 추출 {#_extracting_file_ids}

```java
import org.springframework.ai.anthropic.AnthropicSkillsResponseHelper;

ChatResponse response = chatModel.call(prompt);

// 응답에서 모든 파일 ID 추출
List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

for (String fileId : fileIds) {
    System.out.println("Generated file ID: " + fileId);
}
```

#### 모든 파일 다운로드하기 {#_downloading_all_files}

`AnthropicSkillsResponseHelper`는 생성된 모든 파일을 한 번에 다운로드할 수 있는 편의 메서드를 제공합니다.
이 메서드는 채팅 모델의 `AnthropicClient`가 필요하며, `AnthropicChatModel.getAnthropicClient()`를 통해 가져올 수 있습니다.

```java
import com.anthropic.client.AnthropicClient;

AnthropicClient anthropicClient = chatModel.getAnthropicClient(); // chatModel은 AnthropicChatModel 인스턴스

// 대상 디렉토리에 모든 파일 다운로드
Path targetDir = Path.of("generated-files");
Files.createDirectories(targetDir);

List<Path> savedFiles = AnthropicSkillsResponseHelper.downloadAllFiles(
        response, anthropicClient, targetDir);

for (Path file : savedFiles) {
    System.out.println("Downloaded: " + file.getFileName() +
                       " (" + Files.size(file) + " bytes)");
}
```

#### 컨테이너 ID 추출 {#_extracting_container_id}

Skills를 사용한 멀티턴 대화(multi-turn conversations)의 경우, 재사용을 위해 컨테이너 ID를 추출할 수 있습니다.

```java
String containerId = AnthropicSkillsResponseHelper.extractContainerId(response);

if (containerId != null) {
    System.out.println("Container ID for reuse: " + containerId);
}
```

### 전체 예제 {#_complete_example}

다음은 파일 다운로드를 포함한 Skills 사용법을 보여주는 전체 예제입니다.

```java
@Service
public class DocumentGenerationService {

    private final AnthropicChatModel chatModel;

    public DocumentGenerationService(AnthropicChatModel chatModel) {
        this.chatModel = chatModel;
    }

    public Path generateSalesReport(String quarter, Path outputDir) throws IOException {
        // Skills를 사용하여 Excel 보고서 생성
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

        // 응답에서 파일 ID 추출
        List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

        if (fileIds.isEmpty()) {
            throw new RuntimeException("No file was generated");
        }

        // 생성된 모든 파일 다운로드
        List<Path> savedFiles = AnthropicSkillsResponseHelper.downloadAllFiles(
                response, chatModel.getAnthropicClient(), outputDir);

        return savedFiles.get(0);
    }
}
```

### 모범 사례 {#_best_practices}

1. ***적절한 모델 사용***: Skills는 Claude Sonnet 4 이상의 모델에서 가장 잘 작동합니다. 지원되는 모델을 사용하고 있는지 확인하세요.
2. ***충분한 max tokens 설정***: 문서 생성에는 상당한 양의 토큰이 필요할 수 있습니다. 복잡한 문서의 경우 `maxTokens(4096)` 이상을 사용하세요.
3. ***명확하고 구체적인 프롬프트 작성***: 문서 구조, 내용, 서식에 대해 명확하고 상세한 지침을 제공하세요.
4. ***파일 다운로드는 신속하게 처리***: 생성된 파일은 24시간 후에 만료됩니다. 생성 직후 빠르게 파일을 다운로드하세요.
5. ***파일 ID 존재 여부 확인***: 다운로드를 시도하기 전에 항상 파일 ID가 반환되었는지 확인하세요. 일부 프롬프트는 파일 생성 없이 텍스트 응답만 반환될 수 있습니다.
6. ***방어적 에러 처리 기법 적용***: 네트워크 문제나 파일 만료를 원활하게 처리할 수 있도록 파일 작업 코드를 try-catch 블록으로 감싸세요.

```java
List<String> fileIds = AnthropicSkillsResponseHelper.extractFileIds(response);

if (fileIds.isEmpty()) {
    // Claude가 파일을 생성하는 대신 텍스트로 응답했을 수 있음
    String text = response.getResult().getOutput().getText();
    log.warn("No files generated. Response: {}", text);
    return;
}

try {
    List<Path> files = AnthropicSkillsResponseHelper.downloadAllFiles(
            response, chatModel.getAnthropicClient(), targetDir);
    // 파일 처리...
} catch (IOException e) {
    log.error("Failed to download file: {}", e.getMessage());
}
```

### 모든 모델을 위한 Skills {#_skills_for_any_model}

이 페이지에 소개된 스킬은 Anthropic 환경에서 실행되며 Anthropic 모델에서만 작동합니다.

::: tip 커뮤니티: Spring AI Agent Utils
[Spring AI Agent Utils](../../../agents/agent-utils.md#_agent_skills)를 사용하면 애플리케이션 내에서 Agent Skills를 실행할 수 있습니다. 스킬은 `SKILL.md` 파일이 포함된 디렉토리이며, 도구 호출(tool calling)을 지원하는 모든 모델에서 작동합니다.
:::

## Web Search {#_web_search}

Anthropic의 [Web Search](https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/web-search) 도구를 사용하면 Claude가 대화 중에 웹을 검색하고 그 결과를 활용하여 출처가 인용된 응답을 생성할 수 있습니다.

::: info
- 웹 검색은 내장된 서버 측 도구이므로 외부 도구 콜백이 필요하지 않습니다.
- 웹 검색 결과에는 URL이 포함된 인용 정보가 자동으로 포함됩니다.
- 동일한 요청 내에서 웹 검색을 다른 도구(함수 호출, 코드 실행, 스킬)와 결합하여 사용할 수 있습니다.
:::

### 기본 사용법 {#_basic_usage_2}

채팅 옵션에 `AnthropicWebSearchTool`을 추가하여 웹 검색을 활성화합니다.

```java
var webSearch = AnthropicWebSearchTool.builder().build();

ChatResponse response = chatModel.call(
    new Prompt("What is the latest released version of Spring AI?",
        AnthropicChatOptions.builder()
            .webSearchTool(webSearch)
            .build()));

String answer = response.getResult().getOutput().getText();
```

### 구성 옵션 {#_configuration_options}

| 옵션 | 설명 | 기본값 |
| --- | --- | --- |
| maxUses | 요청당 Claude가 수행할 수 있는 최대 웹 검색 횟수 | - |
| allowedDomains | 검색 결과를 지정된 도메인으로만 제한 | - |
| blockedDomains | 검색 결과에서 지정된 도메인을 제외 | - |
| userLocation | 결과 현지화를 위한 대략적인 사용자 위치 (도시, 국가, 지역, 표준 시간대) | - |

### 도메인 필터링 {#_domain_filtering}

검색 결과에서 특정 도메인을 제한하거나 제외할 수 있습니다.

```java
var webSearch = AnthropicWebSearchTool.builder()
    .allowedDomains(List.of("docs.spring.io", "github.com"))
    .blockedDomains(List.of("example.com"))
    .maxUses(5)
    .build();
```

### 사용자 위치 지정 {#_user_location}

검색 결과를 현지화하기 위해 대략적인 위치를 제공할 수 있습니다.

```java
var webSearch = AnthropicWebSearchTool.builder()
    .userLocation("San Francisco", "US", "California", "America/Los_Angeles")
    .build();
```

### 웹 검색 결과 접근하기 {#_accessing_web_search_results}

웹 검색 결과와 인용 정보는 응답 메타데이터에서 확인할 수 있습니다.

```java
ChatResponse response = chatModel.call(
    new Prompt("What happened in tech news today?",
        AnthropicChatOptions.builder()
            .webSearchTool(AnthropicWebSearchTool.builder().build())
            .build()));

// 웹 검색 결과 가져오기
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

// 웹 검색 인용 정보 가져오기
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

### Spring Boot 설정 {#_spring_boot_configuration}

`application.properties` 또는 `application.yml`을 통해 웹 검색을 설정할 수 있습니다.

```properties
spring.ai.anthropic.chat.web-search-tool.max-uses=5
spring.ai.anthropic.chat.web-search-tool.allowed-domains=docs.spring.io,github.com
spring.ai.anthropic.chat.web-search-tool.user-location.city=San Francisco
spring.ai.anthropic.chat.web-search-tool.user-location.country=US
```