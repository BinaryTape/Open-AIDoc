[//]: # (title: Kotlin/Wasm でテストを実行する)

<web-summary>ブラウザの設定、Kotlin/Wasm テストの作成と実行、およびテスト結果の確認方法について学びます。</web-summary>

アプリケーションが実行される環境でコードがどのように動作するかを確認するために、ブラウザで Kotlin/Wasm テストを実行できます。

このページでは、`wasmJs` ターゲットを対象としたブラウザの設定、テストの作成、テスト結果の確認方法について説明します。
`wasmWasi` ターゲットでテストを実行する方法については、[Kotlin/Wasm と WASI を使い始める](wasm-wasi.md#test-the-application)を参照してください。

ブラウザテストでは、次のオプションから選択できます。

* [Karma](https://karma-runner.github.io/) テストランナー（デフォルト）。ただし、Karma プロジェクトは非推奨（deprecated）となっており、新機能の追加やバグ修正は予定されていません。
* 実験的なブラウザテスト用 DSL（Karma の代替）。以下を使用します：

    * 指定されたブラウザエンジンに基づいて、ブラウザの自動ダウンロードおよび制御を行う [Playwright](https://playwright.dev/)。
    * ブラウザ内でテストを実行する [Mocha](https://mochajs.org/)。

> ブラウザテスト用 DSL は[実験的（Experimental）](components-stability.md#stability-levels-explained)であり、Kotlin 2.5.0 以降で利用可能です。
> 今後予告なく変更または廃止される可能性があります。オプトインするには、`@OptIn(ExperimentalJsTestDsl::class)` アノテーションを使用してください。
>
{style="warning"}

## テストの依存関係を追加する {id="add-test-dependencies"}

テストを作成して実行するには、`commonTest` に `kotlin-test` の依存関係を追加します。これにより、`commonTest` およびそれに依存するソースセット（`wasmJsTest` など）でテスト用アノテーションとアサーション関数が利用可能になります。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
// build.gradle.kts
kotlin {
    sourceSets {
        commonTest.dependencies {
            // Kotlin/Wasm テスト用のテストアノテーションとアサーション関数を有効化
            implementation(kotlin("test"))
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
// build.gradle
kotlin {
    sourceSets {
        commonTest {
            dependencies {
                // Kotlin/Wasm テスト用のテストアノテーションとアサーション関数を有効化
                implementation kotlin("test")
            }
        }
    }
}
```

</tab>
</tabs>

## ブラウザを設定する {id="configure-browsers"}

[Kotlin/Wasm の要件](wasm-faq.md#which-browsers-support-kotlin-wasm)を満たす特定のブラウザで Kotlin/Wasm テストを実行できます。
デフォルトでは、Karma は [Headless Chromium](https://chromium.googlesource.com/chromium/src/+/lkgr/headless/README.md) を使用し、実験的 DSL は Chromium を使用します。
特定のブラウザを設定するには、Karma の場合は `testTask {}` ブロックを、ブラウザテスト用の実験的 DSL の場合は `test {}` ブロックを使用します。

<tabs group="wasm-test-configure">
<tab title="Karma" group-key="karma">

```kotlin
kotlin {
    wasmJs {
        browser {
            testTask {
                useKarma {
                    useSafari()
                    useFirefox()
                    useChrome()
                }
            }
        }
    }
}
```

Karma を使用する場合、ローカルマシンや CI ランナーなど、テストを実行するマシン上に設定した各ブラウザをインストールしてください。

</tab>
<tab title="DSL for browser testing" group-key="browser-test-dsl">

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalJsTestDsl

kotlin {
    wasmJs {
        browser {
            @OptIn(ExperimentalJsTestDsl::class)
            test {
                chromium()
                firefox()
                webkit() // Safari で使用されているエンジン
            }
        }
    }
}
```

`chromium()` 関数はブラウザランナーを有効にします。`test {}` ブロックを追加したもののブラウザランナーを有効にしなかった場合、Gradle は警告を出力し、Chromium を使用します。

</tab>
</tabs>

IntelliJ IDEA を使用している場合は、**Sync Gradle Changes** をクリックして更新された設定をロードしてください。

### ブラウザランナーを設定する {id="configure-browser-runners"}
<primary-label ref="experimental-opt-in"/>

> このセクションは、ブラウザテスト用の実験的 DSL にのみ適用されます。
>
{style="note"}

ブラウザテスト用 DSL では、ブラウザランナーにカスタムオプションを適用できます。

* すべてのブラウザランナーにオプションを適用するには、`test {}` ブロック内で設定します。
* 特定のランナーのオプションをオーバーライドするには、そのランナーの設定ブロック内で設定します。

次の例では、タイムアウトを Chromium と Firefox には 10 秒、WebKit には 35 秒に設定しています。

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalJsTestDsl
import kotlin.time.Duration.Companion.seconds

kotlin {
    wasmJs {
        browser {
            @OptIn(ExperimentalJsTestDsl::class)
            test {
                // すべてのブラウザランナーのデフォルトタイムアウトを設定
                timeout = 10.seconds

                // CI でのみヘッドレスモードを有効化
                headless = providers
                    .environmentVariable("CI")
                    .map { it.toBoolean() }
                    .orElse(false)

                chromium()
                firefox()

                // WebKit ランナーを有効化し、デフォルトのタイムアウトをオーバーライド
                webkit("safari") {
                    timeout = 35.seconds
                }
            }
        }
    }
}
```

## テストを追加する {id="add-tests"}

共通 API のみを使用するテストは `commonTest` ソースセットに配置します。これにより、モジュール内のすべてのターゲットで実行できるようになります。
`wasmJsBrowserTest` タスクは、これらのテストを WebAssembly にコンパイルし、ブラウザで実行します。

次の例は、1 つのテストを意図的に失敗させているテストクラスを示しています。

```kotlin
import kotlin.test.Test
import kotlin.test.assertEquals

class NumbersTest {
    @Test
    // JavaScript の最大安全整数に 2 を加算
    fun longKeepsPrecision() {
        val maxSafeJsInteger = 9_007_199_254_740_991L

        assertEquals(9_007_199_254_740_993L, maxSafeJsInteger + 2)
    }

    @Test
    fun intOverflows() {
        val sum = Int.MAX_VALUE + 1
        assertEquals(2_147_483_648L, sum.toLong())
    }
}
```

`longKeepsPrecision()` 関数は、計算結果が `Long` の範囲に収まるため成功します。`intOverflows()` 関数は、`Int.MAX_VALUE` に `1` を加算すると `toLong()` で変換される前に `Int.MIN_VALUE`（`-2_147_483_648`）にオーバーフロー（ラップアラウンド）するため失敗します。

## テストを実行する {id="run-tests"}

Kotlin/Wasm のブラウザテストは、IntelliJ IDEA またはターミナルから実行できます。

* IntelliJ IDEA では、テストクラスまたはテスト関数の横にあるガターの緑色の **Run** アイコンをクリックし、**wasmJs** オプションを選択します。
* ターミナルでは、プロジェクトのルートディレクトリから `wasmJsBrowserTest` Gradle タスクを実行します。

      ```bash
      ./gradlew wasmJsBrowserTest
      ```

実験的 DSL を使用する場合、テストを初めて実行するときに Playwright が設定されたブラウザをダウンロードします。
ダウンロードされたデータはキャッシュされ再利用されるため、同じブラウザバージョンを使用する他のプロジェクトでの実行を含め、2回目以降の実行は高速になります。

また、テスト結果の確認も可能です。

* IntelliJ IDEA では、**Run** ツールウィンドウを使用します。失敗したテストをクリックするとスタックトレースが表示され、ダブルクリックするとその実装へ移動できます。テスト名の角括弧は、ターゲット、環境、およびブラウザランナーを示しています。

  ![Wasm 失敗テスト](wasm-failing-tests.png){width=800}

* Gradle のテストレポートでは、ブラウザで `/reports/tests/wasmJsBrowserTest/index.html` を開きます。レポート内のリンクをたどることで、個々のテストケースの詳細を確認できます。

  ![Wasm 失敗テストの Gradle レポート](wasm-test-report.png){width=500}

[上記の例](#add-tests)では、`intOverflows()` が失敗するため、成功率は 50% になります。テストを成功させるには、式を `Int.MAX_VALUE.toLong() + 1` に変更し、`1` を足す前に `Int.MAX_VALUE` を `Long` に変換します。
この変更後に例を再実行すると、両方のテストが成功します。

## フィードバックを送る {id="leave-feedback"}

Kotlin/Wasm のテスト機能に関する体験やフィードバックを共有してください。

* ![Slack](slack.svg){width=25}{type="joined"} Slack: [Slack の招待を受け取り](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)、[#webassembly](https://kotlinlang.slack.com/archives/CDFP59223) チャンネルで開発者に直接フィードバックをお送りください。
* [YouTrack](https://kotl.in/issue) でフィードバックを送信してください。