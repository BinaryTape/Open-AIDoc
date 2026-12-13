# Model Context Protocol (MCP) の利用開始

Model Context Protocol (MCP) は、AI アプリケーションが外部のツールやリソースと相互作用する方法を標準化します。

Spring は主要なコントリビューターとして初期から MCP エコシステムに参加し、Java ベースの MCP 実装の基盤となる[公式 MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk) の開発と保守を支援してきました。
この貢献を足がかりとして、Spring AI は Boot Starter とアノテーションを通じて MCP サポートを提供し、MCP サーバーとクライアントの両方を容易に構築できるようにしています。

## 紹介動画 {#_introduction_video}

***[Introduction to Model Context Protocol (MCP) - YouTube](https://www.youtube.com/watch?v=FLpS7OfD5-s)***

コアコンセプトやアーキテクチャを解説する Model Context Protocol の概要については、まずこちらをご覧ください。

## 完全なチュートリアルとソースコード {#_complete_tutorial_and_source_code}

***📖 ブログチュートリアル:*** [Connect Your AI to Everything](https://spring.io/blog/2025/09/16/spring-ai-mcp-intro-blog)

***💻 完全なソースコード:*** [MCP Weather Example Repository](https://github.com/tzolov/spring-ai-mcp-blogpost)

このチュートリアルでは、高度な機能やデプロイパターンを含む、Spring AI を使用した MCP 開発の要点を網羅しています。
以下のコード例はすべて、このチュートリアルからの抜粋です。

## クイックスタート {#_quick_start}

最も迅速に始める方法は、Spring AI のアノテーションベースのアプローチを使用することです。以下の例はブログチュートリアルからのものです。

### シンプルな MCP サーバー {#_simple_mcp_server}

```java
@Service
public class WeatherService {

    @McpTool(description = "Get current temperature for a location")
    public String getTemperature(
            @McpToolParam(description = "City name", required = true) String city) {
        return String.format("Current temperature in %s: 22°C", city);
    }
}
```

依存関係を追加して設定します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-mcp-server-webmvc</artifactId>
</dependency>
```

```properties
spring.ai.mcp.server.protocol=STREAMABLE
```

### シンプルな MCP クライアント {#_simple_mcp_client}

```java
@Bean
public CommandLineRunner demo(ChatClient chatClient, ToolCallbackProvider mcpTools) {
    return args -> {
        String response = chatClient
            .prompt("What's the weather like in Paris?")
            .tools(mcpTools)
            .call()
            .content();
        System.out.println(response);
    };
}
```

依存関係を追加して設定します。

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-starter-mcp-client</artifactId>
</dependency>
```

```yaml
spring:
  ai:
    mcp:
      client:
        streamable-http:
          connections:
            weather-server:
              url: http://localhost:8080
```

## 学習リソース {#_learning_resources}

### 実装動画 {#_implementation_video}

***[Spring AI Model Context Protocol (MCP) Integration - YouTube](https://www.youtube.com/watch?v=hmEVUtulHTI)***

サーバーとクライアント両方の実装を解説した、Spring AI の MCP 統合に関する動画ウォークスルーです。

## 追加のサンプルリポジトリ {#_additional_examples_repository}

チュートリアルのサンプル以外にも、[Spring AI Examples](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol) リポジトリには多数の MCP 実装が含まれています。

### おすすめの開始ポイント {#_recommended_starting_points}

**アノテーションベースのサンプル**

- [Complete Annotations Example](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/mcp-annotations/) - すべてのアノテーション機能（クライアント &amp; サーバー）
- [Sampling with Annotations](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/sampling/annotations/) - 高度な双方向 AI（クライアント &amp; サーバー）
- [MCP Weather Tutorial](https://github.com/tzolov/spring-ai-mcp-blogpost) - チュートリアルの完全なソースコード（クライアント &amp; サーバー）

### ユースケース別 {#_by_use_case}

***天気情報サービス:***

- [WebFlux Weather Server](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server)
- [OAuth2 Secured Weather Server](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webmvc-oauth2-server)

***データ連携:***

- [SQLite AI Chatbot](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/sqlite/chatbot)
- [Filesystem Access Server](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/filesystem)

***Web 連携:***

- [Brave Search Chatbot](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/web-search/brave-chatbot)

***クライアントの例:***

- [Basic MCP Client](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-default-client)
- [Annotations Client](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/mcp-annotations/mcp-annotations-client)

## コミュニティリソース {#_community_resources}

- [Awesome Spring AI](https://github.com/spring-ai-community/awesome-spring-ai) - コミュニティのサンプルとリソース
- [Official MCP Specification](https://modelcontextprotocol.org/) - 公式 MCP 仕様
- [Official MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk) - Spring チームが開発した Java SDK
- [MCP Java SDK Documentation](https://modelcontextprotocol.io/sdk/java/mcp-overview) - MCP Java SDK ドキュメント

## リファレンスドキュメント {#_reference_documentation}

- [MCP Overview and Architecture](../api/mcp/mcp-overview.md) - MCP の概要とアーキテクチャ
- [MCP Annotations Guide](../api/mcp/mcp-annotations-overview.md) - MCP アノテーションガイド
- [Server Boot Starters](../api/mcp/mcp-server-boot-starter-docs.md) - サーバー Boot Starter
- [Client Boot Starters](../api/mcp/mcp-client-boot-starter-docs.md) - クライアント Boot Starter