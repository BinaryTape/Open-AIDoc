[//]: # (title: Compose Multiplatform 1.13.0 の新機能)

このリリースの主なハイライトは以下のとおりです:

* [SwiftUI および UIKit における Compose Multiplatform ビューのコンテンツに応じたサイズ設定](#content-based-sizing-for-compose-multiplatform-views-in-swiftui-and-uikit)
* [iOS でのパスワードの保存と自動入力](#saving-and-autofilling-passwords)
* [WebGL との相互運用](#webgl-interop)
* [AppCDS と AOT によるデスクトップ起動の高速化](#faster-desktop-startup-with-appcds-or-aot)

このリリースのすべての変更点の一覧は、[GitHub](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.13.0-beta01) で確認できます。

特定のコンポーネントバージョンの詳細については、[依存関係](#dependencies)セクションを参照してください。
このリリースに含まれる AndroidX Compose ランタイムバージョンの変更点については、[`androidx.compose.runtime` のリリースノート](https://developer.android.com/jetpack/androidx/releases/compose-runtime#version_113_2)を参照してください。

## プラットフォーム共通 {id="across-platforms"}

### Stable に昇格した API {id="apis-promoted-to-stable"}

以前の Compose Multiplatform リリースで [Experimental（実験的）](supported-platforms.md#general-kotlin-stability-levels) だったいくつかの機能が [Stable（安定）](supported-platforms.md#general-kotlin-stability-levels) になりました。
これらを使用するためにオプトインする必要はなくなりました:

* iOS での `ComposeUIView()` の作成および `ComposeUIViewConfiguration` による設定。
* [Web 向けの `ComposeViewportConfiguration` を使用した `ComposeViewport()` の設定](compose-css-styles.md)。
* [`preload` API を使用した Web 向けリソースの事前読み込み](compose-web-resources.md#preload-resources-using-the-compose-multiplatform-preload-api)。

### Web およびデスクトップ向けの配布サイズの縮小 {id="smaller-distribution-sizes-for-web-and-desktop"}

バージョン 1.13.0 では、Compose Multiplatform は配布サイズに対してさらなる最適化を行っています:
* Web では、ビルドでよりサイズの小さい `skiko.wasm` ランタイムが使用されるようになり、各コピーのサイズが 8.6 MB から 7.4 MB に縮小されました。
* デスクトップ:
  * パッケージング時にターゲット外のデスクトップバイナリが削除されます。
    例えば、macOS arm64 アーティファクトには x86_64 バリアントがバンドルされなくなりました。
  * フォントがバンドルされた JRE をパッケージングに使用する場合、これらのフォントが取り除かれます。
    Gradle 設定の `compose.desktop.application.nativeDistributions {}` ブロックで `stripJreFonts` を `false` に設定することで、この動作をオプトアウトできます。

## iOS {id="ios"}

### SwiftUI および UIKit における Compose Multiplatform ビューのコンテンツに応じたサイズ設定 {id="content-based-sizing-for-compose-multiplatform-views-in-swiftui-and-uikit"}

SwiftUI または UIKit レイアウトに埋め込まれた Compose Multiplatform ビューが、利用可能なスペースに基づいて優先サイズ（preferred size）をレポートできるようになりました。
ネイティブコンテナはこのサイズを使用して、例えば幅を固定したままビューの高さを調整したり、その逆を行ったりして、Compose コンテンツにフィットさせることができます。

Compose Multiplatform ビューはデフォルトで `PreferredSizeReportingStrategy.SizeThatFits` を使用します。
UIKit では、追加のサイズ設定は不要です。

SwiftUI では、iOS 16 以降を実行しているデバイスではこのデフォルトのままにしてください。
それより前の iOS バージョンにおける SwiftUI では、`PreferredSizeReportingStrategy.IntrinsicContentSize` を使用し、サイジングプロポーザルを手動で指定してください。

設定手順と例については、以下を参照してください:

* [SwiftUI でのコンテンツに応じたサイズ設定](compose-swiftui-integration.md#size-compose-views-to-fit-their-content)
* [UIKit でのコンテンツに応じたサイズ設定](compose-uikit-integration.md#size-compose-views-to-fit-their-content)

### パスワードの保存と自動入力 {id="saving-and-autofilling-passwords"}
<primary-label ref="Experimental"/>

> 既知の問題により、この機能は Compose Multiplatform 1.13.0 では部分的にのみ利用可能です。
> 完全なサポートは Compose Multiplatform 1.13.1 で提供される予定です。
>
{style="note"}

iOS において、ログイン認証情報を保存するためのネイティブプロンプトの表示と、Compose テキストフィールドへの自動入力を Compose Multiplatform が実行できるようになりました。
iOS がフォームをログインフォームとして認識できるように、ユーザー名フィールドとパスワードフィールドの両方を画面上に配置してください。

例えば、次のコードは iOS のパスワード保存と自動入力を有効にするシンプルなログインフォームを作成します:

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

Compose Multiplatform は、Web アプリの Compose UI に [WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API) グラフィックスを統合するための実験的な API を提供するようになりました。
これを使用して、カスタムシェーダーエフェクトやアニメーションを描画したり、three.js などの既存の JavaScript レンダラーを統合して 3D シーンを表示したりできます。

この API は、Compose が表示可能なテクスチャに WebGL グラフィックスをレンダリングするためのターゲットである `WebGLRenderTarget` を導入します。
Compose と共有された WebGL コンテキストを使用して、このテクスチャ内に描画します。
レンダリングされたグラフィックスは Compose コントロールやオーバーレイと並んで表示され、各アニメーションフレームごとに更新できます。
Compose 修飾子（modifiers）を使用することで、UI の一部としてコンテンツがどのように表示されるかを管理およびカスタマイズできます。

詳細については、[WebGL の相互運用性](compose-webgl-interop.md)を参照してください。

### Web におけるシステムウィンドウインセット {id="system-window-insets-on-web"}
<primary-label ref="Experimental"/>

Web 向け Compose Multiplatform が、標準の `WindowInsets` API を介したシステムウィンドウインセットをサポートするようになりました。
ディスプレイの切り欠き（カットアウト）やオンスクリーンキーボードなどのセーフエリアを尊重しながら、UI を Edge-to-Edge で描画できます。

この機能を有効にするには、`ComposeViewport` の設定で `enableBrowserWindowInsets` を `true` に設定します。
標準のインセット修飾子を使用してレイアウトを調整します:

```kotlin
ComposeViewport(configure = { enableBrowserWindowInsets = true }) {
    Box(Modifier.fillMaxSize().safeDrawingPadding()) {
        Text("Content within the safe drawing area")
    }
}
```

`WindowInsets.safeDrawing` や `WindowInsets.ime` などの API を介して、インセットに直接アクセスすることも可能です。

Edge-to-Edge レンダリングを行うには、ページの viewport `meta` タグに `viewport-fit=cover` を追加します:

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

> `viewport-fit=cover` がない場合、ブラウザはセーフエリアのパディングを適用し、セーフエリアのインセットとしてゼロを報告します。
> この設定を行わずにブラウザウィンドウのインセットを有効にすると、Compose Multiplatform は警告をログに出力します。

### Web における設定可能なフォールバックフォント {id="configurable-font-fallback-on-web"}

以前のリリースでは、アプリケーションのフォントでカバーされていない文字に対する[自動フォールバックフォント機能](compose-web-resources.md#automatic-font-fallback)を導入しました。
今回のリリースでは、フォールバックフォントのソースを選択したり、自動ダウンロードを無効にしたりできるようになりました。

デフォルトでは、Compose Multiplatform は [Google Fonts](https://fonts.gstatic.com/s/) からフォールバックフォントをダウンロードします。
別のソースを使用するには、ウィンドウ設定で `fontFallbackUrl` を設定します:

```kotlin
createComposeWindow(
    configure = { fontFallbackUrl = "https://custom.fonts.com" }
) {
    BasicText("გამარჯობა")
}
```

自動フォールバックフォントを無効にするには、`fontFallbackUrl` を `null` に設定します:

```kotlin
createComposeWindow(
    configure = { fontFallbackUrl = null }
) {
    BasicText("გამარჯობა")
}
```

## デスクトップ {id="desktop"}

### AppCDS または AOT によるデスクトップ起動の高速化 {id="faster-desktop-startup-with-appcds-or-aot"}

Compose Multiplatform は、デスクトップアプリケーション向けに [Application Class-Data Sharing (AppCDS)](https://openjdk.org/jeps/310) と [Ahead-of-Time (AOT) キャッシュ](https://openjdk.org/jeps/514) をサポートするようになりました。どちらのオプションも、アーカイブを使用して起動時間を短縮します。

小規模なデモアプリケーションでのベンチマークでは、`AotPrebuild` モードにより AOT なしの場合と比較して起動時間が短縮されました:

| プラットフォーム              | コールドスタート               | ウォームスタート（2回目の実行） |
|-------------------------------|--------------------------------|--------------------------------|
| macOS (M1 Ultra)              | 2017 ms → 424 ms (4.8倍高速)   | 936 ms → 437 ms (2.1倍高速)    |
| Windows (Dell Precision 5690) | 1356 ms → 650 ms (2.1倍高速)   | 1330 ms → 656 ms (2.0倍高速)   |

これらの測定値は、プロセスの起動からウィンドウが表示されるまでの時間を対象としています。
結果はアプリケーションや環境によって異なります。
AOT 起動の最適化には、最新の [JetBrains Runtime (JBR) 25](https://github.com/JetBrains/JetBrainsRuntime) リリースを推奨します。

これらの起動オプションを有効にするには、`build.gradle.kts` ファイルで `aot {}` ブロックを設定します:

```kotlin
compose.desktop {
    application {
        aot {
            mode = AotMode.AotPrebuild
        }
    }
}
```

利用可能なモード、JDK の要件、トレーニング実行については、[AppCDS および AOT による起動時間の短縮](compose-native-distribution.md#improving-startup-time-with-appcds-and-aot)を参照してください。

### macOS および Windows でのよりスムーズなウィンドウリサイズ {id="smoother-window-resizing-on-macos-and-windows"}

macOS で Metal を使用している場合、または Windows で DirectX を使用している場合に、Compose Multiplatform がインタラクティブなウィンドウリサイズのスムーズ化をサポートするようになりました。
レンダリングがウィンドウのリサイズと同期した状態を維持するため、カクつき（スタッター）が軽減され、ウィンドウの端に白いバーが表示されるのを防ぎます。

この動作を有効にするには、ウィンドウを表示する前にレンダラーのシステムプロパティを `true` に設定します。
`System.setProperty()` または JVM の `-D` フラグで設定してください:

* Metal を使用した macOS: `skiko.rendering.macos.metalSynchronousLiveResize`
* DirectX を使用した Windows: `skiko.rendering.windows.direct3DSynchronousLiveResize`

この機能を使用するには、Compose コンテンツがウィンドウ全体を満たしている必要があります。

## 依存関係 {id="dependencies"}

| ライブラリ         | Maven 座標                                                             | ベースとなる Jetpack バージョン                                                                                                      |
|--------------------|------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| Runtime            | `org.jetbrains.compose.runtime:runtime*:1.13.0`                        | [Runtime 1.13.0](https://developer.android.com/jetpack/androidx/releases/compose-runtime#1.13.0)                                     |
| UI                 | `org.jetbrains.compose.ui:ui*:1.13.0`                                  | [UI 1.13.0](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.13.0)                                               |
| Foundation         | `org.jetbrains.compose.foundation:foundation*:1.13.0`                  | [Foundation 1.13.0](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.13.0)                               |
| Material           | `org.jetbrains.compose.material:material*:1.13.0`                      | [Material 1.13.0](https://developer.android.com/jetpack/androidx/releases/compose-material#1.13.0)                                   |
| Material3          | `org.jetbrains.compose.material3:material3*:1.13.0`                    | [Material3 1.5.0](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.5.0)                                   |
| Material3 Adaptive | `org.jetbrains.compose.material3.adaptive:adaptive*:1.4.0-alpha01`     | [Material3 Adaptive 1.4.0-alpha03](https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive#1.4.0-alpha03) |
| Lifecycle          | `org.jetbrains.androidx.lifecycle:lifecycle-*:2.11.0`                  | [Lifecycle 2.11.0](https://developer.android.com/jetpack/androidx/releases/lifecycle#2.11.0)                                         |
| Navigation         | `org.jetbrains.androidx.navigation:navigation-*:2.10.0`                | [Navigation 2.10.0](https://developer.android.com/jetpack/androidx/releases/navigation#2.10.0)                                       |
| Navigation3        | `org.jetbrains.androidx.navigation3:navigation3-*:1.2.0`               | [Navigation3 1.2.0](https://developer.android.com/jetpack/androidx/releases/navigation3#1.2.0)                                       |
| Navigation Event   | `org.jetbrains.androidx.navigationevent:navigationevent-compose:1.1.0` | [Navigation Event 1.1.1](https://developer.android.com/jetpack/androidx/releases/navigationevent#1.1.1)                              |
| Savedstate         | `org.jetbrains.androidx.savedstate:savedstate*:1.4.0`                  | [Savedstate 1.4.0](https://developer.android.com/jetpack/androidx/releases/savedstate#1.4.0)                                         |
| WindowManager Core | `org.jetbrains.androidx.window:window-core:1.5.1`                      | [WindowManager 1.5.1](https://developer.android.com/jetpack/androidx/releases/window#1.5.1)                                          |