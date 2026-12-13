[//]: # (title: コード共有ワークフロー)

<web-summary>アプリが Kotlin Multiplatform の共有コードを利用するローカルとリモートの方法を比較し、開発中にワークフローを切り替える方法を学びます。</web-summary>

このページでは、開発中にアプリが共有コードを利用する方法について説明します。
プロジェクト設定の全体像については、[Kotlin Multiplatform プロジェクトの設定を選択する](multiplatform-project-configuration.md) を参照してください。
フレームワークを Xcode プロジェクトに接続するための利用可能な方法については、[iOS との統合方法](multiplatform-ios-integration-overview.md) を参照してください。

アプリは、Kotlin Multiplatform の共有モジュールのコードを*ローカル*または*リモート*の依存関係として利用できます。ローカルの依存関係を使用する場合、アプリのビルドの一部として共有コードをソースからビルドします。この場合、共有コードをパブリッシュ（公開）する必要はありません。あるいは、共有コードを含むアーティファクトをどこかにパブリッシュし、他のサードパーティの依存関係と同様に、アプリからリモートの依存関係として利用することもできます。

各ワークフローにどれくらいのコストがかかるかは、プラットフォームによって異なります。
例えば、Android やデスクトップ JVM アプリは Kotlin のビルドを通じて共有コードを直接利用し、パブリッシュされたアーティファクトには通常ソースが含まれているため、リモートの依存関係の閲覧やデバッグが簡単です。
一方、iOS アプリは共有コードをバイナリフレームワークとして利用するため、ワークフローがより複雑になります。
iOS との統合に関する詳細については、[iOS との統合方法](multiplatform-ios-integration-overview.md) を参照してください。

## ローカル: ソースコード配布 {id="local-source-distribution"}

ローカル配布とは、パブリッシュを必要とせずにアプリが Kotlin Multiplatform モジュールのコードを利用する方法です。
このワークフローは、例えば Android と iOS の両方のチームメンバーが共有の Kotlin Multiplatform コードを編集したい場合に使用されます。

ローカル配布は、モノレポ（monorepo）プロジェクト構成におけるデフォルトのワークフローとしてアーティファクトをパブリッシュすることなく使用したり、リモートワークフローに加えてローカル開発用として使用したりできます。
詳細については、[ローカルの依存関係に切り替えてローカル開発を高速化する](#speed-up-local-development-by-switching-to-a-local-dependency) を参照してください。

このワークフローは、すべてのチームメンバーがプロジェクト全体のコードを編集する準備ができている場合に最も効果的です。これには、共通部分に変更を加えた後に Android と iOS の両方の部分に変更を加えることも含まれます。理想的には、すべてのチームメンバーが IntelliJ IDEA / Android Studio と Xcode をインストールし、共通コードに変更を加えた後に Android アプリと iOS アプリの両方を開いて実行できるようにしておくことです。

<table>
  
<tr>
<th>メリット</th>
     <th>デメリット</th>
</tr>

  
<tr>
<td>
    <list>
       <li>Android と iOS の両方のチームメンバーが Kotlin Multiplatform のコードを簡単に編集できるため、共有コードの作成とメンテナンスが共通の責務となります。これにより、チームの孤立を防ぎ、コラボレーションを促進します。</li>
       <li>このアプローチでは、共有コードの個別のバージョニングやパブリッシュが不要です。</li>
       <li>iOS のチームメンバーがアーティファクトの作成やパブリッシュを待つ必要がないため、開発ワークフローが迅速になります。</li>
   </list>
</td>
<td>
  <list>
    <li>チームメンバーは自身のマシン上に完全な開発環境をセットアップする必要があります。</li>
    <li>共有されるコードが増え、チームが大きくなるにつれて、変更の管理が難しくなります。</li>
  </list>
</td>
</tr>

</table>

## リモート: アーティファクト配布 {id="remote-artifact-distribution"}

リモート配布とは、共有コードが例えば Maven リポジトリなどにアーティファクトとしてパブリッシュされ、他の一般的な依存関係と同様にアプリから利用されることを意味します。アプリごとに異なるワークフローを使用することも可能です。例えば、Android アプリは共有コードをローカルで利用し、iOS アプリはリモートで利用するといった形です。

リモート配布は、既存のプロジェクトに段階的に技術を導入するためによく使用されます。
2 つ以上のリポジトリを持つチームは、プロジェクトコードの保管に主にリモート配布を使用します。

<table>
  
<tr>
<th>メリット</th>
     <th>デメリット</th>
</tr>

  
<tr>
<td>アプリチームが共有コードをビルドまたは編集する必要がなく、各アプリはアップデートの準備ができるまで特定のバージョンにとどまることができます。</td>
<td>
  <list>
    <li>共有コードの編集とビルドのプロセスにパブリッシュとバージョニングが伴うため、アプリ開発者のワークフローが遅くなります。</li>
   <li>共有コードのメンテナンスは、それに関与するチームメンバーのみに委ねられます。</li>
   <li>ライブラリチームは、共有の依存関係と Kotlin のバージョンをライブラリ間で互換性のある状態に保つ必要があります。<a href="#keeping-track-of-versions-of-consumed-libraries">使用するライブラリのバージョンを把握する</a> を参照してください。</li>
  </list>
</td>
</tr>

</table>

### 使用するライブラリのバージョンを把握する {id="keeping-track-of-versions-of-consumed-libraries"}

アプリが個別にパブリッシュされた複数の Kotlin Multiplatform ライブラリを利用する場合、アプリのビルドは、共通プラットフォームモジュール、`kotlinx.coroutines`、Ktor など、それらが共有する各依存関係に対して単一のバージョンを解決します。
デフォルトでは Gradle は要求された最も高いバージョンを選択するため、1 つのライブラリを更新すると、他のライブラリが使用している依存関係も更新される可能性があります。
予期しない変更を避けるため、例えばすべてのライブラリプロジェクトで使用する共有バージョンカタログ（version catalog）をパブリッシュするなどして、ライブラリチーム間で共通の依存関係のバージョンについて合意を形成してください。

各ライブラリのビルドに使用された Kotlin のバージョンも重要です。
Kotlin コンパイラは、同じかそれ以前の Kotlin バージョンで生成された klib アーティファクトを利用できますが、それ以降のバージョンで生成された klib を読み取れる保証はなく、cinterop によって生成された klib は Kotlin バージョン間の互換性が保証されていません。
利用側のプロジェクト（例えば iOS フレームワークを生成するモジュールなど）は、いずれのライブラリよりも同じか新しい Kotlin バージョンでビルドし、そこで最初に Kotlin をアップデートしてください。詳細については、[Kotlin klib binaries](https://kotlinlang.org/docs/kotlin-evolution-principles.html#kotlin-klib-binaries) を参照してください。

## ローカルの依存関係に切り替えてローカル開発を高速化する {id="speed-up-local-development-by-switching-to-a-local-dependency"}

アプリが共有コードをリモートで利用している場合でも、変更の開発中はローカルの依存関係に切り替え、変更がリリースされたらパブリッシュされたバージョンに戻すことができます。

Android やデスクトップ JVM アプリなど、Gradle でビルドされたアプリの場合は、`includeBuild()` を使用して共有コードを含むプロジェクトを [コンポジットビルド (composite build)](https://docs.gradle.org/current/userguide/composite_builds.html) としてインクルードします。
インクルードされたプロジェクトがパブリッシュされたアーティファクトと同じ group および name を持つ場合、Gradle はパブリッシュされたバージョンをダウンロードする代わりに、ソースからビルドします。

iOS アプリについては、[ローカル開発用のローカル依存関係のセットアップ](multiplatform-ios-integration-overview.md#direct-dependency-for-local-development-remote-for-publishing) を参照してください。

## 次のステップ {id="what-s-next"}

* [モジュール設定について学ぶ](multiplatform-project-module-configurations.md)
* [リポジトリ設定について学ぶ](multiplatform-project-repository-configurations.md)
* [iOS との統合方法を選択する](multiplatform-ios-integration-overview.md)