[//]: # (title: Compose Multiplatform 1.12.2 の新機能)

この機能リリースの主なハイライトは以下のとおりです。

 * [Web向け自動フォントフォールバック](#automatic-font-fallback)
 * [Compose Hot ReloadにおけるAIエージェント向けMCPサーバー](#mcp-server-for-ai-agents-in-compose-hot-reload)
 * [デスクトップ向けウィンドウおよびダイアログAPI v2](#window-and-dialog-api-v2)

変更点の完全なリストは、[GitHubの1.12.0リリースノート](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.12.0)で確認できます。
特定のコンポーネントバージョンに関する詳細については、[依存関係](#dependencies)セクションを参照してください。

## 破壊的変更と非推奨化 {id="breaking-changes-and-deprecations"}

アプリテーマの管理に使用されていた `LocalSystemTheme` プロパティが非推奨になりました。 
これは `@InternalComposeUiApi` アノテーションのもとで一時的に引き続き利用可能ですが、将来のリリースで置き換えられる予定です。

## プラットフォーム共通 {id="across-platforms"}

### SkiaがMilestone 150にアップデート {id="skia-updated-to-milestone-150"}

Compose MultiplatformがSkiko経由で使用するSkiaのバージョンがMilestone 150にアップデートされました。

Compose Multiplatform 1.11で使用されていた以前のバージョンはMilestone 144でした。
これらのバージョン間の変更点は、[リリースノート](https://skia.googlesource.com/skia/+/refs/heads/chrome/m150/RELEASE_NOTES.md)で確認できます。

このアップデートにより、独自のSkiaライブラリをすでにバンドルしているアプリ（Chromiumベースのアプリなど）において、iOS上で重複シンボルが競合する問題も解決されます。

## iOS {id="ios"}

### 遅延レイアウトのスクロールパフォーマンス向上 {id="improved-lazy-layout-scrolling-performance"}

Compose Multiplatform for iOSで、遅延レイアウト（Lazy layout）のスクロールパフォーマンスが向上しました。 
リストアイテムの非アクティブ化処理が描画フェーズの外部で実行されるようになり、描画フェーズがより高速に完了するため、スクロールがよりスムーズになります。

## Web {id="web"}

### 自動フォントフォールバック {id="automatic-font-fallback"}
<primary-label ref="Experimental"/>

これまでは、アプリケーションで読み込まれたフォントに含まれていない文字は、代替グリフ（「豆腐（tofu）」と呼ばれる □）として表示されていました。

Compose Multiplatform for Webは、レンダリング時に未解決の文字が見つかった際、必要なNotoフォントのサブセットをオンデマンドで自動的にダウンロードするようになりました。 
フォントがダウンロードされた後、Composeは影響を受けるテキストを再コンポーズ（recompose）します。 
なお、必要なフォントが取得されるまでは一時的に「豆腐」が表示される場合があることに注意してください。

## デスクトップ {id="desktop"}

### Compose Hot ReloadにおけるAIエージェント向けMCPサーバー {id="mcp-server-for-ai-agents-in-compose-hot-reload"}
<primary-label ref="Experimental"/>

Compose Hot Reloadに実験的な[Model Context Protocol (MCP)](https://modelcontextprotocol.io/)サーバーが同梱されるようになり、AIコーディングエージェントが実行中のComposeアプリケーションと直接対話できるようになりました。

これまで、AIエージェントがComposeコードを編集した際、その結果を検証する信頼性の高い方法がありませんでした。エージェントはホットリロードが成功したかを確認できず、レンダリングされたUIを見ることも、ランタイムログや例外を読み取ることもできませんでした。MCPサーバーを使用することで、エージェントは手動での介入を必要とすることなく、リロードのトリガー、スクリーンショットの取得、セマンティクスツリーの検査、クリックや入力のシミュレーション、アプリケーションログの読み取りを行えます。

AIエージェントが利用できるMCPツールの完全なリストおよび接続方法については、[AIエージェント向けMCPサーバー](compose-hot-reload.md#mcp-server-for-ai-agents)を参照してください。

### ウィンドウおよびダイアログAPI v2 {id="window-and-dialog-api-v2"}
<primary-label ref="Experimental"/>

デスクトップにおける `WindowState` と `DialogState` 向けに新しい実験的なv2 APIを導入し、既存APIのいくつかの制限に対応しました。
v2 APIは `androidx.compose.ui.window.v2` サブパッケージで利用可能です。

v2 APIにより、ウィンドウやダイアログの配置やサイズ設定をより細かく制御できるようになります。以下のことが可能です。 
* ウィンドウを表示する画面の選択
* コンテンツの本来のサイズ（intrinsic size）に基づくロジックを含む、カスタムの配置およびサイズ設定ロジックの提供
* ウィンドウの最小および最大サイズの設定
* 親ウィンドウに対するダイアログの相対的な配置

また、v2 APIはウィンドウ状態の変更が非同期であることを明示し、要求された状態（requested state）と実際の状態（actual state）を分離しています。

たとえば、固定サイズで画面中央にウィンドウを開くには以下のようにします。

```kotlin
import androidx.compose.material.Text
import androidx.compose.ui.ExperimentalComposeUiApi
import androidx.compose.ui.unit.DpSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.application
import androidx.compose.ui.window.v2.Window
import androidx.compose.ui.window.v2.WindowBoundsProvider
import androidx.compose.ui.window.v2.WindowPositionProvider
import androidx.compose.ui.window.v2.WindowSizeProvider
import androidx.compose.ui.window.v2.rememberWindowState

@OptIn(ExperimentalComposeUiApi::class)
fun main() = application {
    val windowState = rememberWindowState(
        initialBoundsProvider = WindowBoundsProvider(
            positionProvider = WindowPositionProvider.CenteredOnScreen,
            sizeProvider = WindowSizeProvider.Fixed(DpSize(400.dp, 200.dp))
        )
    )

    Window(
        onCloseRequest = ::exitApplication,
        state = windowState,
    ) {
        Text("Hello, World!", fontSize = 48.sp)
    }
}
```

v2 APIはまた、ウィンドウをコンテンツのサイズに合わせつつ、ウィンドウが拡大した際には（`fillMaxSize()` のような修飾子を介して）コンテンツも拡張できるようにするなど、これまで不可能だったシナリオも実現可能にします。
詳細については、[ウィンドウおよびダイアログAPI v2](compose-desktop-top-level-windows-management.md#window-and-dialog-api-v2)のドキュメントページを参照してください。

## 依存関係 {id="dependencies"}

| ライブラリ         | Maven座標                                                              | ベースとなるJetpackバージョン                                                                                        |
|--------------------|------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------|
| Runtime            | `org.jetbrains.compose.runtime:runtime*:1.12.2`                        | [Runtime 1.12.1](https://developer.android.com/jetpack/androidx/releases/compose-runtime#1.12.1)                     |
| UI                 | `org.jetbrains.compose.ui:ui*:1.12.2`                                  | [UI 1.12.1](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.12.1)                               |
| Foundation         | `org.jetbrains.compose.foundation:foundation*:1.12.2`                  | [Foundation 1.12.1](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.12.1)               |
| Material           | `org.jetbrains.compose.material:material*:1.12.2`                      | [Material 1.12.1](https://developer.android.com/jetpack/androidx/releases/compose-material#1.12.1)                   |
| Material3          | `org.jetbrains.compose.material3:material3*:1.12.0-alpha03`            | [Material3 1.5.0-alpha22](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.5.0-alpha22)   |
| Material3 Adaptive | `org.jetbrains.compose.material3.adaptive:adaptive*:1.3.0`             | [Material3 Adaptive 1.3.0](https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive#1.3.0) |
| Lifecycle          | `org.jetbrains.androidx.lifecycle:lifecycle-*:2.11.0`                  | [Lifecycle 2.11.0](https://developer.android.com/jetpack/androidx/releases/lifecycle#2.11.0)                         |
| Navigation         | `org.jetbrains.androidx.navigation:navigation-*:2.10.0-rc01`           | [Navigation 2.10.0](https://developer.android.com/jetpack/androidx/releases/navigation#2.10.0)                       |
| Navigation3        | `org.jetbrains.androidx.navigation3:navigation3-*:1.2.0-rc01`          | [Navigation3 1.2.0](https://developer.android.com/jetpack/androidx/releases/navigation3#1.2.0)                       |
| Navigation Event   | `org.jetbrains.androidx.navigationevent:navigationevent-compose:1.1.0` | [Navigation Event 1.1.1](https://developer.android.com/jetpack/androidx/releases/navigationevent#1.1.1)              |
| Savedstate         | `org.jetbrains.androidx.savedstate:savedstate*:1.4.0`                  | [Savedstate 1.4.0](https://developer.android.com/jetpack/androidx/releases/savedstate#1.4.0)                         |
| WindowManager Core | `org.jetbrains.androidx.window:window-core:1.5.1`                      | [WindowManager 1.5.1](https://developer.android.com/jetpack/androidx/releases/window#1.5.1)                          |