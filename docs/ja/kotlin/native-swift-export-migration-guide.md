[//]: # (title: Objective-C相互運用からSwift exportへの移行)
<primary-label ref="beta"/>

従来、KotlinコードをSwiftで利用するには、[Objective-Cフレームワーク](native-objc-interop.md)を介した間接的な方法しかありませんでした。
[Swift export](native-swift-export.md)は、その代わりにKotlinソースから本物のSwift APIを生成するため、中間にObjective-Cレイヤーが存在しません。

本ガイドでは、これら2つのアプローチを比較し、既存のKotlin MultiplatformプロジェクトをObjective-CフレームワークからSwift exportへ移行する方法について説明します。

1. Gradleビルドを `binaries.framework {}` から `export { swift {} }` ブロックへ[切り替えます](#update-the-gradle-configuration)。
2. Xcodeプロジェクトを直接統合（direct integration）またはSwiftパッケージ統合（Swift package integration）へ[切り替えます](#update-the-xcode-project)。
3. Swift exportが公開するパブリックな宣言や依存関係を制御するために、[エクスポートされるKotlin APIを準備します](#prepare-the-kotlin-api)。
4. Swift側ではほぼすべてのKotlin宣言の形式が変わるため、[Swiftコードを書き換えます](#update-the-swift-code)。

> Swift exportがすでに設定されている[公開サンプルプロジェクト](https://github.com/Kotlin/swift-export-sample)も確認してみてください。
>
{style="tip"}

## 要件を確認する {id="check-the-requirements"}

Swift exportは[ベータ版（Beta）](components-stability.md#stability-levels-explained)であり、Objective-Cを介した相互運用よりも厳しい要件があります。移行を開始する前に、すべて確認してください。

| 要件 | 詳細 |
|---|---|
| Kotlin | 2.5.0以降。コンパイラプラグインおよびKSPプロセッサは、そのKotlinバージョンと互換性のあるバージョンである必要があります。以前のバージョンには、非推奨となった `swiftExport {}` DSLが存在します。 |
| ビルドツール | Gradle 8.14以降。プロジェクトにAndroidターゲットが含まれる場合はAndroid Gradle plugin 8.8.2以降。 |
| デプロイターゲット | iOS 18.0、macOS 15.0、tvOS 18.0、またはwatchOS 11.0以降。生成される並行処理サポートは新しいAppleランタイムAPIに依存しているため、これより低いデプロイターゲットではビルドが失敗します。 |
| Xcode | Xcode 16以降（`ENABLE_USER_SCRIPT_SANDBOXING` が `NO` に設定されていること）。 |
| Xcode統合タイプ | [CocoaPods統合](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)はサポートされていません。移行を開始する前に、まずプロジェクトを[Swiftパッケージ統合](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-export.html)または[直接統合](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html)へ移行してください。 |

アプリが古いiOSバージョンをサポートしなければならないなど、プロジェクトがこれらの要件のいずれかをまだ満たせない場合は、部分的に適用するのではなく、移行を延期してください。

> Swift exportとObjective-C相互運用は同じGradleモジュール内で共存できますが、両方を同じXcodeターゲットにリンクしないでください。2つのKotlinランタイムが埋め込まれてしまいます。プロジェクトに複数のAppleターゲットがある場合は、1つずつ移行してください。
>
{style="note"}

## 現在のセットアップを確認する {id="review-your-current-setup"}

変更を加える前に、プロジェクトに関する以下の情報を収集してください。

* Appleアプリが利用しているアンブレラ（umbrella）Kotlinモジュール、フレームワークの `baseName`、および `export()` にリストされている依存関係。
* フレームワークをリンクしているXcodeプロジェクトとターゲット、それらのビルドフェーズとビルド設定、および使用している統合タイプ（直接統合、CocoaPods、またはカスタムXCFramework設定によって生成されたSwiftパッケージ）。
* Objective-Cエクスポートに関与しているKotlinの依存関係およびコンパイラプラグイン（特に [SKIE](https://skie.touchlab.co/) および KMP-NativeCoroutines）。
* Objective-C相互運用に固有のKotlinアノテーション（`@ObjCName`、`@HiddenFromObjC`、`@ShouldRefineInSwift`、`@Throws`、および `@NativeCoroutines` などのKMP-NativeCoroutinesアノテーション）。
* Swiftコードで使用されているObjective-C特有のイディオム（`FooKt.` ファイルファサード、`KotlinInt` などのボックス化された型、`companion`、`doCopy()`、完了ハンドラー（completion handler）、および `onEnum(of:)` などのSKIEヘルパー）。

後から発生した失敗が移行によるものだと特定できるように、開始する前に一度プロジェクトをビルドしておいてください。

## Gradle設定を更新する {id="update-the-gradle-configuration"}

アンブレラモジュールのフレームワーク宣言を、`kotlin {}` エクステンションの `export {}` ブロックに置き換えます。

<compare first-title="変更前" second-title="変更後">
    <code-block lang="kotlin">
        kotlin {
            listOf(iosArm64(), iosSimulatorArm64()).forEach {
                it.binaries.framework {
                    baseName = "Shared"
                    isStatic = true
                    export(project(":models"))
                }
            }
        }
    </code-block>
    <code-block lang="kotlin">
        kotlin {
            iosArm64()
            iosSimulatorArm64()
            export {
                swift {
                    // このモジュールに対して従来のフレームワーク名を維持します。エクスポートされた依存関係にはそれぞれ固有のSwiftモジュール名が付きます
                    moduleName = "Shared"
                    // 生成されたSwiftコードからパッケージプレフィックスを削除します
                    rootPackage = "com.example.shared"
                    // このモジュールのXcode統合を有効にします
                    xcodeIntegration {
                        // オプション: エクスポートされた依存関係のオプションをオーバーライドします
                        configure(project(":models")) {
                            moduleName = "Models"
                            rootPackage = "com.example.models"
                        }
                    }
                }
            }
            sourceSets {
                commonMain.dependencies {
                    // 直接のapi依存関係は完全にエクスポートされます
                    api(project(":models"))
                }
            }
        }
    </code-block>
</compare>

エクスポートされた各Gradleプロジェクトには、それぞれ独自のSwiftモジュールが割り当てられます。従来のフレームワーク名を維持しても、インポートが維持されるのはそのモジュールからの宣言のみです。マルチモジュールアプリでは、エクスポートされた依存関係からの宣言に対するインポートも、新しいモジュール名に更新してください。

ビルドファイルを書き換える際は、以下の相違点に留意してください。

* Swift exportは独自の静的ライブラリをビルドするため、`binaries.framework {}` ブロックは不要になります。別の利用者が引き続きObjective-Cフレームワークに依存している場合を除き、削除してください。`baseName`、`isStatic`、`export()`、`transitiveExport`、および `linkerOpts` オプションはSwift exportには影響しません。
* `export()` リストはなくなりました。直接の `api` 依存関係は完全にエクスポートされますが、`implementation` および推移的依存関係は、エクスポートされたパブリックAPIから到達可能な範囲でのみエクスポートされます。依存関係のオプションをオーバーライドしたり、`SwiftExportVisibility.HIDDEN` で除外したりするには、`xcodeIntegration {}` または `swiftPackageIntegration {}` ブロック内の `configure()` 関数を使用します。
* アンブレラモジュールは、使用する統合を宣言する必要があります。`xcodeIntegration()` は直接統合用の `embedSwiftExportForXcode` タスクを登録し、`swiftPackageIntegration()` はSwiftパッケージ統合用の `export<BuildType>SwiftPackage` タスクを登録します。いずれかを指定しないと、統合タスクは登録されません。異なる利用者が異なる出力を必要とする場合は、両方を宣言することもできます。
* `export { swift {} }` ブロックと非推奨の `swiftExport {}` ブロックを併用しないでください。ビルドエラーになります。`rootPackage` は、以前のDSLで使用されていた `flattenPackage` に対応します。
* コンパイラ引数は通常の `compilerOptions {}` ブロックに記述します。KDocコメントはデフォルトでエクスポートされるため、`-Xexport-kdoc` 引数は不要です。

### Objective-C関連のツールを削除する {id="remove-the-tooling-related-to-objective-c"}

Objective-C相互運用の制限に対処するためのほとんどのツールには、Swift exportにおける同等機能が存在します。

<deflist type="medium">
    <def title="CocoaPodsプラグイン">
        <p><code>kotlin("native.cocoapods")</code> プラグインと <code>cocoapods {}</code> ブロック、および <code>Podfile</code> からポッド（pod）を削除します。Swift exportはCocoaPodsをサポートしていないため、移行前の独立したステップとしてプロジェクトをローカルSwiftパッケージに移行し、その後Swiftパッケージ統合を使用してください。</p>
    </def>
    <def title="SKIE">
        <p>プラグインと <code>skie {}</code> ブロックを削除します。Swift exportは主要なSKIE機能をネイティブにカバーしています。sealed階層は <code>sealedType()</code> 関数によってSwiftの <code>enum</code> 型になり、suspend関数は <code>async</code> 関数になり、Flowは <code>AsyncSequence</code> になります。</p>
    </def>
    <def title="KMP-NativeCoroutines">
        <p>移行中は、Gradleプラグイン、KSPプロセッサ、およびそのアノテーションをSwift export互換モードのまま維持してください。これにより既存のSwift側の呼び出し元コードが動作し続け、差分を大幅に小さく抑えることができます。呼び出し元が生成されたSwift export APIを直接使用するように変更した後に、これらをクリーンアップできます。</p>
    </def>
    <def title="XCFrameworkおよびSwiftパッケージ配布">
        <p>カスタムのXCFrameworkパブリッシュ、KMMBridge、または <code>multiplatform-swiftpackage</code> プラグインを、<code>swift {}</code> ブロック内の組み込みSwiftパッケージ統合である <code>swiftPackageIntegration()</code> 関数に置き換えます。</p>
    </def>
    <def title="残存するGradleプロパティ">
        <p><code>kotlin.native.cocoapods.&#42;</code> などのプロパティやSKIE固有のプロパティを削除します。</p>
    </def>
</deflist>

Swift exportにおけるコルーチンのサポートは、依存関係グラフに `kotlinx.coroutines` が含まれている場合に自動的に有効になります。

## Xcodeプロジェクトを更新する {id="update-the-xcode-project"}

Swift exportは2つの統合タイプをサポートしており、Xcodeの変更内容は選択した統合タイプによって異なります。

* [直接統合](#migrate-to-the-direct-integration)では、ビルドごとにGradleを呼び出す **Run Script** ビルドフェーズを維持します。
* [Swiftパッケージ統合](#migrate-to-the-swift-package-integration)では、Xcodeプロジェクトがパッケージ依存関係として消費するローカルSwiftパッケージを生成します。

Xcodeプロジェクトが現在Kotlinコードをどのように消費しているかに基づいて、Swift exportの統合タイプを選択してください。

<deflist type="medium">
    <def title="直接統合（Direct integration）">
        <p>直接統合を維持します。これは現在のセットアップに最も近い同等機能であるため、移行による影響はRun Scriptフェーズとビルド設定のみにとどまります。</p>
    </def>
    <def title="CocoaPods">
        <p>CocoaPodsは非推奨であり、Swift exportではサポートされていません。まずプロジェクトをCocoaPodsからローカルSwiftパッケージに移行し、その後にSwift exportへ移行してください。プロジェクトの異なる部分が変更されるため、両方を同時に行わないでください。</p>
        <p>移行後、<code>Podfile</code> からポッドを削除します。</p>
    </def>
    <def title="XCFramework">
        <p>まずXCFrameworkをSwiftパッケージでラップしてリモート統合を確立し、その後にSwift exportへ切り替えます。Swift exportに組み込まれているSwiftパッケージ生成がカスタムパッケージングを置き換えるため、両方を一度に行うことも可能です。</p>
        <p>移行後、XcodeプロジェクトからカスタムXCFrameworkの依存関係を削除します。</p>
    </def>
</deflist>

### 直接統合へ移行する {id="migrate-to-the-direct-integration"}

Kotlinフレームワークをリンクしていたすべてのアプリケーションまたは機能拡張（extension）ターゲットについて、以下を実施します。

1. **Build Phases** タブで、**Run Script** フェーズの `embedAndSignAppleFrameworkForXcode` タスクを `embedSwiftExportForXcode` タスクに置き換えます。

   ```bash
   cd "$SRCROOT/.."
   ./gradlew :shared:embedSwiftExportForXcode
   ```

   このフェーズは、引き続き **Compile Sources** フェーズの前に実行される必要があります。
2. `Debug` と `Release` の両方の構成でビルド設定を更新します。

   | 設定 | 値 |
   |---|---|
   | `IPHONEOS_DEPLOYMENT_TARGET` | `18.0` 以降。その他のプラットフォームの場合は対応する設定値を使用します（macOSは `15.0`、tvOSは `18.0`、watchOSは `11.0`）。ローカルの `Package.swift` ファイルの `platforms` オプションも引き上げてください。 |
   | `ENABLE_USER_SCRIPT_SANDBOXING` | `NO` |
   | `OTHER_LDFLAGS` | `-framework <baseName>` フラグを削除します。生成されたライブラリは自動的にリンク（autolink）されます。リンクに失敗した場合にのみ、`-lsqlite3` などのシステムライブラリを追加してください。 |
   | `FRAMEWORK_SEARCH_PATHS` | Kotlinモジュールの `build/xcode-frameworks` ディレクトリへのパスを削除します。 |

3. プロジェクト内のどこからも使用されなくなったら、SKIE Swiftパッケージを削除します。プロジェクトがSwift export互換モードを使用している間はKMP-NativeCoroutinesパッケージを維持し、後で対応するクリーンアップを行った後にのみ削除できます。

ビルド出力は `BUILT_PRODUCTS_DIR` ディレクトリに配置されます。具体的には、`lib<Module>.a` 静的ライブラリ、エクスポートされたモジュールごとの `.swiftmodule` ファイル、および `KotlinRuntime`、`KotlinRuntimeSupport`、`KotlinCoroutineSupport` モジュールです。

> 直接統合の場合、Swift exportタスクはXcodeの環境変数が利用可能な場合にのみ登録されます。Gradleを直接呼び出すのではなく、Xcodeまたは `xcodebuild` 経由でプロジェクトをビルドしてください。
>
{style="note"}

### Swiftパッケージ統合へ移行する {id="migrate-to-the-swift-package-integration"}

Swift exportは、ビルドフェーズに頼る代わりにローカルSwiftパッケージを生成できます。
`swift {}` ブロックに `swiftPackageIntegration()` の呼び出しを追加します。

```kotlin
export {
    swift {
        moduleName = "Shared"

        swiftPackageIntegration {
            // オプション: デフォルトはモジュールのSwiftPackageディレクトリです
            outputDirectory = layout.projectDirectory.dir("SwiftPackage")
        }
    }
}
```

その後、Xcodeプロジェクトを更新します。

1. 必要なビルドタイプのエクスポートタスクを使用してパッケージを生成します。

   ```bash
   ./gradlew :shared:exportReleaseSwiftPackage
   ```

   直接統合とは異なり、このタスクはXcode環境を必要としないため、コマンドラインやCIから実行できます。Kotlinコードを変更するたびに再実行してください。
2. Xcodeで、**Run Script** フェーズおよびPodまたはXCFrameworkの依存関係を削除し、**File** | **Add Package Dependencies** | **Add Local** を選択して、出力ディレクトリのビルドタイプのサブディレクトリ（例: `SwiftPackage/Debug`）を選択します。アプリケーションターゲットに `<Module>Library` プロダクトをリンクします。

   アプリにすでに `Package.swift` マニフェストがある場合は、代わりにそこで依存関係を宣言します。

   ```swift
   dependencies: [
       .package(name: "Shared", path: "../shared/SwiftPackage/Release")
   ],
   targets: [
       .target(name: "App", dependencies: [.product(name: "SharedLibrary", package: "Shared")])
   ]
   ```

3. [直接統合](#migrate-to-the-direct-integration)で説明した通りに、デプロイターゲットと `OTHER_LDFLAGS` ビルド設定を更新します。
4. プロジェクト内のどこからも使用されなくなったら、SKIE Swiftパッケージを削除します。プロジェクトがSwift export互換モードを使用している間はKMP-NativeCoroutinesパッケージを維持し、後で対応するクリーンアップを行った後にのみ削除できます。

2つの統合は独立して設定されるため、両方を維持する場合は、`swiftPackageIntegration {}` ブロック内でも依存関係ごとの `configure()` によるオーバーライドを同様に記述してください。

> 依存関係の参照先は、出力ディレクトリ自体ではなく、ビルドタイプのサブディレクトリを指定してください。エクスポートタスクはそのサブディレクトリ内の未知のファイルを削除するため、独自のファイルをそこに置かないようにし、バージョン管理からも除外してください。すべてのAppleターゲットは、同じモジュールのセットをエクスポートする必要があります。
>
{style="warning"}

## Kotlin APIを準備する {id="prepare-the-kotlin-api"}

エクスポートされる各Gradleプロジェクトは、Gradleビルドファイル内で独自の `export.swift {}` ブロックを定義して `moduleName` と `rootPackage` を設定できます。これらを使用してエクスポートされるモジュールに名前を付けてください。そうしない場合、Swift exportはGradleの座標（coordinates）から長いモジュール名を導出します。

Swift exportは、エクスポートされたモジュールのすべてのパブリック宣言に加え、そこから到達可能な依存関係の部分をエクスポートします。直接の `api` 依存関係は完全にエクスポートされます。`kotlinx.coroutines`、SQLDelight、Koin、`kotlinx.serialization` などの一般的なライブラリの場合、完全なエクスポートはビルドに失敗するか非常に遅くなることが多いため、Swiftが消費するモジュールの直接の `api` 依存関係にしないでください。まずはアプリ向けのAPIのみを公開し、ライブラリの型をパブリックなシグネチャに含めない薄いアンブレラモジュールから始めてください。

Objective-C相互運用と同様に、Swift exportはSwiftから一度も参照されない宣言を間引く（prune）ことはしません。パブリックAPIの表面積が大きいと、ビルドが遅くなり、大量のコードが生成され、わかりにくいSwift APIになってしまうため、APIを小さく抑える価値があります。

* 依存性注入（DI）モジュール、HTTPクライアント、リポジトリの実装、マッパー、ユーティリティ拡張関数など、Swiftから呼び出されることのないコードは `internal` にします。
* エクスポートされたモジュールで `explicitApi()` を有効にすることを検討してください。これにより、すべてのパブリック宣言が意図的な選択となり、明示的な戻り値の型を持つようになります。
* サードパーティライブラリの型をパブリックシグネチャから除外することを検討してください。トップレベルのファクトリ関数を持つインターフェースを公開して実装は `internal` に保つ、`internal` なコンストラクタを使用する、Swift向けのエントリポイントからは `Unit` や独自の型を返す、といった設計にします。
* アンブレラモジュールを薄く保ちます。一般的なライブラリには `implementation` を優先して使用し、ライブラリの型ではなく独自のインターフェース、ファクトリ関数、データ型、および `StateFlow` や `Flow` プロパティを公開します。アプリが依存関係の型を必要とする場合は、Swift側で生成されたその依存関係モジュールを明示的にインポートしてください。
* 内部でのみ使用される依存関係は、`api` ではなく `implementation` としてマークします。それらの型がエクスポートされるパブリックAPIに漏洩してしまう場合は、`xcodeIntegration { configure(libs.example, SwiftExportVisibility.HIDDEN) }` で依存関係を非表示にします。非表示のモジュールは浅い宣言（shallow declarations）として変換されるため、ビルドを壊すこともSwift APIを汚染することもありません。

> エクスポートされたKotlinモジュールでの可視性の変更は、そのモジュールを消費するすべてのプラットフォームに影響します。可視性を変更した後は、Appleターゲットだけでなく、AndroidやJVMなどの他のKotlin Multiplatformターゲットも再ビルドしてください。
>
{style="note"}

### SwiftからKotlinクラスを使用する {id="use-kotlin-classes-from-swift"}

Kotlinのfinalクラスはfinal Swiftクラスとして生成されます。`open` および `abstract` クラスもサポートされており、Swiftの `open` クラスとして生成され、Swift側でサブクラス化できます。Kotlinのインターフェースを実装するかKotlinクラスをサブクラス化するSwiftクラスは、直接または生成されたKotlinクラスを介して `KotlinBase` を継承する必要があります。生成された `<Module>.swift` ファイルは `@_exported` なしで `KotlinRuntime` をインポートするため、`KotlinBase` を直接指定するすべてのSwiftファイルに明示的な `import KotlinRuntime` を追加してください。

Swiftでカスタマイズする必要があるすべての `open` なKotlinメンバーをオーバーライドします。特に、抽象メンバーのオーバーライド漏れは、コンパイルは成功しても実行時に失敗する可能性があるため、検証時にはすべてのSwiftサブクラスをテストしてください。

### サポートされていない構造を調整する {id="adjust-unsupported-constructs"}

一部のKotlin構造はうまく変換されず、それらを使用する宣言は生成されたSwiftコードから欠落するか、ビルドを破損させます。Kotlinコードを以下のように更新してください。

| Kotlinパターン | 問題 | 対処方法 |
|---|---|---|
| `MutableList`、`MutableSet`、および `MutableMap` のパラメータ | 可変コレクション型はサポートされていません | 読み取り専用の `List`、`Set`、`Map` パラメータを使用します |
| `List`、`Set`、または `Map` を継承するカスタム型 | 生成されたブリッジはコンパイルされますが、Swiftはその型をインスタンス化できません | ラッパー型を公開するか、読み取り専用コレクションのスーパータイプを使用します |
| `Box<String>` のように具象型引数を持つジェネリッククラスで型付けされたパラメータ | 関数がエクスポートされません | 上限境界（upper bound）やスタープロジェクション（star projection）を使用するか、非ジェネリックなラッパー型を導入します |
| Swift向けAPIにおけるジェネリッククラス、インターフェース、およびsealed階層 | 型引数がイレイジャ（消去）されるため、Swiftコードがキャストだらけになります | sealed `ProfileState` 階層や `ProfileRepository` インターフェースなど、Kotlin側でマッピングされた非ジェネリックなラッパーを公開します |
| デフォルト引数値 | エクスポートされません | Swift側の呼び出し形状に合わせた明示的なオーバーロードまたはセカンダリコンストラクタを追加します |
| `reified` 型パラメータを持つ `inline fun` | エクスポートされません | `KClass` パラメータを持つバリアントを追加します |
| `protected` メンバー | Swift（Swiftのサブクラスを含む）から見えません | パブリックにするか、パブリックなアクセサを追加します |
| `hash` や `description` など、[NSObject](https://developer.apple.com/documentation/objectivec/nsobject-swift.class) のメンバーと同じ名前の宣言 | Swiftが継承された `NSObject` メンバーとして解決するため、エクスポートから除外されます（[KT-90497](https://youtrack.jetbrains.com/issue/KT-90497)） | Kotlin側で名前を変更するか、`@ObjCName(swiftName = "...")` を使用します |
| `Shape`、`Color`、`Result` など、SwiftやSwiftUIの型と同じ名前の宣言 | SwiftUIやFoundationもインポートするSwiftファイルで曖昧になります | Kotlin側で名前を変更するか、Swift側でモジュール名を使って完全修飾します |
| 非suspend関数からスローされる例外 | Swiftに到達した際にアプリをクラッシュ（終了）させます | 関数に `@Throws` のアノテーションを付けます |

Objective-C相互運用のためにのみ存在していた以下のワークアラウンドを削除することもできます。
* 生成されたヘッダーに特定の型を強制的に含めるための `@Throws` 関数。
* Objective-Cの名前マングリング（name mangling）を修正するためだけの `@ObjCName` アノテーション。
* `doInit` プレフィックスを回避するための名前変更。

`@HiddenFromObjC` は引き続きSwift exportから宣言を非表示にし、`@ObjCName(swiftName = "...")` は引き続き名前を変更します。

## Swiftコードを更新する {id="update-the-swift-code"}

プロジェクトをビルドし、コンパイラエラーをファイルごとに解消していきます。
まずはインポート、ファイルファサード、ボックス化された型などの機械的な変更を適用し、その後にコルーチンやsealed階層などの意味的な変更を適用します。

### 名前と名前空間 {id="names-and-namespaces"}

| Objective-C相互運用 | Swift export |
|---|---|
| `import shared` | アンブレラモジュールからの宣言には `import Shared`。エクスポートされた各Gradleモジュールには独自のSwiftモジュール名があるため、使用する宣言を保持するモジュールをインポートします。`KotlinBase` を使用するファイルには `import KotlinRuntime` を追加します。ランタイムモジュールは生成されたモジュールによってインポートされますが、独自のSwiftファイルには再エクスポートされません |
| 任意のパッケージに対する `Item` | `rootPackage` 内の宣言に対してのみ `Item`。それ以外は `packageName.Declaration` または `ExportedKotlinPackages.packageName.Declaration` |
| `PlatformKt.platformName()` | ルートパッケージでは `platformName()`、それ以外では `packageName.platformName()` |
| `UiStateSuccess` | ネストされた型はネストされたまま維持されるため `UiState.Success` |
| `doInit()`, `doCopy()`, `doSomething()` | 元のKotlin名である `init()`, `copy()`, `something()` |
| `MyObject()` | `MyObject.shared` |
| `Foo.companion.bar` | `Foo.Companion.shared.bar` |

### 型と関数 {id="types-and-functions"}

| Objective-C相互運用 | Swift export |
|---|---|
| `KotlinInt(value: 1)`, `[KotlinInt]`, `KotlinBoolean(bool: b)` | `Int32(1)`, `[Int32]`, `b`。オプショナル値は `Int32?` などのようにそのまま渡されます |
| `KotlinUnit()`, `KotlinNothing` | `()`, `Never` |
| `NSString`, `NSNumber`, `NSArray`, `NSDictionary` ラッパー | 通常のSwiftの値 |
| `MyEnum.entryOne`, `.name`, `.ordinal`, `values()` | Kotlinの正確な名前である `MyEnum.ENTRY_ONE`、`.description`、`.rawValue`、`allCases` |
| `Box<NSString>(value:)`, `Repository<User>` | 生成される `Box(value:)` および `Repository` 型は非ジェネリックになり、イレイジャされた値を読み取る際には `as!` キャストを使用します |
| オーバーロードに対する `f(param_: 2.0)` | 実際のパラメータラベルを使用した `f(param: 2.0 as Float)` |
| `a.plus(other: b)`, `a.get(index: i)` | `a + b`, `a[i]` |
| 任意のパッケージに対する `receiver.extensionFunction()` | ルートパッケージの拡張関数には `receiver.extensionFunction()`、それ以外は `pkg.extensionFunction(receiver)` |
| `catch let error as NSError` | `kotlin.Throwable` が `Swift.Error` に準拠しているため、`catch let error as MyKotlinException` |

### コルーチン {id="coroutines"}

suspend関数には完了ハンドラーのバリアントがなくなりました。生成されたSwift export APIは、サードパーティの拡張ライブラリなしでこれらを直接サポートします。KMP-NativeCoroutinesをSwift export互換モードで維持している場合、既存のKMP-NativeCoroutinesの呼び出し元は移行中も引き続き動作します。これらを段階的に直接形式へ移行してください。

```swift
// 変更前（Objective-Cの完了ハンドラーを使用）
repository.loadItem(id: 1) { item, error in /* ... */ }

// 変更前（KMP-NativeCoroutinesを使用）
let item = try await asyncFunction(for: repository.loadItem(id: 1))

// 変更後
Task {
    do {
        let item = try await repository.loadItem(id: 1)
    } catch is CancellationError {
        // Swiftのタスクがキャンセルされ、コルーチンもキャンセルされます
    } catch {
        print(error)
    }
}
```

Flowは型付けされた要素を持つ `AsyncSequence` インスタンスになり、`StateFlow` の現在値は `value` プロパティを通じて利用できます。suspend関数と同様に、KMP-NativeCoroutinesのFlow呼び出しコードを段階的にこれらの直接形式へ移行してください。

```swift
// 変更前（Objective-Cのcollectorを使用）
try await repository.numbers().collect(collector: NumberCollector())

// 変更前（SKIEを使用）
for await value in repository.numbers() { print(value) }

// 変更後
for try await value in repository.numbers().asAsyncSequence() { print(value) }

let current = viewModel.state.value
```

### sealed階層 {id="sealed-hierarchies"}

`as?` キャストの連続やSKIEの `onEnum(of:)` 関数を、Swiftの `enum` を返し網羅的な（exhaustiveな）`switch` 文を可能にする `sealedType()` 関数に置き換えます。

```swift
// 変更前
if let success = state as? UiStateSuccess {
    // ...
} else if let error = state as? UiStateError {
    // ...
}

// 変更後
switch state.sealedType() {
    case .success(let success): print(success.value.items)
    case .error(let error): print(error.value.message)
    case .loading: break
}
```

`value` プロパティに注目してください。各enumケースは対応するKotlinインスタンスをラップしています。

ジェネリックなsealedインターフェースには `sealedType()` 関数がありません。ネストされたSwift名に対するキャストを維持するか、Kotlinから非ジェネリックな階層を公開してください。

## 移行を検証する {id="verify-the-migration"}

移行手順が完了したら、すべてが期待通りに動作することを確認します。実行時にしか現れない問題もあるため、プロジェクトのコンパイルが通るだけでは不十分です。移行を検証するには、以下を行います。

1. Xcodeまたは `xcodebuild` 経由でプロジェクトをビルドし、常に失敗するか効果のないキャストに関する警告を確認します。これらは通常、実行時クラッシュを示唆しています。Swiftパッケージ統合の場合は、パッケージに最新のKotlinコードが反映されるよう、まず `export<BuildType>SwiftPackage` タスクを再実行してください。
2. シミュレータでアプリケーションを実行し、Kotlinコードに触れるすべての画面を確認します。抽象メンバーのオーバーライド漏れ、失敗する `as!` キャスト、および宣言されていないKotlinの例外がないか探してください。
3. フレームワークを消費していた他のAppleターゲット、ならびにAndroidおよびJVMターゲットをビルドします。Kotlinコードにおける可視性の変更は、これらにも影響します。

### トラブルシューティング {id="troubleshooting"}

| 問題 | 解決策 |
|---|---|
| `Task 'embedSwiftExportForXcode' not found` | モジュールの `export { swift {} }` ブロックに `xcodeIntegration()` を追加します。 |
| `swiftExport {}` と `export { swift {} }` ブロックが競合してビルドが失敗する | 非推奨の `swiftExport {}` ブロックを削除します。 |
| `Swift export needs IPHONEOS_DEPLOYMENT_TARGET to be 18.0 or newer` | Xcodeターゲットのデプロイターゲットを引き上げます。 |
| エクスポートされた2つのモジュールが同じSwiftモジュール名に解決される | `configure(dependency) { moduleName = "..." }` を使用して、いずれかの名前を変更します。 |
| 自身のモジュール内で生成されたKotlinブリッジのコンパイルが失敗する | 宣言がサポートされていない構造を使用しています。Kotlinのシグネチャを調整するか、その宣言を非表示にします。[YouTrack](https://kotl.in/issue) に報告して、このようなケースの修正にご協力ください。 |
| 依存関係の生成されたコード内でビルドが失敗する | `configure(dependency, SwiftExportVisibility.HIDDEN)` で依存関係を非表示にし、Swiftコードが必要とするラッパーのみをご自身のモジュールから公開します。 |
| 生成されたSwiftコードから宣言が欠落している、または利用不可としてマークされている | [制限事項](native-swift-export-setup.md#current-limitations)に照らしてKotlinのシグネチャを確認し、調整します。 |
| モジュールの関数が実行時に致命的エラー（fatal error）で失敗する | その宣言は非表示の依存関係からの型に言及しています。その型を公開しないラッパーに置き換えてください。 |
| Swift exportワーカーがメモリ不足になる | エクスポートするAPIの表面積を小さくするか、`kotlin.native.swiftExportWorkerJvmArgs=-Xmx4g` Gradleプロパティでメモリ制限を引き上げます。デフォルトのワーカーヒープは `-Xmx1g` です。 |
| Appleターゲットごとにエクスポートするモジュールセットが異なるため、Swiftパッケージのエクスポートが失敗する | Swiftパッケージは単一のモジュールセットを持つため、すべてのAppleターゲット間でエクスポートされるモジュールを統一してください。 |

## 次のステップ {id="what-s-next"}

* [プロジェクトにSwift exportを設定する](native-swift-export-setup.md)
* [Kotlin宣言がSwiftにどのようにマッピングされるかを確認する](native-swift-export-mappings.md)
* [Objective-C相互運用のマッピングと比較する](native-objc-interop.md#mappings)
* [Swiftパッケージのエクスポート設定の詳細を学ぶ](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-export.html)
* [Swift exportがすでに設定されているサンプルプロジェクトを確認する](https://github.com/Kotlin/swift-export-sample)