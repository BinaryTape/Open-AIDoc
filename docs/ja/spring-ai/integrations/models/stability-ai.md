# Stability AI 画像生成

Spring AI は、Stability AI の[Text to Image 生成モデル](https://platform.stability.ai/docs/api-reference#tag/v1generation)をサポートしています。

## 前提条件 {#_prerequisites}

Stability AI の AI モデルにアクセスするには、Stability AI で API キーを作成する必要があります。
API キーを取得するには、[Getting Started ドキュメント](https://platform.stability.ai/docs/getting-started/authentication)に従ってください。

Spring AI プロジェクトでは、`spring.ai.stabilityai.api-key` という名前の構成プロパティが定義されており、Stability AI から取得した `API Key` の値を設定する必要があります。

この構成プロパティは `application.properties` ファイルで設定できます。

```properties
spring.ai.stabilityai.api-key=<your-stabilityai-api-key>
```

API キーなどの機密情報を扱う際のセキュリティを強化するために、Spring Expression Language (SpEL) を使用してカスタム環境変数を参照することができます。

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

アプリケーションコード内でプログラムによってこの構成を設定することもできます。

```java
// 安全なソースまたは環境変数から API キーを取得
String apiKey = System.getenv("STABILITYAI_API_KEY");
```

## 自動構成 {#_auto_configuration}

Spring AI は、Stability AI Image Generation Client 向けの Spring Boot 自動構成を提供します。
これを有効にするには、プロジェクトの Maven `pom.xml` ファイルに次の依存関係を追加します。

```xml
<dependency>
    <groupId>org.springframework.ai</groupId>
    <artifactId>spring-ai-starter-model-stability-ai</artifactId>
</dependency>
```

または、Gradle の `build.gradle` ビルドファイルに追加します。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-stability-ai'
}
```

::: tip
ビルドファイルに Spring AI BOM を追加する方法については、[依存関係の管理](../../get-started/project-setup.md#dependency-management)セクションを参照してください。
:::

### 画像生成プロパティ {#_image_generation_properties}

プレフィックス `spring.ai.stabilityai` は、Stability AI への接続を設定するためのプロパティプレフィックスとして使用されます。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.stabilityai.base-url | 接続先 URL | [api.stability.ai/v1](https://api.stability.ai/v1) |
| spring.ai.stabilityai.api-key | API キー | - |

::: info
画像の自動構成の有効化および無効化は、プレフィックス `spring.ai.model.image` を持つ最上位プロパティを介して構成されるようになりました。

有効にする場合: `spring.ai.model.image=stabilityai` (デフォルトで有効)

無効にする場合: `spring.ai.model.image=none` (または stabilityai に一致しない任意の値)

この変更は、複数のモデルの構成を可能にするために行われました。
:::

プレフィックス `spring.ai.stabilityai.image` は、Stability AI 向けの `ImageModel` 実装を構成するためのプロパティプレフィックスです。

| プロパティ | 説明 | デフォルト値 |
| --- | --- | --- |
| spring.ai.model.image | Stability AI 画像モデルを有効にします。 | stabilityai |
| spring.ai.stabilityai.image.base-url | （オプション）特定の URL を指定するために spring.ai.openai.base-url をオーバーライドします。 | `https://api.stability.ai/v1` |
| spring.ai.stabilityai.image.api-key | （オプション）特定の API キーを指定するために spring.ai.openai.api-key をオーバーライドします。 | - |
| spring.ai.stabilityai.image.n | 生成する画像の数。1 から 10 の間である必要があります。 | 1 |
| spring.ai.stabilityai.image.model | Stability AI で使用するエンジン/モデル。モデルはパスパラメータとして URL で渡されます。 | `stable-diffusion-v1-6` |
| spring.ai.stabilityai.image.width | 生成する画像の幅（ピクセル単位）。64 で割り切れる増分である必要があります。エンジン固有の寸法検証が適用されます。 | 512 |
| spring.ai.stabilityai.image.height | 生成する画像の高さ（ピクセル単位）。64 で割り切れる増分である必要があります。エンジン固有の寸法検証が適用されます。 | 512 |
| spring.ai.stabilityai.image.response-format | 生成された画像が返される形式。"application/json" または "image/png" である必要があります。 | - |
| spring.ai.stabilityai.image.cfg_scale | 拡散プロセスがプロンプトテキストにどれだけ厳密に従うかのレベル。範囲: 0 〜 35。 | 7 |
| spring.ai.stabilityai.image.clip_guidance_preset | 画像モデルを特定のスタイルに誘導するためのスタイルプリセットを渡します。このスタイルプリセットのリストは変更される可能性があります。 | `NONE` |
| spring.ai.stabilityai.image.sampler | 拡散プロセスに使用するサンプラー。この値を省略すると、適切なサンプラーが自動的に選択されます。 | - |
| spring.ai.stabilityai.image.seed | ランダムノイズシード（このオプションを省略するか、ランダムシードの場合は 0 を使用）。有効な範囲: 0 〜 4294967295。 | 0 |
| spring.ai.stabilityai.image.steps | 実行する拡散ステップの数。有効な範囲: 10 〜 50。 | 30 |
| spring.ai.stabilityai.image.style_preset | 画像モデルを特定のスタイルに誘導するためのスタイルプリセットを渡します。このスタイルプリセットのリストは変更される可能性があります。 | - |

## ランタイムオプション {#image-options}

[StabilityAiImageOptions.java](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-stability-ai/src/main/java/org/springframework/ai/stabilityai/api/StabilityAiImageOptions.java) は、使用するモデル、スタイル、サイズなどのモデル構成を提供します。

起動時に、デフォルトのオプションは `StabilityAiImageModel(StabilityAiApi stabilityAiApi, StabilityAiImageOptions options)` コンストラクタを使用して構成できます。
あるいは、前述の `spring.ai.stabilityai.image.*` プロパティを使用します。

実行時には、`ImagePrompt` 呼び出しにリクエスト固有の新しいオプションを追加することで、デフォルトのオプションをオーバーライドできます。
例えば、品質や作成する画像の数など、Stability AI 固有のオプションをオーバーライドするには、次のコード例を使用します。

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
モデル固有の [StabilityAiImageOptions](https://github.com/spring-projects/spring-ai/blob/main/models/spring-ai-stability-ai/src/main/java/org/springframework/ai/stabilityai/api/StabilityAiImageOptions.java) に加えて、[ImageOptionsBuilder#builder()](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptionsBuilder.java) で作成されたポータブルな [ImageOptions](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-model/src/main/java/org/springframework/ai/image/ImageOptions.java) インスタンスを使用することもできます。
:::