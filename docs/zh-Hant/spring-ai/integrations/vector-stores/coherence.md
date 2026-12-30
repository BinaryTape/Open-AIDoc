# Oracle Coherence

本頁說明如何將 Oracle Coherence 24.09 或更新版本用作 `VectorStore`。

`CoherenceVectorStore` 支援：

- 具有未指定或固定維度的向量。
- 用於相似度搜尋的可設定距離類型。
- 向量索引，包含 HNSW 或二進制量化（binary quantization）。
- 精確與近似相似度搜尋。
- [元資料篩選器](../../rag/vector-store/filters.md)運算式。

## 相依性 {#_dependency}

將 Coherence 向量存放庫模組新增至您的專案中：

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
請參閱[相依性管理](../../get-started/project-setup.md#dependency-management)，將 Spring AI BOM 新增至您的組建檔案中。
:::

Spring AI 未為此存放庫提供 Spring Boot starter 或自動設定。
您需要自行建立 `CoherenceVectorStore` bean。

## 手動設定 {#_manual_configuration}

此存放庫需要 Coherence `Session` 以及 `EmbeddingModel`：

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

| Builder 方法 | 說明 | 預設值 |
| --- | --- | --- |
| `mapName` | 保存文件的 Coherence map 名稱。 | `spring-ai-documents` |
| `distanceType` | 用於相似度搜尋的距離：`COSINE`、`IP`（內積）或 `L2`（平方歐氏距離）。 | `COSINE` |
| `indexType` | 向量索引：`NONE`（精確暴力搜尋）、`BINARY`（二進制量化）或 `HNSW`。 | `NONE` |
| `forcedNormalization` | 向量在寫入時是否進行正規化。只有在寫入的向量經過正規化時，相似度閾值才能與 `COSINE` 和 `IP` 距離類型搭配使用。 | `false` |

## 存取原生用戶端 {#_accessing_the_native_client}

Coherence Vector Store 實作透過 `getNativeClient()` 方法提供對底層原生 Coherence 用戶端（`Session`）的存取：

```java
CoherenceVectorStore vectorStore = context.getBean(CoherenceVectorStore.class);
Optional<Session> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Session session = nativeClient.get();
    // 使用原生用戶端執行 Coherence 特定操作
}
```

原生用戶端可讓您存取可能未透過 `VectorStore` 介面公開的 Coherence 特定功能與操作。