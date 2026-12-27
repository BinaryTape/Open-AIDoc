# MCP Security

::: info コミュニティ管理
MCP Securityは、Spring AIプロジェクト外でコミュニティによって管理されており、独自のスケジュールでリリースされています。
その[ドキュメント](https://github.com/spring-ai-community/mcp-security)が公式な情報源（source of truth）であり、質問や課題は[イシュートラッカー](https://github.com/spring-ai-community/mcp-security/issues)に報告してください。
他のすべてのコミュニティプロジェクトと同様に、Spring AIのサポートおよびセキュリティポリシーの対象外です。[サポートとセキュリティ](../integrations/community/index.md#community-support)を参照してください。
:::

::: info
これは現在開発進行中（work in progress）です。
将来のリリースでドキュメントやAPIが変更される可能性があります。
:::

MCP Securityは、Spring AIで構築されたMCPサーバーおよびクライアントにOAuth 2.0およびAPIキーのセキュリティを追加するコミュニティプロジェクトです。

サポートされている最新のSpring AIバージョンについては、プロジェクトリポジトリを確認してください。

## 概要 {#_overview}

MCP Securityは、主に3つのコンポーネントを提供します。

- **MCP Server Security** - Spring AI MCPサーバー向けのOAuth 2.0リソースサーバーおよびAPIキー認証
- **MCP Client Security** - Spring AI MCPクライアント向けのOAuth 2.0クライアントサポート
- **MCP Authorization Server** - MCP固有の機能で拡張されたSpring Authorization Server

このプロジェクトにより、開発者は次のことが可能になります。

- OAuth 2.0認証およびAPIキーベースのアクセスによるMCPサーバーの保護
- OAuth 2.0認可フローを使用したMCPクライアントの構成
- MCPワークフロー専用に設計された認可サーバーのセットアップ
- MCPツールおよびリソースに対するきめ細かなアクセス制御の実装

## MCP Server Security {#_mcp_server_security}

MCP Server Securityモジュールは、[Spring AIのMCPサーバー](./server/index.md)向けにOAuth 2.0リソースサーバー機能を提供します。
また、APIキーベースの認証に対する基本的なサポートも提供します。

::: warning
このモジュールは、Spring WebMVCベースのサーバーとのみ互換性があります。
:::

### 依存関係 {#_dependencies}

プロジェクトに以下の依存関係を追加します。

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

    <!-- OPTIONAL: For OAuth2 support -->
    <dependency>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-oauth2-resource-server</artifactId>
    </dependency>
</dependencies>
```

```groovy [Gradle]
implementation 'org.springaicommunity:mcp-server-security'
implementation 'org.springframework.boot:spring-boot-starter-security'

// OPTIONAL: For OAuth2 support
implementation 'org.springframework.boot:spring-boot-starter-oauth2-resource-server'
```

:::

### OAuth 2.0の構成 {#_oauth_2_0_configuration}

#### 基本的なOAuth 2.0セットアップ {#_basic_oauth_2_0_setup}

まず、`application.properties`でMCPサーバーを有効にします。

```properties
spring.ai.mcp.server.name=my-cool-mcp-server
# Supported protocols: STREAMABLE, STATELESS
spring.ai.mcp.server.protocol=STREAMABLE
```

次に、提供されているMCPコンフィギュレーターを使用して、Spring Securityの標準APIでセキュリティを構成します。

```java
@Configuration
@EnableWebSecurity
class McpServerConfiguration {

    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
    private String issuerUrl;

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // Enforce authentication with token on EVERY request
                .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
                // Configure OAuth2 on the MCP server
                .with(
                        McpServerOAuth2Configurer.mcpServerOAuth2(),
                        (mcpAuthorization) -> {
                            // REQUIRED: the issuerURI
                            mcpAuthorization.authorizationServer(issuerUrl);
                            // OPTIONAL: enforce the `aud` claim in the JWT token.
                            // Not all authorization servers support resource indicators,
                            // so it may be absent. Defaults to `false`.
                            // See RFC 8707 Resource Indicators for OAuth 2.0
                            // https://www.rfc-editor.org/rfc/rfc8707.html
                            mcpAuthorization.validateAudienceClaim(true);
                        }
                )
                .build();
    }
}
```

#### ツール呼び出しのみを保護する {#_securing_tool_calls_only}

他のMCP操作（`initialize`や`tools/list`など）をパブリックなままにし、ツール呼び出しのみを保護するようにサーバーを構成できます。

```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity // Enable annotation-driven security
class McpServerConfiguration {

    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
    private String issuerUrl;

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // Open every request on the server
                .authorizeHttpRequests(auth -> {
                    auth.requestMatcher("/mcp").permitAll();
                    auth.anyRequest().authenticated();
                })
                // Configure OAuth2 on the MCP server
                .with(
                        McpResourceServerConfigurer.mcpServerOAuth2(),
                        (mcpAuthorization) -> {
                            // REQUIRED: the issuerURI
                            mcpAuthorization.authorizationServer(issuerUrl);
                        }
                )
                .build();
    }
}
```

その後、[メソッドセキュリティ](https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html)とともに`@PreAuthorize`アノテーションを使用してツール呼び出しを保護します。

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

また、`SecurityContextHolder`を使用して、ツールメソッドから現在の認証情報に直接アクセスすることもできます。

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

### APIキー認証 {#_api_key_authentication}

MCP Server Securityモジュールは、APIキーベースの認証もサポートしています。
`ApiKeyEntity`オブジェクトを格納するために、`ApiKeyEntityRepository`の独自の実装を提供する必要があります。

デフォルトの`ApiKeyEntityImpl`とともに、`InMemoryApiKeyEntityRepository`を使用したサンプル実装を利用できます。

::: warning
`InMemoryApiKeyEntityRepository`はAPIキーの保存にbcryptを使用しており、計算コストが高くなります。
高トラフィックの本番環境での使用には適していません。
本番環境では、独自の`ApiKeyEntityRepository`を実装してください。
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
                            // REQUIRED: the repo for API keys
                            apiKey.apiKeyRepository(apiKeyRepository());

                            // OPTIONAL: name of the header containing the API key.
                            // Here for example, api keys will be sent with "CUSTOM-API-KEY: <value>"
                            // Replaces .authenticationConverter(...) (see below)
                            //
                            // apiKey.headerName("CUSTOM-API-KEY");

                            // OPTIONAL: custom converter for transforming an http request
                            // into an authentication object. Useful when the header is
                            // "Authorization: Bearer <value>".
                            // Replaces .headerName(...) (see above)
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
     * Provide a repository of {@link ApiKeyEntity}.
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

この構成により、`X-API-key: api01.mycustomapikey`ヘッダーを使用してMCPサーバーを呼び出すことができます。

### 既知の制限事項 {#_known_limitations}

::: warning
- 非推奨となったSSEトランスポートはサポートされていません。
  [Streamable HTTP](./server/streamable-http.md)または[ステートレストランスポート](./server/stateless.md)を使用してください。
- WebFluxベースのサーバーはサポートされていません。
- 不透明トークン（Opaque token）はサポートされていません。
  JWTを使用してください。
:::

## MCP Client Security {#_mcp_client_security}

MCP Client Securityモジュールは、[Spring AIのMCPクライアント](./client/index.md)向けにOAuth 2.0サポートを提供し、HttpClientベースのクライアント（`spring-ai-starter-mcp-client`由来）とWebClientベースのクライアント（`spring-ai-starter-mcp-client-webflux`由来）の両方をサポートします。

::: warning
このモジュールは`McpSyncClient`のみをサポートしています。
:::

### 依存関係 {#_dependencies_2}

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

### 認可フロー {#_authorization_flows}

トークンを取得するために、3つのOAuth 2.0フローを利用できます。

- **認可コードフロー（Authorization Code Flow）** - すべてのMCPリクエストがユーザーリクエストのコンテキスト内で行われる場合の、ユーザーレベルの権限向け
- **クライアントクレデンシャルフロー（Client Credentials Flow）** - 人間が介在しないマシン間（machine-to-machine）のユースケース向け
- **ハイブリッドフロー（Hybrid Flow）** - 一部の操作（`initialize`や`tools/list`など）はユーザーが存在せずに行われ、ツール呼び出しにはユーザーレベルの権限が必要となるシナリオ向けに両方のフローを組み合わせたもの

::: tip
ユーザーレベルの権限があり、すべてのMCPリクエストがユーザーコンテキスト内で発生する場合は認可コードフローを使用します。
マシン間通信にはクライアントクレデンシャルを使用します。
ツールの検出がユーザーの不在時に起動時に行われるため、MCPクライアント構成にSpring Bootプロパティを使用する場合はハイブリッドフローを使用します。
:::

::: warning
これらのフローは、送信される各HTTPリクエストにリクエストごとのトークンを付加しますが、各ユーザーに独自のMCPプロトコルセッションを提供するわけではありません。
自動構成されたMCPクライアントはアプリケーションスコープのシングルトンであり、ステートフルトランスポートはそのクライアントBeanのライフタイム中`Mcp-Session-Id`を保持するため、そのBeanのすべてのユーザーが1つのMCPセッションを共有します。
ユーザーを分離するためにMCPセッションに依存しないでください。また、呼び出すMCPサーバーも同様に依存していないことを確認してください。

詳細な影響およびユーザーごとのプロトコル分離を取得する方法については、[クライアントスコープとセッション境界](./client/index.md#client-scope-and-session-boundaries)を参照してください。
:::

### 共通のセットアップ {#_common_setup}

すべてのフローにおいて、`application.properties`でSpring SecurityのOAuth2クライアントサポートを有効にします。

```properties
# Ensure MCP clients are sync
spring.ai.mcp.client.type=SYNC

# For authorization_code or hybrid flow
spring.security.oauth2.client.registration.authserver.client-id=<THE CLIENT ID>
spring.security.oauth2.client.registration.authserver.client-secret=<THE CLIENT SECRET>
spring.security.oauth2.client.registration.authserver.authorization-grant-type=authorization_code
spring.security.oauth2.client.registration.authserver.provider=authserver

# For client_credentials or hybrid flow
spring.security.oauth2.client.registration.authserver-client-credentials.client-id=<THE CLIENT ID>
spring.security.oauth2.client.registration.authserver-client-credentials.client-secret=<THE CLIENT SECRET>
spring.security.oauth2.client.registration.authserver-client-credentials.authorization-grant-type=client_credentials
spring.security.oauth2.client.registration.authserver-client-credentials.provider=authserver

# Authorization server configuration
spring.security.oauth2.client.provider.authserver.issuer-uri=<THE ISSUER URI OF YOUR AUTH SERVER>
```

次に、OAuth2クライアント機能を有効化する構成クラスを作成します。

```java
@Configuration
@EnableWebSecurity
class SecurityConfiguration {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // in this example, the client app has no security on its endpoints
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
                // turn on OAuth2 support
                .oauth2Client(Customizer.withDefaults())
                .build();
    }
}
```

### HttpClientベースのクライアント {#_httpclient_based_clients}

`spring-ai-starter-mcp-client`を使用する場合は、`McpSyncHttpClientRequestCustomizer` Beanを構成します。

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
        // The clientRegistration name, "authserver",
        // must match the name in application.properties
        return new OAuth2AuthorizationCodeSyncHttpRequestCustomizer(
                clientManager,
                "authserver"
        );
    }
}
```

利用可能なカスタマイザー：

- `OAuth2AuthorizationCodeSyncHttpRequestCustomizer` - 認可コードフロー用
- `OAuth2ClientCredentialsSyncHttpRequestCustomizer` - クライアントクレデンシャルフロー用
- `OAuth2HybridSyncHttpRequestCustomizer` - ハイブリッドフロー用

### WebClientベースのクライアント {#_webclient_based_clients}

`spring-ai-starter-mcp-client-webflux`を使用する場合は、MCP `ExchangeFilterFunction`を使用して`WebClient.Builder`を構成します。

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
        // The clientRegistration name, "authserver", must match the name in application.properties
        return WebClient.builder().filter(
                new McpOAuth2AuthorizationCodeExchangeFilterFunction(
                        clientManager,
                        "authserver"
                )
        );
    }
}
```

利用可能なフィルター関数：

- `McpOAuth2AuthorizationCodeExchangeFilterFunction` - 認可コードフロー用
- `McpOAuth2ClientCredentialsExchangeFilterFunction` - クライアントクレデンシャルフロー用
- `McpOAuth2HybridExchangeFilterFunction` - ハイブリッドフロー用

### Spring AIの自動構成の回避策 {#_working_around_spring_ai_autoconfiguration}

Spring AIの自動構成は起動時にMCPクライアントを初期化するため、ユーザーベースの認証で問題が発生する可能性があります。
これを回避するには、次の方法があります。

#### オプション1: クライアント初期化の遅延 {#_option_1_defer_client_initialization}

`spring.ai.mcp.client.initialized=false`を設定して、自動構成されたクライアントが起動時にサーバーに接続しないようにします。
これにより、クライアントは最初のリクエスト時に、そのリクエストの認証情報を使用して初期化されます。

```properties
spring.ai.mcp.client.initialized=false
```

デフォルトの`ToolCallbackResolver`は起動時にMCPサーバーのツールを一覧表示しないため、空のリゾルバーに置き換える必要はありません。

#### オプション2: プログラムによるクライアント構成 {#_option_2_programmatic_client_configuration}

Spring Bootプロパティを使用する代わりに、プログラムでMCPクライアントを構成します。
HttpClientベースのクライアントの場合：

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

WebClientベースのクライアントの場合：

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

次に、クライアントをチャットクライアントに追加します。

```java
var chatResponse = chatClient.prompt("Prompt the LLM to do the thing")
        .tools(new SyncMcpToolCallbackProvider(
                mcpClient1, mcpClient2, mcpClient3))
        .call()
        .content();
```

### 既知の制限事項 {#_known_limitations_2}

::: warning
- Spring WebFluxサーバーはサポートされていません。
- Spring AIの自動構成はアプリケーション起動時にMCPクライアントを初期化するため、ユーザーベースの認証には回避策が必要です。
- セッションは共有クライアントBeanに属しているため、リクエストごとのトークンはユーザーごとのMCPプロトコルセッションを作成しません。
  ユーザーごとのプロトコル分離を必要とするアプリケーションは、クライアントのライフサイクルを自身で管理する必要があります。
- サーバーモジュールとは異なり、クライアント実装は`HttpClient`と`WebClient`の両方でSSEトランスポートをサポートしています。
:::

## MCP Authorization Server {#_mcp_authorization_server}

MCP Authorization Serverモジュールは、動的クライアント登録（Dynamic Client Registration）やリソースインジケーター（Resource Indicators）など、[MCP認可仕様](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization)に関連する機能で[Spring SecurityのOAuth 2.0 Authorization Server](https://docs.spring.io/spring-security/reference/7.0/servlet/oauth2/authorization-server/index.html)を拡張します。

### 依存関係 {#_dependencies_3}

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

### 構成 {#_configuration}

`application.yml`で認可サーバーを構成します。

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
      # A single user, named "user"
      name: user
      password: password

server:
  servlet:
    session:
      cookie:
        # Override the default cookie name (JSESSIONID).
        # This allows running multiple Spring apps on localhost, and they'll each have their own cookie.
        # Otherwise, since the cookies do not take the port into account, they are confused.
        name: MCP_AUTHORIZATION_SERVER_SESSIONID
```

次に、セキュリティフィルターチェーンを使用して認可サーバー機能を有効化します。

```java
@Bean
SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
            // all requests must be authenticated
            .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
            // enable authorization server customizations
            .with(McpAuthorizationServerConfigurer.mcpAuthorizationServer(), withDefaults())
            // enable form-based login, for user "user"/"password"
            .formLogin(withDefaults())
            .build();
}
```

### 既知の制限事項 {#_known_limitations_3}

::: warning
- Spring WebFluxサーバーはサポートされていません。
- すべてのクライアントがすべての`resource`識別子をサポートします。
:::

## サンプルとインテグレーション {#_samples_and_integrations}

[サンプルディレクトリ](https://github.com/spring-ai-community/mcp-security/tree/main/samples)には、統合テストを含む、このプロジェクトのすべてのモジュールの動作例が含まれています。

`mcp-server-security`と、それをサポートする`mcp-authorization-server`を使用することで、以下と統合できます。

- Cursor
- Claude Desktop
- [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector)

::: info
[MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector)を使用する場合、CSRFおよびCORS保護を無効にする必要がある場合があります。
:::

## その他のリソース {#_additional_resources}

- [MCP認可仕様](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization#communication-security)
- [MCP Security GitHubリポジトリ](https://github.com/spring-ai-community/mcp-security)
- [サンプルアプリケーション](https://github.com/spring-ai-community/mcp-security/tree/main/samples)
- [MCP認可仕様](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization)
- [Spring Security OAuth 2.0 Resource Server](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/index.html)
- [Spring Security OAuth 2.0 Client](https://docs.spring.io/spring-security/reference/servlet/oauth2/client/index.html)
- [Spring Authorization Server](https://docs.spring.io/spring-security/reference/7.0/servlet/oauth2/authorization-server/index.html)