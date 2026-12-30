---
title: "Docker Compose"
---

# Docker Compose {#_title}

Spring AI 提供 Spring Boot 自動配置，用於與透過 Docker Compose 執行的模型服務或向量存放庫建立連線。
若要啟用此功能，請將以下相依性新增至專案的 Maven `pom.xml` 檔案：

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-spring-boot-docker-compose</artifactId>
   <scope>runtime</scope>
   <optional>true</optional>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔案中：

```groovy
dependencies {
    developmentOnly 'org.springframework.ai:spring-ai-spring-boot-docker-compose'
}
```

::: tip
若要將 Spring AI BOM 新增至你的建置檔案中，請參閱[相依性管理](../get-started/project-setup.md#dependency-management)章節。
:::

## 服務連線 {#_service_connections}

`spring-ai-spring-boot-docker-compose` 模組中提供了以下服務連線工廠：

<table>
<tbody>
<tr>
<td>

連線詳細資訊

</td>
<td>

匹配條件

</td>
</tr>
<tr>
<td>

`AwsOpenSearchConnectionDetails`

</td>
<td>

名為 `localstack/localstack` 的容器

</td>
</tr>
<tr>
<td>

`ChromaConnectionDetails`

</td>
<td>

名為 `chromadb/chroma`、`ghcr.io/chroma-core/chroma` 的容器

</td>
</tr>
<tr>
<td>

`MilvusServiceClientConnectionDetails`

</td>
<td>

名為 `milvusdb/milvus` 的容器

</td>
</tr>
<tr>
<td>

`OllamaConnectionDetails`

</td>
<td>

名為 `ollama/ollama` 的容器

</td>
</tr>
<tr>
<td>

`OpenSearchConnectionDetails`

</td>
<td>

名為 `opensearchproject/opensearch` 的容器

</td>
</tr>
<tr>
<td>

`QdrantConnectionDetails`

</td>
<td>

名為 `qdrant/qdrant` 的容器

</td>
</tr>
<tr>
<td>

`TypesenseConnectionDetails`

</td>
<td>

名為 `typesense/typesense` 的容器

</td>
</tr>
<tr>
<td>

`WeaviateConnectionDetails`

</td>
<td>

名為 `semitechnologies/weaviate`、`cr.weaviate.io/semitechnologies/weaviate` 的容器

</td>
</tr>
<tr>
<td>

`McpSseClientConnectionDetails`

</td>
<td>

名為 `docker/mcp-gateway` 的容器

</td>
</tr>
</tbody>
</table>

Spring Boot 模組 `spring-boot-docker-compose` 提供了更多服務連線。
完整清單請參閱 [Docker Compose 支援](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.docker-compose)文件頁面。