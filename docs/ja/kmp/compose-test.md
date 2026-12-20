[//]: # (title: Compose Multiplatform UI のテスト)

Compose Multiplatform における UI テストでは、Jetpack Compose テスト API と同じファインダー（finder）、アサーション（assertion）、アクション（action）、およびマッチャー（matcher）を使用します。
これらに詳しくない場合は、Jetpack Compose ガイドの [Compose レイアウトのテスト](https://developer.android.com/jetpack/compose/testing) の記事を参照してください。

> この API は[実験的（Experimental）](supported-platforms.md#compose-multiplatform-ui-framework-stability-levels)です。
> 将来変更される可能性があります。
>
{style="warning"}

## Compose Multiplatform のテストと Jetpack Compose の違い {id="how-compose-multiplatform-testing-is-different-from-jetpack-compose"}

Compose Multiplatform の共通テスト API は、JUnit の `TestRule` クラスに依存しません。
代わりに、`androidx.compose.ui.test.v2` パッケージの `runComposeUiTest()` 関数を呼び出し、`ComposeUiTest` レシーバー上でテスト関数を呼び出します。

ただし、[デスクトップターゲット](compose-desktop-ui-testing.md)向けには JUnit ベースの API も利用可能です。

> `androidx.compose.ui.test.v2` パッケージには、`runComposeUiTest()` など、テスト環境をセットアップする関数の新バージョンが含まれています。
> `androidx.compose.ui.test` パッケージにあるそれらの以前のバージョンは非推奨（deprecated）となっています。
> 
> ファインダー、アサーション、アクション、およびその他のテスト API については、通常の `androidx.compose.ui.test` パッケージを使用してください。
> 
> 既存のテストを移行するには、[Compose UI テスト v2 への移行](#migrate-to-compose-ui-tests-v2)を参照してください。
>
{style="note"}

## Compose Multiplatform でテストを作成して実行する {id="write-and-run-tests-with-compose-multiplatform"}

まず、テスト用のソースセットと必要な依存関係をモジュールに追加します。
その後、サンプルのテストを作成して実行します。

### テストソースセットの作成 {id="create-the-test-source-set"}

具体的な例を示すため、このページの手順では、共有コードが `shared` モジュールにある、すべてのプラットフォームで Compose Multiplatform UI を使用するプロジェクト向けに [Kotlin Multiplatform ウィザード](https://kmp.jetbrains.com/)で生成されたプロジェクト構造に従っています。
プロジェクト内の一部のプラットフォームでネイティブ UI を使用している場合、ウィザードは共有 Compose コードを `sharedUI` モジュールに配置します。

ウィザードで **Include tests** オプションを選択すると、サンプルテストを含む `*Test` ソースセットが生成されます。
`*Test` ソースセットがない場合は、`shared/src/commonTest/kotlin` ディレクトリを作成してください。

### 依存関係にテストライブラリを追加する {id="add-the-testing-library-to-dependencies"}

> モジュール名が異なる場合（例: `sharedUI`）、パスおよびコマンド内の `shared` をお使いのモジュール名に置き換えてください。
>
{style="note"}

モジュールへの依存関係を追加します。

1. `gradle/libs.versions.toml` ファイルの `[libraries]` セクションにライブラリを追加します。

   ```toml
   [libraries]
   compose-uiTest = { module = "org.jetbrains.compose.ui:ui-test", version.ref = "composeMultiplatform" }
   ```

2. `shared/build.gradle.kts` ファイルで、`commonTest` ソースセットの依存関係にライブラリを追加します。

   ```kotlin
   kotlin {
       // ...
       sourceSets {
           commonTest.dependencies {
               // ...
               implementation(libs.compose.uiTest)
           }
       }
   }
   ```

Android エミュレータまたは実機でインストルメンテーションテストを実行するには、次の変更を行います。

1. `shared/build.gradle.kts` ファイルで、`kotlin.android {}` ブロックが次のようになっていることを確認します。
   * インストルメンテーションテストのソースセットが共通テストのソースセットに依存するように構成されている。
   * Android テストインストルメンテーションランナーを設定している。
   
   Kotlin Multiplatform ウィザードは、デフォルトでこの構成を生成します。

   ```kotlin
   kotlin {
       // ...
       android {
           // ...
           withDeviceTestBuilder {
               sourceSetTreeName = "test"
           }.configure {
               instrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
           }
       }
   }
   ```

2. `gradle/libs.versions.toml` ファイルに、テストが UI を表示するために使用するアクティビティを宣言しているライブラリを追加します。

   ```toml
   [versions]
   androidx-compose = "%androidx.compose%"

   [libraries]
   androidx-compose-uiTestManifest = { module = "androidx.compose.ui:ui-test-manifest", version.ref = "androidx-compose" }
   ```

3. `shared/build.gradle.kts` ファイルで、`androidDeviceTest` ソースセットの依存関係を追加します。
   Kotlin Multiplatform ウィザードは、デフォルトでバージョンカタログおよびソースセットに `androidx-testRunner` ライブラリを追加します。

   ```kotlin
   kotlin {
       // ...
       sourceSets {
           getByName("androidDeviceTest").dependencies {
               // デバイス上でテストを実行
               implementation(libs.androidx.testRunner)
               // テストが UI を表示するために使用するアクティビティを宣言
               implementation(libs.androidx.compose.uiTestManifest)
           }
       }
   }
   ```

ビルドファイルを変更したら、メインメニューから **Build | Sync Project with Gradle Files** を選択するか、ビルドスクリプトエディタの Gradle リフレッシュボタンをクリックします。

これで、Compose Multiplatform UI の共通テストを作成して実行する準備が整いました。

### 共通 UI テストの作成と実行 {id="write-and-run-common-ui-tests"}

`shared/src/commonTest/kotlin/<package>` ディレクトリに `ExampleTest.kt` という名前のファイルを作成し、次のコードをコピーします。

```kotlin
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.v2.runComposeUiTest
import kotlin.test.Test

class ExampleTest {

    @Test
    fun myTest() = runComposeUiTest {
        // API 呼び出しを実演するためのサンプル UI を宣言
        //
        // プロジェクトのコードをテストするには、独自の宣言に置き換えてください
        setContent {
            var text by remember { mutableStateOf("Hello") }
            Text(
                text = text,
                modifier = Modifier.testTag("text")
            )
            Button(
                onClick = { text = "Compose" },
                modifier = Modifier.testTag("button")
            ) {
                Text("Click me")
            }
        }

        // Compose Multiplatform テスト API のアサーションとアクションを使用して、宣言された UI をテスト
        onNodeWithTag("text").assertTextEquals("Hello")
        onNodeWithTag("button").performClick()
        onNodeWithTag("text").assertTextEquals("Compose")
    }
}
```

テストを実行するには:

<Tabs>
<TabItem title="iOS Simulator">

次のいずれかのオプションを使用します。
* IntelliJ IDEA で、`myTest()` 関数の横にあるガター（gutter）の緑色の実行アイコンをクリックし、**Run | ExampleTest.myTest** を選択して、ポップアップでテスト対象の iOS ターゲットを選択します。
* ターミナルで次のコマンドを実行します。

   ```shell
   ./gradlew :shared:iosSimulatorArm64Test
   ```

</TabItem>
<TabItem title="Android Emulator">

ターミナルで次のコマンドを実行します。

```shell
./gradlew :shared:connectedAndroidTest
```

ガターの実行アイコンの **android (local)** オプションは Android ローカルテストを開始します。これを使用するには、[Robolectric をセットアップ](#run-common-ui-tests-as-android-local-tests)してください。

</TabItem>
<TabItem title="Desktop">

次のいずれかのオプションを使用します。
* IntelliJ IDEA で、`myTest()` 関数の横にあるガターの緑色の実行アイコンをクリックし、**Run | ExampleTest.myTest** を選択して、ポップアップで JVM ターゲットを選択します。
* ターミナルで次のコマンドを実行します。

   ```shell
   ./gradlew :shared:jvmTest
   ```

</TabItem>
<TabItem title="Web (headless browser)">

ターミナルで次のいずれかのコマンドを実行します。

* Wasm ターゲットの場合:

   ```shell
   ./gradlew :shared:wasmJsTest
   ```

* JS ターゲットの場合:

   ```shell
   ./gradlew :shared:jsTest
   ```

</TabItem>
</Tabs>

### 共通 UI テストを Android ローカルテストとして実行する {id="run-common-ui-tests-as-android-local-tests"}

Android ローカルテストは JVM 上で実行されるため、Android フレームワークを提供するために [Robolectric](https://robolectric.org/) が必要です。

Robolectric には `@RunWith(RobolectricTestRunner::class)` アノテーションが必要ですが、これは共通コードでは利用できません。
Android でのみ適用するには、プラットフォーム固有の実装を持つテスト用のベースクラスを宣言します。

1. `gradle/libs.versions.toml` ファイルに Robolectric を追加します。

   ```toml
   [versions]
   robolectric = "4.18.1"

   [libraries]
   robolectric = { module = "org.robolectric:robolectric", version.ref = "robolectric" }
   ```

   インストルメンテーションテストをまだセットアップしていない場合は、[対応する依存関係も追加](#add-the-testing-library-to-dependencies)してください。

2. `shared/build.gradle.kts` ファイルで、`androidHostTest` ソースセットの依存関係を追加します。

   ```kotlin
   kotlin {
       // ...
       sourceSets {
           getByName("androidHostTest").dependencies {
               implementation(libs.robolectric)
               // テストが UI を表示するために使用するアクティビティを宣言
               implementation(libs.androidx.compose.uiTestManifest)
           }
       }
   }
   ```

   `kotlin.android {}` ブロックに `withHostTest { isIncludeAndroidResources = true }` が含まれていることを確認してください。
   Kotlin Multiplatform ウィザードは、デフォルトでこの構成を生成します。

3. `shared/src/commonTest/kotlin/<package>` ディレクトリに、[expect 宣言](multiplatform-expect-actual.md)を含む `PlatformUiTest.kt` ファイルを作成します。

   ```kotlin
   expect abstract class PlatformUiTest()
   ```

   expect クラスおよび actual クラスは[ベータ（Beta）](https://kotlinlang.org/docs/components-stability.html#stability-levels-explained)であるため、コンパイラは各宣言に対して警告を出力します。
   この警告を抑制するには、`shared/build.gradle.kts` ファイルに `-Xexpect-actual-classes` コンパイラオプションを追加します。

   ```kotlin
   kotlin {
       compilerOptions {
           freeCompilerArgs.add("-Xexpect-actual-classes")
       }
       // ...
   }
   ```

4. `shared/src/androidHostTest/kotlin/<package>` ディレクトリに、Robolectric テストランナーを使用する Android 実装を含む `PlatformUiTest.android.kt` ファイルを作成します。

   ```kotlin
   import org.junit.runner.RunWith
   import org.robolectric.RobolectricTestRunner

   @RunWith(RobolectricTestRunner::class)
   actual abstract class PlatformUiTest actual constructor()
   ```

5. 他の各テストソースセットの `<package>` ディレクトリに、空の実装を含むファイルを作成します（例: `shared/src/iosTest/kotlin/<package>/PlatformUiTest.ios.kt`）。
   ウィザードで生成されたプロジェクトの場合、これらは `iosTest`、`jvmTest`、および `webTest` ソースセットです。
   [インストルメンテーションテストを実行する](#add-the-testing-library-to-dependencies)場合は、`androidDeviceTest` ソースセットも追加してください。

   ```kotlin
   actual abstract class PlatformUiTest actual constructor()
   ```

6. テストクラスを更新して `PlatformUiTest` を継承するようにします。

   ```kotlin
   class ExampleTest : PlatformUiTest() {
       // ...
   }
   ```

7. 次のいずれかのオプションを使用してテストを実行します。

   * Android Studio または IntelliJ IDEA で、`myTest()` 関数の横にあるガターの緑色の実行アイコンをクリックし、**Run | ExampleTest.myTest** を選択して、ポップアップで **android (local)** を選択します。
   * ターミナルで次のコマンドを実行します。

      ```shell
      ./gradlew :shared:testAndroidHostTest
      ```

## Compose UI テスト v2 への移行 {id="migrate-to-compose-ui-tests-v2"}

Jetpack Compose では、`runComposeUiTest()` など、テスト環境をセットアップする[テスト API の v2 バージョン](https://developer.android.com/develop/ui/compose/testing/migrate-v2)が導入されました。
1.11.0 以降、Compose Multiplatform はすべてのプラットフォームにおいて `androidx.compose.ui.test.v2` パッケージで同じ v2 API をサポートしています。

v2 関数は、`androidx.compose.ui.test` パッケージの対応する関数（非推奨となった `runComposeUiTest()`、`runSkikoComposeUiTest()`、`runDesktopComposeUiTest()` など）を置き換えます。
ファインダー、アサーション、アクションなどのその他のテスト API は影響を受けず、引き続き `androidx.compose.ui.test` パッケージに残ります。

> v2 関数はコルーチンが実行されるタイミングを変更します。
> その結果、移行されたテストがパスしても、本来テストするために書かれた振る舞いを検証しなくなっている可能性があります。
> テストを移行する場合は、対象の振る舞いが壊れたときにテストが正しく失敗することを確認してください。
>
> 既存のテストの移行には注意を払うか、非推奨の関数のまま維持して新しいテストにのみ v2 を使用することを検討してください。
>
{style="warning"}

テストを移行するには、非推奨の関数のインポートを v2 バージョンに置き換えます（例）:

<compare type="top-bottom">
    <code-block lang="kotlin" code="        import androidx.compose.ui.test.runComposeUiTest"/>
    <code-block lang="kotlin" code="        import androidx.compose.ui.test.v2.runComposeUiTest"/>
</compare>

v2 関数では、デフォルトのテストディスパッチャとして `UnconfinedTestDispatcher` の代わりに `StandardTestDispatcher` が使用されます。
起動されたコルーチンは即時実行されるのではなく、キューに入れられて順序通りに実行されます。
これにより、テストの動作が本番コードに近づき、即時実行によって隠れてしまうタイミングの問題を発見できるようになります。

`waitForIdle()` などの標準的な同期 API はキューに入れられたコルーチンを実行するため、ほとんどのテストは他の変更を加えることなく動作します。
テストがコルーチンの起動直後にその結果をチェックしている場合は、`waitForIdle()` や `mainClock.advanceTimeBy()` などを呼び出して、アサーションの前にキュー内のタスクを実行してください。

```kotlin
import androidx.compose.material3.Text
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.test.v2.runComposeUiTest
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch
import kotlin.test.Test
import kotlin.test.assertTrue

class SaveTest {

    @Test
    fun saveTest() = runComposeUiTest {
        var saved = false
        lateinit var scope: CoroutineScope
        setContent {
            scope = rememberCoroutineScope()
            Text("Profile")
        }

        // コルーチンをキューに追加するが、実行はしない
        scope.launch { saved = true }

        // キューに入れられたコルーチンを実行する。
        // この呼び出しがないと、アサーションは失敗する
        waitForIdle()
        assertTrue(saved)
    }
}
```

カスタムのコルーチンコンテキストでコンポジションを実行するには、`effectContext` パラメータを持つ `ComposeUiTestConfig` オブジェクトを `runComposeUiTest()` 関数に渡します。

```kotlin
import androidx.compose.ui.test.ComposeUiTestConfig
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.v2.runComposeUiTest
import kotlinx.coroutines.CoroutineName
import kotlin.test.Test

class CustomContextTest {

    @OptIn(ExperimentalTestApi::class)
    @Test
    fun customContextTest() = runComposeUiTest(
        ComposeUiTestConfig(effectContext = CoroutineName("composition"))
    ) {
        setContent {
            // テスト対象の UI
        }
    }
}
```

よくある失敗とその修正方法に関する詳細な例については、[Jetpack Compose テスト移行ガイド](https://developer.android.com/develop/ui/compose/testing/migrate-v2)を参照してください。

## 次のステップ {id="what-s-next"}

* Kotlin Multiplatform プロジェクトにおけるテストの全体的な概要については、[基本的なプロジェクト構造の理解](multiplatform-discover-project.md#integration-with-tests)および[マルチプラットフォームアプリのテスト](multiplatform-run-tests.md)チュートリアルを参照してください。
* デスクトップターゲット向けの JUnit ベースのテストのセットアップと実行の詳細については、[JUnit を使用した Compose Multiplatform UI のテスト](compose-desktop-ui-testing.md)を参照してください。
* ローカライゼーションのテストについては、[さまざまなプラットフォームでのロケールのテスト](compose-localization-tests.md#testing-locales-on-different-platforms)を参照してください。
* 自動化を含む Android Studio での高度なテストの詳細については、Android Studio ドキュメントの[アプリのテスト](https://developer.android.com/studio/test)記事を参照してください。