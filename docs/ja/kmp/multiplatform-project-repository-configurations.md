[//]: # (title: リポジトリ構成)

<web-summary>Kotlin Multiplatform アプリおよび共有モジュール向けの、モノレポ、2リポジトリ、3リポジトリ、および多数のリポジトリ構成を比較します。</web-summary>

このページでは、アプリと共有モジュールのコードを複数のリポジトリに分散させる方法と、それぞれのアプローチのユースケースについて説明します。

## モノレポ: すべてを1つのリポジトリに {id="monorepo-everything-in-one-repository"}

一般的なリポジトリ構成の1つに、モノレポ（monorepo）構成と呼ばれるものがあります。このアプローチは、Kotlin Multiplatform のサンプルやチュートリアルで使用されています。この場合、リポジトリには Android アプリと iOS アプリの両方に加え、共有モジュールや、アンブレラモジュール（umbrella module）を含む複数のモジュールが含まれます。

![モノレポ構成](monorepo-configuration-1.svg){width=700}

![モノレポ構成](monorepo-configuration-2.svg){width=700}

通常、iOS アプリは直接統合または CocoaPods 統合を使用して、Kotlin Multiplatform の共有モジュールを通常のフレームワークとして利用します。詳細やチュートリアルへのリンクについては、[iOS との統合方法](multiplatform-ios-integration-overview.md)を参照してください。

リポジトリがバージョン管理下にある場合、アプリと共有モジュールは同じバージョンを持ちます。

<table>
  
<tr>
<th>メリット</th>
     <th>デメリット</th>
</tr>

  
<tr>
<td>
    <list>
       <li>ウィザードを利用して簡単にセットアップできます。</li>
       <li>すべてのコードが同じリポジトリ内にあるため、iOS 開発者が Kotlin Multiplatform コードを扱いやすいです。</li>
</list>
</td>
<td>
<list>
  <li>iOS 開発者は、使い慣れていないツールをセットアップして構成する必要があります。</li>
<li>すでに別々のリポジトリに保存されている既存のアプリには、このアプローチが適用しづらい場合があります。</li>
</list>
</td>
</tr>

</table>

既存の Android アプリと iOS アプリがすでに異なるリポジトリに保存されている場合は、それらを統合する代わりに、Kotlin Multiplatform の部分を Android リポジトリまたは別のリポジトリに追加できます。

## 2つのリポジトリ: Android + 共有 | iOS {id="two-repositories-android-shared-ios"}

別のプロジェクト構成として、2つのリポジトリを使用する方法があります。この場合、Kotlin Multiplatform リポジトリには Android アプリとアンブレラモジュールを含む共有モジュールの両方が含まれ、Xcode プロジェクトには iOS アプリが含まれます。

![2リポジトリ構成](two-repositories.svg){width=700}

Android アプリと iOS アプリは個別にバージョン管理でき、共有モジュールは Android アプリとともにバージョン管理されます。

## 3つのリポジトリ: Android | iOS | 共有 {id="three-repositories-android-ios-shared"}

もう1つの選択肢は、Kotlin Multiplatform モジュール用に独立したリポジトリを用意することです。この場合、Android アプリと iOS アプリは別々のリポジトリに保存され、プロジェクトの共有コードには複数のフィーチャーモジュールと iOS 用のアンブレラモジュールを含めることができます。

![3リポジトリ構成](three-repositories.svg){width=700}

各プロジェクトは個別にバージョン管理できます。Kotlin Multiplatform モジュールもバージョン管理し、Android または JVM プラットフォーム向けに公開（publish）する必要があります。フィーチャーモジュールを個別に公開することも、アンブレラモジュールのみを公開して Android アプリをそれに依存させることもできます。

Kotlin Multiplatform モジュールが Android プロジェクトの一部となっているシナリオと比較すると、Android アーティファクトを個別に公開することは、Android 開発者にとって追加の複雑さをもたらす可能性があります。

Android チームと iOS チームの双方が同一のバージョン管理されたアーティファクトを利用する場合、両チームはバージョンの一致した状態で運用されます。チームの観点からは、共有された Kotlin Multiplatform コードが Android 開発者によって「所有」されているという印象を避けることができます。機能開発のためにバージョン管理された社内用の Kotlin および Swift パッケージをすでに公開している大規模なプロジェクトでは、共有 Kotlin アーティファクトの公開は既存のワークフローの一部となります。

## 多数のリポジトリ: Android | iOS | 複数のライブラリ {id="many-repositories-android-ios-multiple-libraries"}

複数のプラットフォームにまたがる複数のアプリ間で機能を共有する必要がある場合、Kotlin Multiplatform コードを含む多数のリポジトリを用意する構成が適している場合があります。例えば、製品全体で共通のロギングライブラリを、独自のバージョニングを持つ独立したリポジトリに配置できます。

この場合、複数の Kotlin Multiplatform ライブラリリポジトリが存在し、iOS（.klib）アーティファクトを含め、各ライブラリが個別にバージョン管理および公開されます。
複数の iOS アプリがこれらのライブラリの異なるサブセットを使用する場合、各アプリには使用するライブラリに依存する独自のアンブレラモジュールが必要になります。

推奨されるアプローチは、このアンブレラモジュールを iOS アプリのリポジトリ内に配置することです。
アンブレラモジュールには機能コードを含めず、ライブラリとそのバージョンを一覧化し、iOS ビルドの一部として iOS フレームワークをローカルでビルドします。
これにより、iOS アプリ内で各ライブラリを個別に更新でき、複数の iOS アプリが存在する場合でも、各アプリが独自のライブラリセットを受け取ることができます。

![公開された共有ライブラリの選択されたサブセットを解決し、個別のiOSフレームワークをビルドする独自のアンブレラモジュールを持つ各iOSアプリリポジトリを示す図](umbrella-module-ios-repo.svg)

あるいは、各アプリがアンブレラモジュールを含む追加のリポジトリを持ち、そのリポジトリからアプリ向けに事前ビルドされたアンブレラフレームワークを公開することもできます。

![多数のリポジトリ構成](many-repositories.svg){width=700}

独立したアンブレラリポジトリを用意する方法も機能しますが、ライブラリを更新するたびに2つのリポジトリで変更が必要になるため、更新がまとめて行われがちになり、チーム間の調整が増える傾向があります。
詳細な比較と推奨されるセットアップについては、[iOS アプリ向けアンブレラモジュールの配置](multiplatform-ios-umbrella-module-placement.md)を参照してください。

各ライブラリは、Android または JVM プラットフォーム向けにもバージョン管理および公開する必要があります。
アプリと各ライブラリは個別にバージョン管理できます。

## 関連情報 {id="see-also"}

* [プロジェクト構成のあらゆる側面に関する概要](multiplatform-project-configuration.md)
* [コード共有ワークフローについて学ぶ](multiplatform-project-code-sharing-workflow.md)
* [アンブレラモジュールの配置場所を選択する](multiplatform-ios-umbrella-module-placement.md)