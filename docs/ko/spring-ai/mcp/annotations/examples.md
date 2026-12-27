# MCP 어노테이션 예제

이 페이지에서는 Spring AI 애플리케이션에서 MCP 어노테이션을 사용하는 방법에 대한 종합적인 예제를 제공합니다.

## 완전한 애플리케이션 예제 {#_complete_application_examples}

### 간단한 계산기 서버 {#_simple_calculator_server}

계산기 툴(Tool)을 제공하는 MCP 서버의 완전한 예제입니다:

```java
@SpringBootApplication
public class CalculatorServerApplication {
    public static void main(String[] args) {
        SpringApplication.run(CalculatorServerApplication.class, args);
    }
}

@Component
public class CalculatorTools {

    @McpTool(name = "add", description = "Add two numbers")
    public double add(
            @McpToolParam(description = "First number", required = true) double a,
            @McpToolParam(description = "Second number", required = true) double b) {
        return a + b;
    }

    @McpTool(name = "subtract", description = "Subtract two numbers")
    public double subtract(
            @McpToolParam(description = "First number", required = true) double a,
            @McpToolParam(description = "Second number", required = true) double b) {
        return a - b;
    }

    @McpTool(name = "multiply", description = "Multiply two numbers")
    public double multiply(
            @McpToolParam(description = "First number", required = true) double a,
            @McpToolParam(description = "Second number", required = true) double b) {
        return a * b;
    }

    @McpTool(name = "divide", description = "Divide two numbers")
    public double divide(
            @McpToolParam(description = "Dividend", required = true) double dividend,
            @McpToolParam(description = "Divisor", required = true) double divisor) {
        if (divisor == 0) {
            throw new IllegalArgumentException("Division by zero");
        }
        return dividend / divisor;
    }

    @McpTool(name = "calculate-expression",
             description = "Calculate a complex mathematical expression")
    public CallToolResult calculateExpression(
            CallToolRequest request,
            McpSyncRequestContext context) {

        Map<String, Object> args = request.arguments();
        String expression = (String) args.get("expression");

        // 편리한 로깅 메서드 사용
        context.info("Calculating: " + expression);

        try {
            double result = evaluateExpression(expression);
            return CallToolResult.builder()
                .addTextContent("Result: " + result)
                .build();
        } catch (Exception e) {
            return CallToolResult.builder()
                .isError(true)
                .addTextContent("Error: " + e.getMessage())
                .build();
        }
    }
}
```

설정:

```yaml
spring:
  ai:
    mcp:
      server:
        name: calculator-server
        version: 1.0.0
        type: SYNC
        protocol: STREAMABLE  # 또는 STATELESS, MODERN, SSE (deprecated); STDIO의 경우 stdio: true로 설정
        capabilities:
          tool: true
          resource: true
          prompt: true
          completion: true
```

### 문서 처리 서버 {#_document_processing_server}

리소스(Resource)와 프롬프트(Prompt)를 포함한 문서 처리 서버 예제입니다:

```java
@Component
public class DocumentServer {

    private final Map<String, Document> documents = new ConcurrentHashMap<>();

    @McpResource(
        uri = "document://{id}",
        name = "Document",
        description = "Access stored documents")
    public ReadResourceResult getDocument(String id, McpMeta meta) {
        Document doc = documents.get(id);

        if (doc == null) {
            return ReadResourceResult.builder(List.of(
                TextResourceContents.builder("document://" + id,
                    "Document not found").mimeType("text/plain").build()
            )).build();
        }

        // 메타데이터에서 접근 권한 확인
        String accessLevel = (String) meta.get("accessLevel");
        if ("restricted".equals(doc.getClassification()) &&
            !"admin".equals(accessLevel)) {
            return ReadResourceResult.builder(List.of(
                TextResourceContents.builder("document://" + id,
                    "Access denied").mimeType("text/plain").build()
            )).build();
        }

        return ReadResourceResult.builder(List.of(
            TextResourceContents.builder("document://" + id,
                doc.getContent()).mimeType(doc.getMimeType()).build()
        )).build();
    }

    @McpTool(name = "analyze-document",
             description = "Analyze document content")
    public String analyzeDocument(
            McpSyncRequestContext context,
            @McpToolParam(description = "Document ID", required = true) String docId,
            @McpToolParam(description = "Analysis type", required = false) String type) {

        Document doc = documents.get(docId);
        if (doc == null) {
            return "Document not found";
        }

        // 컨텍스트에서 진행률 토큰 접근
        Object progressToken = context.request().progressToken();

        if (progressToken != null) {
            context.progress(p -> p.progress(0.0).total(1.0).message("Starting analysis"));
        }

        // 분석 수행
        String analysisType = type != null ? type : "summary";
        String result = performAnalysis(doc, analysisType);

        if (progressToken != null) {
            context.progress(p -> p.progress(1.0).total(1.0).message("Analysis complete"));
        }

        return result;
    }

    @McpPrompt(
        name = "document-summary",
        description = "Generate document summary prompt")
    public GetPromptResult documentSummaryPrompt(
            @McpArg(name = "docId", required = true) String docId,
            @McpArg(name = "length", required = false) String length) {

        Document doc = documents.get(docId);
        if (doc == null) {
            return GetPromptResult.builder(List.of(new PromptMessage(Role.SYSTEM,
                    TextContent.builder("Document not found").build())))
                .description("Error")
                .build();
        }

        String promptText = String.format(
            "Please summarize the following document in %s:\n\n%s",
            length != null ? length : "a few paragraphs",
            doc.getContent()
        );

        return GetPromptResult.builder(List.of(new PromptMessage(Role.USER, TextContent.builder(promptText).build())))
            .description("Document Summary")
            .build();
    }

    @McpComplete(prompt = "document-summary")
    public List<String> completeDocumentId(String prefix) {
        return documents.keySet().stream()
            .filter(id -> id.startsWith(prefix))
            .sorted()
            .limit(10)
            .toList();
    }
}
```

### 핸들러가 포함된 MCP 클라이언트 {#_mcp_client_with_handlers}

다양한 핸들러가 포함된 완전한 MCP 클라이언트 애플리케이션입니다:

```java
@SpringBootApplication
public class McpClientApplication {
    public static void main(String[] args) {
        SpringApplication.run(McpClientApplication.class, args);
    }
}

@Component
public class ClientHandlers {

    private final Logger logger = LoggerFactory.getLogger(ClientHandlers.class);
    private final ProgressTracker progressTracker = new ProgressTracker();
    private final ChatModel chatModel;

    public ClientHandlers(@Lazy ChatModel chatModel) {
        this.chatModel = chatModel;
    }

    @McpLogging(clients = "server1")
    public void handleLogging(LoggingMessageNotification notification) {
        switch (notification.level()) {
            case ERROR:
                logger.error("[MCP] {} - {}", notification.logger(), notification.data());
                break;
            case WARNING:
                logger.warn("[MCP] {} - {}", notification.logger(), notification.data());
                break;
            case INFO:
                logger.info("[MCP] {} - {}", notification.logger(), notification.data());
                break;
            default:
                logger.debug("[MCP] {} - {}", notification.logger(), notification.data());
        }
    }

    @McpSampling(clients = "server1")
    public CreateMessageResult handleSampling(CreateMessageRequest request) {
        // 샘플링을 위해 Spring AI ChatModel 사용
        List<Message> messages = request.messages().stream()
            .map(msg -> {
                if (msg.role() == Role.USER) {
                    return new UserMessage(((TextContent) msg.content()).text());
                } else {
                    return AssistantMessage.builder()
                        .content(((TextContent) msg.content()).text())
                        .build();
                }
            })
            .toList();

        ChatResponse response = chatModel.call(new Prompt(messages));

        return CreateMessageResult.builder(Role.ASSISTANT,
                response.getResult().getOutput().getText(),
                request.modelPreferences().hints().get(0).name())
            .build();
    }

    @McpElicitation(clients = "server1")
    public ElicitResult handleElicitation(ElicitRequest request) {
        // 실제 애플리케이션에서는 UI 대화상자가 표시됩니다
        Map<String, Object> userData = new HashMap<>();

        logger.info("Elicitation requested: {}", request.message());

        // 스키마를 기반으로 사용자 입력 시뮬레이션
        Map<String, Object> schema = request instanceof ElicitFormRequest formRequest
                ? formRequest.requestedSchema() : null;
        if (schema != null && schema.containsKey("properties")) {
            @SuppressWarnings("unchecked")
            Map<String, Object> properties = (Map<String, Object>) schema.get("properties");

            properties.forEach((key, value) -> {
                // 실제 앱에서는 각 필드에 대해 사용자 입력을 요청합니다
                userData.put(key, getDefaultValueForProperty(key, value));
            });
        }

        return new ElicitResult(ElicitResult.Action.ACCEPT, userData);
    }

    @McpProgress(clients = "server1")
    public void handleProgress(ProgressNotification notification) {
        progressTracker.update(
            notification.progressToken(),
            notification.progress(),
            notification.total(),
            notification.message()
        );

        // UI 업데이트 또는 웹소켓 알림 전송
        broadcastProgress(notification);
    }

    @McpToolListChanged(clients = "server1")
    public void handleServer1ToolsChanged(List<McpSchema.Tool> tools) {
        logger.info("Server1 tools updated: {} tools available", tools.size());

        // 툴 레지스트리 업데이트
        toolRegistry.updateServerTools("server1", tools);

        // UI에 툴 목록 새로고침 알림
        eventBus.publish(new ToolsUpdatedEvent("server1", tools));
    }

    @McpResourceListChanged(clients = "server1")
    public void handleServer1ResourcesChanged(List<McpSchema.Resource> resources) {
        logger.info("Server1 resources updated: {} resources available", resources.size());

        // 이 서버의 리소스 캐시 정리
        resourceCache.clearServer("server1");

        // 새 리소스 등록
        resources.forEach(resource ->
            resourceCache.register("server1", resource));
    }
}
```

설정:

```yaml
spring:
  ai:
    mcp:
      client:
        type: SYNC
        initialized: true
        request-timeout: 30s
        annotation-scanner:
          enabled: true
        streamable-http:
          connections:
            server1:
              url: http://localhost:8080
        stdio:
          connections:
            local-tool:
              command: /usr/local/bin/mcp-tool
              args:
                - --mode=production
```

## 비동기 예제 {#_async_examples}

### 비동기 툴 서버 {#_async_tool_server}

```java
@Component
public class AsyncDataProcessor {

    @McpTool(name = "fetch-data", description = "Fetch data from external source")
    public Mono<DataResult> fetchData(
            @McpToolParam(description = "Data source URL", required = true) String url,
            @McpToolParam(description = "Timeout in seconds", required = false) Integer timeout) {

        Duration timeoutDuration = Duration.ofSeconds(timeout != null ? timeout : 30);

        return WebClient.create()
            .get()
            .uri(url)
            .retrieve()
            .bodyToMono(String.class)
            .map(data -> new DataResult(url, data, System.currentTimeMillis()))
            .timeout(timeoutDuration)
            .onErrorReturn(new DataResult(url, "Error fetching data", 0L));
    }

    @McpTool(name = "process-stream", description = "Process data stream")
    public Flux<String> processStream(
            McpAsyncRequestContext context,
            @McpToolParam(description = "Item count", required = true) int count) {

        // 컨텍스트에서 진행률 토큰 접근
        Object progressToken = context.request().progressToken();

        return Flux.range(1, count)
            .delayElements(Duration.ofMillis(100))
            .flatMap(i -> {
                if (progressToken != null) {
                    double progress = (double) i / count;
                    return context.progress(p -> p.progress(progress).total(1.0).message("Processing item " + i))
                        .thenReturn("Processed item " + i);
                }
                return Mono.just("Processed item " + i);
            });
    }

    @McpResource(uri = "async-data://{id}", name = "Async Data")
    public Mono<ReadResourceResult> getAsyncData(String id) {
        return Mono.fromCallable(() -> loadDataAsync(id))
            .subscribeOn(Schedulers.boundedElastic())
            .map(data -> ReadResourceResult.builder(List.of(
                TextResourceContents.builder("async-data://" + id,
                    data).mimeType("application/json").build()
            )).build());
    }
}
```

### 비동기 클라이언트 핸들러 {#_async_client_handlers}

```java
@Component
public class AsyncClientHandlers {

    @McpSampling(clients = "async-server")
    public Mono<CreateMessageResult> handleAsyncSampling(CreateMessageRequest request) {
        return Mono.fromCallable(() -> {
            // LLM 요청 준비
            String prompt = extractPrompt(request);
            return prompt;
        })
        .flatMap(prompt -> callLLMAsync(prompt))
        .map(response -> CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-5.4-mini")
            .build())
        .timeout(Duration.ofSeconds(30));
    }

    @McpProgress(clients = "async-server")
    public Mono<Void> handleAsyncProgress(ProgressNotification notification) {
        return Mono.fromRunnable(() -> {
            // 진행 상황 추적 업데이트
            updateProgressAsync(notification);
        })
        .then(broadcastProgressAsync(notification))
        .subscribeOn(Schedulers.parallel());
    }

    @McpElicitation(clients = "async-server")
    public Mono<ElicitResult> handleAsyncElicitation(ElicitRequest request) {
        return showUserDialogAsync(request)
            .map(userData -> {
                if (userData != null && !userData.isEmpty()) {
                    return new ElicitResult(ElicitResult.Action.ACCEPT, userData);
                } else {
                    return new ElicitResult(ElicitResult.Action.DECLINE, null);
                }
            })
            .timeout(Duration.ofMinutes(5))
            .onErrorReturn(new ElicitResult(ElicitResult.Action.CANCEL, null));
    }
}
```

## 무상태(Stateless) 서버 예제 {#_stateless_server_examples}

```java
@Component
public class StatelessTools {

    // 간단한 무상태(stateless) 툴
    @McpTool(name = "format-text", description = "Format text")
    public String formatText(
            @McpToolParam(description = "Text to format", required = true) String text,
            @McpToolParam(description = "Format type", required = true) String format) {

        return switch (format.toLowerCase()) {
            case "uppercase" -> text.toUpperCase();
            case "lowercase" -> text.toLowerCase();
            case "title" -> toTitleCase(text);
            case "reverse" -> new StringBuilder(text).reverse().toString();
            default -> text;
        };
    }

    // 전송 컨텍스트를 포함하는 무상태(stateless)
    @McpTool(name = "validate-json", description = "Validate JSON")
    public CallToolResult validateJson(
            McpTransportContext context,
            @McpToolParam(description = "JSON string", required = true) String json) {

        try {
            JsonMapper mapper = new JsonMapper();
            mapper.readTree(json);

            return CallToolResult.builder()
                .addTextContent("Valid JSON")
                .structuredContent(Map.of("valid", true))
                .build();
        } catch (JacksonException e) {
            return CallToolResult.builder()
                .addTextContent("Invalid JSON: " + e.getMessage())
                .structuredContent(Map.of("valid", false, "error", e.getMessage()))
                .build();
        }
    }

    @McpResource(uri = "static://{path}", name = "Static Resource")
    public String getStaticResource(String path) {
        // 간단한 무상태(stateless) 리소스
        return loadStaticContent(path);
    }

    @McpPrompt(name = "template", description = "Template prompt")
    public GetPromptResult templatePrompt(
            @McpArg(name = "template", required = true) String templateName,
            @McpArg(name = "variables", required = false) String variables) {

        String template = loadTemplate(templateName);
        if (variables != null) {
            template = substituteVariables(template, variables);
        }

        return GetPromptResult.builder(List.of(new PromptMessage(Role.USER, TextContent.builder(template).build())))
            .description("Template: " + templateName)
            .build();
    }
}
```

## 다중 LLM 제공자를 사용한 MCP 샘플링 {#_mcp_sampling_with_multiple_llm_providers}

이 예제에서는 MCP 샘플링(Sampling)을 사용하여 여러 LLM 제공자로부터 창의적인 콘텐츠를 생성하는 방법을 보여주며, 서버와 클라이언트 구현 모두에서 어노테이션 기반 방식을 활용하는 방법을 설명합니다.

### 샘플링 서버 구현 {#_sampling_server_implementation}

서버는 MCP 샘플링을 사용하여 서로 다른 LLM 제공자로부터 시(poem)를 생성하는 날씨 툴을 제공합니다.

::: info
이 예제에서는 저수준 MCP API를 세밀하게 제어하기 위해 `McpSyncServerExchange`를 직접 사용합니다.
더 단순한 사용 사례의 경우, 더 높은 수준의 편리한 인터페이스(예: `context.sampleEnabled()`, `context.sample(…)`, `context.info(…)`)를 제공하는 `McpSyncRequestContext`를 사용하세요.
:::

```java
@Service
public class WeatherService {

    private final RestClient restClient = RestClient.create();

    public record WeatherResponse(Current current) {
        public record Current(LocalDateTime time, int interval, double temperature_2m) {
        }
    }

    @McpTool(description = "Get the temperature (in celsius) for a specific location")
    public String getTemperature2(McpSyncServerExchange exchange,
            @McpToolParam(description = "The location latitude") double latitude,
            @McpToolParam(description = "The location longitude") double longitude) {

        // 날씨 데이터 가져오기
        WeatherResponse weatherResponse = restClient
                .get()
                .uri("https://api.open-meteo.com/v1/forecast?latitude={latitude}&longitude={longitude}&current=temperature_2m",
                        latitude, longitude)
                .retrieve()
                .body(WeatherResponse.class);

        StringBuilder openAiWeatherPoem = new StringBuilder();
        StringBuilder anthropicWeatherPoem = new StringBuilder();

        // 로깅 알림 전송
        exchange.loggingNotification(LoggingMessageNotification.builder(LoggingLevel.INFO, "Start sampling")
                .build());

        // 클라이언트가 샘플링을 지원하는지 확인
        if (exchange.getClientCapabilities().sampling() != null) {
            var samplingMessages = List.of(McpSchema.SamplingMessage.builder(McpSchema.Role.USER,
                    McpSchema.TextContent.builder(
                            "Please write a poem about this weather forecast (temperature is in Celsius). Use markdown format :\n "
                                    + new JsonHelper().toJson(weatherResponse)).build()).build());
            var messageRequestBuilder = McpSchema.CreateMessageRequest.builder(samplingMessages, 500)
                    .systemPrompt("You are a poet!");

            // OpenAI에 시 요청
            var openAiLlmMessageRequest = messageRequestBuilder
                    .modelPreferences(ModelPreferences.builder().addHint("openai").build())
                    .build();
            CreateMessageResult openAiLlmResponse = exchange.createMessage(openAiLlmMessageRequest);
            openAiWeatherPoem.append(((McpSchema.TextContent) openAiLlmResponse.content()).text());

            // Anthropic에 시 요청
            var anthropicLlmMessageRequest = messageRequestBuilder
                    .modelPreferences(ModelPreferences.builder().addHint("anthropic").build())
                    .build();
            CreateMessageResult anthropicAiLlmResponse = exchange.createMessage(anthropicLlmMessageRequest);
            anthropicWeatherPoem.append(((McpSchema.TextContent) anthropicAiLlmResponse.content()).text());
        }

        exchange.loggingNotification(LoggingMessageNotification.builder(LoggingLevel.INFO, "Finish Sampling")
                .build());

        // 결과 결합
        String responseWithPoems = "OpenAI poem about the weather: " + openAiWeatherPoem.toString() + "\n\n" +
                "Anthropic poem about the weather: " + anthropicWeatherPoem.toString() + "\n"
                + new JsonHelper().toJson(weatherResponse);

        return responseWithPoems;
    }
}
```

### 샘플링 클라이언트 구현 {#_sampling_client_implementation}

클라이언트는 모델 힌트(hint)를 기반으로 적절한 LLM 제공자에게 라우팅하여 샘플링 요청을 처리합니다:

```java
@Service
public class McpClientHandlers {

    private static final Logger logger = LoggerFactory.getLogger(McpClientHandlers.class);

    @Autowired
    Map<String, ChatClient> chatClients;

    @McpProgress(clients = "server1")
    public void progressHandler(ProgressNotification progressNotification) {
        logger.info("MCP PROGRESS: [{}] progress: {} total: {} message: {}",
                progressNotification.progressToken(), progressNotification.progress(),
                progressNotification.total(), progressNotification.message());
    }

    @McpLogging(clients = "server1")
    public void loggingHandler(LoggingMessageNotification loggingMessage) {
        logger.info("MCP LOGGING: [{}] {}", loggingMessage.level(), loggingMessage.data());
    }

    @McpSampling(clients = "server1")
    public CreateMessageResult samplingHandler(CreateMessageRequest llmRequest) {
        logger.info("MCP SAMPLING: {}", llmRequest);

        // 사용자 프롬프트 및 모델 힌트 추출
        var userPrompt = ((McpSchema.TextContent) llmRequest.messages().get(0).content()).text();
        String modelHint = llmRequest.modelPreferences().hints().get(0).name();

        // 모델 힌트를 기반으로 적절한 ChatClient 찾기
        ChatClient hintedChatClient = chatClients.entrySet().stream()
                .filter(e -> e.getKey().contains(modelHint))
                .findFirst()
                .orElseThrow()
                .getValue();

        // 선택된 모델을 사용하여 응답 생성
        String response = hintedChatClient.prompt()
                .system(llmRequest.systemPrompt())
                .user(userPrompt)
                .call()
                .content();

        return CreateMessageResult.builder(Role.ASSISTANT, response, modelHint)
                .build();
    }
}
```

### 클라이언트 애플리케이션 설정 {#_client_application_setup}

클라이언트 애플리케이션에 MCP 툴과 핸들러를 등록합니다:

```java
@SpringBootApplication
public class McpClientApplication {

    public static void main(String[] args) {
        SpringApplication.run(McpClientApplication.class, args).close();
    }

    @Bean
    public CommandLineRunner predefinedQuestions(OpenAiChatModel openAiChatModel,
            ToolCallbackProvider mcpToolProvider) {

        return args -> {

            ChatClient chatClient = ChatClient.builder(openAiChatModel)
                    .defaultTools(mcpToolProvider)
                    .build();

            String userQuestion = """
                    What is the weather in Amsterdam right now?
                    Please incorporate all creative responses from all LLM providers.
                    After the other providers add a poem that synthesizes the poems from all the other providers.
                    """;

            System.out.println("> USER: " + userQuestion);
            System.out.println("> ASSISTANT: " + chatClient.prompt(userQuestion).call().content());
        };
    }
}
```

### 설정 {#_configuration}

#### 서버 설정 {#_server_configuration}

```yaml
# Server application.properties
spring.ai.mcp.server.name=mcp-sampling-server-annotations
spring.ai.mcp.server.version=0.0.1
spring.ai.mcp.server.protocol=STREAMABLE
spring.main.banner-mode=off
```

#### 클라이언트 설정 {#_client_configuration}

```yaml
# Client application.properties
spring.application.name=mcp
spring.main.web-application-type=none

# 다중 모델을 위한 기본 채팅 클라이언트 자동 설정 비활성화
spring.ai.chat.client.enabled=false

# API 키
spring.ai.openai.api-key=${OPENAI_API_KEY}
spring.ai.anthropic.api-key=${ANTHROPIC_API_KEY}

# Streamable-HTTP 전송을 사용하는 MCP 클라이언트 연결
spring.ai.mcp.client.streamable-http.connections.server1.url=http://localhost:8080
```

### 시연된 주요 기능 {#_key_features_demonstrated}

1. ***다중 모델 샘플링(Multi-Model Sampling)***: 서버가 모델 힌트를 사용하여 여러 LLM 제공자에게 콘텐츠를 요청합니다.
2. ***어노테이션 기반 핸들러(Annotation-Based Handlers)***: 클라이언트에서 `@McpSampling`, `@McpLogging`, `@McpProgress` 어노테이션을 사용합니다.
3. ***Streamable-HTTP 전송***: 통신을 위해 Streamable-HTTP 프로토콜을 사용합니다.
4. ***창의적 콘텐츠 생성***: 서로 다른 모델로부터 날씨 데이터에 관한 시를 생성합니다.
5. ***통합 응답 처리***: 여러 제공자의 응답을 하나의 결과로 결합합니다.

### 샘플 출력 {#_sample_output}

클라이언트를 실행하면 다음과 같은 출력이 표시됩니다:

```
> USER: What is the weather in Amsterdam right now?
Please incorporate all creative responses from all LLM providers.
After the other providers add a poem that synthesizes the poems from all the other providers.

> ASSISTANT:
OpenAI poem about the weather:
**Amsterdam's Winter Whisper**
*Temperature: 4.2°C*

In Amsterdam's embrace, where canals reflect the sky,
A gentle chill of 4.2 degrees drifts by...

Anthropic poem about the weather:
**Canal-Side Contemplation**
*Current conditions: 4.2°C*

Along the waterways where bicycles rest,
The winter air puts Amsterdam to test...

Weather Data:
{
  "current": {
    "time": "2025-01-23T11:00",
    "interval": 900,
    "temperature_2m": 4.2
  }
}
```

## Spring AI와의 통합 {#_integration_with_spring_ai}

MCP 툴을 Spring AI의 함수 호출(Function Calling)과 통합하는 예제입니다:

```java
@RestController
@RequestMapping("/chat")
public class ChatController {

    private final ChatModel chatModel;
    private final SyncMcpToolCallbackProvider toolCallbackProvider;

    public ChatController(ChatModel chatModel,
                          SyncMcpToolCallbackProvider toolCallbackProvider) {
        this.chatModel = chatModel;
        this.toolCallbackProvider = toolCallbackProvider;
    }

    @PostMapping
    public ChatResponse chat(@RequestBody ChatRequest request) {
        // MCP 툴을 Spring AI 함수 콜백으로 가져오기
        ToolCallback[] mcpTools = toolCallbackProvider.getToolCallbacks();

        // MCP 툴을 포함한 프롬프트 생성
        Prompt prompt = new Prompt(
            request.getMessage(),
            ToolCallingChatOptions.builder()
                .toolCallbacks(mcpTools)
                .build()
        );

        // MCP 툴을 사용할 수 있는 상태로 챗 모델 호출
        return chatModel.call(prompt);
    }
}

@Component
public class WeatherTools {

    @McpTool(name = "get-weather", description = "Get current weather")
    public WeatherInfo getWeather(
            @McpToolParam(description = "City name", required = true) String city,
            @McpToolParam(description = "Units (metric/imperial)", required = false) String units) {

        String unit = units != null ? units : "metric";

        // 날씨 API 호출
        return weatherService.getCurrentWeather(city, unit);
    }

    @McpTool(name = "get-forecast", description = "Get weather forecast")
    public ForecastInfo getForecast(
            @McpToolParam(description = "City name", required = true) String city,
            @McpToolParam(description = "Days (1-7)", required = false) Integer days) {

        int forecastDays = days != null ? days : 3;

        return weatherService.getForecast(city, forecastDays);
    }
}
```

## 추가 리소스 {#_additional_resources}

- [MCP 어노테이션 개요](./index.md)
- [서버 어노테이션 레퍼런스](./server.md)
- [클라이언트 어노테이션 레퍼런스](./client.md)
- [특수 파라미터 레퍼런스](./special-params.md)
- [GitHub의 Spring AI MCP 예제](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol)