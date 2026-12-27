# 批处理与架构初始化

## 批处理策略 {#_batching_strategy}

在使用向量存储时，通常需要对大量文档进行嵌入。
虽然一次调用嵌入所有文档看起来很简单直接，但这种方法可能会引发问题。
嵌入模型将文本作为 Token 进行处理，并且具有最大 Token 限制，这通常被称为上下文窗口大小。
该限制制约了单次嵌入请求中能够处理的文本量。
尝试在一次调用中嵌入过多 Token 可能会导致错误或嵌入被截断。

为了解决这个 Token 限制问题，Spring AI 实现了批处理策略。
该方法将大量文档集拆分为较小的批次，使其适配嵌入模型的最大上下文窗口。
批处理不仅解决了 Token 限制问题，还能提升性能并更高效地利用 API 速率限制。

Spring AI 通过 `BatchingStrategy` 接口提供此功能，该接口允许根据文档的 Token 数量将其划分为子批次进行处理。

核心 `BatchingStrategy` 接口定义如下：

```java
public interface BatchingStrategy {
    List<List<Document>> batch(List<Document> documents);
}
```

该接口定义了一个方法 `batch`，它接收文档列表并返回文档批次列表。

### 默认实现 {#_default_implementation}

Spring AI 提供了一个名为 `TokenCountBatchingStrategy` 的默认实现。
该策略根据文档的 Token 数量对文档进行批处理，确保每个批次不会超过计算得出的最大输入 Token 数量。

`TokenCountBatchingStrategy` 的主要特性：

1. 使用 [OpenAI 的最大输入 Token 数量](https://developers.openai.com/api/docs/guides/embeddings#embedding-models)（8191）作为默认上限。
2. 包含一个预留百分比（默认 10%），为潜在开销提供缓冲。
3. 实际最大输入 Token 数量的计算方式为：`actualMaxInputTokenCount = originalMaxInputTokenCount * (1 - RESERVE_PERCENTAGE)`

该策略会估算每个文档的 Token 数量，在不超过最大输入 Token 数量的前提下将它们分组为各个批次，如果单个文档超过此限制，则会抛出异常。

您还可以自定义 `TokenCountBatchingStrategy` 以更好地满足特定需求。
这可以通过在 Spring Boot 的 `@Configuration` 类中使用自定义参数创建新实例来实现。

以下是创建自定义 `TokenCountBatchingStrategy` Bean 的示例：

```java
@Configuration
public class EmbeddingConfig {
    @Bean
    public BatchingStrategy customTokenCountBatchingStrategy() {
        return new TokenCountBatchingStrategy(
            EncodingType.CL100K_BASE,  // 指定编码类型
            8000,                      // 设置最大输入 Token 数量
            0.1                        // 设置预留百分比
        );
    }
}
```

在此配置中：

1. `EncodingType.CL100K_BASE`：指定用于分词（Tokenization）的编码类型。
   `JTokkitTokenCountEstimator` 使用此编码类型来准确估算 Token 数量。
2. `8000`：设置最大输入 Token 数量。
   该值应小于或等于嵌入模型的最大上下文窗口大小。
3. `0.1`：设置预留百分比。
   从最大输入 Token 数量中预留的 Token 百分比。
   这为处理过程中潜在的 Token 数量增加创建了缓冲区。

默认情况下，此构造函数使用 `Document.DEFAULT_CONTENT_FORMATTER` 进行内容格式化，并使用 `MetadataMode.NONE` 进行元数据处理。
如果需要自定义这些参数，可以使用带有额外参数的完整构造函数。

一旦定义，向量存储的自动配置将使用此 Bean 替代默认策略。
向量存储在嵌入所添加的文档时，会将其 `BatchingStrategy` 传递给 `EmbeddingModel`。

`TokenCountBatchingStrategy` 内部使用 `TokenCountEstimator`（具体为 `JTokkitTokenCountEstimator`）来计算 Token 数量以实现高效的批处理。
这确保了基于指定编码类型进行准确的 Token 估算。

此外，`TokenCountBatchingStrategy` 允许传入您自己实现的 `TokenCountEstimator` 接口，从而提供了灵活性。
该特性使您能够根据特定需求使用自定义的 Token 计数策略。
例如：

```java
TokenCountEstimator customEstimator = new YourCustomTokenCountEstimator();
TokenCountBatchingStrategy strategy = new TokenCountBatchingStrategy(
		this.customEstimator,
    8000,  // maxInputTokenCount
    0.1,   // reservePercentage
    Document.DEFAULT_CONTENT_FORMATTER,
    MetadataMode.NONE
);
```

### 配合自动截断使用 {#_working_with_auto_truncation}

某些嵌入模型（如 Google Vertex AI 文本嵌入）支持 `auto_truncate` 功能。
启用后，模型会静默截断超过最大大小的文本输入并继续处理；禁用时，对于过大的输入会显式抛出错误。

当结合自动截断与批处理策略一起使用时，必须将批处理策略配置为远高于模型实际最大值的输入 Token 数量。
这样可以防止批处理策略对大型文档抛出异常，从而允许嵌入模型在内部处理截断。

#### 自动截断配置 {#_configuration_for_auto_truncation}

启用自动截断时，将批处理策略的最大输入 Token 数量设置为远高于模型实际限制的值。
这样可以防止批处理策略对大型文档引发异常，从而允许嵌入模型在内部处理截断。

以下是结合自动截断和自定义 `BatchingStrategy` 使用 Vertex AI 并将其应用在 PgVectorStore 中的配置示例：

```java
@Configuration
public class AutoTruncationEmbeddingConfig {

    @Bean
    public VertexAiTextEmbeddingModel vertexAiEmbeddingModel(
            VertexAiEmbeddingConnectionDetails connectionDetails) {

        VertexAiTextEmbeddingOptions options = VertexAiTextEmbeddingOptions.builder()
                .model(VertexAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
                .autoTruncate(true)  // 启用自动截断
                .build();

        return new VertexAiTextEmbeddingModel(connectionDetails, options);
    }

    @Bean
    public BatchingStrategy batchingStrategy() {
        // 仅在嵌入模型启用了自动截断时使用较高的 Token 限制。
        // 设置远高于模型实际支持的 Token 数量
        //（例如，Vertex AI 仅支持最多 20,000，此处设置为 132,900）
        return new TokenCountBatchingStrategy(
                EncodingType.CL100K_BASE,
                132900,  // 人为设置的高上限
                0.1      // 10% 预留
        );
    }

    @Bean
    public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel, BatchingStrategy batchingStrategy) {
        return PgVectorStore.builder(jdbcTemplate, embeddingModel)
            .batchingStrategy(batchingStrategy)  // 使用自定义策略
            // 此处省略其他属性
            .build();
    }
}
```

在此配置中：

1. 嵌入模型启用了自动截断，使其能够平滑地处理超大输入。
2. 批处理策略使用了人为设置的高 Token 上限（132,900），远大于模型的实际限制（20,000）。
3. 向量存储使用已配置的嵌入模型和自定义的 `BatchingStrategy` Bean。

#### 运作原理 {#_why_this_works}

这种方法之所以奏效，是因为：

1. `TokenCountBatchingStrategy` 会检查是否有单个文档超过配置的最大值，如果超过则抛出 `IllegalArgumentException`。
2. 通过在批处理策略中设置非常高的上限，我们确保该检查永远不会失败。
3. 超过模型限制的文档或批次将通过嵌入模型的自动截断功能被静默截断并处理。

#### 最佳实践 {#_best_practices}

使用自动截断时：

- 将批处理策略的最大输入 Token 数量设置为至少比模型实际限制高 5-10 倍，以避免批处理策略过早抛出异常。
- 监控日志中来自嵌入模型的截断警告（注意：并非所有模型都会记录截断事件）。
- 考虑静默截断对嵌入质量的影响。
- 使用样本文档进行测试，确保截断后的嵌入仍满足您的需求。
- 为后续维护人员记录此配置文档，因为该配置是非标准的。

::: danger
虽然自动截断可以避免错误，但可能导致嵌入不完整。
长文档末尾的重要信息可能会丢失。
如果您的应用程序要求嵌入所有内容，请在嵌入前将文档拆分为较小的块。
:::

#### Spring Boot 自动配置 {#_spring_boot_auto_configuration}

如果您正在使用 Spring Boot 自动配置，必须提供一个自定义的 `BatchingStrategy` Bean 来替代 Spring AI 自带的默认策略：

```java
@Bean
public BatchingStrategy customBatchingStrategy() {
    // 该 Bean 将重写默认的 BatchingStrategy
    return new TokenCountBatchingStrategy(
            EncodingType.CL100K_BASE,
            132900,  // 远高于模型的实际限制
            0.1
    );
}
```

应用程序上下文中存在该 Bean 时，将替换自动配置的向量存储的默认批处理策略。

### 自定义实现 {#_custom_implementation}

虽然 `TokenCountBatchingStrategy` 提供了健壮的默认实现，但您也可以自定义批处理策略以满足特定需求。
这可以通过 Spring Boot 的自动配置来完成。

要自定义批处理策略，请在 Spring Boot 应用程序中定义一个 `BatchingStrategy` Bean：

```java
@Configuration
public class EmbeddingConfig {
    @Bean
    public BatchingStrategy customBatchingStrategy() {
        return new CustomBatchingStrategy();
    }
}
```

随后，自动配置的向量存储将使用此自定义 `BatchingStrategy`。
如果您自行构建向量存储，请使用其构建器的 `batchingStrategy(…)` 方法传递该策略。

::: info
Spring AI 支持的向量存储默认配置为使用 `TokenCountBatchingStrategy`。
:::

## 架构初始化 {#_schema_initialization}

某些向量存储在使用前需要初始化其后端架构。
默认情况下不会自动为您初始化。
您必须主动选择启用，方法是为相应的构造函数实参传递一个 `boolean` 值，或者在使用 Spring Boot 时，在 `application.properties` 或 `application.yml` 中将相应的 `initialize-schema` 属性设置为 `true`。
具体属性名称请查阅您所使用的向量存储的文档。