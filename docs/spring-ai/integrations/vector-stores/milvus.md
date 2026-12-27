# Milvus

[Milvus](https://milvus.io/) 是一款开源向量数据库，在数据科学和机器学习领域受到了广泛关注。
其突出特性之一在于对向量索引和查询的强大支持。
Milvus 采用最先进的前沿算法来加速搜索过程，即使在处理大规模数据集时，也能以极高的效率检索相似向量。

## 先决条件 {#_prerequisites}

- 正在运行的 Milvus 实例。
  可用的选项如下：

  - [Milvus 单机版 (Milvus Standalone)](https://milvus.io/docs/install_standalone-docker.md)：Docker、Operator、Helm、DEB/RPM、Docker Compose。
  - [Milvus 集群 (Milvus Cluster)](https://milvus.io/docs/install_cluster-milvusoperator.md)：Operator、Helm。

- 如有需要，获取用于 [EmbeddingModel](../../models/embeddings.md#available-implementations) 的 API 密钥，以生成由 `MilvusVectorStore` 存储的嵌入。

## 依赖项 {#_dependencies}

然后将 Milvus VectorStore boot starter 依赖项添加到你的项目中：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-starter-vector-store-milvus</artifactId>
</dependency>
```

或者添加到你的 Gradle `build.gradle` 构建文件中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-vector-store-milvus'
}
```

::: tip
请参阅[依赖项管理](../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
请参阅[构件仓库](../../get-started/project-setup.md#artifact-repositories)部分，将 Maven Central 和/或 Snapshot 仓库添加到你的构建文件中。
:::

向量存储实现可以为你初始化所需的架构，但你必须通过在相应的构造函数中指定 `initializeSchema` 布尔值，或者在 `application.properties` 文件中设置 `…initialize-schema=true` 来选择启用。

::: info
架构初始化是选择性启用的。
`initialize-schema` 属性与 `initializeSchema` 构建器选项均默认为 `false`。
:::

向量存储还需要一个 `EmbeddingModel` 实例来计算文档的嵌入。
你可以选择可用的 [EmbeddingModel 实现](../../models/embeddings.md#available-implementations)之一。

若要连接并配置 `MilvusVectorStore`，你需要提供实例的访问详细信息。
可以通过 Spring Boot 的 `application.yml` 提供简单的配置：

```text
spring:
	ai:
		vectorstore:
			milvus:
				client:
					host: "localhost"
					port: 19530
					username: "root"
					password: "milvus"
				databaseName: "default"
				collectionName: "vector_store"
				embeddingDimension: 1536
				indexType: IVF_FLAT
				metricType: COSINE
```

::: tip
查看[配置参数](#milvus-properties)列表以了解默认值和配置选项。
:::

现在你可以在应用程序中自动装配 (Auto-wire) Milvus 向量存储并使用它：

```java
@Autowired VectorStore vectorStore;

// ...

List <Document> documents = List.of(
    new Document("Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!! Spring AI rocks!!", Map.of("meta1", "meta1")),
    new Document("The World is Big and Salvation Lurks Around the Corner"),
    new Document("You walk forward facing the past and you turn back toward the future.", Map.of("meta2", "meta2")));

// Add the documents to Milvus Vector Store
vectorStore.add(documents);

// Retrieve documents similar to a query
List<Document> results = this.vectorStore.similaritySearch(SearchRequest.builder().query("Spring").topK(5).build());
```

### 手动配置 {#_manual_configuration}

除了使用 Spring Boot 自动配置，你还可以手动配置 `MilvusVectorStore`。
将以下依赖项添加到你的项目中：

```xml
<dependency>
	<groupId>org.springframework.ai</groupId>
	<artifactId>spring-ai-milvus-store</artifactId>
</dependency>
```

::: tip
请参阅[依赖项管理](../../get-started/project-setup.md#dependency-management)部分，将 Spring AI BOM 添加到你的构建文件中。
:::

要在应用程序中配置 MilvusVectorStore，可以使用以下设置：

```java
	@Bean
	public VectorStore vectorStore(MilvusServiceClient milvusClient, EmbeddingModel embeddingModel) {
		return MilvusVectorStore.builder(milvusClient, embeddingModel)
				.collectionName("test_vector_store")
				.databaseName("default")
				.indexType(IndexType.IVF_FLAT)
				.metricType(MetricType.COSINE)
				.batchingStrategy(new TokenCountBatchingStrategy())
				.initializeSchema(true)
				.build();
	}

	@Bean
	public MilvusServiceClient milvusClient() {
		return new MilvusServiceClient(ConnectParam.newBuilder()
			.withAuthorization("minioadmin", "minioadmin")
			.withUri(milvusContainer.getEndpoint())
			.build());
	}
```

## 元数据筛选 {#_metadata_filtering}

你可以在 Milvus 存储中使用通用且可移植的[元数据筛选器](../../rag/vector-store/filters.md)。

例如，你可以使用文本表达式语言：

```java
vectorStore.similaritySearch(
    SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression("author in ['john', 'jill'] && article_type == 'blog'").build());
```

或者以编程方式使用 `Filter.Expression` DSL：

```java
FilterExpressionBuilder b = new FilterExpressionBuilder();

vectorStore.similaritySearch(SearchRequest.builder()
    .query("The World")
    .topK(TOP_K)
    .similarityThreshold(SIMILARITY_THRESHOLD)
    .filterExpression(b.and(
        b.in("author","john", "jill"),
        b.eq("article_type", "blog")).build()).build());
```

::: info
这些筛选表达式会被转换为等效的 Milvus 筛选器。
:::

::: info
从搜索结果中重新读取元数据时，数值类型会使用 Gson 进行反序列化。
整数值作为 `Long` 返回，小数值作为 `Double` 返回。
直接将整数元数据字段转换为 `Double` 的代码应更新为改用 `Long` 或 `Number` 超类型。
:::

## 使用 MilvusSearchRequest {#_using_milvussearchrequest}

MilvusSearchRequest 继承了 SearchRequest，允许你使用特定于 Milvus 的搜索参数，例如原生表达式和搜索参数 JSON。

```java
MilvusSearchRequest request = MilvusSearchRequest.milvusBuilder()
    .query("sample query")
    .topK(5)
    .similarityThreshold(0.7)
    .nativeExpression("metadata[\"age\"] > 30") // Overrides filterExpression if both are set
    .filterExpression("age <= 30") // Ignored if nativeExpression is set
    .searchParamsJson("{\"nprobe\":128}")
    .build();
List results = vectorStore.similaritySearch(request);
```

这在使用特定于 Milvus 的搜索功能时提供了更大的灵活性。

## `nativeExpression` 和 `searchParamsJson` 在 `MilvusSearchRequest` 中的重要性 {#_importance_of_nativeexpression_and_searchparamsjson_in_milvussearchrequest}

这两个参数增强了 Milvus 的搜索精度，并确保获得最佳的查询性能：

**nativeExpression**：使用 Milvus 的原生筛选表达式启用额外的筛选功能。
[Milvus 筛选 (Milvus Filtering)](https://milvus.io/docs/boolean.md)

示例：

```java
MilvusSearchRequest request = MilvusSearchRequest.milvusBuilder()
    .query("sample query")
    .topK(5)
    .nativeExpression("metadata['category'] == 'science'")
    .build();
```

**searchParamsJson**：在使用 IVF_FLAT（Milvus 的默认索引）时，对于调优搜索行为至关重要。
[Milvus 向量索引 (Milvus Vector Index)](https://milvus.io/docs/index.md?tab=floating)

默认情况下，`IVF_FLAT` 需要设置 `nprobe` 才能获得准确的结果。
如果未指定，`nprobe` 默认为 `1`，这可能导致召回率低甚至搜索结果为零。

示例：

```java
MilvusSearchRequest request = MilvusSearchRequest.milvusBuilder()
    .query("sample query")
    .topK(5)
    .searchParamsJson("{\"nprobe\":128}")
    .build();
```

使用 `nativeExpression` 可确保高级筛选能力，而 `searchParamsJson` 可避免因默认 `nprobe` 值过低而导致的无效搜索。

## Milvus VectorStore 属性 {#milvus-properties}

你可以在 Spring Boot 配置中使用以下属性来自定义 Milvus 向量存储。

| 属性 | 描述 | 默认值 |
| --- | --- | --- |
| spring.ai.vectorstore.milvus.database-name | 要使用的 Milvus 数据库名称。 | default |
| spring.ai.vectorstore.milvus.collection-name | 用于存储向量的 Milvus 集合名称 | vector_store |
| spring.ai.vectorstore.milvus.partition-name | 现有的 Milvus 分区名称，用于界定插入、删除和搜索操作的范围。当未设置或留空时，将使用 Milvus 的默认行为。 | - |
| spring.ai.vectorstore.milvus.initialize-schema | 是否初始化 Milvus 后端架构 | false |
| spring.ai.vectorstore.milvus.embedding-dimension | 要存储在 Milvus 集合中的向量维度。 | 1536 |
| spring.ai.vectorstore.milvus.index-type | 要为 Milvus 集合创建的索引类型。 | IVF_FLAT |
| spring.ai.vectorstore.milvus.metric-type | 用于 Milvus 集合的度量类型。 | COSINE |
| spring.ai.vectorstore.milvus.index-parameters | 用于 Milvus 集合的索引参数。 | {"nlist":1024} |
| spring.ai.vectorstore.milvus.id-field-name | 集合的 ID 字段名称 | doc_id |
| spring.ai.vectorstore.milvus.auto-id | 指示是否对 ID 字段使用 auto-id 的布尔标志 | false |
| spring.ai.vectorstore.milvus.content-field-name | 集合的内容字段名称 | content |
| spring.ai.vectorstore.milvus.metadata-field-name | 集合的元数据字段名称 | metadata |
| spring.ai.vectorstore.milvus.embedding-field-name | 集合的嵌入字段名称 | embedding |
| spring.ai.vectorstore.milvus.client.host | 主机的名称或地址。 | localhost |
| spring.ai.vectorstore.milvus.client.port | 连接端口。 | 19530 |
| spring.ai.vectorstore.milvus.client.uri | Milvus 实例的 URI | - |
| spring.ai.vectorstore.milvus.client.token | 用作身份识别和身份验证凭据的令牌。 | - |
| spring.ai.vectorstore.milvus.client.connect-timeout-ms | 客户端通道的连接超时时间。超时时间必须大于零。 | 10000 |
| spring.ai.vectorstore.milvus.client.keep-alive-time-ms | 客户端通道的保活时间。保活时间必须大于零。 | 55000 |
| spring.ai.vectorstore.milvus.client.keep-alive-timeout-ms | 客户端通道的保活超时时间。超时时间必须大于零。 | 20000 |
| spring.ai.vectorstore.milvus.client.rpc-deadline-ms | 愿意等待服务器回复的截止期限。通过设置截止期限，客户端在遇到因网络波动引起的快速 RPC 失败时会进行等待。截止期限必须大于或等于零。 | 0 |
| spring.ai.vectorstore.milvus.client.client-key-path | TLS 双向身份验证的 client.key 路径，仅在 "secure" 为 true 时生效 | - |
| spring.ai.vectorstore.milvus.client.client-pem-path | TLS 双向身份验证的 client.pem 路径，仅在 "secure" 为 true 时生效 | - |
| spring.ai.vectorstore.milvus.client.ca-pem-path | TLS 双向身份验证的 ca.pem 路径，仅在 "secure" 为 true 时生效 | - |
| spring.ai.vectorstore.milvus.client.server-pem-path | TLS 单向身份验证的 server.pem 路径，仅在 "secure" 为 true 时生效。 | - |
| spring.ai.vectorstore.milvus.client.server-name | 设置用于 SSL 主机名检查的目标名称覆盖，仅在 "secure" 为 True 时生效。注意：该值将传递给 grpc.ssl_target_name_override | - |
| spring.ai.vectorstore.milvus.client.secure | 保护此连接的授权，设置为 True 以启用 TLS。 | false |
| spring.ai.vectorstore.milvus.client.idle-timeout-ms | 客户端通道的空闲超时时间。超时时间必须大于零。 | 24h |
| spring.ai.vectorstore.milvus.client.username | 此连接的用户名。 | root |
| spring.ai.vectorstore.milvus.client.password | 此连接的密码。 | milvus |

## 启动 Milvus 存储 {#_starting_milvus_store}

要在本地运行 Milvus，请遵循 Milvus 文档中的[使用 Docker Compose 运行 Milvus](https://milvus.io/docs/install_standalone-docker-compose.md)指南。
随后 Milvus 会侦听端口 `19530`，这也是 `spring.ai.vectorstore.milvus.client.port` 的默认端口。

## 故障排除 {#_troubleshooting}

如果 Docker 出现资源不足的提示，请执行：

```bash
docker system prune --all --force --volumes
```

## 访问原生客户端 {#_accessing_the_native_client}

Milvus 向量存储实现通过 `getNativeClient()` 方法提供了对底层原生 Milvus 客户端 (`MilvusServiceClient`) 的访问：

```java
MilvusVectorStore vectorStore = context.getBean(MilvusVectorStore.class);
Optional<MilvusServiceClient> nativeClient = vectorStore.getNativeClient();

if (nativeClient.isPresent()) {
    MilvusServiceClient client = nativeClient.get();
    // Use the native client for Milvus-specific operations
}
```

原生客户端允许你访问可能未通过 `VectorStore` 接口公开的特定于 Milvus 的功能和操作。