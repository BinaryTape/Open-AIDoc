# Oracle Coherence

本页介绍如何将 Oracle Coherence 24.09 或更高版本用作 `VectorStore`。

`CoherenceVectorStore` 支持：

- 未指定维度或固定维度的向量。
- 用于相似度搜索的可配置距离类型。
- 向量索引，支持 HNSW 或二进制量化（binary quantization）。
- 精确搜索和近似相似度搜索。
- [元数据筛选](../../rag/vector-store/filters.md)表达式。

## 依赖项 {#_dependency}

将 Coherence 向量存储模块添加到您的项目中：

::: code-group

```xml [Maven]
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-coherence-store</artifactId>
</dependency>
```

```groovy [Gradle]
dependencies {
    implementation 'org.springframework.ai:spring-ai-coherence-store'
}
```

:::

::: tip
请参阅[依赖管理](../../get-started/project-setup.md#dependency-management)，将 Spring AI BOM 添加到您的构建文件中。
:::

Spring AI 未为此存储提供 Spring Boot starter 或自动配置。
您需要自行创建 `CoherenceVectorStore` Bean。

## 手动配置 {#_manual_configuration}

该存储需要一个 Coherence `Session` 和一个 `EmbeddingModel`：

```java
@Bean
public VectorStore vectorStore(Session session, EmbeddingModel embeddingModel) {
    return CoherenceVectorStore.builder(session, embeddingModel)
        .mapName("spring-ai-documents")
        .distanceType(CoherenceVectorStore.DistanceType.COSINE)
        .indexType(CoherenceVectorStore.IndexType.HNSW)
        .build();
}
```

| Builder 方法 | 说明 | 默认值 |
| --- | --- | --- |
| `mapName` | 保存文档的 Coherence Map 的名称。 | `spring-ai-documents` |
| `distanceType` | 用于相似度搜索的距离类型：`COSINE`、`IP`（内积）或 `L2`（欧几里得距离平方）。 | `COSINE` |
| `indexType` | 向量索引：`NONE`（精确暴力搜索）、`BINARY`（二进制量化）或 `HNSW`。 | `NONE` |
| `forcedNormalization` | 摄入向量时是否进行归一化。仅当摄入的向量经过归一化后，相似度阈值才能与 `COSINE` 和 `IP` 距离类型配合使用。 | `false` |

## 访问原生客户端 {#_accessing_the_native_client}

Coherence 向量存储实现通过 `getNativeClient()` 方法提供了对底层原生 Coherence 客户端（`Session`）的访问：

```java
CoherenceVectorStore vectorStore = context.getBean(CoherenceVectorStore.class);
Optional<Session> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Session session = nativeClient.get();
    // 使用原生客户端执行 Coherence 特定操作
}
```

原生客户端允许您访问可能未通过 `VectorStore` 接口公开的 Coherence 特定功能与操作。