# Transformers (ONNX) 埋め込み (Embeddings)

`TransformersEmbeddingModel` は、選択した [sentence transformer](https://www.sbert.net/) を使用して [文埋め込み (sentence embeddings)](https://www.sbert.net/examples/applications/computing-embeddings/README.html#sentence-embeddings-with-transformers) をローカルで計算する `EmbeddingModel` 実装です。

任意の [HuggingFace 埋め込みモデル (HuggingFace Embedding model)](https://huggingface.co/spaces/mteb/leaderboard) を使用できます。

これは、[Open Neural Network Exchange (ONNX)](https://onnx.ai/) 形式にシリアライズされた、[事前学習済み (pre-trained)](https://www.sbert.net/docs/pretrained_models.html) Transformer モデルを使用します。

ONNX モデルを実行し、Java で埋め込みを計算するために、[Deep Java Library](https://djl.ai/) および Microsoft の [ONNX Java Runtime](https://onnxruntime.ai/docs/get-started/with-java.html) ライブラリが使用されています。

## 前提条件 {#_prerequisites}

Java で実行するには、**Tokenizer と Transformer モデルを `ONNX` 形式にシリアライズ**する必要があります。

optimum-cli によるシリアライズ - これを実現する手軽な方法の 1 つは、[optimum-cli](https://huggingface.co/docs/optimum/exporters/onnx/usage_guides/export_a_model#exporting-a-model-to-onnx-using-the-cli) コマンドラインツールを使用することです。
以下のスニペットは、Python 仮想環境を準備し、必要なパッケージをインストールして、`optimum-cli` を使用して指定されたモデルをシリアライズ（エクスポート）します。

```bash
python3 -m venv venv
source ./venv/bin/activate
(venv) pip install --upgrade pip
(venv) pip install optimum onnx onnxruntime sentence-transformers
(venv) optimum-cli export onnx --model sentence-transformers/all-MiniLM-L6-v2 onnx-output-folder
```

このスニペットは、[sentence-transformers/all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) Transformer を `onnx-output-folder` フォルダにエクスポートします。このフォルダには、埋め込みモデルで使用される `tokenizer.json` と `model.onnx` ファイルが含まれます。

all-MiniLM-L6-v2 の代わりに、任意の Hugging Face Transformer 識別子を選択するか、直接ファイルパスを指定することもできます。

## 自動設定 {#_auto_configuration}

::: info
Spring AI の自動設定およびスターターモジュールのアーティファクト名に大きな変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html) を参照してください。
:::

Spring AI は、ONNX Transformer 埋め込みモデル向けの Spring Boot 自動設定を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-transformers</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-transformers'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理 (Dependency Management)](../../getting-started.md#dependency-management) セクションを参照してください。
ビルドシステムにこれらのリポジトリを追加するには、[アーティファクトリポジトリ (Artifact Repositories)](../../getting-started.md#artifact-repositories) セクションを参照してください。
:::

設定を行うには、`spring.ai.embedding.transformer.*` プロパティを使用します。

例えば、クライアントを [intfloat/e5-small-v2](https://huggingface.co/intfloat/e5-small-v2) テキスト埋め込みモデルで設定するには、*application.properties* ファイルに次のように追加します。

```text
spring.ai.embedding.transformer.onnx.model-uri=https://huggingface.co/intfloat/e5-small-v2/resolve/main/model.onnx
spring.ai.embedding.transformer.tokenizer.uri=https://huggingface.co/intfloat/e5-small-v2/raw/main/tokenizer.json
```

サポートされているプロパティの完全なリストは以下のとおりです。

### 埋め込みプロパティ {#_embedding_properties}

::: info
埋め込み自動設定の有効化と無効化は、プレフィックス `spring.ai.model.embedding` を持つトップレベルのプロパティを介して設定されるようになりました。

有効にする場合: `spring.ai.model.embedding=transformers` (デフォルトで有効)

無効にする場合: `spring.ai.model.embedding=none` (または transformers に一致しない任意の値)

この変更は、複数のモデルの設定を可能にするために行われました。
:::

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.embedding.transformer.enabled (削除され、現在は無効) | Transformer 埋め込みモデルを有効にします。 | true |
| spring.ai.model.embedding | Transformer 埋め込みモデルを有効にします。 | transformers |
| spring.ai.embedding.transformer.tokenizer.uri | ONNX エンジンによって作成された事前学習済み HuggingFaceTokenizer の URI（例: tokenizer.json）。 | onnx/all-MiniLM-L6-v2/tokenizer.json |
| spring.ai.embedding.transformer.tokenizer.options | ‘addSpecialTokens’、‘modelMaxLength’、‘truncation’、‘padding’、‘maxLength’、‘stride’、‘padToMultipleOf’ などの HuggingFaceTokenizer オプション。デフォルト値を使用する場合は空のままにします。 | empty |
| spring.ai.embedding.transformer.cache.enabled | リモートリソースのキャッシングを有効にします。 | true |
| spring.ai.embedding.transformer.cache.directory | ONNX モデルなどのリモートリソースをキャッシュするディレクトリパス。 | ${java.io.tmpdir}/spring-ai-onnx-model |
| spring.ai.embedding.transformer.onnx.model-uri | 既存の事前学習済み ONNX モデル。 | onnx/all-MiniLM-L6-v2/model.onnx |
| spring.ai.embedding.transformer.onnx.model-output-name | 埋め込み計算に使用する ONNX モデルの出力ノード名。 | last_hidden_state |
| spring.ai.embedding.transformer.onnx.gpu-device-id | 実行する GPU デバイス ID。0 以上の場合にのみ適用されます。それ以外の場合は無視されます（追加の onnxruntime_gpu 依存関係が必要です）。 | -1 |
| spring.ai.embedding.transformer.metadata-mode | 埋め込みの計算に使用される Documents のコンテンツとメタデータの部分を指定します。 | NONE |

### エラーと特殊ケース {#_errors_and_special_cases}

::: info
`Caused by: ai.onnxruntime.OrtException: Supplied array is ragged,..` のようなエラーが表示された場合は、次のように `application.properties` でトークナイザーのパディングも有効にする必要があります。

```text
spring.ai.embedding.transformer.tokenizer.options.padding=true
```
:::

::: info
`The generative output names don’t contain expected: last_hidden_state. Consider one of the available model outputs: token_embeddings, ….` のようなエラーが発生した場合は、使用しているモデルに合わせてモデル出力名を正しい値に設定する必要があります。
エラーメッセージにリストされている名前を確認してください。
例:

```text
spring.ai.embedding.transformer.onnx.model-output-name=token_embeddings
```
:::

::: info
`ai.onnxruntime.OrtException: Error code - ORT_FAIL - message: Deserialize tensor onnx::MatMul_10319 failed.GetFileLength for ./model.onnx_data failed:Invalid fd was supplied: -1` のようなエラーが発生した場合、
モデルが 2GB を超えており、`model.onnx` と `model.onnx_data` の 2 つのファイルにシリアライズされていることを意味します。

`model.onnx_data` は [外部データ (External Data)](https://onnx.ai/onnx/repo-docs/ExternalData.html#external-data) と呼ばれ、`model.onnx` と同じディレクトリにある必要があります。

現在のところ、唯一の回避策は、Boot アプリケーションを実行するフォルダにサイズの大きい `model.onnx_data` をコピーすることです。
:::

::: info
`ai.onnxruntime.OrtException: Error code - ORT_EP_FAIL - message: Failed to find CUDA shared provider` のようなエラーが発生した場合、
GPU パラメータ `spring.ai.embedding.transformer.onnx.gpu-device-id` を使用しているものの、onnxruntime_gpu 依存関係が不足していることを意味します。

```text
<dependency>
    <groupId>com.microsoft.onnxruntime</groupId>
    <artifactId>onnxruntime_gpu</artifactId>
</dependency>
```

CUDA のバージョン（[ONNX Java Runtime](https://onnxruntime.ai/docs/get-started/with-java.html)）に基づいて適切な onnxruntime_gpu バージョンを選択してください。
:::

## 手動設定 {#_manual_configuration}

Spring Boot を使用していない場合は、Onnx Transformers 埋め込みモデルを手動で設定できます。
その場合は、プロジェクトの Maven `pom.xml` ファイルに `spring-ai-transformers` 依存関係を追加します。

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-transformers</artifactId>
</dependency>
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理 (Dependency Management)](../../getting-started.md#dependency-management) セクションを参照してください。
:::

その後、新しい `TransformersEmbeddingModel` インスタンスを作成し、`setTokenizerResource(tokenizerJsonUri)` および `setModelResource(modelOnnxUri)` メソッドを使用して、エクスポートされた `tokenizer.json` および `model.onnx` ファイルの URI を設定します（`classpath:`、`file:`、または `https:` URI スキームがサポートされています）。

モデルが明示的に設定されていない場合、`TransformersEmbeddingModel` はデフォルトで [sentence-transformers/all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) を使用します。

<table>
<tbody>
<tr>
<td>

次元数 (Dimensions)

</td>
<td>

384

</td>
</tr>
<tr>
<td>

平均パフォーマンス (Avg. performance)

</td>
<td>

58.80

</td>
</tr>
<tr>
<td>

速度 (Speed)

</td>
<td>

14200 文/秒

</td>
</tr>
<tr>
<td>

サイズ (Size)

</td>
<td>

80MB

</td>
</tr>
</tbody>
</table>

以下のスニペットは、`TransformersEmbeddingModel` を手動で使用する方法を示しています。

```java
TransformersEmbeddingModel embeddingModel = new TransformersEmbeddingModel();

// (任意) デフォルトは classpath:/onnx/all-MiniLM-L6-v2/tokenizer.json
embeddingModel.setTokenizerResource("classpath:/onnx/all-MiniLM-L6-v2/tokenizer.json");

// (任意) デフォルトは classpath:/onnx/all-MiniLM-L6-v2/model.onnx
embeddingModel.setModelResource("classpath:/onnx/all-MiniLM-L6-v2/model.onnx");

// (任意) デフォルトは ${java.io.tmpdir}/spring-ai-onnx-model
// デフォルトでは http/https リソースのみがキャッシュされます。
embeddingModel.setResourceCacheDirectory("/tmp/onnx-zoo");

// (任意) 次のようなエラーが表示される場合は、トークナイザーのパディングを設定します:
// "ai.onnxruntime.OrtException: Supplied array is ragged, ..."
embeddingModel.setTokenizerOptions(Map.of("padding", "true"));

embeddingModel.afterPropertiesSet();

List<List<Double>> embeddings = this.embeddingModel.embed(List.of("Hello world", "World is big"));

```

::: info
`TransformersEmbeddingModel` のインスタンスを手動で作成する場合は、プロパティを設定した後、クライアントを使用する前に `afterPropertiesSet()` メソッドを呼び出す必要があります。
:::

初回の `embed()` 呼び出し時に、大容量の ONNX モデルがダウンロードされ、ローカルファイルシステムにキャッシュされます。
そのため、最初の呼び出しは通常よりも時間がかかる場合があります。
ONNX モデルが保存されるローカルフォルダを設定するには、`#setResourceCacheDirectory(<path>)` メソッドを使用します。
デフォルトのキャッシュフォルダは `${java.io.tmpdir}/spring-ai-onnx-model` です。

TransformersEmbeddingModel は `Bean` として作成する方が便利であり、推奨されます。
その場合、手動で `afterPropertiesSet()` を呼び出す必要はありません。

```java
@Bean
public EmbeddingModel embeddingModel() {
   return new TransformersEmbeddingModel();
}
```