[//]: # (title: Kotlin Multiplatform プロジェクトにおける Lincheck)
[//]: # (description: マルチプラットフォームプロジェクトで Lincheck テストを設定する方法を学びます。)

Lincheck は、[Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/quickstart.html) と組み合わせて JVM をターゲットとするコードをテストするために使用できます。この記事では、Kotlin Multiplatform プロジェクトで Lincheck テストを設定する手順を説明します。

ここでは以下の作業を行います：
* JVM を使用するターゲットに対して Lincheck テストを実行できるようにプロジェクトをセットアップする。
* すべてのターゲット間で共有されるカウンターデータ構造のクラスを作成する。
* すべてのターゲット間で共有されるカウンターのテストと、JVM 固有のテストを作成する。
* テストを実行する。

## プロジェクトのセットアップ {id="set-up-a-project"}

1. IntelliJ IDEA で[新しい Kotlin Multiplatform プロジェクトを作成](https://kotlinlang.org/docs/multiplatform/quickstart.html)します。プロジェクトを作成する際は、以下を確認してください：
   * **Include tests** チェックボックスがオンになっていること。
   * プロジェクトに JVM ベース（サーバー、デスクトップ、または Android）のターゲットが含まれていること。コードが JVM 向けにコンパイルされるかどうかは、`shared/build.gradle.kts` または `core/build.gradle.kts` ファイルで確認できます：

     ```kotlin
     kotlin { 
         // ...
          
         jvm()
         
         // ...
         
         // Android ターゲットがある場合、JVM の使用は
         // `androidLibrary` セクションで設定されます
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
   > Kotlin は現在、[JVM ターゲットと Android ターゲット間でのコード共有](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#manual-configuration)をサポートしていません。
   > プラットフォーム間で共有テストを作成することはできませんが、[プラットフォーム固有のテスト](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-platform-specific-tests)を使用して Lincheck でコードをテストすることは可能です。
   >
   > Lincheck の一般的なテスト設定の詳細については、[Lincheck 入門](lincheck-getting-started.md)の記事を参照してください。
   {style="warning"}

2. プロジェクトのターゲットプラットフォームに応じて、テストフォルダーと Lincheck の依存関係を設定します：
   * [**Desktop/Android + iOS**](#server-or-desktop-or-android-ios)
   * [**Server + iOS、Server + Desktop**、**Server + Desktop + iOS**](#server-desktop-android-ios)

### Desktop/Android + iOS {id="server-or-desktop-or-android-ios"}

プラットフォーム固有のテスト用ディレクトリは、Kotlin Multiplatform プラグインによって自動的に作成されます。
たとえば、デスクトップターゲットの場合は `shared/src/jvmTest/kotlin` です。

プラットフォーム固有の[テストソースセット](https://kotlinlang.org/docs/multiplatform/multiplatform-add-dependencies.html#kotlinx-libraries)に Lincheck の依存関係を追加し、`commonTest` ソースセットに `kotlin.test` の依存関係を追加します：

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

### Server + iOS、Server + Desktop、Server + Desktop + iOS {id="server-desktop-android-ios"}

1. `core/src/jvmTest/kotlin` ディレクトリを作成します。Gradle は、JVM を使用するすべてのプラットフォームに対してこのディレクトリ内のテストを実行します。

   デスクトップターゲットを持つプロジェクトには `shared/src/jvmTest/kotlin` ディレクトリもあり、代わりにそれを使用することもできます。
   ただし、サーバーターゲットとデスクトップ/iOS ターゲットの両方に関連するコードは `core` ディレクトリに配置することをお勧めします。

   デスクトップターゲットがあり、`core/src/jvmTest/kotlin` ディレクトリを作成した場合は、`shared/src/jvmTest/kotlin` ディレクトリを削除してください。
2. `jvmTest` ソースセットに Lincheck の依存関係を追加し、`commonTest` ソースセットに `kotlin.test` の依存関係を追加します：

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

すべてのターゲット間で共有されるカウンターデータ構造を実装するクラスを作成します：

1. `core/src/commonMain` または `shared/src/commonMain` ディレクトリに `UnsafeCounter.kt` ファイルを作成します：

   ```kotlin
   ```
   { src="kotlinx-lincheck/UnsafeCounterTests.kt" include-symbol="UnsafeCounter" }

2. 同じディレクトリに `SafeCounter.kt` ファイルを作成します：

   ```kotlin
   ```
   { src="kotlinx-lincheck/SafeCounterTests.kt" include-lines="6-7,10-18" }

## 共有テストの作成 {id="write-shared-tests"}

[すべてのターゲットに対して実行される](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-tests)テストを作成します：

1. `core/src/commonTest` または `shared/src/commonTest` ディレクトリに `UnsafeCounterTest.kt` ファイルを作成します：
   
   ```kotlin
   ```
   { src="kotlinx-lincheck/UnsafeCounterTests.kt" include-lines="6-8,17-25" }

2. 同じディレクトリに `SafeCounterTest.kt` ファイルを作成します：

   ```kotlin
   ```
   { src="kotlinx-lincheck/SafeCounterTests.kt" include-lines="8-10,20-28" }
   
## JVM 固有のテストの作成 {id="write-jvm-specific-tests"}

[JVM をターゲットとするプラットフォームに対してのみ実行される](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-platform-specific-tests)テストを作成します：

1. [JVM 固有のテスト用ディレクトリ](#set-up-a-project)に `UnsafeCounterConcurrentTest.kt` ファイルを作成します：

   * Android + iOS – `shared/src/androidHostTest/kotlin`
   * Desktop + iOS – `shared/src/jvmTest/kotlin`
   * サーバーターゲットを持つ任意のプロジェクト – `core/src/jvmTest/kotlin`

   ```kotlin
   ```
   { src="kotlinx-lincheck/UnsafeCounterTests.kt" include-lines="3-6,26-40" }

2. 同じディレクトリに `SafeCounterConcurrentTest.kt` ファイルを作成します：

   ```kotlin
   ```
   { src="kotlinx-lincheck/SafeCounterTests.kt" include-lines="3-5,8,29-43" }

## テストの実行 {id="run-the-tests"}

この時点で、プロジェクトにはカウンターデータ構造の共有実装、共有テスト、およびカウンター用の JVM 固有テストが用意されているはずです。プロジェクトのディレクトリ構造は次のようになります：

<tabs>
<tab title="Android + iOS">
   <img src="android-ios-structure.png" 
        alt="Android および iOS プラットフォームのプロジェクトファイル構造のスクリーンショット。"
        width="300"/>
</tab>
<tab title="Server + iOS">
   <img src="server-ios-structure.png" 
        alt="サーバーおよび iOS プラットフォームのプロジェクトファイル構造のスクリーンショット。"
        width="300"/>
</tab>
<tab title="Desktop + iOS">
   <img src="desktop-ios-structure.png" 
        alt="デスクトップおよび iOS プラットフォームのプロジェクトファイル構造のスクリーンショット。"
        width="300"/>
</tab>
<tab title="Server + Desktop + iOS">
   <img src="server-desktop-ios-structure.png" 
        alt="サーバー、デスクトップ、および iOS プラットフォームのプロジェクトファイル構造のスクリーンショット。"
        width="300"/>
</tab>
</tabs>

個々のテストは、コンテキストメニューから実行するか、ショートカットを使用するか、あるいは Gradle タスクを実行することで実行できます。
`allTests` Gradle タスクを実行すると、プロジェクト内のすべてのテストが対応するテストランナーで実行されます：

![IntelliJ IDEA 内の Gradle プラグインで、**Tasks | Verification | allTests** タスクがハイライトされているスクリーンショット。](gradle-all-tests.png){width=300}

たとえば、JVM 固有のテストは JVM テストランナーで実行されます：

![テスト実行レポートのスクリーンショット。Lincheck テストには `jvm` タグが付いています。](tests-executed-with-jvm.png){width=300}

## JVM 以外のプラットフォームのサポート {id="support-for-platforms-other-than-the-jvm"}

将来的に Lincheck が他のプラットフォームをサポートする可能性は低いです。

Lincheck は[バイトコード操作](lincheck-testing-strategies.md#model-checking)のために JVM に大きく依存しており、そのため他のプラットフォームでモデル検査（Model checking）を実装することは困難です。さらに、Lincheck は決定論的なサンドボックス環境でコードをテストし、テスト結果はプラットフォームに関係なく同じになるため、複数のプラットフォームに対して同時にモデル検査を使用することにはほとんど価値がありません。

## 関連項目 {id="see-also"}

* [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) の詳細を確認する
* [Lincheck ドキュメント](lincheck-getting-started.md) を参照する