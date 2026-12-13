# MCP 보안

::: info
이 문서는 아직 작성 중(work in progress)입니다. 향후 릴리스에서 문서 및 API가 변경될 수 있습니다.
:::

Spring AI MCP Security 모듈은 Spring AI의 Model Context Protocol 구현을 위한 포괄적인 OAuth 2.0 및 API 키 기반 보안 지원을 제공합니다. 이 커뮤니티 주도 프로젝트를 통해 개발자는 업계 표준 인증 및 인가 메커니즘을 사용하여 MCP 서버와 클라이언트를 모두 안전하게 보호할 수 있습니다.

::: info
이 모듈은 [spring-ai-community/mcp-security](https://github.com/spring-ai-community/mcp-security) 프로젝트의 일부입니다.
이 프로젝트는 커뮤니티 주도로 진행되며, 아직 Spring AI나 MCP 프로젝트에서 공식적으로 보증(endorsed)하지는 않았습니다.
지원되는 최신 Spring AI 버전은 프로젝트 저장소에서 확인하세요.
:::

## 개요 {#_overview}

MCP Security 모듈은 세 가지 주요 컴포넌트를 제공합니다.

- **MCP 서버 보안(MCP Server Security)** - Spring AI MCP 서버를 위한 OAuth 2.0 리소스 서버 및 API 키 인증
- **MCP 클라이언트 보안(MCP Client Security)** - Spring AI MCP 클라이언트를 위한 OAuth 2.0 클라이언트 지원
- **MCP 인가 서버(MCP Authorization Server)** - MCP 전용 기능이 강화된 Spring Authorization Server

이 프로젝트를 통해 개발자는 다음 작업을 수행할 수 있습니다.

- OAuth 2.0 인증 및 API 키 기반 접근 제어로 MCP 서버 보호
- OAuth 2.0 인가 플로우를 사용한 MCP 클라이언트 구성
- MCP 워크플로를 위해 특화 설계된 인가 서버 구축
- MCP 도구 및 리소스에 대한 세분화된 접근 제어(fine-grained access control) 구현

## MCP 서버 보안 {#_mcp_server_security}

MCP Server Security 모듈은 [Spring AI의 MCP 서버](./mcp-server-boot-starter-docs.md)를 위한 OAuth 2.0 리소스 서버 기능을 제공합니다.
또한 API 키 기반 인증을 위한 기본적인 지원도 제공합니다.

::: warning
이 모듈은 Spring WebMVC 기반 서버와만 호환됩니다.
:::

### 의존성 {#_dependencies}

프로젝트에 다음 의존성을 추가하세요.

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

    <!-- 선택 사항: OAuth2 지원 시 필요 -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-oauth2-resource-server</artifactId>
    </dependency>
</dependencies>
```

```groovy [Gradle]
implementation 'org.springaicommunity:mcp-server-security'
implementation 'org.springframework.boot:spring-boot-starter-security'

// 선택 사항: OAuth2 지원 시 필요
implementation 'org.springframework.boot:spring-boot-starter-oauth2-resource-server'
```

:::

### OAuth 2.0 구성 {#_oauth_2_0_configuration}

#### 기본 OAuth 2.0 설정 {#_basic_oauth_2_0_setup}

먼저 `application.properties`에서 MCP 서버를 활성화합니다.

```properties
spring.ai.mcp.server.name=my-cool-mcp-server
# 지원되는 프로토콜: STREAMABLE, STATELESS
spring.ai.mcp.server.protocol=STREAMABLE
```

그런 다음 제공된 MCP configurer를 사용하여 Spring Security의 표준 API로 보안을 구성합니다.

```java
@Configuration
@EnableWebSecurity
class McpServerConfiguration {

    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
    private String issuerUrl;

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // 모든 요청에 대해 토큰 인증 강제
                .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
                // MCP 서버에 OAuth2 구성
                .with(
                        McpServerOAuth2Configurer.mcpServerOAuth2(),
                        (mcpAuthorization) -> {
                            // 필수: issuerURI
                            mcpAuthorization.authorizationServer(issuerUrl);
                            // 선택 사항: JWT 토큰의 `aud` 클레임 검증 강제.
                            // 모든 인가 서버가 리소스 지시자(resource indicators)를 지원하는 것은 아니므로
                            // 생략될 수 있습니다. 기본값은 `false`입니다.
                            // RFC 8707 Resource Indicators for OAuth 2.0 참조:
                            // https://www.rfc-editor.org/rfc/rfc8707.html
                            mcpAuthorization.validateAudienceClaim(true);
                        }
                )
                .build();
    }
}
```

#### 도구 호출만 보안 적용 {#_securing_tool_calls_only}

다른 MCP 작업(`initialize` 및 `tools/list` 등)은 공개(public)로 두고 도구 호출만 보호하도록 서버를 구성할 수 있습니다.

```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity // 애너테이션 기반 보안 활성화
class McpServerConfiguration {

    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
    private String issuerUrl;

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // 서버의 모든 요청 허용
                .authorizeHttpRequests(auth -> {
                    auth.requestMatcher("/mcp").permitAll();
                    auth.anyRequest().authenticated();
                })
                // MCP 서버에 OAuth2 구성
                .with(
                        McpResourceServerConfigurer.mcpServerOAuth2(),
                        (mcpAuthorization) -> {
                            // 필수: issuerURI
                            mcpAuthorization.authorizationServer(issuerUrl);
                        }
                )
                .build();
    }
}
```

그런 다음 [메서드 보안(method security)](https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html)의 `@PreAuthorize` 애너테이션을 사용하여 도구 호출을 보호합니다.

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

`SecurityContextHolder`를 사용하여 도구 메서드 내에서 현재 인증 정보에 직접 접근할 수도 있습니다.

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

### API 키 인증 {#_api_key_authentication}

MCP Server Security 모듈은 API 키 기반 인증도 지원합니다. `ApiKeyEntity` 객체를 저장하려면 자체 `ApiKeyEntityRepository` 구현체를 제공해야 합니다.

샘플 구현체로 `InMemoryApiKeyEntityRepository` 및 기본 `ApiKeyEntityImpl`이 제공됩니다.

::: warning
`InMemoryApiKeyEntityRepository`는 API 키 저장에 연산 비용이 많이 드는 bcrypt를 사용합니다. 따라서 트래픽이 많은 프로덕션 환경에는 적합하지 않습니다. 프로덕션 환경에서는 자체 `ApiKeyEntityRepository`를 구현하세요.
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
                            // 필수: API 키용 리포지토리
                            apiKey.apiKeyRepository(apiKeyRepository());

                            // 선택 사항: API 키를 포함하는 헤더의 이름.
                            // 예를 들어 아래 설정 시 API 키는 "CUSTOM-API-KEY: <value>"로 전송됩니다.
                            // .authenticationConverter(...)를 대체함 (아래 참조)
                            //
                            // apiKey.headerName("CUSTOM-API-KEY");

                            // 선택 사항: HTTP 요청을 authentication 객체로 변환하는 커스텀 변환기.
                            // 헤더가 "Authorization: Bearer <value>" 형식일 때 유용합니다.
                            // .headerName(...)을 대체함 (위 참조)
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
     * {@link ApiKeyEntity} 리포지토리를 제공합니다.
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

이 구성을 사용하면 `X-API-key: api01.mycustomapikey` 헤더를 포함하여 MCP 서버를 호출할 수 있습니다.

### 알려진 제한 사항 {#_known_limitations}

::: warning
- 더 이상 사용되지 않는(deprecated) SSE 전송은 지원되지 않습니다. [Streamable HTTP](./mcp-streamable-http-server-boot-starter-docs.md) 또는 [무상태 전송(stateless transport)](./mcp-stateless-server-boot-starter-docs.md)을 사용하세요.
- WebFlux 기반 서버는 지원되지 않습니다.
- 불투명 토큰(Opaque token)은 지원되지 않습니다. JWT를 사용하세요.
:::

## MCP 클라이언트 보안 {#_mcp_client_security}

MCP Client Security 모듈은 [Spring AI의 MCP 클라이언트](./mcp-client-boot-starter-docs.md)를 위한 OAuth 2.0 지원을 제공하며, HttpClient 기반 클라이언트(`spring-ai-starter-mcp-client`)와 WebClient 기반 클라이언트(`spring-ai-starter-mcp-client-webflux`)를 모두 지원합니다.

::: warning
이 모듈은 `McpSyncClient`만 지원합니다.
:::

### 의존성 {#_dependencies_2}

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

### 인가 플로우 {#_authorization_flows}

토큰 획득을 위해 세 가지 OAuth 2.0 플로우를 사용할 수 있습니다.

- **인가 코드 플로우(Authorization Code Flow)** - 모든 MCP 요청이 사용자 요청 컨텍스트 내에서 수행되는 사용자 수준 권한용
- **클라이언트 자격 증명 플로우(Client Credentials Flow)** - 사람이 개입하지 않는 머신 간(M2M) 사용 사례용
- **하이브리드 플로우(Hybrid Flow)** - 일부 작업(`initialize` 또는 `tools/list` 등)은 사용자 없이 발생하지만 도구 호출에는 사용자 수준의 권한이 필요한 시나리오를 위해 두 플로우를 결합한 방식

::: tip
사용자 수준 권한이 있고 모든 MCP 요청이 사용자 컨텍스트 내에서 발생하는 경우 인가 코드 플로우를 사용하세요. 머신 간 통신에는 클라이언트 자격 증명을 사용하세요. Spring Boot 프로퍼티를 사용하여 MCP 클라이언트를 구성하는 경우에는 하이브리드 플로우를 사용하세요. 시작 시 사용자 없이 도구 검색(tool discovery)이 수행되기 때문입니다.
:::

::: warning
이러한 플로우는 나가는 각 HTTP 요청에 요청별(per-request) 토큰을 첨부하지만, 각 사용자에게 개별적인 MCP 프로토콜 세션을 부여하지는 않습니다.
자동 구성된 MCP 클라이언트는 애플리케이션 스코프의 싱글톤이며, 상태 저장 전송(stateful transport)은 클라이언트 빈의 수명 주기 동안 `Mcp-Session-Id`를 유지하므로 해당 빈의 모든 사용자가 하나의 MCP 세션을 공유하게 됩니다.
사용자를 격리하기 위해 MCP 세션에 의존하지 마시고, 호출하는 MCP 서버 역시 세션에 의존하지 않는지 확인하세요.

전체적인 영향 및 사용자별 프로토콜 격리를 구현하는 방법은 [Client Scope and Session Boundaries](./mcp-client-boot-starter-docs.md#client-scope-and-session-boundaries)를 참조하세요.
:::

### 공통 설정 {#_common_setup}

모든 플로우에 대해 `application.properties`에서 Spring Security의 OAuth2 클라이언트 지원을 활성화합니다.

```properties
# MCP 클라이언트가 sync 방식인지 확인
spring.ai.mcp.client.type=SYNC

# authorization_code 또는 hybrid 플로우용
spring.security.oauth2.client.registration.authserver.client-id=<클라이언트 ID>
spring.security.oauth2.client.registration.authserver.client-secret=<클라이언트 시크릿>
spring.security.oauth2.client.registration.authserver.authorization-grant-type=authorization_code
spring.security.oauth2.client.registration.authserver.provider=authserver

# client_credentials 또는 hybrid 플로우용
spring.security.oauth2.client.registration.authserver-client-credentials.client-id=<클라이언트 ID>
spring.security.oauth2.client.registration.authserver-client-credentials.client-secret=<클라이언트 시크릿>
spring.security.oauth2.client.registration.authserver-client-credentials.authorization-grant-type=client_credentials
spring.security.oauth2.client.registration.authserver-client-credentials.provider=authserver

# 인가 서버 구성
spring.security.oauth2.client.provider.authserver.issuer-uri=<인가 서버의 ISSUER URI>
```

그런 다음 OAuth2 클라이언트 기능을 활성화하는 구성 클래스를 생성합니다.

```java
@Configuration
@EnableWebSecurity
class SecurityConfiguration {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // 이 예시에서 클라이언트 앱의 엔드포인트에는 보안이 적용되지 않습니다.
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
                // OAuth2 지원 활성화
                .oauth2Client(Customizer.withDefaults())
                .build();
    }
}
```

### HttpClient 기반 클라이언트 {#_httpclient_based_clients}

`spring-ai-starter-mcp-client`를 사용하는 경우 `McpSyncHttpClientRequestCustomizer` 빈을 구성합니다.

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
        // clientRegistration 이름인 "authserver"는
        // application.properties의 이름과 일치해야 합니다.
        return new OAuth2AuthorizationCodeSyncHttpRequestCustomizer(
                clientManager,
                "authserver"
        );
    }
}
```

사용 가능한 customizer 목록:

- `OAuth2AuthorizationCodeSyncHttpRequestCustomizer` - 인가 코드 플로우용
- `OAuth2ClientCredentialsSyncHttpRequestCustomizer` - 클라이언트 자격 증명 플로우용
- `OAuth2HybridSyncHttpRequestCustomizer` - 하이브리드 플로우용

### WebClient 기반 클라이언트 {#_webclient_based_clients}

`spring-ai-starter-mcp-client-webflux`를 사용하는 경우 MCP `ExchangeFilterFunction`을 사용하여 `WebClient.Builder`를 구성합니다.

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
        // clientRegistration 이름인 "authserver"는 application.properties의 이름과 일치해야 합니다.
        return WebClient.builder().filter(
                new McpOAuth2AuthorizationCodeExchangeFilterFunction(
                        clientManager,
                        "authserver"
                )
        );
    }
}
```

사용 가능한 filter function 목록:

- `McpOAuth2AuthorizationCodeExchangeFilterFunction` - 인가 코드 플로우용
- `McpOAuth2ClientCredentialsExchangeFilterFunction` - 클라이언트 자격 증명 플로우용
- `McpOAuth2HybridExchangeFilterFunction` - 하이브리드 플로우용

### Spring AI 자동 구성 우회하기 {#_working_around_spring_ai_autoconfiguration}

Spring AI의 자동 구성은 애플리케이션 시작 시 MCP 클라이언트를 초기화하므로, 사용자 기반 인증에 문제가 발생할 수 있습니다. 이를 방지하려면 다음 방법을 사용하세요.

#### 옵션 1: @Tool 자동 구성 비활성화 {#_option_1_disable_tool_auto_configuration}

빈 `ToolCallbackResolver` 빈을 등록하여 Spring AI의 `@Tool` 자동 구성을 비활성화합니다.

```java
@Configuration
public class McpConfiguration {

    @Bean
    ToolCallbackResolver resolver() {
        return new StaticToolCallbackResolver(List.of());
    }
}
```

#### 옵션 2: 프로그래밍 방식의 클라이언트 구성 {#_option_2_programmatic_client_configuration}

Spring Boot 프로퍼티를 사용하는 대신 코드를 통해 직접 MCP 클라이언트를 구성합니다. HttpClient 기반 클라이언트의 경우:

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

WebClient 기반 클라이언트의 경우:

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

그런 다음 챗 클라이언트에 해당 클라이언트를 추가합니다.

```java
var chatResponse = chatClient.prompt("Prompt the LLM to do the thing")
        .tools(new SyncMcpToolCallbackProvider(
                mcpClient1, mcpClient2, mcpClient3))
        .call()
        .content();
```

### 알려진 제한 사항 {#_known_limitations_2}

::: warning
- Spring WebFlux 서버는 지원되지 않습니다.
- Spring AI 자동 구성은 애플리케이션 시작 시 MCP 클라이언트를 초기화하므로 사용자 기반 인증을 적용하려면 우회 처리가 필요합니다.
- 세션은 공유 클라이언트 빈에 속하므로 요청별 토큰이 사용자별 MCP 프로토콜 세션을 생성하지는 않습니다.
  사용자별 프로토콜 격리가 필요한 애플리케이션은 클라이언트 수명 주기를 직접 관리해야 합니다.
- 서버 모듈과 달리 클라이언트 구현체는 `HttpClient`와 `WebClient` 모두에서 SSE 전송을 지원합니다.
:::

## MCP 인가 서버 {#_mcp_authorization_server}

MCP Authorization Server 모듈은 동적 클라이언트 등록(Dynamic Client Registration) 및 리소스 지시자(Resource Indicators)와 같은 [MCP 인가 사양](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization) 관련 기능으로 [Spring Security의 OAuth 2.0 Authorization Server](https://docs.spring.io/spring-security/reference/7.0/servlet/oauth2/authorization-server/index.html)를 향상시킵니다.

### 의존성 {#_dependencies_3}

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

### 구성 {#_configuration}

`application.yml`에서 인가 서버를 구성합니다.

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
      # 이름이 "user"인 단일 사용자
      name: user
      password: password

server:
  servlet:
    session:
      cookie:
        # 기본 쿠키 이름(JSESSIONID)을 재정의합니다.
        # 이를 통해 localhost에서 여러 Spring 앱을 실행할 때 각자 고유한 쿠키를 가질 수 있습니다.
        # 그렇지 않으면 쿠키가 포트를 고려하지 않아 충돌이 발생합니다.
        name: MCP_AUTHORIZATION_SERVER_SESSIONID
```

그런 다음 보안 필터 체인으로 인가 서버 기능을 활성화합니다.

```java
@Bean
SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
            // 모든 요청은 인증되어야 함
            .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
            // 인가 서버 커스터마이징 활성화
            .with(McpAuthorizationServerConfigurer.mcpAuthorizationServer(), withDefaults())
            // "user"/"password" 사용자를 위한 폼 기반 로그인 활성화
            .formLogin(withDefaults())
            .build();
}
```

### 알려진 제한 사항 {#_known_limitations_3}

::: warning
- Spring WebFlux 서버는 지원되지 않습니다.
- 모든 클라이언트가 '모든(ALL)' `resource` 식별자를 지원합니다.
:::

## 샘플 및 연동 {#_samples_and_integrations}

[samples 디렉터리](https://github.com/spring-ai-community/mcp-security/tree/main/samples)에는 통합 테스트를 포함하여 이 프로젝트의 모든 모듈에 대한 작동 예제가 포함되어 있습니다.

`mcp-server-security` 및 이를 지원하는 `mcp-authorization-server`를 사용하면 다음 도구와 연동할 수 있습니다.

- Cursor
- Claude Desktop
- [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector)

::: info
[MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector)를 사용할 때는 CSRF 및 CORS 보호를 비활성화해야 할 수 있습니다.
:::

## 추가 자료 {#_additional_resources}

- [MCP Authorization Specification](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization#communication-security)
- [MCP Security GitHub 저장소](https://github.com/spring-ai-community/mcp-security)
- [샘플 애플리케이션](https://github.com/spring-ai-community/mcp-security/tree/main/samples)
- [MCP Authorization Specification](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization)
- [Spring Security OAuth 2.0 Resource Server](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/index.html)
- [Spring Security OAuth 2.0 Client](https://docs.spring.io/spring-security/reference/servlet/oauth2/client/index.html)
- [Spring Authorization Server](https://docs.spring.io/spring-security/reference/7.0/servlet/oauth2/authorization-server/index.html)