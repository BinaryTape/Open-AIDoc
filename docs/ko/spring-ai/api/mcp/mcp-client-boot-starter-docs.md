# MCP Client Boot Starter

Spring AI MCP(Model Context Protocol) Client Boot Starter는 Spring Boot 애플리케이션에서 MCP 클라이언트 기능에 대한 자동 구성을 제공합니다.
다양한 전송(transport) 옵션과 함께 동기 및 비동기 클라이언트 구현을 모두 지원합니다.

MCP Client Boot Starter는 다음 기능을 제공합니다:

- 여러 클라이언트 인스턴스 관리
- 클라이언트 자동 초기화 (활성화된 경우)
- 명명된 여러 전송 방식(STDIO, Http/SSE, Streamable HTTP) 지원
- Spring AI의 도구 실행 프레임워크와의 통합
- 도구의 선택적 포함/제외를 위한 도구 필터링 기능
- 이름 충돌을 방지하기 위한 사용자 지정 가능한 도구 이름 접두사 생성
- 애플리케이션 컨텍스트가 닫힐 때 리소스를 자동으로 정리하는 올바른 수명 주기 관리
- 커스터마이저(customizer)를 통한 사용자 정의 가능한 클라이언트 생성

## 스타터 {#_starters}

### 표준 MCP 클라이언트 {#_standard_mcp_client}

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

표준 스타터는 `STDIO`(프로세스 내부), `SSE`, `Streamable-HTTP`, `Stateless Streamable-HTTP` 전송을 통해 하나 이상의 MCP 서버에 동시에 연결됩니다.
SSE 및 Streamable-Http 전송은 JDK HttpClient 기반의 전송 구현체를 사용합니다.
MCP 서버에 연결할 때마다 새로운 MCP 클라이언트 인스턴스가 생성됩니다.
`SYNC` 또는 `ASYNC` MCP 클라이언트 중 하나를 선택할 수 있습니다(참고: 동기 및 비동기 클라이언트를 혼용할 수는 없습니다).
프로덕션 환경 배포의 경우, `spring-ai-starter-mcp-client-webflux`를 사용한 WebFlux 기반 SSE 및 StreamableHttp 연결을 권장합니다.

### WebFlux 클라이언트 {#_webflux_client}

WebFlux 스타터는 표준 스타터와 유사한 기능을 제공하지만, WebFlux 기반의 Streamable-Http, Stateless Streamable-Http 및 SSE 전송 구현체를 사용합니다.

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-client-webflux</artifactId>
</dependency>
```

## 구성 프로퍼티 {#_configuration_properties}

### 공통 프로퍼티 {#_common_properties}

공통 프로퍼티는 `spring.ai.mcp.client`로 시작합니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `enabled` | MCP 클라이언트 활성화/비활성화 | `true` |
| `name` | MCP 클라이언트 인스턴스의 이름 | `spring-ai-mcp-client` |
| `version` | MCP 클라이언트 인스턴스의 버전 | `1.0.0` |
| `initialized` | 생성 시 클라이언트 초기화 여부 | `true` |
| `request-timeout` | MCP 클라이언트 요청에 대한 타임아웃 기간 | `20s` |
| `type` | 클라이언트 타입(SYNC 또는 ASYNC). 모든 클라이언트는 동기 또는 비동기여야 하며, 혼용은 지원되지 않습니다 | `SYNC` |
| `root-change-notification` | 모든 클라이언트에 대한 루트(root) 변경 알림 활성화/비활성화 | `true` |
| `toolcallback.enabled` | Spring AI 도구 실행 프레임워크와의 MCP 도구 콜백 통합 활성화/비활성화 | `true` |

### MCP 애너테이션 프로퍼티 {#_mcp_annotations_properties}

MCP 클라이언트 애너테이션은 Java 애너테이션을 사용하여 MCP 클라이언트 핸들러를 구현하는 선언적 방법을 제공합니다.
클라이언트 mcp-annotations 프로퍼티는 `spring.ai.mcp.client.annotation-scanner`로 시작합니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `enabled` | MCP 클라이언트 애너테이션 자동 스캔 활성화/비활성화 | `true` |

### Stdio 전송 프로퍼티 {#_stdio_transport_properties}

표준 입출력(Standard I/O) 전송에 대한 프로퍼티는 `spring.ai.mcp.client.stdio`로 시작합니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `servers-configuration` | JSON 형식의 MCP 서버 구성을 포함하는 리소스 | - |
| `connections` | 명명된 stdio 연결 구성의 맵(Map) | - |
| `connections.[name].command` | MCP 서버를 실행할 명령어 | - |
| `connections.[name].args` | 명령어 인수(arguments) 목록 | - |
| `connections.[name].env` | 서버 프로세스를 위한 환경 변수 맵(Map) | - |

구성 예시:

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
          root-change-notification: true
          connections:
            server1:
              command: /path/to/server
              args:
                - --port=8080
                - --mode=production
              env:
                API_KEY: your-api-key
                DEBUG: "true"
```

또는 [Claude Desktop 형식](https://modelcontextprotocol.io/quickstart/user)을 사용하는 외부 JSON 파일을 통해 stdio 연결을 구성할 수도 있습니다:

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
          servers-configuration: classpath:mcp-servers.json
```

Claude Desktop 형식은 다음과 같습니다:

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/Users/username/Desktop",
        "/Users/username/Downloads"
      ]
    }
  }
}
```

### Windows STDIO 구성 {#_windows_stdio_configuration}

::: warning
Windows에서는 `npx`, `npm`, `node`와 같은 명령어가 네이티브 실행 파일이 아니라 ***배치 파일***(`.cmd`)로 구현되어 있습니다. Java의 `ProcessBuilder`는 배치 파일을 직접 실행할 수 없으므로 `cmd.exe /c` 래퍼가 필요합니다.
:::

#### Windows에서 특수 처리가 필요한 이유 {#_why_windows_needs_special_handling}

Java의 `ProcessBuilder`(`StdioClientTransport` 내부에서 사용)가 Windows에서 프로세스를 생성하려고 할 때, 다음 항목만 실행할 수 있습니다:

- 네이티브 실행 파일(`.exe` 파일)
- `cmd.exe`에서 사용 가능한 시스템 명령어

`npx.cmd`, `npm.cmd`, 심지어 (Microsoft Store에서 설치한) `python.cmd`와 같은 Windows 배치 파일은 이를 실행하기 위해 `cmd.exe` 셸이 필요합니다.

#### 해결 방법: cmd.exe 래퍼 {#_solution_cmd_exe_wrapper}

배치 파일 명령어를 `cmd.exe /c`로 감싸십시오:

***Windows 구성:***

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "cmd.exe",
      "args": [
        "/c",
        "npx",
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "C:\\Users\\username\\Desktop"
      ]
    }
  }
}
```

***Linux/macOS 구성:***

```json
{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": [
        "-y",
        "@modelcontextprotocol/server-filesystem",
        "/Users/username/Desktop"
      ]
    }
  }
}
```

#### 크로스 플랫폼 프로그래밍 방식 구성 {#_cross_platform_programmatic_configuration}

별도의 구성 파일 없이 여러 플랫폼에서 작동해야 하는 애플리케이션의 경우, Spring Boot 애플리케이션에서 OS 감지 로직을 사용하십시오:

```java
@Bean(destroyMethod = "close")
@ConditionalOnMissingBean(McpSyncClient.class)
public McpSyncClient mcpClient() {
    ServerParameters stdioParams;

    if (isWindows()) {
        // Windows: cmd.exe /c npx 접근 방식
        var winArgs = new ArrayList<>(Arrays.asList(
            "/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "target"));
        stdioParams = ServerParameters.builder("cmd.exe")
                .args(winArgs)
                .build();
    } else {
        // Linux/Mac: 직접 npx 실행 방식
        stdioParams = ServerParameters.builder("npx")
                .args("-y", "@modelcontextprotocol/server-filesystem", "target")
                .build();
    }

    return McpClient.sync(new StdioClientTransport(stdioParams, McpJsonDefaults.getMapper()))
            .requestTimeout(Duration.ofSeconds(10))
            .build()
            .initialize();
}

private static boolean isWindows() {
    return System.getProperty("os.name").toLowerCase().contains("win");
}
```

::: info
`@Bean`을 사용한 프로그래밍 방식 구성을 적용할 때는 JSON 파일 기반의 자동 구성과의 충돌을 방지하기 위해 `@ConditionalOnMissingBean(McpSyncClient.class)`을 추가하십시오.
:::

#### 경로 고려 사항 {#_path_considerations}

***상대 경로*** (이식성을 위해 권장됨):

```json
{
  "command": "cmd.exe",
  "args": ["/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "target"]
}
```

MCP 서버는 애플리케이션의 작업 디렉터리를 기준으로 상대 경로를 해석합니다.

***절대 경로*** (Windows에서는 백슬래시 또는 이스케이프된 슬래시가 필요함):

```json
{
  "command": "cmd.exe",
  "args": ["/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "C:\\Users\\username\\project\\target"]
}
```

#### cmd.exe가 필요한 일반적인 Windows 배치 파일 {#_common_windows_batch_files_requiring_cmd_exe}

- `npx.cmd`, `npm.cmd` - Node 패키지 매니저
- `python.cmd` - Python (Microsoft Store 설치본)
- `pip.cmd` - Python 패키지 매니저
- `mvn.cmd` - Maven 래퍼
- `gradle.cmd` - Gradle 래퍼
- 사용자 정의 `.cmd` 또는 `.bat` 스크립트

#### 참조 구현 {#_reference_implementation}

OS를 자동으로 감지하고 클라이언트를 적절하게 구성하는 완전한 크로스 플랫폼 MCP 클라이언트 구현체는 [Spring AI Examples - Filesystem](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/filesystem)을 참조하십시오.

### Streamable-HTTP 전송 프로퍼티 {#_streamable_http_transport_properties}

Streamable-HTTP 및 Stateless Streamable-HTTP MCP 서버에 연결하는 데 사용됩니다.
연결은 2026-07-28 프로토콜 리비전도 지원할 수 있습니다. 자세한 내용은 [MCP 2026-07-28 ("모던") 연결](#mcp-modern-connections)을 참조하십시오.

Streamable-HTTP 전송을 위한 프로퍼티는 `spring.ai.mcp.client.streamable-http`로 시작합니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `connections` | 명명된 Streamable-HTTP 연결 구성 맵(Map) | - |
| `connections.[name].url` | MCP 서버와의 Streamable-Http 통신을 위한 기본 URL 엔드포인트 | - |
| `connections.[name].endpoint` | 연결에 사용할 streamable-http 엔드포인트 (URL 접미사 형태) | `/mcp` |

구성 예시:

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            server1:
              url: http://localhost:8080
            server2:
              url: http://otherserver:8081
              endpoint: /custom-sse
```

### SSE 전송 프로퍼티 {#_sse_transport_properties}

SSE(Server-Sent Events) 전송을 위한 프로퍼티는 `spring.ai.mcp.client.sse`로 시작합니다:

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `connections` | 명명된 SSE 연결 구성 맵(Map) | - |
| `connections.[name].url` | MCP 서버와의 SSE 통신을 위한 기본 URL 엔드포인트 | - |
| `connections.[name].sse-endpoint` | 연결에 사용할 sse 엔드포인트 (URL 접미사 형태) | `/sse` |

구성 예시:

```yaml
spring:
  ai:
    mcp:
      client:
        sse:
          connections:
            # 기본 /sse 엔드포인트를 사용하는 간단한 구성
            server1:
              url: http://localhost:8080
            # 사용자 정의 SSE 엔드포인트
            server2:
              url: http://otherserver:8081
              sse-endpoint: /custom-sse
            # 경로 및 토큰이 포함된 복잡한 URL (예: MCP Hub)
            mcp-hub:
              url: http://localhost:3000
              sse-endpoint: /mcp-hub/sse/cf9ec4527e3c4a2cbb149a85ea45ab01
            # 쿼리 파라미터가 포함된 SSE 엔드포인트
            api-server:
              url: https://api.example.com
              sse-endpoint: /v1/mcp/events?token=abc123&format=json
```

#### URL 분할 지침 {#_url_splitting_guidelines}

전체 SSE URL이 있는 경우, 이를 기본 URL과 엔드포인트 경로로 분할하십시오:

| 전체 URL | 구성 |
| --- | --- |
| `\http://localhost:3000/mcp-hub/sse/token123` | `url: [localhost:3000`](http://localhost:3000`)<br> `sse-endpoint: /mcp-hub/sse/token123` |
| `\https://api.service.com/v2/events?key=secret` | `url: [api.service.com`](https://api.service.com`)<br> `sse-endpoint: /v2/events?key=secret` |
| `\http://localhost:8080/sse` | `url: [localhost:8080`](http://localhost:8080`)<br> `sse-endpoint: /sse` (기본값 사용 시 생략 가능) |

#### SSE 연결 문제 해결 {#_troubleshooting_sse_connections}

**404 Not Found 오류:**

- URL 분할 확인: 기본 `url`에 스킴(scheme), 호스트, 포트만 포함되어 있는지 확인하십시오.
- `sse-endpoint`가 `/`로 시작하고 전체 경로 및 쿼리 파라미터를 포함하는지 확인하십시오.
- 브라우저나 curl을 통해 전체 URL을 직접 테스트하여 접근 가능한지 확인하십시오.

## 기능 {#_features}

### 동기/비동기 클라이언트 타입 {#_syncasync_client_types}

스타터는 두 가지 유형의 클라이언트를 지원합니다:

- 동기(Synchronous) - 기본 클라이언트 타입(`spring.ai.mcp.client.type=SYNC`)으로, 블로킹 작업을 사용하는 전통적인 요청-응답 패턴에 적합합니다.

***참고:*** SYNC 클라이언트는 동기식 MCP 애너테이션이 적용된 메서드만 등록합니다. 비동기 메서드는 무시됩니다.

- 비동기(Asynchronous) - 넌블로킹(non-blocking) 작업을 사용하는 리액티브 애플리케이션에 적합하며, `spring.ai.mcp.client.type=ASYNC`로 구성합니다.

***참고:*** ASYNC 클라이언트는 비동기식 MCP 애너테이션이 적용된 메서드만 등록합니다. 동기 메서드는 무시됩니다.

두 타입의 도구 모두 블로킹 방식의 `ToolCallback` 규약을 통해 조회(resolve)되고 호출됩니다. 모던 연결에 대한 내용은 [블로킹 호출](#_blocking_calls)을 참조하십시오.

### 클라이언트 스코프 및 세션 경계 {#client-scope-and-session-boundaries}

자동 구성된 `McpSyncClient` 및 `McpAsyncClient` 빈(bean)은 애플리케이션 스코프의 싱글톤입니다.
구성된 MCP 서버 연결당 하나의 클라이언트 빈이 생성되며, 해당 빈은 애플리케이션이 처리하는 모든 요청에서 공유됩니다.

각 클라이언트는 단일 MCP 프로토콜 세션을 나타냅니다.
세션은 전체 수명 주기 동안 클라이언트 빈에 연결된 상태를 유지하며, 서버가 세션을 종료(HTTP 404)하거나 클라이언트가 닫힐 때만 교체됩니다.

::: warning
**MCP 세션은 사용자별 경계가 아닙니다.**

`transportContextProvider(…)`, `McpSyncHttpClientRequestCustomizer` 또는 `WebClient`의 `ExchangeFilterFunction`을 통해 전파되는 요청별 자격 증명은 요청마다 적용되며, 호출 사용자의 ID와 함께 서버에 전달됩니다.
그러나 그 아래에 있는 MCP 프로토콜 세션은 여전히 해당 클라이언트 빈의 모든 호출자가 공유합니다.
다중 사용자 애플리케이션은 다음 사항을 고려해야 합니다:

- `initialize` 및 `tools/list` 교환은 나중에 도구를 호출하는 사용자의 신원이 아니라, 클라이언트가 연결될 때 사용 가능한 신원 하에서 한 번만 수행됩니다.
- MCP 세션만을 키(key)로 삼는 모든 서버 측 상태는 클라이언트 빈의 모든 사용자가 공유합니다.
- 샘플링(sampling) 및 유도(elicitation)와 같은 서버 시작 상호작용은 공유 스트림을 통해 도착하며 사용자별 식별 정보가 포함되지 않습니다.

연결의 어느 쪽에서도 MCP 세션을 사용자 또는 테넌트 경계로 취급하지 마십시오.
:::

이 사항이 문제가 되는지 여부는 연결하는 MCP 서버에 따라 다릅니다.
상태를 유지하지 않는(stateless) 서버나, 제공된 토큰을 기반으로 모든 요청을 인가하고 세션에 사용자 관련 상태를 유지하지 않는 상태 저장형(stateful) 서버에 대해서는 공유 클라이언트를 사용해도 괜찮습니다.
다음과 같은 경우에는 사용자별 또는 테넌트별로 별도의 세션을 고려하십시오:

- 검색(discovery)이 한 번 실행된 후 모든 사용자가 첫 번째 호출자의 뷰를 보게 되므로, 서버가 ID에 따라 `tools/list`, 리소스 또는 프롬프트를 필터링하는 경우.
- 서버가 작업 디렉터리, 구독, 페이징 커서 또는 캐시된 컨텍스트와 같이 사용자 관련 상태를 세션에 유지하는 경우.
- 샘플링이나 유도를 사용하며 서버가 시작한 해당 요청이 특정 사용자에게 귀속되어야 하는 경우.
- 서버가 세션별로 감사(audit)를 수행하거나 속도 제한(rate-limit)을 적용하는 경우, 또는 배포 환경에서 테넌트 간 프로토콜 세션 공유를 허용하지 않는 경우.
- 서드파티 서버가 세션을 어떻게 처리하는지 확인할 수 없는 경우.

사용자별 또는 테넌트별로 별도의 MCP 프로토콜 세션이 필요한 애플리케이션은 해당 수명 주기를 직접 관리해야 하며, 주체(principal)당 하나의 전송 및 클라이언트를 생성하고 해당 주체의 작업이 완료되면 이를 닫아야 합니다.
자동 구성된 빈은 이러한 용도에 적합하지 않으며, Spring AI는 사용자별 클라이언트 풀링을 제공하지 않습니다.
프로그래밍 방식의 클라이언트 구성에 대해서는 [Spring AI 자동 구성 우회하기](./mcp-security.md#_working_around_spring_ai_autoconfiguration)를 참조하십시오.
이는 레거시 프로토콜에 적용됩니다. 모던 연결은 세션이 없으며 `client-scope=CUSTOM`을 사용하여 각 사용자에 대한 클라이언트를 유지할 수 있습니다. 자세한 내용은 [클라이언트 스코프 및 신원](#_client_scope_and_identity)을 참조하십시오.

### 클라이언트 커스터마이징 {#_client_customization}

자동 구성은 콜백 인터페이스를 통해 광범위한 클라이언트 스펙(spec) 커스터마이징 기능을 제공합니다. 이러한 커스터마이저를 사용하면 요청 타임아웃부터 이벤트 처리 및 메시지 처리에 이르기까지 MCP 클라이언트 동작의 다양한 측면을 구성할 수 있습니다.

#### 커스터마이징 유형 {#_customization_types}

다음과 같은 커스터마이징 옵션을 사용할 수 있습니다:

- **요청 구성** - 사용자 지정 요청 타임아웃 설정
- [**커스텀 샘플링 핸들러**](https://modelcontextprotocol.io/specification/2025-06-18/client/sampling) - 서버가 클라이언트를 통해 LLM에 샘플링(`completions` 또는 `generations`)을 요청하기 위한 표준화된 방법입니다. 이 흐름을 통해 클라이언트는 모델 접근, 선택 및 권한에 대한 제어를 유지하면서 서버가 AI 기능을 활용할 수 있도록 지원합니다(서버 API 키 불필요).
- [**파일 시스템 (루트) 접근**](https://modelcontextprotocol.io/specification/2025-06-18/client/roots) - 클라이언트가 서버에 파일 시스템 `roots`를 노출하는 표준화된 방법입니다.
  루트는 서버가 파일 시스템 내에서 작동할 수 있는 경계를 정의하여, 서버가 접근할 수 있는 디렉터리와 파일을 이해할 수 있도록 합니다.
  서버는 이를 지원하는 클라이언트에 루트 목록을 요청할 수 있으며 해당 목록이 변경될 때 알림을 받을 수 있습니다.
- [**유도(Elicitation) 핸들러**](https://modelcontextprotocol.io/specification/2025-06-18/client/elicitation) - 서버가 상호작용 중에 클라이언트를 통해 사용자에게 추가 정보를 요청하는 표준화된 방법입니다.
- **이벤트 핸들러** - 특정 서버 이벤트가 발생했을 때 알림을 받기 위한 클라이언트 측 핸들러:

  - 도구 변경 알림 - 사용 가능한 서버 도구 목록이 변경될 때
  - 리소스 변경 알림 - 사용 가능한 서버 리소스 목록이 변경될 때
  - 프롬프트 변경 알림 - 사용 가능한 서버 프롬프트 목록이 변경될 때
  - [**로깅 핸들러**](https://modelcontextprotocol.io/specification/2025-06-18/server/utilities/logging) - 서버가 클라이언트로 구조화된 로그 메시지를 전송하는 표준화된 방법
  - [**진행률 핸들러**](https://modelcontextprotocol.io/specification/2025-06-18/basic/utilities/progress) - 서버가 클라이언트로 구조화된 진행률 메시지를 전송하는 표준화된 방법

클라이언트는 최소 로그 레벨을 설정하여 로깅 상세도를 제어할 수 있습니다.

#### 클라이언트 커스터마이징 예시 {#_client_customization_example}

애플리케이션의 필요에 따라 동기 클라이언트의 경우 `McpCustomizer<McpClient.SyncSpec>`, 비동기 클라이언트의 경우 `McpCustomizer<McpClient.AsyncSpec>`을 구현할 수 있습니다.

::: code-group

```java [Sync]
@Component
public class CustomMcpSyncClientCustomizer implements McpClientCustomizer<McpClient.SyncSpec> {
    @Override
    public void customize(String serverConfigurationName, McpClient.SyncSpec spec) {

        // 요청 타임아웃 구성 커스터마이징
        spec.requestTimeout(Duration.ofSeconds(30));

        // 이 클라이언트가 접근할 수 있는 루트 URI 설정
        spec.roots(roots);

        // 메시지 생성 요청을 처리하기 위한 커스텀 샘플링 핸들러 설정
        spec.sampling((CreateMessageRequest messageRequest) -> {
            // 샘플링 처리
            CreateMessageResult result = ...
            return result;
        });

        // 유도 요청을 처리하기 위한 커스텀 유도 핸들러 설정
        spec.elicitation((ElicitRequest request) -> {
          // 유도 처리
          return new ElicitResult(ElicitResult.Action.ACCEPT, Map.of("message", request.message()));
        });

        // 진행률 알림을 수신했을 때 알림을 받을 컨슈머 추가
        spec.progressConsumer((ProgressNotification progress) -> {
         // 진행률 알림 처리
        });

        // 도구가 추가되거나 제거되는 등 사용 가능한 도구가 변경될 때
        // 알림을 받을 컨슈머 추가
        spec.toolsChangeConsumer((List<McpSchema.Tool> tools) -> {
            // 도구 변경 처리
        });

        // 리소스가 추가되거나 제거되는 등 사용 가능한 리소스가 변경될 때
        // 알림을 받을 컨슈머 추가
        spec.resourcesChangeConsumer((List<McpSchema.Resource> resources) -> {
            // 리소스 변경 처리
        });

        // 프롬프트가 추가되거나 제거되는 등 사용 가능한 프롬프트가 변경될 때
        // 알림을 받을 컨슈머 추가
        spec.promptsChangeConsumer((List<McpSchema.Prompt> prompts) -> {
            // 프롬프트 변경 처리
        });

        // 서버로부터 로깅 메시지를 수신했을 때 알림을 받을 컨슈머 추가
        spec.loggingConsumer((McpSchema.LoggingMessageNotification log) -> {
            // 로그 메시지 처리
        });
    }
}
```

```java [Async]
@Component
public class CustomMcpAsyncClientCustomizer implements McpClientCustomizer<McpClient.AsyncSpec> {
    @Override
    public void customize(String serverConfigurationName, McpClient.AsyncSpec spec) {
        // 비동기 클라이언트 구성 커스터마이징
        spec.requestTimeout(Duration.ofSeconds(30));
    }
}
```

:::

`serverConfigurationName` 파라미터는 커스터마이저가 적용되고 MCP 클라이언트가 생성되는 서버 구성의 이름입니다.

MCP 클라이언트 자동 구성은 애플리케이션 컨텍스트에서 발견된 모든 커스터마이저를 자동으로 감지하고 적용합니다.

### 전송 지원 {#_transport_support}

자동 구성은 여러 전송 유형을 지원합니다:

- 표준 입출력(Stdio) (`spring-ai-starter-mcp-client` 및 `spring-ai-starter-mcp-client-webflux`에 의해 활성화됨)
- (HttpClient) HTTP/SSE 및 Streamable-HTTP (`spring-ai-starter-mcp-client`에 의해 활성화됨)
- (WebFlux) HTTP/SSE 및 Streamable-HTTP (`spring-ai-starter-mcp-client-webflux`에 의해 활성화됨)

### 도구 필터링 {#_tool_filtering}

MCP Client Boot Starter는 `McpToolFilter` 인터페이스를 통해 검색된 도구의 필터링을 지원합니다. 이를 통해 MCP 연결 정보나 도구 프로퍼티와 같은 사용자 지정 기준에 따라 도구를 선택적으로 포함하거나 제외할 수 있습니다.

도구 필터링을 구현하려면 `McpToolFilter` 인터페이스를 구현하는 빈을 생성하십시오:

```java
@Component
public class CustomMcpToolFilter implements McpToolFilter {

    @Override
    public boolean test(McpConnectionInfo connectionInfo, McpSchema.Tool tool) {
        // 연결 정보 및 도구 프로퍼티를 기반으로 한 필터 로직
        // 도구를 포함하려면 true, 제외하려면 false 반환

        // 예시: 특정 클라이언트의 도구 제외
        if (connectionInfo.clientInfo().name().equals("restricted-client")) {
            return false;
        }

        // 예시: 특정 이름으로 시작하는 도구만 포함
        if (tool.name().startsWith("allowed_")) {
            return true;
        }

        // 예시: 도구 설명 또는 기타 프로퍼티를 기반으로 필터링
        if (tool.description() != null &&
            tool.description().contains("experimental")) {
            return false;
        }

        return true; // 기본적으로 다른 모든 도구 포함
    }
}
```

`McpConnectionInfo` 레코드는 다음에 대한 접근을 제공합니다:

- `clientCapabilities` - MCP 클라이언트의 기능(capabilities)
- `clientInfo` - MCP 클라이언트에 대한 정보(이름 및 버전)
- `initializeResult` - MCP 서버로부터의 초기화 결과

필터는 자동으로 감지되어 동기 및 비동기 MCP 도구 콜백 프로바이더 모두에 적용됩니다.
사용자 지정 필터가 제공되지 않으면 기본적으로 발견된 모든 도구가 포함됩니다.

참고: 애플리케이션 컨텍스트에는 하나의 `McpToolFilter` 빈만 정의해야 합니다.
여러 필터가 필요한 경우 단일 복합 필터 구현체로 결합하십시오.

### 도구 이름 접두사 생성 {#mcp-tool-name-prefix-generation}

MCP Client Boot Starter는 `McpToolNamePrefixGenerator` 인터페이스를 통해 사용자 정의 가능한 도구 이름 접두사 생성을 지원합니다. 이 기능은 도구 이름에 고유한 접두사를 추가하여 여러 MCP 서버의 도구를 통합할 때 발생하는 이름 충돌을 방지하는 데 도움이 됩니다.

기본적으로 커스텀 `McpToolNamePrefixGenerator` 빈이 제공되지 않으면, 스타터는 모든 MCP 클라이언트 연결에서 고유한 도구 이름을 보장하는 `DefaultMcpToolNamePrefixGenerator`를 사용합니다. 기본 생성자는 다음을 수행합니다:

- 고유성을 보장하기 위해 기존의 모든 연결 및 도구 이름을 추적
- 영숫자가 아닌 문자를 밑줄로 대체하여 도구 이름 포맷팅 (예: `my-tool` -> `my_tool`)
- 서로 다른 연결 간에 중복된 도구 이름이 감지되면 카운터 접두사 추가 (예: `alt_1_toolName`, `alt_2_toolName`)
- 스레드 안전(thread-safe)하며 멱등성을 유지함 - 동일한 (클라이언트, 서버, 도구) 조합은 항상 동일한 고유 이름을 얻음
- 최종 이름이 64자를 초과하지 않도록 보장 (필요한 경우 앞부분부터 자름)

예시:
* `search` 도구의 첫 번째 발견 → `search`
* 다른 연결에서 `search` 도구의 두 번째 발견 → `alt_1_search`
* 특수 문자가 포함된 도구 `my-special-tool` → `my_special_tool`

자체 구현체를 제공하여 이 동작을 사용자 정의할 수 있습니다:

```java
@Component
public class CustomToolNamePrefixGenerator implements McpToolNamePrefixGenerator {

    @Override
    public String prefixedToolName(McpConnectionInfo connectionInfo, Tool tool) {
        // 접두사가 붙은 도구 이름을 생성하는 커스텀 로직

        // 예시: 서버 이름과 버전을 접두사로 사용
        String serverName = connectionInfo.initializeResult().serverInfo().name();
        String serverVersion = connectionInfo.initializeResult().serverInfo().version();
        return serverName + "_v" + serverVersion.replace(".", "_") + "_" + tool.name();
    }
}
```

`McpConnectionInfo` 레코드는 MCP 연결에 대한 포괄적인 정보를 제공합니다:

- `clientCapabilities` - MCP 클라이언트의 기능
- `clientInfo` - MCP 클라이언트에 대한 정보(이름, 타이틀, 버전)
- `initializeResult` - 서버 정보를 포함한 MCP 서버로부터의 초기화 결과

#### 기본 제공 접두사 생성기 {#_built_in_prefix_generators}

프레임워크는 몇 가지 기본 제공 접두사 생성기를 제공합니다:

- `DefaultMcpToolNamePrefixGenerator` - 중복을 추적하고 필요에 따라 카운터 접두사를 추가하여 고유한 도구 이름을 보장 (커스텀 빈이 제공되지 않을 경우 기본값으로 사용됨)
- `McpToolNamePrefixGenerator.noPrefix()` - 접두사 없이 도구 이름을 반환 (여러 서버가 동일한 이름의 도구를 제공하는 경우 충돌이 발생할 수 있음)

접두사 기능을 완전히 비활성화하고 원본 도구 이름을 사용하려면(여러 MCP 서버를 사용하는 경우 권장되지 않음), no-prefix 생성기를 빈으로 등록하십시오:

```java
@Configuration
public class McpConfiguration {

    @Bean
    public McpToolNamePrefixGenerator mcpToolNamePrefixGenerator() {
        return McpToolNamePrefixGenerator.noPrefix();
    }
}
```

접두사 생성기는 Spring의 `ObjectProvider` 메커니즘을 통해 자동으로 감지되어 동기 및 비동기 MCP 도구 콜백 프로바이더 모두에 적용됩니다.
커스텀 생성기 빈이 제공되지 않으면 `DefaultMcpToolNamePrefixGenerator`가 자동으로 사용됩니다.

::: warning
여러 MCP 서버를 사용할 때 `McpToolNamePrefixGenerator.noPrefix()`를 적용하면 도구 이름 중복으로 인해 `IllegalStateException`이 발생합니다. 기본 `DefaultMcpToolNamePrefixGenerator`는 중복된 도구 이름에 고유 접두사를 자동으로 추가하여 이를 방지합니다.
:::

::: info
이 생성기는 MCP 연결 간의 이름 중복만 제거하며, 로컬 `@Tool` 메서드는 인식하지 못합니다.
로컬/원격 충돌 사례 및 이를 실제로 방지하는 호출 경로에 대해서는 [로컬 및 MCP 도구 결합](../tools.md#combining-local-and-mcp-tools)을 참조하십시오.
:::

### 도구 컨텍스트를 MCP 메타로 변환하는 변환기 {#_tool_context_to_mcp_meta_converter}

MCP Client Boot Starter는 `ToolContextToMcpMetaConverter` 인터페이스를 통해 Spring AI의 [ToolContext](../tools.md#tool-context)를 MCP 도구 호출 메타데이터로 사용자 정의 변환하는 기능을 지원합니다.
이 기능을 사용하면 LLM이 생성한 호출 인수와 함께 추가 컨텍스트 정보(예: 사용자 ID, 시크릿 토큰)를 메타데이터로 전달할 수 있습니다.

예를 들어, 오래 실행되는 작업의 진행 상황을 추적하기 위해 도구 컨텍스트의 [MCP 진행률 플로우(Progress Flow)](https://modelcontextprotocol.io/specification/2025-06-18/basic/utilities/progress#progress-flow)에 MCP `progressToken`을 전달할 수 있습니다:

```java
ChatModel chatModel = ...

String response = ChatClient.create(chatModel)
        .prompt("Tell me more about the customer with ID 42")
        .toolContext(Map.of("progressToken", "my-progress-token"))
        .call()
        .content();
```

기본적으로 커스텀 변환기 빈이 제공되지 않으면, 스타터는 다음을 수행하는 `ToolContextToMcpMetaConverter.defaultConverter()`를 사용합니다:

- MCP 교환 키(`McpToolUtils.TOOL_CONTEXT_MCP_EXCHANGE_KEY`) 필터링 제외
- null 값을 가진 항목 필터링 제외
- 다른 모든 컨텍스트 항목을 메타데이터로 전달

자체 구현체를 제공하여 이 동작을 사용자 정의할 수 있습니다:

```java
@Component
public class CustomToolContextToMcpMetaConverter implements ToolContextToMcpMetaConverter {

    @Override
    public Map<String, Object> convert(ToolContext toolContext) {
        if (toolContext == null || toolContext.getContext() == null) {
            return Map.of();
        }

        // 도구 컨텍스트를 MCP 메타데이터로 변환하는 커스텀 로직
        Map<String, Object> metadata = new HashMap<>();

        // 예시: 모든 키에 커스텀 접두사 추가
        for (Map.Entry<String, Object> entry : toolContext.getContext().entrySet()) {
            if (entry.getValue() != null) {
                metadata.put("app_" + entry.getKey(), entry.getValue());
            }
        }

        // 예시: 추가 메타데이터 추가
        metadata.put("timestamp", System.currentTimeMillis());
        metadata.put("source", "spring-ai");

        return metadata;
    }
}
```

#### 기본 제공 변환기 {#_built_in_converters}

프레임워크는 기본 제공 변환기를 제공합니다:

- `ToolContextToMcpMetaConverter.defaultConverter()` - MCP 교환 키 및 null 값을 필터링 제외 (커스텀 빈이 제공되지 않을 경우 기본값으로 사용됨)
- `ToolContextToMcpMetaConverter.noOp()` - 빈 맵을 반환하여 컨텍스트-메타데이터 변환을 실질적으로 비활성화함

컨텍스트-메타데이터 변환을 완전히 비활성화하려면 다음과 같이 구성합니다:

```java
@Configuration
public class McpConfiguration {

    @Bean
    public ToolContextToMcpMetaConverter toolContextToMcpMetaConverter() {
        return ToolContextToMcpMetaConverter.noOp();
    }
}
```

변환기는 Spring의 `ObjectProvider` 메커니즘을 통해 자동으로 감지되어 동기 및 비동기 MCP 도구 콜백 모두에 적용됩니다.
커스텀 변환기 빈이 제공되지 않으면 기본 변환기가 자동으로 사용됩니다.

### MCP ToolCallback 자동 구성 비활성화 {#_disable_the_mcp_toolcallback_auto_configuration}

MCP ToolCallback 자동 구성은 기본적으로 활성화되어 있지만, `spring.ai.mcp.client.toolcallback.enabled=false` 프로퍼티를 사용하여 비활성화할 수 있습니다.

비활성화하면 사용 가능한 MCP 도구로부터 `ToolCallbackProvider` 빈이 생성되지 않습니다.

## MCP 2026-07-28 ("모던") 연결 {#mcp-modern-connections}

Streamable-HTTP 연결은 상태를 유지하지 않으며(stateless) `initialize` 핸드셰이크가 없는 [2026-07-28 MCP 사양 리비전](https://modelcontextprotocol.io/specification/2026-07-28)("모던" 프로토콜)을 사용할 수 있습니다.
연결의 `protocol` 프로퍼티가 `MODERN`이면 해당 연결은 모던 연결이며, 이 프로퍼티가 없는 연결은 레거시 프로토콜을 유지합니다.
동일한 애플리케이션에서 레거시 및 모던 연결을 함께 사용할 수 있으며, 자동 구성된 `SyncMcpToolCallbackProvider` 빈은 두 프로토콜의 도구를 모두 반환합니다.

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

모던 클라이언트는 서버에 접속하지 않고 생성되므로 `spring.ai.mcp.client.initialized`가 적용되지 않으며, 연결에 `listen=true`가 설정되지 않는 한 시작 시 모던 서버로 아무것도 전송되지 않습니다. 자세한 내용은 [변경 알림](#_change_notifications)을 참조하십시오.
모던 연결은 두 클라이언트 스타터 모두에서 MCP Java SDK의 JDK `HttpClient` 전송을 사용합니다.
이 섹션에 언급된 `McpClient`, `McpSyncClient`, `McpAsyncClient`, `McpHttpRequestCustomizer`와 같은 클라이언트 및 전송 타입은 동일한 이름을 가진 레거시 클래스가 아니라 `io.modelcontextprotocol.modern.client` 패키지 및 해당 `transport` 서브패키지에 속한 클래스입니다.
서버 측에 대해서는 [MCP 2026-07-28 ("모던") 서버](./mcp-modern-server-boot-starter-docs.md)를 참조하십시오.

::: info
모던 연결을 사용하려면 MCP Java SDK `2.2.0` 이상 버전이 필요합니다.
두 클라이언트 타입 모두에서 작동합니다.
이어지는 섹션에서는 기본 동기 타입을 설명합니다. `spring.ai.mcp.client.type=ASYNC`의 경우 [비동기 클라이언트 타입](#_asynchronous_client_type)을 참조하십시오.
:::

### 모던 연결 프로퍼티 {#_modern_connection_properties}

| 프로퍼티 | 설명 | 기본값 |
| --- | --- | --- |
| `spring.ai.mcp.client.streamable-http.connections.[name].protocol` | 연결에 사용할 프로토콜: `LEGACY` 또는 `MODERN`. | `LEGACY` |
| `spring.ai.mcp.client.streamable-http.connections.[name].client-scope` | 모던 연결을 처리하는 클라이언트 수. `PER_REQUEST`는 도구가 조회될 때마다 클라이언트를 생성합니다(`ChatClient`는 요청당 한 번 수행). `SHARED`는 단일 ID로 서버를 호출하는 애플리케이션을 위해 시작 시 하나의 클라이언트를 생성합니다. `CUSTOM`은 애플리케이션의 `SyncModernMcpClientScope` 빈(`type=ASYNC`인 경우 `AsyncModernMcpClientScope`)이 각 요청의 클라이언트(예: 사용자별 클라이언트)를 선택하도록 합니다. | `PER_REQUEST` |
| `spring.ai.mcp.client.streamable-http.connections.[name].listen` | 모던 연결 서버에 대한 수신(listen) 스트림을 열어둘지 여부. 이를 통해 서버가 도구 변경을 보고하는 즉시 유지 중인 도구 목록이 폐기됩니다. [변경 알림](#_change_notifications)을 참조하십시오. | `false` |
| `spring.ai.mcp.client.request-timeout` | 요청 전송부터 응답 수신까지 서버와의 단일 교환에 대한 타임아웃. 레거시 클라이언트도 동일한 프로퍼티를 사용합니다. | `20s` |
| `spring.ai.mcp.client.modern.call-timeout` | 모든 교환 및 입력 대기를 포함한 전체 호출에 대한 타임아웃. | - |
| `spring.ai.mcp.client.modern.unreachable-cool-down` | 연결할 수 없는 서버에 도구를 다시 요청하기까지 대기하는 쿨다운 시간. 이 시간 동안 해당 서버의 도구는 제외되며, 다른 연결의 도구는 계속 사용할 수 있습니다. 연결 실패, 요청 타임아웃, 응답 유실 또는 서버가 `5xx`, `408`, `429` 상태로 응답하는 경우 서버에 연결할 수 없는 것으로 간주합니다. `401`, `403`, `404` 상태와 같은 기타 모든 오류는 호출자에게 예외로 던져져 애플리케이션이 사용자에게 다시 로그인을 요청하거나 구성을 수정할 수 있도록 합니다. 0으로 설정하면 매 요청마다 서버에 묻습니다. 또한 종료된 수신 스트림이 다시 열리기 전까지의 최대 일시 중지 시간이지만 최소 1초 이상이어야 합니다. [변경 알림](#_change_notifications)을 참조하십시오. | `30s` |

모던 연결의 `endpoint`는 `url` 뒤에 추가되며, `url`의 경로는 유지됩니다. 즉, `http://host/api`와 `/mcp`는 `http://host/api/mcp`가 됩니다.
`url`의 쿼리는 엔드포인트 뒤에 유지됩니다. 즉, `http://host/api?tenant=a`는 `http://host/api/mcp?tenant=a`가 됩니다.

::: info
레거시 JDK `HttpClient` 전송은 엔드포인트를 `url`을 기준으로 해석(resolve)하므로 전체 주소가 `url`로 작동합니다(예: `endpoint`가 없는 `https://host/mcp`).
`protocol=MODERN`을 사용할 경우 해당 연결은 요청을 `https://host/mcp/mcp`로 보내게 되며, 시작 시 이에 대한 경고가 기록됩니다.
이러한 연결을 모던 프로토콜로 변경할 때는 `url`을 `https://host`로 설정하십시오.
:::

### 클라이언트 스코프 및 신원 {#_client_scope_and_identity}

모던 클라이언트는 단일 호출자를 나타냅니다.
세션을 보유하지 않고 연결의 모든 클라이언트가 하나의 전송을 공유하므로 생성 비용이 저렴합니다.
연결의 `client-scope`는 몇 개의 클라이언트가 해당 연결을 처리할지 결정합니다:

- `PER_REQUEST` (기본값)는 연결의 도구가 조회될 때마다 클라이언트를 생성합니다.
  `ChatClient`는 각 요청마다 도구를 한 번씩 조회하므로 모든 요청이 고유한 클라이언트를 얻게 되며, 해당 요청의 도구 콜백은 이 클라이언트를 통해 서버를 호출합니다.
- `SHARED`는 애플리케이션이 시작될 때 하나의 클라이언트를 생성하고 모든 요청에 이를 사용합니다.
  서비스 계정과 같이 애플리케이션이 단일 신원으로 서버를 호출할 때 사용하십시오.
- `CUSTOM`은 각 요청의 클라이언트에 대해 애플리케이션의 `SyncModernMcpClientScope` 빈(`type=ASYNC`인 경우 `AsyncModernMcpClientScope`)에 질의합니다.
  사용자별 클라이언트와 같이 자체적인 방식으로 클라이언트를 유지 관리하려는 경우 사용하십시오. 자세한 내용은 [커스텀 클라이언트 스코프](#_custom_client_scope)를 참조하십시오.

레거시 클라이언트는 항상 공유됩니다. [클라이언트 스코프 및 세션 경계](#client-scope-and-session-boundaries)를 참조하십시오.

::: warning
반환된 콜백이 아니라 프로바이더를 `ChatClient`에 등록하십시오: `ChatClient.builder(chatModel).defaultToolCallbacks(toolCallbackProvider)`.
예를 들어 빈 생성 시 `getToolCallbacks()`에서 콜백을 한 번 가져오면 해당 단일 호출의 클라이언트에 계속 바인딩된 상태로 유지됩니다.
:::

호출자의 신원은 두 단계를 거쳐 서버에 도달합니다.
`McpClientCustomizer<McpClient.SyncBuilder>` 빈은 각 호출의 `McpTransportContext`를 제공하는 클라이언트의 `transportContextProvider`를 설정합니다.
`McpHttpRequestCustomizer` 빈은 모든 모던 연결의 전송에 추가되어 해당 컨텍스트를 HTTP 헤더로 변환합니다:

```java
@Bean
McpClientCustomizer<McpClient.SyncBuilder> callerCustomizer() {
    return (connectionName, builder) -> {
        // 클라이언트가 빌드될 때 실행됩니다: PER_REQUEST의 경우 각 요청마다 한 번씩,
        // 도구를 조회하는 스레드에서 실행됩니다.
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

`CurrentUser` 및 `TokenService`는 애플리케이션이 호출자를 인식하고 토큰을 얻는 방식(예: Spring Security 컨텍스트)을 나타냅니다.

`McpHttpAuthorizationErrorHandler` 빈이 정의되어 있는 경우, `401` 또는 `403` 응답을 받은 요청을 다시 보낼지 여부를 결정합니다.
이 빈이 없으면 이러한 응답이 왔을 때 호출이 실패합니다.
도구 목록 조회 응답에서 실패가 발생하면 `getToolCallbacks()`가 실패하므로 애플리케이션이 사용자에게 다시 로그인을 요청할 수 있습니다.

::: warning
호출자에 따라 다르게 응답하는 서버의 경우 호출자 간에 클라이언트를 공유하지 마십시오.
공유 클라이언트는 첫 번째 호출자가 받은 도구 목록을 유지하여 이후의 모든 호출자에게 동일하게 반환할 수 있습니다.

`client-scope=SHARED`를 사용하면 클라이언트 커스터마이저가 시작 시 한 번만 실행됩니다.
따라서 공유 클라이언트의 `transportContextProvider`는 매 호출 시 호출자를 읽어야 하며 위의 예시처럼 호출자를 캡처할 수 없습니다.
:::

::: warning
동일한 애플리케이션의 MCP 서버에서 `spring.ai.mcp.server.expose-mcp-client-tools=true`를 사용하여 모던 연결의 도구를 다시 노출하지 마십시오.
서버는 시작할 때 요청 외부에서 도구 콜백을 한 번만 가져옵니다.
따라서 호출자가 없는 상태에서 도구가 나열되며, 콜백은 해당 1회성 조회의 클라이언트에 계속 바인딩됩니다.

그렇게 되면 서버의 모든 호출자는 다운스트림 서버가 어떤 호출자에게도 표시하지 않는 도구를 보게 되며, 도구는 어떤 호출자도 대변하지 않은 채 호출됩니다.
서비스 계정과 같이 호출자가 없을 때 애플리케이션의 자격 증명을 제공하는 클라이언트 커스터마이저는 해당 자격 증명을 서버의 모든 호출자에게 빌려주게 됩니다.

자체 서버의 호출자를 위해 모던 서버의 도구를 호출하려면, 위에서 설명한 대로 각 요청의 호출자에 대해 자체 도구 메서드에서 이를 조회하십시오.
:::

#### 스트리밍 응답 {#_streaming_responses}

`ChatClient.stream()`을 사용하면 `stream()`을 호출하는 스레드에서 도구가 조회되고, 모델의 도구 호출은 나중에 Reactor 스케줄러 스레드에서 실행됩니다.
보안 컨텍스트와 같이 호출 스레드에 바인딩된 값은 해당 스케줄러 스레드에서 보이지 않습니다.

위의 커스터마이저는 안전합니다.
호출 스레드에서 클라이언트가 빌드될 때 호출자를 읽고, 도구 콜백이 해당 클라이언트를 도구를 실행하는 스레드로 전달하기 때문입니다.

매 호출 시 스레드 바인딩된 값을 읽는 `transportContextProvider`는 스케줄러 스레드에서 호출자를 볼 수 없습니다.
이는 스레드에서 호출자를 가져오는 모든 `SHARED` 연결에 적용됩니다.
이러한 애플리케이션은 호출자를 도구 실행 스레드로 직접 전달해야 합니다.

#### 커스텀 클라이언트 스코프 {#_custom_client_scope}

기본 제공 스코프 중 어느 것도 각 호출자에 대한 `private` 도구 목록을 유지하지 않습니다. `PER_REQUEST`는 아무것도 유지하지 않으며, `SHARED`는 모든 호출자에 대해 하나의 클라이언트를 갖습니다.
`client-scope=CUSTOM`으로 설정된 연결은 클라이언트 선택을 `SyncModernMcpClientScope` 빈에 위임합니다.
이 빈은 연결과 해당 연결의 모든 클라이언트와 동일하게 구성된(타임아웃, 애너테이션 핸들러, 클라이언트 커스터마이저 포함) 새 클라이언트를 빌드하는 팩토리를 받습니다.
다음 스코프는 각 사용자에 대해 하나의 클라이언트를 유지합니다:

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

사용자의 클라이언트는 해당 사용자의 `private` 목록을 `ttlMs` 동안 유지하므로 도구 목록은 매 요청이 아니라 각 사용자마다 한 번씩 조회됩니다.
스코프는 연결의 도구가 조회될 때마다 이를 조회하는 스레드에서 호출되며, 해당 요청의 도구 콜백은 스코프가 반환한 클라이언트를 통해 서버를 호출합니다.
연결에 `client-scope=CUSTOM`이 설정되어 있는데 `SyncModernMcpClientScope` 빈(`type=ASYNC`인 경우 `AsyncModernMcpClientScope`)이 정의되지 않은 경우 시작 시 실패합니다.
스코프는 팩토리가 빌드한 클라이언트(새 클라이언트 또는 이전 호출에서 유지한 클라이언트)를 반환해야 합니다.

스코프를 작성할 때는 다음 사항을 유의하십시오:

- **연결:** 하나의 스코프 빈이 `client-scope=CUSTOM`을 가진 모든 연결을 처리합니다.
  예시의 키처럼 각 연결별로 클라이언트를 유지하십시오.
  다른 연결을 위해 빌드된 클라이언트는 해당 연결의 서버로 요청을 보내게 되므로 `IllegalStateException`과 함께 거부됩니다.
- **클라이언트 수:** 스코프는 유지할 클라이언트 수와 유지 기간을 결정합니다.
  클라이언트는 해제해야 하는 리소스를 보유하지 않으므로 더 이상 필요하지 않은 클라이언트는 단순히 폐기하면 됩니다.
  유휴 항목을 제거하는 캐시 등을 사용하여 사용자에 따라 증가하는 레지스트리의 크기를 제한하십시오.
- **자격 증명:** 유지된 클라이언트는 빌드 대상이 된 요청보다 오래 유지됩니다.
  클라이언트 커스터마이저는 위의 `callerCustomizer`처럼 클라이언트가 빌드될 때 호출자가 누구인지 캡처할 수는 있지만, 만료되는 자격 증명을 캡처해서는 안 됩니다.
  위의 `accessTokenCustomizer`처럼 매 호출 시 해당 호출자의 현재 토큰을 읽으십시오.
- **변경된 도구:** 수신 스트림이 연결의 도구 목록을 폐기하면, 연결의 모든 클라이언트는 다음에 도구를 나열할 때 서버에 다시 묻습니다.
  도구 콜백 프로바이더의 `invalidateCache()` 및 `McpToolsChangedEvent`는 레거시 클라이언트에만 적용되며 모던 연결의 도구 목록은 폐기하지 않습니다.
- **애플리케이션의 작업:** 수신 스트림이나 목록 변경(list-changed) 메서드에 앞서 수행되는 목록 조회의 경우 스코프가 호출되지 않습니다.
  이들은 요청 외부에서 동일한 팩토리로 빌드된 자체 클라이언트를 사용하므로 호출자가 없을 때 스코프에 클라이언트를 요청하지 않습니다.

### 도구 목록 조회 {#_tool_listings}

모던 연결의 도구는 요청이 도구를 조회할 때 나열되며, 목록의 모든 페이지를 읽습니다.
서버는 목록과 함께 보내는 `ttlMs` 및 `cacheScope`를 통해 이후 요청을 위해 목록을 보관(캐싱)할 수 있는지 여부를 결정합니다:

| 서버로부터 받은 목록 | `PER_REQUEST` 연결 | `SHARED` 연결 |
| --- | --- | --- |
| `ttlMs`가 0인 경우 | 매 요청마다 다시 나열됨. | 매 요청마다 다시 나열됨. |
| `ttlMs`가 0보다 크고, `cacheScope`가 `public`인 경우 | `ttlMs` 동안 유지되며 모든 요청에 사용됨. | `ttlMs` 동안 유지되며 모든 요청에 사용됨. |
| `ttlMs`가 0보다 크고, `cacheScope`가 `private`인 경우 | 목록이 호출자마다 다를 수 있으므로 매 요청마다 다시 나열됨. | 공유 클라이언트에 의해 `ttlMs` 동안 유지됨. |

`client-scope=CUSTOM` 연결은 해당 클라이언트의 성격에 따라 동작합니다. 사용자별 클라이언트처럼 유지되는 클라이언트는 공유 클라이언트처럼 `ttlMs` 동안 `private` 목록을 유지하고, 단일 요청을 위해 빌드된 클라이언트는 아무것도 유지하지 않습니다.

유지된 목록은 `tools/list` 요청만 절약합니다.
도구 호출은 항상 해당 호출을 수행하는 요청의 클라이언트를 통해 서버로 전송됩니다.
서버 도구의 변경 사항은 유지된 목록의 `ttlMs`가 경과한 후에 표시되거나, 연결이 서버의 변경 사항을 수신 대기 중인 경우 즉시 표시됩니다. [변경 알림](#_change_notifications)을 참조하십시오.

::: tip
Spring AI 모던 서버는 별도로 구성하지 않는 한 `ttlMs` 0과 `cacheScope` `private`을 전송하므로 기본적으로 매 요청마다 도구가 나열됩니다.
서버가 모든 호출자에게 동일한 도구를 제공하는 경우 서버에서 `spring.ai.mcp.server.modern.list-ttl`과 `spring.ai.mcp.server.modern.list-cache-scope=PUBLIC`을 모두 설정하십시오. [서버 구성 프로퍼티](./mcp-modern-server-boot-starter-docs.md#_configuration_properties)를 참조하십시오.
:::

::: info
`PER_REQUEST` 연결은 서버가 0보다 큰 `ttlMs`로 허용하더라도 `private` 목록을 유지할 수 없습니다.
이러한 연결에 대해서는 `INFO` 메시지가 한 번 기록됩니다.
애플리케이션이 단일 신원으로 서버를 호출하는 경우 연결에 대해 `client-scope=SHARED`를 설정하십시오.
각 사용자에 대해 목록을 유지하려면 `client-scope=CUSTOM`을 설정하십시오. [커스텀 클라이언트 스코프](#_custom_client_scope)를 참조하십시오.
:::

### 변경 알림 {#_change_notifications}

모던 서버는 클라이언트가 열어둔 장기 지속 요청인 수신(listen) 스트림을 통해 도구의 변경 사항을 보고합니다.
`listen=true`를 설정한 연결은 이러한 스트림을 유지하며, 서버가 도구 변경을 보고하는 즉시 해당 연결의 유지된 도구 목록이 삭제됩니다:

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

스트림은 애플리케이션이 시작된 후 서버를 기다리지 않고 열립니다.
서버에 연결할 수 없거나 서버가 수신 스트림을 제공하지 않더라도 애플리케이션 시작이 실패하지는 않습니다.
종료되었거나 열 수 없었던 스트림은 1초 후에 다시 열립니다.
이 역시 실패하면 이후의 각 시도는 `spring.ai.mcp.client.modern.unreachable-cool-down` 시간까지 이전 대기 시간의 두 배씩 대기합니다.
스트림이 해당 시간 동안 정상적으로 유지되면 대기 시간이 초기화됩니다.
따라서 짧은 중단은 신속하게 복구되며, 오랫동안 응답이 없거나 수신 스트림을 지원하지 않는 서버에 대해서는 일반적인 도구 목록 조회 주기보다 더 자주 요청을 보내지 않습니다.
스트림이 수립되거나 수립된 스트림이 종료될 때마다 변경 사항이 누락되었을 수 있으므로 유지된 목록이 삭제됩니다.
수립할 수 없는 스트림은 유지된 목록을 건드리지 않습니다.
목록의 `ttlMs`는 스트림 유무와 관계없이 변경 사항을 감지하지 못할 수 있는 최대 시간으로 유지됩니다.

`listen=true`가 없는 연결은 스트림을 열지 않으며 시작 시 서버로 아무것도 전송되지 않습니다.
수신 대기는 도구 목록이 유지되는 연결(공개 목록을 사용하는 연결, `client-scope=SHARED` 연결, 또는 클라이언트를 유지하는 `CUSTOM` 스코프 연결)에서만 효과가 있습니다.
이 프로퍼티는 프로퍼티로 구성된 모던 연결에 적용됩니다.
이를 설정한 레거시 연결에 대해서는 경고가 기록되며, 애플리케이션이 `NamedModernClientMcpTransport` 빈으로 제공한 연결은 수신 대기를 수행하지 않습니다.

애플리케이션은 `SyncModernMcpChangeListener` 빈을 사용하여 변경 사항을 직접 수신할 수 있습니다:

```java
@Bean
SyncModernMcpChangeListener toolChangeLogger() {
    return (connection, event) -> logger.info("The server of {} reported {}", connection.name(), event);
}
```

또한 수신 스트림을 유지할 연결을 선택하기 위해 `SyncModernMcpChangeSubscriber` 빈을 직접 정의할 수도 있습니다.

::: warning
수신 스트림은 호출자가 아닌 애플리케이션에 속합니다.
이 스트림은 요청 외부에서 자체 클라이언트에 의해 열리거나, `client-scope=SHARED`인 경우 공유 클라이언트에 의해 열리므로, `transportContextProvider`와 `McpHttpRequestCustomizer` 빈은 이에 대해 어떤 호출자도 확인하지 못합니다.
서버는 애플리케이션의 자격 증명으로 스트림을 수락하거나 자격 증명 없이 수락해야 합니다.
예를 들어 보안 컨텍스트에서 호출자를 읽는 클라이언트 커스터마이저는 호출자가 없는 상황을 처리할 수 있어야 합니다.
:::

[MCP 클라이언트 애너테이션](#_mcp_client_annotations)에 설명된 `@McpToolListChanged`, `@McpPromptListChanged`, `@McpResourceListChanged` 메서드는 `listen=true`를 설정한 모던 연결에 대해 호출됩니다.
메서드가 수신하기를 원하는 경우 스트림은 프롬프트 및 리소스 목록의 변경 사항도 수신합니다.
`listen=true`가 없는 모던 연결을 지정한 메서드는 호출되지 않으며 시작 시 경고가 기록됩니다.
동기 클라이언트 타입은 동기 메서드만 호출하므로 `Mono`를 반환하는 메서드에 대해서도 동일하게 적용됩니다.
비동기 클라이언트 타입은 대신 리액티브 메서드를 호출합니다. [리액티브 변경 알림](#_reactive_change_notifications)을 참조하십시오.

```java
@McpToolListChanged(clients = { "billing", "tickets" })
public void toolsChanged(List<McpSchema.Tool> tools) {
    logger.info("The server now has {} tools", tools.size());
}
```

단일 메서드가 두 프로토콜의 연결을 모두 처리할 수 있으며, 두 프로토콜 중 어느 하나의 스키마 타입으로 목록을 받을 수 있습니다.
모던 서버가 보고하는 변경 사항에는 목록이 포함되어 있지 않으므로 도구, 프롬프트 또는 리소스가 먼저 나열됩니다.
수신 스트림이 애플리케이션을 위해 열려 있으므로 이들도 애플리케이션을 위해 나열됩니다. 즉, 호출자마다 다르게 응답하는 서버에는 호출자 없이 질의합니다.
레거시 타입의 이름 없는 리소스와 같이 메서드의 스키마 타입이 허용하지 않는 도구, 프롬프트 또는 리소스는 목록에서 제외되고 로그에 기록됩니다.

이 메서드들은 다음 두 가지 경우에 호출됩니다:

- **보고된 변경 사항:** 서버가 도구, 프롬프트 또는 리소스 목록이 변경되었음을 보고할 때.
- **스트림 재수립:** 스트림이 종료되었다가 새 스트림이 수립될 때.
  서버가 다른 도구로 재시작되는 경우처럼 그 사이에 서버가 수행한 작업은 보고되지 않으므로 최신 목록과 함께 메서드가 호출됩니다.

연결의 첫 번째 스트림이 열릴 때나 서버에 접근할 수 없는 동안에는 호출되지 않습니다.
메서드는 도구 콜백 프로바이더가 유지된 목록을 삭제한 후에 호출되므로, 프로바이더에 새 도구를 요청할 때 최신 도구를 얻을 수 있습니다.

::: info
애플리케이션의 `SyncModernMcpChangeSubscriber` 빈을 사용하면 해당 구독자의 연결에 대해 메서드가 호출되며, 스트림이 프롬프트와 리소스를 수신 대기할지 여부는 구독자가 결정합니다. 해당 빈의 `connection(connection, promptsChanged, resourcesChanged)` 빌더 메서드를 참조하십시오.
:::

### 도구 이름 및 필터링 {#_tool_names_and_filtering}

모던 연결의 도구 이름은 `<connection>_<tool>` 형식으로 지정됩니다(예: `tickets` 연결의 `search` 도구는 `tickets_search`).
도구 이름에 허용되지 않는 문자는 제거되고 하이픈은 밑줄로 변환됩니다.
64자를 초과하는 이름은 연결 이름을 포함한 앞부분을 유지하고, 두 긴 이름이 서로 구별될 수 있도록 연결 이름과 도구 이름에서 파생된 8자로 끝납니다.
도구 이름을 다르게 지정하려면 `McpModernToolNamePrefixGenerator` 빈을 정의하십시오:

```java
@Bean
McpModernToolNamePrefixGenerator modernToolNames() {
    return McpModernToolNamePrefixGenerator.noPrefix();
}
```

레거시 도구와 모던 도구를 합쳐서 결과적으로 동일한 이름을 갖게 된 두 도구가 존재하면 `IllegalStateException`과 함께 도구 조회가 실패합니다.

`McpModernToolFilter` 빈은 모던 연결의 어떤 도구를 노출할지 결정합니다.
연결(이름 포함)과 도구를 전달받습니다:

```java
@Bean
McpModernToolFilter modernToolFilter() {
    return (connection, tool) -> !(connection.name().equals("tickets") && tool.name().startsWith("admin_"));
}
```

[도구 필터링](#_tool_filtering) 및 [도구 이름 접두사 생성](#mcp-tool-name-prefix-generation)에 설명된 `McpToolFilter` 및 `McpToolNamePrefixGenerator` 빈은 레거시 프로토콜의 타입을 사용하므로 모던 연결에는 적용되지 않습니다:

- `McpToolFilter` 빈을 정의하고 모던 연결을 사용하는 애플리케이션은 `McpModernToolFilter` 빈도 반드시 정의해야 하며, 그렇지 않으면 시작 시 실패합니다.
  `McpModernToolFilter.acceptAll()`은 모든 도구를 노출합니다.
- `McpModernToolNamePrefixGenerator` 빈 없이 커스텀 `McpToolNamePrefixGenerator` 빈만 존재하는 경우 경고가 기록되고 모던 도구는 기존의 `<connection>_<tool>` 이름을 유지합니다.

단일 `McpModernToolFilter` 빈과 단일 `McpModernToolNamePrefixGenerator` 빈만 정의하십시오.
필터가 예기치 않게 누락되는 일이 없도록, 이들 타입의 빈이 여러 개 존재할 경우 그중 하나에 `@Primary`가 지정되어 있지 않으면 시작 시 실패합니다.

`ToolContextToMcpMetaConverter` 빈은 두 프로토콜 모두에 적용됩니다.
모던 도구 호출의 경우 클라이언트가 직접 설정하므로 `progressToken` 항목과 키가 `io.modelcontextprotocol/`로 시작하는 항목은 제외됩니다.

### 유도 및 진행률 핸들러 {#_elicitation_and_progress_handlers}

[MCP 클라이언트 애너테이션](#_mcp_client_annotations)에 설명된 `@McpElicitation` 및 `@McpProgress` 메서드는 모던 연결도 지원합니다.
메서드는 사용하는 프로토콜에 관계없이 `clients` 속성에 명시된 연결을 처리하므로, 하나의 메서드로 레거시 및 모던 서버에 모두 응답할 수 있습니다:

```java
@McpElicitation(clients = { "billing", "tickets" })
public ElicitResult confirm(ElicitRequest request) {
    boolean confirmed = askUser(request.message());
    return new ElicitResult(confirmed ? Action.ACCEPT : Action.DECLINE, Map.of("confirmed", confirmed));
}

@McpProgress(clients = { "billing", "tickets" })
public void progress(ProgressNotification notification) {
    logger.info("{} of {}: {}", notification.progress(), notification.total(), notification.message());
}
```

핸들러 메서드는 위와 같이 레거시 프로토콜의 스키마 타입(`io.modelcontextprotocol.spec.McpSchema`)을 받거나 모던 리비전의 스키마 타입(`io.modelcontextprotocol.modern.McpSchema`)을 받을 수 있습니다.
요청 또는 알림은 메서드가 받는 타입으로 변환되고, 메서드의 응답은 다시 역변환되지만 두 가지 제한 사항이 있습니다:

- 레거시 타입을 받는 메서드는 모던 연결의 폼(form) 유도 요청에는 응답하지만 URL 유도 요청에는 응답하지 않습니다. 레거시 `ElicitUrlRequest`에는 모던 프로토콜에 없는 `elicitationId`가 필요하기 때문입니다.
  모던 연결의 URL 요청에 응답하려면 모던 `ElicitUrlRequest` 또는 모던 `ElicitRequest`를 매개변수로 사용하십시오.
- 모던 서버의 결과에는 메타데이터가 없으므로 레거시 `ElicitResult`의 `_meta`는 모던 서버로 전송되지 않습니다.

연결은 폼 요청용 `@McpElicitation` 메서드와 URL 요청용 메서드를 각각 하나씩 둘 수 있습니다(예: `ElicitFormRequest`를 받는 메서드와 모던 `ElicitUrlRequest`를 받는 메서드).
일반적인 `ElicitRequest`를 받는 메서드는 두 종류의 요청을 모두 나타내므로 지정된 연결의 유일한 유도 메서드여야 합니다.
레거시 연결은 메서드가 처리하는 요청 종류(폼 유도, 그리고 메서드 중 하나가 URL 요청만 처리하는 경우 URL 유도)를 선언합니다.

모던 클라이언트는 핸들러가 있는 유도 모드를 선언하며, 진행률 핸들러가 있는 경우에만 서버에 진행률을 요청합니다.
따라서 `@McpElicitation` 메서드나 클라이언트 커스터마이저를 통해 설정된 폼 유도 핸들러가 없는 연결에서는 폼 유도가 필요한 서버 도구의 사용이 거부됩니다.

모던 연결에서 유도는 서버로부터 오는 요청이 아닙니다.
서버가 필요한 입력과 함께 도구 호출에 응답하면, 클라이언트가 핸들러를 호출한 뒤 해당 응답과 함께 도구 호출을 다시 전송합니다.
유도 핸들러는 도구를 호출하는 스레드에서 실행되며, 진행률 핸들러는 다른 스레드에서 실행됩니다.

핸들러 메서드는 처리 중인 도구 호출의 `ToolContext`를 추가 파라미터로 받을 수 있습니다.
모던 연결의 경우 각 도구 호출마다 핸들러가 설정되므로 메서드는 요청이 어떤 호출(따라서 어떤 사용자)에 속하는지 알 수 있습니다:

```java
@McpElicitation(clients = "tickets")
public ElicitResult confirm(ElicitFormRequest request, ToolContext toolContext) {
    String user = (String) toolContext.getContext().get("user");
    boolean confirmed = askUser(user, request.message());
    return confirmed ? ElicitResult.accept(Map.of("confirmed", true)) : ElicitResult.decline();
}
```

애플리케이션은 요청과 함께 도구 컨텍스트를 제공합니다(예: `chatClient.prompt(…).toolContext(Map.of("user", userName))`).
이는 핸들러가 요청 스레드에서 실행되지 않는 스트리밍 응답에서도 작동합니다.
Spring AI가 수행하는 도구 호출에 속하지 않는 요청(유도 요청과 진행률 알림이 도구 호출과 연결되지 않는 레거시 연결, 또는 애플리케이션이 직접 사용하는 모던 클라이언트)의 경우 `ToolContext`는 `null`입니다.

::: warning
`ToolContextToMcpMetaConverter` 빈이 달리 결정하지 않는 한, `ToolContext`의 항목들은 도구 호출의 `_meta`에 포함되어 서버로 전송됩니다.
도구 컨텍스트에 서버가 봐서는 안 되는 데이터가 포함되어 있는 경우 `ToolContextToMcpMetaConverter.noOp()` 빈을 정의하십시오. [도구 컨텍스트를 MCP 메타로 변환하는 변환기](#_tool_context_to_mcp_meta_converter)를 참조하십시오.
:::

연결의 도구 호출에 대해, 해당 연결을 지정하는 애너테이션 메서드는 `McpClientCustomizer<McpClient.SyncBuilder>` 빈에 의해 설정된 핸들러보다 우선순위를 갖습니다.
애너테이션 메서드가 지정하지 않은 연결의 경우 커스터마이저에서 `formElicitation(…)`, `urlElicitation(…)`, `progress(…)`를 설정하십시오.

`SyncModernMcpToolCallCustomizer` 빈은 해당 호출의 `ToolContext`를 사용하여 모던 연결의 각 도구 호출을 커스터마이징합니다.
이러한 빈들은 호출에 대해 애너테이션 핸들러가 설정된 후 순서대로 적용되므로, 특정 호출에 대한 핸들러를 교체하거나 타임아웃 등 호출에 종속적인 기타 설정을 지정할 수 있습니다:

```java
@Bean
SyncModernMcpToolCallCustomizer reportTimeout() {
    return (connection, toolSpec, toolContext) -> connection.name().equals("reports")
            ? toolSpec.roundTimeout(Duration.ofMinutes(5)) : toolSpec;
}
```

모던 연결을 지정했지만 이를 지원할 수 없는 핸들러 메서드(예: 레거시 `ElicitUrlRequest`만 받는 `@McpElicitation` 메서드 또는 동기식이 아닌 핸들러 메서드)는 시작 시 경고와 함께 보고됩니다.

::: info
`@McpSampling` 및 `@McpLogging` 메서드는 모던 연결에 대해 호출되지 않으며 시작 시 경고가 기록됩니다.
모던 클라이언트는 샘플링과 로깅을 모두 지원하지 않습니다.
`@McpToolListChanged`, `@McpPromptListChanged`, `@McpResourceListChanged` 메서드에 대해서는 [변경 알림](#_change_notifications)을 참조하십시오.
:::

### 비동기 클라이언트 타입 {#_asynchronous_client_type}

`spring.ai.mcp.client.type=ASYNC`를 사용하면 모던 연결에서 MCP Java SDK의 비동기 클라이언트를 사용하며, `AsyncMcpToolCallbackProvider` 빈이 레거시 클라이언트의 도구와 함께 모던 클라이언트의 도구를 반환합니다.
연결 프로퍼티는 동일합니다: `protocol`, `client-scope`, `listen` 및 전역 `spring.ai.mcp.client.modern` 프로퍼티.

도구는 여전히 결과가 나올 때까지 블로킹되는 `ToolCallback` 규약을 통해 조회되고 호출됩니다. [블로킹 호출](#_blocking_calls)을 참조하십시오.

연결을 커스터마이징하는 빈에는 이에 대응하는 비동기 빈이 존재합니다:

| 동기 타입 | 비동기 타입 | 용도 |
| --- | --- | --- |
| `McpClientCustomizer<McpClient.SyncBuilder>` | `McpClientCustomizer<McpClient.AsyncBuilder>` | 각 클라이언트 커스터마이징 |
| `SyncModernMcpClientScope` | `AsyncModernMcpClientScope` | `client-scope=CUSTOM`인 연결에 대해 요청의 클라이언트 선택 |
| `SyncModernMcpToolCallCustomizer` | `AsyncModernMcpToolCallCustomizer` | 각 도구 호출 커스터마이징 |
| 클라이언트의 `transportContextProvider` | `AsyncModernMcpTransportContextProvider` | 요청의 호출자 제공 |
| `SyncModernMcpChangeListener` | `AsyncModernMcpChangeListener` | 서버가 보고하는 변경 사항 수신 |
| `SyncModernMcpChangeSubscriber` | `AsyncModernMcpChangeSubscriber` | 수신 스트림을 열린 상태로 유지 |

`McpModernToolFilter`, `McpModernToolNamePrefixGenerator`, `McpHttpRequestCustomizer` 빈은 두 타입 모두에 적용됩니다.

#### 신원(Identity) {#_identity}

비동기 클라이언트는 호출자를 보유하지 않습니다.
각 요청의 호출자를 Reactor 컨텍스트에서 읽어오지만, 도구를 조회하는 작업은 컨텍스트가 없는 블로킹 호출입니다.
호출자를 제공하려면 `AsyncModernMcpTransportContextProvider` 빈을 정의하십시오:

```java
@Bean
AsyncModernMcpTransportContextProvider callerProvider() {
    // 도구가 조회될 때 이를 조회하는 스레드에서 호출됩니다.
    return connection -> McpTransportContext.create(Map.of("user", CurrentUser.name()));
}
```

이 빈은 연결의 도구가 조회될 때마다 호출되며, `ChatClient`는 각 요청마다 이를 한 번씩 수행합니다.
반환된 컨텍스트는 도구 목록과 함께 전달되고 해당 요청의 도구 콜백이 이를 유지하므로, 나중에 실행되거나 다른 스레드에서 실행되는 도구도 해당 호출자를 위해 호출됩니다.
`McpHttpRequestCustomizer` 빈은 동기 타입과 마찬가지로 컨텍스트를 HTTP 헤더로 변환합니다.

이 빈이 호출자의 유일한 소스이므로 목록 조회와 도구 호출은 항상 동일한 호출자를 대상으로 나갑니다.
빈이 없거나 `McpTransportContext.EMPTY`를 반환하면 둘 다 호출자 없이 전송됩니다.

::: info
채팅 호출의 Reactor 컨텍스트에 있는 `McpTransportContext`는 사용되지 않습니다.
해당 컨텍스트는 동일한 애플리케이션의 MCP 서버가 처리 중인 요청 등 다른 대상에 속할 수 있으므로 다른 서버로 전파되어서는 안 됩니다.
:::

::: warning
호출자마다 다르게 응답하는 서버에 대해 이 빈을 `client-scope=SHARED`와 조합하여 사용하지 마십시오.
공유 클라이언트는 호출자가 누구이든 모든 요청에 대해 `private` 도구 목록을 유지하므로, 이 조합에 대해 시작 시 경고가 기록됩니다.
`PER_REQUEST`를 사용하거나 각 호출자에 대한 클라이언트를 유지하는 `AsyncModernMcpClientScope`와 함께 `CUSTOM`을 사용하십시오.
:::

#### 리액티브 핸들러 {#_reactive_handlers}

[유도 및 진행률 핸들러](#_elicitation_and_progress_handlers)에서 설명한 대로 `@McpElicitation` 및 `@McpProgress` 메서드는 비동기 모던 연결도 지원합니다.
비동기 클라이언트 타입에서는 이들이 리액티브 메서드로 동작합니다: 유도 메서드는 결과의 `Mono`를 반환하고, 진행률 메서드는 `Mono<Void>`를 반환합니다.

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

이 예제는 `StructuredElicitResult`가 사용하는 레거시 스키마 타입(`io.modelcontextprotocol.spec.McpSchema`)을 받으므로 폼 요청에만 응답합니다.
메서드는 동기 메서드와 마찬가지로 두 프로토콜 중 하나의 스키마 타입을 받을 수 있으며, 선택적으로 처리 중인 도구 호출의 `ToolContext`를 받을 수 있습니다.
비동기 타입의 경우 연결당 하나의 유도 메서드를 가집니다. 모던 `ElicitRequest`를 받는 메서드는 폼 및 URL 요청 모두에 응답합니다.
동기 메서드처럼 비동기 모던 연결을 지정했지만 이를 지원할 수 없는 메서드는 시작 시 경고와 함께 보고됩니다.

#### 리액티브 변경 알림 {#_reactive_change_notifications}

[변경 알림](#_change_notifications)에서 설명한 대로 `listen=true`를 설정한 연결은 비동기 타입에서도 수신 스트림을 열어둡니다.
서버가 변경 사항을 보고하면 도구 콜백 프로바이더가 유지된 도구 목록을 폐기하고, 리액티브 `@McpToolListChanged`, `@McpPromptListChanged`, `@McpResourceListChanged` 메서드가 서버의 항목과 함께 호출됩니다:

```java
@McpToolListChanged(clients = "tickets")
public Mono<Void> toolsChanged(List<McpSchema.Tool> tools) {
    return Mono.fromRunnable(() -> logger.info("The tickets server now has {} tools", tools.size()));
}
```

목록 변경 메서드는 `Mono<Void>`를 반환하며 두 프로토콜 중 하나의 스키마 타입으로 목록을 받을 수 있습니다.

애플리케이션은 리스너가 완료될 때 완료되는 `Mono`를 반환하는 `AsyncModernMcpChangeListener` 빈을 사용하여 변경 사항을 직접 수신할 수 있습니다:

```java
@Bean
AsyncModernMcpChangeListener toolChangeLogger() {
    return (connection, event) -> Mono.fromRunnable(() -> logger.info("{} reported {}", connection.name(), event));
}
```

리스너와 메서드는 순차적으로 호출되며 특정 연결의 보고는 도착한 순서대로 전달됩니다. 즉, 이전 보고에 대해 모든 리스너가 완료되면 다음 보고가 전달됩니다.
리스너는 블로킹되어서는 안 됩니다.
완료되지 않는 `Mono`는 유지된 도구 목록의 폐기를 포함하여 해당 연결의 후속 보고를 지연시키므로, 멈출 가능성이 있는 호출에는 타임아웃을 지정하십시오.

여기서도 수신 스트림은 애플리케이션에 속합니다: `AsyncModernMcpTransportContextProvider` 빈에 질의하지 않으며, 목록 변경 메서드를 위한 항목은 호출자 없이 나열됩니다.
비동기 모던 연결을 지정한 동기 목록 변경 메서드는 호출되지 않으며 시작 시 경고가 기록됩니다.

### 블로킹 호출 {#_blocking_calls}

모던 연결의 도구를 조회하는 것은 서버로부터 도구 목록을 가져오는 작업이며, `ToolCallbackProvider` 규약상 두 클라이언트 타입 모두에서 블로킹 호출로 동작합니다.
따라서 블로킹이 허용되는 스레드에서 수행되어야 합니다.
WebFlux 애플리케이션의 이벤트 루프와 같이 넌블로킹 스레드에서 실행하면 연결과 스레드 이름을 명시한 `IllegalStateException`이 발생하며 실패합니다.

`ChatClient`는 호출이 시작될 때 도구를 조회하므로 블로킹이 허용되는 스레드에서 시작하십시오:

```java
Flux<String> answer = Flux.defer(() -> chatClient.prompt(question).stream().content())
    .subscribeOn(Schedulers.boundedElastic());
```

`cacheScope=PUBLIC`과 함께 `ttlMs` 동안 프로바이더가 유지하는 목록은 요청과 블로킹 호출이 필요하지 않습니다.
동기 클라이언트 타입의 경우, `client-scope=SHARED` 또는 클라이언트를 유지하는 `CUSTOM` 스코프를 통해 요청보다 오래 유지되는 클라이언트가 보관하는 목록에도 동일하게 적용됩니다.
도구 호출 자체는 Spring AI가 도구를 실행하는 스레드(블로킹 허용)에서 실행됩니다.

도구를 직접 실행하는 애플리케이션 역시 블로킹이 허용되는 스레드에서 실행해야 합니다.
비동기 클라이언트 타입의 경우, 넌블로킹 스레드에서의 도구 호출은 서버로 아무것도 전송되기 전에 `IllegalStateException`과 함께 실패합니다.
이 실패는 도구 오류가 아니므로 모델에 재시도를 요청하지 않습니다.

### 연결 타임아웃 {#_connect_timeout}

연결을 수립하는 시간은 `spring.ai.mcp.client.request-timeout`이 아니라 전송의 연결 타임아웃(connect timeout)에 의해 제한됩니다.
MCP Java SDK에서는 기본값이 10초입니다.
이에 대한 프로퍼티는 제공되지 않습니다.
연결 이름을 전달받는 `McpClientCustomizer<HttpClientMcpTransport.Builder>` 빈을 사용하여 설정하십시오:

```java
@Bean
McpClientCustomizer<HttpClientMcpTransport.Builder> connectTimeoutCustomizer() {
    return (name, builder) -> builder.connectTimeout(Duration.ofSeconds(2));
}
```

연결 타임아웃은 호스트가 응답하지 않는 서버에 대해 요청이 대기하는 시간을 결정합니다.
도구를 조회하는 첫 번째 요청은 연결 타임아웃 동안 대기하며, 이후 해당 서버는 `unreachable-cool-down` 시간 동안 대기 상태로 유지됩니다.
연결 타임아웃을 낮추면 이 첫 대기 시간이 단축됩니다.

::: info
전송 빌더에서 연결 타임아웃을 설정하십시오.
`customizeClient(&#8230;&#8203;)` 또는 `clientBuilder(&#8230;&#8203;)`를 통해 JDK `HttpClient` 빌더에 설정된 연결 타임아웃은 전송에 설정된 값으로 덮어써집니다.
:::

### STDIO 및 기타 전송 방식 {#_stdio_and_other_transports}

`spring.ai.mcp.client.stdio` 프로퍼티는 레거시 클라이언트만 생성합니다.
다른 전송을 통해 모던 서버에 연결하려면 `List<NamedModernClientMcpTransport>` 빈을 정의하십시오.
목록의 각 전송은 모던 연결이 되며, 동일한 `SyncMcpToolCallbackProvider` 빈(`type=ASYNC`인 경우 `AsyncMcpToolCallbackProvider`)이 도구를 반환합니다.
프로퍼티로 구성된 동일한 이름의 연결이 없는 한 해당 연결은 각 요청마다 클라이언트를 갖습니다. 동일한 이름의 연결이 있다면 전송은 해당 연결의 `client-scope`를 따릅니다.

다음 예제는 MCP Java SDK의 `StdioMcpClientTransport`를 사용하여 모던 서버를 프로세스로 실행합니다:

```java
@Bean
StdioMcpClientTransport filesTransport() {
    ServerParameters parameters = ServerParameters.builder("java")
        .args("-jar", "files-mcp-server.jar")
        .build();
    return StdioMcpClientTransport.builder(parameters).start();
}

@Bean
List<NamedModernClientMcpTransport> modernStdioTransports(StdioMcpClientTransport filesTransport) {
    return List.of(new NamedModernClientMcpTransport("files", filesTransport));
}
```

`start()`는 빈이 생성될 때 서버 프로세스를 시작합니다.
클라이언트가 전송을 소유하지 않으므로 전송은 독립된 빈으로 등록됩니다.
애플리케이션 컨텍스트가 닫힐 때 Spring이 이를 닫아 서버 프로세스를 종료합니다.

## MCP 클라이언트 애너테이션 {#_mcp_client_annotations}

MCP Client Boot Starter는 다양한 MCP 클라이언트 작업을 처리하기 위해 애너테이션이 지정된 메서드를 자동으로 감지하고 등록합니다:

- **@McpLogging** - MCP 서버로부터의 로깅 메시지 알림 처리
- **@McpSampling** - LLM 생성을 위한 MCP 서버로부터의 샘플링 요청 처리
- **@McpElicitation** - 사용자로부터 추가 정보를 수집하기 위한 유도 요청 처리
- **@McpProgress** - 오래 실행되는 작업에 대한 진행률 알림 처리
- **@McpToolListChanged** - 서버의 도구 목록이 변경되었을 때의 알림 처리
- **@McpResourceListChanged** - 서버의 리소스 목록이 변경되었을 때의 알림 처리
- **@McpPromptListChanged** - 서버의 프롬프트 목록이 변경되었을 때의 알림 처리

사용 예시:

```java
@Component
public class McpClientHandlers {

    @McpLogging(clients = "server1")
    public void handleLoggingMessage(LoggingMessageNotification notification) {
        System.out.println("Received log: " + notification.level() +
                          " - " + notification.data());
    }

    @McpSampling(clients = "server1")
    public CreateMessageResult handleSamplingRequest(CreateMessageRequest request) {
        // 요청을 처리하고 응답 생성
        String response = generateLLMResponse(request);

        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-4")
            .build();
    }

    @McpProgress(clients = "server1")
    public void handleProgressNotification(ProgressNotification notification) {
        double percentage = notification.progress() * 100;
        System.out.println(String.format("Progress: %.2f%% - %s",
            percentage, notification.message()));
    }

    @McpToolListChanged(clients = "server1")
    public void handleToolListChanged(List<McpSchema.Tool> updatedTools) {
        System.out.println("Tool list updated: " + updatedTools.size() + " tools available");
        // 로컬 도구 레지스트리 업데이트
        toolRegistry.updateTools(updatedTools);
    }
}
```

이 애너테이션들은 동기 및 비동기 구현을 모두 지원하며, `clients` 파라미터를 사용하여 특정 클라이언트에 맞게 구성할 수 있습니다:

```java
@McpLogging(clients = "server1")
public void handleServer1Logs(LoggingMessageNotification notification) {
    // 특정 서버의 로그 처리
    logToFile("server1.log", notification);
}

@McpSampling(clients = "server1")
public Mono<CreateMessageResult> handleAsyncSampling(CreateMessageRequest request) {
    return Mono.fromCallable(() -> {
        String response = generateLLMResponse(request);
        return CreateMessageResult.builder(Role.ASSISTANT, response, "gpt-4")
            .build();
    }).subscribeOn(Schedulers.boundedElastic());
}
```

사용 가능한 모든 애너테이션 및 사용 패턴에 대한 자세한 내용은 [MCP 클라이언트 애너테이션](./mcp-annotations-client.md) 문서를 참조하십시오.

## 사용 예시 {#_usage_example}

프로젝트에 적절한 스타터 의존성을 추가하고 `application.properties` 또는 `application.yml`에서 클라이언트를 구성하십시오:

```yaml
spring:
  ai:
    mcp:
      client:
        enabled: true
        name: my-mcp-client
        version: 1.0.0
        request-timeout: 30s
        type: SYNC  # 리액티브 애플리케이션의 경우 ASYNC
        sse:
          connections:
            server1:
              url: http://localhost:8080
            server2:
              url: http://otherserver:8081
        streamable-http:
          connections:
            server3:
              url: http://localhost:8083
              endpoint: /mcp
        stdio:
          root-change-notification: false
          connections:
            server1:
              command: /path/to/server
              args:
                - --port=8080
                - --mode=production
              env:
                API_KEY: your-api-key
                DEBUG: "true"
```

MCP 클라이언트 빈이 자동으로 구성되어 주입할 수 있게 됩니다:

```java
@Autowired
private List<McpSyncClient> mcpSyncClients;  // 동기 클라이언트의 경우

// 또는

@Autowired
private List<McpAsyncClient> mcpAsyncClients;  // 비동기 클라이언트의 경우
```

도구 콜백이 활성화되어 있으면(기본 동작), 모든 MCP 클라이언트에 등록된 MCP 도구가 `ToolCallbackProvider` 인스턴스로 제공됩니다:

```java
@Autowired
private SyncMcpToolCallbackProvider toolCallbackProvider;
ToolCallback[] toolCallbacks = toolCallbackProvider.getToolCallbacks();
```

## 예제 애플리케이션 {#_example_applications}

- [Brave Web Search Chatbot](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/web-search/brave-chatbot) - Model Context Protocol을 사용하여 웹 검색 서버와 상호작용하는 챗봇입니다.
- [Default MCP Client Starter](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-default-client) - 기본 `spring-ai-starter-mcp-client` MCP Client Boot Starter를 사용하는 간단한 예제입니다.
- [WebFlux MCP Client Starter](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-webflux-client) - `spring-ai-starter-mcp-client-webflux` MCP Client Boot Starter를 사용하는 간단한 예제입니다.
- [Modern MCP Client](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration/modern-client-from-legacy) - 모던 연결을 사용하는 동기 클라이언트 예제: 클라이언트 스코프, `ToolContext`를 받는 애너테이션 기반 유도 및 진행률 핸들러, 목록 변경 핸들러, 모던 연결과 함께 구성된 레거시 연결.
- [Asynchronous Modern MCP Client](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration/modern-client-async) - `spring.ai.mcp.client.type=ASYNC`가 적용된 동일한 클라이언트 예제: 리액티브 핸들러, 호출자 신원 및 리액티브 변경 알림.
- [Migrating to the Modern Protocol](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/modern-migration) - 레거시 및 모던 프로토콜 기반의 동일한 티켓 애플리케이션을 서버와 클라이언트로 구현하고 각 마이그레이션 단계별 변경 사항을 다룹니다.

## 추가 리소스 {#_additional_resources}

- [Spring AI 문서](https://docs.spring.io/spring-ai/reference/)
- [Model Context Protocol 사양](https://modelcontextprotocol.github.io/specification/)
- [Spring Boot 자동 구성(Auto-configuration)](https://docs.spring.io/spring-boot/docs/current/reference/html/features.html#features.developing-auto-configuration)