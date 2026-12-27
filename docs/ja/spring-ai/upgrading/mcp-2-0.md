# Spring AI 2.0 における MCP の変更点

***Spring AI 2.0*** 以降、Spring 固有の MCP トランスポート実装（`mcp-spring-webflux` および `mcp-spring-webmvc`）は MCP Java SDK から提供されなくなりました。
これらは Spring AI プロジェクト自体へと移動されました。
これは破壊的変更（breaking change）であり、これらのトランスポートアーティファクトやクラスを直接参照しているアプリケーションでは、依存関係と import 文の更新が必要になります。

## Maven 依存関係のグループ ID の変更 {#_maven_dependency_group_id_change}

`mcp-spring-webflux` および `mcp-spring-webmvc` アーティファクトは、`io.modelcontextprotocol.sdk` グループから `org.springframework.ai` に移動しました。

**変更前 (MCP Java SDK &lt; 1.0.x および Spring AI &lt; 2.0.x)**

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

**変更後 (MCP Java SDK &gt;= 1.0.x および Spring AI &gt;= 2.0.x)**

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
`spring-ai-bom` または Spring AI スターターの依存関係（`spring-ai-starter-mcp-server-webflux`、`spring-ai-starter-mcp-server-webmvc`、`spring-ai-starter-mcp-client-webflux`）を使用する場合、***明示的なバージョン指定は不要です*** — BOM が自動的にバージョンを管理します。
:::

## Java パッケージの再配置 {#_java_package_relocation}

すべてのトランスポートクラスが `org.springframework.ai` パッケージに再配置されました。

**サーバートランスポートクラス**

| クラス | 旧パッケージ (MCP SDK) | 新パッケージ (Spring AI) |
| --- | --- | --- |
| `WebFluxSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebFluxStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webflux.transport` |
| `WebMvcSseServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStreamableServerTransportProvider` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |
| `WebMvcStatelessServerTransport` | `io.modelcontextprotocol.server.transport` | `org.springframework.ai.mcp.server.webmvc.transport` |

**クライアントトランスポートクラス**

| クラス | 旧パッケージ (MCP SDK) | 新パッケージ (Spring AI) |
| --- | --- | --- |
| `WebFluxSseClientTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |
| `WebClientStreamableHttpTransport` | `io.modelcontextprotocol.client.transport` | `org.springframework.ai.mcp.client.webflux.transport` |

**import 文の更新例**

```java
// 変更前
import io.modelcontextprotocol.server.transport.WebFluxSseServerTransportProvider;
import io.modelcontextprotocol.server.transport.WebMvcSseServerTransportProvider;
import io.modelcontextprotocol.client.transport.WebFluxSseClientTransport;
import io.modelcontextprotocol.client.transport.WebClientStreamableHttpTransport;

// 変更後
import org.springframework.ai.mcp.server.webflux.transport.WebFluxSseServerTransportProvider;
import org.springframework.ai.mcp.server.webmvc.transport.WebMvcSseServerTransportProvider;
import org.springframework.ai.mcp.client.webflux.transport.WebFluxSseClientTransport;
import org.springframework.ai.mcp.client.webflux.transport.WebClientStreamableHttpTransport;
```

## MCP SDK のバージョン要件 {#_mcp_sdk_version_requirement}

Spring AI 2.0 には ***MCP Java SDK 1.0.0***（RC1 以降）が必要です。
SDK のバージョンは `0.18.x` から `1.0.x` リリースラインに引き上げられました。
これに応じて BOM または明示的なバージョンを更新してください。

## Spring Boot 自動設定（Auto-configuration）を利用している場合 {#_spring_boot_auto_configuration_users}

Spring AI スターター経由の ***Spring Boot 自動設定のみに依存している***場合、Java コードを変更する必要は***ありません***。
自動設定は内部的に新しいパッケージを参照するようにすでに更新されています。
前述のとおり、`pom.xml` または `build.gradle` の依存関係の指定のみを更新してください。