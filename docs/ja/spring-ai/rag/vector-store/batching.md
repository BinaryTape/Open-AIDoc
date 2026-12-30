# バッチ処理とスキーマの初期化

## バッチ処理戦略 {#_batching_strategy}

ベクトルストアを扱う際、大量のドキュメントをエンベディング（埋め込み）する必要があることがよくあります。
すべてのドキュメントを一度の呼び出しでまとめてエンベディングするのはシンプルに思えるかもしれませんが、このアプローチは問題を引き起こす可能性があります。
エンベディングモデルはテキストをトークンとして処理し、コンテキストウィンドウサイズ（context window size）とも呼ばれる最大トークン制限が存在します。
この制限によって、1回のエンベディングリクエストで処理できるテキスト量が制限されます。
1回の呼び出しであまりに多くのトークンをエンベディングしようとすると、エラーが発生したり、エンベディングが途中で切り捨てられたり（truncate）する原因となります。

このトークン制限に対処するため、Spring AIはバッチ処理戦略（batching strategy）を実装しています。
このアプローチは、大量のドキュメントセットを、エンベディングモデルの最大コンテキストウィンドウ内に収まるより小さなバッチに分割します。
バッチ処理はトークン制限の問題を解決するだけでなく、パフォーマンスの向上やAPIレートリミットのより効率的な使用にもつながります。

Spring AIは、ドキュメントのトークン数に基づいてサブバッチで処理できるようにする `BatchingStrategy` インターフェースを通じてこの機能を提供します。

コアとなる `BatchingStrategy` インターフェースは次のように定義されています。

```java
public interface BatchingStrategy {
    List<List<Document>> batch(List<Document> documents);
}
```

このインターフェースは単一のメソッド `batch` を定義しており、ドキュメントのリストを受け取ってドキュメントバッチのリストを返します。

### デフォルト実装 {#_default_implementation}

Spring AIは、`TokenCountBatchingStrategy` というデフォルト実装を提供しています。
この戦略はトークン数に基づいてドキュメントをバッチ化し、各バッチが計算された最大入力トークン数を超えないようにします。

`TokenCountBatchingStrategy` の主な特徴:

1. [OpenAIの最大入力トークン数](https://developers.openai.com/api/docs/guides/embeddings#embedding-models) (8191) をデフォルトの上限として使用します。
2. 潜在的なオーバーヘッドのためのバッファを提供するために、リザーブ率（デフォルト10%）を組み込んでいます。
3. 実際の最大入力トークン数を次のように計算します: `actualMaxInputTokenCount = originalMaxInputTokenCount * (1 - RESERVE_PERCENTAGE)`

この戦略は各ドキュメントのトークン数を推定し、最大入力トークン数を超えないようにバッチへとグループ化します。そして、単一のドキュメントがこの制限を超えている場合は例外をスローします。

また、特定の要件により適合するように `TokenCountBatchingStrategy` をカスタマイズすることも可能です。
これは、Spring Bootの `@Configuration` クラスでカスタムパラメータを持つ新しいインスタンスを作成することで行えます。

以下は、カスタム `TokenCountBatchingStrategy` Beanを作成する方法の例です:

```java
@Configuration
public class EmbeddingConfig {
    @Bean
    public BatchingStrategy customTokenCountBatchingStrategy() {
        return new TokenCountBatchingStrategy(
            EncodingType.CL100K_BASE,  // エンコーディングタイプを指定
            8000,                      // 最大入力トークン数を設定
            0.1                        // リザーブ率を設定
        );
    }
}
```

この設定では:

1. `EncodingType.CL100K_BASE`: トークン化（tokenization）に使用されるエンコーディングタイプを指定します。
   このエンコーディングタイプは、トークン数を正確に推定するために `JTokkitTokenCountEstimator` によって使用されます。
2. `8000`: 最大入力トークン数を設定します。
   この値は、使用するエンベディングモデルの最大コンテキストウィンドウサイズ以下である必要があります。
3. `0.1`: リザーブ率を設定します。
   最大入力トークン数から予約しておくトークンの割合です。
   これにより、処理中に発生しうるトークン数の増加に対するバッファが作成されます。

デフォルトでは、このコンストラクタはコンテンツのフォーマットに `Document.DEFAULT_CONTENT_FORMATTER` を使用し、メタデータの処理に `MetadataMode.NONE` を使用します。
これらのパラメータをカスタマイズする必要がある場合は、追加のパラメータを持つ完全なコンストラクタを使用できます。

定義されると、ベクトルストアの自動設定（auto-configuration）はデフォルトの戦略の代わりにこのBeanを使用します。
ベクトルストアは、追加されたドキュメントをエンベディングする際に、自身の `BatchingStrategy` を `EmbeddingModel` に渡します。

`TokenCountBatchingStrategy` は、効率的なバッチ処理のためにトークン数を計算する `TokenCountEstimator`（具体的には `JTokkitTokenCountEstimator`）を内部で使用します。
これにより、指定されたエンコーディングタイプに基づいて正確なトークン推定が保証されます。

さらに、`TokenCountBatchingStrategy` は `TokenCountEstimator` インターフェースの独自実装を渡すことができる柔軟性も備えています。
この機能により、特定のニーズに合わせたカスタムのトークンカウント戦略を使用できます。
例えば:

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

### 自動切り詰め（Auto-Truncation）の連携 {#_working_with_auto_truncation}

Google Vertex AIテキストエンベディングなど、一部のエンベディングモデルは `auto_truncate` 機能をサポートしています。
有効にすると、モデルは最大サイズを超えるテキスト入力を通知なしに切り詰めて処理を続行します。無効にすると、大きすぎる入力に対して明示的なエラーをスローします。

バッチ処理戦略と合わせて自動切り詰めを使用する場合、バッチ処理戦略の入力トークン数をモデルの実際の最大値よりもはるかに高く設定する必要があります。
これにより、大きなドキュメントに対してバッチ処理戦略が例外を発生させるのを防ぎ、エンベディングモデル側で内部的に切り詰めを処理できるようになります。

#### 自動切り詰めの設定 {#_configuration_for_auto_truncation}

自動切り詰めを有効にする際は、バッチ処理戦略の最大入力トークン数をモデルの実際の制限よりもはるかに高く設定してください。
これにより、大きなドキュメントに対してバッチ処理戦略が例外を発生させるのを防ぎ、エンベディングモデルが内部で切り詰めを処理できるようになります。

以下は、自動切り詰めとカスタム `BatchingStrategy` を備えたVertex AIを使用し、それをPgVectorStoreで使用するための設定例です:

```java
@Configuration
public class AutoTruncationEmbeddingConfig {

    @Bean
    public VertexAiTextEmbeddingModel vertexAiEmbeddingModel(
            VertexAiEmbeddingConnectionDetails connectionDetails) {

        VertexAiTextEmbeddingOptions options = VertexAiTextEmbeddingOptions.builder()
                .model(VertexAiTextEmbeddingOptions.DEFAULT_MODEL_NAME)
                .autoTruncate(true)  // 自動切り詰めを有効化
                .build();

        return new VertexAiTextEmbeddingModel(connectionDetails, options);
    }

    @Bean
    public BatchingStrategy batchingStrategy() {
        // エンベディングモデルで自動切り詰めが有効になっている場合にのみ、高いトークン制限を使用してください。
        // モデルが実際にサポートしているよりもはるかに高いトークン数を設定します
        // （例: Vertex AIが最大20,000までしかサポートしていない場合に132,900を設定）
        return new TokenCountBatchingStrategy(
                EncodingType.CL100K_BASE,
                132900,  // 人為的に高く設定した制限値
                0.1      // 10%のリザーブ
        );
    }

    @Bean
    public VectorStore vectorStore(JdbcTemplate jdbcTemplate, EmbeddingModel embeddingModel, BatchingStrategy batchingStrategy) {
        return PgVectorStore.builder(jdbcTemplate, embeddingModel)
            .batchingStrategy(batchingStrategy)  // カスタム戦略を使用
            // その他のプロパティはここでは省略
            .build();
    }
}
```

この設定では:

1. エンベディングモデルで自動切り詰めが有効になっており、サイズ超過の入力を適切に処理できるようになっています。
2. バッチ処理戦略は、実際のモデル制限（20,000）よりもはるかに大きい、人為的に高いトークン制限（132,900）を使用しています。
3. ベクトルストアは、設定されたエンベディングモデルとカスタム `BatchingStrategy` Beanを使用します。

#### これが機能する理由 {#_why_this_works}

このアプローチが機能する理由は以下のとおりです。

1. `TokenCountBatchingStrategy` は、単一のドキュメントが設定された最大値を超えているかどうかをチェックし、超えている場合は `IllegalArgumentException` をスローします。
2. バッチ処理戦略に非常に高い制限値を設定することで、このチェックが決して失敗しないようにします。
3. モデルの制限を超えるドキュメントまたはバッチは、エンベディングモデルの自動切り詰め機能によって暗黙的に切り詰められ、処理されます。

#### ベストプラクティス {#_best_practices}

自動切り詰めを使用する場合:

- バッチ処理戦略からの予期せぬ例外の発生を回避するために、バッチ処理戦略の最大入力トークン数をモデルの実際の制限の少なくとも5〜10倍に設定します。
- エンベディングモデルからの切り詰め警告がないかログを監視します（注意: すべてのモデルが切り詰めイベントをログに記録するわけではありません）。
- 暗黙的な切り詰めがエンベディングの品質に与える影響を考慮してください。
- 切り詰められたエンベディングが依然として要件を満たしていることを確認するため、サンプルドキュメントを使用してテストします。
- これは標準的ではない設定であるため、将来のメンテナのためにこの設定をドキュメントに残しておきます。

::: danger
自動切り詰めはエラーを防ぐものの、不完全なエンベディングにつながる可能性があります。
長いドキュメントの末尾にある重要な情報が失われる恐れがあります。
アプリケーションですべてのコンテンツをエンベディングする必要がある場合は、エンベディングする前にドキュメントをより小さなチャンク（chunk）に分割してください。
:::

#### Spring Boot 自動設定 {#_spring_boot_auto_configuration}

Spring Bootの自動設定を使用している場合は、Spring AIに付属しているデフォルトのBeanをオーバーライドするために、カスタムの `BatchingStrategy` Beanを提供する必要があります。

```java
@Bean
public BatchingStrategy customBatchingStrategy() {
    // このBeanはデフォルトのBatchingStrategyをオーバーライドします
    return new TokenCountBatchingStrategy(
            EncodingType.CL100K_BASE,
            132900,  // モデルの実際の制限よりはるかに高い値
            0.1
    );
}
```

アプリケーションコンテキストにこのBeanが存在することで、自動設定されたベクトルストアのデフォルトのバッチ処理戦略が置き換えられます。

### カスタム実装 {#_custom_implementation}

`TokenCountBatchingStrategy` は堅牢なデフォルト実装を提供しますが、特定のニーズに合わせてバッチ処理戦略をカスタマイズすることができます。
これはSpring Bootの自動設定を通じて行うことができます。

バッチ処理戦略をカスタマイズするには、Spring Bootアプリケーションで `BatchingStrategy` Beanを定義します。

```java
@Configuration
public class EmbeddingConfig {
    @Bean
    public BatchingStrategy customBatchingStrategy() {
        return new CustomBatchingStrategy();
    }
}
```

これにより、自動設定されたベクトルストアがこのカスタム `BatchingStrategy` を使用するようになります。
ベクトルストアを手動で構築する場合は、ビルダーの `batchingStrategy(…)` メソッドを使用してその戦略を渡します。

::: info
Spring AIがサポートするベクトルストアは、デフォルトの `TokenCountBatchingStrategy` を使用するように設定されています。
:::

## スキーマの初期化 {#_schema_initialization}

一部のベクトルストアでは、使用する前にバックエンドスキーマを初期化する必要があります。
デフォルトでは自動的に初期化されません。
オプトイン（明示的な有効化）を行うには、該当するコンストラクタ引数に `boolean` を渡すか、Spring Bootを使用している場合は `application.properties` または `application.yml` で適切な `initialize-schema` プロパティを `true` に設定する必要があります。
具体的なプロパティ名については、使用しているベクトルストアのドキュメントを確認してください。