# MCP サーバーの構築と利用

Model Context Protocol（MCP）は、AI アプリケーションが外部のツールやリソースとやり取りする方法を標準化するプロトコルです。

Spring は主要なコントリビューターとして初期から MCP エコシステムに参加しており、Java ベースの MCP 実装の基盤となる[公式 MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk) の開発および保守を支援してきました。
この貢献をもとに、Spring AI は Boot Starter とアノテーションによる MCP サポートを提供しており、MCP サーバーとクライアントの両方を簡単に構築できます。

## 紹介動画 {#_introduction_video}

***[Introduction to Model Context Protocol (MCP) - YouTube](https://www.youtube.com/watch?v=FLpS7OfD5-s)***

Model Context Protocol の概要、コアコンセプト、およびアーキテクチャを理解するには、まずこちらをご覧ください。

## 完全なチュートリアルとソースコード {#_complete_tutorial_and_source_code}

***📖 ブログチュートリアル:*** [Connect Your AI to Everything](https://spring.io/blog/2025/09/16/spring-ai-mcp-intro-blog)

***💻 完全なソースコード:*** [MCP Weather Example Repository](https://github.com/tzolov/spring-ai-mcp-blogpost)

このチュートリアルでは、高度な機能やデプロイパターンを含む、Spring AI による MCP 開発の要点を解説しています。
以下のコード例はすべて、このチュートリアルから抜粋したものです。

## クイックスタート {#_quick_start}

最も迅速に使い始める方法は、Spring AI のアノテーションベースのアプローチを利用することです。
以下の例は、ブログのチュートリアルからの抜粋です。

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

依存関係を追加し、設定を行います:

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
public CommandLineRunner demo(ChatClient.Builder chatClientBuilder, ToolCallbackProvider mcpTools) {
    return args -> {
        String response = chatClientBuilder.build()
            .prompt("What's the weather like in Paris?")
            .tools(mcpTools)
            .call()
            .content();
        System.out.println(response);
    };
}
```

依存関係を追加し、設定を行います:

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

クライアントはポート 8080 でサーバーに接続します。
クライアントアプリケーションでも Web サーバーを実行する場合は、`server.port=8081` などのように別のポートを割り当ててください。

## 学習リソース {#_learning_resources}

### 実装解説動画 {#_implementation_video}

***[Spring AI Model Context Protocol (MCP) Integration - YouTube](https://www.youtube.com/watch?v=hmEVUtulHTI)***

Spring AI の MCP 統合に関する動画ウォークスルーで、サーバーとクライアントの両方の実装を取り上げています。

## 追加のサンプルリポジトリ {#_additional_examples_repository}

チュートリアルの例以外にも、[Spring AI Examples](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol) リポジトリには多数の MCP 実装が含まれています。

### おすすめのスタート地点 {#_recommended_starting_points}

**アノテーションベースのサンプル**

- [Complete Annotations Example](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/mcp-annotations/) - すべてのアノテーション機能（クライアント &amp; サーバー）
- [Sampling with Annotations](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/sampling-annotations) - 高度な双方向 AI（クライアント &amp; サーバー）
- [MCP Weather Tutorial](https://github.com/tzolov/spring-ai-mcp-blogpost) - チュートリアルの完全なソースコード（クライアント &amp; サーバー）

### ユースケース別 {#_by_use_case}

***天気情報サービス:***

- [WebFlux Weather Server](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webflux-server)
- [WebMVC Weather Server](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/weather/starter-webmvc-server)

***データ統合:***

- [Filesystem Access Server](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/filesystem)

***Web 統合:***

- [Brave Search Chatbot](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/web-search/brave-chatbot)

***クライアントのサンプル:***

- [Basic MCP Client](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/client-starter/starter-default-client)
- [Annotations Client](https://github.com/spring-projects/spring-ai-examples/tree/main/model-context-protocol/mcp-annotations/mcp-annotations-client)

## コミュニティリソース {#_community_resources}

- [Awesome Spring AI](https://github.com/spring-ai-community/awesome-spring-ai) - コミュニティによるサンプルとリソース
- [Official MCP Specification](https://modelcontextprotocol.org/)
- [Official MCP Java SDK](https://github.com/modelcontextprotocol/java-sdk) - Spring チームが開発した Java SDK
- [MCP Java SDK Documentation](https://java.sdk.modelcontextprotocol.io/latest/overview/)

## リファレンスドキュメント {#_reference_documentation}

- [MCP の概要とアーキテクチャ](../mcp/index.md)
- [MCP アノテーションガイド](../mcp/annotations/index.md)
- [サーバー Boot Starter](../mcp/server/index.md)
- [クライアント Boot Starter](../mcp/client/index.md)