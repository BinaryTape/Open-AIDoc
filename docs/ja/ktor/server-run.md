[//]: # (title: 実行)

<show-structure for="chapter" depth="2"/>

<link-summary>
Ktorサーバーアプリケーションを実行する方法を学びます。
</link-summary>

Ktorサーバーアプリケーションを実行する際は、以下の特有事項を考慮してください:
* [サーバーの作成方法](server-create-and-configure.topic)によって、[パッケージ化されたKtorアプリケーション](#package)を実行する際にコマンドライン引数を渡してサーバーパラメーターをオーバーライドできるかどうかが決まります。
* [EngineMain](server-create-and-configure.topic#engine-main)を使用してサーバーを起動する場合、Gradle/Mavenビルドスクリプトでメインクラス名を指定する必要があります。
* アプリケーションを[サーブレットコンテナ](server-war.md)内で実行するには、特定のサーブレット設定が必要です。

このトピックでは、これらの設定に関する特有事項を確認し、IntelliJ IDEA内およびパッケージ化されたアプリケーションとしてKtorアプリケーションを実行する方法を説明します。

## 設定の特有事項 {id="specifics"}

### 設定: コード vs 設定ファイル {id="code-vs-config"}

Ktorアプリケーションの実行は、[サーバーの作成](server-create-and-configure.topic)に使用した方法（`embeddedServer` または `EngineMain`）に依存します:
* `embeddedServer` の場合、サーバーパラメーター（ホストアドレスやポートなど）はコード内で設定されるため、アプリケーションの実行時にこれらのパラメーターを変更することはできません。
* `EngineMain` の場合、Ktorは `HOCON` または `YAML` 形式の外部ファイルから設定を読み込みます。このアプローチを使用すると、コマンドラインから[パッケージ化されたアプリケーション](#package)を実行し、対応する[コマンドライン引数](server-configuration-file.topic#command-line)を渡すことで必要なサーバーパラメーターをオーバーライドできます。

### EngineMainの起動: GradleとMavenの特有事項 {id="gradle-maven"}

サーバーの作成に `EngineMain` を使用する場合、目的の[エンジン](server-engines.md)でサーバーを起動するための `main` 関数を指定する必要があります。
以下の[例](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/engine-main)は、Nettyエンジンでサーバーを実行するために使用される `main` 関数を示しています:

```kotlin
fun main(args: Array<String>): Unit = io.ktor.server.netty.EngineMain.main(args)
```

メイン関数内でエンジンを設定せずにGradle/Mavenを使用してKtorサーバーを実行するには、次のようにビルドスクリプトでメインクラス名を指定する必要があります:

<Tabs group="languages" id="main-class-set-engine-main">
<TabItem title="Gradle (Kotlin)" group-key="kotlin">

```kotlin
application {
    mainClass.set("io.ktor.server.netty.EngineMain")
}
```

</TabItem>
<TabItem title="Gradle (Groovy)" group-key="groovy">

```groovy
mainClassName = "io.ktor.server.netty.EngineMain"
```

</TabItem>
<TabItem title="Maven" group-key="maven">

```xml
<properties>
    <main.class>io.ktor.server.netty.EngineMain</main.class>
</properties>
```

</TabItem>
</Tabs>

### WARの特有事項 {id="war-specifics"}

Ktorでは、アプリケーション内で直接、希望するエンジン（Netty、Jetty、Tomcatなど）を使用して[サーバーを作成および起動](server-create-and-configure.topic)できます。この場合、アプリケーションがエンジン設定、接続、およびSSLオプションを制御します。

このアプローチとは対照的に、サーブレットコンテナがアプリケーションのライフサイクルと接続設定を制御する必要があります。Ktorは、アプリケーションの制御をサーブレットコンテナに委譲する特別な `ServletApplicationEngine` エンジンを提供しています。アプリケーションの設定方法については、[Warプラグインの設定](server-war.md#configure-war)を参照してください。

## アプリケーションの実行 {id="run"}
> 開発中にサーバーを再起動すると時間がかかる場合があります。Ktorでは、コードの変更時にアプリケーションクラスをリロードし、素早いフィードバックループを提供する[自動リロード (Auto-reload)](server-auto-reload.topic)を使用することで、この制限を克服できます。

### Gradle/Mavenを使用したアプリケーションの実行 {id="gradle-maven-run"}

GradleまたはMavenを使用してKtorアプリケーションを実行するには、対応するプラグインを使用します:
* Gradle用の [Application](server-packaging.md) プラグイン。[ネイティブサーバー](server-native.md)の場合は、[Kotlin Multiplatform](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.multiplatform) プラグインを使用します。
* Maven用の [Exec](https://www.mojohaus.org/exec-maven-plugin/) プラグイン。

> IntelliJ IDEAでKtorアプリケーションを実行する方法については、IntelliJ IDEAドキュメントの[Ktorアプリケーションの実行](https://www.jetbrains.com/help/idea/ktor.html#run_ktor_app)セクションを参照してください。

### パッケージ化されたアプリケーションの実行 {id="package"}

アプリケーションをデプロイする前に、[パッケージ化](server-deployment.md#packaging)セクションで説明されているいずれかの方法でパッケージ化する必要があります。
生成されたパッケージからKtorアプリケーションを実行する方法はパッケージの種類によって異なり、以下のようになります:
* fat JARにパッケージ化されたKtorサーバーを実行し、設定されたポートをオーバーライドするには、次のコマンドを実行します:
   ```Bash
   java -jar sample-app.jar -port=8080
   ```
* Gradleの [Application](server-packaging.md) プラグインを使用してパッケージ化されたアプリケーションを実行するには、対応する実行ファイルを実行します:

   <Tabs group="os">
   <TabItem title="Linux/macOS" group-key="unix">
   <code-block code="./ktor-sample"/>
   </TabItem>
   <TabItem title="Windows" group-key="windows">
   <code-block code="ktor-sample.bat"/>
   </TabItem>
   </Tabs>
  
* サーブレットKtorアプリケーションを実行するには、[Gretty](server-war.md#run) プラグインの `run` タスクを使用します。