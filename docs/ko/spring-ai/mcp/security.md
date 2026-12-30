# MCP 보안

::: info 커뮤니티 유지 관리
MCP 보안(MCP Security)은 Spring AI 프로젝트 외부에서 커뮤니티에 의해 유지 관리되며, 자체 일정에 따라 릴리스됩니다.
[문서](https://github.com/spring-ai-community/mcp-security)가 공식 기준(source of truth)이며, 질문 및 문제는 [이슈 트래커](https://github.com/spring-ai-community/mcp-security/issues)에 등록해 주시기 바랍니다.
모든 커뮤니티 프로젝트와 마찬가지로, 이 프로젝트에는 Spring AI 지원 및 보안 정책이 적용되지 않습니다. 자세한 내용은 [지원 및 보안](../integrations/community/index.md#community-support)을 참조하세요.
:::

::: info
이 프로젝트는 아직 개발 진행 중(work in progress)입니다.
향후 릴리스에서 문서 및 API가 변경될 수 있습니다.
:::

MCP Security는 Spring AI로 구축된 MCP 서버 및 클라이언트에 OAuth 2.0 및 API 키 보안을 추가하는 커뮤니티 프로젝트입니다.

지원되는 최신 Spring AI 버전은 프로젝트 저장소에서 확인하세요.

## 개요 {#_overview}

MCP Security는 세 가지 주요 컴포넌트를 제공합니다:

- **MCP 서버 보안(MCP Server Security)** - Spring AI MCP 서버를 위한 OAuth 2.0 리소스 서버 및 API 키 인증
- **MCP 클라이언트 보안(MCP Client Security)** - Spring AI MCP 클라이언트를 위한 OAuth 2.0 클라이언트 지원
- **MCP 인가 서버(MCP Authorization Server)** - MCP 전용 기능으로 강화된 Spring Authorization Server

이 프로젝트를 통해 개발자는 다음을 수행할 수 있습니다:

- OAuth 2.0 인증 및 API 키 기반 접근 제어로 MCP 서버 보호
- OAuth 2.0 인가 흐름(authorization flows)을 사용하는 MCP 클라이언트 구성
- MCP 워크플로에 맞게 특별히 설계된 인가 서버 구축
- MCP 도구 및 리소스에 대한 세분화된 접근 제어(fine-grained access control) 구현

## MCP 서버 보안 {#_mcp_server_security}

MCP Server Security 모듈은 [Spring AI의 MCP 서버](./server/index.md)를 위한 OAuth 2.0 리소스 서버 기능을 제공합니다.
또한 API 키 기반 인증을 위한 기본 지원도 제공합니다.

::: warning
이 모듈은 Spring WebMVC 기반 서버에만 호환됩니다.
:::

### 의존성 {#_dependencies}

프로젝트에 다음 의존성을 추가하세요:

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

    <!-- 선택 사항: OAuth2 지원 시 -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-oauth2-resource-server</artifactId>
    </dependency>
</dependencies>
```

```groovy [Gradle]
implementation 'org.springaicommunity:mcp-server-security'
implementation 'org.springframework.boot:spring-boot-starter-security'

// 선택 사항: OAuth2 지원 시
implementation 'org.springframework.boot:spring-boot-starter-oauth2-resource-server'
```

:::

### OAuth 2.0 구성 {#_oauth_2_0_configuration}

#### 기본 OAuth 2.0 설정 {#_basic_oauth_2_0_setup}

먼저, `application.properties`에서 MCP 서버를 활성화합니다:

```properties
spring.ai.mcp.server.name=my-cool-mcp-server
# 지원되는 프로토콜: STREAMABLE, STATELESS
spring.ai.mcp.server.protocol=STREAMABLE
```

그런 다음, 제공된 MCP configurer와 함께 Spring Security의 표준 API를 사용하여 보안을 구성합니다:

```java
@Configuration
@EnableWebSecurity
class McpServerConfiguration {

    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
    private String issuerUrl;

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // 모든 요청에 대해 토큰 기반 인증 강제
                .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
                // MCP 서버에 OAuth2 구성
                .with(
                        McpServerOAuth2Configurer.mcpServerOAuth2(),
                        (mcpAuthorization) -> {
                            // 필수: issuerURI
                            mcpAuthorization.authorizationServer(issuerUrl);
                            // 선택 사항: JWT 토큰의 `aud` 클레임 검증 강제.
                            // 모든 인가 서버가 리소스 지시자(resource indicators)를 지원하지는 않으므로,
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

#### 도구 호출만 보호하기 {#_securing_tool_calls_only}

다른 MCP 작업(`initialize` 및 `tools/list` 등)은 공개 상태로 두고 도구(tool) 호출만 보호하도록 서버를 구성할 수 있습니다:

```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity // 어노테이션 기반 보안 활성화
class McpServerConfiguration {

    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
    private String issuerUrl;

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // 서버의 모든 요청을 허용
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

그런 다음, [메서드 보안](https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html)과 함께 `@PreAuthorize` 어노테이션을 사용하여 도구 호출을 보호합니다:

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

`SecurityContextHolder`를 사용하여 도구 메서드 내에서 현재 인증 정보에 직접 접근할 수도 있습니다:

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

MCP Server Security 모듈은 API 키 기반 인증도 지원합니다.
`ApiKeyEntity` 객체를 저장하려면 `ApiKeyEntityRepository`의 자체 구현체를 제공해야 합니다.

`ApiKeyEntityImpl` 기본 구현과 함께 `InMemoryApiKeyEntityRepository` 샘플 구현체가 제공됩니다:

::: warning
`InMemoryApiKeyEntityRepository`는 API 키 저장 시 연산 비용이 큰 bcrypt를 사용합니다.
트래픽이 많은 프로덕션 환경에는 적합하지 않습니다.
프로덕션 환경에서는 자체 `ApiKeyEntityRepository`를 구현하여 사용하세요.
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
                            // 필수: API 키 저장소
                            apiKey.apiKeyRepository(apiKeyRepository());

                            // 선택 사항: API 키를 포함하는 헤더의 이름.
                            // 예를 들어 여기서는 "CUSTOM-API-KEY: <value>" 형태로 api 키가 전송됩니다.
                            // .authenticationConverter(...)를 대체합니다 (아래 참조)
                            //
                            // apiKey.headerName("CUSTOM-API-KEY");

                            // 선택 사항: http 요청을 인증 객체로 변환하기 위한 커스텀 변환기.
                            // 헤더가 "Authorization: Bearer <value>" 형식일 때 유용합니다.
                            // .headerName(...)을 대체합니다 (위 참조)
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
     * {@link ApiKeyEntity}의 저장소를 제공합니다.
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

이 구성이 적용되면 `X-API-key: api01.mycustomapikey` 헤더를 포함하여 MCP 서버를 호출할 수 있습니다.

### 알려진 제한 사항 {#_known_limitations}

::: warning
- 더 이상 사용되지 않는(deprecated) SSE 전송은 지원되지 않습니다.
  [Streamable HTTP](./server/streamable-http.md) 또는 [stateless 전송](./server/stateless.md)을 사용하세요.
- WebFlux 기반 서버는 지원되지 않습니다.
- 불투명 토큰(Opaque tokens)은 지원되지 않습니다.
  JWT를 사용하세요.
:::

## MCP 클라이언트 보안 {#_mcp_client_security}

MCP Client Security 모듈은 [Spring AI의 MCP 클라이언트](./client/index.md)를 위한 OAuth 2.0 지원을 제공하며, HttpClient 기반 클라이언트(`spring-ai-starter-mcp-client`)와 WebClient 기반 클라이언트(`spring-ai-starter-mcp-client-webflux`)를 모두 지원합니다.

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

### 인가 흐름 {#_authorization_flows}

토큰 획득을 위해 세 가지 OAuth 2.0 흐름을 사용할 수 있습니다:

- **인가 코드 흐름(Authorization Code Flow)** - 모든 MCP 요청이 사용자 요청의 컨텍스트 내에서 이루어질 때 사용자 수준의 권한 처리에 사용
- **클라이언트 자격 증명 흐름(Client Credentials Flow)** - 사람이 개입하지 않는 기계 간(machine-to-machine) 통신 유스케이스에 사용
- **하이브리드 흐름(Hybrid Flow)** - 일부 작업(`initialize` 또는 `tools/list` 등)은 사용자 없이 수행되지만 도구 호출에는 사용자 수준의 권한이 필요한 시나리오를 위해 두 흐름을 결합

::: tip
사용자 수준의 권한이 있고 모든 MCP 요청이 사용자 컨텍스트 내에서 발생하는 경우 인가 코드 흐름을 사용하세요.
기계 간 통신에는 클라이언트 자격 증명을 사용하세요.
도구 탐색이 사용자 없이 시작 시점에 발생하므로, Spring Boot 속성을 사용하여 MCP 클라이언트를 구성할 때는 하이브리드 흐름을 사용하세요.
:::

::: warning
이러한 흐름은 나가는 각 HTTP 요청에 요청별(per-request) 토큰을 첨부하지만, 각 사용자에게 개별 MCP 프로토콜 세션을 부여하지는 않습니다.
자동 구성된 MCP 클라이언트는 애플리케이션 스코프의 싱글톤이며, 상태 저장(stateful) 전송은 클라이언트 빈의 수명 주기 동안 `Mcp-Session-Id`를 유지하므로 해당 빈의 모든 사용자가 하나의 MCP 세션을 공유하게 됩니다.
사용자 격리를 위해 MCP 세션에 의존하지 마시고, 호출하는 MCP 서버 역시 그렇게 하지 않도록 확인하세요.

전체적인 영향과 사용자별 프로토콜 격리를 획득하는 방법은 [클라이언트 스코프 및 세션 경계](./client/index.md#client-scope-and-session-boundaries)를 참조하세요.
:::

### 공통 설정 {#_common_setup}

모든 흐름에 대해 `application.properties`에서 Spring Security의 OAuth2 클라이언트 지원을 활성화합니다:

```properties
# MCP 클라이언트가 동기(sync) 방식인지 확인
spring.ai.mcp.client.type=SYNC

# authorization_code 또는 하이브리드 흐름의 경우
spring.security.oauth2.client.registration.authserver.client-id=<클라이언트 ID>
spring.security.oauth2.client.registration.authserver.client-secret=<클라이언트 시크릿>
spring.security.oauth2.client.registration.authserver.authorization-grant-type=authorization_code
spring.security.oauth2.client.registration.authserver.provider=authserver

# client_credentials 또는 하이브리드 흐름의 경우
spring.security.oauth2.client.registration.authserver-client-credentials.client-id=<클라이언트 ID>
spring.security.oauth2.client.registration.authserver-client-credentials.client-secret=<클라이언트 시크릿>
spring.security.oauth2.client.registration.authserver-client-credentials.authorization-grant-type=client_credentials
spring.security.oauth2.client.registration.authserver-client-credentials.provider=authserver

# 인가 서버 구성
spring.security.oauth2.client.provider.authserver.issuer-uri=<인가 서버의 발급자 URI>
```

그런 다음 OAuth2 클라이언트 기능을 활성화하는 구성 클래스를 생성합니다:

```java
@Configuration
@EnableWebSecurity
class SecurityConfiguration {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // 이 예제에서 클라이언트 앱은 엔드포인트에 별도의 보안을 두지 않습니다.
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
                // OAuth2 지원 활성화
                .oauth2Client(Customizer.withDefaults())
                .build();
    }
}
```

### HttpClient 기반 클라이언트 {#_httpclient_based_clients}

`spring-ai-starter-mcp-client`를 사용하는 경우, `McpSyncHttpClientRequestCustomizer` 빈을 구성합니다:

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
        // clientRegistration 이름인 "authserver"는
        // application.properties의 이름과 일치해야 합니다.
        return new OAuth2AuthorizationCodeSyncHttpRequestCustomizer(
                clientManager,
                "authserver"
        );
    }
}
```

사용 가능한 커스터마이저:

- `OAuth2AuthorizationCodeSyncHttpRequestCustomizer` - 인가 코드 흐름용
- `OAuth2ClientCredentialsSyncHttpRequestCustomizer` - 클라이언트 자격 증명 흐름용
- `OAuth2HybridSyncHttpRequestCustomizer` - 하이브리드 흐름용

### WebClient 기반 클라이언트 {#_webclient_based_clients}

`spring-ai-starter-mcp-client-webflux`를 사용하는 경우, MCP `ExchangeFilterFunction`을 사용하여 `WebClient.Builder`를 구성합니다:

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

사용 가능한 필터 함수:

- `McpOAuth2AuthorizationCodeExchangeFilterFunction` - 인가 코드 흐름용
- `McpOAuth2ClientCredentialsExchangeFilterFunction` - 클라이언트 자격 증명 흐름용
- `McpOAuth2HybridExchangeFilterFunction` - 하이브리드 흐름용

### Spring AI 자동 구성 우회하기 {#_working_around_spring_ai_autoconfiguration}

Spring AI의 자동 구성(autoconfiguration)은 애플리케이션 시작 시 MCP 클라이언트를 초기화하므로 사용자 기반 인증에서 문제가 발생할 수 있습니다.
이를 방지하려면 다음과 같이 조치할 수 있습니다:

#### 옵션 1: 클라이언트 초기화 지연 {#_option_1_defer_client_initialization}

`spring.ai.mcp.client.initialized=false`로 설정하여 자동 구성된 클라이언트가 시작 시 서버에 연결되지 않도록 합니다.
이렇게 하면 클라이언트가 첫 번째 요청을 보낼 때 해당 요청의 자격 증명을 사용하여 초기화됩니다.

```properties
spring.ai.mcp.client.initialized=false
```

기본 `ToolCallbackResolver`는 시작 시 MCP 서버의 도구를 나열하지 않으므로 빈(empty) 구현체로 교체할 필요가 없습니다.

#### 옵션 2: 프로그래밍 방식의 클라이언트 구성 {#_option_2_programmatic_client_configuration}

Spring Boot 속성을 사용하는 대신 프로그래밍 방식으로 MCP 클라이언트를 구성합니다.
HttpClient 기반 클라이언트의 경우:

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

그런 다음 챗 클라이언트에 해당 클라이언트를 추가합니다:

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
- Spring AI 자동 구성은 앱 시작 시 MCP 클라이언트를 초기화하므로, 사용자 기반 인증을 위해 우회 방법이 필요합니다.
- 세션이 공유 클라이언트 빈에 속하므로 요청별 토큰이 사용자별 MCP 프로토콜 세션을 생성하지는 않습니다.
  사용자별 프로토콜 격리가 필요한 애플리케이션은 클라이언트 생명주기를 직접 관리해야 합니다.
- 서버 모듈과 달리 클라이언트 구현체는 `HttpClient` 및 `WebClient` 모두에서 SSE 전송을 지원합니다.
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

`application.yml`에서 인가 서버를 구성합니다:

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
      # "user"라는 이름의 단일 사용자
      name: user
      password: password

server:
  servlet:
    session:
      cookie:
        # 기본 쿠키 이름(JSESSIONID) 재정의.
        # 이를 통해 localhost에서 여러 Spring 앱을 실행할 수 있으며, 각자 고유한 쿠키를 갖게 됩니다.
        # 그렇지 않으면 쿠키가 포트를 고려하지 않기 때문에 서로 혼동될 수 있습니다.
        name: MCP_AUTHORIZATION_SERVER_SESSIONID
```

그런 다음 보안 필터 체인(security filter chain)을 통해 인가 서버 기능을 활성화합니다:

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
- 모든 클라이언트가 '모든' `resource` 식별자를 지원합니다.
:::

## 샘플 및 연동 {#_samples_and_integrations}

[samples 디렉터리](https://github.com/spring-ai-community/mcp-security/tree/main/samples)에는 통합 테스트를 포함하여 이 프로젝트의 모든 모듈에 대한 작동 예제가 포함되어 있습니다.

`mcp-server-security` 및 이를 지원하는 `mcp-authorization-server`를 사용하여 다음과 연동할 수 있습니다:

- Cursor
- Claude Desktop
- [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector)

::: info
[MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector)를 사용할 때는 CSRF 및 CORS 보호를 비활성화해야 할 수 있습니다.
:::

## 추가 리소스 {#_additional_resources}

- [MCP Authorization Specification](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization#communication-security)
- [MCP Security GitHub Repository](https://github.com/spring-ai-community/mcp-security)
- [Sample Applications](https://github.com/spring-ai-community/mcp-security/tree/main/samples)
- [MCP Authorization Specification](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization)
- [Spring Security OAuth 2.0 Resource Server](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/index.html)
- [Spring Security OAuth 2.0 Client](https://docs.spring.io/spring-security/reference/servlet/oauth2/client/index.html)
- [Spring Authorization Server](https://docs.spring.io/spring-security/reference/7.0/servlet/oauth2/authorization-server/index.html)