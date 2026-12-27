# MCP 2026-07-28 ("Modern") 연결

Streamable-HTTP 또는 STDIO 연결은 상태 비저장(stateless) 방식이며 `initialize` 핸드셰이크가 없는 [2026-07-28 MCP 사양 개정판](https://modelcontextprotocol.io/specification/2026-07-28)("modern" 프로토콜)을 사용할 수 있습니다.
연결의 `protocol` 속성이 `MODERN`이면 모던(modern) 연결로 동작하며, 해당 속성이 없는 연결은 기존 레거시(legacy) 프로토콜을 유지합니다.
동일한 애플리케이션 내에서 레거시 연결과 모던 연결을 함께 사용할 수 있으며, 자동 구성된 `SyncMcpToolCallbackProvider` 빈이 양쪽의 도구를 모두 반환합니다.

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            billing:
              url: http://localhost:8081
            tickets:
              url: http://localhost:8080
              protocol: MODERN
```

모던 클라이언트는 서버와 통신하지 않고 생성되므로 `spring.ai.mcp.client.initialized`가 적용되지 않으며, 연결에 `listen=true`를 설정하지 않는 한 시작 시점에 모던 서버로 아무것도 전송되지 않습니다([변경 알림](#_change_notifications) 참조).
모던 Streamable-HTTP 연결은 두 클라이언트 스타터 모두에서 MCP Java SDK의 JDK `HttpClient` 트랜스포트를 사용합니다.
모던 STDIO 연결은 애플리케이션 시작 시 서버 프로세스를 시작합니다([STDIO 연결](#mcp-modern-stdio-connections) 참조).
본 섹션에서 언급되는 `McpClient`, `McpSyncClient`, `McpAsyncClient`, `McpHttpRequestCustomizer` 등의 클라이언트 및 트랜스포트 타입은 동일한 이름을 가진 레거시 클래스가 아니라, `io.modelcontextprotocol.modern.client` 패키지 및 그 하위 `transport` 패키지에 속한 타입들입니다.
서버 측 내용은 [MCP 2026-07-28 ("Modern") 서버](../server/modern.md)를 참조하세요.

::: info
모던 연결을 사용하려면 MCP Java SDK `2.2.0` 이상 버전이 필요합니다.
두 클라이언트 타입 모두에서 작동합니다.
이어지는 섹션에서는 기본 동기(synchronous) 타입을 설명하며, `spring.ai.mcp.client.type=ASYNC`의 경우 [비동기 클라이언트 타입](#_asynchronous_client_type)을 참조하세요.
:::

## 모던 연결 속성 {#_modern_connection_properties}

아래의 `protocol`, `client-scope`, `listen` 속성은 STDIO 연결의 경우 `spring.ai.mcp.client.stdio.connections.[name]` 하위에 동일하게 적용됩니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.mcp.client.streamable-http.connections.[name].protocol` | 연결이 사용할 프로토콜: `LEGACY` 또는 `MODERN`. | `LEGACY` |
| `spring.ai.mcp.client.streamable-http.connections.[name].client-scope` | 모던 연결을 처리하는 클라이언트 수. `PER_REQUEST`는 도구가 확인(resolve)될 때마다 클라이언트를 생성하며, `ChatClient`는 요청당 한 번 도구를 확인합니다. `SHARED`는 시작 시 하나의 클라이언트를 생성하여 단일 아이덴티티로 서버를 호출하는 애플리케이션에 적합합니다. `CUSTOM`은 애플리케이션의 `SyncModernMcpClientScope` 빈(`type=ASYNC`인 경우 `AsyncModernMcpClientScope`)이 각 요청의 클라이언트(예: 사용자별 클라이언트)를 선택하도록 합니다. | `PER_REQUEST` |
| `spring.ai.mcp.client.streamable-http.connections.[name].listen` | 서버가 도구 변경을 알릴 때 보관된 도구 목록을 즉시 폐기할 수 있도록 모던 연결 서버에 대한 리슨 스트림(listen stream)을 열어둘지 여부입니다. [변경 알림](#_change_notifications)을 참조하세요. | `false` |
| `spring.ai.mcp.client.request-timeout` | 요청을 전송하고 응답이 도착할 때까지 서버와의 단일 통신에 대한 타임아웃입니다. 레거시 클라이언트도 동일한 속성을 사용합니다. | `20s` |
| `spring.ai.mcp.client.modern.call-timeout` | 모든 통신과 입력 대기 시간을 포함한 전체 호출에 대한 타임아웃입니다. | - |
| `spring.ai.mcp.client.modern.unreachable-cool-down` | 연결할 수 없는 서버에 도구를 다시 요청하기 전까지 대기하는 시간(쿨다운)입니다. 이 시간 동안 해당 서버의 도구는 제외되며 다른 연결의 도구는 계속 사용할 수 있습니다. 연결 실패, 요청 타임아웃, 응답 유실 또는 서버가 `5xx`, `408`, `429` 상태로 응답하는 경우 서버에 접근할 수 없는 것으로 간주합니다. `401`, `403`, `404` 상태와 같은 다른 오류는 호출자에게 예외로 던져지므로 애플리케이션에서 사용자에게 다시 로그인을 요청하거나 구성을 수정할 수 있습니다. 0으로 설정하면 매 요청마다 서버에 확인합니다. 또한 종료된 리슨 스트림을 다시 열기 전까지의 최대 일시 중지 시간이기도 하며 최소 1초입니다([변경 알림](#_change_notifications) 참조). | `30s` |

모던 연결의 `endpoint`는 `url` 뒤에 추가되며, `url` 내의 경로는 유지됩니다. 예를 들어 `http://host/api`와 `/mcp`는 `http://host/api/mcp`가 됩니다.
`url`의 쿼리는 엔드포인트 뒤에 유지됩니다. 예를 들어 `http://host/api?tenant=a`는 `http://host/api/mcp?tenant=a`가 됩니다.

::: info
레거시 JDK `HttpClient` 트랜스포트는 엔드포인트를 `url`에 대해 상대적으로 해석(resolve)하므로, `endpoint` 없이 전체 주소를 `url`로 사용할 수 있었습니다(예: `https://host/mcp`).
`protocol=MODERN`을 사용할 경우 해당 연결은 요청을 `https://host/mcp/mcp`로 전송하게 되며, 시작 시 경고가 로깅됩니다.
이러한 연결을 모던 프로토콜로 변경할 때는 `url`을 `https://host`로 설정하세요.
:::

## 클라이언트 스코프 및 아이덴티티 {#_client_scope_and_identity}

모던 클라이언트는 단일 호출자를 나타냅니다.
세션을 유지하지 않으며 한 연결의 모든 클라이언트가 단일 트랜스포트를 공유하므로 생성 비용이 매우 저렴합니다.
연결의 `client-scope`는 해당 연결을 처리할 클라이언트의 수를 결정합니다.

- `PER_REQUEST`(기본값): 연결의 도구가 확인(resolve)될 때마다 클라이언트를 생성합니다.
  `ChatClient`는 요청당 한 번 도구를 확인하므로 모든 요청이 자체 클라이언트를 가지며, 해당 요청의 도구 콜백은 이 클라이언트를 통해 서버를 호출합니다.
- `SHARED`: 애플리케이션 시작 시 단 하나의 클라이언트를 생성하여 모든 요청에 사용합니다.
  서비스 계정과 같이 애플리케이션이 단일 아이덴티티로 서버를 호출할 때 사용합니다.
- `CUSTOM`: 애플리케이션의 `SyncModernMcpClientScope` 빈(`type=ASYNC`인 경우 `AsyncModernMcpClientScope`)에 각 요청에 사용할 클라이언트를 요청합니다.
  사용자별 클라이언트와 같이 자체적인 방식으로 클라이언트를 관리할 때 사용합니다([커스텀 클라이언트 스코프](#_custom_client_scope) 참조).

레거시 클라이언트는 항상 공유(shared)됩니다([클라이언트 스코프 및 세션 경계](./index.md#client-scope-and-session-boundaries) 참조).

::: warning
`ChatClient`에는 콜백이 반환하는 결과가 아니라 프로바이더 자체를 등록해야 합니다: `ChatClient.builder(chatModel).defaultToolCallbacks(toolCallbackProvider)`.
예를 들어 빈 생성 시점 등에 `getToolCallbacks()`로부터 한 번 가져온 콜백은 해당 단일 호출의 클라이언트에 계속 바인딩된 상태로 남게 됩니다.
:::

호출자의 아이덴티티(Identity)는 두 단계를 거쳐 서버에 전달됩니다.
`McpClientCustomizer<McpClient.SyncBuilder>` 빈은 클라이언트의 `transportContextProvider`를 설정하여 각 호출의 `McpTransportContext`를 제공합니다.
`McpHttpRequestCustomizer` 빈은 모든 모던 Streamable-HTTP 연결의 트랜스포트에 추가되어 해당 컨텍스트를 HTTP 헤더로 변환합니다.

```java
@Bean
McpClientCustomizer<McpClient.SyncBuilder> callerCustomizer() {
    return (connectionName, builder) -> {
        // 클라이언트 빌드 시 실행: PER_REQUEST의 경우 도구를 확인하는 스레드에서
        // 각 요청마다 한 번씩 실행됩니다.
        McpTransportContext caller = McpTransportContext.create(Map.of("user", CurrentUser.name()));
        builder.transportContextProvider(() -> caller);
    };
}

@Bean
McpHttpRequestCustomizer accessTokenCustomizer(TokenService tokens) {
    return McpHttpRequestCustomizer.fromSync((request, headers, context) ->
            headers.set("Authorization", "Bearer " + tokens.accessToken((String) context.get("user"))));
}
```

`CurrentUser`와 `TokenService`는 애플리케이션이 호출자를 식별하고 토큰을 획득하는 방법(예: Spring Security 컨텍스트)을 나타냅니다.

`McpHttpAuthorizationErrorHandler` 빈이 정의되어 있다면, `401` 또는 `403` 응답을 받은 요청을 재전송할지 여부를 결정합니다.
이 빈이 없으면 이러한 응답이 발생했을 때 호출이 실패합니다.
도구 목록 조회에 대한 응답에서 발생한 경우 `getToolCallbacks()`가 실패하므로 애플리케이션이 사용자에게 다시 로그인을 요청할 수 있습니다.

::: warning
호출자에 따라 다르게 응답하는 서버의 경우 호출자 간에 클라이언트를 공유하지 마세요.
공유 클라이언트는 첫 번째 호출자가 수신한 도구 목록을 보관하여 이후의 모든 호출자에게 그대로 반환할 수 있습니다.

`client-scope=SHARED`를 사용하면 클라이언트 커스터마이저가 시작 시점에 단 한 번 실행됩니다.
따라서 공유 클라이언트의 `transportContextProvider`는 매 호출마다 호출자를 읽어야 하며, 위 예제처럼 호출자를 캡처할 수 없습니다.
:::

<a id="mcp-modern-re-exposed-tools"></a>

::: warning
`spring.ai.mcp.server.expose-mcp-client-tools=true`를 사용하여 동일한 애플리케이션의 MCP 서버에서 모던 연결의 도구를 재노출하지 마세요.
서버는 어떠한 요청 외부에서 시작될 때 도구 콜백을 한 번만 가져옵니다.
따라서 도구는 호출자가 없는 상태로 나열되며, 콜백은 해당 1회성 확인(resolution) 클라이언트에 영구 바인딩됩니다.

그렇게 되면 서버의 모든 호출자는 다운스트림 서버가 호출자 없는 상태로 보여주는 도구를 보게 되며, 도구는 누구의 대리자도 아닌 상태로 호출됩니다.
호출자가 없을 때 서비스 계정 등 애플리케이션의 자격 증명을 제공하는 클라이언트 커스터마이저가 있다면, 해당 자격 증명이 서버의 모든 호출자에게 공유되어 버립니다.

자체 서버의 호출자를 위해 모던 서버의 도구를 호출하려면, 위에서 설명한 대로 각 요청의 호출자를 위해 자체 도구 메서드 내에서 도구를 확인하세요.
:::

### 스트리밍 응답 {#_streaming_responses}

`ChatClient.stream()`을 사용할 때 도구는 `stream()`을 호출하는 스레드에서 확인(resolve)되며, 모델의 도구 호출은 나중에 Reactor 스케줄러 스레드에서 실행됩니다.
보안 컨텍스트와 같이 호출 스레드에 바인딩된 값은 해당 스케줄러 스레드에서 보이지 않습니다.

위에서 제시한 커스터마이저는 안전합니다.
클라이언트가 빌드될 때 호출 스레드에서 호출자를 읽으며, 도구 콜백이 도구를 실행하는 스레드로 해당 클라이언트를 전달하기 때문입니다.

매 호출 시 스레드 바인딩 값을 읽는 `transportContextProvider`는 스케줄러 스레드에서 호출자를 볼 수 없습니다.
이는 스레드에서 호출자를 가져오는 모든 `SHARED` 연결에 적용됩니다.
이러한 애플리케이션은 호출자를 도구 실행 스레드로 직접 전달해야 합니다.

### 커스텀 클라이언트 스코프 {#_custom_client_scope}

내장된 스코프는 각 호출자별로 `private` 도구 목록을 유지하지 않습니다. `PER_REQUEST`는 아무것도 보관하지 않고, `SHARED`는 모든 호출자에 대해 단 하나의 클라이언트만 가집니다.
`client-scope=CUSTOM`으로 설정된 연결은 클라이언트 선택을 `SyncModernMcpClientScope` 빈에 위임합니다.
이 빈은 해당 연결과 타임아웃, 애너테이션 기반 핸들러, 클라이언트 커스터마이저 등 해당 연결의 모든 클라이언트와 동일하게 구성된 새 클라이언트를 빌드하는 팩토리를 전달받습니다.
다음 스코프는 사용자마다 하나의 클라이언트를 유지합니다.

```java
@Bean
SyncModernMcpClientScope perUserClientScope() {
    Map<String, McpSyncClient> clients = new ConcurrentHashMap<>();
    return (connection, clientFactory) -> clients.computeIfAbsent(
            connection.name() + "/" + CurrentUser.name(), key -> clientFactory.get());
}
```

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            tickets:
              url: http://localhost:8080
              protocol: MODERN
              client-scope: CUSTOM
```

각 사용자의 클라이언트는 해당 사용자의 `private` 목록을 `ttlMs` 동안 유지하므로, 매 요청마다가 아니라 사용자별로 한 번씩 도구 목록을 조회합니다.
이 스코프는 연결의 도구가 확인될 때마다 도구를 확인하는 스레드에서 호출되며, 해당 요청의 도구 콜백은 스코프가 반환한 클라이언트를 통해 서버를 호출합니다.
연결에 `client-scope=CUSTOM`이 설정되어 있지만 `SyncModernMcpClientScope` 빈(`type=ASYNC`인 경우 `AsyncModernMcpClientScope`)이 정의되지 않은 경우 시작에 실패합니다.
스코프는 팩토리가 빌드한 클라이언트(새로 빌드한 것이거나 이전 호출에서 보관해 둔 클라이언트)를 반드시 반환해야 합니다.

스코프를 작성할 때는 다음 사항을 유의하세요.

- **연결(Connections):** 하나의 스코프 빈이 `client-scope=CUSTOM`으로 설정된 모든 연결을 처리합니다.
  예제의 키처럼 연결별로 클라이언트를 관리해야 합니다.
  다른 연결을 위해 빌드된 클라이언트는 해당 연결의 서버로 요청을 전송하게 되므로 `IllegalStateException`이 발생하며 거부됩니다.
- **클라이언트 수:** 스코프가 보관할 클라이언트 수와 보관 기간을 직접 결정합니다.
  클라이언트는 해제해야 할 리소스를 보유하지 않으므로 더 이상 필요하지 않은 클라이언트는 단순히 버리면 됩니다.
  유휴 항목을 제거하는 캐시 등을 사용하여 사용자에 따라 증가하는 레지스트리의 크기를 제한하세요.
- **자격 증명:** 보관된 클라이언트는 클라이언트가 빌드된 요청보다 오래 유지됩니다.
  클라이언트 커스터마이저는 위의 `callerCustomizer`처럼 클라이언트 빌드 시 호출자가 누구인지는 캡처할 수 있지만 만료되는 자격 증명은 캡처해서는 안 됩니다.
  위의 `accessTokenCustomizer`처럼 매 호출마다 해당 호출자의 최신 토큰을 읽으세요.
- **변경된 도구:** 리슨 스트림이 연결의 도구 목록을 폐기하면, 해당 연결의 모든 클라이언트는 다음에 도구를 나열할 때 서버에 다시 요청합니다.
  도구 콜백 제공자의 `invalidateCache()` 및 `McpToolsChangedEvent`는 레거시 클라이언트에만 적용되며 모던 연결의 도구 목록은 폐기하지 않습니다.
- **애플리케이션 작업:** 리슨 스트림이나 목록 변경(list-changed) 메서드 호출 전에 수행되는 목록 조회 시에는 스코프가 호출되지 않습니다.
  이들은 요청 외부에서 동일한 팩토리로 빌드된 자체 클라이언트를 사용하므로, 호출자가 없는 상황에서는 스코프에 클라이언트를 요청하지 않습니다.

## 도구 목록 조회 {#_tool_listings}

모던 연결의 도구는 요청이 도구를 확인할 때 나열되며, 목록의 모든 페이지를 읽어옵니다.
서버는 목록과 함께 전송하는 `ttlMs`와 `cacheScope`를 통해 목록을 후속 요청을 위해 보관할 수 있는지 결정합니다.

| 서버가 반환한 목록 | `PER_REQUEST` 연결 | `SHARED` 연결 |
| --- | --- | --- |
| `ttlMs`가 0인 경우 | 매 요청마다 다시 조회합니다. | 매 요청마다 다시 조회합니다. |
| `ttlMs`가 0보다 크고, `cacheScope`가 `public`인 경우 | `ttlMs` 동안 보관되며 모든 요청에 사용됩니다. | `ttlMs` 동안 보관되며 모든 요청에 사용됩니다. |
| `ttlMs`가 0보다 크고, `cacheScope`가 `private`인 경우 | 호출자마다 목록이 다를 수 있으므로 매 요청마다 다시 조회합니다. | 공유 클라이언트에 의해 `ttlMs` 동안 보관됩니다. |

`client-scope=CUSTOM`으로 설정된 연결은 해당 클라이언트의 성격에 따라 동작합니다. 사용자별 클라이언트와 같이 보관되는 클라이언트는 공유 클라이언트처럼 `private` 목록을 `ttlMs` 동안 보관하며, 단일 요청을 위해 빌드된 클라이언트는 아무것도 보관하지 않습니다.

보관된 목록은 `tools/list` 요청만을 절약해 줍니다.
도구 호출 자체는 항상 호출을 수행하는 요청의 클라이언트를 통해 서버로 전송됩니다.
서버 도구의 변경 사항은 보관된 목록의 `ttlMs`가 만료된 후 확인되거나, 연결이 서버의 변경 사항을 수신 대기(listen)하고 있는 경우 즉시 반영됩니다([변경 알림](#_change_notifications) 참조).

::: tip
Spring AI 모던 서버는 별도로 구성하지 않는 한 `ttlMs` 0과 `cacheScope` `private`을 전송하므로 기본적으로 매 요청마다 도구 목록을 조회합니다.
서버가 모든 호출자에게 동일한 도구를 제공하는 경우 서버 측에서 `spring.ai.mcp.server.modern.list-ttl` 및 `spring.ai.mcp.server.modern.list-cache-scope=PUBLIC`을 모두 설정하세요([구성 속성](../server/modern.md#_configuration_properties) 참조).
:::

::: info
`PER_REQUEST` 연결은 서버가 `ttlMs`를 0보다 크게 허용하더라도 `private` 목록을 보관할 수 없습니다.
이러한 연결에 대해서는 `INFO` 로그 메시지가 한 번 출력됩니다.
애플리케이션이 단일 아이덴티티로 서버를 호출하는 경우 연결의 `client-scope`를 `SHARED`로 설정하세요.
사용자별로 목록을 보관하려면 `client-scope=CUSTOM`으로 설정하세요([커스텀 클라이언트 스코프](#_custom_client_scope) 참조).
:::

## 변경 알림 {#_change_notifications}

모던 서버는 클라이언트가 계속 열어두는 장기 지속 요청인 리슨 스트림(listen stream)을 통해 도구의 변경 사항을 보고합니다.
`listen=true`로 설정된 연결은 이러한 스트림을 유지하며, 서버가 도구 변경을 알리는 즉시 해당 연결의 보관된 도구 목록이 폐기됩니다.

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            tickets:
              url: http://localhost:8080
              protocol: MODERN
              listen: true
```

스트림은 서버 응답을 기다리지 않고 애플리케이션 시작 완료 시 열립니다.
접근할 수 없거나 리슨 스트림을 지원하지 않는 서버가 있더라도 시작에 실패하지 않습니다.
종료되었거나 열 수 없었던 스트림은 1초 후에 다시 열기를 시도합니다.
이마저도 실패하면 이후의 각 재시도는 이전 대기 시간의 2배씩 대기하며, 최대 `spring.ai.mcp.client.modern.unreachable-cool-down` 시간까지 증가합니다.
스트림이 해당 쿨다운 시간 동안 유지되면 일시 중지 간격이 초기화됩니다.
따라서 일시적인 중단은 빠르게 복구되며, 응답이 없거나 리슨 스트림을 지원하지 않는 서버에는 도구 목록을 정기 조회하는 주기보다 더 자주 요청을 보내지 않습니다.
스트림이 연결되거나 연결되었던 스트림이 종료될 때마다 변경 사항이 보고되지 않았을 수 있으므로 보관된 목록은 폐기됩니다.
연결을 맺지 못한 스트림은 기존의 보관된 목록을 그대로 둡니다.
스트림 유무와 관계없이 도구 목록의 `ttlMs`는 변경 사항이 감지되지 않고 지속될 수 있는 최대 시간입니다.

`listen=true`가 없는 연결은 스트림을 열지 않으며 시작 시 서버로 아무것도 전송하지 않습니다.
리스닝은 도구 목록이 보관되는 연결(공개 목록을 사용하는 연결, `client-scope=SHARED`인 연결, 클라이언트를 보관하는 `CUSTOM` 스코프 연결)에만 유효합니다.
이 속성은 속성(properties)으로 구성된 모던 연결에 적용됩니다.
이를 설정한 레거시 연결에는 경고가 로깅되며, 애플리케이션이 `NamedModernClientMcpTransport` 빈으로 제공한 연결은 수신 대기하지 않습니다.

애플리케이션은 `SyncModernMcpChangeListener` 빈을 사용하여 변경 사항을 직접 수신할 수 있습니다.

```java
@Bean
SyncModernMcpChangeListener toolChangeLogger() {
    return (connection, event) -> logger.info("{}의 서버가 다음을 보고함: {}", connection.name(), event);
}
```

또한 `SyncModernMcpChangeSubscriber` 빈을 직접 정의하여 리슨 스트림을 유지할 연결을 선택할 수도 있습니다.

::: warning
리슨 스트림은 호출자가 아니라 애플리케이션에 속합니다.
어떠한 요청 외부에서 자체 클라이언트 또는 `client-scope=SHARED`인 경우 공유 클라이언트에 의해 열리므로, `transportContextProvider`와 `McpHttpRequestCustomizer` 빈은 이에 대해 호출자를 인식하지 못합니다.
서버는 애플리케이션의 자격 증명으로 스트림을 허용하거나 자격 증명 없이 허용해야 합니다.
보안 컨텍스트 등에서 호출자를 읽는 클라이언트 커스터마이저는 호출자가 없는 상황을 적절히 처리할 수 있어야 합니다.
:::

[MCP 클라이언트 애너테이션](./index.md#_mcp_client_annotations)에 설명된 `@McpToolListChanged`, `@McpPromptListChanged`, `@McpResourceListChanged` 메서드는 `listen=true`가 설정된 모던 연결에 대해 호출됩니다.
이 경우 메서드가 수신을 원하는 경우 프롬프트 및 리소스 목록의 변경 사항도 스트림을 통해 함께 감지합니다.
`listen=true`가 없는 모던 연결을 지정한 메서드는 호출되지 않으며 시작 시 경고가 로깅됩니다.
동기 클라이언트 타입은 동기 메서드만 호출하므로 `Mono`를 반환하는 메서드도 마찬가지입니다.
비동기 클라이언트 타입은 대신 리액티브 메서드를 호출합니다([리액티브 변경 알림](#_reactive_change_notifications) 참조).

```java
@McpToolListChanged(clients = { "billing", "tickets" })
public void toolsChanged(List<McpSchema.Tool> tools) {
    logger.info("현재 서버의 도구 수: {}", tools.size());
}
```

하나의 메서드가 두 프로토콜의 연결을 모두 처리할 수 있으며, 두 스키마 타입 중 어느 것으로든 목록을 전달받을 수 있습니다.
모던 서버가 보고하는 변경 이벤트에는 목록이 포함되어 있지 않으므로 먼저 도구, 프롬프트 또는 리소스를 나열(조회)합니다.
리슨 스트림이 애플리케이션을 위해 열린 것처럼 이들 역시 애플리케이션을 위해 나열됩니다. 즉, 호출자마다 다르게 응답하는 서버의 경우 호출자 없이 조회됩니다.
레거시 타입에서 이름이 없는 리소스와 같이 메서드의 스키마 타입이 수용하지 못하는 도구, 프롬프트, 리소스는 목록에서 제외되고 로그에 기록됩니다.

이 메서드들은 다음 두 가지 경우에 호출됩니다.

- **보고된 변경 사항:** 서버가 도구, 프롬프트 또는 리소스 목록이 변경되었음을 알린 경우.
- **스트림 재연결:** 종료되었던 스트림이 새로 연결된 경우.
  서버가 다른 도구로 재시작되는 등 중간에 발생한 동작은 보고되지 않았으므로 현재 목록으로 메서드를 호출합니다.

연결의 최초 스트림 생성 시나 서버에 접근할 수 없는 동안에는 호출되지 않습니다.
메서드는 도구 콜백 제공자가 보관된 목록을 폐기한 후에 호출되므로, 제공자에게 요청하면 새로운 도구를 가져옵니다.

::: info
애플리케이션의 `SyncModernMcpChangeSubscriber` 빈을 사용하는 경우 해당 구독자의 연결에 대해 메서드가 호출되며, 스트림이 프롬프트와 리소스를 수신 대기할지 여부는 구독자가 결정합니다(`connection(connection, promptsChanged, resourcesChanged)` 빌더 메서드 참조).
:::

## 도구 이름 및 필터링 {#_tool_names_and_filtering}

모던 연결의 도구 이름은 `<connection>_<tool>` 형식으로 지정됩니다(예: `tickets` 연결의 `search` 도구는 `tickets_search`).
도구 이름에 허용되지 않는 문자는 제거되고 하이픈은 밑줄로 변환됩니다.
64자를 초과하는 이름은 연결 이름을 포함한 앞부분을 유지하고, 긴 이름끼리 중복되지 않도록 연결 이름과 도구 이름에서 파생된 8자리 문자로 끝납니다.
도구 이름을 다른 방식으로 지정하려면 `McpModernToolNamePrefixGenerator` 빈을 정의하세요.

```java
@Bean
McpModernToolNamePrefixGenerator modernToolNames() {
    return McpModernToolNamePrefixGenerator.noPrefix();
}
```

레거시 도구와 모던 도구를 합쳐 이름이 동일한 두 도구가 발생하면 `IllegalStateException`과 함께 도구 확인에 실패합니다.

`McpModernToolFilter` 빈은 모던 연결의 도구 중 노출할 도구를 결정합니다.
이 빈은 연결 이름이 포함된 연결 객체와 도구를 전달받습니다.

```java
@Bean
McpModernToolFilter modernToolFilter() {
    return (connection, tool) -> !(connection.name().equals("tickets") && tool.name().startsWith("admin_"));
}
```

[도구 필터링](./tools.md#_tool_filtering) 및 [도구 이름 접두사 생성](./tools.md#mcp-tool-name-prefix-generation)에 설명된 `McpToolFilter` 및 `McpToolNamePrefixGenerator` 빈은 레거시 프로토콜 타입을 사용하므로 모던 연결에는 적용되지 않습니다.

- `McpToolFilter` 빈을 정의하고 모던 연결을 사용하는 애플리케이션은 `McpModernToolFilter` 빈도 함께 정의해야 하며, 그렇지 않으면 시작에 실패합니다.
  `McpModernToolFilter.acceptAll()`은 모든 도구를 노출합니다.
- `McpModernToolNamePrefixGenerator` 빈 없이 커스텀 `McpToolNamePrefixGenerator` 빈만 있는 경우 경고가 로깅되며, 모던 도구는 기존의 `<connection>_<tool>` 이름을 유지합니다.

`McpModernToolFilter` 빈과 `McpModernToolNamePrefixGenerator` 빈은 각각 하나씩만 정의하세요.
필터가 예기치 않게 누락되는 것을 방지하기 위해, 이들 타입 중 하나에 대해 여러 빈이 정의되어 있고 그중 하나가 `@Primary`로 지정되지 않은 경우 애플리케이션 시작에 실패합니다.

`ToolContextToMcpMetaConverter` 빈은 두 프로토콜 모두에 적용됩니다.
모던 도구 호출의 경우 클라이언트가 직접 설정하므로 `progressToken` 항목과 키가 `io.modelcontextprotocol/`로 시작하는 항목은 제외됩니다.

## 엘리시테이션 및 진행 핸들러 {#_elicitation_and_progress_handlers}

[MCP 클라이언트 애너테이션](./index.md#_mcp_client_annotations)에 설명된 `@McpElicitation` 및 `@McpProgress` 메서드는 모던 연결도 지원합니다.
메서드는 사용하는 프로토콜에 관계없이 `clients` 속성에 지정된 연결을 처리하므로, 하나의 메서드로 레거시 서버와 모던 서버에 모두 응답할 수 있습니다.

```java
@McpElicitation(clients = { "billing", "tickets" })
public ElicitResult confirm(ElicitRequest request) {
    boolean confirmed = askUser(request.message());
    return new ElicitResult(confirmed ? Action.ACCEPT : Action.DECLINE, Map.of("confirmed", confirmed));
}

@McpProgress(clients = { "billing", "tickets" })
public void progress(ProgressNotification notification) {
    logger.info("{}/{}: {}", notification.progress(), notification.total(), notification.message());
}
```

핸들러 메서드는 위와 같이 레거시 프로토콜의 스키마 타입(`io.modelcontextprotocol.spec.McpSchema`) 또는 모던 개정판의 스키마 타입(`io.modelcontextprotocol.modern.McpSchema`)을 매개변수로 받을 수 있습니다.
요청 또는 알림은 메서드가 수용하는 타입으로 변환되며 메서드의 응답은 다시 역변환되지만, 다음 두 가지 제한 사항이 있습니다.

- 레거시 타입을 사용하는 메서드는 모던 연결의 폼 엘리시테이션(form elicitation) 요청에는 응답할 수 있지만 URL 엘리시테이션 요청에는 응답할 수 없습니다. 레거시 `ElicitUrlRequest`에는 모던 프로토콜에 없는 `elicitationId`가 필요하기 때문입니다.
  모던 연결의 URL 요청에 응답하려면 모던 `ElicitUrlRequest` 또는 모던 `ElicitRequest`를 사용하세요.
- 레거시 `ElicitResult`의 `_meta`는 결과에 메타데이터가 없는 모던 서버로는 전송되지 않습니다.

하나의 연결에 폼 요청용 `@McpElicitation` 메서드와 URL 요청용 메서드를 각각 하나씩 둘 수 있습니다(예: `ElicitFormRequest`를 받는 메서드와 모던 `ElicitUrlRequest`를 받는 메서드).
일반 `ElicitRequest`를 받는 메서드는 두 종류의 요청을 모두 나타내므로, 지정된 연결에서 유일한 엘리시테이션 메서드여야 합니다.
레거시 연결은 메서드가 수용하는 요청 종류(폼 엘리시테이션, 메서드 중 하나가 URL 요청만 받는 경우 URL 엘리시테이션)를 선언합니다.

모던 클라이언트는 핸들러가 있는 엘리시테이션 모드만 선언하며, 진행(progress) 핸들러가 있을 때만 서버에 진행 상황을 요청합니다.
따라서 폼 엘리시테이션이 필요한 서버 도구는 `@McpElicitation` 메서드나 클라이언트 커스터마이저를 통해 설정된 폼 엘리시테이션 핸들러가 없는 연결에서는 거부됩니다.

모던 연결에서 엘리시테이션은 서버로부터의 요청(request)이 아닙니다.
서버가 도구 호출에 대해 필요한 입력을 응답하면, 클라이언트가 핸들러를 호출한 뒤 해당 응답과 함께 도구 호출을 다시 전송합니다.
엘리시테이션 핸들러는 도구를 호출하는 스레드에서 실행되며, 진행 핸들러는 다른 스레드에서 실행됩니다.

핸들러 메서드는 처리 중인 도구 호출의 `ToolContext`를 추가 매개변수로 전달받을 수 있습니다.
모던 연결의 경우 각 도구 호출마다 핸들러가 설정되므로, 메서드는 해당 요청이 어떤 호출(따라서 어떤 사용자)에 속하는지 파악할 수 있습니다.

```java
@McpElicitation(clients = "tickets")
public ElicitResult confirm(ElicitFormRequest request, ToolContext toolContext) {
    String user = (String) toolContext.getContext().get("user");
    boolean confirmed = askUser(user, request.message());
    return confirmed ? ElicitResult.accept(Map.of("confirmed", true)) : ElicitResult.decline();
}
```

애플리케이션은 `chatClient.prompt(…).toolContext(Map.of("user", userName))`과 같이 요청과 함께 도구 컨텍스트를 제공합니다.
이는 핸들러가 요청 스레드에서 실행되지 않는 스트리밍 응답에서도 잘 동작합니다.
요청이 Spring AI가 수행하는 도구 호출에 속하지 않는 경우(엘리시테이션 요청 및 진행 알림이 도구 호출에 연결되지 않는 레거시 연결, 또는 애플리케이션이 직접 사용하는 모던 클라이언트의 경우) `ToolContext`는 `null`이 됩니다.

::: warning
`ToolContext`의 항목들은 `ToolContextToMcpMetaConverter` 빈이 달리 지정하지 않는 한 도구 호출의 `_meta`에 포함되어 서버로 전송됩니다.
도구 컨텍스트에 서버가 봐서는 안 되는 데이터가 포함되어 있다면 `ToolContextToMcpMetaConverter.noOp()` 빈을 정의하세요([도구 컨텍스트 MCP 메타 변환기](./tools.md#_tool_context_to_mcp_meta_converter) 참조).
:::

연결의 도구 호출 시, 해당 연결을 지정한 애너테이션 기반 메서드가 `McpClientCustomizer<McpClient.SyncBuilder>` 빈에 의해 설정된 핸들러보다 우선순위를 가집니다.
애너테이션 메서드가 지정되지 않은 연결에 대해서는 커스터마이저에서 `formElicitation(…)`, `urlElicitation(…)`, `progress(…)`를 설정하세요.

`SyncModernMcpToolCallCustomizer` 빈은 모던 연결의 각 도구 호출을 해당 호출의 `ToolContext`를 사용해 커스터마이징합니다.
이러한 빈들은 애너테이션 기반 핸들러가 호출에 설정된 후 순서대로 적용되므로, 특정 호출에 대한 핸들러를 교체하거나 타임아웃 등 호출에 종속적인 기타 설정을 지정할 수 있습니다.

```java
@Bean
SyncModernMcpToolCallCustomizer reportTimeout() {
    return (connection, toolSpec, toolContext) -> connection.name().equals("reports")
            ? toolSpec.roundTimeout(Duration.ofMinutes(5)) : toolSpec;
}
```

모던 연결을 지정했지만 이를 지원할 수 없는 핸들러 메서드(예: 레거시 `ElicitUrlRequest`만 받는 `@McpElicitation` 메서드 또는 동기식이 아닌 핸들러 메서드)는 시작 시 경고로 보고됩니다.

::: info
`@McpSampling` 및 `@McpLogging` 메서드는 모던 연결에 대해 호출되지 않으며, 시작 시 경고가 로깅됩니다.
모던 클라이언트는 샘플링과 로깅을 모두 지원하지 않습니다.
`@McpToolListChanged`, `@McpPromptListChanged`, `@McpResourceListChanged` 메서드에 대해서는 [변경 알림](#_change_notifications)을 참조하세요.
:::

## 비동기 클라이언트 타입 {#_asynchronous_client_type}

`spring.ai.mcp.client.type=ASYNC`를 사용하면 모던 연결은 MCP Java SDK의 비동기 클라이언트를 사용하며, `AsyncMcpToolCallbackProvider` 빈이 레거시 클라이언트의 도구와 함께 모던 연결의 도구를 반환합니다.
연결 속성은 `protocol`, `client-scope`, `listen`, 그리고 전역 `spring.ai.mcp.client.modern` 속성 모두 동일합니다.

도구는 여전히 결과가 나올 때까지 블로킹되는 `ToolCallback` 계약을 통해 확인 및 호출됩니다([블로킹 호출](#_blocking_calls) 참조).

연결을 커스터마이징하는 빈에는 각각에 대응하는 비동기 타입이 있습니다.

| 동기 타입 | 비동기 타입 | 용도 |
| --- | --- | --- |
| `McpClientCustomizer<McpClient.SyncBuilder>` | `McpClientCustomizer<McpClient.AsyncBuilder>` | 각 클라이언트를 커스터마이징합니다. |
| `SyncModernMcpClientScope` | `AsyncModernMcpClientScope` | `client-scope=CUSTOM`인 연결에서 요청에 대한 클라이언트를 선택합니다. |
| `SyncModernMcpToolCallCustomizer` | `AsyncModernMcpToolCallCustomizer` | 각 도구 호출을 커스터마이징합니다. |
| 클라이언트의 `transportContextProvider` | `AsyncModernMcpTransportContextProvider` | 요청의 호출자를 제공합니다. |
| `SyncModernMcpChangeListener` | `AsyncModernMcpChangeListener` | 서버가 보고하는 변경 사항을 수신합니다. |
| `SyncModernMcpChangeSubscriber` | `AsyncModernMcpChangeSubscriber` | 리슨 스트림을 열린 상태로 유지합니다. |

`McpModernToolFilter`, `McpModernToolNamePrefixGenerator` 및 `McpHttpRequestCustomizer` 빈은 두 타입 모두에 적용됩니다.

### 아이덴티티 {#_identity}

비동기 클라이언트는 호출자를 직접 보유하지 않습니다.
각 요청의 호출자를 Reactor 컨텍스트에서 읽어오며, 도구 확인은 컨텍스트가 없는 블로킹 호출입니다.
호출자를 제공하려면 `AsyncModernMcpTransportContextProvider` 빈을 정의하세요.

```java
@Bean
AsyncModernMcpTransportContextProvider callerProvider() {
    // 도구가 확인될 때 도구를 확인하는 스레드에서 호출됩니다.
    return connection -> McpTransportContext.create(Map.of("user", CurrentUser.name()));
}
```

이 빈은 연결의 도구가 확인될 때마다 요청을 받으며, `ChatClient`는 요청당 한 번 도구를 확인합니다.
빈이 반환하는 컨텍스트는 도구 목록과 함께 전달되며 해당 요청의 도구 콜백이 이를 유지하므로, 나중에 실행되거나 다른 스레드에서 실행되는 도구도 해당 호출자의 명의로 호출됩니다.
`McpHttpRequestCustomizer` 빈은 동기 타입에서와 마찬가지로 이 컨텍스트를 HTTP 헤더로 변환합니다.

이 빈이 호출자의 유일한 소스이므로 목록 조회와 도구 호출은 항상 동일한 호출자 명의로 전송됩니다.
빈이 없거나 `McpTransportContext.EMPTY`를 반환하는 경우 둘 다 호출자 없이 전송됩니다.

::: info
채팅 호출의 Reactor 컨텍스트에 있는 `McpTransportContext`는 사용되지 않습니다.
동일한 애플리케이션의 MCP 서버가 처리 중인 요청 등 다른 대상에 속한 컨텍스트일 수 있으며 다른 서버로 유출되어서는 안 되기 때문입니다.
:::

::: warning
호출자마다 다르게 응답하는 서버에 대해 이 빈을 `client-scope=SHARED`와 함께 사용하지 마세요.
공유 클라이언트는 호출자가 누구이든 모든 요청에 대해 `private` 도구 목록을 유지하므로, 이 조합에 대해 시작 시 경고가 로깅됩니다.
`PER_REQUEST`를 사용하거나, 호출자별로 클라이언트를 유지하는 `AsyncModernMcpClientScope`와 함께 `CUSTOM`을 사용하세요.
:::

### 리액티브 핸들러 {#_reactive_handlers}

[엘리시테이션 및 진행 핸들러](#_elicitation_and_progress_handlers)에서 설명한 대로 `@McpElicitation` 및 `@McpProgress` 메서드는 비동기 모던 연결도 지원합니다.
비동기 클라이언트 타입을 사용하는 경우 리액티브 메서드로 동작합니다. 즉, 엘리시테이션 메서드는 결과의 `Mono`를 반환하고 진행 핸들러는 `Mono<Void>`를 반환합니다.

```java
@McpElicitation(clients = "tickets")
public Mono<StructuredElicitResult<Confirmation>> confirm(McpSchema.ElicitRequest request, ToolContext toolContext) {
    return askTheUser(toolContext, request.message())
        .map(confirmed -> new StructuredElicitResult<>(ElicitResult.Action.ACCEPT, new Confirmation(confirmed), null));
}

@McpProgress(clients = "tickets")
public Mono<Void> progress(ProgressParams progress) {
    return Mono.fromRunnable(() -> logger.info("{} {}", progress.progress(), progress.message()));
}
```

위 예제는 `StructuredElicitResult`가 사용하는 레거시 스키마 타입(`io.modelcontextprotocol.spec.McpSchema`)을 받으므로 폼 요청에만 응답합니다.
동기 메서드와 마찬가지로 두 프로토콜 중 하나의 스키마 타입을 받을 수 있으며, 선택적으로 처리 중인 도구 호출의 `ToolContext`를 받을 수 있습니다.
비동기 타입의 경우 연결당 하나의 엘리시테이션 메서드를 가집니다. 모던 `ElicitRequest`를 받는 메서드는 폼 요청과 URL 요청 모두에 응답합니다.
동기식 메서드와 같이 비동기 모던 연결을 지정했지만 이를 지원할 수 없는 메서드는 시작 시 경고로 보고됩니다.

### 리액티브 변경 알림 {#_reactive_change_notifications}

[변경 알림](#_change_notifications)에 설명된 대로, `listen=true`로 설정된 연결은 비동기 타입에서도 리슨 스트림을 계속 열어둡니다.
서버가 변경 사항을 알리면 도구 콜백 제공자가 보관된 도구 목록을 폐기하고, 리액티브 `@McpToolListChanged`, `@McpPromptListChanged`, `@McpResourceListChanged` 메서드가 서버의 항목들과 함께 호출됩니다.

```java
@McpToolListChanged(clients = "tickets")
public Mono<Void> toolsChanged(List<McpSchema.Tool> tools) {
    return Mono.fromRunnable(() -> logger.info("현재 tickets 서버의 도구 수: {}", tools.size()));
}
```

목록 변경 메서드는 `Mono<Void>`를 반환하며 두 프로토콜 중 하나의 스키마 타입으로 목록을 받을 수 있습니다.

애플리케이션은 리스너 작업이 완료될 때 완료되는 `Mono`를 반환하는 `AsyncModernMcpChangeListener` 빈을 사용하여 변경 사항을 직접 수신할 수 있습니다.

```java
@Bean
AsyncModernMcpChangeListener toolChangeLogger() {
    return (connection, event) -> Mono.fromRunnable(() -> logger.info("{} 보고됨: {}", connection.name(), event));
}
```

리스너와 메서드는 순차적으로 호출되며, 특정 연결의 보고는 도착한 순서대로 처리됩니다. 즉, 이전 보고에 대해 모든 리스너가 완료되어야 다음 보고가 전달됩니다.
리스너는 블로킹되어서는 안 됩니다.
완료되지 않는 `Mono`는 보관된 도구 목록 폐기를 포함하여 해당 연결의 후속 보고를 지연시키므로, 중단될 가능성이 있는 호출에는 타임아웃을 지정하세요.

여기서도 리슨 스트림은 애플리케이션에 속합니다. 스트림에 대해서는 `AsyncModernMcpTransportContextProvider` 빈에 질의하지 않으며, 목록 변경 메서드를 위한 항목들도 호출자 없이 조회됩니다.
비동기 모던 연결을 지정한 동기식 목록 변경 메서드는 호출되지 않으며 시작 시 경고가 로깅됩니다.

## 블로킹 호출 {#_blocking_calls}

모던 연결의 도구를 확인하는 작업은 서버로부터 도구를 나열해 오는 것이며, `ToolCallbackProvider` 계약상 두 클라이언트 타입 모두에서 이는 블로킹 호출이 됩니다.
따라서 반드시 블로킹이 허용되는 스레드에서 수행되어야 합니다.
WebFlux 애플리케이션의 이벤트 루프와 같이 넌블로킹(non-blocking) 스레드에서 실행할 경우 연결과 스레드 이름을 명시한 `IllegalStateException`과 함께 실패합니다.

`ChatClient`는 호출이 시작될 때 도구를 확인하므로, 블로킹이 허용되는 스레드에서 호출을 시작하세요.

```java
Flux<String> answer = Flux.defer(() -> chatClient.prompt(question).stream().content())
    .subscribeOn(Schedulers.boundedElastic());
```

`cacheScope=PUBLIC`과 함께 `ttlMs` 동안 제공자가 보관하는 목록은 요청과 블로킹 호출이 필요하지 않습니다.
동기 클라이언트 타입에서는 `client-scope=SHARED`이거나 클라이언트를 유지하는 `CUSTOM` 스코프와 같이 요청보다 오래 유지되는 클라이언트가 보관하는 목록의 경우에도 마찬가지입니다.
도구 호출 자체는 Spring AI가 도구를 실행하는 스레드(블로킹 허용)에서 동작합니다.

도구를 직접 실행하는 애플리케이션 역시 블로킹이 허용되는 스레드에서 실행해야 합니다.
비동기 클라이언트 타입을 사용할 때 넌블로킹 스레드에서 도구를 호출하면 서버로 아무것도 전송되지 않은 채 `IllegalStateException`과 함께 즉시 실패합니다.
이 실패는 도구 오류가 아니므로 모델에게 재시도를 요청하지 않습니다.

## 연결 타임아웃 (Connect Timeout) {#_connect_timeout}

연결을 맺는 데 걸리는 시간은 `spring.ai.mcp.client.request-timeout`이 아니라 트랜스포트의 연결 타임아웃(connect timeout)에 의해 제한됩니다.
MCP Java SDK에서는 기본값이 10초입니다.
이에 대한 별도의 구성 속성은 제공되지 않습니다.
연결 이름을 전달받는 `McpClientCustomizer<HttpClientMcpTransport.Builder>` 빈을 사용하여 설정하세요.

```java
@Bean
McpClientCustomizer<HttpClientMcpTransport.Builder> connectTimeoutCustomizer() {
    return (name, builder) -> builder.connectTimeout(Duration.ofSeconds(2));
}
```

연결 타임아웃은 호스트가 응답하지 않는 서버에 대해 요청이 대기하는 시간을 결정합니다.
도구를 확인하는 첫 번째 요청은 연결 타임아웃 동안 대기한 다음, 해당 서버는 `unreachable-cool-down` 시간 동안 재요청 없이 방치됩니다.
연결 타임아웃을 낮추면 이 첫 대기 시간을 단축할 수 있습니다.

::: info
연결 타임아웃은 트랜스포트 빌더에서 설정해야 합니다.
`customizeClient(&#8230;&#8203;)` 또는 `clientBuilder(&#8230;&#8203;)`를 통해 JDK `HttpClient` 빌더에 설정된 연결 타임아웃은 트랜스포트의 값으로 덮어써집니다.
:::

## STDIO 연결 {#mcp-modern-stdio-connections}

STDIO 연결은 Streamable-HTTP 연결과 마찬가지로 `protocol=MODERN`을 설정하여 모던 프로토콜을 사용할 수 있습니다.

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
          connections:
            files:
              command: java
              args:
                - -jar
                - files-mcp-server.jar
              protocol: MODERN
              client-scope: SHARED
              listen: true
```

::: info
모던 STDIO 연결은 Spring AI `2.1.1`부터 지원됩니다.
`protocol` 속성이 없는 STDIO 연결은 레거시 프로토콜로 유지됩니다.
:::

`command`, `args`, `env` 속성은 모든 STDIO 연결의 속성과 동일하며([Stdio 트랜스포트 속성](./transports.md#_stdio_transport_properties) 참조), 해당 문서의 Windows 관련 권장 사항도 동일하게 적용됩니다.
`servers-configuration` 파일의 연결 역시 모던 연결이 될 수 있으며, 엔트리에 `protocol`, `clientScope`, `listen` 키를 지정할 수 있습니다.
해당 파일 내에서 값은 `"protocol": "MODERN"`과 같이 대문자로 작성합니다.
모던 STDIO 연결은 모던 Streamable-HTTP 연결과 동일한 이름을 가질 수 없습니다. 이름은 연결 설정을 선택하고 도구의 접두사로 사용되므로 이름이 중복되면 시작에 실패합니다.

모던 STDIO 연결은 다음 측면에서 Streamable-HTTP 연결과 다릅니다.

- **시작(Startup):** 서버 프로세스는 애플리케이션 시작 시 함께 시작되고, 애플리케이션 컨텍스트가 닫힐 때 종료됩니다.
  시작할 수 없는 서버 프로세스가 있으면 애플리케이션 시작에 실패합니다.
- **클라이언트 스코프:** 모든 모던 연결과 마찬가지로 기본값은 `PER_REQUEST`이므로 매 채팅 요청마다 도구 목록을 조회합니다.
  로컬 서버 프로세스는 일반적으로 애플리케이션의 단일 아이덴티티 하에서 작동하므로 `client-scope=SHARED`가 적합합니다. 하나의 클라이언트가 도구 목록을 유지하고, `listen=true`를 통해 서버가 변경 사항을 알릴 때 목록을 폐기합니다.
- **아이덴티티:** HTTP 요청이 없으므로 `McpHttpRequestCustomizer` 빈과 `McpHttpAuthorizationErrorHandler` 빈이 적용되지 않습니다.
  서버에 필요한 자격 증명은 연결의 `env`를 통해 전달하세요.
- **서버 프로세스 종료:** 프로세스가 종료되더라도 다시 시작되지 않습니다.
  서버에 질의하는 다음 도구 목록 조회 시 접근할 수 없는 서버로 처리되어 도구가 제외되며, 다른 연결의 도구는 계속 사용할 수 있습니다.
  보관된 도구 목록([도구 목록 조회](#_tool_listings) 참조)은 `ttlMs`가 만료되거나 폐기될 때까지 도구를 제공하지만, 이들 도구를 호출하면 실패합니다.
  `listen=true`를 사용하면 프로세스가 종료될 때 리슨 스트림도 함께 종료되므로 보관된 목록이 즉시 폐기됩니다.

`McpClientCustomizer<StdioMcpClientTransport.Builder>` 빈은 서버 프로세스가 시작되기 전에 연결의 트랜스포트를 커스터마이징합니다.
다음 예제는 서버 프로세스가 표준 에러로 출력하는 내용(SDK는 기본적으로 `INFO` 레벨로 로깅함)을 애플리케이션 로거로 전달합니다.

```java
@Bean
McpClientCustomizer<StdioMcpClientTransport.Builder> serverErrorOutput() {
    return (connectionName, builder) -> builder
        .stderrConsumer(line -> logger.debug("[{}] {}", connectionName, line))
        .shutdownTimeout(Duration.ofSeconds(2));
}
```

## 기타 트랜스포트 {#_other_transports}

자체 트랜스포트를 통해 모던 서버에 연결하려면 `List<NamedModernClientMcpTransport>` 빈을 정의하세요.
목록의 각 트랜스포트는 모던 연결이 되며, 동일한 `SyncMcpToolCallbackProvider` 빈(`type=ASYNC`인 경우 `AsyncMcpToolCallbackProvider`)이 해당 도구를 반환합니다.
속성으로 구성된 동일한 이름의 연결이 없는 한 해당 연결은 요청마다 클라이언트를 가집니다. 동일한 이름의 연결이 있는 경우 트랜스포트는 해당 연결의 `client-scope`를 따릅니다.

다음 예제는 MCP Java SDK의 `StdioMcpClientTransport`를 사용하여 스트림 쌍을 통해 모던 서버에 연결합니다.

```java
@Bean
StdioMcpClientTransport pipedTransport(InputStream fromServer, OutputStream toServer) {
    return StdioMcpClientTransport.builder(fromServer, toServer).start();
}

@Bean
List<NamedModernClientMcpTransport> pipedTransports(StdioMcpClientTransport pipedTransport) {
    return List.of(new NamedModernClientMcpTransport("piped", pipedTransport));
}
```

클라이언트는 트랜스포트를 소유하지 않으므로 트랜스포트 자체를 별도의 빈으로 관리합니다.
Spring은 애플리케이션 컨텍스트가 닫힐 때 트랜스포트를 종료합니다.