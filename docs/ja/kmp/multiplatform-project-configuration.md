[//]: # (title: Kotlin Multiplatformプロジェクトの構成を選択する)

<web-summary>Kotlin Multiplatformプロジェクトにおけるモジュール、リポジトリ、依存関係、およびiOS統合の構成を選択する方法を学びます。</web-summary>

既存のプロジェクトにKotlin Multiplatformを追加する場合でも、新規に開始する場合でも、コードを構造化する方法にはいくつかのアプローチがあります。通常は、1つ以上のKotlin Multiplatform共有モジュールを作成し、それらをAndroidアプリやiOSアプリから利用します。

それぞれのユースケースに最適なアプローチを選択するために、以下の問いを検討してください。

* [Kotlin Multiplatformモジュールによって生成されたiOSフレームワークを、iOSアプリからどのように利用しますか？](#connect-a-kotlin-multiplatform-module-to-an-ios-app)
  直接統合しますか？ それともCocoaPods経由、あるいはSwift Package Manager（SwiftPM）を使用しますか？
* [Kotlin Multiplatformの共有モジュールは1つですか、それとも複数ありますか？](#module-configurations)
  複数の共有モジュールをまとめるアンブレラモジュール（umbrella module）には何を指定すべきですか？
* [すべてのコードをモノレポ（単一リポジトリ）に保存しますか、それとも複数のリポジトリに分割しますか？](#repository-configurations)
* [Kotlin Multiplatformモジュールのフレームワークをローカル依存関係として利用しますか、それともリモート依存関係として利用しますか？](#code-sharing-workflow)
* [複数のチームがiOSアプリで利用される共有コードを開発する場合、アンブレラモジュールはどこに配置すべきですか？](#umbrella-module-placement)

これらの問いに答えることで、プロジェクトに最適な構成を選択できます。

## Kotlin MultiplatformモジュールをiOSアプリに接続する {id="connect-a-kotlin-multiplatform-module-to-an-ios-app"}

iOSアプリからKotlin Multiplatform共有モジュールを利用するには、まずこの共有モジュールから[iOSフレームワーク](https://developer.apple.com/library/archive/documentation/MacOSX/Conceptual/BPFrameworks/Concepts/WhatAreFrameworks.html)を生成する必要があります。その後、それをiOSプロジェクトに依存関係として追加します。

一般的に、実装方法には大きく分けて2つの選択肢があります。

* ローカル依存関係：KotlinのビルドがiOSのビルドと直接相互作用します。
* リモート依存関係：KotlinのビルドがiOSフレームワークを生成し、パッケージマネージャーを使用してそのフレームワークをiOSプロジェクトに接続します。

iOS統合で利用可能なすべての選択肢を確認するには、[iOS統合メソッド](multiplatform-ios-integration-overview.md)を参照してください。

## モジュール構成 {id="module-configurations"}

すべての共有コードを単一のKotlin Multiplatformモジュールに保持することも、複数の機能モジュール（feature modules）に分割することもできます。

単一モジュールは最もシンプルな設計であり、手始めとして最適です。
共有コードが肥大化してきたら、機能モジュールに分割することで、プロジェクトのセットアップをより明確かつスケーラブルにできます。

複数のモジュールに分割した場合でも、iOSアプリ側で利用するのは依然として単一のフレームワークです。すべての機能モジュールに依存する「アンブレラモジュール（umbrella module）」を作成し、そこから「アンブレラフレームワーク（umbrella framework）」を生成します。1つのiOSアプリに複数のKotlinフレームワークを含めるのは、Kotlinランタイムやフレームワーク間で共有される依存関係が重複するため、効率的ではありません。

各選択肢のメリット・デメリットやアンブレラフレームワークの詳細については、[モジュール構成](multiplatform-project-module-configurations.md)を参照してください。

## リポジトリ構成 {id="repository-configurations"}

アプリと共有コードを単一のリポジトリに保存することも、複数のリポジトリに分散させることもできます。

* **モノレポ（Monorepo）**：Androidアプリ、iOSアプリ、共有モジュールがすべて同じリポジトリに配置されます。
* **2つのリポジトリ**：Androidアプリと共有モジュールが1つのリポジトリに配置され、iOSアプリは別のリポジトリに配置されます。
* **3つのリポジトリ**：Androidアプリ、iOSアプリ、共有モジュールにそれぞれ個別のリポジトリが用意されます。
* **多数のリポジトリ**：共有コードが個別にバージョニングされる複数のライブラリリポジトリに分割され、各アプリから利用されます。

各構成の詳細については、[リポジトリ構成](multiplatform-project-repository-configurations.md)を参照してください。

## コード共有のワークフロー {id="code-sharing-workflow"}

アプリは、Kotlin Multiplatform共有モジュールのコードを以下のいずれかの方法で利用できます。
1つは、アプリのビルドの一部としてソースからビルドされる「ローカル依存関係」としての利用です。
もう1つは、サードパーティのパッケージと同様に公開・取得される「リモート依存関係」としての利用です。

ローカル配信は、チーム全体で共有コードを開発しやすくします。リモート配信は、各アプリ開発チームのワークフローを変更せずに維持できますが、共有コードへの変更がアプリに反映されるまでに時間がかかります。
多くのチームではこれら2つを組み合わせており、通常はリモート依存関係を利用し、開発作業中のみローカル依存関係に切り替えるという運用を行っています。

各ワークフローのメリット・デメリットや、それらを組み合わせる方法については、[コード共有のワークフロー](multiplatform-project-code-sharing-workflow.md)を参照してください。

## アンブレラモジュールの配置 {id="umbrella-module-placement"}

共有コードが複数のチームによって管理され、個別にバージョニングされたライブラリに分割されている場合、アンブレラモジュールをどこに配置するかによって、各アップデートの調整に必要な労力が変わります。

例えば、
ビルド済みのアンブレラフレームワークを個別のリポジトリから公開する場合、すべてのライブラリアップデートが単一の成果物（アーティファクト）を経由することになります。
複数のチームが関わる構成では、アンブレラモジュールを各iOSアプリのリポジトリ側に配置するアプローチのほうが適している場合があります。この場合、ライブラリのアップデートは各アプリに個別に届き、各アプリが独自のライブラリセットとバージョンを選択できるようになります。

選択肢の比較や推奨される構成については、[iOSアプリ向けのアンブレラモジュールの配置](multiplatform-ios-umbrella-module-placement.md)を参照してください。