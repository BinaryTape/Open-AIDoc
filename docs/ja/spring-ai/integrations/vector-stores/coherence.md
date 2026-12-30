# Oracle Coherence

このページでは、Oracle Coherence 24.09 以降を `VectorStore` として使用する方法について説明します。

`CoherenceVectorStore` は以下をサポートしています:

- 未指定または固定の次元を持つベクトル。
- 類似度検索向けの設定可能な距離タイプ。
- HNSW またはバイナリ量子化（binary quantization）のベクトルインデックス。
- 完全（Exact）および近似（Approximate）類似度検索。
- [メタデータフィルター](../../rag/vector-store/filters.md)式。

## 依存関係 {#_dependency}

Coherence ベクターストアモジュールをプロジェクトに追加します:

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
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理](../../get-started/project-setup.md#dependency-management)を参照してください。
:::

Spring AI は、このストア向けの Spring Boot スターターや自動構成（auto-configuration）を提供していません。
`CoherenceVectorStore` Bean は自身で作成します。

## 手動構成 {#_manual_configuration}

このストアには Coherence の `Session` と `EmbeddingModel` が必要です:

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

| ビルダーメソッド | 説明 | デフォルト値 |
| --- | --- | --- |
| `mapName` | ドキュメントを保持する Coherence マップの名前。 | `spring-ai-documents` |
| `distanceType` | 類似度検索に使用される距離: `COSINE`、`IP`（内積）、または `L2`（ユークリッド距離の二乗）。 | `COSINE` |
| `indexType` | ベクトルインデックス: `NONE`（完全・ブルートフォース検索）、`BINARY`（バイナリ量子化）、または `HNSW`。 | `NONE` |
| `forcedNormalization` | 取り込み（インジェスト）時にベクトルを正規化するかどうか。取り込まれたベクトルが正規化されている場合のみ、`COSINE` および `IP` の距離タイプで類似度のしきい値を使用できます。 | `false` |

## ネイティブクライアントへのアクセス {#_accessing_the_native_client}

Coherence Vector Store の実装では、`getNativeClient()` メソッドを通じて基礎となるネイティブの Coherence クライアント（`Session`）へのアクセスが提供されます:

```java
CoherenceVectorStore vectorStore = context.getBean(CoherenceVectorStore.class);
Optional<Session> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    Session session = nativeClient.get();
    // Coherence 固有の操作にネイティブクライアントを使用
}
```

ネイティブクライアントを使用することで、`VectorStore` インターフェース経由では公開されていない Coherence 固有の機能や操作にアクセスできます。