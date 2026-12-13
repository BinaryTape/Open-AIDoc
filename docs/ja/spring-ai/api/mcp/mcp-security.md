# MCP Security

::: info
これは現在開発中の機能（Work in progress）です。ドキュメントおよび API は今後のリリースで変更される可能性があります。
:::

Spring AI MCP Security モジュールは、Spring AI における Model Context Protocol 実装に対して、包括的な OAuth 2.0 および API キーベースのセキュリティサポートを提供します。このコミュニティ主導のプロジェクトにより、開発者は業界標準の認証および認可メカニズムを使用して、MCP サーバーとクライアントの両方を保護できるようになります。

::: info
このモジュールは [spring-ai-community/mcp-security](https://github.com/spring-ai-community/mcp-security) プロジェクトの一部です。
これはコミュニティ主導のプロジェクトであり、現時点では Spring AI や MCP プロジェクトによって公式に承認されているものではありません。
サポートされている最新の Spring AI のバージョンについては、プロジェクトのリポジトリを確認してください。
:::

## 概要 {#_overview}

MCP Security モジュールは、主に3つのコンポーネントを提供します。

- **MCP Server Security** - Spring AI MCP サーバー向けの OAuth 2.0 リソースサーバーおよび API キー認証
- **MCP Client Security** - Spring AI MCP クライアント向けの OAuth 2.0 クライアントサポート
- **MCP Authorization Server** - MCP 固有の機能で拡張された Spring Authorization Server

このプロジェクトにより、開発者は以下のことが可能になります。

- OAuth 2.0 認証および API キーベースのアクセスにより MCP サーバーを保護する
- OAuth 2.0 認可フローを使用して MCP クライアントを設定する
- MCP ワークフロー専用に設計された認可サーバーをセットアップする
- MCP ツールおよびリソースに対するきめ細かなアクセス制御を実装する

## MCP Server Security {#_mcp_server_security}

MCP Server Security モジュールは、[Spring AI の MCP サーバー](./mcp-server-boot-starter-docs.md)向けに OAuth 2.0 リソースサーバー機能を提供します。
また、API キーベースの認証に関する基本的なサポートも提供します。

::: warning
このモジュールは Spring WebMVC ベースのサーバーとのみ互換性があります。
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

### OAuth 2.0 の設定 {#_oauth_2_0_configuration}

#### 基本的な OAuth 2.0 のセットアップ {#_basic_oauth_2_0_setup}

まず、`application.properties` で MCP サーバーを有効にします。

```properties
spring.ai.mcp.server.name=my-cool-mcp-server
# サポートされているプロトコル: STREAMABLE, STATELESS
spring.ai.mcp.server.protocol=STREAMABLE
```

次に、提供されている MCP コンフィギュレーターを使用して、Spring Security の標準 API でセキュリティを設定します。

```java
@Configuration
@EnableWebSecurity
class McpServerConfiguration {

    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
    private String issuerUrl;

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // すべてのリクエストに対してトークンによる認証を強制
                .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
                // MCP サーバーで OAuth2 を設定
                .with(
                        McpServerOAuth2Configurer.mcpServerOAuth2(),
                        (mcpAuthorization) -> {
                            // 必須: issuerURI
                            mcpAuthorization.authorizationServer(issuerUrl);
                            // 任意: JWT トークン内の `aud` クレームを検証
                            // すべての認可サーバーがリソースインジケーターをサポートしているわけではないため、
                            // 存在しない場合があります。デフォルトは `false` です。
                            // RFC 8707 Resource Indicators for OAuth 2.0 を参照してください
                            // https://www.rfc-editor.org/rfc/rfc8707.html
                            mcpAuthorization.validateAudienceClaim(true);
                        }
                )
                .build();
    }
}
```

#### ツール呼び出しのみを保護する {#_securing_tool_calls_only}

他の MCP 操作（`initialize` や `tools/list` など）はパブリックのままにして、ツール呼び出しのみを保護するようにサーバーを設定できます。

```java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity // アノテーション駆動のセキュリティを有効化
class McpServerConfiguration {

    @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri}")
    private String issuerUrl;

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // サーバー上のすべてのリクエストを開放
                .authorizeHttpRequests(auth -> {
                    auth.requestMatcher("/mcp").permitAll();
                    auth.anyRequest().authenticated();
                })
                // MCP サーバーで OAuth2 を設定
                .with(
                        McpResourceServerConfigurer.mcpServerOAuth2(),
                        (mcpAuthorization) -> {
                            // 必須: issuerURI
                            mcpAuthorization.authorizationServer(issuerUrl);
                        }
                )
                .build();
    }
}
```

次に、[メソッドセキュリティ](https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html)と `@PreAuthorize` アノテーションを使用して、ツール呼び出しを保護します。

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

また、`SecurityContextHolder` を使用して、ツールメソッドから現在の認証情報に直接アクセスすることもできます。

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

### API キー認証 {#_api_key_authentication}

MCP Server Security モジュールは、API キーベースの認証もサポートしています。`ApiKeyEntity` オブジェクトを保存するために、`ApiKeyEntityRepository` の独自実装を提供する必要があります。

デフォルトの `ApiKeyEntityImpl` とともに、`InMemoryApiKeyEntityRepository` を使用したサンプル実装が利用可能です。

::: warning
`InMemoryApiKeyEntityRepository` は API キーの保存に bcrypt を使用しており、計算コストが高くなります。トラフィックの多い本番環境での使用には適していません。本番環境では、独自の `ApiKeyEntityRepository` を実装してください。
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
                            // 必須: API キー用のリポジトリ
                            apiKey.apiKeyRepository(apiKeyRepository());

                            // 任意: API キーを含むヘッダーの名前。
                            // 例えばここでは、API キーは "CUSTOM-API-KEY: <value>" として送信されます
                            // .authenticationConverter(...) を置き換えます（下記参照）
                            //
                            // apiKey.headerName("CUSTOM-API-KEY");

                            // 任意: HTTP リクエストを認証オブジェクトに変換するカスタムコンバーター。
                            // ヘッダーが "Authorization: Bearer <value>" の場合に便利です。
                            // .headerName(...) を置き換えます（上記参照）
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
     * {@link ApiKeyEntity} のリポジトリを提供します。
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

この設定により、`X-API-key: api01.mycustomapikey` ヘッダーを付与して MCP サーバーを呼び出すことができます。

### 既知の制限事項 {#_known_limitations}

::: warning
- 非推奨となった SSE トランスポートはサポートされていません。[Streamable HTTP](./mcp-streamable-http-server-boot-starter-docs.md) または [ステートレストランスポート](./mcp-stateless-server-boot-starter-docs.md) を使用してください。
- WebFlux ベースのサーバーはサポートされていません。
- 不透明トークン（Opaque token）はサポートされていません。JWT を使用してください。
:::

## MCP Client Security {#_mcp_client_security}

MCP Client Security モジュールは、[Spring AI の MCP クライアント](./mcp-client-boot-starter-docs.md)向けに OAuth 2.0 サポートを提供し、HttpClient ベースのクライアント（`spring-ai-starter-mcp-client`）と WebClient ベースのクライアント（`spring-ai-starter-mcp-client-webflux`）の両方をサポートしています。

::: warning
このモジュールは `McpSyncClient` のみをサポートしています。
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

トークンを取得するために、3つの OAuth 2.0 フローを利用できます。

- **Authorization Code Flow（認可コードフロー）** - すべての MCP リクエストがユーザーリクエストのコンテキスト内で行われる場合の、ユーザーレベルの権限向け
- **Client Credentials Flow（クライアントクレデンシャルフロー）** - 人間が介在しないマシンツーマシン（M2M）のユースケース向け
- **Hybrid Flow（ハイブリッドフロー）** - 一部の操作（`initialize` や `tools/list` など）はユーザー不在で実行されるものの、ツール呼び出しにはユーザーレベルの権限が必要となるシナリオ向けに両方のフローを組み合わせたもの

::: tip
ユーザーレベルの権限があり、すべての MCP リクエストがユーザーコンテキスト内で発生する場合は認可コードフローを使用します。マシンツーマシンの通信にはクライアントクレデンシャルを使用します。MCP クライアントの設定に Spring Boot プロパティを使用している場合は、ツールの検出がユーザー不在の起動時に行われるため、ハイブリッドフローを使用してください。
:::

::: warning
これらのフローは、送信される各 HTTP リクエストにリクエストごとのトークンを付与しますが、各ユーザーに独自の MCP プロトコルセッションを提供するわけではありません。
自動設定される MCP クライアントはアプリケーションスコープのシングルトンであり、ステートフルトランスポートはそのクライアント Bean の有効期間中 `Mcp-Session-Id` を保持するため、その Bean のすべてのユーザーが1つの MCP セッションを共有することになります。
ユーザーの分離を MCP セッションに依存しないでください。また、呼び出し先の MCP サーバーもそれに依存していないことを確認してください。

完全な影響およびユーザーごとのプロトコル分離を実現する方法については、[クライアントスコープとセッション境界](./mcp-client-boot-starter-docs.md#client-scope-and-session-boundaries) を参照してください。
:::

### 共通のセットアップ {#_common_setup}

すべてのフローにおいて、`application.properties` で Spring Security の OAuth2 クライアントサポートを有効にします。

```properties
# MCP クライアントが同期（SYNC）であることを確認
spring.ai.mcp.client.type=SYNC

# authorization_code または hybrid フロー用
spring.security.oauth2.client.registration.authserver.client-id=<THE CLIENT ID>
spring.security.oauth2.client.registration.authserver.client-secret=<THE CLIENT SECRET>
spring.security.oauth2.client.registration.authserver.authorization-grant-type=authorization_code
spring.security.oauth2.client.registration.authserver.provider=authserver

# client_credentials または hybrid フロー用
spring.security.oauth2.client.registration.authserver-client-credentials.client-id=<THE CLIENT ID>
spring.security.oauth2.client.registration.authserver-client-credentials.client-secret=<THE CLIENT SECRET>
spring.security.oauth2.client.registration.authserver-client-credentials.authorization-grant-type=client_credentials
spring.security.oauth2.client.registration.authserver-client-credentials.provider=authserver

# 認可サーバーの設定
spring.security.oauth2.client.provider.authserver.issuer-uri=<THE ISSUER URI OF YOUR AUTH SERVER>
```

次に、OAuth2 クライアント機能を有効にする設定クラスを作成します。

```java
@Configuration
@EnableWebSecurity
class SecurityConfiguration {

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                // この例では、クライアントアプリのエンドポイントにセキュリティは設定されていません
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll())
                // OAuth2 サポートを有効化
                .oauth2Client(Customizer.withDefaults())
                .build();
    }
}
```

### HttpClient ベースのクライアント {#_httpclient_based_clients}

`spring-ai-starter-mcp-client` を使用する場合は、`McpSyncHttpClientRequestCustomizer` Bean を設定します。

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
        // clientRegistration 名 "authserver" は、
        // application.properties の名前と一致している必要があります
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

### WebClient ベースのクライアント {#_webclient_based_clients}

`spring-ai-starter-mcp-client-webflux` を使用する場合は、MCP の `ExchangeFilterFunction` を使用して `WebClient.Builder` を設定します。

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
        // clientRegistration 名 "authserver" は、application.properties の名前と一致している必要があります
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

### Spring AI の自動設定の回避策 {#_working_around_spring_ai_autoconfiguration}

Spring AI の自動設定（Autoconfiguration）は起動時に MCP クライアントを初期化するため、ユーザーベースの認証で問題が発生する可能性があります。これを回避するには、次のいずれかを行います。

#### 選択肢 1: @Tool の自動設定を無効化する {#_option_1_disable_tool_auto_configuration}

空の `ToolCallbackResolver` Bean を公開して、Spring AI の `@Tool` 自動設定を無効にします。

```java
@Configuration
public class McpConfiguration {

    @Bean
    ToolCallbackResolver resolver() {
        return new StaticToolCallbackResolver(List.of());
    }
}
```

#### 選択肢 2: プログラムによるクライアント設定 {#_option_2_programmatic_client_configuration}

Spring Boot プロパティを使用する代わりに、プログラムで MCP クライアントを設定します。HttpClient ベースのクライアントの場合：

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

WebClient ベースのクライアントの場合：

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

その後、チャットクライアントにそのクライアントを追加します。

```java
var chatResponse = chatClient.prompt("Prompt the LLM to do the thing")
        .tools(new SyncMcpToolCallbackProvider(
                mcpClient1, mcpClient2, mcpClient3))
        .call()
        .content();
```

### 既知の制限事項 {#_known_limitations_2}

::: warning
- Spring WebFlux サーバーはサポートされていません。
- Spring AI の自動設定はアプリ起動時に MCP クライアントを初期化するため、ユーザーベースの認証には回避策が必要です。
- セッションは共有されたクライアント Bean に属しているため、リクエストごとのトークンによってユーザーごとの MCP プロトコルセッションが作成されるわけではありません。
  ユーザーごとのプロトコル分離が必要なアプリケーションは、クライアントのライフサイクルを独自に管理する必要があります。
- サーバーモジュールとは異なり、クライアント実装は `HttpClient` と `WebClient` の両方で SSE トランスポートをサポートしています。
:::

## MCP Authorization Server {#_mcp_authorization_server}

MCP Authorization Server モジュールは、動的クライアント登録（Dynamic Client Registration）やリソースインジケーター（Resource Indicators）など、[MCP 認可仕様](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization)に関連する機能で [Spring Security の OAuth 2.0 Authorization Server](https://docs.spring.io/spring-security/reference/7.0/servlet/oauth2/authorization-server/index.html) を拡張します。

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

### 設定 {#_configuration}

`application.yml` で認可サーバーを設定します。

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
      # "user" という名前の単一ユーザー
      name: user
      password: password

server:
  servlet:
    session:
      cookie:
        # デフォルトの Cookie 名 (JSESSIONID) をオーバーライドします。
        # これにより、localhost 上で複数の Spring アプリを実行でき、それぞれが独自の Cookie を持つようになります。
        # オーバーライドしない場合、Cookie がポートを考慮しないため混同されてしまいます。
        name: MCP_AUTHORIZATION_SERVER_SESSIONID
```

次に、セキュリティフィルターチェーンを使用して認可サーバー機能を有効にします。

```java
@Bean
SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
    return http
            // すべてのリクエストが認証されている必要があります
            .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
            // 認可サーバーのカスタマイズを有効化
            .with(McpAuthorizationServerConfigurer.mcpAuthorizationServer(), withDefaults())
            // ユーザー "user"/"password" 向けのフォームベースログインを有効化
            .formLogin(withDefaults())
            .build();
}
```

### 既知の制限事項 {#_known_limitations_3}

::: warning
- Spring WebFlux サーバーはサポートされていません。
- すべてのクライアントがすべての `resource` 識別子をサポートします。
:::

## サンプルとインテグレーション {#_samples_and_integrations}

[samples ディレクトリ](https://github.com/spring-ai-community/mcp-security/tree/main/samples)には、統合テストを含む、このプロジェクトのすべてのモジュールの動作例が含まれています。

`mcp-server-security` とサポートする `mcp-authorization-server` を使用することで、以下と統合できます。

- Cursor
- Claude Desktop
- [MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector)

::: info
[MCP Inspector](https://modelcontextprotocol.io/docs/tools/inspector) を使用する場合は、CSRF および CORS 保護を無効にする必要がある場合があります。
:::

## 追加リソース {#_additional_resources}

- [MCP 認可仕様（MCP Authorization Specification）](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization#communication-security)
- [MCP Security GitHub リポジトリ](https://github.com/spring-ai-community/mcp-security)
- [サンプルアプリケーション](https://github.com/spring-ai-community/mcp-security/tree/main/samples)
- [MCP 認可仕様（MCP Authorization Specification）](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization)
- [Spring Security OAuth 2.0 Resource Server](https://docs.spring.io/spring-security/reference/servlet/oauth2/resource-server/index.html)
- [Spring Security OAuth 2.0 Client](https://docs.spring.io/spring-security/reference/servlet/oauth2/client/index.html)
- [Spring Authorization Server](https://docs.spring.io/spring-security/reference/7.0/servlet/oauth2/authorization-server/index.html)