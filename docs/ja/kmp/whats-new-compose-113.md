[//]: # (title: Compose Multiplatform 1.13.0 の新機能)

本リリースの主なハイライトは以下のとおりです。

* [SwiftUI および UIKit における Compose Multiplatform ビューのコンテンツベースのサイジング](#content-based-sizing-for-compose-multiplatform-views-in-swiftui-and-uikit)
* [iOS でのパスワードの保存と自動入力](#saving-and-autofilling-passwords)
* [WebGL 相互運用（WebGL interop）](#webgl-interop)
* [AppCDS と AOT によるデスクトップ起動の高速化](#faster-desktop-startup-with-appcds-or-aot)

本リリースの変更点の全リストは [GitHub](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.13.0) でご確認いただけます。

特定のコンポーネントバージョンに関する詳細については、[依存関係](#dependencies) セクションを参照してください。
本リリースに含まれる AndroidX Compose ランタイムバージョンの変更点については、[`androidx.compose.runtime` リリースノート](https://developer.android.com/jetpack/androidx/releases/compose-runtime#version_113_2) をご覧ください。

## 破壊的変更と移行に関する注意点 {id="breaking-changes-and-migration-notes"}

### `compose.web.targets(...)` の削除 {id="removed-compose-web-targets"}

非推奨となっていた `compose.web.targets(...)` API が Compose Multiplatform Gradle プラグインから削除されました。

### `compose.desktop.currentOs` の非推奨化 {id="deprecated-compose-desktop-currentos"}

依存関係エイリアス `compose.desktop.currentOs` が非推奨になりました。
コードで使用する各 Compose モジュールを直接宣言してください。たとえば、Compose UI を使用するには、次の依存関係を追加します。

```kotlin
implementation("org.jetbrains.compose.ui:ui:1.13.0")
```

コードで Foundation や Material も直接使用している場合は、それぞれ `org.jetbrains.compose.foundation:foundation:1.13.0` または `org.jetbrains.compose.material:material:1.13.0` を追加してください。

Compose アーティファクトにはサポートされているすべてのデスクトップ OS 向けのバイナリが含まれており、パッケージング時にターゲット以外の OS 向けバイナリが削除されます。

### その他の移行に関する変更 {id="other-migration-changes"}

* Skottie は Compose Multiplatform にバンドルされなくなりました。使用するには、`commonMain` に `org.jetbrains.skiko:skiko-skottie` を追加し、デスクトップターゲット向けには `desktopMain` に `org.jetbrains.skiko:skiko-skottie-awt-runtime-all` を追加してください。
* `AlignedToScreen` は `AlignedToScreenAvailableBounds` に、`CenteredOnScreen` は `CenteredInScreenBounds` に名前が変更されました。新しいセンタリング動作では、システムインセットが無視されます。以前の配置を維持するには、`WindowPositionProvider.AlignedToScreenAvailableBounds(Alignment.Center)` を使用してください。
* ライブラリで実験的な `DragAndDropTransferAction` API を使用している場合は、バイナリ互換性のない変更が含まれているため、Compose Multiplatform 1.13.0 に対して再コンパイルしてください。
* 最小 Android SDK バージョンが 24 になり、Android プロジェクトには `compileSdk` 37.1 が必要になりました。
* デスクトップ向けの配布パッケージから JRE フォントがデフォルトで除外されるようになりました。フォントを維持するには、`stripJreFonts = false` を設定してください。
* Kotlin の互換性要件が変更されました。Kotlin/Native には Kotlin 2.4.0 以降、Kotlin/JS および Kotlin/Wasm には Kotlin 2.4.20 以降を使用してください。

## プラットフォーム共通 {id="across-platforms"}

### 安定版（Stable）へ昇格した API {id="apis-promoted-to-stable"}

以前の Compose Multiplatform リリースで[実験的（Experimental）](supported-platforms.md#general-kotlin-stability-levels)だったいくつかの機能が[安定版（Stable）](supported-platforms.md#general-kotlin-stability-levels)になりました。これらを使用するためのオプトインは不要になりました。

* iOS 上での `ComposeUIView()` の作成および `ComposeUIViewConfiguration` による設定。
* [`ComposeViewportConfiguration` による Web 向け `ComposeViewport()` の設定](compose-css-styles.md)。
* [`preload` API による Web 向けリソースの事前ロード](compose-web-resources.md#preload-resources-using-the-compose-multiplatform-preload-api)。

### Web およびデスクトップ向けの配布サイズの縮小 {id="smaller-distribution-sizes-for-web-and-desktop"}

バージョン 1.13.0 では、Compose Multiplatform の配布サイズがさらに最適化されました。
* Web では、ビルド時に、よりサイズの小さい `skiko.wasm` ランタイムが使用されるようになり、各コピーが 8.6 MB から 7.4 MB に縮小されました。
* デスクトップでは：
  * パッケージング時にターゲット以外のデスクトップバイナリが削除されます。たとえば、macOS arm64 アーティファクトには x86_64 バリアントがバンドルされなくなりました。
  * パッケージング用にフォントがバンドルされた JRE を使用する場合、それらのフォントが除外されます。Gradle 設定の `compose.desktop.application.nativeDistributions {}` ブロックで `stripJreFonts` を `false` に設定することで、この動作をオプトアウトできます。

## iOS {id="ios"}

### SwiftUI および UIKit における Compose Multiplatform ビューのコンテンツベースのサイジング {id="content-based-sizing-for-compose-multiplatform-views-in-swiftui-and-uikit"}

SwiftUI または UIKit のレイアウトに埋め込まれた Compose Multiplatform ビューが、利用可能なスペースに基づいて優先サイズ（preferred size）をレポートできるようになりました。
ネイティブコンテナはこのサイズを使用して Compose コンテンツを適切に収めることができます（例: 幅を固定したままビューの高さを調整する、またはその逆など）。

Compose Multiplatform ビューはデフォルトで `PreferredSizeReportingStrategy.SizeThatFits` を使用します。
UIKit では、追加のサイジング設定は不要です。

SwiftUI では、iOS 16 以降を実行しているデバイスではこのデフォルトのままにしてください。
以前の iOS バージョンの SwiftUI では、`PreferredSizeReportingStrategy.IntrinsicContentSize` を使用し、サイジング提案を手動で提供してください。

設定手順と例については、以下を参照してください。

* [SwiftUI でのコンテンツベースのサイジング](compose-swiftui-integration.md#size-compose-views-to-fit-their-content)
* [UIKit でのコンテンツベースのサイジング](compose-uikit-integration.md#size-compose-views-to-fit-their-content)

### パスワードの保存と自動入力 {id="saving-and-autofilling-passwords"}
<primary-label ref="Experimental"/>

> 既知の問題により、この機能は Compose Multiplatform 1.13.0 では一部のみ利用可能です。
> 完全なサポートは Compose Multiplatform 1.13.1 で提供される予定です。
>
{style="note"}

iOS 上で、ログイン資格情報を保存するためのネイティブプロンプトを表示し、Compose のテキストフィールドに自動入力できるようになりました。
iOS がフォームをログインフォームとして認識できるように、ユーザー名フィールドとパスワードフィールドの両方を画面上に配置してください。

たとえば、以下のコードは iOS のパスワード保存と自動入力を有効にするシンプルなログインフォームを作成します。

```kotlin
val email = rememberTextFieldState()
val password = rememberTextFieldState()

Column {
    TextField(state = email)
    SecureTextField(state = password)
}
```

詳細については、[iOS 固有のテキスト入力オプション](compose-ios-text-input.md#save-and-autofill-login-credentials) を参照してください。

## Web {id="web"}

### WebGL 相互運用 {id="webgl-interop"}
<primary-label ref="Experimental"/>

Compose Multiplatform に、Web アプリの Compose UI に [WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API) グラフィックスを統合するための実験的 API が追加されました。
これを使用してカスタムシェーダー効果やアニメーションを描画したり、three.js などの既存の JavaScript レンダラーを統合して 3D シーンを表示したりできます。

この API では、Compose が表示可能なテクスチャに WebGL グラフィックスを描画するためのターゲットである `WebGLRenderTarget` が導入されています。
Compose と共有される WebGL コンテキストを使用してこのテクスチャに描画します。
レンダリングされたグラフィックスは Compose コントロールやオーバーレイと並んで表示され、アニメーションフレームごとに更新できます。
Compose 修飾子（modifiers）を使用すると、UI の一部としてコンテンツがどのように表示されるかを管理およびカスタマイズできます。

詳細については、[WebGL の相互運用性](compose-webgl-interop.md) を参照してください。

### Web でのシステムウィンドウインセット {id="system-window-insets-on-web"}
<primary-label ref="Experimental"/>

Compose Multiplatform for Web が標準の `WindowInsets` API を介したシステムウィンドウインセットをサポートするようになりました。
ディスプレイの切り欠き（カットアウト）やオンスクリーンキーボードなどのセーフエリアを尊重しながら、UI をエッジトゥエッジで描画できます。

この機能を有効にするには、`ComposeViewport` の設定で `enableBrowserWindowInsets` を `true` に設定します。
標準のインセット修飾子を使用してレイアウトを調整してください。

```kotlin
ComposeViewport(configure = { enableBrowserWindowInsets = true }) {
    Box(Modifier.fillMaxSize().safeDrawingPadding()) {
        Text("Content within the safe drawing area")
    }
}
```

また、`WindowInsets.safeDrawing` や `WindowInsets.ime` などの API を介してインセットに直接アクセスすることもできます。

エッジトゥエッジでレンダリングするには、ページのビューポート `meta` タグに `viewport-fit=cover` を追加してください。

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

> `viewport-fit=cover` を設定しない場合、ブラウザはセーフエリアのパディングを適用し、セーフエリアのインセットとしてゼロを報告します。
> この設定を行わずにブラウザウィンドウのインセットを有効にすると、Compose Multiplatform は警告ログを出力します。

### Web でのフォールバックフォントの設定機能 {id="configurable-font-fallback-on-web"}

前回のリリースでは、アプリケーションのフォントでカバーされていない文字に対する[自動フォントフォールバック](compose-web-resources.md#automatic-font-fallback)が導入されました。
本リリースでは、フォールバックフォントの取得元を選択したり、自動ダウンロードを無効にしたりできるようになりました。

デフォルトでは、Compose Multiplatform は [Google Fonts](https://fonts.gstatic.com/s/) からフォールバックフォントをダウンロードします。
別の取得元を使用するには、ウィンドウ設定で `fontFallbackUrl` を設定します。

```kotlin
createComposeWindow(
    configure = { fontFallbackUrl = "https://custom.fonts.com" }
) {
    BasicText("გამარჯობა")
}
```

自動フォントフォールバックを無効にするには、`fontFallbackUrl` を `null` に設定します。

```kotlin
createComposeWindow(
    configure = { fontFallbackUrl = null }
) {
    BasicText("გამარჯობა")
}
```

## デスクトップ {id="desktop"}

### AppCDS または AOT によるデスクトップ起動の高速化 {id="faster-desktop-startup-with-appcds-or-aot"}

Compose Multiplatform がデスクトップアプリケーション向けに [Application Class-Data Sharing (AppCDS)](https://openjdk.org/jeps/310) および [Ahead-of-Time (AOT) キャッシュ](https://openjdk.org/jeps/514) をサポートするようになりました。どちらのオプションもアーカイブを使用して起動時間を短縮します。

小規模なデモアプリケーションでのベンチマークにおいて、`AotPrebuild` モードは AOT を使用しない場合と比較して起動時間を短縮しました。

| プラットフォーム | コールドスタート | ウォームスタート（2回目の実行） |
|-------------------------------|--------------------------------|--------------------------------|
| macOS (M1 Ultra) | 2017 ms → 424 ms (4.8倍高速) | 936 ms → 437 ms (2.1倍高速) |
| Windows (Dell Precision 5690) | 1356 ms → 650 ms (2.1倍高速) | 1330 ms → 656 ms (2.0倍高速) |

これらの測定値は、プロセスの起動からウィンドウが表示されるまでの時間を対象としています。
結果はアプリケーションや環境によって異なります。
AOT による起動の最適化には、最新の [JetBrains Runtime (JBR) 25](https://github.com/JetBrains/JetBrainsRuntime) リリースを推奨します。

起動オプションを有効にするには、`build.gradle.kts` ファイルで `aot {}` ブロックを設定します。

```kotlin
import org.jetbrains.compose.desktop.application.dsl.AotMode

compose.desktop {
    application {
        buildTypes.release.aot {
            mode = AotMode.AotPrebuild
        }
    }
}
```

利用可能なモード、JDK の要件、およびトレーニング実行については、[AppCDS と AOT による起動時間の改善](compose-native-distribution.md#improving-startup-time-with-appcds-and-aot) を参照してください。

### macOS および Windows でのよりスムーズなウィンドウリサイズ {id="smoother-window-resizing-on-macos-and-windows"}

macOS で Metal を使用している場合、または Windows で DirectX を使用している場合に、インタラクティブなウィンドウリサイズがよりスムーズに行えるようになりました。
レンダリングがウィンドウのリサイズと同期した状態を維持し、カクつき（スタッター）を軽減し、ウィンドウの端に白いバーが表示されるのを防ぎます。

この動作を有効にするには、ウィンドウを表示する前に、使用しているレンダラーのシステムプロパティを `true` に設定してください。
`System.setProperty()` または JVM の `-D` フラグで設定します。

* Metal を使用する macOS: `skiko.rendering.macos.metalSynchronousLiveResize`
* DirectX を使用する Windows: `skiko.rendering.windows.direct3DSynchronousLiveResize`

この機能を使用するには、Compose コンテンツがウィンドウ全体を満たしている必要があります。

## 依存関係 {id="dependencies"}

| ライブラリ | Maven 座標 | ベースとなる Jetpack バージョン |
|--------------------|------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| Runtime | `org.jetbrains.compose.runtime:runtime*:1.13.0` | [Runtime 1.13.0](https://developer.android.com/jetpack/androidx/releases/compose-runtime#1.13.0) |
| UI | `org.jetbrains.compose.ui:ui*:1.13.0` | [UI 1.13.0](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.13.0) |
| Foundation | `org.jetbrains.compose.foundation:foundation*:1.13.0` | [Foundation 1.13.0](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.13.0) |
| Material | `org.jetbrains.compose.material:material*:1.13.0` | [Material 1.13.0](https://developer.android.com/jetpack/androidx/releases/compose-material#1.13.0) |
| Material3 | `org.jetbrains.compose.material3:material3*:1.13.0` | [Material3 1.5.0](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.5.0) |
| Material3 Adaptive | `org.jetbrains.compose.material3.adaptive:adaptive*:1.4.0-alpha01` | [Material3 Adaptive 1.4.0-alpha03](https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive#1.4.0-alpha03) |
| Lifecycle | `org.jetbrains.androidx.lifecycle:lifecycle-*:2.11.0` | [Lifecycle 2.11.0](https://developer.android.com/jetpack/androidx/releases/lifecycle#2.11.0) |
| Navigation | `org.jetbrains.androidx.navigation:navigation-*:2.10.0` | [Navigation 2.10.0](https://developer.android.com/jetpack/androidx/releases/navigation#2.10.0) |
| Navigation3 | `org.jetbrains.androidx.navigation3:navigation3-*:1.2.0` | [Navigation3 1.2.0](https://developer.android.com/jetpack/androidx/releases/navigation3#1.2.0) |
| Navigation Event | `org.jetbrains.androidx.navigationevent:navigationevent-compose:1.1.0` | [Navigation Event 1.1.1](https://developer.android.com/jetpack/androidx/releases/navigationevent#1.1.1) |
| Savedstate | `org.jetbrains.androidx.savedstate:savedstate*:1.4.0` | [Savedstate 1.4.0](https://developer.android.com/jetpack/androidx/releases/savedstate#1.4.0) |
| WindowManager Core | `org.jetbrains.androidx.window:window-core:1.5.1` | [WindowManager 1.5.1](https://developer.android.com/jetpack/androidx/releases/window#1.5.1) |