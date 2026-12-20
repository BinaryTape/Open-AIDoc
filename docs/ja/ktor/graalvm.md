[//]: # (title: GraalVM)

[//]: # (title: GraalVM)

<tldr>
<p>
<control>サンプルプロジェクト</control>: <a href="https://github.com/ktorio/ktor-samples/tree/main/graalvm">graalvm</a>
</p>
</tldr>

<web-summary>
Ktor Server アプリケーションは、さまざまなプラットフォーム向けのネイティブイメージを作成するために GraalVM を活用できます。
</web-summary>
<link-summary>
さまざまなプラットフォーム向けのネイティブイメージに GraalVM を使用する方法を学びます。
</link-summary>

Ktor Server アプリケーションは、さまざまなプラットフォーム向けのネイティブイメージを作成するために [GraalVM](https://graalvm.org) を活用でき、もちろん、GraalVM が提供する起動時間の高速化などのメリットを享受できます。

現在、GraalVM を利用したい Ktor Server アプリケーションは、[アプリケーションエンジン](server-engines.md)として CIO を使用する必要があります。

## GraalVM の準備 {id="prepare-for-graalvm"}

GraalVM をインストールし、インストールディレクトリをシステムパスに追加することに加えて、すべての依存関係がバンドルされるようにアプリケーションを準備する（すなわち fat JAR を作成する）必要があります。

### リフレクションの設定 {id="reflection-configuration"}

Ktor のようにリフレクションを使用するアプリケーションに関して、GraalVM には[いくつかの要件](https://www.graalvm.org/22.1/reference-manual/native-image/Reflection/)があります。
特定の型情報を含んだ [JSON ファイル](https://github.com/ktorio/ktor-samples/blob/main/graalvm/src/main/resources/META-INF/native-image/reflect-config.json) を提供する必要があります。この設定ファイルは、引数として `native-image` ツールに渡されます。

## `native-image` ツールの実行 {id="execute-the-native-image-tool"}

fat JAR の準備ができたら、必要な手順は `native-image` CLI ツールを使用してネイティブイメージを作成することだけです。
これは [Gradle プラグイン](https://graalvm.github.io/native-build-tools/0.9.8/gradle-plugin.html) を使用して行うこともできます。
`build.gradle.kts` ファイルの例は[こちら](https://github.com/ktorio/ktor-samples/blob/main/graalvm/build.gradle.kts)で確認できます。
ただし、使用している依存関係やプロジェクトのパッケージ名などによって、一部のオプションが異なる場合があることに注意してください。

## 生成されたバイナリの実行 {id="run-the-resulting-binary"}

シェルスクリプトがエラーなしで実行されるとネイティブアプリケーションが得られ、サンプルの場合は `graal-server` という名前になります。これを実行すると Ktor Server が起動し、`https://0.0.0.0:8080` で応答します。

[//]: # (<tldr>)

[//]: # (<var name="example_name" value="deployment-ktor-plugin"/>)

[//]: # (<p>
    <b>コード例</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>)

[//]: # (</tldr>)

[//]: # ()
[//]: # (<link-summary>)

[//]: # (Ktor サーバーアプリケーションは、さまざまなプラットフォーム向けのネイティブイメージを作成するために GraalVM を活用できます。)

[//]: # (</link-summary>)

[//]: # ()
[//]: # (Ktor サーバーアプリケーションは、さまざまなプラットフォーム向けのネイティブイメージを作成するために [GraalVM]&#40;https://graalvm.org&#41; を活用でき、もちろん、GraalVM が提供する起動時間の短縮やその他の利点を享受できます。[Ktor Gradle プラグイン]&#40;https://github.com/ktorio/ktor-build-plugins&#41; を使用して、プロジェクトの GraalVM ネイティブイメージをビルドできます。)

[//]: # ()
[//]: # (> 現在、GraalVM を活用したい Ktor サーバーアプリケーションは、[アプリケーションエンジン]&#40;Engines.md&#41; として CIO を使用する必要があります。)

[//]: # ()
[//]: # (## GraalVM の準備)

[//]: # ()
[//]: # (プロジェクトの GraalVM ネイティブイメージをビルドする前に、次の前提条件が満たされていることを確認してください:)

[//]: # (- [GraalVM]&#40;https://www.graalvm.org/docs/getting-started/&#41; と [Native Image]&#40;https://www.graalvm.org/reference-manual/native-image/&#41; がインストールされていること。)

[//]: # (- `GRAALVM_HOME` および `JAVA_HOME` 環境変数が設定されていること。)

[//]: # ()
[//]: # (## Ktor プラグインの設定 {id="configure-plugin"})

[//]: # (ネイティブ実行可能ファイルをビルドするには、まず Ktor プラグインを設定する必要があります:)

[//]: # (1. `build.gradle.kts` ファイルを開き、`plugins` ブロックにプラグインを追加します:)

[//]: # (   ```kotlin)

[//]: # (   ```)

[//]: # (   {src="snippets/deployment-ktor-plugin/build.gradle.kts" include-lines="1,4-5"})

[//]: # ()
[//]: # (2. [メインアプリケーションクラス]&#40;server-dependencies.xml#create-entry-point&#41; が設定されていることを確認します:)

[//]: # (   ```kotlin)

[//]: # (   ```)

[//]: # (   {src="snippets/deployment-ktor-plugin/build.gradle.kts" include-lines="7-9"})

[//]: # ()
[//]: # (## ネイティブ実行可能ファイルのビルドと実行 {id="build"})

[//]: # ()
[//]: # (Ktor プラグインによって提供される `buildNativeImage` タスクは、`build/native/nativeCompile` ディレクトリにアプリケーションのネイティブ実行可能ファイルを生成します。)

[//]: # (これを実行すると Ktor サーバーが起動し、デフォルトで `https://0.0.0.0:8080` で応答します。)