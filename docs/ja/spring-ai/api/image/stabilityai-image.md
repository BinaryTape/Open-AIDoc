# Stability AI画像生成

Spring AIは、Stability AIの[Text-to-Image（テキストからの画像生成）モデル](https://platform.stability.ai/docs/api-reference#tag/v1generation)をサポートしています。

## 前提条件 {#_prerequisites}

Stability AIのAIモデルにアクセスするには、Stability AIでAPIキーを作成する必要があります。[Getting Startedドキュメント](https://platform.stability.ai/docs/getting-started/authentication)に従ってAPIキーを取得してください。

Spring AIプロジェクトでは、Stability AIから取得した`API Key`の値を設定するための `spring.ai.stabilityai.api-key` という構成プロパティが定義されています。

この構成プロパティは `application.properties` ファイルで設定できます。

```properties
spring.ai.stabilityai.api-key=<your-stabilityai-api-key>
```

APIキーのような機密情報を扱う際のセキュリティを強化するために、Spring Expression Language（SpEL）を使用してカスタム環境変数を参照できます。

```yaml
# application.yml 内
spring:
  ai:
    stabilityai:
      api-key: ${STABILITYAI_API_KEY}
```

```bash
# 環境変数または .env ファイル内
export STABILITYAI_API_KEY=<your-stabilityai-api-key>
```

アプリケーションコード内でプログラムからこの設定を行うことも可能です。

```java
// 安全なソースまたは環境変数からAPIキーを取得
String apiKey = System.getenv("STABILITYAI_API_KEY");
```

## 自動設定 {#_auto_configuration}

::: info
Spring AIの自動設定およびスターターモジュールのアーティファクト名に大きな変更がありました。
詳細については、[アップグレードノート](https://docs.spring.io/spring-ai/reference/upgrade-notes.html)を参照してください。
:::

Spring AIは、Stability AI Image Generation Client向けのSpring Boot自動設定を提供します。
これを有効にするには、プロジェクトのMaven `pom.xml` ファイルに以下の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-stability-ai</artifactId>
</dependency>
```

または、Gradleの `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-stability-ai'
}
```

::: tip
ビルドファイルにSpring AI BOMを追加するには、[依存関係管理（Dependency Management）](../../getting-started.md#dependency-management)セクションを参照してください。
:::

### 画像生成プロパティ {#_image_generation_properties}

`spring.ai.stabilityai` プレフィックスは、Stability AIへの接続を設定するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.stabilityai.base-url | 接続先URL | [api.stability.ai/v1](https://api.stability.ai/v1) |
| spring.ai.stabilityai.api-key | APIキー | - |

::: info
画像の自動設定の有効化と無効化は、プレフィックス `spring.ai.model.image` を持つトップレベルプロパティを介して設定するようになりました。

有効化する場合: spring.ai.model.image=stabilityai（デフォルトで有効）

無効化する場合: spring.ai.model.image=none（またはstabilityaiと一致しない任意の値）

この変更は、複数のモデルの設定を可能にするために行われました。
:::

`spring.ai.stabilityai.image` プレフィックスは、Stability AI向けの `ImageModel` 実装を構成するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.stabilityai.image.enabled（削除され、現在は無効） | Stability AI画像モデルを有効にします。 | true |
| spring.ai.model.image | Stability AI画像モデルを有効にします。 | stabilityai |
| spring.ai.stabilityai.image.base-url | （任意）spring.ai.openai.base-url をオーバーライドして特定のURLを指定します | `https://api.stability.ai/v1` |
| spring.ai.stabilityai.image.api-key | （任意）spring.ai.openai.api-key をオーバーライドして特定のAPIキーを指定します | - |
| spring.ai.stabilityai.image.n | 生成する画像の枚数。1〜10の間である必要があります。 | 1 |
| spring.ai.stabilityai.image.model | Stability AIで使用するエンジン/モデル。モデルはURLのパスパラメータとして渡されます。 | `stable-diffusion-v1-6` |
| spring.ai.stabilityai.image.width | 生成する画像の幅（ピクセル単位、64で割り切れる数値）。エンジン固有のサイズ検証が適用されます。 | 512 |
| spring.ai.stabilityai.image.height | 生成する画像の高さ（ピクセル単位、64で割り切れる数値）。エンジン固有のサイズ検証が適用されます。 | 512 |
| spring.ai.stabilityai.image.response-format | 生成された画像が返される形式。"application/json" または "image/png" である必要があります。 | - |
| spring.ai.stabilityai.image.cfg_scale | 拡散プロセスがプロンプトテキストにどれだけ厳密に従うかのレベル。範囲: 0〜35。 | 7 |
| spring.ai.stabilityai.image.clip_guidance_preset | 画像モデルを特定のスタイルに誘導するためのスタイルプリセットを渡します。このスタイルプリセットのリストは変更される可能性があります。 | `NONE` |
| spring.ai.stabilityai.image.sampler | 拡散プロセスで使用するサンプラー。この値を省略すると、適切なサンプラーが自動的に選択されます。 | - |
| spring.ai.stabilityai.image.seed | ランダムノイズのシード値（このオプションを省略するか、0を使用するとランダムシードになります）。有効範囲: 0〜4294967295。 | 0 |
| spring.ai.stabilityai.image.steps | 実行する拡散ステップ数。有効範囲: 10〜50。 | 30 |
| spring.ai.stabilityai.image.style_preset | 画像モデルを特定のスタイルに誘導するためのスタイルプリセットを渡します。このスタイルプリセットのリストは変更される可能性があります。 | - |

## ランタイムオプション {#image-options}

[StabilityAiImageOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-stabilityai/src/main/java/org/springframework/ai/stabilityai/api/StabilityAiImageOptions.java) は、使用するモデル、スタイル、サイズなどのモデル構成を提供します。

起動時に、`StabilityAiImageModel(StabilityAiApi stabilityAiApi, StabilityAiImageOptions options)` コンストラクタを使用してデフォルトオプションを構成できます。または、前述の `spring.ai.stabilityai.image.*` プロパティを使用します。

実行時には、`ImagePrompt` 呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトオプションをオーバーライドできます。
例えば、生成する画像の枚数など、Stability AI固有のオプションをオーバーライドするには、次のコード例を使用します。

```java
ImageResponse response = stabilityaiImageModel.call(
        new ImagePrompt("A light cream colored mini golden doodle",
        StabilityAiImageOptions.builder()
                .stylePreset("cinematic")
                .n(4)
                .height(1024)
                .width(1024).build())

);
```

::: tip
モデル固有の [StabilityAiImageOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-stabilityai/src/main/java/org/springframework/ai/stabilityai/api/StabilityAiImageOptions.java) に加えて、[ImageOptionsBuilder#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptionsBuilder.java) で作成されたポータブルな [ImageOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptions.java) インスタンスを使用することもできます。
:::