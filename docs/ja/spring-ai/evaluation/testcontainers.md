---
title: "Testcontainers"
---

# Testcontainers {#_title}

Spring AI は、Testcontainers を介して実行されているモデルサービスやベクトルストアへの接続を確立するための Spring Boot 自動設定（auto-configuration）を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-spring-boot-testcontainers</artifactId>
   <scope>test</scope>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    testImplementation 'org.springframework.ai:spring-ai-spring-boot-testcontainers'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係管理](../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

## サービス接続 {#_service_connections}

`spring-ai-spring-boot-testcontainers` モジュールでは、以下のサービス接続ファクトリが提供されています。

| 接続の詳細 (Connection Details) | 一致条件 (Matched on) |
| --- | --- |
| `AwsOpenSearchConnectionDetails` | `LocalStackContainer` タイプのコンテナ |
| `ChromaConnectionDetails` | `ChromaDBContainer` タイプのコンテナ |
| `McpSseClientConnectionDetails` | `DockerMcpGatewayContainer` タイプのコンテナ |
| `MilvusServiceClientConnectionDetails` | `MilvusContainer` タイプのコンテナ |
| `OllamaConnectionDetails` | `OllamaContainer` タイプのコンテナ |
| `OpenSearchConnectionDetails` | `OpenSearchContainer` タイプのコンテナ |
| `QdrantConnectionDetails` | `QdrantContainer` タイプのコンテナ |
| `TypesenseConnectionDetails` | `TypesenseContainer` タイプのコンテナ |
| `WeaviateConnectionDetails` | `WeaviateContainer` タイプのコンテナ |

その他のサービス接続は、Spring Boot の `spring-boot-testcontainers` モジュールから提供されています。
完全なリストについては、[Testcontainers サービス接続](https://docs.spring.io/spring-boot/reference/testing/testcontainers.html#testing.testcontainers.service-connections)のドキュメントページを参照してください。