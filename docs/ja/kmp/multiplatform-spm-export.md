[//]: # (title: Swiftパッケージのエクスポート設定)

<web-summary>XCFrameworkをビルドし、iOSアプリ向けのSwift Package Managerの依存関係として公開する方法について説明します。</web-summary>

<tldr>
   これはリモート統合の方法です。以下のような場合に適しています:<br/>

   * 最終的なアプリケーションのコードベースを共通コードベースから分離したい場合。
   * ローカルマシン上でiOSをターゲットとするKotlin Multiplatformプロジェクトをすでにセットアップしている場合。
   * iOSプロジェクトでの依存関係の管理にSwift Package Managerを使用している場合。<br/>

   [最適な統合方法を選択する](multiplatform-ios-integration-overview.md)
</tldr>

Appleターゲット向けのKotlin/Native出力を、Swift Package Manager（SwiftPM）の依存関係として利用できるようにセットアップできます。

iOSターゲットを持つKotlin Multiplatformプロジェクトを考えてみましょう。このiOSバイナリを、ネイティブのSwiftプロジェクトで作業しているiOS開発者が依存関係として利用できるようにしたい場合があります。Kotlin Multiplatformのツールを使用することで、彼らのXcodeプロジェクトとシームレスに統合できるアーティファクトを提供できます。

このチュートリアルでは、Kotlin Gradleプラグインを使用して[XCFramework](multiplatform-build-native-binaries.md#build-xcframeworks)をビルドすることで、これを行う方法を説明します。

## リモート統合のセットアップ {id="set-up-remote-integration"}

作成したフレームワークを利用可能にするには、2つのファイルをアップロードする必要があります:

* XCFrameworkを含むZIPアーカイブ。直接アクセスできる使い勝手の良いファイルストレージ（例えば、アーカイブを添付したGitHubリリースの作成、Amazon S3、またはMavenの使用など）にアップロードする必要があります。ワークフローに最も統合しやすいオプションを選択してください。
* パッケージを記述した `Package.swift` ファイル。これを別のGitリポジトリにプッシュする必要があります。

#### プロジェクトの設定オプション {initial-collapse-state="collapsed" collapsible="true" id="project-configuration-options"}

このチュートリアルでは、XCFrameworkをバイナリとして任意のファイルストレージに保存し、`Package.swift` ファイルを別のGitリポジトリに保存します。

ただし、プロジェクトは別の方法で構成することもできます。Gitリポジトリを整理するための以下のオプションを検討してください:

* `Package.swift` ファイルと、XCFrameworkにパッケージ化するコードを別々のGitリポジトリに保存する。
  これにより、Swiftマニフェストのバージョニングを、そのファイルが記述するプロジェクトから切り離すことができます。これは推奨されるアプローチです。スケーリングが可能で、通常は保守が容易になります。
* `Package.swift` ファイルをKotlin Multiplatformコードの横に配置する。
  これはよりわかりやすいアプローチですが、この場合、Swiftパッケージとコードで同じバージョニングが使用される点に注意してください。SwiftPMはパッケージのバージョニングにGitタグを使用するため、プロジェクトで使用されているタグと競合する可能性があります。
* 利用側のプロジェクトのリポジトリ内に `Package.swift` ファイルを保存する。
  これにより、バージョニングと保守に関する問題を回避できます。
  ただし、このアプローチは、利用側プロジェクトのマルチリポジトリSwiftPMセットアップや、その後の自動化で問題を引き起こす可能性があります:

  * マルチパッケージ構成のプロジェクトでは、（プロジェクト内での依存関係の競合を避けるために）1つの利用パッケージのみが外部モジュールに依存できます。そのため、Kotlin Multiplatformモジュールに依存するすべてのロジックは、特定の利用パッケージにカプセル化する必要があります。
  * 自動化されたCIプロセスを使用してKotlin Multiplatformプロジェクトを公開する場合、このプロセスには更新された `Package.swift` ファイルを利用側リポジトリへ公開する処理も含める必要があります。これにより、利用側リポジトリで更新の競合が発生する可能性があり、CIにおけるこのようなフェーズの保守が難しくなることがあります。

> 異なるチームによって保守されている複数のライブラリが1つのiOSアプリによって利用される場合は、アンブレラモジュールを使用する必要があります。
> [iOSアプリ向けのアンブレラモジュールの配置](multiplatform-ios-umbrella-module-placement.md)を参照してください。
>
{style="tip"}

### マルチプラットフォームプロジェクトの設定 {id="configure-your-multiplatform-project"}

次の例では、Kotlin Multiplatformプロジェクトの共有コードがローカルの `shared` モジュールに保存されています。プロジェクトの構成が異なる場合は、コードおよびパスの例にある "shared" を実際のモジュール名に置き換えてください。

XCFrameworkの公開をセットアップするには:

1. `shared/build.gradle.kts` 設定ファイルを更新し、iOSターゲットのリストに `XCFramework` の呼び出しを追加します:

   ```kotlin
   import org.jetbrains.kotlin.gradle.plugin.mpp.apple.XCFramework
   
   kotlin {
       // その他のKotlin Multiplatformターゲット
       // ...
       // 利用側プロジェクトでインポートされるモジュールの名前
       val xcframeworkName = "Shared"
       val xcf = XCFramework(xcframeworkName)
   
       listOf(
           iosArm64(),
           iosSimulatorArm64(),
       ).forEach { 
           it.binaries.framework {
               baseName = xcframeworkName
               
               // フレームワークを一意に識別するためにCFBundleIdentifierを指定
               binaryOption("bundleId", "org.example.${xcframeworkName}")
               xcf.add(this)
               isStatic = true
           }
       }
       //...
   }
   ```
   
2. Gradleタスクを実行してフレームワークを作成します:
   
   ```shell
   ./gradlew :shared:assembleSharedXCFramework
   ```
  
   生成されたフレームワークは、プロジェクトディレクトリ内の `shared/build/XCFrameworks/release/Shared.xcframework` フォルダとして作成されます。

   > プロジェクトがSwiftPMの依存関係を利用している場合、Kotlin %kotlinEapVersion% 以降では、このタスクはXCFrameworkの横にSwiftPM関連の一連のファイルも生成します。
   > [後述](#prepare-the-xcframework-and-the-swift-package-manifest)するように、マニフェストを一から作成する代わりに、生成された `Package.swift` をフレームワークと一緒に配布できます。
   >
   {style="note"} 

3. エクスポートしたい共有コードを持つモジュールが複数ある場合（例えば、共有ロジックモジュールと共有UIモジュールなど）、[それらを単一の新しいモジュールに結合](#exporting-multiple-modules-as-an-xcframework)し、代わりにそのアンブレラモジュールを配布します。

### XCFrameworkとSwiftパッケージマニフェストの準備 {id="prepare-the-xcframework-and-the-swift-package-manifest"}

1. `Shared.xcframework` フォルダをZIPファイルに圧縮し、作成されたアーカイブのチェックサムを計算します。例:
   
   `swift package compute-checksum Shared.xcframework.zip`

2. ZIPファイルを任意のファイルストレージにアップロードします。ファイルは直接リンクでアクセス可能である必要があります。例えば、GitHubのリリースを使用する場合は次のように行えます:
   
   <deflist collapsible="true">
       <def title="GitHubリリースへのアップロード">
           <list type="decimal">
               <li><a href="https://github.com">GitHub</a>にアクセスし、アカウントにログインします。</li>
               <li>リリースを作成したいリポジトリに移動します。</li>
               <li>右側の<b>Releases</b>セクションで、<b>Create a new release</b>リンクをクリックします。</li>
               <li>リリース情報を入力し、新しいタグを追加または作成し、リリースタイトルを指定して説明文を記述します。</li>
               <li>
                   <p>下部にある<b>Attach binaries by dropping them here or selecting them</b>フィールドから、XCFrameworkを含むZIPファイルをアップロードします:</p>
                   <img src="github-release-description.png" alt="リリース情報の入力" width="700"/>
               </li>
               <li><b>Publish release</b>をクリックします。</li>
               <li>
                   <p>リリースの<b>Assets</b>セクションで、ZIPファイルを右クリックし、ブラウザの<b>リンクのアドレスをコピー</b>（または同様のオプション）を選択します:</p>
                   <img src="github-release-link.png" alt="アップロードされたファイルへのリンクをコピー" width="500"/>
               </li>
         </list>
       </def>
   </deflist>

3. [推奨] リンクが機能し、ファイルをダウンロードできることを確認します。ターミナルで以下のコマンドを実行します:

    ```none
    curl <アップロードしたXCFramework ZIPファイルへのダウンロード可能なリンク>
    ```

4. プロジェクトがSwiftPMの依存関係を利用している場合、Kotlin %kotlinEapVersion% 以降では、`assembleSharedXCFramework` GradleタスクがXCFrameworkの横に `Package.swift` ファイルを生成します。

   そうでない場合は、次のテンプレートを使用して手動で `Package.swift` ファイルを作成できます:

   ```Swift
   // swift-tools-version:5.3
   import PackageDescription
    
   let package = Package(
      name: "Shared",
      platforms: [
        .iOS(.v14),
      ],
      products: [
         .library(name: "Shared", targets: ["Shared"])
      ],
      targets: [
         .binaryTarget(
            name: "Shared",
            url: "<アップロードしたXCFramework ZIPファイルへのリンク>",
            checksum:"<ZIPファイルに対して計算されたチェックサム>")
      ]
   )
   ```
   
5. 未設定のフィールドを指定します:
   * `url` フィールドには、XCFrameworkを含むZIPアーカイブへのリンクを指定します。
   * `checksum` フィールドには、先ほどZIPファイルに対して計算したチェックサムを指定します。

6. [推奨] 生成されたマニフェストを検証するには、`Package.swift` ファイルがあるディレクトリで以下のシェルコマンドを実行します:

    ```shell
    swift package reset && swift package show-dependencies --format json
    ```
    
    出力には、見つかったエラーが表示されるか、マニフェストが正しければダウンロードと解析の成功結果が表示されます。

7. `Package.swift` ファイルをリモートリポジトリにプッシュします。パッケージのセマンティックバージョンのGitタグを作成してプッシュしてください。

### パッケージの依存関係を追加する {id="add-the-package-dependency"}

両方のファイルにアクセスできるようになったので、作成したパッケージへの依存関係を既存のクライアントiOSプロジェクトに追加するか、新しいプロジェクトを作成できます。パッケージの依存関係を追加するには:

1. Xcodeで、**File | Add Package Dependencies** を選択します。
2. 検索フィールドに、内部に `Package.swift` ファイルがあるGitリポジトリのURLを入力します:

   ![パッケージファイルを含むリポジトリを指定](multiplatform-spm-url.png)

3. **Add package** ボタンをクリックし、パッケージのプロダクトと対応するターゲットを選択します。

   > Swiftパッケージを作成している場合、ダイアログは異なります。この場合は、**Copy package** ボタンをクリックします。
   > これにより、`.package` 行がクリップボードにコピーされます。この行をご自身の `Package.swift` ファイルの [Package.Dependency](https://developer.apple.com/documentation/packagedescription/package/dependency) ブロックに貼り付け、必要なプロダクトを適切な `Target.Dependency` ブロックに追加します。
   >
   {style="tip"}

### セットアップの確認 {id="check-your-setup"}

すべてが正しく設定されていることを確認するために、Xcodeでのインポートをテストします:

1. プロジェクト内でUIビューファイル（例: `ContentView.swift`）に移動します。
2. コードを次のスニペットに置き換えます:
   
    ```Swift
    import SwiftUI
    import Shared
    
    struct ContentView: View {
        var body: some View {
            VStack {
                Image(systemName: "globe")
                    .imageScale(.large)
                    .foregroundStyle(.tint)
                Text("Hello, world! \(Shared.Platform_iosKt.getPlatform().name)")
            }
            .padding()
        }
    }
    
    #Preview {
        ContentView()
    }
    ```
   
    ここでは、`Shared` XCFrameworkをインポートし、それを使用して `Text` フィールドでプラットフォーム名を取得しています。

3. プレビューが新しいテキストで更新されることを確認します。

## 複数のモジュールをXCFrameworkとしてエクスポートする {id="exporting-multiple-modules-as-an-xcframework"}

複数のKotlin Multiplatformモジュールのコードを1つのiOSバイナリとして利用できるようにするには、これらのモジュールを単一のアンブレラモジュールに結合します。その後、このアンブレラモジュールのXCFrameworkをビルドしてエクスポートします。

例えば、`network` モジュールと `database` モジュールがあり、それらを `together` モジュールに結合するとします:

1. `together/build.gradle.kts` ファイルで、依存関係とフレームワークの設定を指定します:

    ```kotlin
    kotlin {
        val frameworkName = "together"
        val xcf = XCFramework(frameworkName)
    
        listOf(
            iosArm64(),
            iosSimulatorArm64()
        ).forEach { iosTarget ->
            // 上記の例と同様ですが、
            // 依存関係のエクスポート呼び出しを追加しています
            iosTarget.binaries.framework {
                export(projects.network)
                export(projects.database)
    
                baseName = frameworkName
                xcf.add(this)
            }
        }
    
        // 内部モジュールをエクスポートするために依存関係を（"implementation" ではなく）"api" として設定
        sourceSets {
            commonMain.dependencies {
                api(projects.network)
                api(projects.database)
            }
        }
    }
    ```

2. 含まれる各モジュールでも、iOSターゲットが設定されている必要があります。例:

    ```kotlin
    kotlin {
        android {
            //...
        }
        
        iosArm64()
        iosSimulatorArm64()
        
        //...
    }
    ```

3. `together` フォルダ内に空のKotlinファイル（例: `together/src/commonMain/kotlin/Together.kt`）を作成します。
   エクスポートされるモジュールにソースコードが一切含まれていない場合、Gradleスクリプトがフレームワークをアセンブルできないため、これは回避策です。

4. フレームワークをアセンブルするGradleタスクを実行します:

    ```shell
    ./gradlew :together:assembleTogetherReleaseXCFramework
    ```

5. [前のセクション](#prepare-the-xcframework-and-the-swift-package-manifest)の手順に従って `together.xcframework` を準備します。アーカイブを作成し、チェックサムを計算し、アーカイブしたXCFrameworkをファイルストレージにアップロードして、`Package.swift` ファイルを作成してプッシュします。

これで、Xcodeプロジェクトに依存関係をインポートできるようになります。`import together` ディレクティブを追加すると、Swiftコードで `network` モジュールと `database` モジュールの両方のクラスをインポートして利用できるようになります。

> エクスポートされたモジュールが個別に開発およびリリースされている場合、単一のモジュールが更新されるたびに、アンブレラXCFrameworkの新しいリリースが必要になります。
> iOSアプリのリポジトリ内でアンブレラフレームワークをビルドする代替方法については、[iOSアプリ向けのアンブレラモジュールの配置](multiplatform-ios-umbrella-module-placement.md)を参照してください。
>
{style="note"}