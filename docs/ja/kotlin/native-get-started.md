[//]: # (title: Kotlin/Native を使い始める)

このチュートリアルでは、Kotlin/Native アプリケーションの作成方法について学びます。ご自身に最適なツールを選択し、以下のいずれかを使用してアプリを作成してください。

* **[IDE](#in-ide)**: バージョン管理システムからプロジェクトテンプレートをクローンし、IntelliJ IDEA で利用できます。
* **[Gradle ビルドシステム](#using-gradle)**: 内部でどのように動作しているかをより深く理解するため、プロジェクト用のビルドファイルを手動で作成します。
* **[コマンドラインツール](#using-the-command-line-compiler)**: Kotlin の標準ディストリビューションの一部として提供されている Kotlin/Native コンパイラを使用し、コマンドラインツールで直接アプリを作成できます。

  コンソールでのコンパイルは簡単で分かりやすく思えるかもしれませんが、何百ものファイルやライブラリを抱える大規模なプロジェクトにはスケールしません。そのようなプロジェクトには、IDE またはビルドシステムを使用することをお勧めします。

Kotlin/Native を使用すると、Linux、macOS、Windows などの[さまざまなターゲット](native-target-support.md)向けにコンパイルできます。あるプラットフォームを使用して別のプラットフォーム向けにコンパイルするクロスプラットフォームコンパイルも可能ですが、このチュートリアルでは、コンパイルを実行しているプラットフォームと同じプラットフォームをターゲットにします。

> Mac を使用しており、macOS やその他の Apple ターゲット向けのアプリケーションを作成・実行したい場合は、事前に [Xcode Command Line Tools](https://developer.apple.com/download/) をインストールし、起動してライセンス条項に同意しておく必要があります。
>
{style="note"}

## IDE を使用する {id="in-ide"}

このセクションでは、IntelliJ IDEA を使用して Kotlin/Native アプリケーションを作成する方法について学びます。

### プロジェクトの作成 {id="create-the-project"}

1. 最新バージョンの [IntelliJ IDEA](https://www.jetbrains.com/idea/) をダウンロードしてインストールします。
2. IntelliJ IDEA で **File** | **New** | **Project from Version Control** を選択し、次の URL を使用して[プロジェクトテンプレート](https://github.com/Kotlin/kmp-native-wizard)をクローンします。

   ```none
   https://github.com/Kotlin/kmp-native-wizard
   ```   

3. プロジェクト依存関係のバージョンカタログである `gradle/libs.versions.toml` ファイルを開きます。Kotlin/Native アプリケーションを作成するには、Kotlin と同じバージョンの Kotlin Multiplatform Gradle プラグインが必要です。最新の Kotlin バージョンが使用されていることを確認してください。

   ```toml
   [versions]
   kotlin = "%kotlinVersion%"
   ```

4. 表示される案内に従って、Gradle ファイルを再読み込みします。

   ![Gradle の変更を読み込むボタン](load-gradle-changes.png){width=295}

これらの設定の詳細については、[Multiplatform Gradle DSL リファレンス](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html)を参照してください。

### アプリケーションのビルドと実行 {id="build-and-run-the-application"}

`src/nativeMain/kotlin/` ディレクトリにある `Main.kt` ファイルを開きます。

* `src` ディレクトリには Kotlin ソースファイルが含まれています。
* `Main.kt` ファイルには、[`println()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.io/println.html) 関数を使用して "Hello, Kotlin/Native!" を出力するコードが含まれています。

ガター（エディタ左端の行番号領域）にある緑色のアイコンをクリックしてコードを実行します。

![アプリケーションの実行](native-run-gutter.png){width=450}

IntelliJ IDEA は Gradle タスクを使用してコードを実行し、結果を **Run** タブに出力します。

![アプリケーションの出力](native-output-gutter-1.png){width=450}

初回実行後、IDE の上部に対応する実行構成（Run Configuration）が作成されます。

![Gradle 実行構成](native-run-config.png){width=500}

> IntelliJ IDEA Ultimate のサブスクリプションをお持ちのユーザーは、コンパイルされたネイティブ実行ファイルのデバッグを可能にし、インポートされた Kotlin/Native プロジェクトの実行構成を自動的に作成する [Native Debugging Support](https://plugins.jetbrains.com/plugin/12775-native-debugging-support) プラグインをインストールできます。

プロジェクトが自動的にビルドされるように [IntelliJ IDEA を設定](https://www.jetbrains.com/help/idea/compiling-applications.html#auto-build) することもできます。

1. **Settings | Build, Execution, Deployment | Compiler** に移動します。
2. **Compiler** ページで、**Build project automatically** を選択します。
3. 変更を適用します。

これで、クラスファイルに変更を加えたりファイルを保存（<shortcut>Ctrl + S</shortcut>/<shortcut>Cmd + S</shortcut>）したりすると、IntelliJ IDEA がプロジェクトのインクリメンタルビルドを自動的に実行するようになります。

### アプリケーションの更新 {id="update-the-application"}

アプリケーションに、入力された名前の文字数をカウントする機能を追加してみましょう。

1. `Main.kt` ファイルに入力を読み取るコードを追加します。[`readln()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.io/readln.html) 関数を使用して入力値を読み取り、`name` 変数に代入します。

   ```kotlin
   fun main() {
       // 入力値を読み取ります。
       println("Hello, enter your name:")
       val name = readln()
   }
   ```

2. このアプリを Gradle で実行するために、`build.gradle.kts` ファイルで使用する入力として `System.in` を指定し、Gradle の変更を再読み込みします。

   ```kotlin
   kotlin {
       //...
       targets.withType<KotlinNativeTarget>().configureEach {
           binaries {
               executable {
                   entryPoint = "main"
                   runTaskProvider?.configure { standardInput = System.`in` }
               }
           }
       }
       //...
   }
   ```
   {initial-collapse-state="collapsed" collapsible="true" collapsed-title="runTaskProvider?.configure { standardInput = System.`in` }"}

3. 空白文字を取り除き、文字数をカウントします。

   * [`replace()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/replace.html) 関数を使用して、名前の中の空白を取り除きます。
   * スコープ関数 [`let`](scope-functions.md#let) を使用して、オブジェクトのコンテキスト内で処理を実行します。
   * ドル記号 `$` を付け、波括弧で囲むことで（`${it.length}`）、[文字列テンプレート](strings.md#string-templates)を使用して名前の長さを文字列に挿入します。`it` は[ラムダパラメータ](coding-conventions.md#lambda-parameters)のデフォルト名です。

   ```kotlin
   fun main() {
       // 入力値を読み取ります。
       println("Hello, enter your name:")
       val name = readln()
       // 名前の文字数をカウントします。
       name.replace(" ", "").let {
           println("Your name contains ${it.length} letters")
       }
   }
   ```

4. アプリケーションを実行します。
5. 自分の名前を入力し、結果を確認します。

   ![アプリケーションの出力](native-output-gutter-2.png){width=500}

次に、名前の中の重複しない文字（ユニークな文字）のみをカウントしてみましょう。

1. `Main.kt` ファイルで、`String` に対する新しい[拡張関数](extensions.md#extension-functions) `.countDistinctCharacters()` を宣言します。

   * [`.lowercase()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/lowercase.html) 関数を使用して、名前を小文字に変換します。
   * [`toList()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/to-list.html) 関数を使用して、入力文字列を文字のリストに変換します。
   * [`distinct()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/distinct.html) 関数を使用して、名前の中の重複のない文字だけを抽出します。
   * [`count()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/count.html) 関数を使用して、重複のない文字の数をカウントします。

   ```kotlin
   fun String.countDistinctCharacters() = lowercase().toList().distinct().count()
   ```

2. `.countDistinctCharacters()` 関数を使用して、名前の中の重複しない文字数をカウントします。

   ```kotlin
   fun String.countDistinctCharacters() = lowercase().toList().distinct().count()

   fun main() {
       // 入力値を読み取ります。
       println("Hello, enter your name:")
       val name = readln()
       // 名前の文字数をカウントします。
       name.replace(" ", "").let {
           println("Your name contains ${it.length} letters")
           // 重複のない文字数を出力します。
           println("Your name contains ${it.countDistinctCharacters()} unique letters")
       }
   }
   ```

3. アプリケーションを実行します。
4. 自分の名前を入力し、結果を確認します。

   ![アプリケーションの出力](native-output-gutter-3.png){width=500}

## Gradle を使用する {id="using-gradle"}

このセクションでは、[Gradle](https://gradle.org) を使用して Kotlin/Native アプリケーションを手動で作成する方法について学びます。Gradle は Kotlin/Native および Kotlin Multiplatform プロジェクトのデフォルトのビルドシステムであり、Java や Android などの他のエコシステムでも広く使用されています。

Kotlin/Native プロジェクトをビルドする際、Kotlin Gradle プラグインは次のアーティファクトをダウンロードします。

* `konanc`、`cinterop`、`jsinterop` などのさまざまなツールを含むメインの Kotlin/Native バンドル。デフォルトでは、Kotlin/Native バンドルは通常の Gradle 依存関係として [Maven Central](https://repo1.maven.org/maven2/org/jetbrains/kotlin/kotlin-native-prebuilt/) リポジトリからダウンロードされます。
* `llvm` など、`konanc` 自体に必要な依存関係。これらはカスタムロジックを使用して JetBrains の CDN からダウンロードされます。

メインバンドルのダウンロード元は、Gradle ビルドスクリプトの `repositories {}` ブロックで変更できます。

### プロジェクトファイルの作成 {id="create-project-files"}

1. まず、互換性のあるバージョンの [Gradle](https://gradle.org/install/) をインストールします。利用可能な Gradle バージョンと Kotlin Gradle プラグイン（KGP）の互換性を確認するには、[互換性テーブル](gradle-configure-project.md#apply-the-plugin)を参照してください。
2. 空のプロジェクトディレクトリを作成します。その中に、以下の内容で `build.gradle(.kts)` ファイルを作成します。

   <tabs group="build-script">
   <tab title="Kotlin" group-key="kotlin">

   ```kotlin
   // build.gradle.kts
   import org.jetbrains.kotlin.gradle.plugin.mpp.KotlinNativeTarget

   plugins {
       kotlin("multiplatform") version "%kotlinVersion%"
   }

   repositories {
       // メインバンドルをダウンロードするソースを指定します
       // デフォルトでは Maven Central が使用されます
       mavenCentral()
   }

   kotlin {
       macosArm64()    // macOS の場合
       // linuxArm64() // Linux の場合
       // mingwX64()   // Windows の場合
   
       targets.withType<KotlinNativeTarget>().configureEach {
           binaries {
               executable()
           }
       }
   }

   tasks.withType<Wrapper> {
       gradleVersion = "%gradleVersion%"
       distributionType = Wrapper.DistributionType.BIN
   }
   ```

   </tab>
   <tab title="Groovy" group-key="groovy">

   ```groovy
   // build.gradle
   import org.jetbrains.kotlin.gradle.plugin.mpp.KotlinNativeTarget

   plugins {
       id 'org.jetbrains.kotlin.multiplatform' version '%kotlinVersion%'
   }

   repositories {
       // メインバンドルをダウンロードするソースを指定します
       // デフォルトでは Maven Central が使用されます
       mavenCentral()
   }

   kotlin {
       macosArm64()    // macOS の場合
       // linuxArm64() // Linux の場合
       // mingwX64()   // Windows の場合
   
       targets.withType(KotlinNativeTarget).configureEach {
           binaries {
               executable()
           }
       }
   }

   wrapper {
       gradleVersion = '%gradleVersion%'
       distributionType = 'BIN'
   }
   ```

   </tab>
   </tabs>

   コードをコンパイルするターゲットを定義するために、`macosArm64`、`iosArm64`、`linuxArm64`、`mingwX64` などのさまざまな[ターゲット名](native-target-support.md)を使用できます。ターゲット名は、プロジェクト内のソースパスやタスク名を生成するために使用されます。

3. プロジェクトディレクトリ内に空の `settings.gradle(.kts)` ファイルを作成します。
4. `src/nativeMain/kotlin` ディレクトリを作成し、その中に以下の内容で `hello.kt` ファイルを配置します。

   ```kotlin
   fun main() {
       println("Hello, Kotlin/Native!")
   }
   ```

慣例として、すべてのソースは `src/<プラットフォーム名>[Main|Test]/kotlin` ディレクトリに配置されます。ここで `Main` はソースコード用、`Test` はテスト用です。この場合、`<プラットフォーム名>` は `native` になります。

### プロジェクトのビルドと実行 {id="build-and-run-the-project"}

1. プロジェクトのルートディレクトリから、対象ターゲット向けの `<yourTargetName>Binaries` ビルドコマンドを実行します。例：

   ```bash
   ./gradlew macosArm64Binaries
   ```

   このコマンドを実行すると、`build/bin/<yourTargetName>` ディレクトリが作成され、その中に `debugExecutable` と `releaseExecutable` という 2 つのディレクトリが生成されます。これらには対応するバイナリファイルが含まれています。

   デフォルトでは、バイナリファイルの名前はプロジェクトディレクトリ名と同じになります。

2. プロジェクトを実行するには、対象ターゲット向けの `build/bin/<yourTargetName>/debugExecutable/<project_name>.kexe` コマンドを実行します。例：

   ```bash
   build/bin/macosArm64/DebugExecutable/hello.kexe
   ```

ターミナルに「Hello, Kotlin/Native!」と出力されます。

### IDE でプロジェクトを開く {id="open-the-project-in-ide"}

これで、Gradle をサポートする任意の IDE でプロジェクトを開くことができます。IntelliJ IDEA を使用する場合：

1. **File** | **Open** を選択します。
2. プロジェクトディレクトリを選択し、**Open** をクリックします。IntelliJ IDEA は、それが Kotlin/Native プロジェクトであるかどうかを自動的に検出します。

プロジェクトで問題が発生した場合、IntelliJ IDEA は **Build** タブにエラーメッセージを表示します。

## コマンドラインコンパイラを使用する {id="using-the-command-line-compiler"}

このセクションでは、コマンドラインツールで Kotlin コンパイラを使用して Kotlin/Native アプリケーションを作成する方法について学びます。

### コンパイラのダウンロードとインストール {id="download-and-install-the-compiler"}

コンパイラをインストールするには：

1. Kotlin の [GitHub リリース](%kotlinLatestUrl%)ページにアクセスし、**Assets** セクションまで下にスクロールします。
2. ファイル名に `kotlin-native` が含まれるファイルを探し、使用しているオペレーティングシステムに適したファイル（例: `kotlin-native-prebuilt-linux-x86_64-%kotlinVersion%.tar.gz`）をダウンロードします。
3. 任意のディレクトリにアーカイブを展開します。
4. シェルプロファイルを開き、コンパイラの `/bin` ディレクトリへのパスを `PATH` 環境変数に追加します。

   ```bash
   export PATH="/<path to the compiler>/kotlin-native/bin:$PATH"
   ```

> Kotlin/Native は、Java ランタイムや JVM を必要としないネイティブバイナリを生成します。ただし、コンパイラ自体を実行するには [JDK 17 以降](https://www.oracle.com/java/technologies/downloads/) が必要です。
>
{style="note"}

### プログラムの作成 {id="create-the-program"}

作業ディレクトリを選択し、`hello.kt` という名前のファイルを作成します。以下のコードを記述します。

```kotlin
fun main() {
    println("Hello, Kotlin/Native!")
}
```

### コンソールからコードをコンパイルする {id="compile-the-code-from-the-console"}

アプリケーションをコンパイルするには、ダウンロードしたコンパイラを使用して次のコマンドを実行します。

```bash
kotlinc-native hello.kt -o hello
```

`-o` オプションの値は出力ファイルの名前を指定するため、この呼び出しによって macOS および Linux では `hello.kexe` バイナリファイルが（Windows では `hello.exe` が）生成されます。

利用可能なすべてのオプションについては、[Kotlin コンパイラオプション](compiler-reference.md)を参照してください。

### プログラムの実行 {id="run-the-program"}

プログラムを実行するには、コマンドラインツールでバイナリファイルが含まれているディレクトリに移動し、次のコマンドを実行します。

<tabs>
<tab title="macOS and Linux">

```none
./hello.kexe
```

</tab>
<tab title="Windows">

```none
./hello.exe
```

</tab>
</tabs>

アプリケーションによって標準出力に「Hello, Kotlin/Native」が出力されます。

## 次のステップ {id="what-s-next"}

* ネイティブ HTTP クライアントの作成方法と C ライブラリとの相互運用について説明している[C interop と libcurl を使用したアプリの作成](native-app-with-c-and-libcurl.md)チュートリアルを完了してください。
* [実践的な Kotlin/Native プロジェクト用の Gradle ビルドスクリプトの作成方法](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html)について学びましょう。
* Gradle ビルドシステムの詳細については、[ドキュメント](gradle.md)をお読みください。