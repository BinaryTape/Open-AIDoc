[//]: # (title: Kotlin MultiplatformプロジェクトにおけるLincheck)
[//]: # (description: マルチプラットフォームプロジェクトでLincheckテストをセットアップする方法を学びます。)

Lincheckは、JVMをターゲットとするコードをテストするために[Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/quickstart.html)と一緒に使用できます。この記事では、Kotlin MultiplatformプロジェクトでLincheckテストをセットアップする手順を順を追って説明します。

以下の手順を行います。
* JVMを使用するターゲット向けにLincheckテストを実行するようプロジェクトをセットアップする。
* すべてのターゲット間で共有されるカウンターデータ構造のクラスを作成する。
* すべてのターゲット間で共有されるカウンターのテストと、JVM固有のテストを作成する。
* テストを実行する。

## プロジェクトのセットアップ {id="set-up-a-project"}

1. IntelliJ IDEAで[新しいKotlin Multiplatformプロジェクト](https://kotlinlang.org/docs/multiplatform/quickstart.html)を作成します。プロジェクトを作成する際、以下を確認してください。
   * **Include tests**チェックボックスがオンになっていること。
   * プロジェクトにJVMベースのターゲット（サーバー、デスクトップ、またはAndroid）が含まれていること。コードがJVM向けにコンパイルされるかどうかは、`shared/build.gradle.kts`または`core/build.gradle.kts`ファイルを確認することで検証できます。

     ```kotlin
     kotlin { 
         // ...
          
         jvm()
         
         // ...
         
         // Androidターゲットがある場合、JVMの使用は
         // `androidLibrary`セクションで設定されます
         androidLibrary {
             // ...
             
             compilerOptions {
                 jvmTarget = JvmTarget.JVM_11
             }
         
         // ...
         
         }
     }
     ```
   
   > **Server/Desktop + Android** および **Server/Desktop + Android + iOS** プロジェクト
   > 
   > 現在のKotlinは[JVMとAndroidターゲット間でのコード共有](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#manual-configuration)をサポートしていません。
   > プラットフォーム間で共有されるテストを作成することはできませんが、[プラットフォーム固有のテスト](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-platform-specific-tests)を使用することでLincheckによるコードのテストは可能です。
   >
   > Lincheckの一般的なテストセットアップの詳細については、[Lincheckの基礎](lincheck-getting-started.md)の記事を参照してください。
   {style="warning"}

2. プロジェクトのターゲットプラットフォームに応じて、テストフォルダーとLincheckの依存関係をセットアップします。
   * [**Desktop/Android + iOS**](#server-or-desktop-or-android-ios)
   * [**Server + iOS, Server + Desktop**, **Server + Desktop + iOS**](#server-desktop-android-ios)

### Desktop/Android + iOS {id="server-or-desktop-or-android-ios"}

プラットフォーム固有のテスト用ディレクトリは、Kotlin Multiplatformプラグインによって自動的に作成されます。
例えば、デスクトップターゲットの場合は `shared/src/jvmTest/kotlin` になります。

プラットフォーム固有の[テストソースセット](https://kotlinlang.org/docs/multiplatform/multiplatform-add-dependencies.html#kotlinx-libraries)にLincheckの依存関係を追加し、`commonTest`ソースセットに `kotlin.test` の依存関係を追加します。

<tabs>
<tab id="desktop" title="Desktop">
    <code-block lang="Kotlin">
    // shared/build.gradle.kts
    kotlin {
        sourceSets {
            commonTest.dependencies {
                implementation(libs.kotlin.test)
            }
            jvmTest {
                implementation("org.jetbrains.lincheck:lincheck:%lincheckVersion%")
            }
        }
    }
    </code-block>
</tab>
<tab id="android" title="Android">
    <code-block lang="Kotlin">
    // shared/build.gradle.kts
    kotlin {
        sourceSets {
            commonTest.dependencies {
                implementation(libs.kotlin.test)
            }
            getByName("androidHostTest").dependencies {
                implementation("org.jetbrains.lincheck:lincheck:%lincheckVersion%")
            }
        }
    }
    </code-block>
</tab>
</tabs>

### Server + iOS, Server + Desktop, Server + Desktop + iOS {id="server-desktop-android-ios"}

1. `core/src/jvmTest/kotlin` ディレクトリを作成します。Gradleは、JVMを使用するすべてのプラットフォームに対してこのディレクトリ内のテストを実行します。

   デスクトップターゲットを持つプロジェクトには代わりに利用可能な `shared/src/jvmTest/kotlin` ディレクトリもあります。
   ただし、サーバーとデスクトップ/iOSターゲットの両方に関連するコードは `core` ディレクトリに配置することをお勧めします。

   デスクトップターゲットがあり `core/src/jvmTest/kotlin` ディレクトリを作成した場合は、`shared/src/jvmTest/kotlin` ディレクトリを削除してください。
2. `jvmTest` ソースセットにLincheckの依存関係を追加し、`commonTest` ソースセットに `kotlin.test` の依存関係を追加します。

   ```kotlin
   // core/build.gradle.kts
   kotlin {
       // ...
       sourceSets {
           // ...
           commonTest.dependencies {
               implementation(libs.kotlin.test)
           }
           jvmTest.dependencies {
               implementation("org.jetbrains.lincheck:lincheck:%lincheckVersion%")
           }
       }
   }
   ```

## 共有クラスの作成 {id="create-shared-classes"}

すべてのターゲット間で共有されるカウンターデータ構造を実装したクラスを作成します。

1. `core/src/commonMain` または `shared/src/commonMain` ディレクトリに `UnsafeCounter.kt` ファイルを作成します。

   ```kotlin
   class UnsafeCounter {
       private var value: Int = 0
   
       fun inc() = value++
   
       fun get(): Int = value
   }
   ```

2. 同じディレクトリに `SafeCounter.kt` ファイルを作成します。

   ```kotlin
   import kotlin.concurrent.atomics.AtomicInt
   import kotlin.concurrent.atomics.ExperimentalAtomicApi
   
   @OptIn(ExperimentalAtomicApi::class)
   class SafeCounter {
       private var value = AtomicInt(0)
   
       fun inc() = value.addAndFetch(1)
   
       fun get(): Int = value.load()
   }
   ```

## 共有テストの作成 {id="write-shared-tests"}

[すべてのターゲット向けに実行される](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-tests)テストを作成します。

1. `core/src/commonTest` または `shared/src/commonTest` ディレクトリに `UnsafeCounterTest.kt` ファイルを作成します。
   
   ```kotlin
   import kotlin.test.Test
   import kotlin.test.assertEquals
   
   class UnsafeCounterTest {
       @Test
       fun testIncrement() {
           val counter = UnsafeCounter()
           assertEquals(0, counter.get(), "Initial value should be 0")
           counter.inc()
           assertEquals(1, counter.get(), "Value after one increment should be 1")
       }
   }
   ```

2. 同じディレクトリに `SafeCounterTest.kt` ファイルを作成します。

   ```kotlin
   import kotlin.test.Test
   import kotlin.test.assertEquals
   
   class SafeCounterTest {
       @Test
       fun testIncrement() {
           val counter = SafeCounter()
           assertEquals(0, counter.get(), "Initial value should be 0")
           counter.inc()
           assertEquals(1, counter.get(), "Value after one increment should be 1")
       }
   }
   ```
   
## JVM固有テストの作成 {id="write-jvm-specific-tests"}

[JVMをターゲットとするプラットフォーム向けにのみ実行される](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-platform-specific-tests)テストを作成します。

1. [JVM固有のテスト用ディレクトリ](#set-up-a-project)に `UnsafeCounterConcurrentTest.kt` ファイルを作成します。

   * Android + iOS – `shared/src/androidHostTest/kotlin`
   * Desktop + iOS – `shared/src/jvmTest/kotlin`
   * サーバーターゲットを持つプロジェクト全般 – `core/src/jvmTest/kotlin`

   ```kotlin
   import org.jetbrains.lincheck.Lincheck
   import org.jetbrains.lincheck.LincheckSettings
   import org.jetbrains.lincheck.datastructures.Operation
   import kotlin.test.Test
   
   class UnsafeCounterConcurrentTest {
       private val c = UnsafeCounter()
   
       @Operation
       fun inc() = c.inc()
   
       @Operation
       fun get() = c.get()
   
       @Test
       fun modelCheckingTest() {
           Lincheck.runConcurrentTest(LincheckSettings { modelChecking() }, this::class)
       }
   }
   ```

2. 同じディレクトリに `SafeCounterConcurrentTest.kt` ファイルを作成します。

   ```kotlin
   import org.jetbrains.lincheck.Lincheck
   import org.jetbrains.lincheck.LincheckSettings
   import org.jetbrains.lincheck.datastructures.Operation
   import kotlin.test.Test
   
   class SafeCounterConcurrentTest {
       private val c = SafeCounter()
   
       @Operation
       fun inc() = c.inc()
   
       @Operation
       fun get() = c.get()
   
       @Test
       fun modelCheckingTest() {
           Lincheck.runConcurrentTest(LincheckSettings { modelChecking() }, this::class)
       }
   }
   ```

## テストの実行 {id="run-the-tests"}

この時点で、プロジェクトにはカウンターデータ構造の共有実装、共有テスト、およびカウンター用のJVM固有テストが揃っているはずです。プロジェクトのディレクトリ構造は以下のようになります。

<tabs>
<tab title="Android + iOS">
   <img src="android-ios-structure.png" 
        alt="AndroidおよびiOSプラットフォーム向けプロジェクトのファイル構造のスクリーンショット。"
        width="300"/>
</tab>
<tab title="Server + iOS">
   <img src="server-ios-structure.png" 
        alt="サーバーおよびiOSプラットフォーム向けプロジェクトのファイル構造のスクリーンショット。"
        width="300"/>
</tab>
<tab title="Desktop + iOS">
   <img src="desktop-ios-structure.png" 
        alt="デスクトップおよびiOSプラットフォーム向けプロジェクトのファイル構造のスクリーンショット。"
        width="300"/>
</tab>
<tab title="Server + Desktop + iOS">
   <img src="server-desktop-ios-structure.png" 
        alt="サーバー、デスクトップ、およびiOSプラットフォーム向けプロジェクトのファイル構造のスクリーンショット。"
        width="300"/>
</tab>
</tabs>

個々のテストは、コンテキストメニューからショートカットを使用するか、Gradleタスクを実行することで実行できます。
`allTests` Gradleタスクを実行すると、プロジェクト内のすべてのテストが対応するテストランナーで実行されます。

![IntelliJ IDEAのGradleプラグインで**Tasks | Verification | allTests**タスクがハイライトされたスクリーンショット。](gradle-all-tests.png){width=300}

例えば、JVM固有のテストはJVMテストランナーで実行されます。

![テスト実行レポートのスクリーンショット。Lincheckテストには`jvm`タグが付いています。](tests-executed-with-jvm.png){width=300}

## JVM以外のプラットフォームのサポート {id="support-for-platforms-other-than-the-jvm"}

将来的にLincheckが他のプラットフォームをサポートする可能性は低いです。

Lincheckは[バイトコード操作](lincheck-testing-strategies.md#model-checking)のためにJVMに大きく依存しており、他のプラットフォームでモデル検査を実装することは困難です。さらに、Lincheckは決定論的なサンドボックス環境でコードをテストし、テスト結果はプラットフォームに関係なく同じになるため、複数のプラットフォームで同時にモデル検査を使用することにはほとんど価値がありません。

## 関連情報 {id="see-also"}

* [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html)の詳細を見る
* [Lincheckのドキュメント](lincheck-getting-started.md)を参照する