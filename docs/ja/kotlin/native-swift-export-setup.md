[//]: # (title: プロジェクトで Swift export を設定する)
<primary-label ref="beta"/>

Swift export を設定するには、ビルドファイルの `export { swift {} }` DSL を使用します。これにより、Swift モジュール名やコラップスルール（collapse rule）など、モジュールが Swift にどのようにエクスポートされるかを記述します。この DSL を使用するには、`@OptIn(ExperimentalSwiftExportDsl::class)` でオプトインしてください。

Swift export の出力を Xcode に接続する方法は 2 つあります。

* [Xcode との直接連携（Direct integration）](#direct-integration): Gradle は Xcode ビルドのビルドフェーズとして実行され、生成された Swift モジュールをアプリのビルドディレクトリに配置します。
* [Swift パッケージ生成（Swift package generation）](#swift-package-generation): Gradle は自己完結型の Swift パッケージを生成します。これを依存関係として Xcode プロジェクトや別の Swift パッケージに追加できるため、Xcode での個別のビルドフェーズは不要です。

> すでに Swift export が設定されている[公開サンプル](https://github.com/Kotlin/swift-export-sample)をクローンすることもできます。
> このサンプルには、設定例、実際に動作するパッケージの利用例、および既知の制限事項が含まれています。
>
{style="tip"}

## 直接連携 (Direct integration) {id="direct-integration"}

iOS フレームワークを Xcode プロジェクトに接続する[直接連携アプローチ](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html)は、IntelliJ IDEA の Kotlin Multiplatform プラグインまたは [Web ウィザード](https://kmp.jetbrains.com/)で作成された Kotlin Multiplatform プロジェクトの標準的な構成です。

### Kotlin プロジェクトの設定 {id="configure-kotlin-project"}

Xcode と直接連携するには、共有モジュールの `build.gradle.kts` ファイルを設定します。Xcode を Swift export のコンシューマーとして有効にし、以下の連携をセットアップするために、`xcodeIntegration()` の呼び出しを含める必要があります。

* Xcode が **Run Script** ビルドフェーズで実行する [`embedSwiftExportForXcode` タスク](#configure-xcode-project)の登録。
* エクスポートグラフを解決し、モジュールとその依存関係の Swift コードを生成して、Xcode 向けにコンパイルする Gradle 設定とタスクの追加。

エクスポートされたモジュールで宣言された依存関係は、自動的にエクスポートされます。

* 直接の `api` 依存関係は完全にエクスポートされます。つまり、そのパブリック API サーフェス全体が Swift で利用可能になります。
* 直接の `implementation` 依存関係および推移的依存関係は推移的にエクスポートされます。つまり、エクスポート対象モジュールのパブリック API に露出している API のみが Swift で利用可能になります。

以下のビルドファイルを、プロジェクトで Swift export をセットアップする際の出発点として使用できます。

```kotlin
// subproject/build.gradle.kts
import org.jetbrains.kotlin.gradle.swiftexport.ExperimentalSwiftExportDsl

kotlin {

    iosArm64()
    iosSimulatorArm64()

    // ":shared" の依存関係として ":subproject" を
    // エクスポートする際に使用される設定
    export {
        @OptIn(ExperimentalSwiftExportDsl::class)
        swift {
            // ルートモジュール名を設定
            moduleName = "Subproject"

            // コラップスルールを設定
            // 生成される Swift コードからパッケージプレフィックスを削除
            rootPackage = "com.subproject.library"
        }
    }
}
```

```kotlin
// shared/build.gradle.kts
import org.jetbrains.kotlin.gradle.swiftexport.ExperimentalSwiftExportDsl

kotlin {

    iosArm64()
    iosSimulatorArm64()

    export {
        @OptIn(ExperimentalSwiftExportDsl::class)
        swift {
            // ルートモジュール名を設定
            moduleName = "Shared"

            // コラップスルールを設定
            // 生成される Swift コードからパッケージプレフィックスを削除
            rootPackage = "com.example.sandbox"

            // このモジュールの Xcode 連携を有効化
            xcodeIntegration {
                // 外部モジュールのエクスポートを設定
                configure(libs.utils) {
                    // オプション: エクスポートされるモジュール名をオーバーライド
                    moduleName = "Utils"
                    // オプション: エクスポートされる依存関係のコラップスルールをオーバーライド
                    rootPackage = "com.example.utils"
                }
            }
        }
    }

    sourceSets {
        commonMain {
            dependencies {
                // これらの依存関係は自動的に
                // Swift export に含まれます
                api(project(":subproject"))
                api(libs.utils)
            }
        }
    }
}
```

直接連携では、`swiftmodule` ファイル、静的 `.a` ライブラリ、ヘッダーファイル、および `modulemap` ファイルを含む必要なすべてのファイルが自動的に生成され、Xcode のビルドディレクトリにコピーされます。

エクスポートされた依存関係のデフォルトの `moduleName` および `rootPackage` の値は、次の 2 つの方法でオーバーライドできます。

* 依存関係自身のビルドファイルの `export { swift {} }` ブロック内。
* その依存関係を使用するモジュールのビルドファイル内にある、`xcodeIntegration {}` ブロックの `configure()` 関数内。この関数は、プロジェクト依存関係、外部依存関係、およびバージョンカタログアクセサーを受け入れます。

複数の値が存在する場合、Swift export は次の順序で最初に見つかった有効な値を適用します。

1. 利用側モジュールによって `xcodeIntegration {}` ブロックで設定された値。
2. 依存関係自身がそのビルドファイルで宣言した値。
3. 依存関係の座標（Coordinates）から導出されたデフォルト値。

依存関係によって宣言された設定は公開（発行）可能です。ライブラリの作者がそのライブラリにオプションのオーバーライドを提供している場合、Gradle は Swift export 時にそれらを自動的に取得して適用します。一方、`xcodeIntegration {}` ブロックで宣言されたオーバーライドはローカルビルドにのみ適用され、公開されることはありません。

> エクスポートグラフに含まれていない依存関係に対して `configure()` を呼び出した場合、または 2 つのエクスポートされた依存関係が同じ Swift モジュール名を持つ場合、ビルドは失敗します。
>
{style="warning"}

### Xcode プロジェクトの設定 {id="configure-xcode-project"}

Swift export をプロジェクトに統合するように Xcode を設定するには:

1. Xcode でプロジェクト設定を開きます。
2. **Build Phases** タブで、`embedAndSignAppleFrameworkForXcode` タスクを含む **Run Script** フェーズを探します。
3. Run Script フェーズ内のスクリプトを `embedSwiftExportForXcode` タスクに置き換えます。[上記の例](#configure-kotlin-project)を使用する場合:

   ```bash
   ./gradlew :shared:embedSwiftExportForXcode
   ```

   ![Swift export スクリプトの追加](xcode-swift-export-run-script-phase.png){width=700}

4. プロジェクトをビルドします。

ビルドにより、出力ディレクトリに Swift モジュールが生成されます。

## Swift パッケージ生成 (Swift package generation) {id="swift-package-generation"}

直接連携の代替手段として、Swift Export は Swift API ソース、ブリッジおよびランタイムヘッダー、そしてコンパイル済み Kotlin ライブラリを含む XCFramework から構成される Swift パッケージを生成できます。

この場合、Xcode プロジェクトでその Swift パッケージをそのまま利用できます。Xcode が Swift ソースをコンパイルするため、Xcode 側の Gradle ビルドフェーズは不要です。パッケージの生成は Xcode がインストールされた macOS 上で行い、iOS アプリのデプロイメントターゲットを **iOS 18.0** 以降に設定してください。

共有モジュールでは、[直接連携](#configure-kotlin-project)で使用される `xcodeIntegration` の代わりに `swiftPackageIntegration` を有効にします。直接連携から移行する場合は、Xcode から `embedSwiftExportForXcode` の Run Script も削除してください。

```kotlin
// shared/build.gradle.kts
import org.jetbrains.kotlin.gradle.swiftexport.ExperimentalSwiftExportDsl

kotlin {
    iosArm64()
    iosSimulatorArm64()

    export {
        @OptIn(ExperimentalSwiftExportDsl::class)
        swift {
            moduleName = "Shared"
            rootPackage = "com.example.sandbox"

            swiftPackageIntegration {
                // オプション: パッケージの出力ディレクトリを指定
                outputDirectory.set(
                    layout.projectDirectory.dir("SwiftPackage")
                )
            }
        }
    }
}
```

`outputDirectory` はオプションであり、デフォルトではモジュールのビルドスクリプトと同じ階層の `SwiftPackage` ディレクトリになります。パッケージには設定された Apple ターゲット（この例では iOS デバイスおよびシミュレーター）が含まれます。依存関係のエクスポートをカスタマイズするには、直接連携の例と同様に、`swiftPackageIntegration` の内部に `configure()` の呼び出しを配置します。

手順の一例:

1. `shared/src/commonMain/kotlin/Greeting.kt` で関数を宣言します。

    ```kotlin
    package com.example.sandbox
    
    fun greeting(): String = "Hello from Kotlin"
    ```

2. 必要な Kotlin バイナリ構成のエクスポートタスクを実行します。

    ```bash
    # shared/SwiftPackage/Debug を生成
    ./gradlew :shared:exportDebugSwiftPackage
    
    # shared/SwiftPackage/Release を生成
    ./gradlew :shared:exportReleaseSwiftPackage
    ```

3. Xcode で、**File | Add Package Dependencies | Add Local** を選択し、`shared/SwiftPackage/Debug` または `shared/SwiftPackage/Release` を選択します（それらの親ディレクトリではありません）。

4. アプリターゲットに **SharedLibrary** プロダクトを追加します。プロダクト名は、設定された `moduleName` の後に `Library` が付いた名前になります。Swift の `import` では `Shared` 単体を使用します。

5. モジュールをインポートし、Swift からエクスポートされた関数を呼び出します。パッケージは `rootPackage` で指定されているため、`greeting()` を直接呼び出すことができます。

    ```swift
    import Shared
    
    print(greeting())
    ```

Kotlin コードまたはエクスポート設定を変更した場合は、エクスポートタスクを再実行してからアプリをリビルドしてください。Xcode のビルド構成を切り替えても、パッケージディレクトリは自動的には切り替わりません。`Debug` への依存関係は引き続き Debug 用の Kotlin バイナリを使用します。リリース用バイナリが必要な場合は、`Release` パッケージを選択してください。

Swift パッケージ生成に関する既知の問題:

* 現在、`swiftPMDependencies` 経由でインポートされた依存関係はサポートされていません。
* 生成されたパッケージによって SwiftUI プレビューがクラッシュする場合は、**Editor | Canvas | Use Legacy Previews Execution** を試すか、パッケージプロダクトを dynamic（動的ライブラリ）に設定してください（[KT-91412](https://youtrack.jetbrains.com/issue/KT-91412) を参照）。

## 現在の制限事項 {id="current-limitations"}

Swift export 全般に関する既知の問題:

* Swift export DSL には、リンクタスク用の引数を含め、コンパイラ引数を渡すための API がありません。代わりに、必要なオプションを `compilerOptions {}` ブロック内の*モジュールレベル*で設定してください。プロジェクトで Swift export DSL を介してコンパイラ引数を渡す必要がある場合は、[YouTrack](https://kotl.in/issue) でユースケースをお知らせください。
* オプトインが必要な宣言を使用する場合は、エクスポート側モジュールの Gradle ビルドファイルに明示的な `optIn` コンパイラオプションを追加してください。たとえば、`kotlinx.datetime` ライブラリの場合は以下のようになります。

  ```kotlin
  export {
      swift {
          moduleName = "Shared"

          xcodeIntegration {
              configure("org.jetbrains.kotlinx:kotlinx-datetime:%dateTimeVersion%") {
                  moduleName = "KotlinDateTime"
                  rootPackage = "kotlinx.datetime"
              }
          }
      }
  }

  // モジュールレベルで個別の opt-in ブロックを追加
  compilerOptions {
      optIn.add("kotlin.time.ExperimentalTime")
  }
  ```

## 次のステップ {id="what-s-next"}

* [Kotlin の宣言が Swift にどのようにマッピングされるかを確認する](native-swift-export-mappings.md)
* [Objective-C 相互運用から Swift export への移行](native-swift-export-migration-guide.md)
* [iOS 連携方法の詳細を学ぶ](https://kotlinlang.org/docs/multiplatform/multiplatform-ios-integration-overview.html)