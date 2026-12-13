---
title: "Docker Compose"
---

# Docker Compose {#_title}

Spring AI は、Docker Compose 経由で実行されているモデルサービスやベクトルストアへの接続を確立するための Spring Boot 自動構成（auto-configuration）を提供します。これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-spring-boot-docker-compose</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-spring-boot-docker-compose'
}
```

::: tip
ビルドファイルへの Spring AI BOM の追加については、[依存関係の管理](../getting-started.md#dependency-management)セクションを参照してください。
:::

## サービス接続 {#_service_connections}

`spring-ai-spring-boot-docker-compose` モジュールでは、以下のサービス接続ファクトリが提供されています。

<table>
<tbody>
<tr>
<td>

接続の詳細（Connection Details）

</td>
<td>

一致条件

</td>
</tr>
<tr>
<td>

`AwsOpenSearchConnectionDetails`

</td>
<td>

`localstack/localstack` という名前のコンテナ

</td>
</tr>
<tr>
<td>

`ChromaConnectionDetails`

</td>
<td>

`chromadb/chroma`、`ghcr.io/chroma-core/chroma` という名前のコンテナ

</td>
</tr>
<tr>
<td>

`MilvusServiceClientConnectionDetails`

</td>
<td>

`milvusdb/milvus` という名前のコンテナ

</td>
</tr>
<tr>
<td>

`OllamaConnectionDetails`

</td>
<td>

`ollama/ollama` という名前のコンテナ

</td>
</tr>
<tr>
<td>

`OpenSearchConnectionDetails`

</td>
<td>

`opensearchproject/opensearch` という名前のコンテナ

</td>
</tr>
<tr>
<td>

`QdrantConnectionDetails`

</td>
<td>

`qdrant/qdrant` という名前のコンテナ

</td>
</tr>
<tr>
<td>

`TypesenseConnectionDetails`

</td>
<td>

`typesense/typesense` という名前のコンテナ

</td>
</tr>
<tr>
<td>

`WeaviateConnectionDetails`

</td>
<td>

`semitechnologies/weaviate`、`cr.weaviate.io/semitechnologies/weaviate` という名前のコンテナ

</td>
</tr>
<tr>
<td>

`McpSseClientConnectionDetails`

</td>
<td>

`docker/mcp-gateway` という名前のコンテナ

</td>
</tr>
</tbody>
</table>

さらに多くのサービス接続が Spring Boot モジュールの `spring-boot-docker-compose` によって提供されています。完全なリストについては、[Docker Compose Support](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.docker-compose) のドキュメントページを参照してください。