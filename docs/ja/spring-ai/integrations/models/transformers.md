# Transformers (ONNX) 埋め込み

`TransformersEmbeddingModel` は、選択された [sentence transformer](https://www.sbert.net/) を使用して [文の埋め込み (sentence embeddings)](https://sbert.net/examples/sentence_transformer/applications/computing-embeddings/README.html) をローカルで計算する `EmbeddingModel` の実装です。

任意の [HuggingFace 埋め込みモデル](https://huggingface.co/spaces/mteb/leaderboard) を使用できます。

[Open Neural Network Exchange (ONNX)](https://onnx.ai/) 形式にシリアライズされた[事前トレーニング済み (pre-trained)](https://www.sbert.net/docs/pretrained_models.html) Transformer モデルを使用します。

Java で ONNX モデルを実行して埋め込みを計算するために、[Deep Java Library](https://djl.ai/) および Microsoft の [ONNX Java Runtime](https://onnxruntime.ai/docs/get-started/with-java.html) ライブラリが使用されています。

## 前提条件 {#_prerequisites}

Java で実行するには、**Tokenizer と Transformer モデルを `ONNX` 形式にシリアライズ**する必要があります。

optimum-cli によるシリアライズ - これを実現する手軽な方法の 1 つは、[optimum-cli](https://huggingface.co/docs/optimum/exporters/onnx/usage_guides/export_a_model#exporting-a-model-to-onnx-using-the-cli) コマンドラインツールを使用することです。
次のスニペットは、Python 仮想環境を準備し、必要なパッケージをインストールして、`optimum-cli` を使用して指定されたモデルをシリアライズ（エクスポート）します。

```bash
python3 -m venv venv
source ./venv/bin/activate
(venv) pip install --upgrade pip
(venv) pip install optimum onnx onnxruntime sentence-transformers
(venv) optimum-cli export onnx --model sentence-transformers/all-MiniLM-L6-v2 onnx-output-folder
```

このスニペットは、[sentence-transformers/all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) Transformer を `onnx-output-folder` フォルダにエクスポートします。
後者には、埋め込みモデルで使用される `tokenizer.json` および `model.onnx` ファイルが含まれます。

`all-MiniLM-L6-v2` の代わりに、任意の HuggingFace Transformer 識別子を選択するか、直接ファイルパスを指定できます。

## 自動構成 {#_auto_configuration}

Spring AI は、ONNX Transformer 埋め込みモデル用の Spring Boot 自動構成（Auto-configuration）を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに次の依存関係を追加します。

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
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
これらのリポジトリをビルドシステムに追加するには、[アーティファクトリポジトリ](../../get-started/project-setup.md#artifact-repositories)セクションを参照してください。
:::

構成するには、`spring.ai.embedding.transformer.*` プロパティを使用します。

例えば、[intfloat/e5-small-v2](https://huggingface.co/intfloat/e5-small-v2) テキスト埋め込みモデルを使用してクライアントを構成するには、*application.properties* ファイルに次を追加します。

```text
spring.ai.embedding.transformer.onnx.model-uri=https://huggingface.co/intfloat/e5-small-v2/resolve/main/model.onnx
spring.ai.embedding.transformer.tokenizer.uri=https://huggingface.co/intfloat/e5-small-v2/raw/main/tokenizer.json
```

サポートされているプロパティの完全なリストは以下のとおりです。

### 埋め込みプロパティ {#_embedding_properties}

::: info
埋め込みの自動構成の有効化および無効化は、プレフィックス `spring.ai.model.embedding` を持つ最上位プロパティを介して構成されるようになりました。

有効にする場合: `spring.ai.model.embedding=transformers`（デフォルトで有効）

無効にする場合: `spring.ai.model.embedding=none`（または transformers に一致しない任意の値）

この変更は、複数のモデルの構成を可能にするために行われました。
:::

| プロパティ | 説明 | デフォルト |
| --- | --- | --- |
| spring.ai.model.embedding | Transformer 埋め込みモデルを有効にします。 | transformers |
| spring.ai.embedding.transformer.tokenizer.uri | ONNX エンジンによって作成された事前トレーニング済み HuggingFaceTokenizer の URI（例: `tokenizer.json`）。 | Spring AI GitHub リポジトリからダウンロードされた `all-MiniLM-L6-v2` の `tokenizer.json` |
| spring.ai.embedding.transformer.tokenizer.options | 'addSpecialTokens'、'modelMaxLength'、'truncation'、'padding'、'maxLength'、'stride'、'padToMultipleOf' などの HuggingFaceTokenizer オプション。デフォルトにフォールバックする場合は空のままにします。 | 空 |
| spring.ai.embedding.transformer.cache.enabled | リモートリソースのキャッシングを有効にします。 | true |
| spring.ai.embedding.transformer.cache.directory | ONNX モデルなどのリモートリソースをキャッシュするディレクトリパス。 | 起動ごとに作成される新しい一時ディレクトリ |
| spring.ai.embedding.transformer.onnx.model-uri | 既存の事前トレーニング済み ONNX モデル。 | Spring AI GitHub リポジトリからダウンロードされた `all-MiniLM-L6-v2` の `model.onnx` |
| spring.ai.embedding.transformer.onnx.model-output-name | 埋め込みの計算に使用する ONNX モデルの出力ノード名。 | last_hidden_state |
| spring.ai.embedding.transformer.onnx.gpu-device-id | 実行する GPU デバイス ID。0 以上の値の場合にのみ適用されます。それ以外の場合は無視されます（追加の `onnxruntime_gpu` 依存関係が必要）。 | -1 |
| spring.ai.embedding.transformer.metadata-mode | 埋め込みの計算に使用されるドキュメントのコンテンツおよびメタデータの部分を指定します。 | NONE |

### エラーと特殊なケース {#_errors_and_special_cases}

::: info
`Caused by: ai.onnxruntime.OrtException: Supplied array is ragged,..` のようなエラーが表示される場合は、次のように `application.properties` でトークナイザーのパディングも有効にする必要があります。

```text
spring.ai.embedding.transformer.tokenizer.options.padding=true
```
:::

::: info
`The generative output names don’t contain expected: last_hidden_state. Consider one of the available model outputs: token_embeddings, ….` のようなエラーが発生した場合は、モデルに応じてモデル出力名を正しい値に設定する必要があります。
エラーメッセージにリストされている名前を検討してください。
例:

```text
spring.ai.embedding.transformer.onnx.model-output-name=token_embeddings
```
:::

::: info
`ai.onnxruntime.OrtException: Error code - ORT_FAIL - message: Deserialize tensor onnx::MatMul_10319 failed.GetFileLength for ./model.onnx_data failed:Invalid fd was supplied: -1` のようなエラーが発生した場合、
モデルが 2GB を超えており、`model.onnx` と `model.onnx_data` の 2 つのファイルにシリアライズされていることを意味します。

`model.onnx_data` は [外部データ (External Data)](https://onnx.ai/onnx/repo-docs/ExternalData.html#external-data) と呼ばれ、`model.onnx` と同じディレクトリ配下にあることが期待されます。

現在唯一の回避策は、大きな `model.onnx_data` を Boot アプリケーションを実行するフォルダにコピーすることです。
:::

::: info
`ai.onnxruntime.OrtException: Error code - ORT_EP_FAIL - message: Failed to find CUDA shared provider` のようなエラーが発生した場合、
GPU パラメーター `spring.ai.embedding.transformer.onnx.gpu-device-id` を使用しているにもかかわらず、`onnxruntime_gpu` の依存関係が見つからないことを意味します。

```text
<dependency>
    <groupId>com.microsoft.onnxruntime</groupId>
    <artifactId>onnxruntime_gpu</artifactId>
</dependency>
```

CUDA のバージョンに基づいて適切な `onnxruntime_gpu` バージョンを選択してください（[ONNX Java Runtime](https://onnxruntime.ai/docs/get-started/with-java.html)）。
:::

## 手動構成 {#_manual_configuration}

Spring Boot を使用していない場合は、Onnx Transformers 埋め込みモデルを手動で構成できます。
この場合は、プロジェクトの Maven `pom.xml` ファイルに `spring-ai-transformers` の依存関係を追加します。

```xml
<dependency>
  <groupId>org.springframework.ai</groupId>
  <artifactId>spring-ai-transformers</artifactId>
</dependency>
```

::: tip
ビルドファイルに Spring AI BOM を追加するには、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

次に、新しい `TransformersEmbeddingModel` インスタンスを作成し、`setTokenizerResource(tokenizerJsonUri)` および `setModelResource(modelOnnxUri)` メソッドを使用して、エクスポートされた `tokenizer.json` および `model.onnx` ファイルの URI を設定します。
（`classpath:`、`file:`、または `https:` の URI スキームがサポートされています）。

モデルが明示的に設定されていない場合、`TransformersEmbeddingModel` はデフォルトで [sentence-transformers/all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) に設定されます。

<table>
<tbody>
<tr>
<td>

次元数

</td>
<td>

384

</td>
</tr>
<tr>
<td>

平均パフォーマンス

</td>
<td>

58.80

</td>
</tr>
<tr>
<td>

速度

</td>
<td>

14200 sentences/sec

</td>
</tr>
<tr>
<td>

サイズ

</td>
<td>

80MB

</td>
</tr>
</tbody>
</table>

次のスニペットは、`TransformersEmbeddingModel` を手動で使用する方法を示しています。

```java
TransformersEmbeddingModel embeddingModel = new TransformersEmbeddingModel();

// (オプション) デフォルトは Spring AI GitHub リポジトリの all-MiniLM-L6-v2 トークナイザー
embeddingModel.setTokenizerResource("classpath:/onnx/all-MiniLM-L6-v2/tokenizer.json");

// (オプション) デフォルトは Spring AI GitHub リポジトリの all-MiniLM-L6-v2 モデル
embeddingModel.setModelResource("classpath:/onnx/all-MiniLM-L6-v2/model.onnx");

// (オプション) デフォルトは新しい一時ディレクトリ
// デフォルトでは http/https リソースのみがキャッシュされます。
embeddingModel.setResourceCacheDirectory("/tmp/onnx-zoo");

// (オプション) 次のようなエラーが発生した場合は、トークナイザーのパディングを設定します:
// "ai.onnxruntime.OrtException: Supplied array is ragged, ..."
embeddingModel.setTokenizerOptions(Map.of("padding", "true"));

embeddingModel.afterPropertiesSet();

List<float[]> embeddings = embeddingModel.embed(List.of("Hello world", "World is big"));

```

::: info
`TransformersEmbeddingModel` のインスタンスを手動で作成する場合は、プロパティを設定した後、クライアントを使用する前に `afterPropertiesSet()` メソッドを呼び出す必要があります。
:::

最初の `embed()` の呼び出しで大きな ONNX モデルがダウンロードされ、ローカルファイルシステムにキャッシュされます。
そのため、初回の呼び出しは通常よりも時間がかかる場合があります。
ONNX モデルが保存されるローカルフォルダを設定するには、`#setResourceCacheDirectory(<path>)` メソッドを使用します。
デフォルトのキャッシュフォルダは起動ごとに作成される新しい一時ディレクトリであるため、再起動するたびにモデルが再ダウンロードされます。
ダウンロードしたファイルを保持するには、固定のキャッシュディレクトリ（`spring.ai.embedding.transformer.cache.directory`）を設定してください。

`TransformersEmbeddingModel` を `Bean` として作成する方が便利（かつ推奨）です。
その場合、`afterPropertiesSet()` を手動で呼び出す必要はありません。

```java
@Bean
public EmbeddingModel embeddingModel() {
   return new TransformersEmbeddingModel();
}
```