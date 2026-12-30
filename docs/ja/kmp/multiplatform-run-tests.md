[//]: # (title: マルチプラットフォームアプリのテスト – チュートリアル)

<secondary-label ref="IntelliJ IDEA"/>
<secondary-label ref="Android Studio"/>

<tldr>
<p>このチュートリアルではIntelliJ IDEAを使用しますが、Android Studioでも同様に進めることができます。両方のIDEで同じコア機能とKotlin Multiplatformサポートが共有されています。</p>
</tldr>

このチュートリアルでは、Kotlin Multiplatformプロジェクトでテストを作成、設定、実行する方法を学びます。

マルチプラットフォームプロジェクトのテストは、大きく2つのカテゴリに分かれます。

* **共通コード用のテスト:** [`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) ライブラリを使用して一度記述すれば、プラットフォーム固有のテストランナーを使用してすべてのターゲットで実行されます。
* **プラットフォーム固有コード用のテスト:** プラットフォーム固有のロジックをテストし、Android上のJUnitなど、プラットフォームのテストフレームワークのAPIを使用できます。

このページでは、まずシンプルなプロジェクトで共通コード用のユニットテストのセットアップ、作成、実行を行います。
その後、AndroidおよびiOS向けのプラットフォーム固有コードとテストを追加します。

> このチュートリアルでは、以下に精通していることを前提としています:
>
> * Kotlin Multiplatformプロジェクトの構成。よくわからない場合は、まず[AndroidアプリケーションをiOSで動作させる](multiplatform-upgrade-app.md)チュートリアルを完了してください。
> * [JUnit](https://junit.org/)などのユニットテストフレームワークの基本。
>
{style="tip"}

## シンプルなマルチプラットフォームプロジェクトのテスト {id="test-a-simple-multiplatform-project"}

### プロジェクトの作成 {id="create-a-project"}

1. [クイックスタート](quickstart.md)で、[Kotlin Multiplatform開発用の環境をセットアップする](quickstart.md#set-up-the-environment)手順を完了します。
2. IntelliJ IDEAで、**File** | **New** | **Project** を選択します。
3. 左側のパネルで **Kotlin Multiplatform** を選択します。
4. **New Project** ウィンドウで以下の項目を入力します:

    * **Name**: KMP testing
    * **Project ID**: kmp.project.testing

5. **Android** ターゲットを選択します。
   macOSで開発している場合は、**iOS** も選択し、**Share UI** オプションを選択します。
6. **Include tests** のチェックを外し、**Create** をクリックします。

   ![シンプルなマルチプラットフォームプロジェクトの作成](create-test-multiplatform-project.png){width=800}

ウィザードは、Compose Multiplatform UIを含む共有コードを `shared` モジュールに配置します。
このチュートリアルのすべてのコードとテストはこのモジュールに追加します。

### コードの記述 {id="write-code"}

1. `shared/src/commonMain/kotlin` ディレクトリに、新しい `common.example.search` パッケージを作成します。
2. このパッケージ内に、以下の関数を含む `Grep.kt` ファイルを作成します:

    ```kotlin
    fun grep(lines: List<String>, pattern: String, action: (String) -> Unit) {
        val regex = pattern.toRegex()
        lines.filter(regex::containsMatchIn)
            .forEach(action)
    }
    ```

この関数は [UNIXの `grep` コマンド](https://en.wikipedia.org/wiki/Grep) に似ています。
テキストの行のリスト、正規表現として使用されるパターン、およびパターンに一致する各行に対して呼び出される関数を受け取ります。

### テストの追加 {id="add-tests"}

共通コードをテストするには、[`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) ライブラリを依存関係として持つ `commonTest` ソースセットが必要です。

1. `shared/build.gradle.kts` ファイルで、`commonTest` ソースセットに `kotlin.test` の依存関係が含まれていることを確認します:

    ```kotlin
    kotlin {
        //...
        sourceSets {
            //...
            commonTest.dependencies {
                implementation(libs.kotlin.test)
            }
        }
    }
    ```

   ウィザードは、**Include tests** オプションのチェックを外した場合でも、この依存関係を追加します。

2. `commonTest` ソースセット用のディレクトリを作成します:

    1. `shared/src` ディレクトリを右クリックし、**New | Directory** を選択します。IDEに候補のリストが表示されます。
    2. `commonTest/kotlin` パスを入力し始めて候補を絞り込み、リストからそれを選択します:

       ![共通テストディレクトリの作成](create-common-test-dir.png){width=350}

3. `commonTest/kotlin` ディレクトリに、新しい `common.example.search` パッケージを作成します。
4. このパッケージ内に、以下のユニットテストを含む `GrepTest.kt` ファイルを作成します:

    ```kotlin
    import kotlin.test.Test
    import kotlin.test.assertContains
    import kotlin.test.assertEquals
    
    class GrepTest {
        companion object {
            val sampleData = listOf(
                "123 abc",
                "abc 123",
                "123 ABC",
                "ABC 123"
            )
        }
    
        @Test
        fun shouldFindMatches() {
            val results = mutableListOf<String>()
            grep(sampleData, "[a-z]+") {
                results.add(it)
            }
    
            assertEquals(2, results.size)
            for (result in results) {
                assertContains(result, "abc")
            }
        }
    }
    ```

    インポートされたアノテーションとアサーションは、プラットフォームやフレームワークに固有のものではありません。
    テストを実行すると、プラットフォーム固有のフレームワークが互換性のあるテストランナーを提供します。

#### kotlin.test APIの確認 {initial-collapse-state="collapsed" collapsible="true" id="explore-the-kotlin-test-api"}

[`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) ライブラリは、プラットフォームに依存しないテスト用のアノテーションとアサーションを提供します。
`Test` などのアノテーションは、選択されたフレームワークのアノテーションまたはそれに最も近い同等物にマッピングされます。

アサーションは、[`Asserter` インターフェース](https://kotlinlang.org/api/latest/kotlin.test/kotlin.test/-asserter/) の実装を介して実行されます。
このインターフェースは、テストで一般的に実行される検証を定義しています。
APIにはデフォルト実装がありますが、通常はフレームワーク固有の実装が使用されます。

例えば、JVM上ではJUnit 4、JUnit 5、TestNGフレームワークがサポートされています。
Androidのローカルテストでは、`assertEquals()` の呼び出しは `asserter.assertEquals()` の呼び出しとなり、ここで `asserter` オブジェクトは `JUnit4Asserter` のインスタンスになります。
iOSのテストでは、Kotlin/Nativeテストランナーとともに `Asserter` 型のデフォルト実装が使用されます。

### テストの実行 {id="run-tests"}

IDEでテストを実行するには、次のいずれかの方法を使用します:

* `shouldFindMatches()` 関数または `GrepTest` クラスの横にあるガターの **Run** アイコンをクリックする。
* `GrepTest.kt` ファイルを右クリックして **Run** を選択する。
* テスト内にキャレットを置き、<shortcut>⌃ ⇧ F10</shortcut> / <shortcut>Ctrl+Shift+F10</shortcut> を押す。

IDEは、テストを実行するターゲットの選択を求めます:

![テストタスクの実行](run-test-tasks.png){width=300}

* **android (local)** の場合、テストはJUnit 4ランナーを使用して、お使いのコンピューターのJVM上でAndroidローカルテストとして実行されます。
* **iosSimulatorArm64** の場合、Kotlinコンパイラがテストアノテーションを検出し、_テストバイナリ_ を作成します。
  Kotlin/NativeテストランナーがこのバイナリをiOSシミュレータ上で実行します。

以下は、成功したテスト実行の出力例です:

![テスト出力](run-test-results.png){width=700}

Gradleを使用して単一ターゲットのテストを実行することもできます:

```shell
# Android local tests
./gradlew :shared:testAndroidHostTest
# iOS simulator tests
./gradlew :shared:iosSimulatorArm64Test
```

一部のテストのみを実行するには、`--tests` オプションにテストクラスまたはパターンを追加します（例: `--tests "common.example.search.GrepTest"`）。

## プラットフォーム固有のコードとテストの追加 {id="add-platform-specific-code-and-tests"}

### 共通コードのテストの記述 {id="write-tests-for-common-code"}

このセクションでは、コードが実行されているプラットフォームの詳細を保持する `CurrentRuntime` クラスを作成してテストします。
例えば、JVM上で実行されるAndroidローカルテストでは、名前に `OpenJDK`、バージョンに `21.0` が保持されます。

1. `shared/src/commonMain/kotlin` ディレクトリに、新しい `org.kmp.testing` パッケージを作成します。
2. このパッケージ内に、以下の実装を含む `CurrentRuntime.kt` ファイルを作成します:

    ```kotlin
    class CurrentRuntime(val name: String, rawVersion: String?) {
        companion object {
            val versionRegex = Regex("^[0-9]+(\\.[0-9]+)?")
        }
    
        val version = parseVersion(rawVersion)
    
        override fun toString() = "$name version $version"
        
        // `CurrentRuntime` keeps only the number at the start of the version string. 
        // If there is no number, the version is `unknown`.
        private fun parseVersion(rawVersion: String?): String {
            val result = rawVersion?.let { versionRegex.find(it) }
            return result?.value ?: "unknown"
        }
    }
    ```

3. `shared/src/commonTest/kotlin` ディレクトリに、新しい `org.kmp.testing` パッケージを作成します。
4. このパッケージ内に、以下のプラットフォームおよびフレームワークに依存しないテストを含む `CurrentRuntimeTest.kt` ファイルを作成します:

    ```kotlin
    import kotlin.test.Test
    import kotlin.test.assertEquals

    class CurrentRuntimeTest {
        @Test
        fun shouldDisplayDetails() {
            val runtime = CurrentRuntime("MyRuntime", "1.1")
            assertEquals("MyRuntime version 1.1", runtime.toString())
        }
    
        @Test
        fun shouldHandleNullVersion() {
            val runtime = CurrentRuntime("MyRuntime", null)
            assertEquals("MyRuntime version unknown", runtime.toString())
        }
    
        @Test
        fun shouldParseNumberFromVersionString() {
            val runtime = CurrentRuntime("MyRuntime", "1.2 Alpha Experimental")
            assertEquals("MyRuntime version 1.2", runtime.toString())
        }
    
        @Test
        fun shouldHandleMissingVersion() {
            val runtime = CurrentRuntime("MyRuntime", "Alpha Experimental")
            assertEquals("MyRuntime version unknown", runtime.toString())
        }
    }
    ```

これらのテストを実行するには、[前述のいずれかの方法](#run-tests)を使用します。

### プラットフォーム固有のテストの追加 {id="add-platform-specific-tests"}

> このチュートリアルでは、簡潔にするために[expectedとactualの宣言](multiplatform-connect-to-apis.md)を使用しています。
> より複雑なコードでは、代わりにインターフェースとファクトリ関数を使用してください。
>
{style="note"}

各プラットフォームで `CurrentRuntime` のインスタンスを作成するには、共通の `CurrentRuntime.kt` ファイルに以下の宣言を追加します:

```kotlin
expect fun determineCurrentRuntime(): CurrentRuntime
```

各ターゲットには、この関数の `actual` 実装が必要です。
そうでない場合、ビルドは失敗します。
次のステップでは、AndroidおよびiOS向けの実装とそのテストを追加します。

#### Android向け {id="for-android"}

1. `shared/build.gradle.kts` ファイルで、`kotlin.android {}` ブロックが `withHostTest {}` でローカルテストを有効にしていることを確認します:

   ```kotlin
   kotlin {
       android {
           //...
           withHostTest {
               isIncludeAndroidResources = true
           }
       }
   }
   ```

   Kotlin Multiplatformウィザードは、デフォルトでこの設定を追加します。
    
2. `shared/src/androidMain/kotlin` ディレクトリに、新しい `org.kmp.testing` パッケージを作成します。
3. このパッケージ内に、`determineCurrentRuntime()` 関数のactual実装を含む `AndroidRuntime.kt` ファイルを作成します:

    ```kotlin
    actual fun determineCurrentRuntime(): CurrentRuntime {
        val name = System.getProperty("java.vm.name") ?: "Android"
    
        val version = System.getProperty("java.version")
    
        return CurrentRuntime(name, version)
    }
    ```

4. `androidHostTest` ソースセット用のディレクトリを作成します:
 
   1. `shared/src` ディレクトリを右クリックし、**New | Directory** を選択します。IDEに候補のリストが表示されます。
   2. `androidHostTest/kotlin` パスを入力し始めて候補を絞り込み、リストからそれを選択します:

      ![Androidテストディレクトリの作成](create-android-test-dir.png){width=350}

5. `androidHostTest/kotlin` ディレクトリに、新しい `org.kmp.testing` パッケージを作成します。
6. このパッケージ内に、以下のAndroidテストを含む `AndroidRuntimeTest.kt` ファイルを作成します:

    ```kotlin
    import kotlin.test.Test
    import kotlin.test.assertContains
    import kotlin.test.assertEquals
    
    class AndroidRuntimeTest {
        @Test
        fun shouldDetectAndroid() {
            val runtime = determineCurrentRuntime()
            assertContains(runtime.name, "OpenJDK")
            assertEquals("21.0", runtime.version)
        }
    }
    ```

   このテストはGradleを実行するJVMを想定しています。ウィザードは `gradle/gradle-daemon-jvm.properties` ファイルでGradle用にJDK 21を設定します。
   異なるJDKを使用している場合、テストは失敗します。期待される値をお使いのJVMの名前とバージョンに置き換えるか、まずテストを実行してテスト失敗がどのように報告されるかを確認してください。

`androidHostTest` ソースセット内のAndroidテストは_ローカルテスト_であり、Androidデバイス上ではなく、お使いのコンピューターのJVM上で実行されることを意味します。
そのため、テストはAndroidではなくOpenJDKを検出します。
実機やエミュレータ上で実行されるテストは_インストゥルメンテッドテスト_と呼ばれ、`androidDeviceTest` ソースセットを使用します。
そのセットアップ方法については、[Compose Multiplatform UIのテスト](compose-test.md#add-the-testing-library-to-dependencies)の例および[Androidドキュメント](https://developer.android.com/studio/test/test-in-android-studio)を参照してください。

#### iOS向け {id="for-ios"}

> iOSテストを実行するには、XcodeがインストールされたmacOSデバイスが必要です。
>
{style="note"}

1. `shared/src/iosMain/kotlin` ディレクトリに、新しい `org.kmp.testing` パッケージを作成します。
2. このパッケージ内に、`determineCurrentRuntime()` 関数のactual実装を含む `IOSRuntime.kt` ファイルを作成します:

    ```kotlin
    import kotlin.experimental.ExperimentalNativeApi
    import kotlin.native.Platform
    
    @OptIn(ExperimentalNativeApi::class)
    actual fun determineCurrentRuntime(): CurrentRuntime {
        val name = Platform.osFamily.name.lowercase()
        return CurrentRuntime(name, null)
    }
    ```

3. `iosTest` ソースセット用のディレクトリを作成します:
   
   1. `shared/src` ディレクトリを右クリックし、**New | Directory** を選択します。IDEに候補のリストが表示されます。
   2. `iosTest/kotlin` パスを入力し始めて候補を絞り込み、リストからそれを選択します。

4. `iosTest/kotlin` ディレクトリに、新しい `org.kmp.testing` パッケージを作成します。
5. このパッケージ内に、以下のiOSテストを含む `IOSRuntimeTest.kt` ファイルを作成します:

    ```kotlin 
    import kotlin.test.Test
    import kotlin.test.assertEquals
    
    class IOSRuntimeTest {
        @Test
        fun shouldDetectOS() {
            val runtime = determineCurrentRuntime()
            assertEquals("ios", runtime.name)
            assertEquals("unknown", runtime.version)
        }
    }
    ```

### 複数のテストの実行とレポートの分析 {id="run-multiple-tests-and-analyze-reports"}

これでプロジェクトには、共通、Android、およびiOSのコードとテストが含まれるようになりました。
`shared` モジュールの構造は次のようになります:

![プロジェクト全体の構造](code-and-test-structure.png){width=300}

プロジェクト内のすべてのテストを対応するテストランナーで実行するには、`allTests` Gradleタスクを実行します。IDEのGradleツールウィンドウで **KMPtesting | Tasks | verification | allTests** をダブルクリックします。

![Gradleテストタスク](gradle-alltests.png){width=700}

ターミナルで `allTests` タスクを実行することもできます:

```shell
./gradlew allTests
```

Gradleは `shared/build/reports/tests` ディレクトリにHTML形式のテストレポートを生成します:

![マルチプラットフォームテストのHTMLレポート](shared-tests-folder-reports.png){width=300}

* `allTests/index.html` には、AndroidローカルテストとiOSシミュレータテストの結果が統合されています。
* `testAndroidHostTest` と `iosSimulatorArm64Test` には、各ターゲットのレポートが含まれています。

共通テストは各ターゲットで実行されるため、統合レポートでは各ターゲットのタブに共通テストが一覧表示されます:

![マルチプラットフォームテストのHTMLレポート画面](multiplatform-test-report.png){width=700}

## マルチプラットフォームプロジェクトをテストする際の推奨事項 {id="recommendations-for-testing-multiplatform-projects"}

マルチプラットフォームプロジェクトでテストを扱う際は、以下の推奨事項に従ってください:

* 共通テストでは、[`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) などのマルチプラットフォーム対応ライブラリのみを使用してください。
  それらの依存関係を `commonTest` ソースセットに追加します。
* `kotlin.test` APIの `Asserter` 型は、アサーション関数を通じて間接的にのみ使用してください。
  `Asserter` インスタンスは可視ですが、テスト内で直接使用するようには設計されていません。
* テストライブラリのAPIの範囲内にとどめてください。
  コンパイラとIDEは、共通テストでフレームワーク固有の機能が使用されるのを防ぎます。
* 共通テストを実行するフレームワークはターゲットによって異なります。
  環境が正しくセットアップされていることを確認するために、サポートしている各ターゲットで共通テストを実行してください。
* プラットフォーム固有のテストでは、アノテーションや拡張機能など、プラットフォームのフレームワークの機能を使用できます。
* テストはIDEから実行することも、Gradleタスクを使用して実行することもできます。GradleはHTMLテストレポートを自動的に生成します。

## 次のステップ {id="what-s-next"}

* [Compose Multiplatform UIテストAPI](compose-test.md)を使用して、共有UIをテストします。
  `commonTest` 内のUIテストはAndroidローカルテストとしても実行され、これには [Robolectric](compose-test.md#run-common-ui-tests-as-android-local-tests) が必要です。
  JUnitルールを使用してデスクトップ上でUIをテストする方法については、[JUnitを使用したCompose Multiplatform UIのテスト](compose-desktop-ui-testing.md)を参照してください。
* プロジェクトの[ローカライゼーションをテストする](compose-localization-tests.md)方法を学びます。
* [マルチプラットフォームプロジェクトの構造を理解する](multiplatform-discover-project.md#integration-with-tests)で、マルチプラットフォームプロジェクトのレイアウトを確認します。
* 他のマルチプラットフォームテストフレームワークを試す:
  * [TestBalloon](https://infix-de.github.io/testBalloon/latest/): すべてのKotlin Multiplatformターゲット、[Kotlin Power Assert](https://kotlinlang.org/docs/power-assert.html)、およびその他のアサーションライブラリをサポートしています。
  * [Kotest](https://kotest.io/): さまざまなスタイルでテストを記述でき、[データ駆動テスト](https://kotest.io/docs/framework/datatesting/data-driven-testing.html)や[プロパティベーステスト](https://kotest.io/docs/proptest/property-based-testing.html)をサポートしています。