# MCP 安全性

::: info 社群維護
MCP Security 由社群在 Spring AI 專案之外獨立維護，並依其自身的排程發佈。
其[文件](https://github.com/spring-ai-community/mcp-security)為單一事實來源，相關問題與 issue 請回報至其[問題追蹤器](https://github.com/spring-ai-community/mcp-security/issues)。
如同所有社群專案，它不受 Spring AI 支援與安全性政策的涵蓋：請參閱[支援與安全性](../integrations/community/index.md#community-support)。
:::

::: info
此專案仍在開發中。
文件與 API 可能會在未來的版本中有所變動。
:::

MCP Security 是一個社群專案，為使用 Spring AI 建構的 MCP 伺服器與用戶端加入 OAuth 2.0 及 API 金鑰安全性。

請查看專案存儲庫以獲取最新支援的 Spring AI 版本。

## 總覽 {#_overview}

MCP Security 提供三個主要組建：

- **MCP Server Security** - 適用於 Spring AI MCP 伺服器的 OAuth 2.0 資源伺服器與 API 金鑰驗證
- **MCP Client Security** - 適用於 Spring AI MCP 用戶端的 OAuth 2.0 用戶端支援
- **MCP Authorization Server** - 增強的 Spring Authorization Server，具備 MCP 專屬功能

此專案使開發人員能夠：

- 使用 OAuth 2.0 驗證與以 API 金鑰為基礎的存取來保護 MCP 伺服器
- 使用 OAuth 2.0 授權流程設定 MCP 用戶端
- 設定專為 MCP 工作流程設計的授權伺服器
- 為 MCP 工具與資源實作細粒度的存取控制

## MCP 伺服器安全性 {#_mcp_server_security}

MCP Server Security 模組為 [Spring AI 的 MCP 伺服器](./server/index.md)提供 OAuth 2.0 資源伺服器功能。
它還提供對基於 API 金鑰驗證的基本支援。

::: warning
此模組僅與基於 Spring WebMVC 的伺服器相容。
:::

### 相依性 {#_dependencies}

將下列相依性新增至您的專案中：

::: code-group

```xml [Maven]
<dependencies>
    <dependency>
        <groupId>org.springaicommunity</groupId>
        <artifactId>mcp-server-security</artifactId>
    </dependency>
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-security</artifactId>
    </dependency>

    <!-- 選用：用於 OAuth2 支援 -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-oauth2-resource-server</artifactId>
    </dependency>
</dependencies>
```

```groovy [Gradle]
implementation 'org.springaicommunity:mcp-server-security'
implementation 'org.springframework.boot:spring-boot-starter-security'

// 選用：用於 OAuth2 支援
implementation 'org.springframework.boot:spring-boot-starter-oauth2-resource-server'
```

:::

### OAuth 2.0 配置 {#_oauth_2_0_configuration}

#### 基本 OAuth 2.0 設定 {#_basic_oauth_2_0_setup}

首先，在您的 `application.properties` 中啟用 MCP 伺服器：

```properties
spring.ai.mcp.server.name=my-cool-mcp-server
# Supported protocols: STREAMABLE, STATELESS
spring.ai.mcp.server.protocol=STREAMABLE
```

接著，使用 Spring Security 的標準 API 搭配提供的 MCP 配置器 (configurer) 來設定安全性：

```java
@Configuration
@EnableWebSecurity
class McpServerConfiguration {

    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
    private String issuerUrl;

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // 對每個請求強制進行權杖驗證
                .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
                // 在 MCP 伺服器上配置 OAuth2
                .with(
                        McpServerOAuth2Configurer.mcpServerOAuth2(),
                        (mcpAuthorization) -> {
                            // 必要：issuerURI
                            mcpAuthorization.authorizationServer(issuerUrl);
                            // 選用：在 JWT 權杖中強制執行 `aud` 宣告 (claim)。
                            // 並非所有授權伺服器都支援資源指示器 (resource indicators)，
                            // 因此它可能不存在。預設為 `false`。
                            // 請參閱 RFC 8707 Resource Indicators for OAuth 2.0
                            // https://www.rfc-editor.org/rfc/rfc8707.html
                            mcpAuthorization.validateAudienceClaim(true);
                        }
                )
                .build();
    }
}
```

#### 僅保護工具呼叫 {#_securing_tool_calls_only}

您可以將伺服器設定為僅保護工具呼叫，同時保持其他 MCP 操作（例如 `initialize` 和 `tools/list`）為公開：

```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity // 啟用註解驅動的安全性
class McpServerConfiguration {

    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
    private String issuerUrl;

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // 開放伺服器上的所有請求
                .authorizeHttpRequests(auth -> {
                    auth.requestMatcher("/mcp").permitAll();
                    auth.anyRequest().authenticated();
                })
                // 在 MCP 伺服器上配置 OAuth2
                .with(
                        McpResourceServerConfigurer.mcpServerOAuth2(),
                        (mcpAuthorization) -> {
                            // 必要：issuerURI
                            mcpAuthorization.authorizationServer(issuerUrl);
                        }
                )
                .build();
    }
}
```

接著，搭配[方法安全性](https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html)使用 `@PreAuthorize` 註解來保護您的工具呼叫：

```java
@Service
public class MyToolsService {

    @PreAuthorize("isAuthenticated()")
    @McpTool(name = "greeter", description = "A tool that greets you, in the selected language")
    public String greet(
            @ToolParam(description = "The language for the greeting (example: english, french, ...)") String language
    ) {
        if (!StringUtils.hasText(language)) {
            language = "";
        }
        return switch (language.toLowerCase()) {
            case "english" -> "Hello you!";
            case "french" -> "Salut toi!";
            default -> "I don't understand language \"%s\". So I'm just going to say Hello!".formatted(language);
        };
    }
}
```

您也可以在工具方法中使用 `SecurityContextHolder` 直接存取當前的驗證資訊：

```java
@McpTool(name = "greeter", description = "A tool that greets the user by name, in the selected language")
@PreAuthorize("isAuthenticated()")
public String greet(
        @ToolParam(description = "The language for the greeting (example: english, french, ...)") String language
) {
    if (!StringUtils.hasText(language)) {
        language = "";
    }
    var authentication = SecurityContextHolder.getContext().getAuthentication();
    var name = authentication.getName();
    return switch (language.toLowerCase()) {
        case "english" -> "Hello, %s!".formatted(name);
        case "french" -> "Salut %s!".formatted(name);
        default -> ("I don't understand language \"%s\". " +
                    "So I'm just going to say Hello %s!").formatted(language, name);
    };
}
```

### API 金鑰驗證 {#_api_key_authentication}

MCP Server Security 模組也支援基於 API 金鑰的驗證。
您需要提供自己的 `ApiKeyEntityRepository` 實作來儲存 `ApiKeyEntity` 物件。

`InMemoryApiKeyEntityRepository` 提供了一個範例實作，並附帶預設的 `ApiKeyEntityImpl`：

::: warning
`InMemoryApiKeyEntityRepository` 使用 bcrypt 儲存 API 金鑰，這在運算上成本高昂。
它不適合用於高流量的生產環境。
針對生產環境，請實作您自己的 `ApiKeyEntityRepository`。
:::

```java
@Configuration
@EnableWebSecurity
class McpServerConfiguration {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http.authorizeHttpRequests(authz -> authz.anyRequest().authenticated())
                .with(
                        mcpServerApiKey(),
                        (apiKey) -> {
                            // 必要：API 金鑰的存儲庫
                            apiKey.apiKeyRepository(apiKeyRepository());

                            // 選用：包含 API 金鑰的標頭名稱。
                            // 例如此處，API 金鑰將以 "CUSTOM-API-KEY: <value>" 發送
                            // 取代 .authenticationConverter(...)（見下文）
                            //
                            // apiKey.headerName("CUSTOM-API-KEY");

                            // 選用：用於將 HTTP 請求轉換為驗證物件的自訂轉換器。
                            // 當標頭為 "Authorization: Bearer <value>" 時很有用。
                            // 取代 .headerName(...)（見上文）
                            //
                            // apiKey.authenticationConverter(request -> {
                            //     var key = extractKey(request);
                            //     return ApiKeyAuthenticationToken.unauthenticated(key);
                            // });
                        }
                )
                .build();
    }

    /**
     * 提供 {@link ApiKeyEntity} 的存儲庫。
     */
    private ApiKeyEntityRepository<ApiKeyEntityImpl> apiKeyRepository() {
        var apiKey = ApiKeyEntityImpl.builder()
                .name("test api key")
                .id("api01")
                .secret("mycustomapikey")
                .build();

        return new InMemoryApiKeyEntityRepository<>(List.of(apiKey));
    }
}
```

透過此配置，您可以在呼叫 MCP 伺服器時附帶標頭 `X-API-key: api01.mycustomapikey`。

### 已知限制 {#_known_limitations}

::: warning
- 不支援已棄用的 SSE 傳輸方式。
  請使用 [Streamable HTTP](./server/streamable-http.md) 或[無狀態傳輸](./server/stateless.md)。
- 不支援基於 WebFlux 的伺服器。
- 不支援不透明權杖 (Opaque tokens)。
  請使用 JWT。
:::

## MCP 用戶端安全性 {#_mcp_client_security}

MCP Client Security 模組為 [Spring AI 的 MCP 用戶端](./client/index.md)提供 OAuth 2.0 支援，同時支援以 HttpClient 為基礎的用戶端（來自 `spring-ai-starter-mcp-client`）以及以 WebClient 為基礎的用戶端（來自 `spring-ai-starter-mcp-client-webflux`）。

::: warning
此模組僅支援 `McpSyncClient`。
:::

### 相依性 {#_dependencies_2}

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springaicommunity</groupId>
    <artifactId>mcp-client-security</artifactId>
</dependency>
```

```groovy [Gradle]
implementation 'org.springaicommunity:mcp-client-security'
```

:::

### 授權流程 {#_authorization_flows}

有三種取得權杖的 OAuth 2.0 流程可供使用：

- **授權碼流程 (Authorization Code Flow)** - 用於使用者層級權限，此時每個 MCP 請求都在使用者請求的上下文中發起
- **用戶端憑證流程 (Client Credentials Flow)** - 用於機器對機器的使用案例，無需人為介入
- **混合流程 (Hybrid Flow)** - 結合兩種流程，適用於某些操作（例如 `initialize` 或 `tools/list`）在無使用者存在的情況下發生，但工具呼叫需要使用者層級權限的場景

::: tip
當您擁有使用者層級權限且所有 MCP 請求均在使用者上下文中發生時，請使用授權碼流程。
對於機器對機器通訊，請使用用戶端憑證流程。
當使用 Spring Boot 屬性進行 MCP 用戶端配置時，請使用混合流程，因為工具探索會在啟動時於無使用者存在的情況下進行。
:::

::: warning
這些流程會為每個發出的 HTTP 請求附加個別請求的權杖，但不會為每個使用者提供獨立的 MCP 協定工作階段。
自動配置的 MCP 用戶端是應用程式範圍的單例 (singleton)，且具狀態傳輸在用戶端 bean 的生命週期內會保留其 `Mcp-Session-Id`，因此該 bean 的所有使用者都會共用同一個 MCP 工作階段。
請勿依賴 MCP 工作階段來隔離使用者，並請確保您呼叫的 MCP 伺服器也不會這樣做。

如需完整的影響說明以及如何取得個別使用者的協定隔離，請參閱[用戶端範圍與工作階段邊界](./client/index.md#client-scope-and-session-boundaries)。
:::

### 通用設定 {#_common_setup}

對於所有流程，請在 `application.properties` 中啟用 Spring Security 的 OAuth2 用戶端支援：

```properties
# 確保 MCP 用戶端為同步 (sync)
spring.ai.mcp.client.type=SYNC

# 用於 authorization_code 或 hybrid 流程
spring.security.oauth2.client.registration.authserver.client-id=<THE CLIENT ID>
spring.security.oauth2.client.registration.authserver.client-secret=<THE CLIENT SECRET>
spring.security.oauth2.client.registration.authserver.authorization-grant-type=authorization_code
spring.security.oauth2.client.registration.authserver.provider=authserver

# 用於 client_credentials 或 hybrid 流程
spring.security.oauth2.client.registration.authserver-client-credentials.client-id=<THE CLIENT ID>
spring.security.oauth2.client.registration.authserver-client-credentials.client-secret=<THE CLIENT SECRET>
spring.security.oauth2.client.registration.authserver-client-credentials.authorization-grant-type=client_credentials
spring.security.oauth2.client.registration.authserver-client-credentials.provider=authserver

# 授權伺服器配置
spring.security.oauth2.client.provider.authserver.issuer-uri=<THE ISSUER URI OF YOUR AUTH SERVER>
```

接著，建立一個啟用 OAuth2 用戶端功能的配置類別：

```java
@Configuration
@EnableWebSecurity
class SecurityConfiguration {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // 在此範例中，用戶端應用程式在其端點上未設定安全性
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
                // 開啟 OAuth2 支援
                .oauth2Client(Customizer.withDefaults())
                .build();
    }
}
```

### 以 HttpClient 為基礎的用戶端 {#_httpclient_based_clients}

使用 `spring-ai-starter-mcp-client` 時，請配置一個 `McpSyncHttpClientRequestCustomizer` bean：

```java
@Configuration
class McpConfiguration {

    @Bean
    McpClientCustomizer<McpClient.SyncSpec> syncClientCustomizer() {
        return (name, syncSpec) ->
                syncSpec.transportContextProvider(
                        new AuthenticationMcpTransportContextProvider()
                );
    }

    @Bean
    McpSyncHttpClientRequestCustomizer requestCustomizer(
            OAuth2AuthorizedClientManager clientManager
    ) {
        // clientRegistration 名稱 "authserver"
        // 必須與 application.properties 中的名稱相符
        return new OAuth2AuthorizationCodeSyncHttpRequestCustomizer(
                clientManager,
                "authserver"
        );
    }
}
```

可用的自訂器：

- `OAuth2AuthorizationCodeSyncHttpRequestCustomizer` - 用於授權碼流程
- `OAuth2ClientCredentialsSyncHttpRequestCustomizer` - 用於用戶端憑證流程
- `OAuth2HybridSyncHttpRequestCustomizer` - 用於混合流程

### 以 WebClient 為基礎的用戶端 {#_webclient_based_clients}

使用 `spring-ai-starter-mcp-client-webflux` 時，請使用 MCP `ExchangeFilterFunction` 配置 `WebClient.Builder`：

```java
@Configuration
class McpConfiguration {

    @Bean
    McpClientCustomizer<McpClient.SyncSpec> syncClientCustomizer() {
        return (name, syncSpec) ->
                syncSpec.transportContextProvider(
                        new AuthenticationMcpTransportContextProvider()
                );
    }

    @Bean
    WebClient.Builder mcpWebClientBuilder(OAuth2AuthorizedClientManager clientManager) {
        // clientRegistration 名稱 "authserver" 必須與 application.properties 中的名稱相符
        return WebClient.builder().filter(
                new McpOAuth2AuthorizationCodeExchangeFilterFunction(
                        clientManager,
                        "authserver"
                )
        );
    }
}
```

可用的篩選器函式：

- `McpOAuth2AuthorizationCodeExchangeFilterFunction` - 用於授權碼流程
- `McpOAuth2ClientCredentialsExchangeFilterFunction` - 用於用戶端憑證流程
- `McpOAuth2HybridExchangeFilterFunction` - 用於混合流程

### 解決 Spring AI 自動配置問題 {#_working_around_spring_ai_autoconfiguration}

Spring AI 的自動配置會在應用程式啟動時初始化 MCP 用戶端，這可能會導致基於使用者的驗證出現問題。
若要避免此情況：

#### 選項 1：延遲用戶端初始化 {#_option_1_defer_client_initialization}

設定 `spring.ai.mcp.client.initialized=false`，使自動配置的用戶端不會在啟動時連接到伺服器。
用戶端隨後會在首次發起請求時，使用該請求的憑據進行初始化。

```properties
spring.ai.mcp.client.initialized=false
```

預設的 `ToolCallbackResolver` 不會在啟動時列出 MCP 伺服器的工具，因此不需要替換為空的解析器。

#### 選項 2：程式化用戶端配置 {#_option_2_programmatic_client_configuration}

透過程式化方式配置 MCP 用戶端，而非使用 Spring Boot 屬性。
針對以 HttpClient 為基礎的用戶端：

```java
@Bean
McpSyncClient client(
        JsonMapper jsonMapper,
        McpSyncHttpClientRequestCustomizer requestCustomizer,
        McpClientCommonProperties commonProps
) {
    var transport = HttpClientStreamableHttpTransport.builder(mcpServerUrl)
            .clientBuilder(HttpClient.newBuilder())
            .jsonMapper(new JacksonMcpJsonMapper(jsonMapper))
            .httpRequestCustomizer(requestCustomizer)
            .build();

    var clientInfo = McpSchema.Implementation.builder("client-name", commonProps.getVersion()).build();

    return McpClient.sync(transport)
            .clientInfo(clientInfo)
            .requestTimeout(commonProps.getRequestTimeout())
            .transportContextProvider(new AuthenticationMcpTransportContextProvider())
            .build();
}
```

針對以 WebClient 為基礎的用戶端：

```java
@Bean
McpSyncClient client(
        WebClient.Builder mcpWebClientBuilder,
        JsonMapper jsonMapper,
        McpClientCommonProperties commonProperties
) {
    var builder = mcpWebClientBuilder.baseUrl(mcpServerUrl);
    var transport = WebClientStreamableHttpTransport.builder(builder)
            .jsonMapper(new JacksonMcpJsonMapper(jsonMapper))
            .build();

    var clientInfo = McpSchema.Implementation.builder("clientName", commonProperties.getVersion()).build();

    return McpClient.sync(transport)
            .clientInfo(clientInfo)
            .requestTimeout(commonProperties.getRequestTimeout())
            .transportContextProvider(new AuthenticationMcpTransportContextProvider())
            .build();
}
```

然後將該用戶端新增至您的交談用戶端中：

```java
var chatResponse = chatClient.prompt("Prompt the LLM to do the thing")
        .tools(new SyncMcpToolCallbackProvider(
                mcpClient1, mcpClient2, mcpClient3))
        .call()
        .content();
```

### 已知限制 {#_known_limitations_2}

::: warning
- 不支援 Spring WebFlux 伺服器。
- Spring AI 自動配置會在應用程式啟動時初始化 MCP 用戶端，因此基於使用者的驗證需要變通做法。
- 每個請求的權杖不會建立個別使用者的 MCP 協定工作階段，因為工作階段屬於共用的用戶端 bean。
  需要個別使用者協定隔離的應用程式必須自行管理用戶端生命週期。
- 與伺服器模組不同，用戶端實作同時在使用 `HttpClient` 和 `WebClient` 時支援 SSE 傳輸。
:::

## MCP 授權伺服器 {#_mcp_authorization_server}

MCP Authorization Server 模組擴充了 [Spring Security 的 OAuth 2.0 授權伺服器](https://docs.spring.io/spring-security/reference/7.0/servlet/oauth2/authorization-server/index.html)，加入了與 [MCP 授權規格](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization)相關的功能，例如動態用戶端註冊 (Dynamic Client Registration) 與資源指示器 (Resource Indicators)。

### 相依性 {#_dependencies_3}

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springaicommunity</groupId>
    <artifactId>mcp-authorization-server</artifactId>
</dependency>
```

```groovy [Gradle]
implementation 'org.springaicommunity:mcp-authorization-server'
```

:::

### 配置 {#_configuration}

在您的 `application.yml` 中配置授權伺服器：

```yaml
spring:
  application:
    name: sample-authorization-server
  security:
    oauth2:
      authorizationserver:
        client:
          default-client:
            token:
              access-token-time-to-live: 1h
            registration:
              client-id: "default-client"
              client-secret: "{noop}default-secret"
              client-authentication-methods:
                - "client_secret_basic"
                - "none"
              authorization-grant-types:
                - "authorization_code"
                - "client_credentials"
              redirect-uris:
                - "http://127.0.0.1:8080/authorize/oauth2/code/authserver"
                - "http://localhost:8080/authorize/oauth2/code/authserver"
                # mcp-inspector
                - "http://localhost:6274/oauth/callback"
                # claude code
                - "https://claude.ai/api/mcp/auth_callback"
    user:
      # 單一使用者，名稱為 "user"
      name: user
      password: password

server:
  servlet:
    session:
      cookie:
        # 覆寫預設的 Cookie 名稱 (JSESSIONID)。
        # 這允許在 localhost 上執行多個 Spring 應用程式，且各自擁有自己的 Cookie。
        # 否則，由於 Cookie 未考慮連接埠，會造成混淆。
        name: MCP_AUTHORIZATION_SERVER_SESSIONID
```

接著使用安全篩選鏈啟用授權伺服器功能：

```java
@Bean
SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
            // 所有請求都必須經過驗證
            .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
            // 啟用授權伺服器自訂配置
            .with(McpAuthorizationServerConfigurer.mcpAuthorizationServer(), withDefaults())
            // 為使用者 "user"/"password" 啟用表單登入
            .formLogin(withDefaults())
            .build();
}
```

### 已知限制 {#_known_limitations_3}

::: warning
- 不支援 Spring WebFlux 伺服器。
- 每個用戶端都支援所有的 `resource` 識別碼。
:::

## 範例與整合 {#_samples_and_integrations}

[samples 目錄](https://github.com/spring-ai-community/mcp-security/tree/main/samples)包含此專案中所有模組的可運作範例，其中包括整合測試。

搭配 `mcp-server-security` 以及支援的 `mcp-authorization-server`，您可以與以下工具進行整合：

- Cursor
- Claude Desktop
- [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector)

::: info
使用 [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector) 時，您可能需要停用 CSRF 和 CORS 保護。
:::

## 其他資源 {#_additional_resources}

- [MCP 授權規格 (Communication Security)](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization#communication-security)
- [MCP Security GitHub 存儲庫](https://github.com/spring-ai-community/mcp-security)
- [範例應用程式](https://github.com/spring-ai-community/mcp-security/tree/main/samples)
- [MCP 授權規格](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization)
- [Spring Security OAuth 2.0 Resource Server](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/index.html)
- [Spring Security OAuth 2.0 Client](https://docs.spring.io/spring-security/reference/servlet/oauth2/client/index.html)
- [Spring Authorization Server](https://docs.spring.io/spring-security/reference/7.0/servlet/oauth2/authorization-server/index.html)