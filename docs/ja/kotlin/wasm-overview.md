[//]: # (title: Kotlin/Wasm)

<web-summary>Kotlin/Wasm がどのように Kotlin をブラウザや WASI ランタイムにもたらすかを学びます。Web UI フレームワーク、ブラウザ API、パフォーマンスベンチマークについて説明します。</web-summary>

Kotlin/Wasm は、Kotlin コードを [WebAssembly (Wasm)](https://webassembly.org/) 形式にコンパイルする機能を備えています。
Kotlin/Wasm を使用すると、Wasm をサポートし、Kotlin の要件を満たすさまざまな環境やデバイスで動作するアプリケーションを作成できます。

Wasm は、スタックベースの仮想マシン向けのバイナリ命令フォーマットです。独自の仮想マシン上で動作するため、このフォーマットはプラットフォームに依存しません。Wasm は、Kotlin やその他の言語に対してコンパイルターゲットを提供します。

Kotlin/Wasm は、異なる環境向けに 2 つのターゲットをサポートしています：

* `wasmJs` はブラウザおよび Node.js で動作します。[Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/) で構築された Web アプリケーションの開発に使用します。
* `wasmWasi` はブラウザ外のスタンドアロン Wasm 仮想マシンで動作し、[WebAssembly System Interface (WASI)](https://wasi.dev/) を介してプラットフォーム API へのアクセスを提供します。

異なる環境のサポートに加えて、これら 2 つのターゲットは QA カバレッジおよびツールのサポートレベルの点でも異なります。現在、`wasmJs` ターゲットは `wasmWasi` よりも広範なサポートを受けています：

* QA カバレッジ：`wasmJs` は Kotlin Gradle プラグインの統合テストや IntelliJ IDEA のテストなど、広範な QA カバレッジを持っています。`wasmWasi` の QA および Kotlin Gradle プラグインのテストカバレッジは比較的限定的であり、専用の IntelliJ IDEA テストはありません。
* ビルドツールのサポート：`wasmWasi` の場合、Kotlin Gradle プラグインで WASI 固有の機能を使用するにはオプトインが必要です。
* IDE サポート：IDE でのデバッグやエディタのガター（gutter）からのコード実行をサポートしているのは `wasmJs` のみです。

> Kotlin/Wasm で構築されたアプリケーションをブラウザで実行するには、ユーザーの環境が WebAssembly のガベージコレクションおよびレガシー例外処理プロポーザルをサポートする[ブラウザバージョン](wasm-faq.md#which-browsers-support-kotlin-wasm)である必要があります。ブラウザのサポート状況を確認するには、[WebAssembly ロードマップ](https://webassembly.org/roadmap/)を参照してください。
>
{style="tip"}

[//]: # (TODO KT-85415: For Kotlin/Wasm-compatible standalone runtimes, see Standalone runtimes).

## Kotlin/Wasm 向け UI フレームワーク {id="ui-frameworks-for-kotlin-wasm"}

Kotlin/Wasm を使用すると、Compose Multiplatform などのさまざまな UI フレームワークを通じて、Web プロジェクト内でアプリケーションを構築したり、モバイルやデスクトップのユーザーインターフェース（UI）を再利用したりできます。

UI 要件、希望するレンダリングアプローチ、他のプラットフォームと UI を共有する必要があるかどうかに基づいてフレームワークを選択してください。

### Compose Multiplatform {id="compose-multiplatform"}

[Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/) は、Kotlin と [Jetpack Compose](https://developer.android.com/jetpack/compose) をベースにした宣言型フレームワークで、UI を一度実装すればターゲットとするすべてのプラットフォーム間で共有できます。

Web プラットフォーム向けに、Compose Multiplatform は Kotlin/Wasm をコンパイルターゲットとして使用します。Kotlin/Wasm と Compose Multiplatform で構築されたアプリケーションは `wasmJs` ターゲットを使用し、ブラウザで動作します。

さらに、最も人気のある Kotlin ライブラリの多くを Kotlin/Wasm でそのまま使用できます。他の Kotlin やマルチプラットフォームプロジェクトと同様に、ビルドスクリプトに依存関係の宣言を追加できます。詳細については、[マルチプラットフォームライブラリへの依存関係の追加](https://kotlinlang.org/docs/multiplatform/multiplatform-add-dependencies.html)を参照してください。

実際に試してみませんか？

<a href="wasm-get-started.md" as="button" mode="rock" icon="arrow-right" icon-position="right">Kotlin/Wasm を始める</a>

### Doodle {id="doodle"}

[Doodle](https://nacular.github.io/doodle/) は、Web とデスクトップ間でアプリケーションを共有するための UI フレームワークです。Web 向けには Kotlin/Wasm と Kotlin/JS を、デスクトップ向けには JVM をサポートしています。

Doodle はベクターベースのレンダリングを採用しており、カスタム UI コンポーネント、形状、グラデーション、および視覚化を自在にコントロールできます。

### Kilua {id="kilua"}

[Kilua](https://kilua.dev/) は、[Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) ランタイムをベースにした Web フレームワークです。標準の HTML 要素を使用して UI をレンダリングします。

Kilua は宣言型コンポーネント、リアクティブな状態管理、ルーティング、および Bootstrap や Tailwind CSS などの CSS フレームワークとの統合を提供します。また、サーバーサイドレンダリングもサポートしています。

### Summon {id="summon"}

[Summon](https://github.com/codeyousef/summon) は、Kotlin/Wasm、Kotlin/JS、および JVM をサポートする [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) フロントエンドフレームワークです。再利用可能な UI コンポーネント用の宣言型 API、リアクティブな状態管理、およびタイプセーフなスタイリングを提供します。

Summon は、サーバーサイドレンダリングおよび [Ktor](https://ktor.io/docs/welcome.html) や [Spring Boot](https://spring.io/projects/spring-boot) などの JVM バックエンドフレームワークとの統合をサポートしています。

## Kotlin/Wasm と WASI {id="kotlin-wasm-and-wasi"}

Kotlin/Wasm は、バックエンドアプリケーション向けに [WebAssembly System Interface (WASI)](https://wasi.dev/) を使用します。
Kotlin/Wasm と WASI で構築されたアプリケーションは Wasm-WASI ターゲットを使用するため、WASI API を呼び出してブラウザ環境の外でアプリケーションを実行できます。

Kotlin/Wasm は WASI を活用してプラットフォーム固有の詳細を抽象化し、同じ Kotlin コードを多様なプラットフォーム間で実行できるようにします。これにより、各ランタイム専用の個別処理を必要とすることなく、Kotlin/Wasm の適用範囲を Web アプリケーション以外にも拡張できます。

WASI は、WebAssembly にコンパイルされた Kotlin アプリケーションをさまざまな環境で実行するための、安全で標準化されたインターフェースを提供します。

> Kotlin/Wasm と WASI の実際の動作を確認するには、[Kotlin/Wasm と WASI の開始チュートリアル](wasm-wasi.md)をご覧ください。
>
{style="tip"}

### WebAssembly Component Model {id="webassembly-component-model"}
<primary-label ref="experimental-general"/>

WASI 0.2 は [WebAssembly Component Model](https://github.com/WebAssembly/component-model) 上に構築されており、標準化されたインターフェースと型を使用して Wasm モジュールからコンポーネントを構築する方法を定義しています。このモデルを使用すると、アプリケーションやライブラリで言語に依存しない（language-agnostic な）コンポーネントを定義できます。また、Wasm モジュールや既存のコンポーネントを組み合わせて新しいコンポーネントを作成することも可能です。

WebAssembly Component Model と Kotlin/Wasm で何ができるかを確認するには、[`wasi:http` で構築されたシンプルなサーバー](https://github.com/Kotlin/sample-wasi-http-kotlin/)のデモをご覧ください。

<img src="kotlin-wasm-wasi-http.gif" alt="WebAssembly Component Model を使用した Kotlin/Wasm" width="600"/>

## Kotlin/Wasm のパフォーマンス {id="kotlin-wasm-performance"}

Kotlin/Wasm は、Kotlin/JS と比較して実行パフォーマンスを向上させることができます。結果はワークロード、フレームワーク、およびブラウザやランタイムによって異なります。

例えば、Compose Multiplatform のベンチマークでは、測定されたワークロードにおいて Kotlin/Wasm が Kotlin/JS を上回り、JVM のパフォーマンスに迫っていることが示されています：

![Kotlin/Wasm のパフォーマンス](wasm-performance-compose.png){width=700}

Kotlin/Wasm のベンチマークは定期的に実施されており、これらの結果は Google Chrome の最新バージョンでのテストに基づいています。

その他のフレームワークの結果については、Summon の[パフォーマンス比較](https://github.com/codeyousef/summon#performance-comparison)を参照してください。

## ブラウザ API のサポート {id="browser-api-support"}

Kotlin/Wasm 標準ライブラリは、DOM API を含むブラウザ API の宣言を提供しています。
これらの宣言により、Kotlin API を直接使用してさまざまなブラウザ機能にアクセスし、利用することができます。
例えば、Kotlin/Wasm アプリケーションでは、これらの宣言をゼロから定義することなく、DOM 要素の操作や Fetch API を使用できます。詳細については、[Kotlin/Wasm ブラウザのサンプル](https://github.com/Kotlin/kotlin-wasm-browser-template)を参照してください。

ブラウザ API サポートの宣言は、JavaScript の[相互運用機能（interoperability capabilities）](wasm-js-interop.md)を使用して定義されています。同様の機能を使用して独自の宣言を定義することもできます。さらに、Kotlin/Wasm と JavaScript の相互運用性により、JavaScript から Kotlin コードを使用することも可能です。詳細については、[JavaScript での Kotlin コードの使用](wasm-js-interop.md#use-kotlin-code-in-javascript)を参照してください。

## フィードバックの送信 {id="leave-feedback"}

### Kotlin/Wasm に関するフィードバック {id="kotlin-wasm-feedback"}

* ![Slack](slack.svg){width=25}{type="joined"} Slack：[Slack の招待を受け取り](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)、[#webassembly](https://kotlinlang.slack.com/archives/CDFP59223) チャンネルで開発者に直接フィードバックをお寄せください。
* 問題の報告は [YouTrack](https://youtrack.jetbrains.com/issue/KT-56492) で受け付けています。

### Compose Multiplatform に関するフィードバック {id="compose-multiplatform-feedback"}

* ![Slack](slack.svg){width=25}{type="joined"} Slack：公開チャンネル [#compose-web](https://slack-chats.kotlinlang.org/c/compose-web) でフィードバックをお寄せください。
* [GitHub で問題を報告する](https://github.com/JetBrains/compose-multiplatform/issues)。

## 詳細情報 {id="learn-more"}

* Kotlin/Wasm の詳細については、この [YouTube プレイリスト](https://kotl.in/wasm-pl) をご覧ください。
* GitHub リポジトリの [Kotlin/Wasm サンプル](https://github.com/Kotlin/kotlin-wasm-examples) をご覧ください。