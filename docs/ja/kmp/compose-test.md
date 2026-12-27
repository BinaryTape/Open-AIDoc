[//]: # (title: Compose Multiplatform UI のテスト)

Compose Multiplatform における UI テストは、Jetpack Compose のテスト API と同じファインダー（finder）、アサーション（assertion）、アクション（action）、マッチャー（matcher）を使用します。
これらに馴染みがない場合は、Jetpack Compose ガイドの「[Compose レイアウトをテストする](https://developer.android.com/jetpack/compose/testing)」記事をお読みください。

UI テストは共通テスト（common test）です。`commonTest` ソースセットと `kotlin.test` アノテーションを使用します。
マルチプラットフォームプロジェクトで共通テストおよびプラットフォーム固有のテストを作成・実行する方法については、[マルチプラットフォームアプリのテスト](multiplatform-run-tests.md)のチュートリアルを参照してください。

> この API は[実験的（Experimental）](supported-platforms.md#compose-multiplatform-ui-framework-stability-levels)です。
> 将来変更される可能性があります。
>
{style="warning"}

## Compose Multiplatform のテストが Jetpack Compose と異なる点 {id="how-compose-multiplatform-testing-is-different-from-jetpack-compose"}

Compose Multiplatform の共通テスト API は、JUnit の `TestRule` クラスに依存しません。
代わりに、`androidx.compose.ui.test.v2` パッケージの `runComposeUiTest()` 関数を呼び出し、`ComposeUiTest` レシーバー上でテスト関数を実行します。

ただし、[デスクトップターゲット](compose-desktop-ui-testing.md)向けには JUnit ベースの API も利用可能です。

> `androidx.compose.ui.test.v2` パッケージには、`runComposeUiTest()` など、テスト環境をセットアップする関数の新しいバージョンが含まれています。
> `androidx.compose.ui.test` パッケージに含まれる従来のバージョンは非推奨（deprecated）となっています。
> 
> ファインダー、アサーション、アクション、およびその他のテスト API については、通常の `androidx.compose.ui.test` パッケージを使用してください。
> 
> 既存のテストの移行については、[Compose UI テスト v2 への移行](#migrate-to-compose-ui-tests-v2)を参照してください。
>
{style="note"}

## Compose Multiplatform でテストを作成・実行する {id="write-and-run-tests-with-compose-multiplatform"}

まず、モジュールにテスト用のソースセットと必要な依存関係を追加します。
次に、サンプルテストを作成して実行します。

### テストソースセットの作成 {id="create-the-test-source-set"}

具体的な例を示すため、このページの手順は [Kotlin Multiplatform ウィザード](https://kmp.jetbrains.com/)によって生成された、すべてのプラットフォームで Compose Multiplatform UI を使用するプロジェクト構造に従っており、共有コードは `shared` モジュールに配置されています。
プロジェクト内の一部のプラットフォームでネイティブ UI を使用している場合、ウィザードは共有 Compose コードを `sharedUI` モジュールに配置します。

ウィザードで **Include tests** オプションを選択すると、サンプルテストを含む `*Test` ソースセットが生成されます。
`*Test` ソースセットがない場合は、`shared/src/commonTest/kotlin` ディレクトリを作成してください。

### 依存関係にテストライブラリを追加する {id="add-the-testing-library-to-dependencies"}

> モジュール名が異なる場合（例: `sharedUI`）は、パスやコマンド内の `shared` を実際のモジュール名に置き換えてください。
>
{style="note"}

モジュール用の依存関係を追加します。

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

Android エミュレーターまたは実機でインストルメンテーションテスト（instrumented test）を実行するには、以下の変更を行います。

1. `shared/build.gradle.kts` ファイルで、`kotlin.android {}` ブロックが以下を行っていることを確認します。
   * インストルメンテーションテストのソースセットが共通テストのソースセットに依存するように設定されている
   * Android テストの instrumentation runner を設定している
   
   Kotlin Multiplatform ウィザードは、デフォルトでこの設定を生成します。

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

3. `shared/build.gradle.kts` ファイルで、`androidDeviceTest` ソースセットに依存関係を追加します。
   Kotlin Multiplatform ウィザードは、デフォルトでバージョンカタログおよびソースセットに `androidx-testRunner` ライブラリを追加します。

   ```kotlin
   kotlin {
       // ...
       sourceSets {
           getByName("androidDeviceTest").dependencies {
               // デバイス上でテストを実行
               implementation(libs.androidx.testRunner)
               // テストがUIを表示するために使用するアクティビティを宣言
               implementation(libs.androidx.compose.uiTestManifest)
           }
       }
   }
   ```

ビルドファイルを変更した後、メインメニューから **Build | Sync Project with Gradle Files** を選択するか、ビルドスクリプトエディターで Gradle の更新ボタンをクリックします。

これで、Compose Multiplatform UI 向けの共通テストを作成・実行する準備が整いました。

### 共通 UI テストの作成と実行 {id="write-and-run-common-ui-tests"}

`shared/src/commonTest/kotlin/<package>` ディレクトリに `ExampleTest.kt` という名前のファイルを作成し、以下のコードをコピーします。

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
        // プロジェクトのコードをテストするには、独自の実装に置き換えてください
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

        // Compose Multiplatform テスト API のアサーションとアクションを使用して宣言した UI をテスト
        onNodeWithTag("text").assertTextEquals("Hello")
        onNodeWithTag("button").performClick()
        onNodeWithTag("text").assertTextEquals("Compose")
    }
}
```

テストを実行するには:

<Tabs>
<TabItem title="iOS Simulator">

以下のいずれかのオプションを使用します。
* IntelliJ IDEA で、`myTest()` 関数の横のガターにある緑色の実行アイコンをクリックし、**Run | ExampleTest.myTest** を選択して、ポップアップでテスト対象の iOS ターゲットを選択します。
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

ガターの実行アイコンにある **android (local)** オプションは Android ローカルテストを開始します。これを使用するには、[Robolectric をセットアップ](#run-common-ui-tests-as-android-local-tests)してください。

</TabItem>
<TabItem title="Desktop">

以下のいずれかのオプションを使用します。
* IntelliJ IDEA で、`myTest()` 関数の横のガターにある緑色の実行アイコンをクリックし、**Run | ExampleTest.myTest** を選択して、ポップアップで JVM ターゲットを選択します。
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

> 物理挙動はプラットフォームによって異なります。たとえば、スクロールの慣性や摩擦はプラットフォームやデバイスによって異なるため、同じスクロール速度でも異なるスクロール位置になる場合があります。
> 期待通りの動作を確認するために、各ターゲットプラットフォームで UI テストを実行してください。
>
{style="tip"}

### 共通 UI テストを Android ローカルテストとして実行する {id="run-common-ui-tests-as-android-local-tests"}

Android ローカルテストは JVM 上で実行されるため、Android フレームワークを提供するために [Robolectric](https://robolectric.org/) が必要です。

Robolectric には `@RunWith(RobolectricTestRunner::class)` アノテーションが必要ですが、これは共通コードでは使用できません。
これを Android にのみ適用するには、プラットフォーム固有の実装を持つテストのベースクラスを宣言します。

1. `gradle/libs.versions.toml` ファイルに Robolectric を追加します。

   ```toml
   [versions]
   robolectric = "4.18.1"

   [libraries]
   robolectric = { module = "org.robolectric:robolectric", version.ref = "robolectric" }
   ```

   インストルメンテーションテストを設定していない場合は、[対応する依存関係も追加](#add-the-testing-library-to-dependencies)してください。

2. `shared/build.gradle.kts` ファイルで、`androidHostTest` ソースセットに依存関係を追加します。

   ```kotlin
   kotlin {
       // ...
       sourceSets {
           getByName("androidHostTest").dependencies {
               implementation(libs.robolectric)
               // テストがUIを表示するために使用するアクティビティを宣言
               implementation(libs.androidx.compose.uiTestManifest)
           }
       }
   }
   ```

   `kotlin.android {}` ブロックに `withHostTest { isIncludeAndroidResources = true }` が含まれていることを確認します。
   Kotlin Multiplatform ウィザードは、デフォルトでこの設定を生成します。

3. `shared/src/commonTest/kotlin/<package>` ディレクトリに、[expect 宣言](multiplatform-expect-actual.md)を含む `PlatformUiTest.kt` ファイルを作成します。

   ```kotlin
   expect abstract class PlatformUiTest()
   ```

   expect クラスと actual クラスは[ベータ版（Beta）](https://kotlinlang.org/docs/components-stability.html#stability-levels-explained)であるため、コンパイラーは各宣言に対して警告を出力します。
   この警告を抑制するには、`shared/build.gradle.kts` ファイルに `-Xexpect-actual-classes` コンパイラーオプションを追加します。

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

5. 他の各テストソースセットの `<package>` ディレクトリに、空の実装を持つファイルを作成します（例: `shared/src/iosTest/kotlin/<package>/PlatformUiTest.ios.kt`）。
   ウィザードで生成されたプロジェクトの場合、これらは `iosTest`、`jvmTest`、`webTest` ソースセットになります。
   [インストルメンテーションテストを実行する](#add-the-testing-library-to-dependencies)場合は、`androidDeviceTest` ソースセットも同様に追加してください。

   ```kotlin
   actual abstract class PlatformUiTest actual constructor()
   ```

6. テストクラスが `PlatformUiTest` を継承するように更新します。

   ```kotlin
   class ExampleTest : PlatformUiTest() {
       // ...
   }
   ```

7. 以下のいずれかのオプションを使用してテストを実行します。

   * Android Studio または IntelliJ IDEA で、`myTest()` 関数の横のガターにある緑色の実行アイコンをクリックし、**Run | ExampleTest.myTest** を選択して、ポップアップで **android (local)** を選択します。
   * ターミナルで次のコマンドを実行します。

      ```shell
      ./gradlew :shared:testAndroidHostTest
      ```

## Compose UI テスト v2 への移行 {id="migrate-to-compose-ui-tests-v2"}

Jetpack Compose は、`runComposeUiTest()` など、テスト環境をセットアップする[テスト API の v2 バージョン](https://developer.android.com/develop/ui/compose/testing/migrate-v2)を導入しました。
バージョン 1.11.0 以降、Compose Multiplatform は `androidx.compose.ui.test.v2` パッケージにおいて、すべてのプラットフォームで同じ v2 API をサポートしています。

v2 関数は、現在非推奨となっている `androidx.compose.ui.test` パッケージの同等の関数（`runComposeUiTest()`、`runSkikoComposeUiTest()`、`runDesktopComposeUiTest()` など）を置き換えるものです。
ファインダー、アサーション、アクションなど、その他のテスト API は影響を受けず、引き続き `androidx.compose.ui.test` パッケージに残ります。

> v2 関数ではコルーチンの実行タイミングが変更されます。
> その結果、移行したテストがパスしても、本来検証対象としていた動作をチェックできていない可能性があります。
> テストを移行する場合は、対象の動作が壊れた際にテストが正しく失敗することを確認してください。
>
> 既存のテストの移行は慎重に行うか、既存のテストは非推奨の関数のままにしておき、新規テストでのみ v2 を使用することを検討してください。
>
{style="warning"}

テストを移行するには、非推奨となった関数のインポートを v2 バージョンに置き換えます（例:）：

<compare type="top-bottom">
    <code-block lang="kotlin" code="        import androidx.compose.ui.test.runComposeUiTest"/>
    <code-block lang="kotlin" code="        import androidx.compose.ui.test.v2.runComposeUiTest"/>
</compare>

v2 関数では、デフォルトのテストディスパッチャーとして `UnconfinedTestDispatcher` の代わりに `StandardTestDispatcher` が使用されます。
起動されたコルーチンは即時実行されるのではなく、キューに追加されて順次実行されます。
これにより、テストが本番コードに近い挙動となり、即時実行によって隠れてしまうタイミングの問題を検出できるようになります。

`waitForIdle()` などの標準的な同期 API はキューに追加されたコルーチンを実行するため、ほとんどのテストは他に何も変更しなくても動作します。
テストがコルーチンの起動直後にその結果をチェックしている場合は、`waitForIdle()` や `mainClock.advanceTimeBy()` を呼び出すなどして、アサーションの前にキューにあるタスクを実行してください。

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

        // キューにあるコルーチンを実行する。
        // この呼び出しがない場合、アサーションは失敗する
        waitForIdle()
        assertTrue(saved)
    }
}
```

カスタムコルーチンコンテキストでコンポジションを実行するには、`effectContext` パラメーターを指定した `ComposeUiTestConfig` オブジェクトを `runComposeUiTest()` 関数に渡します。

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

よくある失敗例とその修正方法の詳細については、[Jetpack Compose のテスト移行ガイド](https://developer.android.com/develop/ui/compose/testing/migrate-v2)を参照してください。

## 次のステップ {id="what-s-next"}

* Kotlin Multiplatform プロジェクトにおけるテストの概要については、[基本的なプロジェクト構造を理解する](multiplatform-discover-project.md#integration-with-tests)および[マルチプラットフォームアプリのテスト](multiplatform-run-tests.md)のチュートリアルを参照してください。
* デスクトップターゲット向けの JUnit ベースのテストの設定と実行に関する詳細については、[JUnit を使用した Compose Multiplatform UI のテスト](compose-desktop-ui-testing.md)を参照してください。
* ローカライゼーションのテストについては、[さまざまなプラットフォームでのロケールのテスト](compose-localization-tests.md#testing-locales-on-different-platforms)を参照してください。
* 自動化を含む Android Studio での高度なテストの詳細については、Android Studio ドキュメントの[アプリのテスト](https://developer.android.com/studio/test)記事を参照してください。