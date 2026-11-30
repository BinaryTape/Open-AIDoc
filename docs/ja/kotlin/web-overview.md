[//]: # (title: 概要)

Kotlin は、Kotlin Multiplatform を通じて、Web 開発に 2 つのアプローチを提供しています:

* [JavaScript ベース（Kotlin/JS コンパイラーを使用）](#kotlin-js)
* [WebAssembly ベース（Kotlin/Wasm コンパイラーを使用）](#kotlin-wasm)

どちらのアプローチでも Web アプリでコードを共有できますが、サポートするユースケースが異なります。
また、対象ブラウザーのサポートなど、技術的な側面でも違いがあります。

## Kotlin/JS {id="kotlin-js"}

[Kotlin/JS](js-overview.md) は、コード、標準ライブラリ、およびサポートされているすべての依存関係を JS にトランスパイルすることで、JavaScript (JS) 環境で Kotlin アプリを実行できるようにします。

Kotlin/JS で開発する場合、アプリをブラウザーまたは Node.js 環境のいずれかで実行できます。

> Kotlin/JS ターゲットの設定の詳細については、[Gradle プロジェクトの設定](gradle-configure-project.md#targeting-javascript) ガイドを参照してください。
>
{style="tip"}

### Kotlin/JS のユースケース {id="kotlin-js-use-cases"}

Kotlin/JS は、次のような目的がある場合に適しています:

* [JavaScript/TypeScript コードベースとビジネスロジックを共有する](#share-business-logic-with-a-javascript-typescript-codebase)。
* [コードを共有せずに Kotlin で Web アプリを構築する](#build-web-apps-with-kotlin-without-sharing-the-code)。

#### JavaScript/TypeScript コードベースとのビジネスロジックの共有 {id="share-business-logic-with-a-javascript-typescript-codebase"}

Kotlin コード（ドメインロジックやデータロジックなど）をネイティブの JavaScript/TypeScript アプリと共有する必要がある場合、Kotlin/JS ターゲットは以下を提供します:

* JavaScript/TypeScript との直接の相互運用性。
* 相互運用における最小限のオーバーヘッド（例: 不要なデータコピーの回避）。これにより、共有コードを JS ベースのワークフローにスムーズに統合できます。

#### コードを共有せずに Kotlin で Web アプリを構築する {id="build-web-apps-with-kotlin-without-sharing-the-code"}

他のプラットフォーム（iOS、Android、またはデスクトップ）と共有せずに、Web アプリ全体を Kotlin で実装するプロジェクトでは、HTML ベースのソリューションによって、より高度な制御が可能になります。

HTML ベースのソリューションは、SEO やアクセシビリティを向上させます。
また、ページ内検索やページ翻訳などの機能を含め、ブラウザーとのより優れた統合も提供します。

HTML ベースのソリューションにおいて、Kotlin/JS は複数のアプローチをサポートしています:

* [Kobweb](https://kobweb.varabyte.com/) や [Kilua](https://kilua.dev/) などの Compose HTML ベースのフレームワークを使用して、Compose スタイルのアーキテクチャで UI を構築する。
* Kotlin ラッパーを備えた React ベースのソリューションを使用して、[React コンポーネントを Kotlin で実装する](js-react.md)。

## Kotlin/Wasm {id="kotlin-wasm"}
<primary-label ref="beta"/> 

[](wasm-overview.md) は Kotlin コードを WebAssembly (Wasm) にコンパイルし、Kotlin の要件を満たしながら、Wasm をサポートする環境やデバイスでアプリを実行できるようにします。

ブラウザーでは、Kotlin/Wasm を使用して [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) で Web アプリを構築できます。
ブラウザーの外部では、スタンドアロンの Wasm 仮想マシンで実行され、[WebAssembly System Interface (WASI)](https://wasi.dev/) を使用してプラットフォーム API にアクセスします。

Kotlin/Wasm で開発する場合、以下のターゲットを指定できます:

* **`wasmJs`**: ブラウザーまたは Node.js での実行用。
* **`wasmWasi`**: Wasmtime や WasmEdge など、WASI をサポートする Wasm 環境での実行用。

> Kotlin/Wasm ターゲットの設定の詳細については、[Gradle プロジェクトの設定](gradle-configure-project.md#targeting-webassembly) ガイドを参照してください。
>
{style="tip"}

### Kotlin/Wasm のユースケース {id="kotlin-wasm-use-cases"}

ロジックと UI の両方を複数のプラットフォーム間で共有したい場合は、Kotlin/Wasm を使用します。

#### Compose Multiplatform でクロスプラットフォームアプリを構築する {id="build-cross-platform-apps-with-compose-multiplatform"}

Web を含む複数のプラットフォーム間でロジックと UI の両方を共有したい場合、[Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) を組み合わせた Kotlin/Wasm は共有 UI レイヤーを提供します:

* すべてのプラットフォームで一貫した UI 実装を確保。
* Wasm を活用してレンダリングを向上させ、レスポンシブなアニメーションなどのよりスムーズな UI 更新を実現。
* [WebAssembly ガベージコレクション (WasmGC)](https://developer.chrome.com/blog/wasmgc) プロポーザルの最新バージョンをサポートし、これにより Kotlin/Wasm がすべての主要なモダンブラウザーで実行可能。

## Web アプローチの選択 {id="choose-your-web-approach"}

以下の表は、ユースケースに基づいた推奨ターゲットをまとめたものです:

| ユースケース | 推奨ターゲット | 説明 |
|---|---|---|
| ビジネスロジックを共有し、Web ネイティブ UI を使用する | Kotlin/JS | JS との直接的な相互運用性と最小限のオーバーヘッドを提供。 |
| UI とビジネスロジックの両方を共有する | Kotlin/Wasm | [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) によるレンダリングで優れたパフォーマンスを提供。 |
| 共有しない UI | Kotlin/JS | 既存の JS エコシステムやツールを活用し、[Kobweb](https://kobweb.varabyte.com/)、[Kilua](https://kilua.dev/)、[React](js-react.md) などの HTML ベースのフレームワークで UI を構築可能。 |

> 適切なターゲットの選択に関するガイダンスが必要な場合は、
> [Slack コミュニティ](https://slack-chats.kotlinlang.org/c/multiplatform) にご参加ください。
> プラットフォームの違い、パフォーマンスに関する考慮事項、特定のユースケースに対する推奨プラクティスについて質問できます。
>
{style="note"}

## Web ターゲットの互換モード {id="compatibility-mode-for-web-targets"}

Web アプリの互換モードを有効にすることで、設定不要ですべてのブラウザーで動作するようにできます。
このモードでは、モダンブラウザー向けには Wasm で UI を構築し、古いブラウザー向けには JS にフォールバックします。

互換モードは、`js` と `wasmJs` の両方のターゲットに対するクロスコンパイルによって実現されます。
[Web 向けの互換モードの詳細と有効化の方法を参照してください](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html#compatibility-mode-for-web-targets)。