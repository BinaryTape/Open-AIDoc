[//]: # (title: Kotlin ロードマップ)

<table>
    <tr>
        <td><strong>最終更新日</strong></td>
        <td><strong>2026年8月</strong></td>
    </tr>
    <tr>
        <td><strong>次回更新</strong></td>
        <td><strong>2027年2月</strong></td>
    </tr>
</table>

Kotlin ロードマップへようこそ！JetBrains チームが現在優先して取り組んでいる内容をご紹介します。

## 主な優先事項 {id="key-priorities"}

このロードマップの目的は、全体像を把握していただくことです。
以下は、私たちが注力して提供を目指している最も重要な重点分野のリストです：

* **言語の進化**: 冗長な記述（セレモニー）よりも使いやすさと安全性を重視し、Kotlin の簡潔さと表現力を維持します。
* **Kotlin Multiplatform**: 堅牢な iOS 体験、成熟した Web ターゲット、信頼性の高い IDE ツールを通じて、モダンなクロスプラットフォームアプリの基盤となります。
* **特定の環境に依存しない（アグノスティックな）姿勢の維持**: 開発者が使用するツールやターゲットを問わずサポートします。
* **サードパーティエコシステムの開発者体験:** Kotlin ライブラリ、ツール、フレームワークの開発および公開プロセスを簡素化します。

## サブシステム別の Kotlin ロードマップ {id="kotlin-roadmap-by-subsystem"}

<!-- To view the biggest projects we're working on, see the [Roadmap details](#roadmap-details) table. -->

ロードマップや記載されている項目について質問やフィードバックがある場合は、お気軽に [YouTrack のチケット](https://youtrack.jetbrains.com/issues?q=project:%20KT,%20KTIJ%20tag:%20%7BRoadmap%20Item%7D%20%23Unresolved%20) に投稿するか、Kotlin Slack の [#kotlin-roadmap](https://kotlinlang.slack.com/archives/C01AAJSG3V4) チャンネル（[招待リクエストはこちら](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)）にご参加ください。

<!-- ### YouTrack board
Visit the [roadmap board in our issue tracker YouTrack](https://youtrack.jetbrains.com/agiles/153-1251/current) ![YouTrack](youtrack-logo.png){width=30}{type="joined"}
-->

<table>
    <tr>
        <th>サブシステム</th>
        <th>現在注力している項目</th>
    </tr>
    <tr id="language">
        <td><strong>Language（言語）</strong></td>
        <td>
            <p>Kotlin 言語機能とプロポーザルの<a href="kotlin-language-features-and-proposals.md">全リストを見る</a>か、<a href="https://youtrack.jetbrains.com/issue/KT-54620">今後の言語機能に関する YouTrack の課題</a>をご確認ください。</p>
        </td>
    </tr>
    <tr id="compiler">
        <td><strong>Compiler（コンパイラ）</strong></td>
        <td>
            <list>
                <li>🆕 <a href="https://youtrack.jetbrains.com/issue/KT-88663" target="_blank">Kotlin/Wasm を Stable（安定版）へ昇格</a></li>
                <li>🆕 <a href="https://youtrack.jetbrains.com/issue/KT-88664" target="_blank">KAPT のパフォーマンスを Java APT と同等レベルに改善</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-51107" target="_blank">ラムダの戻り値の型によるオーバーロード解決の安定化</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-84567" target="_blank">共通コードの K2 マルチプラットフォームインクリメンタルコンパイルのサポート</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-75463" target="_blank">新しい JVM リフレクション: 調査、プロトタイプ、および実装</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-64568" target="_blank">Kotlin/Wasm: ライブラリの <code>wasm-wasi</code> ターゲットを WASI Preview 2 に切り替え</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-64569" target="_blank">Kotlin/Wasm: コンポーネントモデルのサポート</a></li>
            </list>
        </td>
    </tr>
    <tr id="multiplatform">
        <td><strong>Multiplatform（マルチプラットフォーム）</strong></td>
        <td>
            <list>
                <li>🆕 <a href="https://youtrack.jetbrains.com/issue/SKIKO-982" target="_blank">Skiko における Graphite を通じたレンダリングの信頼性向上と将来を見据えた GPU サポート</a></li>
                <li>🆕 <a href="https://youtrack.jetbrains.com/issue/KMT-2910" target="_blank">Kotlin/Native デバッガの Xcode 統合</a></li>
                <li>🆕 <a href="https://youtrack.jetbrains.com/issue/KT-86791" target="_blank">Swift Export: Alpha から Beta へ移行</a></li>
                <li>🆕 <a href="https://youtrack.jetbrains.com/issue/CMP-10598" target="_blank">iOS 向け Compose Multiplatform で Native Text Input をデフォルト化</a></li>
                <li>🆕 <a href="https://youtrack.jetbrains.com/issue/KT-86492" target="_blank">リリースモードにおける Native コンパイラキャッシュ</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-64570" target="_blank">安定版 Kotlin ターゲット間でのインラインセマンティクスの統一</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-80307" target="_blank">Kotlin/JS: Kotlin/JS のオンボーディング資料の改善</a></li> 
                <li><a href="https://youtrack.jetbrains.com/issue/KT-80308" target="_blank">Kotlin/JS: モダン JavaScript へのコンパイル</a></li> 
                <li><a href="https://youtrack.jetbrains.com/issue/KT-80310" target="_blank">Kotlin/JS: Kotlin の宣言を JavaScript へエクスポートする機能の拡張</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-71279" target="_blank">klib アーティファクトのインクリメンタルコンパイルをデフォルトで有効化</a></li>
            </list>
         </td>
    </tr>
    <tr id="tooling">
        <td><strong>Tooling（ツール機能）</strong></td>
        <td>
            <list>
                <li>🆕 <a href="https://youtrack.jetbrains.com/issue/KT-88545" target="_blank">統合コンパイラプラグインバンドルによる Kotlin-on-Maven の導入手順の合理化</a></li>
                <li>🆕 <a href="https://youtrack.jetbrains.com/issue/KMT-2910" target="_blank">Kotlin/Native デバッガの Xcode 統合</a></li>
                <li>🆕 <a href="https://youtrack.jetbrains.com/issue/KT-88546" target="_blank">configuration cache を有効にしない状態での Native タスクの並列化の有効化</a></li>
                <li>🆕 <a href="https://youtrack.jetbrains.com/issue/KTC-5718" target="_blank">Kotlin Toolchain: Kotlin への単一のエントリポイント</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-84572" target="_blank">Kotlin/Native デバッガの健全性とパフォーマンスの改善</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-53877" target="_blank">Kotlin における Swift Package Manager パッケージのインポートのサポート</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-66897" target="_blank">Karma ランナーを非推奨でない代替手段に置き換え</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-80311" target="_blank">Gradle project isolation における Kotlin/JS および Kotlin/Wasm のサポート</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-76255" target="_blank">ビルドツール API の設計</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-80322" target="_blank">Kotlin LSP および VS Code のサポート</a></li>
            </list>
         </td>
    </tr>
    <tr id="ecosystem">
        <td><strong>Ecosystem（エコシステム）</strong></td>
        <td>
            <list>
                <li>🆕 <a href="https://youtrack.jetbrains.com/issue/KT-88665" target="_blank">Kotlin 標準ライブラリ型に対するファーストクラスの JPA/Hibernate サポートの実装</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-84574" target="_blank">実験的な <code>kotlinx.serialization</code> API の安定化</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-84576" target="_blank">サーバーサイド向け Kotlin における Lombok コンパイラプラグインの体験改善</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-84575" target="_blank"><code>kotlinx.collections.immutable</code> の安定化</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-64578" target="_blank"><code>kotlinx-datetime</code> を Beta へ昇格</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-80323" target="_blank">KDoc の機械可読形式の実装</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-71298" target="_blank">標準ライブラリ向けの新しいマルチプラットフォーム API: Unicode およびコードポイントのサポート</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-71300" target="_blank"><code>kotlinx-io</code> ライブラリの安定化</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-12719" target="_blank">未使用の非 Unit 値を返す Kotlin 関数に対するデフォルトの警告/エラーの導入</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-80327" target="_blank">Kotlin DataFrame 1.0 のリリース</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KT-80328" target="_blank">Kandy 0.9 のリリース</a></li>
            </list>
            <p><b>Ktor:</b></p>
            <list>
                <li><a href="https://youtrack.jetbrains.com/issue/KTOR-9266" target="_blank">Ktor における認証機能の改善</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KTOR-9498" target="_blank">HTTP/3 のサポート</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KTOR-1501" target="_blank">ジェネレータプラグインとチュートリアルによる Ktor への gRPC サポートの追加</a></li>
                <li><a href="https://youtrack.jetbrains.com/issue/KTOR-6622" target="_blank">Ktor の管理機能と可観測性（オブザーバビリティ）の向上</a></li>
            </list>
            <p><b>Exposed:</b></p>
            <list>
                <li><a href="https://youtrack.jetbrains.com/issue/EXPOSED-819" target="_blank">Exposed DAO 2.0 のリリース</a></li>
            </list>
         </td>
    </tr>
</table>

> * このロードマップはチームが取り組んでいるすべての作業を網羅したものではなく、最大規模のプロジェクトのみを掲載しています。
> * 特定のバージョンで特定の機能や修正を提供することを確約するものではありません。
> * 開発の進捗に合わせて優先順位を調整し、ロードマップは約半年ごとに更新されます。
> 
{style="note"}

## 2026年2月からの変更点 {id="what-s-changed-since-february-2026"}

### 完了した項目 {id="completed-items"}

前回のロードマップから以下の項目を**完了**しました：

* ✅ Compiler: [Power-assert プラグインの進化](https://youtrack.jetbrains.com/issue/KT-84568)
* ✅ Compiler: [Kotlin/Wasm: マルチモジュールコンパイルのサポート](https://youtrack.jetbrains.com/issue/KT-82064)
* ✅ Multiplatform: [Swift Export: Alpha リリース](https://youtrack.jetbrains.com/issue/KT-64572)
* ✅ Multiplatform: [Compose Multiplatform 向け iOS での新しい `TextInputService` の実装](https://youtrack.jetbrains.com/issue/KT-84569)
* ✅ Multiplatform: [Swift 6.3 のサポート](https://youtrack.jetbrains.com/issue/KT-84570)
* ✅ Multiplatform: [Compose Multiplatform 向け Navigation3 の安定化](https://youtrack.jetbrains.com/issue/KT-84571)
* ✅ Tooling: [Kotlin on Maven のスマートなデフォルト設定（Java + Kotlin の混在環境）](https://youtrack.jetbrains.com/issue/KT-84573)
* ✅ Tooling: [declarative Gradle をサポートする Kotlin エコシステムプラグインのリリース](https://youtrack.jetbrains.com/issue/KT-71292)
* ✅ Ecosystem: [Kotlin 配布物の UX 向上: コードカバレッジとバイナリ互換性検証の追加](https://youtrack.jetbrains.com/issue/KT-71297)
* ✅ Ecosystem: [標準ライブラリにおけるセキュリティ修正の18か月サポート期間の導入](https://youtrack.jetbrains.com/issue/KT-83525)
* ✅ Ecosystem: [Exposed 向け移行 Gradle プラグインの作成](https://youtrack.jetbrains.com/issue/EXPOSED-755)

### 追加された項目 {id="new-items"}

ロードマップに以下の項目を**追加**しました：

* 🆕 Compiler: [Kotlin/Wasm を Stable（安定版）へ昇格](https://youtrack.jetbrains.com/issue/KT-88663)
* 🆕 Compiler: [KAPT のパフォーマンスを Java APT と同等レベルに改善](https://youtrack.jetbrains.com/issue/KT-88664)
* 🆕 Multiplatform: [Skiko における Graphite を通じたレンダリングの信頼性向上と将来を見据えた GPU サポート](https://youtrack.jetbrains.com/issue/SKIKO-982)
* 🆕 Multiplatform: [Swift Export: Alpha から Beta へ移行](https://youtrack.jetbrains.com/issue/KT-86791)
* 🆕 Multiplatform: [iOS 向け Compose Multiplatform で Native Text Input をデフォルト化](https://youtrack.jetbrains.com/issue/CMP-10598)
* 🆕 Multiplatform: [リリースモードにおける Native コンパイラキャッシュ](https://youtrack.jetbrains.com/issue/KT-86492)
* 🆕 Tooling: [統合コンパイラプラグインバンドルによる Kotlin-on-Maven の導入手順の合理化](https://youtrack.jetbrains.com/issue/KT-88545)
* 🆕 Tooling: [Kotlin/Native デバッガの Xcode 統合](https://youtrack.jetbrains.com/issue/KMT-2910)
* 🆕 Tooling: [configuration cache を有効にしない状態での Native タスクの並列化の有効化](https://youtrack.jetbrains.com/issue/KT-88546)
* 🆕 Tooling: [Kotlin Toolchain: Kotlin への単一のエントリポイント](https://youtrack.jetbrains.com/issue/KTC-5718)
* 🆕 Ecosystem: [Kotlin 標準ライブラリ型に対するファーストクラスの JPA/Hibernate サポートの実装](https://youtrack.jetbrains.com/issue/KT-88665)

### 削除された項目 {id="removed-items"}

ロードマップから以下の項目を**削除**しました：

* ❌ Multiplatform: [マルチプラットフォームライブラリの次世代配布フォーマットの実装](https://youtrack.jetbrains.com/issue/KT-68323)
* ❌ Tooling: [Kotlin スクリプティングおよび `.gradle.kts` の体験の改善](https://youtrack.jetbrains.com/issue/KT-49511)
* ❌ Ecosystem: [Kotlin Notebooks の安定化](https://youtrack.jetbrains.com/issue/KT-80324)