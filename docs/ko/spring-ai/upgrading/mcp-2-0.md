# Spring AI 2.0의 MCP 변경 사항

***Spring AI 2.0***부터 Spring 전용 MCP 트랜스포트(transport) 구현체(`mcp-spring-webflux` 및 `mcp-spring-webmvc`)는 더 이상 MCP Java SDK에서 제공되지 않습니다.
해당 구현체들은 Spring AI 프로젝트 자체로 이전되었습니다.
이는 이러한 트랜스포트 아티팩트나 클래스를 직접 참조하는 애플리케이션의 의존성 및 import 업데이트가 필요한 브레이킹 체인지(하위 호환성을 깨뜨리는 변경 사항)입니다.

## Maven 의존성 그룹 ID 변경 {#_maven_dependency_group_id_change}

`mcp-spring-webflux` 및 `mcp-spring-webmvc` 아티팩트가 `io.modelcontextprotocol.sdk` 그룹에서 `org.springframework.ai`로 이동했습니다.

**변경 전 (MCP Java SDK &lt; 1.0.x 및 Spring AI &lt; 2.0.x)**

```xml
<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>io.modelcontextprotocol.sdk</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

**변경 후 (MCP Java SDK &gt;= 1.0.x 및 Spring AI &gt;= 2.0.x)**

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webflux</artifactId>
</dependency>

<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>mcp-spring-webmvc</artifactId>
</dependency>
```

::: info
`spring-ai-bom` 또는 Spring AI 스타터 의존성(`spring-ai-starter-mcp-server-webflux`, `spring-ai-starter-mcp-server-webmvc`, `spring-ai-starter-mcp-client-webflux`)을 사용할 때는 BOM이 이를 자동으로 관리하므로 ***명시적인 버전을 지정할 필요가 없습니다***.
:::

## Java 패키지 재배치 {#_java_package_relocation}

모든 트랜스포트 클래스가 `org.springframework.ai` 패키지로 재배치되었습니다.

**서버 트랜스포트 클래스**

| 클래스 | 이전 패키지 (MCP SDK) | 새 패키지 (Spring AI) |
| --- | --- | --- |
| `WebFluxSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebMvcSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |

**클라이언트 트랜스포트 클래스**

| 클래스 | 이전 패키지 (MCP SDK) | 새 패키지 (Spring AI) |
| --- | --- | --- |
| `WebFluxSseClientTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |
| `WebClientStreamableHttpTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |

**import 업데이트 예시**

```java
// 변경 전
import io.modelcontextprotocol.server.transport.WebFluxSseServerTransportProvider;
import io.modelcontextprotocol.server.transport.WebMvcSseServerTransportProvider;
import io.modelcontextprotocol.client.transport.WebFluxSseClientTransport;
import io.modelcontextprotocol.client.transport.WebClientStreamableHttpTransport;

// 변경 후
import org.springframework.ai.mcp.server.webflux.transport.WebFluxSseServerTransportProvider;
import org.springframework.ai.mcp.server.webmvc.transport.WebMvcSseServerTransportProvider;
import org.springframework.ai.mcp.client.webflux.transport.WebFluxSseClientTransport;
import org.springframework.ai.mcp.client.webflux.transport.WebClientStreamableHttpTransport;
```

## MCP SDK 버전 요구사항 {#_mcp_sdk_version_requirement}

Spring AI 2.0은 ***MCP Java SDK 1.0.0***(RC1 이상)을 필요로 합니다.
SDK 버전이 `0.18.x`에서 `1.0.x` 릴리스 라인으로 상향되었습니다.
이에 맞춰 BOM 또는 명시적 버전을 업데이트하세요.

## Spring Boot 자동 구성(Auto-configuration) 사용자 {#_spring_boot_auto_configuration_users}

Spring AI 스타터를 통한 ***Spring Boot 자동 구성에만 전적으로 의존***하는 경우, Java 코드를 전혀 변경할 필요가 ***없습니다***.
자동 구성은 새 패키지를 참조하도록 내부적으로 이미 업데이트되었습니다.
위에서 설명한 대로 `pom.xml`/`build.gradle`의 의존성 좌표만 업데이트하면 됩니다.