[//]: # (title: Compose Multiplatform 1.9.3 の新機能)

この機能リリースの主なハイライトは以下のとおりです。

* [`@Preview` アノテーションのパラメータ](#parameters-for-the-preview-annotation)
* [カスタマイズ可能なシャドウ](#customizable-shadows)
* [新しいコンテキストメニュー API](#new-context-menu-api)
* [Material 3 Expressive テーマ](#material-3-expressive-theme)
* [iOS でのフレームレート設定](#frame-rate-configuration)
* [Compose Multiplatform for Web のベータ版](#compose-multiplatform-for-web-in-beta)
* [Web ターゲットでのアクセシビリティサポート](#accessibility-support)
* [Kotlin/JS で skiko.js が不要に](#skiko-js-is-no-longer-needed)
* [HTML コンテンツ埋め込み用の新しい API](#new-api-for-embedding-html-content)

このリリースの変更点の全リストについては、[GitHub](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.9.0) を参照してください。

## 依存関係 (Dependencies) {id="dependencies"}

* Gradle プラグイン `org.jetbrains.compose` バージョン 1.9.3。以下の Jetpack Compose ライブラリに基づいています。
   * [Runtime 1.9.4](https://developer.android.com/jetpack/androidx/releases/compose-runtime#1.9.4)
   * [UI 1.9.4](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.9.4)
   * [Foundation 1.9.4](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.9.4)
   * [Material 1.9.4](https://developer.android.com/jetpack/androidx/releases/compose-material#1.9.4)
   * [Material3 1.4.0](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.4.0)

* Compose Material3 ライブラリ `org.jetbrains.compose.material3:1.9.0`。[Jetpack Material3 1.4.0](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.4.0) に基づいています。
  Compose Multiplatform と Material3 の[バージョニングが分離](#decoupled-material3-versioning)されたため、プロジェクトでより新しいプレリリースバージョンを選択できるようになりました。
* Compose Material3 Adaptive ライブラリ `org.jetbrains.compose.material3.adaptive:adaptive*:1.2.0`。[Jetpack Material3 Adaptive 1.2.0](https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive#1.2.0) に基づいています。
* Lifecycle ライブラリ `org.jetbrains.androidx.lifecycle:lifecycle-*:2.9.6`。[Jetpack Lifecycle 2.9.4](https://developer.android.com/jetpack/androidx/releases/lifecycle#2.9.4) に基づいています。
* Navigation ライブラリ `org.jetbrains.androidx.navigation:navigation-*:2.9.1`。[Jetpack Navigation 2.9.4](https://developer.android.com/jetpack/androidx/releases/navigation#2.9.4) に基づいています。
* Savedstate ライブラリ `org.jetbrains.androidx.savedstate:savedstate:1.3.6`。[Jetpack Savedstate 1.3.3](https://developer.android.com/jetpack/androidx/releases/savedstate#1.3.3) に基づいています。
* WindowManager Core ライブラリ `org.jetbrains.androidx.window:window-core:1.4.0`。[Jetpack WindowManager 1.4.0](https://developer.android.com/jetpack/androidx/releases/window#1.4.0) に基づいています。

## プラットフォーム共通 (Across platforms) {id="across-platforms"}

### `@Preview` アノテーションのパラメータ {id="parameters-for-the-preview-annotation"}

Compose Multiplatform の `@Preview` アノテーションに、デザインタイムプレビューで `@Composable` 関数がどのようにレンダリングされるかを設定するための追加パラメータが含まれるようになりました。

* `name`: プレビューの表示名。
* `group`: プレビューのグループ名。関連するプレビューの論理的な整理と選択的表示を可能にします。
* `widthDp`: 最大幅（dp 単位）。
* `heightDp`: 最大高さ（dp 単位）。
* `locale`: アプリケーションの現在のロケール。
* `showBackground`: プレビューにデフォルトの背景色を適用するフラグ。
* `backgroundColor`: プレビューの背景色を定義する 32 ビット ARGB カラー整数。

これらの新しいプレビューパラメータは、IntelliJ IDEA と Android Studio の両方で認識され動作します。

### カスタマイズ可能なシャドウ {id="customizable-shadows"}

Compose Multiplatform 1.9.0 では、Jetpack Compose の新しいシャドウプリミティブと API を採用し、カスタマイズ可能なシャドウを導入しました。従来サポートされていた `shadow` 修飾子に加え、新しい API を使用してより高度で柔軟なシャドウエフェクトを作成できるようになりました。

さまざまなタイプのシャドウを作成するために、2 つの新しいプリミティブが利用可能です。
`DropShadowPainter()` と `InnerShadowPainter()` です。

これらの新しいシャドウを UI コンポーネントに適用するには、`dropShadow` または `innerShadow` 修飾子でシャドウエフェクトを設定します。

<list columns="2">
   <li><code-block lang="kotlin" code="        Box(&#10;            Modifier.size(120.dp)&#10;                .dropShadow(&#10;                    RectangleShape,&#10;                    DropShadow(12.dp)&#10;                )&#10;                .background(Color.White)&#10;        )&#10;        Box(&#10;            Modifier.size(120.dp)&#10;                .innerShadow(&#10;                    RectangleShape,&#10;                    InnerShadow(12.dp)&#10;                )&#10;        )"/></li>
   <li><img src="compose-advanced-shadows.png" type="inline" alt="Customizable shadows" width="200"/></li>
</list>

任意の形状や色のシャドウを描画したり、シャドウのジオメトリをマスクとして使用してグラデーションで塗りつぶされたインナーシャドウを作成したりすることもできます。

<img src="compose-expressive-shadows.png" alt="Expressive shadows" width="244"/>

詳細については、[シャドウ API リファレンス](https://developer.android.com/reference/kotlin/androidx/compose/ui/graphics/shadow/package-summary.html)を参照してください。

### 新しいコンテキストメニュー API {id="new-context-menu-api"}

`SelectionContainer` および `BasicTextField` でのカスタムコンテキストメニュー用に、Jetpack Compose の新しい API を採用しました。
iOS と Web 向けの完全な実装が完了しており、デスクトップにも初期サポートが提供されています。

<list columns="2">
   <li><img src="compose_basic_text_field.png" type="inline" alt="Context menu for BasicTextField" width="420"/></li>
   <li><img src="compose_selection_container.png" type="inline" alt="Context menu for SelectionContainer" width="440"/></li>
</list>

この新しい API を有効にするには、アプリケーションのエントリポイントで次の設定を行います。

```kotlin
ComposeFoundationFlags.isNewContextMenuEnabled = true
```

詳細については、[コンテキストメニュー API リファレンス](https://developer.android.com/reference/kotlin/androidx/compose/foundation/text/contextmenu/data/package-summary)を参照してください。

### Material 3 Expressive テーマ {id="material-3-expressive-theme"}
<primary-label ref="Experimental"/>

Compose Multiplatform で、Material 3 ライブラリの実験的な [`MaterialExpressiveTheme`](https://developer.android.com/reference/kotlin/androidx/compose/material3/package-summary?hl=en#MaterialExpressiveTheme(androidx.compose.material3.ColorScheme,androidx.compose.material3.MotionScheme,androidx.compose.material3.Shapes,androidx.compose.material3.Typography,kotlin.Function0)) がサポートされるようになりました。Expressive テーマを使用すると、Material Design アプリをカスタマイズして、よりパーソナライズされた体験を提供できます。

>Jetpack Material3 [1.4.0-beta01 リリース](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.4.0-beta01) に合わせ、`ExperimentalMaterial3ExpressiveApi` および `ExperimentalMaterial3ComponentOverrideApi` のタグが付けられたすべてのパブリック API は削除されました。
>
>これらの実験的機能を使用したい場合は、Alpha バージョンの Material3 を明示的にインクルードする必要があります。
{style="note"}

Expressive テーマを使用するには:

1. 実験的バージョンの Material 3 をインクルードします。

    ```kotlin
    implementation("org.jetbrains.compose.material3:material3:1.9.0-alpha04")
    ```

2. `MaterialExpressiveTheme()` 関数を使用して、UI 要素の全体的なテーマを設定します。
   この関数には `@OptIn(ExperimentalMaterial3ExpressiveApi::class)` のオプトインが必要で、`colorScheme`、`motionScheme`、`shapes`、`typography` を指定できます。

これにより、[`Button()`](https://kotlinlang.org/api/compose-multiplatform/material3/androidx.compose.material3/-button.html) や [`Checkbox()`](https://kotlinlang.org/api/compose-multiplatform/material3/androidx.compose.material3/-checkbox.html) などの Material コンポーネントが、指定した値を自動的に使用するようになります。

<img src="compose_expressive_theme.animated.gif" alt="Material 3 Expressive" width="250" preview-src="compose_expressive_theme.png"/>

### `androidx.compose.runtime:runtime` でのマルチプラットフォームターゲット {id="multiplatform-targets-in-androidx-compose-runtime-runtime"}

Compose Multiplatform と Jetpack Compose との整合性を向上させるため、すべてのターゲットのサポートを `androidx.compose.runtime:runtime` アーティファクトに直接追加しました。

`org.jetbrains.compose.runtime:runtime` アーティファクトは引き続き完全な互換性を維持し、現在はエイリアスとして機能します。

### `suspend` ラムダに対応した `runComposeUiTest()` {id="runcomposeuitest-with-suspend-lambda"}

`runComposeUiTest()` 関数が `suspend` ラムダを受け入れるようになり、`awaitIdle()` などのサスペンド関数を使用できるようになりました。

新しい API により、Web 環境での適切な非同期処理を含め、サポートされているすべてのプラットフォームで正しいテスト実行が保証されます。

* JVM および Native ターゲットの場合、`runComposeUiTest()` は `runBlocking()` と同様に機能しますが、遅延（delay）はスキップされます。
* Web ターゲット（Wasm および JS）の場合、`Promise` を返し、遅延をスキップしてテスト本文を実行します。

## iOS {id="ios"}

### フレームレートの設定 {id="frame-rate-configuration"}

Compose Multiplatform for iOS で、コンポーザブルをレンダリングする際の優先フレームレートを設定できるようになりました。
アニメーションがカクつく場合はフレームレートを上げることができ、逆にアニメーションが低速または静的な場合は、フレームレートを下げて消費電力を抑えることができます。

優先フレームレートのカテゴリは次のように設定できます。

```kotlin
Modifier.preferredFrameRate(FrameRateCategory.High)
```

あるいは、コンポーザブルに特定のフレームレートが必要な場合は、非負の数値を使用して frames per second（秒あたりのフレーム数）単位で優先フレームレートを定義できます。

```kotlin
Modifier.preferredFrameRate(30f)
```

同じ `@Composable` ツリー内で `preferredFrameRate` を複数回適用した場合、最も高い指定値が適用されます。
ただし、サポートされるフレームレートはデバイスのハードウェアによって制限される場合があり、通常は最大 120 Hz です。

### IME オプション {id="ime-options"}

Compose Multiplatform 1.9.0 では、テキスト入力コンポーネント向けの iOS 固有の IME カスタマイズのサポートが導入されました。
`PlatformImeOptions` を使用して、キーボードタイプ、自動修正、Return キーの動作などのネイティブ UIKit テキスト入力特性を、テキストフィールドコンポーネント内で直接設定できるようになりました。

```kotlin
BasicTextField(
    value = "",
    onValueChange = {},
    keyboardOptions = KeyboardOptions(
        platformImeOptions = PlatformImeOptions {
            keyboardType(UIKeyboardTypeEmailAddress)
        }
    )
)
```

## Web {id="web"}

### Compose Multiplatform for Web のベータ版 {id="compose-multiplatform-for-web-in-beta"}

Compose Multiplatform for Web がベータ版となり、お試しいただく絶好のタイミングとなりました。
このマイルストーンに到達するまでの進捗については、[ブログ記事](https://blog.jetbrains.com/kotlin/2025/09/compose-multiplatform-1-9-0-compose-for-web-beta/) をご覧ください。

安定版リリースに向けて、ロードマップには以下が含まれています。

* モバイルブラウザでのドラッグ＆ドロップ機能のサポート実装。
* アクセシビリティサポートの向上。
* `TextField` コンポーネントに関連する課題の対応。

### アクセシビリティのサポート {id="accessibility-support"}

Compose Multiplatform で、Web ターゲットに対する初期アクセシビリティサポートが提供されるようになりました。このバージョンにより、スクリーンリーダーが説明ラベルにアクセスできるようになり、ユーザーがアクセシブルナビゲーションモードでボタンの移動やクリックを行えるようになります。

このバージョンでは、以下の機能はまだサポートされていません。

* スクロールやスライダーを備えた相互運用（interop）ビューおよびコンテナビューのアクセシビリティ。
* トラバーサルインデックス（Traversal indexes）。

コンポーネントの[セマンティクスプロパティ](compose-accessibility.md#semantic-properties)を定義することで、コンポーネントのテキスト説明、機能タイプ、現在の状態、一意の識別子などのさまざまな詳細情報をアクセシビリティサービスに提供できます。

例えば、コンポーザブルに `Modifier.semantics { heading() }` を設定すると、ドキュメントの章や小節の見出しと同様に、その要素が見出しとして機能することをアクセシビリティサービスに通知できます。スクリーンリーダーはこの情報を使用してコンテンツのナビゲーションを行い、ユーザーが見出し間を直接ジャンプできるようにします。

```kotlin
Text(
    text = "This is heading", 
    modifier = Modifier.semantics { heading() }
)
```

アクセシビリティサポートはデフォルトで有効になっていますが、`isA11YEnabled` を調整することでいつでも無効にできます。

```kotlin
ComposeViewport(
    viewportContainer = document.body!!,
    configure = { isA11YEnabled = false }
) {
    Text("Hello, Compose Multiplatform for web")
}
```

### skiko.js が不要に {id="skiko-js-is-no-longer-needed"}

Compose Multiplatform 1.7.0 以降、Kotlin/Wasm アプリケーションでは `skiko.js` が不要になっていました。
本リリースからは Kotlin/JS でも同様になります。Skiko の Web ランタイムが ES モジュールとして提供され、アプリのコンパイル済み JavaScript に直接バンドルされるようになったため、どちらの Web ターゲットでも個別の `skiko.js` スクリプトは不要になりました。

`index.html` ファイルから `<script src="skiko.js">` タグを削除できます。

### HTML コンテンツ埋め込み用の新しい API {id="new-api-for-embedding-html-content"}

> Compose Multiplatform 1.11.0 では、`WebElementView()` は `HtmlElementView()` に名前が変更されました。
> 詳細については、[非推奨に関する通知](whats-new-compose-111.md#deprecations) を参照してください。
>
{style="note"}

新しい `WebElementView()` コンポーザブル関数を使用すると、HTML 要素を Web アプリケーションにシームレスに統合できます。

埋め込まれた HTML 要素は、Compose コードで定義されたサイズに基づいてキャンバス領域の上にオーバーレイされます。その領域内の入力イベントをインターセプトするため、それらのイベントが Compose Multiplatform に届くのを防ぎます。

以下は、Compose アプリケーション内でインタラクティブなマップビューを表示する HTML 要素を作成・埋め込むための `WebElementView()` の使用例です。

```kotlin
private val ttOSM =
    "https://www.openstreetmap.org/export/embed.html?bbox=4.890965223312379%2C52.33722052818563%2C4.893990755081177%2C52.33860862450587&amp;layer=mapnik"

@Composable
fun Map() {
    Box(
        modifier = Modifier.fillMaxWidth().fillMaxHeight()
    ) {
        WebElementView(
            factory = {
                (document.createElement("iframe")
                        as HTMLIFrameElement)
                    .apply { src = ttOSM }
            },
            modifier = Modifier.fillMaxSize(),
            update = { iframe -> iframe.src = iframe.src }
        )
    }
}
```

`CanvasBasedWindow` は非推奨となったため、この関数は `ComposeViewport` エントリポイントでのみ使用できることに注意してください。

### ナビゲーショングラフへのバインド用 API の簡素化 {id="simplified-api-for-binding-to-the-navigation-graph"}

Compose Multiplatform に、ブラウザのナビゲーション状態を `NavController` にバインドするための新しい API が導入されました。

```kotlin
suspend fun NavController.bindToBrowserNavigation()
```

この新しい関数により `window` API と直接やり取りする必要がなくなり、Kotlin/Wasm と Kotlin/JS の両方のソースセットが簡素化されます。

これまで使用されていた `Window.bindToNavigation()` 関数は非推奨となり、新しい `NavController.bindToBrowserNavigation()` 関数に置き換わりました。

変更前:

```kotlin
LaunchedEffect(Unit) {
    // window オブジェクトと直接やり取りする
    window.bindToNavigation(navController)
}
```

変更後:

```kotlin
LaunchedEffect(Unit) {
    // 暗黙的に window オブジェクトへアクセスする
    navController.bindToBrowserNavigation()
}
```

## デスクトップ (Desktop) {id="desktop"}

### 表示前のウィンドウ設定 {id="configuring-windows-before-display"}

Compose Multiplatform に、新しい `SwingFrame()` および `SwingDialog()` コンポーザブルが含まれるようになりました。
これらは既存の `Window()` および `DialogWindow()` 関数に似ていますが、`init` ブロックを含んでいます。

以前は、表示前に設定しなければならない特定のウィンドウプロパティを設定することができませんでした。
新しい `init` ブロックはウィンドウやダイアログが画面に表示される前に実行されるため、`java.awt.Window.setType` などのプロパティを設定したり、早い段階で準備しておく必要があるイベントリスナーを追加したりできます。

`init` ブロックは、ウィンドウまたはダイアログが表示された後に変更できないプロパティにのみ使用することをお勧めします。
それ以外のすべての設定については、コードの互換性を維持し将来のアップデートで正しく動作し続けるよう、引き続き `LaunchedEffect(window)` パターンを使用してください。

## Gradle プラグイン {id="gradle-plugin"}

### Material3 のバージョニングの分離 {id="decoupled-material3-versioning"}

Material3 ライブラリと Compose Multiplatform Gradle プラグインのバージョンおよび安定性レベルを一致させる必要がなくなりました。`compose.material3` DSL エイリアスは Jetpack Compose の安定版リリースの Material3 1.9.0 を参照しますが、プロジェクトに合わせてプレリリースバージョンを選択することもできます。

Expressive デザインをサポートする Material3 バージョンを使用したい場合は、`build.gradle.kts` の Material 3 依存関係を次のように置き換えます。

```kotlin
implementation("org.jetbrains.compose.material3:material3:1.9.0-alpha04")
```

### Web 配布物の統合 {id="unified-web-distribution"}

新しい `composeCompatibilityBrowserDistribution` Gradle タスクは、Kotlin/JS と Kotlin/Wasm の配布物を単一のパッケージに統合します。
これにより、ブラウザが最新の Wasm 機能をサポートしていない場合に、Wasm アプリケーションが JS ターゲットへとフォールバックできるようになります。

### AGP 9.0.0 のサポート {id="support-for-agp-9-0-0"}

Compose Multiplatform で、Android Gradle Plugin（AGP）のバージョン 9.0.0 がサポートされるようになりました。
新しい AGP バージョンとの互換性を確保するには、Compose Multiplatform 1.9.3 または 1.10.0 にアップグレードしてください。

長期的にアップデートプロセスをより円滑にするため、専用の Android アプリケーションモジュールを使用するようにプロジェクト構造を変更することをお勧めします。