---
title: "Docker Compose"
---

# Docker Compose {#_title}

Spring AI 提供了 Spring Boot 自动配置，用于与通过 Docker Compose 运行的模型服务或向量存储建立连接。
要启用该功能，请将以下依赖项添加到项目的 Maven `pom.xml` 文件中：

```xml
<dependency>
   <groupId>org.springframework.ai</groupId>
   <artifactId>spring-ai-spring-boot-docker-compose</artifactId>
   <scope>runtime</scope>
   <optional>true</optional>
</dependency>
```

或添加到 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    developmentOnly 'org.springframework.ai:spring-ai-spring-boot-docker-compose'
}
```

::: tip
请参阅[依赖管理](../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到构建文件中。
:::

## 服务连接 {#_service_connections}

`spring-ai-spring-boot-docker-compose` 模块提供了以下服务连接工厂：

<table>
<tbody>
<tr>
<td>

连接详情

</td>
<td>

匹配条件

</td>
</tr>
<tr>
<td>

`AwsOpenSearchConnectionDetails`

</td>
<td>

名为 `localstack/localstack` 的容器

</td>
</tr>
<tr>
<td>

`ChromaConnectionDetails`

</td>
<td>

名为 `chromadb/chroma`、`ghcr.io/chroma-core/chroma` 的容器

</td>
</tr>
<tr>
<td>

`MilvusServiceClientConnectionDetails`

</td>
<td>

名为 `milvusdb/milvus` 的容器

</td>
</tr>
<tr>
<td>

`OllamaConnectionDetails`

</td>
<td>

名为 `ollama/ollama` 的容器

</td>
</tr>
<tr>
<td>

`OpenSearchConnectionDetails`

</td>
<td>

名为 `opensearchproject/opensearch` 的容器

</td>
</tr>
<tr>
<td>

`QdrantConnectionDetails`

</td>
<td>

名为 `qdrant/qdrant` 的容器

</td>
</tr>
<tr>
<td>

`TypesenseConnectionDetails`

</td>
<td>

名为 `typesense/typesense` 的容器

</td>
</tr>
<tr>
<td>

`WeaviateConnectionDetails`

</td>
<td>

名为 `semitechnologies/weaviate`、`cr.weaviate.io/semitechnologies/weaviate` 的容器

</td>
</tr>
<tr>
<td>

`McpSseClientConnectionDetails`

</td>
<td>

名为 `docker/mcp-gateway` 的容器

</td>
</tr>
</tbody>
</table>

更多服务连接由 Spring Boot 模块 `spring-boot-docker-compose` 提供。有关完整列表，请参阅 [Docker Compose 支持](https://docs.spring.io/spring-boot/reference/features/dev-services.html#features.dev-services.docker-compose)文档页面。