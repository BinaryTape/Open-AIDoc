[//]: # (title: 概要)

<web-summary>Kotlin/Wasm がどのように Kotlin をブラウザや WASI ランタイムにもたらすかを学びます。Web UI フレームワーク、ブラウザ API、パフォーマンスベンチマークについて確認しましょう。</web-summary>

Kotlin は、Kotlin Multiplatform を通じて Web 開発向けに 2 つのアプローチを提供しています：

* [JavaScript ベース（Kotlin/JS コンパイラを使用）](#kotlin-js)
* [WebAssembly ベース（Kotlin/Wasm コンパイラを使用）](#kotlin-wasm)

どちらのアプローチでも Web アプリ内でコードを共有できますが、対応するユースケースが異なります。また、ターゲットブラウザのサポート状況など、技術的な側面でも違いがあります。

## Kotlin/JS {id="kotlin-js"}

[Kotlin/JS](js-overview.md) は、コード、標準ライブラリ、およびサポートされているすべての依存関係を JS にトランスパイルすることで、JavaScript (JS) 環境での Kotlin アプリの実行を可能にします。

Kotlin/JS で開発する場合、ブラウザまたは Node.js 環境のいずれかでアプリを実行できます。

> Kotlin/JS ターゲットの設定に関する詳細は、[Gradle プロジェクトの設定](gradle-configure-project.md#targeting-javascript)ガイドを参照してください。
>
{style="tip"}

### Kotlin/JS のユースケース {id="kotlin-js-use-cases"}

Kotlin/JS は、以下を目的とする場合に適しています：

* [JavaScript/TypeScript コードベースとビジネスロジックを共有する](#share-business-logic-with-a-javascript-typescript-codebase)。
* [コードを共有せずに Kotlin で Web アプリを構築する](#build-web-apps-with-kotlin-without-sharing-the-code)。

#### JavaScript/TypeScript コードベースとビジネスロジックを共有する {id="share-business-logic-with-a-javascript-typescript-codebase"}

ネイティブの JavaScript/TypeScript アプリと Kotlin コード（ドメインロジックやデータロジックなど）を共有する必要がある場合、Kotlin/JS ターゲットは以下を提供します：

* JavaScript/TypeScript との直接的な相互運用性。
* 相互運用性におけるオーバーヘッドの最小化（例えば、不要なデータコピーの回避など）。
  これにより、共有コードを JS ベースのワークフローにスムーズに統合できます。

#### コードを共有せずに Kotlin で Web アプリを構築する {id="build-web-apps-with-kotlin-without-sharing-the-code"}

他のプラットフォーム（iOS、Android、デスクトップ）と共有せず、Web アプリをすべて Kotlin で実装するプロジェクトの場合、HTML ベースのソリューションを使用すると、より柔軟な制御が可能になります。

HTML ベースのソリューションは、SEO やアクセシビリティを向上させます。
また、ページ内検索やページ翻訳などの機能を含め、ブラウザとの統合性も向上します。

HTML ベースのソリューションに対して、Kotlin/JS は複数のアプローチをサポートしています：

* [Kobweb](https://kobweb.varabyte.com/) や [Kilua](https://kilua.dev/) などの Compose HTML ベースのフレームワークを使用して、Compose スタイルのアーキテクチャで UI を構築する。
* Kotlin ラッパーを備えた React ベースのソリューションを使用して、[Kotlin で React コンポーネント](js-react.md)を実装する。

## Kotlin/Wasm {id="kotlin-wasm"}

[](wasm-overview.md) は、Kotlin コードを WebAssembly (Wasm) にコンパイルします。これを使用して、Web UI を構築したり、互換性のある Wasm ランタイムでブラウザ外のアプリケーションを実行したりできます。

Kotlin/Wasm は 2 つのターゲットをサポートしています：

* **`wasmJs`**: ブラウザまたは Node.js での実行用。
* **`wasmWasi`**: Wasmtime や WasmEdge など、[WebAssembly System Interface (WASI)](https://wasi.dev/) をサポートする Wasm 環境での実行用。WASI を使用して、ファイルや標準入出力などのシステムリソースにアクセスします。
  
  詳細は [](wasm-wasi.md) を参照してください。

`wasmJs` ターゲットは、`wasmWasi` よりも広範なテストおよびツールのサポートを備えています。詳細は [Kotlin/Wasm](wasm-overview.md) を参照してください。

> Kotlin/Wasm ターゲットの設定方法については、[Gradle プロジェクトの設定](gradle-configure-project.md#targeting-webassembly)ガイドを参照してください。
>
{style="tip"}

### Kotlin/Wasm のユースケース {id="kotlin-wasm-use-cases"}

Kotlin/Wasm は、Web UI の構築、プラットフォーム間での UI およびアプリケーションロジックの共有、またはブラウザ外での Kotlin コードの実行に役立ちます。以下のユースケースは、プロジェクトに適したアプローチを選択するのに役立ちます。

#### Compose Multiplatform でクロスプラットフォームアプリを構築する {id="build-cross-platform-apps-with-compose-multiplatform"}

Web を含む複数のプラットフォーム間でロジックと UI の両方を共有したい場合、Kotlin/Wasm と [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) を組み合わせることで共有 UI レイヤーが提供されます：

* すべてのプラットフォームで一貫した UI 実装を保証する。
* Wasm を使用してレンダリングを向上させ、レスポンシブなアニメーションなどのよりスムーズな UI 更新を実現する。
* 最新バージョンの [WebAssembly Garbage Collection (WasmGC)](https://developer.chrome.com/blog/wasmgc) プロポーザルをサポートし、これにより Kotlin/Wasm はすべての主要なモダンブラウザで実行可能。

#### Web UI を構築する {id="build-web-uis"}

Kotlin/Wasm で Web UI を構築する場合、いくつかの UI フレームワークから選択できます：

* [Doodle](https://nacular.github.io/doodle/) は、Web アプリケーションとデスクトップアプリケーション間で UI を共有できるようにします。ベクターベースのレンダリングにより、カスタムコンポーネント、シェイプ、ビジュアライゼーションを自由に制御できます。
* [Kilua](https://kilua.dev/) は、[Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) ランタイムを使用して、標準的な HTML 要素でリアクティブな Web UI を構築します。すぐに使えるコンポーネントとサーバーサイドレンダリングを提供します。
* [Summon](https://github.com/codeyousef/summon) は、Kotlin/Wasm、Kotlin/JS、JVM にわたって UI を構築するためのコンポーネントベースの API を提供します。HTML ストリーミングによるサーバーサイドレンダリングや、修飾子による CSS スタイリングをサポートしています。

## Web アプローチの選択 {id="choose-your-web-approach"}

以下の表は、ユースケースに基づいた推奨ターゲットをまとめたものです：

| ユースケース | 推奨ターゲット | 説明 |
|-------------------------------------------------|--------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| ビジネスロジックを共有するが、Web ネイティブの UI を使用する | Kotlin/JS | JS との直接的な相互運用性と最小限のオーバーヘッドを提供します。 |
| UI とビジネスロジックの両方を共有する | Kotlin/Wasm | [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) によるレンダリングで優れたパフォーマンスを提供します。 |
| 共有しない UI | Kotlin/JS | 既存の JS エコシステムやツールを活用しながら、[Kobweb](https://kobweb.varabyte.com/)、[Kilua](https://kilua.dev/)、[React](js-react.md) などの HTML ベースのフレームワークで UI を構築できます。 |

> 適切なターゲットの選択に関するガイダンスが必要な場合は、[Slack コミュニティ](https://slack-chats.kotlinlang.org/c/multiplatform)に参加してください。
> プラットフォームの違い、パフォーマンスに関する考慮事項、特定のユースケースにおける推奨プラクティスについて質問できます。
>
{style="note"}

## Web ターゲットの互換性モード {id="compatibility-mode-for-web-targets"}

Web アプリで互換性モード（Compatibility mode）を有効にすると、すべてのブラウザで設定不要ですぐに動作させることができます。
このモードでは、モダンブラウザ向けには Wasm で UI をビルドし、古いブラウザ向けには JS にフォールバックします。

互換性モードは、`js` と `wasmJs` の両方のターゲットに対するクロスコンパイルによって実現されます。
[Web 向け互換性モードの詳細および有効化の方法については、こちらを参照してください](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html#compatibility-mode-for-web-targets)。