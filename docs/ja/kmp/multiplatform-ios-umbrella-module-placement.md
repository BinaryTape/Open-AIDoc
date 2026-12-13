[//]: # (title: iOSアプリにおけるアンブレラモジュールの配置)

<web-summary>iOSアプリにおけるアンブレラモジュールの配置パターンを比較し、各iOSアプリリポジトリにアンブレラモジュールを配置することでライブラリのアップデートをいかに簡素化できるかを学びます。</web-summary>

コードが複数のチームによって開発されている場合、通常は別々のリポジトリに保存され、独自のスケジュールでリリースされるライブラリへと分割されます。
これはKotlin Multiplatformでも同様ですが、iOSアプリの場合は生成された依存関係を単一のフレームワーク、すなわちすべての共有モジュールに依存する[アンブレラフレームワーク (umbrella framework)](multiplatform-project-module-configurations.md#several-shared-modules)へと結合する必要があります。
このフレームワークを生成するアンブレラモジュールの配置場所によって、変更がiOSアプリにどのように反映されるかが決まります。

このページでは、アンブレラモジュールの配置に関する選択肢を比較し、マルチチーム構成で推奨されるアプローチ（各iOSアプリリポジトリ内にアンブレラモジュールを保持する方法）について説明します。

## 別個に公開されるアンブレラフレームワークの問題点 {id="the-problems-with-a-separately-published-umbrella-framework"}

Kotlinランタイムとその依存関係の重複を避けるため、iOSアプリがリンクするKotlin/Native生成のフレームワークは1つだけにすべきです（[なぜアンブレラフレームワークが必要なのか？](multiplatform-project-module-configurations.md#why-do-you-need-an-umbrella-framework)を参照）。

単一のフレームワークを提供する一般的な方法は、共有コードを持つリポジトリまたは別個のリポジトリでフレームワークをビルドし、SwiftPMやCocoaPodsを通じてバイナリXCFrameworkとして公開することです。
この構成では、アンブレラリポジトリは事実上、iOSアプリ内のすべてのライブラリバージョンのロックファイルとして機能します。
これによって以下の問題が生じます：

* **すべての変更に複数の手順が必要になる**。単一のライブラリのアップデートを配信するために、アンブレラモジュールを更新し、新しいアンブレラフレームワークをビルドして公開し、その後iOSアプリ側のフレームワークバージョンを更新する必要があります。
* **アップデートがまとめて（バッチで）行われる**。オーバーヘッドを削減するため、チームはアンブレラフレームワークのリリース頻度を下げ、複数のライブラリの変更を一度にリリースしがちになります。
* **iOS側の変更が大きくなる**。新しいアンブレラのバージョンに複数のライブラリの変更が含まれていると、iOS開発者は無関係な機能の開発中であっても、それらすべてに一度の変更で適応しなければならなくなります。1つのライブラリの問題が、他のすべてのライブラリのアップデートをブロックしてしまいます。
* **配信のコスト**。CIはすべてのAppleターゲット向けにアンブレラフレームワークのリリースバージョンをビルドしなければならず、XCFramework成果物のホスティング、バージョン管理、クリーンアップも必要になります。
* **1つのアプリ内に複数のKotlinフレームワークが混在する可能性がある**。KMPベースのSDKがXCFrameworkとして公開されている場合、独自のKotlinフレームワークや別のKMPベースSDKをすでにリンクしているアプリには複数のKotlin/Nativeフレームワークが存在することになり、Kotlinランタイムや共有依存関係が重複してしまいます。

<!-- TODO: diagram of the separate umbrella repository workflow, see the KEDOC-337 report -->

## アンブレラモジュールを配置する選択肢 {id="options-for-placing-the-umbrella-module"}

以下の表は、さまざまな[リポジトリ構成](multiplatform-project-repository-configurations.md)においてアンブレラモジュールをどこに配置できるかをまとめたものです：

<table>
  
<tr>
<th>アンブレラモジュールの配置場所</th>
     <th>iOSアプリがフレームワークを取得する方法</th>
     <th>最適なケース</th>
     <th>デメリット</th>
</tr>

  
<tr>
<td>アプリと共有コードを含むモノレポ</td>
     <td>iOSビルドの一環としてソースからビルドされる</td>
     <td>コードベース全体を共同で開発するチーム</td>
     <td>すでに別々のリポジトリに保存されている既存のアプリでは非現実的なことが多い</td>
</tr>

  
<tr>
<td>iOSアプリの外部リポジトリ（共有コードを含むリポジトリ、または専用のアンブレラリポジトリ）</td>
     <td>ビルド済みのXCFrameworkとして公開される</td>
     <td>iOSビルドからGradleを排除したく、すべての共有ライブラリをまとめてリリースできるチーム</td>
     <td>ライブラリのアップデートのたびに新しいアンブレラフレームワークのリリースとアプリ側の更新が必要。異なるiOSアプリに異なるサブセットを提供する場合は、アプリごとに個別のアンブレラモジュールとフレームワークのリリースが必要</td>
</tr>

  
<tr>
<td>iOSアプリリポジトリ</td>
     <td>iOSビルドの一環として、公開されたKotlinライブラリからローカルでビルドされる</td>
     <td>1つ以上のiOSアプリ向けに独立したライブラリを公開している複数のチーム</td>
     <td>iOSビルドがGradleを実行してフレームワークをリンクするため、iOSのビルド時間が増加する</td>
</tr>

</table>

## 推奨：iOSアプリリポジトリ内のアンブレラモジュール {id="recommended-umbrella-module-in-the-ios-app-repository"}

この構成では、共有コードは通常のKotlin Multiplatform成果物として公開されるライブラリ（社内Mavenリポジトリなど）に分割されます。
各iOSアプリリポジトリには、単一のアンブレラモジュールを含む小さなGradleプロジェクトが含まれます。
アンブレラモジュール自体には機能コードはなく、iOSアプリが使用するライブラリとそのバージョンを宣言します。

iOSアプリがビルドされる際、Xcodeはライブラリのバージョンを解決し、現在のビルド構成に合わせてアンブレラフレームワークをビルドし、それをアプリに埋め込むGradleタスクを実行します。
これは実質的に、アンブレラモジュールのみで使用される[ダイレクトインテグレーション (direct integration)](multiplatform-direct-integration.md)です。

![アンブレラモジュールを含み、公開された共有ライブラリを解決し、アプリのビルド中に単一のiOSフレームワークをビルドするiOSアプリリポジトリを示す図](umbrella-module-ios-repo.svg)

この構成は、冒頭で説明した共通の課題を解決します：

* **独立したライブラリのアップデート**。ライブラリの更新は、iOSリポジトリ内のバージョンを1つ変更するだけで済みます。各ライブラリを個別の変更として更新でき、複数のアップデートを並行して準備可能で、問題のあるアップデートは他に影響を与えずに元に戻せます。
* **iOS側の変更が小さくなる**。各アップデートは1つのライブラリからの変更をもたらすため、iOS開発者は一度に1つのAPI変更セットに適応できます。
* **XCFrameworkの配信が不要**。アンブレラXCFrameworkのビルド、公開、ホスト、バージョン管理を行う必要がありません。ライブラリリポジトリはKLIB成果物を公開しますが、これはほとんどの場合[どのホストでもビルド可能](multiplatform-publish-lib-setup.md#host-requirements)です。
* **ライブラリCIの高速化**。ビルド済みのアンブレラフレームワークではなくklibを公開することで、ライブラリの更新ごとにサポート対象のすべてのAppleターゲットおよびアーキテクチャ向けにリリースバイナリを再ビルドする手間を省けます。
* **ローカルデバッグビルドの高速化**。開発中、XcodeはDebug構成でフレームワークをリンクできるため、アクティブなアーキテクチャのみをコンパイルし、Kotlin/Nativeのデバッグキャッシュを再利用できます。
* **アプリごとに異なるサブセットを利用可能**。各iOSアプリリポジトリが独自のアンブレラモジュールを持つため、アプリが必要とするライブラリのみを含めることができます。[ライブラリのセットが異なる複数のiOSアプリ](#multiple-ios-apps-with-different-sets-of-libraries)を参照してください。
* **KMPベースのSDKをklibとして利用可能**。ベンダーがXCFrameworkとともにklibも公開している場合、Kotlin Multiplatformを使用している利用者はSDKのklibを独自のアンブレラモジュールに追加し、アプリ全体で1つのフレームワークをビルドできます。KMPを使用していない利用者は、引き続きXCFrameworkを使用できます。

  利用者のアンブレラモジュールは、SDKのklibと互換性のあるKotlinバージョンを使用する必要があります。

このアプローチには、留意すべき以下の制限事項があります：

* iOSの各ビルドにフレームワークのビルドが含まれます。初回のビルドではKotlin/Nativeツールチェーンとライブラリがダウンロードされ、Releaseビルドでは最適化されたフレームワークがリンクされるため、Debugビルドよりも顕著に時間がかかります。アプリのビルドの一部としてリリースフレームワークをビルドすることになるため、iOSのCIではこの時間を考慮してください。

  Releaseビルドでは、ビルドの繰り返しによるコストを削減するために、実験的な[リリースバイナリ用キャッシュ (caches for release binaries)](https://kotlinlang.org/docs/native-improving-compilation-time.html#enable-caches-for-release-binaries)を有効にすることを検討してください。

* 複数のiOSアプリがある場合、各アプリは個別にライブラリの更新を取り入れるため、アプリ間で異なるライブラリバージョンを使用することになる可能性があります。ライブラリチームは古いバージョンをより長くサポートする必要が生じるかもしれません。すべてのアプリが同じライブラリを使用し、まとめて更新する場合は、単一の共有アンブレラフレームワークのほうがシンプルなこともあります。

* iOSアプリのビルドでGradleが実行されるため、iOSアプリをビルドする開発者マシンやCIエージェントは、iOSリポジトリにコミットされたGradleラッパーを実行できる必要があります。
  iOS開発者がKotlinコードを編集したり、IntelliJ IDEAやAndroid Studioで作業したりする必要はありません。

  このセットアップは通常容易に管理できます。ラッパーがGradle自体を処理し、SDKMAN!やmiseなどのJDK管理ツールが必要なJavaランタイムを提供できます。
  
  > [Kotlin Toolchain](https://kotlin-toolchain.org)を使用することで、ビルド時間の増加やGradleのインストール・構成の管理など、Gradle関連の多くの問題を軽減することもできます。
  > なお、Kotlin Toolchainは初期開発段階にあるため、すべてのプロジェクトに適しているとは限らない点にご注意ください。
  > 
  {style="tip"}

### アンブレラモジュールのセットアップ {id="set-up-the-umbrella-module"}

以下の手順は一般的なセットアップについて説明しています。ライブラリリポジトリとiOSアプリリポジトリを備えた完全なサンプルプロジェクトについては、[ios-side-umbrella](https://github.com/kotlin-hands-on/ios-side-umbrella)サンプルを参照してください。

1. ライブラリリポジトリで、各ライブラリをiOSターゲット（例: `iosArm64` や `iosSimulatorArm64`）とともに公開します。[マルチプラットフォームライブラリの公開設定](multiplatform-publish-lib-setup.md)を参照してください。
2. iOSアプリリポジトリに、`umbrella`モジュールを含むGradleプロジェクトを作成します。
   Xcodeが個別のGradleインストールなしで`./gradlew`を実行できるように、[Gradleラッパー](https://docs.gradle.org/current/userguide/gradle_wrapper.html)を生成してそのラッパーファイルをコミットします。
   `settings.gradle.kts`ファイルに、ライブラリが公開されているリポジトリを追加します：

    ```kotlin
    dependencyResolutionManagement {
        repositories {
            mavenCentral()

            // Your internal repository with the published libraries
            maven("https://maven.example.com/releases")
        }
    }

    rootProject.name = "ios-app"
    include(":umbrella")
    ```

3. バージョンカタログ（例: `gradle/libs.versions.toml`）でライブラリのバージョンを宣言します。
   このファイルは、直接の依存関係に対するロックファイルと同様に、iOSアプリが使用する各ライブラリのバージョンを定義します：

    ```toml
    [versions]
    kotlin = "%kotlinVersion%"
    feature-a = "1.4.0"
    feature-b = "2.0.1"

    [libraries]
    feature-a = { module = "com.example:feature-a", version.ref = "feature-a" }
    feature-b = { module = "com.example:feature-b", version.ref = "feature-b" }

    [plugins]
    kotlin-multiplatform = { id = "org.jetbrains.kotlin.multiplatform", version.ref = "kotlin" }
    ```

4. `umbrella/build.gradle.kts`ファイルでライブラリを依存関係として宣言し、SwiftコードがAPIを使用するライブラリをエクスポートします。
   この例では、`feature-a`は完全にエクスポートされ、`feature-b`はエクスポートされません：

    <Tabs group="ios-export">
    <TabItem title="Objective-C export" group-key="objc">

    ```kotlin
    plugins {
        alias(libs.plugins.kotlin.multiplatform)
    }

    kotlin {
        listOf(
            iosArm64(),
            iosSimulatorArm64(),
        ).forEach { iosTarget ->
            iosTarget.binaries.framework {
                // Name of the module imported in Swift code
                baseName = "Shared"
                isStatic = true
                // Only exported libraries are fully available in Swift
                export(libs.feature.a)
            }
        }

        sourceSets {
            commonMain.dependencies {
                // Exported libraries must be api() dependencies
                api(libs.feature.a)
                // Not exported
                implementation(libs.feature.b)
            }
        }
    }
    ```

    </TabItem>
    <TabItem title="Swift export (Beta)" group-key="swift">

    ```kotlin
    plugins {
        alias(libs.plugins.kotlin.multiplatform)
    }

    kotlin {
        iosArm64()
        iosSimulatorArm64()

        export {
            @OptIn(ExperimentalSwiftExportDsl::class)
            swift {
                // Name of the module imported in Swift code
                moduleName = "Shared"

                xcodeIntegration {
                    reconfigureDependencies()
                }
            }
        }

        sourceSets {
            commonMain.dependencies {
                // api() dependencies are fully exported to Swift
                api(libs.feature.a)
                // implementation() dependencies are not fully exported
                implementation(libs.feature.b)
            }
        }
    }
    ```

    詳細については、[Swift exportを使用したSwiftとの相互運用性](https://kotlinlang.org/docs/native-swift-export.html)を参照してください。

    </TabItem>
    </Tabs>

    > 依存関係をフレームワークにエクスポートすると、その依存関係に対するデッドコード削除 (dead code elimination) が無効になります。
    > これはKotlin/Nativeの一般的な挙動です。
    > この影響を軽減するには、SwiftからAPIが使用されるライブラリのみをエクスポートし、その他のライブラリは通常の依存関係として追加してください。
    > [バイナリへの依存関係のエクスポート](multiplatform-build-native-binaries.md#export-dependencies-to-binaries)を参照してください。
    >
    {style="note"}

5. アンブレラモジュールに空のKotlinファイルを追加します（例: `umbrella/src/commonMain/kotlin/Umbrella.kt`）。
   Gradleは、ソースコードが一切含まれていないモジュールからフレームワークをアセンブルすることはできません。
6. フレームワークをXcodeプロジェクトに接続します（[プロジェクトへのフレームワークの接続](multiplatform-direct-integration.md#connect-the-framework-to-your-project)の説明に従ってください）。
   これを行うには、Run Script内で、リポジトリ内のGradleプロジェクトのルートへのパスを`cd`コマンドに指定し、アンブレラモジュールの名前を`./gradlew`コマンドに指定します。例：

    <Tabs group="ios-export">
    <TabItem title="Objective-C export" group-key="objc">

    ```bash
    if [ "YES" = "$OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED" ]; then
        echo "Skipping Gradle build task invocation due to OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED environment variable set to \"YES\""
        exit 0
    fi
    cd "$SRCROOT/.."
    ./gradlew :umbrella:embedAndSignAppleFrameworkForXcode
    ```

    </TabItem>
    <TabItem title="Swift export (Beta)" group-key="swift">

    ```bash
    if [ "YES" = "$OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED" ]; then
        echo "Skipping Gradle build task invocation due to OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED environment variable set to \"YES\""
        exit 0
    fi
    cd "$SRCROOT/.."
    ./gradlew :umbrella:embedSwiftExportForXcode
    ```

    </TabItem>
    </Tabs>

その後、Swiftコードは`import Shared`を通じて、エクスポートされたすべてのライブラリのAPIを使用できるようになります。

## 変更とバージョンの管理 {id="manage-changes-and-versions"}

ライブラリが個別に更新される場合、明確なバージョニングルールを設けることで、ライブラリチームとiOSチームの双方が予期せぬトラブルを回避できます。

### ライブラリのセマンティックバージョニング {id="version-libraries-semantically"}

各ライブラリに[セマンティックバージョニング (semantic versioning)](https://semver.org/)を採用し、Swiftから参照可能な公開APIへの変更はライブラリのAPIコントラクトの一部として扱います。

リリース前にKotlin APIの誤った変更を検知するために、ライブラリプロジェクトで[バイナリ互換性検証 (binary compatibility validation)](https://kotlinlang.org/docs/gradle-binary-compatibility-validation.html)を有効にすることができます。
これはライブラリのKotlin ABIをチェックし、別のライブラリのビルド対象となったバージョンよりも新しいバージョンのライブラリをアンブレラモジュールが解決した際の失敗を防ぐのに役立ちます。ただし、フレームワーク向けに生成されたObjective-CおよびSwift APIはチェックされません。

### ライブラリ間の名前の衝突を回避する {id="avoid-name-clashes-between-libraries"}

フレームワークのSwift APIは、エクスポートされたすべてのライブラリからまとめて生成されます。
Objective-Cはパッケージをサポートしていないため、2つのライブラリに同じ名前のクラスが含まれている場合、コンパイラはそれらの名前を変更します。そのリネームアルゴリズムはKotlinのリリース間で変更される可能性があります。
その結果、あるライブラリにクラスを追加したことで、別のライブラリのクラスのSwift名が変わってしまうことがあります。
[名前の変換 (Name translation)](https://kotlinlang.org/docs/native-objc-interop.html#name-translation)を参照してください。

これを避けるために、ライブラリチーム間で命名規則（各ライブラリのプレフィックスなど）を取り決めるか、[`@ObjCName`アノテーション](https://kotlinlang.org/docs/native-objc-interop.html#change-declaration-names)を使用して安定したSwift名を設定してください。
また、[未公開のライブラリ変更に対する開発](#develop-against-unpublished-library-changes)で説明するように、リリース前にiOSアプリで新しいライブラリバージョンを試すことも有効です。

現在ベータ版であるSwift exportは、各Kotlinモジュールを個別のSwiftモジュールとして公開することで、このフラット化（名前の統合）を回避するように設計されています。詳細については、[Swift exportを使用したSwiftとの相互運用性](https://kotlinlang.org/docs/native-swift-export.html)を参照してください。

### 1度に1つのライブラリを更新する {id="update-one-library-at-a-time"}

iOSリポジトリ内のライブラリバージョンの更新は、個別の変更として行います。
これにより、各変更を小さく保ち、どのライブラリが問題を引き起こしたかを明確にし、単一のアップデートをリバートできるようにします。
Gradleバージョンカタログをサポートする依存関係更新ツールを使用すると、新しいライブラリバージョンが公開されたときにこれらの変更を自動的に提案できます。

アンブレラモジュールはライブラリが共有する各依存関係の単一のバージョンも解決するため、すべてのライブラリを読み取ることができるKotlinバージョンでビルドする必要があります。これらのバージョンの互換性を保つ方法については、[使用するライブラリのバージョンの追跡](multiplatform-project-code-sharing-workflow.md#keeping-track-of-versions-of-consumed-libraries)を参照してください。

## ライブラリのセットが異なる複数のiOSアプリ {id="multiple-ios-apps-with-different-sets-of-libraries"}

複数のiOSアプリがKotlin Multiplatformライブラリを使用する場合、各アプリリポジトリが独自のアンブレラモジュールを含みます。
各アンブレラモジュールは、アプリが必要とするライブラリのみを宣言し、他のアプリとは独立してそのバージョンを固定します：

<!-- TODO: diagram of several iOS app repositories with their own umbrella modules, see the KEDOC-337 report -->

* アプリには、使用していないライブラリのコードは含まれません。
* 各アプリは、独自のスケジュールで新しいライブラリバージョンを採用します。
* ライブラリチームは、新しいバージョンを公開するためにどのアプリが自チームのライブラリを使用しているかを把握する必要がありません。

1つのアプリに複数のアンブレラフレームワークを追加しないでください。アプリがKotlinコードを使用する複数のSwiftモジュールやパッケージで構成されている場合は、単一のアンブレラフレームワークをアプリに接続し、それらのモジュールから利用できるようにします。
ローカルのSwiftパッケージについては、[ローカルSwiftパッケージからのKotlinの利用](multiplatform-spm-local-integration.md)を参照してください。

## チーム間の連携を円滑にするワークフロー {id="workflows-that-help-coordination-between-teams"}

アンブレラモジュールをiOSアプリリポジトリに配置した場合、一般的なアップデートフローは次のようになります：

1. ライブラリチームが変更を加え、ライブラリのバージョンをインクリメントして、新しいバージョンを公開します。
2. ライブラリチームまたは自動化ツールが、iOSアプリリポジトリのバージョンカタログ内のライブラリバージョンを更新する変更（プルリクエスト等）を作成します。
3. iOSチームはその変更をレビューし、APIが変更されている場合はSwiftコードを適応させ、自分たちのスケジュールに合わせてマージします。

ライブラリチームとiOSチームがリリースを同期させる必要はありません。各ライブラリは独自のスケジュールでリリースされ、各iOSアプリも独自のスケジュールでそれを採用します。

### 未公開のライブラリ変更に対する開発 {id="develop-against-unpublished-library-changes"}

変更がライブラリとiOSアプリの両方にまたがる場合、新しいライブラリバージョンを公開することなくiOSアプリでテストできます：

* `publishToMavenLocal`タスクを使用してライブラリをローカルMavenリポジトリに公開し、iOSアプリのGradleプロジェクトのリポジトリに`mavenLocal()`を追加して、バージョンカタログにローカルバージョンを設定します。
* または、`settings.gradle.kts`ファイルの`includeBuild()`を使用して、ライブラリプロジェクトをiOSアプリのGradleプロジェクトに[コンポジットビルド (composite build)](https://docs.gradle.org/current/userguide/composite_builds.html)として組み込みます。インクルードされたビルド内のプロジェクトが公開ライブラリと同じグループおよび名前を持つ場合、Gradleは公開された成果物をダウンロードする代わりにソースからライブラリをビルドします。
  Gradleはインクルードされたビルド全体を構成するため、マシンにはそのビルドが必要とするすべてのもの（ライブラリがAndroidをターゲットにしている場合はAndroid SDKなど）が必要になります。

これらの調整を個別に管理する必要はありません。これらをGradleの[初期化スクリプト (init script)](https://docs.gradle.org/current/userguide/init_scripts.html)に記述し、XcodeのビルドフェーズでDebug構成のときのみ`--init-script`で渡すようにします。
Releaseビルドなど、この初期化スクリプトを使用しないビルドでは、引き続き公開されたバージョンが使用されます。

### 継続的インテグレーション (CI) {id="continuous-integration"}

アンブレラモジュールをアプリのリポジトリに配置する場合：

* ライブラリリポジトリでは、CIがiOSを含むすべてのターゲット向けにライブラリをビルドおよびテストし、新しいバージョンを公開します。
* iOSアプリリポジトリでは、CIが通常通りアプリをビルドします。アンブレラフレームワークはXcodeビルドの一環としてビルドされるため、フレームワークをビルドまたはダウンロードするための個別のステップは不要です。

## 次のステップ {id="what-s-next"}

* [Appleバイナリへの依存関係のエクスポートの設定](multiplatform-build-native-binaries.md#export-dependencies-to-binaries)
* [Xcodeとのダイレクトインテグレーションのセットアップ](multiplatform-direct-integration.md)
* [その他のリポジトリ構成について学ぶ](multiplatform-project-repository-configurations.md)