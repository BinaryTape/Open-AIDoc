[//]: # (title: JUnit を使用した Compose Multiplatform UI のテスト)

デスクトップ向けの Compose Multiplatform は、JUnit および Jetpack Compose テスト API に基づくテスト API を提供します。
実装の詳細については、Jetpack Compose ドキュメントの [Test your Compose layout](https://developer.android.com/develop/ui/compose/testing) ガイドを参照してください。

> サポートされているすべてのプラットフォームで利用可能な UI テスト機能については、[Compose Multiplatform UI のテスト](compose-test.md)の記事を参照してください。
>
{style="tip"}

このページの手順は、デスクトップターゲットを含むプロジェクト向けに [Kotlin Multiplatform ウィザード](https://kmp.jetbrains.com/)によって生成されたプロジェクト構造に沿っています。既存のプロジェクトにテストを追加する場合は、パスやコマンド内の `shared` をテスト対象のモジュール名に置き換えてください。

JUnit ベースのテストをセットアップして実行するには、次のようにします:

1. デスクトップテスト用のディレクトリ `shared/src/jvmTest/kotlin` を作成します。
   ウィザードで **Include tests** オプションを選択していた場合、このディレクトリは既に存在します。
2. `gradle/libs.versions.toml` ファイルの `[libraries]` セクションに、JUnit ベースの UI テストライブラリを追加します:

   ```toml
   [libraries]
   compose-uiTestJunit4 = { module = "org.jetbrains.compose.ui:ui-test-junit4", version.ref = "composeMultiplatform" }
   ```

3. `shared/build.gradle.kts` ファイルで、`jvmTest` ソースセットに以下の依存関係を追加します:

   ```kotlin
   kotlin { 
       //...
       sourceSets { 
           //...
           jvmTest.dependencies {
               implementation(libs.compose.uiTestJunit4)
           }
       }
   }
   ```

4. `shared/src/jvmTest/kotlin` ディレクトリに `ExampleTest.kt` ファイルを作成し、以下のコードをコピーします:

    ```kotlin
    import androidx.compose.material3.Button
    import androidx.compose.material3.Text
    import androidx.compose.runtime.*
    import androidx.compose.ui.Modifier
    import androidx.compose.ui.test.*
    import androidx.compose.ui.platform.testTag
    import androidx.compose.ui.test.junit4.v2.createComposeRule
    import org.junit.Rule
    import org.junit.Test
    
    class ExampleTest {
        @get:Rule
        val rule = createComposeRule()
    
        @Test
        fun myTest(){
            // API 呼び出しを実演するためのモック UI を宣言
            //
            // プロジェクトのコードをテストするには、独自の宣言に置き換えてください
            rule.setContent {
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
    
            // JUnit ベースのテスト API のアサーションとアクションを使用して、宣言された UI をテスト
            rule.onNodeWithTag("text").assertTextEquals("Hello")
            rule.onNodeWithTag("button").performClick()
            rule.onNodeWithTag("text").assertTextEquals("Compose")
        }
    }
    ```

5. テストを実行するには、`myTest()` 関数の横にあるガター（gutter）の実行アイコンをクリックするか、ターミナルで以下のコマンドを実行します:

   ```shell
   ./gradlew :shared:jvmTest
   ```
   
## 次のステップ {id="what-s-next"}

* [共通テスト API](compose-test.md) を使用して、すべてのプラットフォームで実行される UI テストを作成します。
* [マルチプラットフォームテストの作成と実行](multiplatform-run-tests.md)の方法を確認します。
* Kotlin プロジェクトにおける JUnit ベースのテストの一般的な概要については、[Test code using JUnit in JVM](https://kotlinlang.org/docs/jvm-test-using-junit.html) チュートリアルを参照してください。