# MCP 安全

::: info
该内容仍在开发中。文档和 API 可能会在未来版本中发生变更。
:::

Spring AI MCP Security 模块为 Spring AI 中的模型上下文协议 (Model Context Protocol, MCP) 实现提供了全面的 OAuth 2.0 和基于 API 密钥的安全支持。这个由社区驱动的项目使开发者能够利用行业标准的认证与授权机制来保护 MCP 服务器和客户端的安全。

::: info
该模块是 [spring-ai-community/mcp-security](https://github.com/spring-ai-community/mcp-security) 项目的一部分。
这是一个社区驱动的项目，尚未得到 Spring AI 或 MCP 项目的官方背书。
请查看项目仓库以获取最新支持的 Spring AI 版本。
:::

## 概述 {#_overview}

MCP Security 模块包含三大主要组件：

- **MCP 服务器安全 (MCP Server Security)** - 针对 Spring AI MCP 服务器的 OAuth 2.0 资源服务器与 API 密钥认证
- **MCP 客户端安全 (MCP Client Security)** - 针对 Spring AI MCP 客户端的 OAuth 2.0 客户端支持
- **MCP 授权服务器 (MCP Authorization Server)** - 具备 MCP 专属功能的增强型 Spring Authorization Server

该项目使开发者能够：

- 通过 OAuth 2.0 认证和基于 API 密钥的访问来保护 MCP 服务器
- 为 MCP 客户端配置 OAuth 2.0 授权流程
- 搭建专为 MCP 工作流设计的授权服务器
- 为 MCP 工具和资源实现细粒度的访问控制

## MCP 服务器安全 {#_mcp_server_security}

MCP Server Security 模块为 [Spring AI 的 MCP 服务器](./mcp-server-boot-starter-docs.md) 提供了 OAuth 2.0 资源服务器功能。
此外，它还提供了对基于 API 密钥认证的基础支持。

::: warning
该模块仅与基于 Spring WebMVC 的服务器兼容。
:::

### 依赖项 {#_dependencies}

将以下依赖项添加到您的项目中：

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

首先，在您的 `application.properties` 中启用 MCP 服务器：

```properties
spring.ai.mcp.server.name=my-cool-mcp-server
# 支持的协议：STREAMABLE, STATELESS
spring.ai.mcp.server.protocol=STREAMABLE
```

然后，结合提供的 MCP 配置器，使用 Spring Security 的标准 API 配置安全策略：

```java
@Configuration
@EnableWebSecurity
class McpServerConfiguration {

    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
    private String issuerUrl;

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // 在每个请求上强制执行令牌认证
                .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
                // 在 MCP 服务器上配置 OAuth2
                .with(
                        McpServerOAuth2Configurer.mcpServerOAuth2(),
                        (mcpAuthorization) -> {
                            // 必需：issuerURI
                            mcpAuthorization.authorizationServer(issuerUrl);
                            // 可选：强制校验 JWT 令牌中的 `aud` 声明。
                            // 并非所有授权服务器都支持资源指示符，
                            // 因此该声明可能缺失。默认为 `false`。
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

您可以将服务器配置为仅保护工具调用，而将其余 MCP 操作（如 `initialize` 和 `tools/list`）保持公开：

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
                // 对服务器开放所有请求
                .authorizeHttpRequests(auth -> {
                    auth.requestMatcher("/mcp").permitAll();
                    auth.anyRequest().authenticated();
                })
                // 在 MCP 服务器上配置 OAuth2
                .with(
                        McpResourceServerConfigurer.mcpServerOAuth2(),
                        (mcpAuthorization) -> {
                            // 必需：issuerURI
                            mcpAuthorization.authorizationServer(issuerUrl);
                        }
                )
                .build();
    }
}
```

然后，借助[方法安全性 (method security)](https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html)，使用 `@PreAuthorize` 注解保护您的工具调用：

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

您还可以使用 `SecurityContextHolder` 直接从工具方法中访问当前的认证信息：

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

### API 密钥认证 {#_api_key_authentication}

MCP Server Security 模块同样支持基于 API 密钥的认证。您需要提供自己的 `ApiKeyEntityRepository` 实现来存储 `ApiKeyEntity` 对象。

框架提供了 `InMemoryApiKeyEntityRepository` 示例实现以及默认的 `ApiKeyEntityImpl`：

::: warning
`InMemoryApiKeyEntityRepository` 使用 bcrypt 存储 API 密钥，计算开销较大。它不适用于高流量的生产环境。对于生产环境，请实现您自己的 `ApiKeyEntityRepository`。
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
                            // 必需：存储 API 密钥的仓库
                            apiKey.apiKeyRepository(apiKeyRepository());

                            // 可选：包含 API 密钥的请求头名称。
                            // 例如，此处 API 密钥将通过 "CUSTOM-API-KEY: <value>" 发送
                            // 替代 .authenticationConverter(...)（见下文）
                            //
                            // apiKey.headerName("CUSTOM-API-KEY");

                            // 可选：用于将 HTTP 请求转换为认证对象的自定义转换器。
                            // 当请求头为 "Authorization: Bearer <value>" 时非常有用。
                            // 替代 .headerName(...)（见上文）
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
     * 提供一个 {@link ApiKeyEntity} 仓库。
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

使用此配置后，您可以通过请求头 `X-API-key: api01.mycustomapikey` 调用您的 MCP 服务器。

### 已知限制 {#_known_limitations}

::: warning
- 不支持已弃用的 SSE 传输方式。请使用 [Streamable HTTP](./mcp-streamable-http-server-boot-starter-docs.md) 或[无状态传输 (stateless transport)](./mcp-stateless-server-boot-starter-docs.md)。
- 不支持基于 WebFlux 的服务器。
- 不支持不透明令牌 (Opaque token)。请使用 JWT。
:::

## MCP 客户端安全 {#_mcp_client_security}

MCP Client Security 模块为 [Spring AI 的 MCP 客户端](./mcp-client-boot-starter-docs.md) 提供 OAuth 2.0 支持，既支持基于 HttpClient 的客户端（来自 `spring-ai-starter-mcp-client`），也支持基于 WebClient 的客户端（来自 `spring-ai-starter-mcp-client-webflux`）。

::: warning
该模块仅支持 `McpSyncClient`。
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

获取令牌有三种可用的 OAuth 2.0 流程：

- **授权码流程 (Authorization Code Flow)** - 用于用户级权限，此时每个 MCP 请求都在用户请求的上下文中执行
- **客户端凭据流程 (Client Credentials Flow)** - 用于无需人工参与的机器对机器 (M2M) 场景
- **混合流程 (Hybrid Flow)** - 结合了这两种流程，适用于部分操作（如 `initialize` 或 `tools/list`）在没有用户参与的情况下发生，但工具调用需要用户级权限的场景

::: tip
当您具备用户级权限且所有 MCP 请求都发生在用户上下文中时，请使用授权码流程。对于机器对机器的通信，请使用客户端凭据流程。当使用 Spring Boot 属性进行 MCP 客户端配置时，请使用混合流程，因为工具发现在应用启动时发生，彼时并没有用户存在。
:::

::: warning
这些流程会为每个发出的 HTTP 请求附加一个按请求生成的令牌，但它们不会为每个用户分配专属的 MCP 协议会话。
自动配置的 MCP 客户端是应用作用域的单例，有状态传输会在客户端 Bean 的整个生命周期内保留其 `Mcp-Session-Id`，因此该 Bean 的所有用户都会共享同一个 MCP 会话。
切勿依赖 MCP 会话来隔离用户，并请确保您调用的 MCP 服务器也没有这样做。

请参阅[客户端作用域与会话边界](./mcp-client-boot-starter-docs.md#client-scope-and-session-boundaries)以了解完整影响以及如何获取按用户划分的协议隔离。
:::

### 通用设置 {#_common_setup}

对于所有流程，请在 `application.properties` 中激活 Spring Security 的 OAuth2 客户端支持：

```properties
# 确保 MCP 客户端为同步客户端
spring.ai.mcp.client.type=SYNC

# 适用于 authorization_code 或 hybrid 流程
spring.security.oauth2.client.registration.authserver.client-id=<THE CLIENT ID>
spring.security.oauth2.client.registration.authserver.client-secret=<THE CLIENT SECRET>
spring.security.oauth2.client.registration.authserver.authorization-grant-type=authorization_code
spring.security.oauth2.client.registration.authserver.provider=authserver

# 适用于 client_credentials 或 hybrid 流程
spring.security.oauth2.client.registration.authserver-client-credentials.client-id=<THE CLIENT ID>
spring.security.oauth2.client.registration.authserver-client-credentials.client-secret=<THE CLIENT SECRET>
spring.security.oauth2.client.registration.authserver-client-credentials.authorization-grant-type=client_credentials
spring.security.oauth2.client.registration.authserver-client-credentials.provider=authserver

# 授权服务器配置
spring.security.oauth2.client.provider.authserver.issuer-uri=<THE ISSUER URI OF YOUR AUTH SERVER>
```

接着，创建一个激活 OAuth2 客户端功能的配置类：

```java
@Configuration
@EnableWebSecurity
class SecurityConfiguration {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // 在此示例中，客户端应用的端点未配置安全防护
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
                // 开启 OAuth2 支持
                .oauth2Client(Customizer.withDefaults())
                .build();
    }
}
```

### 基于 HttpClient 的客户端 {#_httpclient_based_clients}

当使用 `spring-ai-starter-mcp-client` 时，配置一个 `McpSyncHttpClientRequestCustomizer` Bean：

```java
@Configuration
class McpConfiguration {

    @Bean
    McpCustomizer<McpClient.SyncSpec> syncClientCustomizer() {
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
        // 必须与 application.properties 中的名称匹配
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

当使用 `spring-ai-starter-mcp-client-webflux` 时，配置一个带有 MCP `ExchangeFilterFunction` 的 `WebClient.Builder`：

```java
@Configuration
class McpConfiguration {

    @Bean
    McpCustomizer<McpClient.SyncSpec> syncClientCustomizer() {
        return (name, syncSpec) ->
                syncSpec.transportContextProvider(
                        new AuthenticationMcpTransportContextProvider()
                );
    }

    @Bean
    WebClient.Builder mcpWebClientBuilder(OAuth2AuthorizedClientManager clientManager) {
        // clientRegistration 名称 "authserver" 必须与 application.properties 中的名称匹配
        return WebClient.builder().filter(
                new McpOAuth2AuthorizationCodeExchangeFilterFunction(
                        clientManager,
                        "authserver"
                )
        );
    }
}
```

可用的过滤函数：

- `McpOAuth2AuthorizationCodeExchangeFilterFunction` - 适用于授权码流程
- `McpOAuth2ClientCredentialsExchangeFilterFunction` - 适用于客户端凭据流程
- `McpOAuth2HybridExchangeFilterFunction` - 适用于混合流程

### 规避 Spring AI 自动配置问题 {#_working_around_spring_ai_autoconfiguration}

Spring AI 的自动配置会在启动时初始化 MCP 客户端，这可能会在基于用户的认证中导致问题。为了避免这一情况：

#### 选项 1：禁用 @Tool 自动配置 {#_option_1_disable_tool_auto_configuration}

通过发布一个空的 `ToolCallbackResolver` Bean 来禁用 Spring AI 的 `@Tool` 自动配置：

```java
@Configuration
public class McpConfiguration {

    @Bean
    ToolCallbackResolver resolver() {
        return new StaticToolCallbackResolver(List.of());
    }
}
```

#### 选项 2：通过编程式配置客户端 {#_option_2_programmatic_client_configuration}

采用编程式配置 MCP 客户端，而不是使用 Spring Boot 属性。针对基于 HttpClient 的客户端：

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

针对基于 WebClient 的客户端：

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

然后将该客户端添加到您的聊天客户端中：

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
- Spring AI 自动配置会在应用启动时初始化 MCP 客户端，因此基于用户的认证需要使用规避方案。
- 按请求生成的令牌不会创建按用户划分的 MCP 协议会话，因为会话归共享的客户端 Bean 所有。
  需要按用户进行协议隔离的应用程序必须自行管理客户端生命周期。
- 与服务器模块不同，客户端实现对 `HttpClient` 和 `WebClient` 均支持 SSE 传输方式。
:::

## MCP 授权服务器 {#_mcp_authorization_server}

MCP Authorization Server 模块通过增加与 [MCP 授权规范](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization) 相关的特性（例如动态客户端注册和资源指示符），增强了 [Spring Security 的 OAuth 2.0 Authorization Server](https://docs.spring.io/spring-security/reference/7.0/servlet/oauth2/authorization-server/index.html)。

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

在您的 `application.yml` 中配置授权服务器：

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
      # 单个用户，用户名为 "user"
      name: user
      password: password

server:
  servlet:
    session:
      cookie:
        # 覆盖默认 Cookie 名称 (JSESSIONID)。
        # 这允许在 localhost 上运行多个 Spring 应用程序，并且它们都将拥有自己的 Cookie。
        # 否则，由于 Cookie 不区分端口，会导致混乱。
        name: MCP_AUTHORIZATION_SERVER_SESSIONID
```

然后通过安全过滤器链激活授权服务器功能：

```java
@Bean
SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
            // 所有请求必须经过认证
            .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
            // 启用授权服务器自定义配置
            .with(McpAuthorizationServerConfigurer.mcpAuthorizationServer(), withDefaults())
            // 针对用户 "user"/"password" 启用表单登录
            .formLogin(withDefaults())
            .build();
}
```

### 已知限制 {#_known_limitations_3}

::: warning
- 不支持 Spring WebFlux 服务器。
- 每个客户端均支持所有的 `resource` 标识符。
:::

## 示例与集成 {#_samples_and_integrations}

[samples 目录](https://github.com/spring-ai-community/mcp-security/tree/main/samples) 包含了该项目中所有模块的实际运行示例，包括集成测试。

配合 `mcp-server-security` 以及提供支持的 `mcp-authorization-server`，您可以集成：

- Cursor
- Claude Desktop
- [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector)

::: info
使用 [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector) 时，您可能需要禁用 CSRF 和 CORS 防护。
:::

## 其他资源 {#_additional_resources}

- [MCP 授权规范 (MCP Authorization Specification)](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization#communication-security)
- [MCP Security GitHub 仓库](https://github.com/spring-ai-community/mcp-security)
- [示例应用程序](https://github.com/spring-ai-community/mcp-security/tree/main/samples)
- [MCP 授权规范](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization)
- [Spring Security OAuth 2.0 资源服务器](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/index.html)
- [Spring Security OAuth 2.0 客户端](https://docs.spring.io/spring-security/reference/servlet/oauth2/client/index.html)
- [Spring Authorization Server](https://docs.spring.io/spring-security/reference/7.0/servlet/oauth2/authorization-server/index.html)