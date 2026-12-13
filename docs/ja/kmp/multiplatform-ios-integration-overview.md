[//]: # (title: iOSへの統合方法)

<web-summary>Kotlin MultiplatformフレームワークをiOSアプリに統合するローカルおよびリモートの方法を比較し、チームに適したワークフローを選択します。</web-summary>

Kotlin Multiplatformの共有モジュールをiOSアプリに統合できます。そのために、共有モジュールから[iOSフレームワーク](https://developer.apple.com/library/archive/documentation/MacOSX/Conceptual/BPFrameworks/Concepts/WhatAreFrameworks.html)を生成し、iOSプロジェクトに依存関係として追加します。

![iOS integration scheme](ios-integration-scheme.svg)

このフレームワークは、ローカルまたはリモートの依存関係として利用できます。コードベース全体を完全に制御し、共通コードが変更されたときに最終アプリケーションへ即座に変更を反映させたい場合は、ローカル統合を選択してください。

最終アプリケーションのコードベースを共通コードベースから明確に分離したい場合は、リモート統合を設定します。この場合、共有コードは通常のサードパーティの依存関係のように最終アプリケーションに統合されます。

チーム全体における各ワークフローのトレードオフについては、[コード共有ワークフロー](multiplatform-project-code-sharing-workflow.md)を参照してください。

## ローカル統合とリモート統合がiOS開発者にとって意味すること {id="what-local-and-remote-integration-mean-for-ios-developers"}

ローカル統合とリモート統合には、iOS開発者にとって以下のような特徴があります。

### ローカル統合の場合 {id="with-local-integration"}

ローカル配布構成では、iOSアプリのビルドによってiOSフレームワークの生成がトリガーされます。これにより、iOS開発者はKotlin Multiplatformコードへの変更を即座に確認できます。

![Local source distribution](local-source-distribution.svg){width=700}

iOS開発者はIntelliJ IDEAまたはAndroid Studioをインストールし、KotlinとGradleの基本的な知識を持っている必要があります。

### リモート統合の場合 {id="with-remote-integration"}

リモート統合では、iOS開発者のワークフローやビルドプロセスは大きく変わりません。

<table>
  
<tr>
<th>メリット</th>
     <th>デメリット</th>
</tr>

  
<tr>
<td>直接関与しないiOSチームメンバーは、Kotlinでコードを書いたり、IntelliJ IDEA/Android StudioやGradleなどのツールの使い方を学んだりする必要がありません。これにより、チームの参入障壁が大幅に低くなります。</td>
<td>
  <list>
   <li>iOS上で共有Kotlinコードをデバッグするのが困難です。</li>
   <li>iOSチームメンバーが共有コードへコントリビュートする可能性が大幅に低下します。</li>
   <li>複数のモジュールが1つのビルド済みアンブレラフレームワーク（umbrella framework）として公開されている場合、いずれかのモジュールを変更するたびに新しいアンブレラのリリースが必要になります。リリースがまとめられている場合、iOS開発者は複数のモジュールからの変更を一度に取り込む必要があります。</li>
  </list>
</td>
</tr>

</table>

手始めとして、リモート配布ワークフローを簡素化するTouchLab製のサードパーティツールである[KMMBridge](https://touchlab.co/trykmmbridge)を使用するとよいでしょう。

あるいは、独自に同様のワークフローをセットアップすることもできます。

![Remote artifact distribution](remote-artifact-distribution.svg){width=700}

## ローカル統合 {id="local-integration"}

ローカルのセットアップには、主に2つの統合オプションがあります。特別なスクリプトによる直接統合を使用することで、KotlinのビルドをiOSビルドの一部に組み込むことができます。Kotlin MultiplatformプロジェクトにPodの依存関係がある場合は、CocoaPods統合のアプローチを採用してください。

### 直接統合 {id="direct-integration"}

Xcodeプロジェクトに特別なスクリプトを追加することで、Kotlin MultiplatformプロジェクトからiOSフレームワークを直接接続できます。このスクリプトは、プロジェクトのビルド設定にあるビルドフェーズ（Build Phase）に統合されます。

この統合方法は、Kotlin MultiplatformプロジェクトでCocoaPodsの依存関係をインポートして**いない**場合に適しています。

[Kotlin Multiplatform IDEプラグイン](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)を使用している場合、直接統合がデフォルトで適用されます。

詳細については、[直接統合](multiplatform-direct-integration.md)を参照してください。

### ローカルパッケージを使用したSwiftPM統合 {id="swiftpm-integration-with-a-local-package"}

KMPのiOSフレームワークは、[Swift Package Manager](https://docs.swift.org/swiftpm/documentation/packagemanagerdocs/)を通じてローカルのSwiftパッケージに依存させることができます。

この統合方法は、以下の場合に適しています。

* Swiftパッケージを使用するiOSプロジェクトを含むモノレポ（mono repository）構成である場合。
* Kotlin Multiplatformプロジェクトに代替不可能なCocoaPodsの依存関係がない場合。

プロジェクトにローカルのSwiftパッケージの依存関係を追加する方法については、[Swiftパッケージを依存関係として追加する](multiplatform-spm-import.md#importing-local-swift-packages)を参照してください。

### ローカルのpodspecを使用したCocoaPods統合 {id="cocoapods-integration-with-a-local-podspec"}

SwiftおよびObjective-Cプロジェクト向けの一般的な依存関係マネージャーである[CocoaPods](https://cocoapods.org/)を通じて、Kotlin MultiplatformプロジェクトからiOSフレームワークを接続できます。

この統合方法は、以下の場合に適しています。

* CocoaPodsを使用するiOSプロジェクトを含むモノレポ構成である場合。
* Kotlin MultiplatformプロジェクトでCocoaPodsの依存関係をインポートしている場合。

ローカルのCocoaPods依存関係を持つワークフローをセットアップする方法については、[CocoaPodsの概要とセットアップ](multiplatform-cocoapods-overview.md)を参照してください。

## リモート統合 {id="remote-integration"}

リモート統合では、Swift Package Manager（SwiftPM）またはCocoaPods依存関係マネージャーを使用して、Kotlin MultiplatformプロジェクトからiOSフレームワークを接続できます。

### XCFrameworkを使用したSwiftPM {id="swiftpm-with-xcframeworks"}

Kotlin MultiplatformプロジェクトからXCFrameworkをエクスポートすることと、リモートのSwiftパッケージを依存関係としてKMPプロジェクトにインポートすることの両方が可能です。
* XCFrameworkからSwiftパッケージを作成・配布する手順については、[Swiftパッケージのエクスポート設定](multiplatform-spm-export.md)を参照してください。
* Swiftパッケージを依存関係として追加する方法については、[Swift PMのインポートに関するドキュメント](multiplatform-spm-import.md)を参照してください。

### XCFrameworkを使用したCocoaPods統合 {id="cocoapods-integration-with-xcframeworks"}

Kotlin CocoaPods Gradleプラグインを使用してXCFrameworkをビルドし、プロジェクトの共有部分をモバイルアプリとは別にCocoaPodsを通じて配布できます。

詳細については、[最終的なネイティブバイナリのビルド](multiplatform-build-native-binaries.md#build-xcframeworks)を参照してください。

## ローカル開発には直接依存関係を、公開にはリモートを使用 {id="direct-dependency-for-local-development-remote-for-publishing"}

Kotlin Multiplatform技術を導入する際、iOS開発者の開発プロセスを変更しないようにリモート統合ワークフローを選択するチームが多くあります。しかし、これによりKotlin Multiplatformコードの開発が煩雑になります。解決策の1つは、ローカル開発用に追加のワークフローをセットアップし、Kotlin Multiplatformモジュールから生成されたフレームワークにiOSから直接依存させることです。

ローカルワークフローを使用すると、共通のKotlinコードをリビルドした直後にiOS側で変更を確認できます。機能の実装が完了したら、開発者はリモートワークフローに戻して変更を公開できます。まず共有モジュールを公開し、次に更新された依存関係を持つアプリを公開します。

リモート統合にはSwift Package Managerを使用します。ローカル統合にはフレームワークを直接統合します。

<!-- This tutorial [TODO] describes how to switch workflows by choosing the corresponding scheme in Xcode:
[TODO screenshot] -->

## アンブレラフレームワーク：複数の共有モジュールが存在する場合 {id="umbrella-frameworks-when-there-are-several-shared-modules"}

（個別のチームによって開発されているなど）複数の共有ライブラリが存在する場合、アンブレラフレームワーク（umbrella framework）アプローチによって統合を簡素化できます。

このアプローチでは、Kotlin Multiplatformライブラリは通常のKotlinアーティファクトとしてリモートに公開されます。アンブレラiOSフレームワークはiOSアプリのリポジトリ内でビルドされます。これはすべてのKotlinアーティファクトに依存し、それらをiOSアプリが利用するための単一のフレームワークへとまとめます。このセットアップではiOS開発者がKotlinコードを編集することはありませんが、iOSのビルドによってアンブレラフレームワークを生成するGradleタスクが実行されます。

このセットアップの詳細については、[iOSアプリ向けのアンブレラモジュールの配置](multiplatform-ios-umbrella-module-placement.md)を参照してください。