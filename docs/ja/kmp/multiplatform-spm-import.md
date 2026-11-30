[//]: # (title: KMPモジュールへの依存関係としてSwiftパッケージを追加する)
<primary-label ref="alpha"/>

<tldr>
   <p>Swift Package Manager（SwiftPM）はCocoaPodsと同様の役割を果たします。
   iOSアプリのネイティブiOS依存関係を意識することなく統合・管理できます。</p>
   <p>ここでは、KMPプロジェクトにSwiftPM依存関係を設定する方法と、
   必要に応じてKMPの構成をCocoaPodsからSwiftPMへ移行する方法を説明します。</p>
</tldr>

> この機能は[アルファ版（Alpha）](https://kotlinlang.org/docs/components-stability.html#stability-levels-explained)です。
> 問題やフィードバックがありましたら、専用のKotlin Slackチャンネル（[#kmp-swift-package-manager](https://kotlinlang.slack.com/archives/C09TW68099C)）で共有してください。
>
{style="note"}

SwiftPMインポート連携機能を備えたKotlin Gradleプラグインを使用すると、Appleターゲット向けに宣言されたSwiftPM依存関係を利用して、Objective-CおよびSwiftコードからObjective-C APIをインポートできます。

推移的依存関係（SwiftPMインポートを使用しているプロジェクトに依存するプロジェクト）に対しては、Kotlin GradleプラグインがSwiftPM依存関係から必要なマシンコードを自動的に提供します。
例えば、Kotlin/Nativeテストの実行時やフレームワークのリンク時などに追加の設定を行う必要はありません。

> SwiftPMインポートを使用しているKMPモジュール自体をSwiftパッケージとして[エクスポート](multiplatform-spm-export.md)することは現時点ではサポートされておらず、正常に動作しない可能性があります。
> 詳細についてはこちらの[YouTrack課題](https://youtrack.jetbrains.com/issue/KT-84420)を確認し、ユースケースをお知らせください。
>
{style="note"}

プロジェクトを設定する手順：

1. [開発環境のセットアップ](#set-the-kotlin-multiplatform-gradle-plugin-version)
2. [KMPモジュールへのSwiftPM依存関係の追加と使用](#add-and-use-swiftpm-dependencies)

## Kotlin Multiplatform Gradleプラグインのバージョンを設定する {#set-the-kotlin-multiplatform-gradle-plugin-version}

SwiftPMインポート機能を試すには、Kotlin Multiplatform Gradleプラグインのバージョン **%kotlinEapVersion%** を使用していることを確認してください。
`gradle/libs.versions.toml` ファイルの例：

```toml
[versions]
kotlin = "%kotlinEapVersion%"

[plugins]
kotlin-multiplatform = { id = "org.jetbrains.kotlin.multiplatform", version.ref = "kotlin" }
```

## SwiftPM依存関係の追加と使用 {#add-and-use-swiftpm-dependencies}

> 実際の動作例については、以下のサンプルプロジェクトを参照してください。
> 
> * [SwiftUIとFirebaseのサンプルアプリ](https://github.com/Kotlin/kmp-with-swiftpm-firebase-sample): `master` ブランチはSwiftPMを使用、`cocoapods` ブランチはCocoaPodsを使用。
> * [Compose Multiplatform iOSサンプルアプリ](https://github.com/Kotlin/kmp-with-cocoapods-compose-sample/tree/spm_import): `master` ブランチはCocoaPodsを使用、`spm_import` ブランチはSwiftPMを使用。
>
{type="tip"}

### ビルドの設定 {id="configure-the-build"}

特定のSwiftPM依存関係は、Appleターゲットが宣言されている `build.gradle.kts` ファイル内の `swiftPMDependencies {}` ブロックに追加できます。
例えば、Firebaseの場合は次のようになります。

```kotlin
kotlin {
    iosArm64()
    iosSimulatorArm64()

    swiftPMDependencies {
        // FirebaseAnalyticsをKotlinコードにインポート
        swiftPackage(
            url = url("https://github.com/firebase/firebase-ios-sdk.git"),
            version = from("12.5.0"),
            products = listOf(product("FirebaseAnalytics")),
        )
        // swift-protobufはFirebaseの推移的依存関係であるため、
        // 特定のバージョンを使用したい場合にのみ含める必要があります
        swiftPackage(
            url = url("https://github.com/apple/swift-protobuf.git"),
            version = exact("1.32.0"),
            products = listOf(),
        )
    }
}
```

SwiftPM連携はClangモジュールのインポートに基づいています。
デフォルトでは、インポートメカニズムは指定されたSwiftパッケージ内のClangモジュールを自動的に検出し、利用可能なすべてのモジュールをKotlinコードからアクセスできるようにします。これはSwiftやObjective-CにおけるAPIの可視性の仕組みと似ています。
<!-- TODO link to where it is explained? -->

デフォルトの挙動およびモジュールの自動検出を無効にするには、`discoverClangModulesImplicitly` を `false` に設定します。
モジュール検出が無効になっている場合、SwiftPMインポートはプロダクト名をClangモジュール名として使用します。

プロダクト名と異なる名前を持つClangモジュールをインポートするには、`importedClangModules` パラメーターを使用します。例：

```kotlin
kotlin {
    swiftPMDependencies {
        // 'discoverClangModulesImplicitly'が'true'に設定されている場合、
        // 以下の'importedClangModules'パラメーターは無視されます
        discoverClangModulesImplicitly = false

        // インポートされるパッケージ、そのプロダクト、およびClangモジュール
        swiftPackage(
            url = url("https://github.com/firebase/firebase-ios-sdk.git"),
            version = from("12.5.0"),
            products = listOf(
                product("FirebaseAnalytics"),
                product("FirebaseFirestore")
            ),
            importedClangModules = listOf(
                "FirebaseAnalytics", 
                // FirebaseFirestoreのObjective-C APIは
                // 'FirebaseFirestoreInternal' Clangモジュール内に配置されています
                "FirebaseFirestoreInternal"
            ),
        )
    }
}
```

### プラットフォーム制約の設定 {id="set-platform-constraints"}

一部のSwiftPM依存関係は、ビルドスクリプト内のすべてのターゲット向けにコンパイルできなかったり、有効なAPIを提供できなかったりする場合があります。
例えば、Google Maps SDKは現在iOSターゲットのみをサポートしています。

プロジェクトがiOSのみをターゲットにしている場合、プラットフォームを明示的に宣言する必要はありません。
ただし、別のターゲット（macOSなど）を追加した場合は、依存関係ごとにプラットフォーム制約を指定する必要があります。

関連するコンパイルに対してのみ依存関係が適用されるようにするには、`product` 仕様の `platforms` パラメーターで正しいターゲットを指定します。

```kotlin
kotlin {
    iosArm64()
    iosSimulatorArm64()
    macosArm64()

    swiftPMDependencies {
        swiftPackage(
            url = url("https://github.com/googlemaps/ios-maps-sdk.git"),
            version = exact("10.3.0"),
            products = listOf(
                product(
                    "GoogleMaps", 
                    platforms = setOf(
                        // `GoogleMaps` パッケージは
                        // iOSのコンパイルからのみ参照可能になります
                        iOS()
                    )
                )
            )
        ) 
    }
}
```

### SwiftPM連携タスクの実行 {id="run-the-swiftpm-integration-task"}

SwiftPMインポートのツールは、現在のSwiftPM依存関係のリストを追跡するための中間パッケージを生成します。
プロジェクトに初めてSwiftPM依存関係を追加する際は、生成されたパッケージをXcodeプロジェクトにリンクする必要があります。

リンクを行うには、プロジェクトのディレクトリで以下のコマンドを実行し、専用のGradleタスクを実行します。

```shell
XCODEPROJ_PATH='/path/to/project/iosApp/iosApp.xcodeproj' ./gradlew :kotlin-library:integrateLinkagePackage
```

このコマンドはSwiftPMパッケージを生成し、Xcodeプロジェクトに必要な変更を加えます。
生成されたパッケージと更新されたXcodeプロジェクトの両方を、必ずリポジトリにコミットしてください。

初回連携後は、SwiftPMの依存関係セットやそのバージョンを変更するたびに、このシンセティックパッケージが自動的に更新されます。

### インポートされたAPIの使用 {id="use-imported-apis"}

インポートされたObjective-C APIは、`swiftPMImport` プレフィックスで始まり、プロジェクトのGradle名とそのグループ名で終わる名前空間に含まれます。

例えば、Kotlinのビルドスクリプトでグループ名を次のように指定しているとします。

```kotlin
// subproject/build.gradle.kts
group = "groupName"
```

ここで、`groupName` はプロジェクトのGradleグループ名で、`subproject` はプロジェクト名です。
これで、そのモジュールの `iosMain` ソースセットでFirebase APIをインポートできるようになります。例：

```kotlin
// subproject/src/iosMain/kotlin/useFirebaseAnalytics.kt
import swiftPMImport.groupName.subproject.FIRAnalytics
import swiftPMImport.groupName.subproject.FIRApp
```

## 生成される `Package.resolved` ファイル {id="generated-package-resolved-files"}

Swiftパッケージに依存するビルドをより安定させるため、SwiftPMインポートツールは `Package.resolved` ファイルを用いたロック機構を導入しています。これらは初回のパッケージ解決時に各サブプロジェクト向けに生成されます。

デフォルトでは、これらのファイルは `.swiftpm-locks/default/swiftImport` ディレクトリ内のシンセティックパッケージ内に配置された単一の `Package.resolved` ファイルにマージされます。
この共有ロックファイルがプロジェクトのビルドに使用されることで、すべてのサブプロジェクトが同一バージョンのSwiftパッケージを使用するようになります。
[サブプロジェクトのグループ化や同期からの除外](#customize-aggregation-of-swift-package-versions)によって、ロックファイルのマージ動作をカスタマイズすることも可能です。

すべてのビルドで同一の依存関係が使用されるようにするため、ロックファイルはリポジトリにコミットする必要があります。
ファイル管理を簡潔にするため、`.swiftpm-locks` ディレクトリ全体をリポジトリにコミットできます。
依存関係の同期に不可欠なのは `Package.resolved` ファイルのみですが、ディレクトリ全体が存在することで初回ビルド時の解決処理を高速化できます。

ビルドスクリプト内のSwiftPM依存関係のセットやバージョンを変更すると、ロックファイルは自動的に更新されます。
また、[ロックファイルの更新を手動で強制](#force-an-update-of-the-lock-file)することも可能です。

### Swiftパッケージバージョンの集約のカスタマイズ {#customize-aggregation-of-swift-package-versions}

すべてのサブプロジェクトに `default` グループを使用する代わりに、カスタムグループを定義してグループごとに個別の `Package.resolved` ロックファイルを生成できます。

マージの動作は、`swiftDependencies {}` ブロック内の `packageResolvedSynchronization` オプションで制御します。

```kotlin
kotlin {
    swiftDependencies {
        // `packageResolvedSynchronization` に値が設定されていない場合、
        // サブプロジェクトには以下のように設定されたものとして
        // デフォルトのグループ識別子が割り当てられます。
        // packageResolvedSynchronization = identifier("default")
    }
}
```

マージ動作をカスタマイズするには、各サブプロジェクトにデフォルト以外のグループ識別子を割り当てます。
以下の例では、サブプロジェクト `one` と `two` が同一の `custom` パッケージバージョンセットを使用し、サブプロジェクト `three` はデフォルトのセットを使用します。

<Tabs>
<TabItem title="Subproject &quot;one&quot;">

```kotlin
// one/build.gradle.kts

kotlin {
    swiftDependencies {
        packageResolvedSynchronization = identifier("custom"),
        ...
    }
}
```
</TabItem>

<TabItem title="Subproject &quot;two&quot;">

```kotlin
// two/build.gradle.kts

kotlin {
    swiftDependencies {
        packageResolvedSynchronization = identifier("custom"),
        ...
    }
}
```

</TabItem>

<TabItem title="Subproject &quot;three&quot;">

```kotlin
// three/build.gradle.kts

kotlin {
    swiftDependencies {
        // デフォルトの識別子が使用されます（以下のように設定された場合と同様）：
        // packageResolvedSynchronization = identifier("default")
        ...
    }
}
```

</TabItem>

</Tabs>

サブプロジェクトの同期メカニズムを完全に無効にしたい場合は、`identifier()` の代わりに `noSynchronization()` 呼び出しを使用します。

```kotlin
kotlin {
    swiftDependencies { 
        // このサブプロジェクトのPackage.resolvedファイルは
        // 他のファイルとマージされません
        packageResolvedSynchronization = noSynchronization()
    }
}
```

同期が無効化されたサブプロジェクトには、それぞれの `Package.resolved` ロックファイルが生成され、サブプロジェクトディレクトリ内の `build.gradle.kts` ファイルの隣に配置されます。

デフォルトの同期と同様に、カスタマイズされたサブプロジェクトのすべての `Package.resolved` ファイルもリポジトリにコミットする必要があります。

### ロックファイルの更新を強制する {#force-an-update-of-the-lock-file}

手動でロックファイルの更新を強制したい場合：

1. ロックファイルを更新したいすべてのサブプロジェクトの `build` ディレクトリを削除します。
2. 既存の `Package.resolved` ファイルを削除します。
   * 特定の同期設定がないサブプロジェクトの場合は、`.swiftpm-locks/default/` ディレクトリを削除します。
   * [カスタム同期グループ](#customize-aggregation-of-swift-package-versions)を持つサブプロジェクトの場合は、`.swiftpm-locks/<group-name>/` ディレクトリを探して削除します。
   * `noSynchronization()` が設定されているサブプロジェクトの場合は、サブプロジェクトディレクトリ内の `Package.resolved` ファイルを探して削除します。
3. 依存関係解決タスクを再度実行します：`./gradlew :yourModuleName:fetchSyntheticImportProjectPackages`

## その他のインポートオプション {id="additional-import-options"}

### ローカルSwiftパッケージのインポート {id="importing-local-swift-packages"}

SwiftPMインポートメカニズムでは、ローカルファイルシステムからSwiftパッケージをインポートすることも可能です。

`/path/to/ExamplePackage` ディレクトリに以下のマニフェストを持つSwiftパッケージがあるとします。

```swift
// /path/to/ExamplePackage/Package.swift
let package = Package(
  name: "ExamplePackage",
  platforms: [.iOS("15.0")],
  products: [
    .library(name: "ExamplePackage", targets: ["ExamplePackage"]),
  ],
  dependencies: [
    .package(url: "https://github.com/grpc/grpc-swift.git", exact: "1.27.0",),
  ],
  targets: [
    // このターゲットはSwift（@objc API付き）またはObjective-Cで実装できます
    .target(name: "ExamplePackage", dependencies: [.product(name: "GRPC", package: "grpc-swift")]),
  ]
)
```
{collapsible="true" collapsed-title-line-number="3"}

これをKotlinのビルドスクリプトにインポートするには、`localSwiftPackage` APIを使用します。

```kotlin
// <projectDir>/shared/build.gradle.kts
kotlin {
    swiftPMDependencies {
        localSwiftPackage(
            directory = project.layout.projectDirectory.dir("/path/to/ExamplePackage/"),
            products = listOf("ExamplePackage")
        )
    }
}
```

Gradleファイルを同期してSwiftPMインポートを実行し、インポートされたAPIをKotlinコードで使用します。

```kotlin
// /path/to/shared/src/appleMain/kotlin/useExamplePackage.kt

@OptIn(kotlinx.cinterop.ExperimentalForeignApi::class)
fun useExamplePackage() {
    // Swiftパッケージが正常にインポートされている場合、
    // IDEがこのクラスに対する正しいインポートを提案します
    HelloFromExamplePackage().hello()
}
```

### デプロイバージョンの指定 {id="specific-deployment-versions"}

依存関係でより高い[デプロイバージョン（Deployment Version）](https://developer.apple.com/documentation/packagedescription/supportedplatform)が必要な場合は、`*MinimumDeploymentTarget` パラメーターで指定します。例えば、iOSの場合は次のようになります。

```kotlin
kotlin {
    swiftPMDependencies {
        iosMinimumDeploymentTarget.set("16.0")
    }
}
```

### Swiftパッケージの場所とバージョン {id="location-and-version-of-swift-packages"}

`Package.swift` マニフェストファイルと同様に、`swiftPackage()` 呼び出しでSwiftパッケージの場所とバージョンを指定できます。
それぞれ排他的な複数の指定方法が用意されています。

場所を設定するには、URLまたは[SwiftPMレジストリID](https://docs.swift.org/swiftpm/documentation/packagemanagerdocs/usingswiftpackageregistry)を使用できます。

```kotlin
swiftPackage(
    // 選択肢1: URL文字列
    // パッケージのGitリポジトリを指します
    url = url("https://github.com/firebase/firebase-ios-sdk.git")

    // 選択肢2: Swift Package Registry ID
    // 上記リンク先のAppleのパッケージレジストリ利用に関するドキュメントを参照してください
    repository = id("...")
)
```

バージョンを指定するには、以下のGradle形式およびGit形式のバージョン指定を使用します。

```kotlin
swiftPackage(
    // Gradleの 'require' バージョン制約と同様で、
    // 指定されたバージョン以降に対応します
    version = from("1.0")

    // Gradleの 'strict' バージョン制約と同様で、
    // 指定されたバージョンに正確に一致します
    version = exact("2.0")

    // Git固有のバージョン指定で、
    // 指定されたブランチまたはリビジョンに一致します
    version = branch("master")
    // または
    version = revision("e74b07278b926c9ec6f9643455ea00d1ce04a021")
)
```

## ダイナミックKotlin/Nativeフレームワークにおける既知の制限事項 {id="known-limitations-with-dynamic-kotlin-native-frameworks"}

現在、SwiftPMインポート連携は、ダイナミックKotlin/Nativeフレームワークの生成時に発生し得るすべてのエッジケースをサポートしているわけではありません。Xcodeでのビルド時に問題が発生したり、実行時に警告が表示されたりすることがあります。例：

* `Undefined symbols for architecture ...: "...", referenced from: ld: symbol(s) not found ...`
* `dyld: Symbol not found: ...`
* `objc[...]: Class _Foo is implemented in both /path/to/Shared and /path/to/Bar. This may cause spurious casting failures and mysterious crashes. One of the duplicates must be removed or renamed.`

これらの問題に対する一般的な対処法は、`isStatic` プロパティを `true` に設定してフレームワークのリンケージモードを変更することです。

```kotlin
// shared/build.gradle.kts
kotlin {
    listOf(
        iosArm64(),
        iosSimulatorArm64()
    ).forEach { iosTarget ->
        iosTarget.binaries.framework {
            baseName = "Shared"

            // このプロパティを "true" に設定します
            isStatic = true
        }
    }
}
```

これらの問題が発生した場合で、`isStatic=false` を維持する必要がある場合や、このプロパティを変更してもビルドエラーが解決しない場合は、Slackチャンネルでお知らせください。[招待](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)を取得して、[#kmp-swift-package-manager](https://kotlinlang.slack.com/archives/C09TW68099C) にご参加ください。

## 次のステップ {id="what-s-next"}

[KMPプロジェクトにおけるCocoaPodsからSwiftPM依存関係への移行](multiplatform-cocoapods-spm-migration.md)の詳細を確認してください。