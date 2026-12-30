# MCP Client Transports

## 전송(Transport) 지원 {#_transport_support}

자동 구성(auto-configuration)은 다음과 같은 여러 전송 방식을 지원합니다.

- 표준 I/O(Stdio) (`spring-ai-starter-mcp-client` 및 `spring-ai-starter-mcp-client-webflux`에 의해 활성화)
- (HttpClient) Streamable-HTTP 및 SSE (`spring-ai-starter-mcp-client`에 의해 활성화)
- (WebFlux) Streamable-HTTP 및 SSE (`spring-ai-starter-mcp-client-webflux`에 의해 활성화)

STDIO 방식의 경우, 클라이언트가 서버를 자식 프로세스로 시작하고 표준 입력 및 출력을 통해 서버와 메시지를 교환합니다.
SSE 전송 방식은 지원 중단(deprecated)되었으므로 [SSE 전송 속성](#_sse_transport_properties)을 참고하세요.

## Stdio 전송 속성 {#_stdio_transport_properties}

표준 I/O(Stdio) 전송을 위한 속성은 `spring.ai.mcp.client.stdio`를 접두어로 사용합니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| `servers-configuration` | JSON 형식의 MCP 서버 구성이 포함된 리소스 | - |
| `connections` | 이름이 지정된 stdio 연결 구성의 Map | - |
| `connections.[name].command` | MCP 서버를 실행하기 위한 명령 | - |
| `connections.[name].args` | 명령 인자 목록 | - |
| `connections.[name].env` | 서버 프로세스의 환경 변수 Map | - |
| `connections.[name].protocol` | 연결에 사용되는 프로토콜: `LEGACY` 또는 `MODERN`. 현대적인 프로토콜 및 현대적인 연결의 `client-scope`와 `listen` 속성은 [STDIO 연결](./modern.md#mcp-modern-stdio-connections)을 참고하세요. | `LEGACY` |

구성 예시:

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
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

또는 [Claude Desktop 형식](https://modelcontextprotocol.io/quickstart/user)을 따르는 외부 JSON 파일을 사용하여 stdio 연결을 구성할 수도 있습니다.

```yaml
spring:
  ai:
    mcp:
      client:
        stdio:
          servers-configuration: classpath:mcp-servers.json
```

Claude Desktop 형식은 다음과 같습니다.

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

## Windows 환경의 STDIO 구성 {#_windows_stdio_configuration}

::: warning
Windows에서는 `npx`, `npm`, `node`와 같은 명령이 네이티브 실행 파일이 아닌 ***배치 파일***(`.cmd`)로 구현되어 있습니다.
Java의 `ProcessBuilder`는 배치 파일을 직접 실행할 수 없으므로 `cmd.exe /c` 래퍼가 필요합니다.
:::

### Windows에서 특수 처리가 필요한 이유 {#_why_windows_needs_special_handling}

Java의 `ProcessBuilder`(`StdioClientTransport` 내부에서 사용됨)가 Windows에서 프로세스를 생성하려고 할 때 다음 항목만 실행할 수 있습니다.

- 네이티브 실행 파일(`.exe` 파일)
- `cmd.exe`에서 사용 가능한 시스템 명령

`npx.cmd`, `npm.cmd`, 심지어 (Microsoft Store에서 설치한) `python.cmd`와 같은 Windows 배치 파일을 실행하려면 `cmd.exe` 셸이 필요합니다.

### 해결 방법: cmd.exe 래퍼 {#_solution_cmd_exe_wrapper}

배치 파일 명령을 `cmd.exe /c`로 감쌉니다.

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

### 크로스 플랫폼 프로그래밍 방식 구성 {#_cross_platform_programmatic_configuration}

별도의 구성 파일 없이 여러 플랫폼에서 작동해야 하는 애플리케이션의 경우 Spring Boot 애플리케이션에서 OS 감지 로직을 사용하세요.

```java
@Bean(destroyMethod = "close")
@ConditionalOnMissingBean(McpSyncClient.class)
public McpSyncClient mcpClient() {
    ServerParameters stdioParams;

    if (isWindows()) {
        // Windows: cmd.exe /c npx 방식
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

    McpSyncClient client = McpClient.sync(new StdioClientTransport(stdioParams, McpJsonDefaults.getMapper()))
            .requestTimeout(Duration.ofSeconds(10))
            .build();
    client.initialize();
    return client;
}

private static boolean isWindows() {
    return System.getProperty("os.name").toLowerCase().contains("win");
}
```

::: info
`@Bean`을 사용한 프로그래밍 방식 구성을 적용할 때는 JSON 파일의 자동 구성과 충돌하지 않도록 `@ConditionalOnMissingBean(McpSyncClient.class)`을 추가하세요.
:::

### 경로 고려 사항 {#_path_considerations}

***상대 경로*** (이식성을 위해 권장됨):

```json
{
  "command": "cmd.exe",
  "args": ["/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "target"]
}
```

MCP 서버는 애플리케이션의 작업 디렉터리를 기준으로 상대 경로를 해석합니다.

***절대 경로*** (Windows는 백슬래시 또는 이스케이프된 슬래시 필요):

```json
{
  "command": "cmd.exe",
  "args": ["/c", "npx", "-y", "@modelcontextprotocol/server-filesystem", "C:\\Users\\username\\project\\target"]
}
```

### cmd.exe가 필요한 일반적인 Windows 배치 파일 {#_common_windows_batch_files_requiring_cmd_exe}

- `npx.cmd`, `npm.cmd` - Node 패키지 관리자
- `python.cmd` - Python (Microsoft Store 설치본)
- `pip.cmd` - Python 패키지 관리자
- `mvn.cmd` - Maven 래퍼
- `gradle.cmd` - Gradle 래퍼
- 커스텀 `.cmd` 또는 `.bat` 스크립트

### 참조 구현체 {#_reference_implementation}

OS를 자동으로 감지하고 클라이언트를 적절하게 구성하는 완전한 크로스 플랫폼 MCP 클라이언트 구현체는 [Spring AI Examples - Filesystem](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/filesystem)을 참고하세요.

## Streamable-HTTP 전송 속성 {#_streamable_http_transport_properties}

Streamable-HTTP 및 상태 비저장(Stateless) Streamable-HTTP MCP 서버에 연결하는 데 사용됩니다.
연결 시 2026-07-28 프로토콜 리비전을 사용할 수도 있습니다. 자세한 내용은 [MCP 2026-07-28 ("Modern") 연결](./modern.md)을 참고하세요.

Streamable-HTTP 전송을 위한 속성은 `spring.ai.mcp.client.streamable-http`를 접두어로 사용합니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| `connections` | 이름이 지정된 Streamable-HTTP 연결 구성의 Map | - |
| `connections.[name].url` | MCP 서버와의 Streamable-Http 통신을 위한 기본 URL 엔드포인트 | - |
| `connections.[name].endpoint` | 연결에 사용할 streamable-http 엔드포인트(URL 접미사 형태) | `/mcp` |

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

## SSE 전송 속성 {#_sse_transport_properties}

::: warning
클라이언트 SSE 전송 및 `spring.ai.mcp.client.sse` 속성은 Spring AI 2.0.0부터 지원 중단(deprecated)되었으며 향후 제거될 예정입니다.
대신 [Streamable-HTTP](#_streamable_http_transport_properties) 연결을 사용하세요.
:::

Server-Sent Events(SSE) 전송을 위한 속성은 `spring.ai.mcp.client.sse`를 접두어로 사용합니다.

| 속성 | 설명 | 기본값 |
| --- | --- | --- |
| `connections` | 이름이 지정된 SSE 연결 구성의 Map | - |
| `connections.[name].url` | MCP 서버와의 SSE 통신을 위한 기본 URL 엔드포인트 | - |
| `connections.[name].sse-endpoint` | 연결에 사용할 sse 엔드포인트(URL 접미사 형태) | `/sse` |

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
            # 커스텀 SSE 엔드포인트
            server2:
              url: http://otherserver:8081
              sse-endpoint: /custom-sse
            # 경로 및 토큰이 포함된 복합 URL (예: MCP Hub)
            mcp-hub:
              url: http://localhost:3000
              sse-endpoint: /mcp-hub/sse/cf9ec4527e3c4a2cbb149a85ea45ab01
            # 쿼리 파라미터가 포함된 SSE 엔드포인트
            api-server:
              url: https://api.example.com
              sse-endpoint: /v1/mcp/events?token=abc123&format=json
```

### URL 분할 지침 {#_url_splitting_guidelines}

전체 SSE URL이 있는 경우 기본 URL과 엔드포인트 경로로 분할합니다.

| 전체 URL | 구성 |
| --- | --- |
| `\http://localhost:3000/mcp-hub/sse/token123` | `url: [localhost:3000`](http://localhost:3000`)<br> `sse-endpoint: /mcp-hub/sse/token123` |
| `\https://api.service.com/v2/events?key=secret` | `url: [api.service.com`](https://api.service.com`)<br> `sse-endpoint: /v2/events?key=secret` |
| `\http://localhost:8080/sse` | `url: [localhost:8080`](http://localhost:8080`)<br> `sse-endpoint: /sse` (기본값인 경우 생략 가능) |

### SSE 연결 문제 해결 {#_troubleshooting_sse_connections}

**404 Not Found 오류:**

- URL 분할 확인: 기본 `url`에 스킴, 호스트, 포트만 포함되어 있는지 확인합니다.
- `sse-endpoint`가 `/`로 시작하고 전체 경로 및 쿼리 파라미터를 포함하는지 확인합니다.
- 브라우저나 curl에서 전체 URL을 직접 테스트하여 접근 가능한지 확인합니다.