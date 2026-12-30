# MCP Security

::: info 社区维护
MCP Security 由社区维护，独立于 Spring AI 项目，并按其自身的计划发布。
其[文档](https://github.com/spring-ai-community/mcp-security)是权威来源，疑问与问题请提交至其[问题跟踪器](https://github.com/spring-ai-community/mcp-security/issues)。
与所有社区项目一样，它不受 Spring AI 支持与安全策略的保护：请参阅[支持与安全](../integrations/community/index.md#community-support)。
:::

::: info
该项目仍在开发中。
文档和 API 可能会在未来的版本中发生变化。
:::

MCP Security 是一个社区项目，为使用 Spring AI 构建的 MCP 服务器和客户端添加了 OAuth 2.0 和 API 密钥安全性。

请查看项目仓库以获取最新支持的 Spring AI 版本。

## 概述 {#_overview}

MCP Security 提供了三个主要组件：

- **MCP Server Security** - 适用于 Spring AI MCP 服务器的 OAuth 2.0 资源服务器和 API 密钥身份验证
- **MCP Client Security** - 适用于 Spring AI MCP 客户端的 OAuth 2.0 客户端支持
- **MCP Authorization Server** - 增强型 Spring Authorization Server，具有 MCP 专属功能

该项目使开发者能够：

- 使用 OAuth 2.0 身份验证和基于 API 密钥的访问来保护 MCP 服务器的安全
- 为 MCP 客户端配置 OAuth 2.0 授权流程
- 搭建专为 MCP 工作流设计的授权服务器
- 为 MCP 工具和资源实现细粒度的访问控制

## MCP Server Security {#_mcp_server_security}

MCP Server Security 模块为 [Spring AI 的 MCP 服务器](./server/index.md)提供 OAuth 2.0 资源服务器功能。
它还提供了对基于 API 密钥的身份验证的基础支持。

::: warning
此模块仅兼容基于 Spring WebMVC 的服务器。
:::

### 依赖项 {#_dependencies}

将以下依赖项添加到你的项目中：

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

    <!-- 可选：用于 OAuth2 支持 -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-oauth2-resource-server</artifactId>
    </dependency>
</dependencies>
```

```groovy [Gradle]
implementation 'org.springaicommunity:mcp-server-security'
implementation 'org.springframework.boot:spring-boot-starter-security'

// 可选：用于 OAuth2 支持
implementation 'org.springframework.boot:spring-boot-starter-oauth2-resource-server'
```

:::

### OAuth 2.0 配置 {#_oauth_2_0_configuration}

#### 基础 OAuth 2.0 设置 {#_basic_oauth_2_0_setup}

首先，在你的 `application.properties` 中启用 MCP 服务器：

```properties
spring.ai.mcp.server.name=my-cool-mcp-server
# 支持的协议：STREAMABLE、STATELESS
spring.ai.mcp.server.protocol=STREAMABLE
```

然后，使用 Spring Security 的标准 API 并配合提供的 MCP 配置器来配置安全性：

```java
@Configuration
@EnableWebSecurity
class McpServerConfiguration {

    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
    private String issuerUrl;

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // 对每个请求强制执行令牌身份验证
                .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
                // 在 MCP 服务器上配置 OAuth2
                .with(
                        McpServerOAuth2Configurer.mcpServerOAuth2(),
                        (mcpAuthorization) -> {
                            // 必选：issuerURI
                            mcpAuthorization.authorizationServer(issuerUrl);
                            // 可选：强制验证 JWT 令牌中的 `aud` 声明。
                            // 并非所有授权服务器都支持资源指示符，
                            // 因此可能不存在。默认值为 `false`。
                            // 请参阅 RFC 8707 Resource Indicators for OAuth 2.0
                            // https://www.rfc-editor.org/rfc/rfc8707.html
                            mcpAuthorization.validateAudienceClaim(true);
                        }
                )
                .build();
    }
}
```

#### 仅保护工具调用 {#_securing_tool_calls_only}

你可以将服务器配置为仅保护工具调用，而将其他 MCP 操作（例如 `initialize` 和 `tools/list`）保持公开：

```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity // 启用注解驱动的安全控制
class McpServerConfiguration {

    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
    private String issuerUrl;

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // 开放服务器上的每个请求
                .authorizeHttpRequests(auth -> {
                    auth.requestMatcher("/mcp").permitAll();
                    auth.anyRequest().authenticated();
                })
                // 在 MCP 服务器上配置 OAuth2
                .with(
                        McpResourceServerConfigurer.mcpServerOAuth2(),
                        (mcpAuthorization) -> {
                            // 必选：issuerURI
                            mcpAuthorization.authorizationServer(issuerUrl);
                        }
                )
                .build();
    }
}
```

然后，使用带有[方法安全性](https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html)的 `@PreAuthorize` 注解来保护你的工具调用：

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

你还可以使用 `SecurityContextHolder` 直接在工具方法中访问当前的身份验证信息：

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

### API 密钥身份验证 {#_api_key_authentication}

MCP Server Security 模块还支持基于 API 密钥的身份验证。
你需要提供自己的 `ApiKeyEntityRepository` 实现以存储 `ApiKeyEntity` 对象。

`InMemoryApiKeyEntityRepository` 提供了一个示例实现，并带有默认的 `ApiKeyEntityImpl`：

::: warning
`InMemoryApiKeyEntityRepository` 使用 bcrypt 来存储 API 密钥，计算开销较大。
它不适用于高流量的生产环境。
对于生产环境，请实现你自己的 `ApiKeyEntityRepository`。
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
                            // 必选：API 密钥仓库
                            apiKey.apiKeyRepository(apiKeyRepository());

                            // 可选：包含 API 密钥的标头名称。
                            // 例如在这里，API 密钥将通过 "CUSTOM-API-KEY: <value>" 发送
                            // 替换 .authenticationConverter(...)（见下文）
                            //
                            // apiKey.headerName("CUSTOM-API-KEY");

                            // 可选：用于将 HTTP 请求转换为身份验证对象的自定义转换器。
                            // 当标头为 "Authorization: Bearer <value>" 时很有用。
                            // 替换 .headerName(...)（见上文）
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
     * 提供 {@link ApiKeyEntity} 的仓库。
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

完成此配置后，你可以使用标头 `X-API-key: api01.mycustomapikey` 调用你的 MCP 服务器。

### 已知限制 {#_known_limitations}

::: warning
- 不支持已弃用的 SSE 传输。
  请使用[可流式传输的 HTTP](./server/streamable-http.md)或[无状态传输](./server/stateless.md)。
- 不支持基于 WebFlux 的服务器。
- 不支持不透明令牌。
  请使用 JWT。
:::

## MCP Client Security {#_mcp_client_security}

MCP Client Security 模块为 [Spring AI 的 MCP 客户端](./client/index.md)提供 OAuth 2.0 支持，同时支持基于 HttpClient 的客户端（来自 `spring-ai-starter-mcp-client`）和基于 WebClient 的客户端（来自 `spring-ai-starter-mcp-client-webflux`）。

::: warning
此模块仅支持 `McpSyncClient`。
:::

### 依赖项 {#_dependencies_2}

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

### 授权流程 {#_authorization_flows}

有三种 OAuth 2.0 流程可用于获取令牌：

- **授权码流程（Authorization Code Flow）** - 适用于用户级权限，其中每个 MCP 请求都在用户请求的上下文中发起
- **客户端凭据流程（Client Credentials Flow）** - 适用于无需人工参与的机器对机器用例
- **混合流程（Hybrid Flow）** - 结合两种流程，适用于某些操作（如 `initialize` 或 `tools/list`）在没有用户参与的情况下发生，但工具调用需要用户级权限的场景

::: tip
当你拥有用户级权限且所有 MCP 请求都在用户上下文中发生时，请使用授权码流程。
对于机器对机器的通信，请使用客户端凭据。
当使用 Spring Boot 属性进行 MCP 客户端配置时，请使用混合流程，因为工具发现是在启动时在没有用户参与的情况下进行的。
:::

::: warning
这些流程会向每个发出的 HTTP 请求附加一个按请求生成的令牌，但它们不会为每个用户提供各自的 MCP 协议会话。
自动配置的 MCP 客户端是应用程序范围（application-scoped）的单例，并且有状态传输在其客户端 bean 的生命周期内保留其 `Mcp-Session-Id`，因此该 bean 的所有用户共享一个 MCP 会话。
不要依赖 MCP 会话来隔离用户，并确保你调用的 MCP 服务器也不依赖它进行隔离。

有关完整的具体影响以及如何实现按用户进行协议隔离，请参阅[客户端作用域与会话边界](./client/index.md#client-scope-and-session-boundaries)。
:::

### 通用设置 {#_common_setup}

对于所有流程，在 `application.properties` 中激活 Spring Security 的 OAuth2 客户端支持：

```properties
# 确保 MCP 客户端为同步客户端
spring.ai.mcp.client.type=SYNC

# 用于 authorization_code 或混合流程
spring.security.oauth2.client.registration.authserver.client-id=<THE CLIENT ID>
spring.security.oauth2.client.registration.authserver.client-secret=<THE CLIENT SECRET>
spring.security.oauth2.client.registration.authserver.authorization-grant-type=authorization_code
spring.security.oauth2.client.registration.authserver.provider=authserver

# 用于 client_credentials 或混合流程
spring.security.oauth2.client.registration.authserver-client-credentials.client-id=<THE CLIENT ID>
spring.security.oauth2.client.registration.authserver-client-credentials.client-secret=<THE CLIENT SECRET>
spring.security.oauth2.client.registration.authserver-client-credentials.authorization-grant-type=client_credentials
spring.security.oauth2.client.registration.authserver-client-credentials.provider=authserver

# 授权服务器配置
spring.security.oauth2.client.provider.authserver.issuer-uri=<THE ISSUER URI OF YOUR AUTH SERVER>
```

然后，创建一个激活 OAuth2 客户端功能的配置类：

```java
@Configuration
@EnableWebSecurity
class SecurityConfiguration {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // 在此示例中，客户端应用在其端点上未配置安全保护
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
                // 开启 OAuth2 支持
                .oauth2Client(Customizer.withDefaults())
                .build();
    }
}
```

### 基于 HttpClient 的客户端 {#_httpclient_based_clients}

使用 `spring-ai-starter-mcp-client` 时，配置一个 `McpSyncHttpClientRequestCustomizer` bean：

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
        // clientRegistration 名称 "authserver"
        // 必须与 application.properties 中的名称相匹配
        return new OAuth2AuthorizationCodeSyncHttpRequestCustomizer(
                clientManager,
                "authserver"
        );
    }
}
```

可用的定制器：

- `OAuth2AuthorizationCodeSyncHttpRequestCustomizer` - 适用于授权码流程
- `OAuth2ClientCredentialsSyncHttpRequestCustomizer` - 适用于客户端凭据流程
- `OAuth2HybridSyncHttpRequestCustomizer` - 适用于混合流程

### 基于 WebClient 的客户端 {#_webclient_based_clients}

使用 `spring-ai-starter-mcp-client-webflux` 时，配置带有 MCP `ExchangeFilterFunction` 的 `WebClient.Builder`：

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
        // clientRegistration 名称 "authserver" 必须与 application.properties 中的名称相匹配
        return WebClient.builder().filter(
                new McpOAuth2AuthorizationCodeExchangeFilterFunction(
                        clientManager,
                        "authserver"
                )
        );
    }
}
```

可用的过滤器函数：

- `McpOAuth2AuthorizationCodeExchangeFilterFunction` - 适用于授权码流程
- `McpOAuth2ClientCredentialsExchangeFilterFunction` - 适用于客户端凭据流程
- `McpOAuth2HybridExchangeFilterFunction` - 适用于混合流程

### 绕过 Spring AI 自动配置 {#_working_around_spring_ai_autoconfiguration}

Spring AI 的自动配置会在启动时初始化 MCP 客户端，这可能会导致基于用户的身份验证出现问题。
为避免此情况：

#### 方案 1：延迟客户端初始化 {#_option_1_defer_client_initialization}

将 `spring.ai.mcp.client.initialized` 设置为 `false`，这样自动配置的客户端就不会在启动时连接到服务器。
客户端将在其第一个请求时使用该请求的凭据进行初始化。

```properties
spring.ai.mcp.client.initialized=false
```

默认的 `ToolCallbackResolver` 不会在启动时列出 MCP 服务器的工具，因此无需将其替换为空的解析器。

#### 方案 2：以编程方式配置客户端 {#_option_2_programmatic_client_configuration}

以编程方式配置 MCP 客户端，而不是使用 Spring Boot 属性。
对于基于 HttpClient 的客户端：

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

对于基于 WebClient 的客户端：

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

然后将客户端添加到你的 ChatClient 中：

```java
var chatResponse = chatClient.prompt("Prompt the LLM to do the thing")
        .tools(new SyncMcpToolCallbackProvider(
                mcpClient1, mcpClient2, mcpClient3))
        .call()
        .content();
```

### 已知限制 {#_known_limitations_2}

::: warning
- 不支持 Spring WebFlux 服务器。
- Spring AI 自动配置在应用启动时初始化 MCP 客户端，需要针对基于用户的身份验证采用变通方案。
- 按请求生成的令牌不会创建按用户的 MCP 协议会话，因为会话属于共享的客户端 bean。
  需要按用户进行协议隔离的应用程序必须自行管理客户端生命周期。
- 与服务器模块不同，客户端实现对 `HttpClient` 和 `WebClient` 均支持 SSE 传输。
:::

## MCP Authorization Server {#_mcp_authorization_server}

MCP Authorization Server 模块通过与 [MCP 授权规范](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization)相关的特性（例如动态客户端注册和资源指示符）增强了 [Spring Security 的 OAuth 2.0 Authorization Server](https://docs.spring.io/spring-security/reference/7.0/servlet/oauth2/authorization-server/index.html)。

### 依赖项 {#_dependencies_3}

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

在你的 `application.yml` 中配置授权服务器：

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
      # 名为 "user" 的单个用户
      name: user
      password: password

server:
  servlet:
    session:
      cookie:
        # 替代默认的 Cookie 名称 (JSESSIONID)。
        # 这样可以在 localhost 上运行多个 Spring 应用，且它们各自拥有独立的 Cookie。
        # 否则，由于 Cookie 不考虑端口，它们会发生混淆。
        name: MCP_AUTHORIZATION_SERVER_SESSIONID
```

然后使用安全过滤器链激活授权服务器功能：

```java
@Bean
SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
            // 所有请求都必须经过身份验证
            .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
            // 启用授权服务器自定义项
            .with(McpAuthorizationServerConfigurer.mcpAuthorizationServer(), withDefaults())
            // 启用基于表单的登录，用于用户 "user"/"password"
            .formLogin(withDefaults())
            .build();
}
```

### 已知限制 {#_known_limitations_3}

::: warning
- 不支持 Spring WebFlux 服务器。
- 每个客户端都支持所有 `resource` 标识符。
:::

## 示例与集成 {#_samples_and_integrations}

[samples 目录](https://github.com/spring-ai-community/mcp-security/tree/main/samples)包含本项目所有模块的可运行示例，包括集成测试。

通过 `mcp-server-security` 以及支持的 `mcp-authorization-server`，你可以与以下工具进行集成：

- Cursor
- Claude Desktop
- [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector)

::: info
使用 [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector) 时，你可能需要禁用 CSRF 和 CORS 保护。
:::

## 附加资源 {#_additional_resources}

- [MCP Authorization 规范](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization#communication-security)
- [MCP Security GitHub 仓库](https://github.com/spring-ai-community/mcp-security)
- [示例应用程序](https://github.com/spring-ai-community/mcp-security/tree/main/samples)
- [MCP Authorization 规范](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization)
- [Spring Security OAuth 2.0 Resource Server](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/index.html)
- [Spring Security OAuth 2.0 Client](https://docs.spring.io/spring-security/reference/servlet/oauth2/client/index.html)
- [Spring Authorization Server](https://docs.spring.io/spring-security/reference/7.0/servlet/oauth2/authorization-server/index.html)