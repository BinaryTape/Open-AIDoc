# Spring AI 2.0 中的 MCP 變更

從 ***Spring AI 2.0*** 開始，Spring 專屬的 MCP 傳輸實作（`mcp-spring-webflux` 與 `mcp-spring-webmvc`）不再由 MCP Java SDK 提供。
它們已移至 Spring AI 專案本身。
這是一項重大變更（breaking change），若應用程式直接參照了這些傳輸構件或類別，則需要更新相依性與匯入（import）。

## Maven 相依性 Group ID 變更 {#_maven_dependency_group_id_change}

`mcp-spring-webflux` 與 `mcp-spring-webmvc` 構件已從 `io.modelcontextprotocol.sdk` 群組移至 `org.springframework.ai`。

**變更前 (MCP Java SDK &lt; 1.0.x 與 Spring AI &lt; 2.0.x)**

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

**變更後 (MCP Java SDK &gt;= 1.0.x 與 Spring AI &gt;= 2.0.x)**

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
使用 `spring-ai-bom` 或 Spring AI starter 相依性（`spring-ai-starter-mcp-server-webflux`、`spring-ai-starter-mcp-server-webmvc`、`spring-ai-starter-mcp-client-webflux`）時，***無需指定明確版本*** — BOM 會自動進行管理。
:::

## Java 套件重定位 {#_java_package_relocation}

所有傳輸類別均已重新定位至 `org.springframework.ai` 套件中。

**伺服器端傳輸類別**

| 類別 | 舊套件 (MCP SDK) | 新套件 (Spring AI) |
| --- | --- | --- |
| `WebFluxSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebMvcSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |

**用戶端傳輸類別**

| 類別 | 舊套件 (MCP SDK) | 新套件 (Spring AI) |
| --- | --- | --- |
| `WebFluxSseClientTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |
| `WebClientStreamableHttpTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |

**匯入更新範例**

```java
// 變更前
import io.modelcontextprotocol.server.transport.WebFluxSseServerTransportProvider;
import io.modelcontextprotocol.server.transport.WebMvcSseServerTransportProvider;
import io.modelcontextprotocol.client.transport.WebFluxSseClientTransport;
import io.modelcontextprotocol.client.transport.WebClientStreamableHttpTransport;

// 變更後
import org.springframework.ai.mcp.server.webflux.transport.WebFluxSseServerTransportProvider;
import org.springframework.ai.mcp.server.webmvc.transport.WebMvcSseServerTransportProvider;
import org.springframework.ai.mcp.client.webflux.transport.WebFluxSseClientTransport;
import org.springframework.ai.mcp.client.webflux.transport.WebClientStreamableHttpTransport;
```

## MCP SDK 版本需求 {#_mcp_sdk_version_requirement}

Spring AI 2.0 需要 ***MCP Java SDK 1.0.0***（RC1 或更高版本）。
SDK 版本已從 `0.18.x` 升級至 `1.0.x` 發佈版本分支。
請相應更新您的 BOM 或明確指定的版本。

## Spring Boot 自動設定使用者 {#_spring_boot_auto_configuration_users}

如果您透過 Spring AI starters ***完全依賴 Spring Boot 自動設定***，則***無需***修改任何 Java 程式碼。
自動設定在內部已完成更新，以參照新的套件。
只需如上所述更新 `pom.xml`/`build.gradle` 中的相依性座標即可。