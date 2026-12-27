---
title: "Docker Compose"
---

# Docker Compose {#_title}

Spring AI は、Docker Compose 経由で実行されているモデルサービスやベクターストアへの接続を確立するための Spring Boot 自動設定（auto-configuration）を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-spring-boot-docker-compose</artifactId>
   <scope>runtime</scope>
   <optional>true</optional>
</dependency>
```

または Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    developmentOnly 'org.springframework.ai:spring-ai-spring-boot-docker-compose'
}
```

::: tip
ビルドファイルへの Spring AI BOM の追加については、[依存関係管理](../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

## サービス接続 {#_service_connections}

`spring-ai-spring-boot-docker-compose` モジュールでは、以下のサービス接続ファクトリ（service connection factories）が提供されています。

<table>
<tbody>
<tr>
<td>

接続の詳細（Connection Details）

</td>
<td>

一致条件（Matched on）

</td>
</tr>
<tr>
<td>

`AwsOpenSearchConnectionDetails`

</td>
<td>

イメージ名が `localstack/localstack` のコンテナ

</td>
</tr>
<tr>
<td>

`ChromaConnectionDetails`

</td>
<td>

イメージ名が `chromadb/chroma`、`ghcr.io/chroma-core/chroma` のコンテナ

</td>
</tr>
<tr>
<td>

`MilvusServiceClientConnectionDetails`

</td>
<td>

イメージ名が `milvusdb/milvus` のコンテナ

</td>
</tr>
<tr>
<td>

`OllamaConnectionDetails`

</td>
<td>

イメージ名が `ollama/ollama` のコンテナ

</td>
</tr>
<tr>
<td>

`OpenSearchConnectionDetails`

</td>
<td>

イメージ名が `opensearchproject/opensearch` のコンテナ

</td>
</tr>
<tr>
<td>

`QdrantConnectionDetails`

</td>
<td>

イメージ名が `qdrant/qdrant` のコンテナ

</td>
</tr>
<tr>
<td>

`TypesenseConnectionDetails`

</td>
<td>

イメージ名が `typesense/typesense` のコンテナ

</td>
</tr>
<tr>
<td>

`WeaviateConnectionDetails`

</td>
<td>

イメージ名が `semitechnologies/weaviate`、`cr.weaviate.io/semitechnologies/weaviate` のコンテナ

</td>
</tr>
<tr>
<td>

`McpSseClientConnectionDetails`

</td>
<td>

イメージ名が `docker/mcp-gateway` のコンテナ

</td>
</tr>
</tbody>
</table>

その他のサービス接続は、Spring Boot の `spring-boot-docker-compose` モジュールによって提供されます。
完全なリストについては、[Docker Compose のサポート](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.docker-compose)のドキュメントページを参照してください。