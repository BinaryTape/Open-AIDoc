[//]: # (title: Objective-C相互運用からSwift exportへの移行)
<primary-label ref="beta"/>

従来、KotlinコードをSwiftから利用するには、[Objective-Cフレームワーク](native-objc-interop.md)を経由した間接的な方法しかありませんでした。
これに対して[Swift export](native-swift-export.md)は、Kotlinソースから本物のSwift APIを直接生成するため、間にObjective-Cレイヤーが存在しません。

本ガイドでは、これら2つのアプローチを比較し、既存のKotlin MultiplatformプロジェクトをObjective-CフレームワークからSwift exportへ移行する方法を説明します:

1. Gradleビルドを`binaries.framework {}`から`export { swift {} }`ブロックへ[切り替えます](#update-the-gradle-configuration)。
2. Xcodeプロジェクトを直接統合（Direct integration）またはSwiftパッケージ統合（Swift package integration）へ[切り替えます](#update-the-xcode-project)。
3. Swift exportが公開するパブリックな宣言や依存関係を制御するために、[エクスポートされるKotlin APIを準備します](#prepare-the-kotlin-api)。
4. ほとんどすべてのKotlin宣言のSwift側での見え方が変わるため、[Swiftコードを書き直します](#update-the-swift-code)。

> すでにSwift exportがセットアップされている[公開サンプルプロジェクト](https://github.com/Kotlin/swift-export-sample)も確認してみてください。
>
> 用意されている[スキルファイル](https://github.com/Kotlin/kotlin-agent-skills/blob/main/skills/kotlin-native-swift-export-migration/SKILL.md)を使用して、お好みのAIエージェントに移行作業を任せることもできます。
> ただし、AIによる処理結果が完全に予測可能であるとは限らない点にご留意ください。
>
{style="tip"}

## 要件の確認 {id="check-the-requirements"}

Swift exportは[Beta](components-stability.md#stability-levels-explained)であり、Objective-C経由の相互運用性よりも厳しい要件が課されています。移行を開始する前に、以下の要件をすべて満たしているか確認してください:

| 要件 | 詳細 |
|------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Kotlin | 2.5.0以降。コンパイラプラグインおよびKSPプロセッサのバージョンは、使用するKotlinバージョンと互換性がある必要があります。これより前のバージョンには、非推奨となった`swiftExport {}` DSLが含まれています。 |
| ビルドツール | Gradle 8.14以降。また、プロジェクトにAndroidターゲットが含まれている場合はAndroid Gradle plugin 8.8.2以降。 |
| デプロイメントターゲット | iOS 18.0、macOS 15.0、tvOS 18.0、またはwatchOS 11.0以降。生成される並行処理サポートは新しいAppleランタイムAPIに依存しているため、これより低いデプロイメントターゲットではビルドが失敗します。 |
| Xcode | Xcode 16以降。かつ`ENABLE_USER_SCRIPT_SANDBOXING`が`NO`に設定されていること。 |
| Xcodeの統合タイプ | [CocoaPods統合](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)はサポートされていません。移行を行う前に、プロジェクトを[Swiftパッケージ統合](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-export.html)または[直接統合](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html)にあらかじめ移行しておいてください。 |

アプリが古いiOSバージョンをサポートしなければならないなど、現時点でプロジェクトがこれらの要件のいずれかを満たせない場合は、部分的に移行を適用するのではなく、移行自体を延期してください。

> Swift exportとObjective-C相互運用は同じGradleモジュール内で共存できますが、両方を同じXcodeターゲットにリンクしないでください。2つのKotlinランタイムが組み込まれてしまうためです。プロジェクトに複数のAppleターゲットがある場合は、1つずつ移行してください。
>
{style="note"}

## 現在のセットアップの確認 {id="review-your-current-setup"}

変更を行う前に、プロジェクトに関する以下の情報を収集してください:

* Appleアプリが消費するアンブレラ（umbrella）Kotlinモジュール、フレームワークの`baseName`、および`export()`にリストされている依存関係。
* フレームワークをリンクしているXcodeプロジェクトとターゲット、それらのビルドフェーズとビルド設定、および使用している統合タイプ（直接統合、CocoaPods、またはカスタムXCFramework設定によって生成されたSwiftパッケージ）。
* Objective-Cエクスポートに関与しているKotlinの依存関係およびコンパイラプラグイン（特に[SKIE](https://skie.touchlab.co/)やKMP-NativeCoroutines）。
* Objective-C相互運用固有のKotlinアノテーション（`@ObjCName`、`@HiddenFromObjC`、`@ShouldRefineInSwift`、`@Throws`など）に加え、`@NativeCoroutines`などのKMP-NativeCoroutinesアノテーション。
* Swiftコードで使用されているObjective-C特有のイディオム（`FooKt.`のようなファイルファサード、`KotlinInt`などのボックストタイプ、`companion`、`doCopy()`、完了ハンドラー（completion handler）、および`onEnum(of:)`などのSKIEヘルパー）。

後から発生するエラーが確実に移行作業に起因するものだと特定できるよう、作業を開始する前に一度プロジェクトをビルドしてください。

## Gradle設定の更新 {id="update-the-gradle-configuration"}

アンブレラモジュールにおけるフレームワーク宣言を、`kotlin {}`拡張の`export {}`ブロックに置き換えます:

<compare first-title="Before" second-title="After">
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
                    // 生成されるSwiftコードからパッケージプレフィックスを削除します
                    rootPackage = "com.example.shared"
                    // このモジュールに対してXcode統合を有効にします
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

エクスポートされる各Gradleプロジェクトは、独自のSwiftモジュールを取得します。従来のフレームワーク名を維持することで、そのモジュールからの宣言に対するインポートのみが保持されます。マルチモジュール構成のアプリでは、エクスポートされた依存関係の宣言に対するインポートも、新しいモジュール名に合わせて更新してください。

ビルドファイルを書き直す際は、以下の違いに注意してください:

* Swift exportは独自の静的ライブラリをビルドするため、`binaries.framework {}`ブロックは不要になります。Objective-Cフレームワークに依存している別のコンシューマーが存在しない限り、削除してください。`baseName`、`isStatic`、`export()`、`transitiveExport`、および`linkerOpts`の各オプションは、Swift exportには影響しません。
* `export()`リストは不要になりました。直接の`api`依存関係は完全にエクスポートされますが、`implementation`および推移的依存関係は、エクスポートされるパブリックAPIから到達可能な範囲でのみエクスポートされます。依存関係のオプションをオーバーライドしたり、`SwiftExportVisibility.HIDDEN`で除外したりするには、`xcodeIntegration {}`または`swiftPackageIntegration {}`ブロック内の`configure()`関数を使用します。
* アンブレラモジュールでは、使用する統合を宣言する必要があります。直接統合の場合は`xcodeIntegration()`が`embedSwiftExportForXcode`タスクを登録し、Swiftパッケージ統合の場合は`swiftPackageIntegration()`が`export<BuildType>SwiftPackage`タスクを登録します。いずれかを宣言しない限り、統合タスクは登録されません。異なるコンシューマーが異なる出力を必要とする場合は、両方を宣言することもできます。
* `export { swift {} }`ブロックと非推奨の`swiftExport {}`ブロックを混在させないでください。ビルドエラーになります。古いDSLで使用されていた`flattenPackage`は、`rootPackage`に相当します。
* コンパイラ引数は通常の`compilerOptions {}`ブロックに記述します。KDocコメントはデフォルトでエクスポートされるため、`-Xexport-kdoc`引数は不要です。

### Objective-C関連ツールの削除 {id="remove-the-tooling-related-to-objective-c"}

Objective-C相互運用の制限に対処するためのツールのほとんどには、Swift exportに対応する機能が用意されています:

<deflist type="medium">
    <def title="CocoaPodsプラグイン">
        <p><code>kotlin("native.cocoapods")</code>プラグインと<code>cocoapods {}</code>ブロック、および<code>Podfile</code>から対象のpodを削除します。Swift exportはCocoaPodsをサポートしていないため、移行とは別のステップとして事前にプロジェクトをローカルSwiftパッケージに移行した上で、Swiftパッケージ統合を使用してください。</p>
    </def>
    <def title="SKIE">
        <p>プラグインと<code>skie {}</code>ブロックを削除します。Swift exportはSKIEの主要な機能をネイティブでカバーしています。sealed階層は<code>sealedType()</code>関数を備えたSwiftの<code>enum</code>型になり、サスペンド関数は<code>async</code>関数に、Flowは<code>AsyncSequence</code>になります。</p>
    </def>
    <def title="KMP-NativeCoroutines">
        <p>移行中は、Gradleプラグイン、KSPプロセッサ、およびそのアノテーションをSwift export互換モードのまま維持してください。これにより、既存のSwift側の呼び出しコードを動作させ続け、変更差分を大幅に小さく抑えることができます。呼び出し側が生成されたSwift export APIを直接使用するように変更した後に、これらをクリーンアップできます。</p>
    </def>
    <def title="XCFrameworkおよびSwiftパッケージ配布">
        <p>独自のXCFramework発行処理、KMMBridge、または<code>multiplatform-swiftpackage</code>プラグインを、<code>swift {}</code>ブロック内の組み込みSwiftパッケージ統合機能である<code>swiftPackageIntegration()</code>関数に置き換えます。</p>
    </def>
    <def title="残存しているGradleプロパティ">
        <p><code>kotlin.native.cocoapods.&#42;</code>やSKIE固有のプロパティなどを削除します。</p>
    </def>
</deflist>

Swift exportにおけるコルーチンサポートは、依存関係グラフに`kotlinx.coroutines`が存在する場合、自動的に有効になります。

## Xcodeプロジェクトの更新 {id="update-the-xcode-project"}

Swift exportは2種類の統合タイプをサポートしており、Xcodeでの変更内容は選択したタイプによって異なります:

* [直接統合（Direct integration）](#migrate-to-the-direct-integration): ビルドごとにGradleを呼び出す**Run Script**ビルドフェーズを維持します。
* [Swiftパッケージ統合（Swift package integration）](#migrate-to-the-swift-package-integration): Xcodeプロジェクトがパッケージ依存関係として消費するローカルSwiftパッケージを生成します。

Xcodeプロジェクトが現在どのようにKotlinコードを利用しているかに基づいて、Swift exportの統合タイプを選択してください:

<deflist type="medium">
    <def title="直接統合（Direct integration）">
        <p>直接統合のまま進めます。現在のセットアップに最も近いため、移行による影響はRun Scriptフェーズとビルド設定のみにとどまります。</p>
    </def>
    <def title="CocoaPods">
        <p>CocoaPodsは非推奨であり、Swift exportではサポートされていません。まずプロジェクトをCocoaPodsからローカルSwiftパッケージに移行し、その後にSwift exportへの移行を行ってください。各ステップでプロジェクトの変更箇所が異なるため、両方を同時に行わないでください。</p>
        <p>移行完了後に<code>Podfile</code>からpodを削除します。</p>
    </def>
    <def title="XCFramework">
        <p>まずXCFrameworkをSwiftパッケージでラップしてリモート統合を確立してから、Swift exportへ切り替えます。Swift exportに組み込まれているSwiftパッケージ生成機能が独自のパッケージング処理を置き換えるため、これらを一度に行うことも可能です。</p>
        <p>移行完了後にXcodeプロジェクトから独自のXCFramework依存関係を削除します。</p>
    </def>
</deflist>

### 直接統合への移行 {id="migrate-to-the-direct-integration"}

Kotlinフレームワークをリンクしていたすべてのアプリケーションまたは機能拡張（Extension）ターゲットについて、以下を実施します:

1. **Build Phases**タブで、**Run Script**フェーズ内の`embedAndSignAppleFrameworkForXcode`タスクを`embedSwiftExportForXcode`タスクに置き換えます:

   ```bash
   cd "$SRCROOT/.."
   ./gradlew :shared:embedSwiftExportForXcode
   ```

   このフェーズは、引き続き**Compile Sources**フェーズより前に実行される必要があります。
2. `Debug`および`Release`の両方のコンフィグレーションで、ビルド設定を更新します:

   | 設定 | 値 |
   |---------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
   | `IPHONEOS_DEPLOYMENT_TARGET` | `18.0`以降。その他のプラットフォームの場合は、対応する設定を使用してください（macOSは`15.0`、tvOSは`18.0`、watchOSは`11.0`）。ローカルの`Package.swift`ファイル内の`platforms`オプションも同様に引き上げてください。 |
   | `ENABLE_USER_SCRIPT_SANDBOXING` | `NO` |
   | `OTHER_LDFLAGS` | `-framework <baseName>`フラグを削除します。生成されたライブラリは自動的にリンク（autolink）されます。リンクが失敗した場合にのみ、システムライブラリ（例: `-lsqlite3`）を追加してください。 |
   | `FRAMEWORK_SEARCH_PATHS` | Kotlinモジュールの`build/xcode-frameworks`ディレクトリへのパスを削除します。 |

3. プロジェクト内で使用されなくなったら、SKIEのSwiftパッケージを削除します。KMP-NativeCoroutinesパッケージは、プロジェクトがSwift export互換モードを使用している間は維持し、後で対応するクリーンアップを行った後に削除できます。

ビルド出力は`BUILT_PRODUCTS_DIR`ディレクトリに配置されます。ここには、`lib<Module>.a`静的ライブラリ、エクスポートされたモジュールごとの`.swiftmodule`ファイル、および`KotlinRuntime`、`KotlinRuntimeSupport`、`KotlinCoroutineSupport`モジュールが含まれます。

> 直接統合の場合、Swift exportタスクはXcodeの環境変数が利用可能な場合にのみ登録されます。Gradleを直接呼び出すのではなく、Xcodeまたは`xcodebuild`経由でプロジェクトをビルドしてください。
>
{style="note"}

### Swiftパッケージ統合への移行 {id="migrate-to-the-swift-package-integration"}

Swift exportは、ビルドフェーズに依存する代わりに、ローカルのSwiftパッケージを生成することができます。
`swift {}`ブロックに`swiftPackageIntegration()`の呼び出しを追加します:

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

続いてXcodeプロジェクトを更新します:

1. 必要なビルドタイプのエクスポートタスクを使用してパッケージを生成します:

   ```bash
   ./gradlew :shared:exportReleaseSwiftPackage
   ```

   直接統合とは異なり、このタスクはXcode環境を必要としないため、コマンドラインやCIから実行できます。Kotlinコードを変更するたびに再実行してください。
2. Xcodeで、**Run Script**フェーズとpodまたはXCFrameworkの依存関係を削除し、**File** | **Add Package Dependencies** | **Add Local**を選択して、出力ディレクトリのビルドタイプのサブディレクトリ（例: `SwiftPackage/Debug`）を選択します。アプリケーションターゲットに`<Module>Library`プロダクトをリンクします。

   アプリにすでに`Package.swift`マニフェストがある場合は、代わりにそこで依存関係を宣言します:

   ```swift
   dependencies: [
       .package(name: "Shared", path: "../shared/SwiftPackage/Release")
   ],
   targets: [
       .target(name: "App", dependencies: [.product(name: "SharedLibrary", package: "Shared")])
   ]
   ```

3. [直接統合](#migrate-to-the-direct-integration)で説明したのと同様に、デプロイメントターゲットと`OTHER_LDFLAGS`ビルド設定を更新します。
4. プロジェクト内で使用されなくなったら、SKIEのSwiftパッケージを削除します。KMP-NativeCoroutinesパッケージは、プロジェクトがSwift export互換モードを使用している間は維持し、後で対応するクリーンアップを行った後に削除できます。

これら2つの統合は独立して設定されるため、両方を維持する場合は、`swiftPackageIntegration {}`ブロック内でも依存関係ごとの`configure()`によるオーバーライドを同様に記述してください。

> 依存関係の参照先には、出力ディレクトリそのものではなく、ビルドタイプのサブディレクトリを指定してください。エクスポートタスクはそのサブディレクトリ内にある未知のファイルを削除するため、独自のファイルをそこに置かないようにし、バージョン管理からも除外してください。また、すべてのAppleターゲットで同じモジュールのセットをエクスポートする必要があります。
>
{style="warning"}

## Kotlin APIの準備 {id="prepare-the-kotlin-api"}

エクスポートされる各Gradleプロジェクトは、Gradleビルドファイル内で独自の`export.swift {}`ブロックを定義して、`moduleName`や`rootPackage`を設定できます。エクスポートされたモジュールに適切な名前を付けるためにこれらを使用してください。指定しない場合、Swift exportはGradleの座標から長いモジュール名を導出します。

Swift exportは、エクスポート対象のモジュールのすべてのパブリック宣言に加えて、それらから到達可能な依存関係の一部をエクスポートします。直接の`api`依存関係は完全にエクスポートされます。`kotlinx.coroutines`、SQLDelight、Koin、`kotlinx.serialization`などの一般的なライブラリの場合、完全なエクスポートを行うとビルドに失敗したり極端に遅くなったりすることが多いため、Swiftが消費するモジュールの直接の`api`依存関係にはしないでください。まずは、アプリ向けAPIのみを公開し、ライブラリの型をパブリックシグネチャに含めない薄いアンブレラモジュールから始めることを推奨します。

Objective-C相互運用と同様に、Swift exportはSwiftから一度も参照されない宣言を間引く（プルーンする）ことはありません。パブリックAPIの表面積が大きいと、ビルドが遅くなり、大量のコードが生成され、Swift APIがわかりにくくなる原因となるため、APIの規模を縮小する価値があります:

* 依存性注入（DI）モジュール、HTTPクライアント、リポジトリの実装、マッパー、ユーティリティ拡張など、Swiftから呼び出されることのないコードは`internal`にします。
* エクスポートされるモジュールで`explicitApi()`を有効にすることを検討してください。これにより、すべてのパブリック宣言が意図的なものとなり、明示的な戻り値の型を持つようになります。
* パブリックシグネチャからサードパーティライブラリの型を排除することを検討してください。トップレベルのファクトリ関数を持つインターフェースを公開して実装は`internal`のままにする、`internal`コンストラクタを使用する、Swift向けの進入点からは`Unit`または独自の型を返す、といった工夫を行います。
* アンブレラモジュールを薄く保ちます。一般的なライブラリには`implementation`を使用し、ライブラリの型の代わりに独自のインターフェース、ファクトリ関数、データ型、および`StateFlow`や`Flow`プロパティを公開することを推奨します。アプリ側で依存関係の型が必要な場合は、Swift側でその生成された依存関係モジュールを明示的にインポートします。
* 内部でのみ使用される依存関係は、`api`ではなく`implementation`としてマークします。それらの型がエクスポートされるパブリックAPIに漏洩してしまう場合は、`xcodeIntegration { configure(libs.example, SwiftExportVisibility.HIDDEN) }`を使用して依存関係を非表示にします。非表示のモジュールは浅い宣言として変換されるため、ビルドを壊すこともSwift APIを汚染することもありません。

> エクスポートされるKotlinモジュールにおける可視性の変更は、そのモジュールを消費するすべてのプラットフォームに影響します。可視性を変更した後は、Appleターゲットだけでなく、AndroidやJVMなどの他のKotlin Multiplatformターゲットも再ビルドしてください。
>
{style="note"}

### SwiftからのKotlinクラスの使用 {id="use-kotlin-classes-from-swift"}

Kotlinのfinalクラスはfinal Swiftクラスとして生成されます。また、`open`および`abstract`クラスもサポートされています。これらはSwiftの`open`クラスとして生成され、Swift側でサブクラス化できます。Kotlinのインターフェースを実装するか、Kotlinクラスをサブクラス化するSwiftクラスは、直接または生成されたKotlinクラスを介して`KotlinBase`を継承する必要があります。生成された`<Module>.swift`ファイルは`KotlinRuntime`を`@_exported`なしでインポートするため、`KotlinBase`を直接指定するすべてのSwiftファイルには、明示的に`import KotlinRuntime`を追加してください。

Swift側でカスタマイズすべきすべての`open`なKotlinメンバーをオーバーライドしてください。特に、抽象メンバーのオーバーライドが不足している場合、コンパイルは成功しても実行時に失敗することがあるため、検証時にはすべてのSwiftサブクラスを実際に動作させてテストしてください。

### 未サポートの構造の調整 {id="adjust-unsupported-constructs"}

一部のKotlin構造はうまく変換できず、それらを使用する宣言は生成されたSwiftコードから欠落するか、ビルドを壊してしまいます。Kotlinコードを以下のように更新してください:

| Kotlinパターン | 問題点 | 対処方法 |
|-----------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------|---------------------------------------------------------------------------------------------------|
| `MutableList`、`MutableSet`、および`MutableMap`パラメータ | 可変コレクション型はサポートされていません | 読み取り専用の`List`、`Set`、`Map`パラメータを使用します |
| `List`、`Set`、または`Map`を継承するカスタム型 | 生成されたブリッジはコンパイルされますが、Swiftがその型をインスタンス化できません | ラッパー型を公開するか、読み取り専用コレクションのスーパータイプを使用します |
| `Box<String>`のように具象型引数を持つジェネリッククラス型のパラメータ | 関数がエクスポートされません | 上限境界（upper bound）またはスタープロジェクションを使用するか、非ジェネリックのラッパー型を導入します |
| Swift向けAPIにおけるジェネリッククラス、インターフェース、およびsealed階層 | 型引数がイレイジャされる（消去される）ため、Swiftコードがキャストだらけになります | Kotlin側でマッピングした非ジェネリックなラッパーを公開します（例: sealedな`ProfileState`階層や`ProfileRepository`インターフェースなど） |
| デフォルト引数値 | エクスポートされません | Swiftの呼び出し形状に合わせた明示的なオーバーロードやセカンダリコンストラクタを追加します |
| `reified`型パラメータを持つ`inline fun` | エクスポートされません | `KClass`パラメータを持つバリアントを追加します |
| `protected`メンバー | Swift（Swiftのサブクラスを含む）から見えません | パブリックにするか、パブリックなアクセサを追加します |
| `hash`や`description`など、[NSObject](https://developer.apple.com/documentation/objectivec/nsobject-swift.class)のメンバーと同じ名前の宣言 | Swiftが継承された`NSObject`メンバーとして解決してしまうため、エクスポートから除外されます（[KT-90497](https://youtrack.jetbrains.com/issue/KT-90497)） | Kotlin側でリネームするか、`@ObjCName(swiftName = "...")`を使用します |
| `Shape`、`Color`、`Result`など、SwiftやSwiftUIの型と同じ名前の宣言 | SwiftUIやFoundationもインポートしているSwiftファイルで曖昧になります | Kotlin側でリネームするか、Swift側でモジュール名を使って名前を完全修飾します |
| 非中断（非サスペンド）関数からスローされる例外 | Swiftに到達した際にアプリをクラッシュ（強制終了）させます | 関数に`@Throws`アノテーションを付加します |

また、Objective-C相互運用のためだけに存在していた回避策は削除できます:
* 生成されるヘッダーに型を含めるためだけに付加していた`@Throws`関数。
* Objective-Cの名前マングリングを修正するためだけに付加していた`@ObjCName`アノテーション。
* `doInit`プレフィックスを回避するためのリネーム。

`@HiddenFromObjC`は引き続きSwift exportから宣言を隠すために機能し、`@ObjCName(swiftName = "...")`も引き続きリネームのために機能します。

## Swiftコードの更新 {id="update-the-swift-code"}

プロジェクトをビルドし、コンパイラエラーをファイルごとに解決していきます。
まずはインポート、ファイルファサード、ボックストタイプなどの機械的な変更を適用し、その後にコルーチンやsealed階層などの意味的な変更を適用してください。

### 名前と名前空間 {id="names-and-namespaces"}

| Objective-C相互運用 | Swift export |
|-----------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `import shared` | アンブレラモジュールからの宣言には`import Shared`。エクスポートされた各Gradleモジュールは固有のSwiftモジュール名を持つため、使用する宣言を保持しているモジュールをインポートします。`KotlinBase`を使用するファイルには`import KotlinRuntime`を追加します。ランタイムモジュールは生成されたモジュールによってインポートされますが、独自のSwiftファイルには再エクスポートされません |
| 任意のパッケージの`Item` | `rootPackage`内の宣言に限り`Item`。それ以外は`packageName.Declaration`または`ExportedKotlinPackages.packageName.Declaration` |
| `PlatformKt.platformName()` | ルートパッケージでは`platformName()`、それ以外では`packageName.platformName()` |
| `UiStateSuccess` | ネストされた型はネストされたまま維持されるため、`UiState.Success` |
| `doInit()`、`doCopy()`、`doSomething()` | 元のKotlin名である`init()`、`copy()`、`something()` |
| `MyObject()` | `MyObject.shared` |
| `Foo.companion.bar` | `Foo.Companion.shared.bar` |

### 型と関数 {id="types-and-functions"}

| Objective-C相互運用 | Swift export |
|----------------------------------------------------------------|-------------------------------------------------------------------------|
| `KotlinInt(value: 1)`、`[KotlinInt]`、`KotlinBoolean(bool: b)` | `Int32(1)`、`[Int32]`、`b`。Optional値はそのまま渡されます（例: `Int32?`） |
| `KotlinUnit()`、`KotlinNothing` | `()`、`Never` |
| `NSString`、`NSNumber`、`NSArray`、`NSDictionary`ラッパー | 通常のSwift値 |
| `MyEnum.entryOne`、`.name`、`.ordinal`、`values()` | 正確なKotlin名を用いた`MyEnum.ENTRY_ONE`、`.description`、`.rawValue`、`allCases` |
| `Box<NSString>(value:)`、`Repository<User>` | 生成される`Box(value:)`や`Repository`型は非ジェネリックとなり、消去された値を読み取る際には`as!`キャストを行います |
| オーバーロードに対する`f(param_: 2.0)` | 実際のパラメータラベルを使用した`f(param: 2.0 as Float)` |
| `a.plus(other: b)`、`a.get(index: i)` | `a + b`、`a[i]` |
| 任意のパッケージに対する`receiver.extensionFunction()` | ルートパッケージの拡張関数には`receiver.extensionFunction()`、それ以外では`pkg.extensionFunction(receiver)` |
| `catch let error as NSError` | `kotlin.Throwable`は`Swift.Error`に適合するため、`catch let error as MyKotlinException` |

### コルーチン {id="coroutines"}

サスペンド関数には完了ハンドラーのバリアントがなくなりました。生成されるSwift export APIは、サードパーティの拡張ツールなしでサスペンド関数を直接サポートします。KMP-NativeCoroutinesをSwift export互換モードのままにしておけば、移行中も既存のKMP-NativeCoroutinesの呼び出し箇所は動作し続けます。これらを段階的に直接呼び出す形式へと移行してください:

```swift
// 以前（Objective-Cの完了ハンドラーを使用）
repository.loadItem(id: 1) { item, error in /* ... */ }

// 以前（KMP-NativeCoroutinesを使用）
let item = try await asyncFunction(for: repository.loadItem(id: 1))

// 以降
Task {
    do {
        let item = try await repository.loadItem(id: 1)
    } catch is CancellationError {
        // Swiftのタスクがキャンセルされたため、コルーチンもキャンセルされます
    } catch {
        print(error)
    }
}
```

Flowは要素の型を持つ`AsyncSequence`インスタンスになり、`StateFlow`の現在の値は`value`プロパティから取得できます。サスペンド関数と同様に、KMP-NativeCoroutinesのFlow呼び出し箇所をこれらの直接形式へと段階的に移行してください:

```swift
// 以前（Objective-Cのコレクターを使用）
try await repository.numbers().collect(collector: NumberCollector())

// 以前（SKIEを使用）
for await value in repository.numbers() { print(value) }

// 以降
for try await value in repository.numbers().asAsyncSequence() { print(value) }

let current = viewModel.state.value
```

### sealed階層 {id="sealed-hierarchies"}

`as?`によるキャストの連鎖やSKIEの`onEnum(of:)`関数を、Swiftの`enum`を返し網羅的な`switch`文を使用できるようにする`sealedType()`関数に置き換えます:

```swift
// 以前
if let success = state as? UiStateSuccess {
    // ...
} else if let error = state as? UiStateError {
    // ...
}

// 以降
switch state.sealedType() {
    case .success(let success): print(success.value.items)
    case .error(let error): print(error.value.message)
    case .loading: break
}
```

`value`プロパティに注目してください。各enumケースは対応するKotlinインスタンスをラップしています。

ジェネリックなsealedインターフェースには`sealedType()`関数が用意されません。ネストされたSwift名に対するキャストを維持するか、Kotlin側から非ジェネリックな階層を公開するようにしてください。

## 移行の検証 {id="verify-the-migration"}

移行ステップを完了したら、すべてが期待どおりに動作することを確認します。実行時にしか現れない問題もあるため、プロジェクトのコンパイルが通るだけでは不十分です。移行を検証するには、以下を行ってください:

1. Xcodeまたは`xcodebuild`経由でプロジェクトをビルドし、常に失敗するか効果のないキャストに関する警告を確認します。これらは通常、実行時クラッシュを示しています。Swiftパッケージ統合の場合は、まず`export<BuildType>SwiftPackage`タスクを再実行して、パッケージが最新のKotlinコードを反映するようにしてください。
2. シミュレータでアプリケーションを実行し、Kotlinコードと連携するすべての画面を確認します。抽象メンバーのオーバーライドの不足、失敗する`as!`キャスト、宣言されていないKotlin例外などがないか確認してください。
3. そのフレームワークを消費していた他のAppleターゲットに加え、AndroidおよびJVMターゲットもビルドします。Kotlinコードで行った可視性の変更は、これらのターゲットにも影響を及ぼします。

### トラブルシューティング {id="troubleshooting"}

| 問題 | 解決策 |
|----------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `Task 'embedSwiftExportForXcode' not found` | モジュールの`export { swift {} }`ブロックに`xcodeIntegration()`を追加します。 |
| `swiftExport {}`ブロックと`export { swift {} }`ブロックが競合してビルドが失敗する | 非推奨の`swiftExport {}`ブロックを削除します。 |
| `Swift export needs IPHONEOS_DEPLOYMENT_TARGET to be 18.0 or newer` | Xcodeターゲットのデプロイメントターゲットを引き上げます。 |
| エクスポートされた2つのモジュールが同じSwiftモジュール名に解決される | `configure(dependency) { moduleName = "..." }`を使用して片方をリネームします。 |
| 自モジュール内で生成されたKotlinブリッジのコンパイルが失敗する | ある宣言がサポートされていない構造を使用しています。Kotlinのシグネチャを調整するか、その宣言を非表示にしてください。このようなケースを修正できるよう、[YouTrack](https://kotl.in/issue)へご報告をお願いします。 |
| 依存関係の生成コード内でビルドが失敗する | `configure(dependency, SwiftExportVisibility.HIDDEN)`を使用してその依存関係を非表示にし、Swiftコードが必要とするラッパーのみをご自身のモジュールから公開してください。 |
| 生成されたSwiftコードからある宣言が欠落している、または利用不可としてマークされている | [現在の制限事項](native-swift-export-setup.md#current-limitations)に照らし合わせてKotlinシグネチャを確認し、調整してください。 |
| モジュールの関数が実行時に致命的エラー（fatal error）で失敗する | その宣言が非表示にした依存関係の型を参照しています。その型を公開しないラッパーに置き換えてください。 |
| Swift exportワーカーがメモリ不足になる | エクスポートするAPIの表面積を小さくするか、Gradleプロパティ`kotlin.native.swiftExportWorkerJvmArgs=-Xmx4g`を使用してメモリ制限を引き上げてください。デフォルトのワーカーヒープは`-Xmx1g`です。 |
| Appleターゲットがそれぞれ異なるモジュールセットをエクスポートしているため、Swiftパッケージのエクスポートが失敗する | Swiftパッケージが持てるモジュールセットは1つだけであるため、すべてのAppleターゲット間でエクスポートされるモジュールを揃えてください。 |

## 次のステップ {id="what-s-next"}

* [プロジェクトにSwift exportをセットアップする](native-swift-export-setup.md)
* [Kotlinの宣言がSwiftにどのようにマッピングされるかを確認する](native-swift-export-mappings.md)
* [Objective-C相互運用のマッピングと比較する](native-objc-interop.md#mappings)
* [Swiftパッケージエクスポートのセットアップについて詳しく学ぶ](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-export.html)
* [すでにSwift exportがセットアップされているサンプルプロジェクトを確認する](https://github.com/Kotlin/swift-export-sample)