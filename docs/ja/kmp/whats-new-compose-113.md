[//]: # (title: Compose Multiplatform %org.jetbrains.compose-eap% の新機能)

本 EAP リリースのハイライトは以下のとおりです。

* [SwiftUI および UIKit における Compose Multiplatform ビューのコンテンツに基づくサイズ決定](#content-based-sizing-for-compose-multiplatform-views-in-swiftui-and-uikit)
* [iOS でのパスワードの保存と自動入力](#saving-and-autofilling-passwords)
* [WebGL との相互運用](#webgl-interop)
* [AppCDS および AOT オプションによるデスクトップ起動の高速化](#faster-desktop-startup-with-appcds-or-aot)

このリリースの変更点の完全なリストは [GitHub](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.13.0-beta01) で確認できます。

特定のコンポーネントバージョンに関する詳細については、[依存関係](#dependencies)セクションを参照してください。
本リリースに含まれる AndroidX Compose ランタイムバージョンの変更点については、[`androidx.compose.runtime` リリースノート](https://developer.android.com/jetpack/androidx/releases/compose-runtime#version_113_2)を参照してください。

## プラットフォーム共通 {id="across-platforms"}

以前の Compose Multiplatform リリースで [Experimental](supported-platforms.md#general-kotlin-stability-levels)（実験的）だったいくつかの機能が [Stable](supported-platforms.md#general-kotlin-stability-levels)（安定版）になりました。
これらを使用するためのオプトインは不要になりました。

* iOS での `ComposeUIView()` の作成と `ComposeUIViewportConfiguration` による設定。
* [`ComposeViewportConfiguration` による Web 向け `ComposeViewport()` の設定](compose-css-styles.md)。
* [`preload` API による Web 向けリソースの事前読み込み](compose-web-resources.md#preload-resources-using-the-compose-multiplatform-preload-api)。

## iOS {id="ios"}

### SwiftUI および UIKit における Compose Multiplatform ビューのコンテンツに基づくサイズ決定 {id="content-based-sizing-for-compose-multiplatform-views-in-swiftui-and-uikit"}

SwiftUI または UIKit のレイアウトに埋め込まれた Compose Multiplatform ビューが、利用可能なスペースに基づいて推奨サイズ（preferred size）をレポートできるようになりました。
ネイティブコンテナはこのサイズを使用して Compose コンテンツにフィットさせることができます。例えば、幅を固定したままビューの高さを調整したり、その逆を行ったりすることが可能です。

Compose Multiplatform ビューはデフォルトで `PreferredSizeReportingStrategy.SizeThatFits` を使用します。
UIKit では、追加のサイジング設定は不要です。

SwiftUI では、iOS 16 以降を実行しているデバイスではこのデフォルトのまま使用してください。
それより前の iOS バージョンの SwiftUI では、`PreferredSizeReportingStrategy.IntrinsicContentSize` を使用し、サイジングプロポーザルを手動で指定してください。

設定手順と例については、以下を参照してください。

* [SwiftUI でのコンテンツに基づくサイズ決定](compose-swiftui-integration.md#size-compose-views-to-fit-their-content)
* [UIKit でのコンテンツに基づくサイズ決定](compose-uikit-integration.md#size-compose-views-to-fit-their-content)

### パスワードの保存と自動入力 {id="saving-and-autofilling-passwords"}
<primary-label ref="Experimental"/>

> 既知の問題により、この機能は Compose Multiplatform 1.13.0 では一部のみ利用可能です。
> 完全なサポートは Compose Multiplatform 1.13.1 で提供される予定です。
>
{style="note"}

iOS では、Compose Multiplatform がログイン認証情報を保存するためのネイティブプロンプトを表示し、Compose のテキストフィールドを自動入力できるようになりました。
iOS がフォームをログインフォームとして認識できるように、ユーザー名フィールドとパスワードフィールドの両方を画面上に表示させておいてください。

例えば、次のコードは iOS のパスワード保存と自動入力を有効にするシンプルなログインフォームを作成します。

```kotlin
val email = rememberTextFieldState()
val password = rememberTextFieldState()

Column {
    TextField(state = email)
    SecureTextField(state = password)
}
```

詳細については、[iOS 固有のテキスト入力オプション](compose-ios-text-input.md#save-and-autofill-login-credentials)を参照してください。

## Web {id="web"}

### WebGL との相互運用 {id="webgl-interop"}
<primary-label ref="Experimental"/>

Compose Multiplatform で、Web アプリの Compose UI に [WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API) グラフィックスを統合するための実験的 API が提供されるようになりました。
これを使用して、カスタムシェーダー効果やアニメーションを描画したり、three.js などの既存の JavaScript レンダラーを統合して 3D シーンを表示したりできます。

この API では、Compose が表示できるテクスチャに WebGL グラフィックスをレンダリングするためのターゲットである `WebGLRenderTarget` が導入されています。
Compose と共有される WebGL コンテキストを使用して、このテクスチャに描画します。
レンダリングされたグラフィックスは Compose のコントロールやオーバーレイと並んで表示され、各アニメーションフレームごとに更新できます。
Compose の修飾子（Modifier）を使用すると、コンテンツが UI の一部としてどのように表示されるかを管理およびカスタマイズできます。

詳細については、[WebGL との相互運用性](compose-webgl-interop.md)を参照してください。

### Web でのシステムウィンドウインセット {id="system-window-insets-on-web"}
<primary-label ref="Experimental"/>

Web 向け Compose Multiplatform で、標準の `WindowInsets` API を介したシステムウィンドウインセットがサポートされるようになりました。
ディスプレイカットアウトやオンスクリーンキーボードなどのセーフエリアを考慮しながら、UI をエッジトゥエッジ（画面全体）で描画できます。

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

エッジトゥエッジレンダリングを行うには、ページのビューポート `meta` タグに `viewport-fit=cover` を追加します。

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

> `viewport-fit=cover` がない場合、ブラウザはセーフエリアのパディングを適用し、セーフエリアインセットとしてゼロをレポートします。
> この設定を行わずにブラウザウィンドウインセットが有効になっている場合、Compose Multiplatform は警告をログに出力します。

### Web での設定可能なフォントフォールバック {id="configurable-font-fallback-on-web"}

前回のリリースでは、アプリケーションのフォントに含まれていない文字に対する[自動フォントフォールバック](compose-web-resources.md#automatic-font-fallback)を導入しました。
本リリースでは、フォールバックフォントのソースを選択したり、自動ダウンロードを無効化したりできるようになりました。

デフォルトでは、Compose Multiplatform はフォールバックフォントを [Google Fonts](https://fonts.gstatic.com/s/) からダウンロードします。
別のソースを使用するには、ウィンドウ設定で `fontFallbackUrl` を設定します。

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

Compose Multiplatform は、デスクトップアプリケーション向けに [Application Class-Data Sharing (AppCDS)](https://openjdk.org/jeps/310) および [Ahead-of-Time (AOT) キャッシング](https://openjdk.org/jeps/514)をサポートするようになりました。どちらのオプションもアーカイブを使用して起動時間を短縮します。

小規模なデモアプリケーションでのベンチマークでは、`AotPrebuild` モードによって AOT なしの場合と比較して起動時間が短縮されました。

| プラットフォーム | コールドスタート | ウォームスタート（2回目の実行） |
|-------------------------------|--------------------------------|--------------------------------|
| macOS (M1 Ultra)              | 2017 ms → 424 ms（4.8倍高速）  | 936 ms → 437 ms（2.1倍高速）   |
| Windows (Dell Precision 5690) | 1356 ms → 650 ms（2.1倍高速）  | 1330 ms → 656 ms（2.0倍高速）  |

これらの測定値は、プロセスの起動からウィンドウが表示されるまでの時間を対象としています。
結果はアプリケーションや環境によって異なります。
AOT による起動の最適化には、最新の [JetBrains Runtime (JBR) 25](https://github.com/JetBrains/JetBrainsRuntime) リリースをお勧めします。

これらの起動オプションを有効にするには、`build.gradle.kts` ファイル内の `aot {}` ブロックを設定します。

```kotlin
compose.desktop {
    application {
        aot {
            mode = AotMode.AotPrebuild
        }
    }
}
```

利用可能なモード、JDK の要件、およびトレーニング実行については、[AppCDS および AOT による起動時間の改善](compose-native-distribution.md#improving-startup-time-with-appcds-and-aot)を参照してください。

### macOS および Windows でのよりスムーズなウィンドウリサイズ {id="smoother-window-resizing-on-macos-and-windows"}

Compose Multiplatform は、macOS で Metal を使用する場合、または Windows で DirectX を使用する場合に、よりスムーズなインタラクティブなウィンドウリサイズをサポートするようになりました。
レンダリングがウィンドウのリサイズと同期を維持するため、カクつき（スタッター）が軽減され、ウィンドウの端に白い帯が表示されるのを防ぎます。

この動作を有効にするには、ウィンドウを表示する前にレンダラー用のシステムプロパティを `true` に設定します。
`System.setProperty()` または JVM の `-D` フラグで設定してください。

* Metal を使用する macOS: `skiko.rendering.macos.metalSynchronousLiveResize`
* DirectX を使用する Windows: `skiko.rendering.windows.direct3DSynchronousLiveResize`

この機能を使用するには、Compose コンテンツがウィンドウ全体を埋めている必要があります。

## 依存関係 {id="dependencies"}

| ライブラリ | Maven 座標 | ベースとなる Jetpack バージョン |
|--------------------|------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| Runtime            | `org.jetbrains.compose.runtime:runtime*:1.13.0-rc01`                   | [Runtime 1.13.0-rc01](https://developer.android.com/jetpack/androidx/releases/compose-runtime#1.13.0-rc01)                           |
| UI                 | `org.jetbrains.compose.ui:ui*:1.13.0-rc01`                             | [UI 1.13.0-rc01](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.13.0-rc01)                                     |
| Foundation         | `org.jetbrains.compose.foundation:foundation*:1.13.0-rc01`             | [Foundation 1.13.0-rc01](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.13.0-rc01)                     |
| Material           | `org.jetbrains.compose.material:material*:1.13.0-rc01`                 | [Material 1.13.0-rc01](https://developer.android.com/jetpack/androidx/releases/compose-material#1.13.0-rc01)                         |
| Material3          | `org.jetbrains.compose.material3:material3*:1.13.0-rc01`               | [Material3 1.5.0-rc01](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.5.0-rc01)                         |
| Material3 Adaptive | `org.jetbrains.compose.material3.adaptive:adaptive*:1.4.0-alpha01`     | [Material3 Adaptive 1.4.0-alpha03](https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive#1.4.0-alpha03) |
| Lifecycle          | `org.jetbrains.androidx.lifecycle:lifecycle-*:2.11.0`                  | [Lifecycle 2.11.0](https://developer.android.com/jetpack/androidx/releases/lifecycle#2.11.0)                                         |
| Navigation         | `org.jetbrains.androidx.navigation:navigation-*:2.10.0`                | [Navigation 2.10.0](https://developer.android.com/jetpack/androidx/releases/navigation#2.10.0)                                       |
| Navigation3        | `org.jetbrains.androidx.navigation3:navigation3-*:1.2.0`               | [Navigation3 1.2.0](https://developer.android.com/jetpack/androidx/releases/navigation3#1.2.0)                                       |
| Navigation Event   | `org.jetbrains.androidx.navigationevent:navigationevent-compose:1.1.0` | [Navigation Event 1.1.1](https://developer.android.com/jetpack/androidx/releases/navigationevent#1.1.1)                              |
| Savedstate         | `org.jetbrains.androidx.savedstate:savedstate*:1.4.0`                  | [Savedstate 1.4.0](https://developer.android.com/jetpack/androidx/releases/savedstate#1.4.0)                                         |
| WindowManager Core | `org.jetbrains.androidx.window:window-core:1.5.1`                      | [WindowManager 1.5.1](https://developer.android.com/jetpack/androidx/releases/window#1.5.1)                                          |