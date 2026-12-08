[//]: # (title: Kotlinカスタムスクリプティング入門 – チュートリアル)

> Kotlinカスタムスクリプティングは[実験的（Experimental）](components-stability.md)です。いつでも廃止または変更される可能性があります。
> 評価目的でのみ使用してください。[YouTrack](https://kotl.in/issue)でのフィードバックをお待ちしています。
>
{style="warning"}

_Kotlinスクリプティング（Kotlin scripting）_は、事前のコンパイルや実行可能ファイルへのパッケージ化を行うことなく、Kotlinコードをスクリプトとして実行できるようにする技術です。

Kotlinスクリプティングの概要と例については、KotlinConf'19でのRodrigo Oliveiraによる講演「[Implementing the Gradle Kotlin DSL](https://youtu.be/OEFwnWxoazI?si=HdYnHvoN_gKC71xO/)」をご覧ください。

このチュートリアルでは、Mavenの依存関係を含む任意のKotlinコードを実行するKotlinスクリプティングプロジェクトを作成します。
次のようなスクリプトを実行できるようになります：

```kotlin
@file:Repository("https://repo1.maven.org/maven2/")
@file:DependsOn("org.jetbrains.kotlinx:kotlinx-html-jvm:%kotlinxHtmlVersion%")

import kotlinx.html.*
import kotlinx.html.stream.*
import kotlinx.html.attributes.*

val addressee = "World"

print(
    createHTML().html {
        body {
            h1 { +"Hello, $addressee!" }
        }
    }
)
```

指定されたMaven依存関係（この例では `kotlinx-html-jvm`）は、実行中に指定されたMavenリポジトリまたはローカルキャッシュから解決され、スクリプトの残りの部分で使用されます。

## プロジェクト構造 {id="project-structure"}

最小限のKotlinカスタムスクリプティングプロジェクトは、次の2つのパートで構成されます：

* _スクリプト定義（Script definition）_ – このスクリプトタイプがどのように認識、処理、コンパイル、実行されるべきかを定義するパラメーターと構成のセット。
* _スクリプティングホスト（Scripting host）_ – スクリプトのコンパイルと実行を処理し、実際にこのタイプのスクリプトを実行するアプリケーションまたはコンポーネント。

これらを考慮すると、プロジェクトを2つのモジュールに分割するのが最適です。

## 始める前に {id="before-you-start"}

最新バージョンの[IntelliJ IDEA](https://www.jetbrains.com/idea/download/)をダウンロードしてインストールしてください。

## プロジェクトの作成 {id="create-a-project"}

1. IntelliJ IDEAで、**File** | **New** | **Project** を選択します。
2. 左側のパネルで **New Project** を選択します。
3. 新しいプロジェクトの名前を入力し、必要に応じて場所を変更します。

   > **Create Git repository** チェックボックスを選択すると、新しいプロジェクトをバージョン管理下に置くことができます。これは後からいつでも行うことも可能です。
   >
   {style="tip"}

4. **Language** リストから **Kotlin** を選択します。
5. ビルドシステムに **Gradle** を選択します。
6. **JDK** リストから、プロジェクトで使用する [JDK](https://www.oracle.com/java/technologies/downloads/) を選択します。
   * JDKがコンピューターにインストールされているものの、IDEで定義されていない場合は、**Add JDK** を選択してJDKホームディレクトリのパスを指定します。
   * コンピューターに必要なJDKがない場合は、**Download JDK** を選択します。

7. **Gradle DSL** には、KotlinまたはGroovy言語を選択します。
8. **Create** をクリックします。

![カスタムKotlinスクリプティング用のルートプロジェクトを作成](script-deps-create-root-project.png){width=700}

## スクリプティングモジュールの追加 {id="add-scripting-modules"}

これで空のKotlin/JVM Gradleプロジェクトができました。必要なモジュールである「スクリプト定義」と「スクリプティングホスト」を追加します：

1. IntelliJ IDEAで、**File | New | Module** を選択します。
2. 左側のパネルで **New Module** を選択します。このモジュールがスクリプト定義になります。
3. 新しいモジュールの名前を入力し、必要に応じて場所を変更します。 
4. **Language** リストから **Java** を選択します。
5. ビルドスクリプトをKotlinで記述したい場合は、ビルドシステムに **Gradle** を、**Gradle DSL** に Kotlin を選択します。
6. モジュールの親（Parent）としてルートモジュールを選択します。
7. **Create** をクリックします。

   ![スクリプト定義モジュールの作成](script-deps-module-definition.png){width=700}

8. モジュールの `build.gradle(.kts)` ファイルで、Kotlin Gradleプラグインの `version` を削除します。これはすでにルートプロジェクトのビルドスクリプトに含まれています。

9. 前述のステップをもう一度繰り返し、スクリプティングホスト用のモジュールを作成します。

プロジェクトは次のような構造になります：

![カスタムスクリプティングプロジェクトの構造](script-deps-project-structure.png){width=300}

このようなプロジェクトの例やその他のKotlinスクリプティングのサンプルは、[kotlin-script-examples GitHubリポジトリ](https://github.com/Kotlin/kotlin-script-examples/tree/master/jvm/basic/jvm-maven-deps)にあります。

## スクリプト定義の作成 {id="create-a-script-definition"}

まず、スクリプトタイプを定義します。開発者がこのタイプのスクリプトに何を記述でき、それがどのように処理されるかを決めます。
このチュートリアルでは、スクリプト内での `@Repository` および `@DependsOn` アノテーションのサポートが含まれます。

1. スクリプト定義モジュールの `build.gradle(.kts)` の `dependencies` ブロックに、Kotlinスクリプティングコンポーネントへの依存関係を追加します。これらの依存関係によって、スクリプト定義に必要なAPIが提供されます：

   <tabs group="build-script">
   <tab title="Kotlin" group-key="kotlin">

   ```kotlin
   dependencies {
       implementation("org.jetbrains.kotlin:kotlin-scripting-common")
       implementation("org.jetbrains.kotlin:kotlin-scripting-jvm")
       implementation("org.jetbrains.kotlin:kotlin-scripting-dependencies")
       implementation("org.jetbrains.kotlin:kotlin-scripting-dependencies-maven")
       // この特定の定義には coroutines の依存関係が必要です
       implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%") 
   }
   ```

   </tab>
   <tab title="Groovy" group-key="groovy">

   ```groovy
   dependencies {
       implementation 'org.jetbrains.kotlin:kotlin-scripting-common'
       implementation 'org.jetbrains.kotlin:kotlin-scripting-jvm'
       implementation 'org.jetbrains.kotlin:kotlin-scripting-dependencies'
       implementation 'org.jetbrains.kotlin:kotlin-scripting-dependencies-maven'
       // この特定の定義には coroutines の依存関係が必要です
       implementation 'org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%'
   }
   ```

   </tab>
   </tabs>

2. モジュール内に `src/main/kotlin/` ディレクトリを作成し、Kotlinソースファイル（例: `scriptDef.kt`）を追加します。

3. `scriptDef.kt` 内にクラスを作成します。これはこのタイプのスクリプトのスーパークラスになるため、`abstract` または `open` として宣言します。

    ```kotlin
    // このタイプのスクリプト用の abstract（または open）スーパークラス
    abstract class ScriptWithMavenDeps
    ```

   このクラスは、後でスクリプト定義への参照としても機能します。

4. このクラスをスクリプト定義にするには、`@KotlinScript` アノテーションを付与します。アノテーションには2つのパラメーターを渡します：
   * `fileExtension` – このタイプのスクリプトのファイル拡張子を定義する、`.kts` で終わる文字列。
   * `compilationConfiguration` – `ScriptCompilationConfiguration` を継承し、このスクリプト定義のコンパイル詳細を定義するKotlinクラス。次のステップで作成します。

   ```kotlin
    // @KotlinScript アノテーションでスクリプト定義クラスを示します
    @KotlinScript(
        // スクリプトタイプのファイル拡張子
        fileExtension = "scriptwithdeps.kts",
        // スクリプトタイプのコンパイル構成
        compilationConfiguration = ScriptWithMavenDepsConfiguration::class
    )
    abstract class ScriptWithMavenDeps

    object ScriptWithMavenDepsConfiguration: ScriptCompilationConfiguration()
   ```
   
   > このチュートリアルでは、KotlinスクリプティングAPIの詳細な説明は省き、動作するコードのみを提供しています。
   > 詳細な説明付きの同様のコードは [GitHub](https://github.com/Kotlin/kotlin-script-examples/blob/master/jvm/basic/jvm-maven-deps/script/src/main/kotlin/org/jetbrains/kotlin/script/examples/jvm/resolve/maven/scriptDef.kt) で確認できます。
   > 
   {style="note"}

5. 以下のようにスクリプトコンパイル構成を定義します。

   ```kotlin
    object ScriptWithMavenDepsConfiguration : ScriptCompilationConfiguration(
        {
            // このタイプのすべてのスクリプトに対する暗黙的なインポート
            defaultImports(DependsOn::class, Repository::class)
            jvm {
                // コンテキストクラスローダーからクラスパス全体を抽出し、依存関係として使用
                dependenciesFromCurrentContext(wholeClasspath = true) 
            }
            // コールバック
            refineConfiguration {
                // 指定されたアノテーションを提供されたハンドラーで処理
                onAnnotations(DependsOn::class, Repository::class, handler = ::configureMavenDepsOnAnnotations)
            }
        }
    )
   ```

   `configureMavenDepsOnAnnotations` 関数は次のようになります：

   ```kotlin
    // コンパイルを動的に再構成するハンドラー
    fun configureMavenDepsOnAnnotations(context: ScriptConfigurationRefinementContext): ResultWithDiagnostics<ScriptCompilationConfiguration> {
        val annotations = context.collectedData?.get(ScriptCollectedData.collectedAnnotations)?.takeIf { it.isNotEmpty() }
            ?: return context.compilationConfiguration.asSuccess()
        return runBlocking {
            resolver.resolveFromScriptSourceAnnotations(annotations)
        }.onSuccess {
            context.compilationConfiguration.with { 
                dependencies.append(JvmDependency(it))
            }.asSuccess()
        }
    }
    
    private val resolver = CompoundDependenciesResolver(FileSystemDependenciesResolver(), MavenDependenciesResolver())
   ```

   完全なコードは[こちら](https://github.com/Kotlin/kotlin-script-examples/blob/master/jvm/basic/jvm-maven-deps/script/src/main/kotlin/org/jetbrains/kotlin/script/examples/jvm/resolve/maven/scriptDef.kt)で確認できます。

## スクリプティングホストの作成 {id="create-a-scripting-host"}

次のステップは、スクリプティングホスト（スクリプトの実行を処理するコンポーネント）の作成です。

1. スクリプティングホストモジュールの `build.gradle(.kts)` の `dependencies` ブロックに依存関係を追加します：
   * スクリプティングホストに必要なAPIを提供するKotlinスクリプティングコンポーネント
   * 先ほど作成したスクリプト定義モジュール

   <tabs group="build-script">
   <tab title="Kotlin" group-key="kotlin">

   ```kotlin
   dependencies {
       implementation("org.jetbrains.kotlin:kotlin-scripting-common")
       implementation("org.jetbrains.kotlin:kotlin-scripting-jvm")
       implementation("org.jetbrains.kotlin:kotlin-scripting-jvm-host")
       implementation(project(":script-definition")) // スクリプト定義モジュール
   }
   ```

   </tab>
   <tab title="Groovy" group-key="groovy">

   ```groovy
   dependencies {
       implementation 'org.jetbrains.kotlin:kotlin-scripting-common'
       implementation 'org.jetbrains.kotlin:kotlin-scripting-jvm'
       implementation 'org.jetbrains.kotlin:kotlin-scripting-jvm-host'
       implementation project(':script-definition') // スクリプト定義モジュール
   }
   ```

   </tab>
   </tabs>

2. モジュール内に `src/main/kotlin/` ディレクトリを作成し、Kotlinソースファイル（例: `host.kt`）を追加します。

3. アプリケーション用の `main` 関数を定義します。その関数本体で、引数が1つ（スクリプトファイルへのパス）であることを確認し、スクリプトを実行します。スクリプトの実行処理は、次のステップで別の関数 `evalFile` として定義するため、ここでは空のまま宣言しておきます。

   `main` は次のようになります：

   ```kotlin
    fun main(vararg args: String) {
        if (args.size != 1) {
            println("usage: <app> <script file>")
        } else {
            val scriptFile = File(args[0])
            println("Executing script $scriptFile")
            evalFile(scriptFile)
        }
    }
   ```

4. スクリプト評価（evaluation）関数を定義します。ここでスクリプト定義を使用します。型パラメーターとしてスクリプト定義クラスを指定し、`createJvmCompilationConfigurationFromTemplate` を呼び出して構成を取得します。その後、スクリプトコードとそのコンパイル構成を渡して `BasicJvmScriptingHost().eval` を呼び出します。`eval` は `ResultWithDiagnostics` のインスタンスを返すため、それを関数の戻り値の型として設定します。

   ```kotlin
    fun evalFile(scriptFile: File): ResultWithDiagnostics<EvaluationResult> {
        val compilationConfiguration = createJvmCompilationConfigurationFromTemplate<ScriptWithMavenDeps>()
        return BasicJvmScriptingHost().eval(scriptFile.toScriptSource(), compilationConfiguration, null)
    }
   ```

5. スクリプトの実行情報を出力するように `main` 関数を調整します：

   ```kotlin
    fun main(vararg args: String) {
        if (args.size != 1) {
            println("usage: <app> <script file>")
        } else {
            val scriptFile = File(args[0])
            println("Executing script $scriptFile")
            val res = evalFile(scriptFile)
            res.reports.forEach {
                if (it.severity > ScriptDiagnostic.Severity.DEBUG) {
                    println(" : ${it.message}" + if (it.exception == null) "" else ": ${it.exception}")
                }
            }
        }
    }
   ```

完全なコードは[こちら](https://github.com/Kotlin/kotlin-script-examples/blob/master/jvm/basic/jvm-maven-deps/host/src/main/kotlin/org/jetbrains/kotlin/script/examples/jvm/resolve/maven/host/host.kt)で確認できます。

## スクリプトの実行 {id="run-scripts"}

スクリプティングホストがどのように機能するかを確認するために、実行するスクリプトと実行構成（Run configuration）を準備します。

1. プロジェクトのルートディレクトリに、以下の内容で `html.scriptwithdeps.kts` ファイルを作成します：

   ```kotlin
   @file:Repository("https://repo1.maven.org/maven2/")
   @file:DependsOn("org.jetbrains.kotlinx:kotlinx-html-jvm:%kotlinxHtmlVersion%")

   import kotlinx.html.*; import kotlinx.html.stream.*; import kotlinx.html.attributes.*

   val addressee = "World"

   print(
       createHTML().html {
           body {
               h1 { +"Hello, $addressee!" }
           }
       }
   )
   ```

   このスクリプトは、`@DependsOn` アノテーションの引数で参照されている `kotlinx-html-jvm` ライブラリの関数を使用しています。

2. スクリプティングホストを起動してこのファイルを実行する実行構成を作成します：
   1. `host.kt` を開き、`main` 関数に移動します。左側のガター（gutter）に **Run** アイコンが表示されています。
   2. ガターアイコンを右クリックし、**Modify Run Configuration** を選択します。
   3. **Create Run Configuration** ダイアログで、**Program arguments** にスクリプトファイル名を追加し、**OK** をクリックします。
   
      ![スクリプティングホストの実行構成](script-deps-run-config.png){width=800}

3. 作成した実行構成を実行します。

スクリプトが実行され、指定されたリポジトリから `kotlinx-html-jvm` への依存関係が解決され、その関数の呼び出し結果が出力されるのが確認できます：

```text
<html>
  <body>
    <h1>Hello, World!</h1>
  </body>
</html>
```

初回実行時は、依存関係の解決に少し時間がかかる場合があります。ダウンロードされた依存関係がローカルMavenリポジトリで使用されるため、2回目以降の実行はずっと速く完了します。

## 次のステップ {id="what-s-next"}

シンプルなKotlinスクリプティングプロジェクトを作成したら、このトピックに関する詳細情報を確認してみましょう：
* [Kotlin scripting KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/scripting-support.md) を読む
* その他の [Kotlinスクリプティングのサンプル](https://github.com/Kotlin/kotlin-script-examples) を確認する
* Rodrigo Oliveiraによる講演「[Implementing the Gradle Kotlin DSL](https://youtu.be/OEFwnWxoazI?si=HdYnHvoN_gKC71xO/)」を視聴する