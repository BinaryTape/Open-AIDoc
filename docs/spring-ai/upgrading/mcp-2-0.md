# Spring AI 2.0 中的 MCP 变更

从 ***Spring AI 2.0*** 开始，特定于 Spring 的 MCP 传输层实现（`mcp-spring-webflux` 和 `mcp-spring-webmvc`）不再由 MCP Java SDK 提供。
它们已移至 Spring AI 项目本身。
这是一项破坏性变更，直接引用了这些传输构件或类的应用程序需要更新其依赖项和导入。

## Maven 依赖项 Group ID 变更 {#_maven_dependency_group_id_change}

`mcp-spring-webflux` 和 `mcp-spring-webmvc` 构件已从 `io.modelcontextprotocol.sdk` 组迁移至 `org.springframework.ai`。

**变更前 (MCP Java SDK &lt; 1.0.x 以及 Spring AI &lt; 2.0.x)**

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

**变更后 (MCP Java SDK &gt;= 1.0.x 以及 Spring AI &gt;= 2.0.x)**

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
当使用 `spring-ai-bom` 或 Spring AI starter 依赖项（`spring-ai-starter-mcp-server-webflux`、`spring-ai-starter-mcp-server-webmvc`、`spring-ai-starter-mcp-client-webflux`）时，***无需指定显式版本*** —— BOM 会自动对其进行管理。
:::

## Java 包重定位 {#_java_package_relocation}

所有传输类均已重定位至 `org.springframework.ai` 包下。

**服务端传输类**

| 类 | 旧包 (MCP SDK) | 新包 (Spring AI) |
| --- | --- | --- |
| `WebFluxSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebMvcSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |

**客户端传输类**

| 类 | 旧包 (MCP SDK) | 新包 (Spring AI) |
| --- | --- | --- |
| `WebFluxSseClientTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |
| `WebClientStreamableHttpTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |

**导入更新示例**

```java
// 变更前
import io.modelcontextprotocol.server.transport.WebFluxSseServerTransportProvider;
import io.modelcontextprotocol.server.transport.WebMvcSseServerTransportProvider;
import io.modelcontextprotocol.client.transport.WebFluxSseClientTransport;
import io.modelcontextprotocol.client.transport.WebClientStreamableHttpTransport;

// 变更后
import org.springframework.ai.mcp.server.webflux.transport.WebFluxSseServerTransportProvider;
import org.springframework.ai.mcp.server.webmvc.transport.WebMvcSseServerTransportProvider;
import org.springframework.ai.mcp.client.webflux.transport.WebFluxSseClientTransport;
import org.springframework.ai.mcp.client.webflux.transport.WebClientStreamableHttpTransport;
```

## MCP SDK 版本要求 {#_mcp_sdk_version_requirement}

Spring AI 2.0 需要 ***MCP Java SDK 1.0.0***（RC1 或更高版本）。
SDK 版本已从 `0.18.x` 升级到 `1.0.x` 发布版本线。
请相应地更新您的 BOM 或显式版本。

## Spring Boot 自动配置用户 {#_spring_boot_auto_configuration_users}

如果您***完全依赖通过 Spring AI starter 提供的 Spring Boot 自动配置***，则***无需***修改任何 Java 代码。
自动配置内部已更新为引用新包。
只需按照上文所述更新 `pom.xml`/`build.gradle` 中的依赖项坐标即可。