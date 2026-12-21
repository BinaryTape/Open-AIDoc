[//]: # (title: Compose Multiplatform 1.10.3 の新機能)

この機能リリースの主なハイライトは以下のとおりです。

 * [統一された `@Preview` アノテーション](#unified-preview-annotation)
 * [Navigation 3 のサポート](#support-for-navigation-3)
 * [Compose Hot Reload のバンドル](#compose-hot-reload-integration)

このリリースの変更点の全リストは、[GitHub](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.10.0) で確認できます。
特定のコンポーネントのバージョンに関する詳細は、[依存関係](#dependencies) セクションを参照してください。

## 破壊的変更と非推奨事項 {id="breaking-changes-and-deprecations"}

### 非推奨となった依存関係エイリアス {id="deprecated-dependency-aliases"}

Compose Multiplatform Gradle プラグインがサポートしていた依存関係エイリアス（`compose.ui` など）は、1.10.0-beta01 リリースで非推奨（deprecated）となりました。
バージョンカタログ（version catalogs）に直接ライブラリの参照を追加することを推奨します。
具体的な参照先は、対応する非推奨の警告に示されています。

この変更により、Compose Multiplatform ライブラリの依存関係管理がより透明になります。
将来的には、互換性のあるバージョンの設定を簡素化するために、Compose Multiplatform 用の BOM を提供する予定です。

### 非推奨となった `PredictiveBackHandler()` {id="deprecated-predictivebackhandler"}

`PredictiveBackHandler()` 関数は、ネイティブ Android の戻るナビゲーションジェスチャーを他のプラットフォームにもたらすために Compose Multiplatform に導入されました。
Navigation 3 のリリースに伴い、この古い実装は非推奨となり、新しい [Navigation Event](https://developer.android.com/jetpack/androidx/releases/navigationevent) ライブラリとその API に置き換えられました。
具体的には、`PredictiveBackHandler()` 関数を使用する代わりに、より一般的な `NavigationEventHandler()` 実装をラップした新しい `NavigationBackHandler()` 関数を使用する必要があります。

最もシンプルな移行例は以下のようになります。

<compare type="top-bottom">
    <code-block lang="kotlin" code="         PredictiveBackHandler(enabled = true) { progress -&gt;&#10;            try {&#10;                progress.collect { event -&gt;&#10;                    // Animate the back gesture progress&#10;                }&#10;                // Process the completed back gesture&#10;            } catch(e: Exception) {&#10;                // Process the canceled back gesture&#10;            }&#10;        }"/>
    <code-block lang="kotlin" code="        // Use an empty state as a stub to satisfy the required argument&#10;        val navState = rememberNavigationEventState(NavigationEventInfo.None)&#10;        NavigationBackHandler(&#10;            state = navState,&#10;            isBackEnabled = true,&#10;            onBackCancelled = {&#10;                // Process the canceled back gesture&#10;            },&#10;            onBackCompleted = {&#10;              // Process the completed back gesture&#10;            }&#10;        )&#10;        LaunchedEffect(navState.transitionState) {&#10;            val transitionState = navState.transitionState&#10;            if (transitionState is NavigationEventTransitionState.InProgress) {&#10;                val progress = transitionState.latestEvent.progress&#10;                // Animate the back gesture progress&#10;            }&#10;        }"/>
</compare>

ポイント：

* `state` パラメータは必須です。`NavigationEventInfo` は UI 状態に関するコンテキスト情報を保持するように設計されています。現時点で保存する情報がない場合は、スタブとして `NavigationEventInfo.None` を使用できます。
* `onBack` パラメータは `onBackCancelled` と `onBackCompleted` に分割されたため、キャンセルされたジェスチャーを個別に追跡する必要がなくなりました。
* `NavigationEventState.transitionState` プロパティは、物理的なジェスチャーの進行状況（progress）を追跡するのに役立ちます。

実装の詳細については、[Navigation Event API リファレンスの NavigationEventHandler ページ](https://developer.android.com/reference/kotlin/androidx/navigationevent/NavigationEventHandler) を参照してください。

### Kotlin の最小バージョンの引き上げ {id="minimum-kotlin-version-increased"}

プロジェクトに Native または Web ターゲットが含まれている場合、最新の機能を利用するには Kotlin 2.2.20 へのアップグレードが必要です。

## プラットフォーム共通 {id="across-platforms"}

### 統一された `@Preview` アノテーション {id="unified-preview-annotation"}

プラットフォーム間でのプレビューのアプローチを統一しました。
`commonMain` ソースセットで `androidx.compose.ui.tooling.preview.Preview` アノテーションを使用できるようになりました。

`org.jetbrains.compose.ui.tooling.preview.Preview` やデスクトップ固有の `androidx.compose.desktop.ui.tooling.preview.Preview` など、他のすべてのアノテーションは非推奨となりました。

### 相互運用ビューの自動サイズ調整 {id="autosizing-interop-views"}

Compose Multiplatform は、デスクトップと iOS の両方でネイティブ相互運用（interop）要素の自動リサイズをサポートするようになりました。
これらの要素はコンテンツに合わせてレイアウトを適応させることができるようになり、手動で正確なサイズを計算したり、事前固定サイズを指定したりする必要がなくなりました。

* デスクトップでは、`SwingPanel` が埋め込まれたコンポーネントの最小サイズ、優先（preferred）サイズ、最大サイズに基づいてサイズを自動調整します。
* iOS では、UIKit 相互運用ビューがビューのフィッティングサイズ（intrinsic content size）に応じたサイズ調整をサポートするようになりました。これにより、SwiftUI ビュー（`UIHostingController` 経由）や、`NSLayoutConstraints` に依存しない基本的な `UIView` サブクラスを適切にラップできるようになります。

### 安定版となった `Popup` および `Dialog` プロパティ {id="stable-popup-and-dialog-properties"}

`DialogProperties` の以下のプロパティが安定版（stable）に昇格し、実験的（experimental）ではなくなりました：
`usePlatformInsets`、`useSoftwareKeyboardInset`、`scrimColor`。

同様に、`PopupProperties` の `usePlatformDefaultWidth` および `usePlatformInsets` プロパティも安定版に昇格しました。

更新された API の使用を徹底するため、`PopupProperties` パラメータを持たない `Popup` オーバーロードの非推奨レベルが `ERROR` に変更されました。

### Skia が Milestone 138 にアップデート {id="skia-updated-to-milestone-138"}

Skiko を介して Compose Multiplatform で使用される Skia のバージョンが、Milestone 138 にアップデートされました。

以前使用されていた Skia のバージョンは Milestone 132 でした。
これらのバージョン間で行われた変更については、[リリースノート](https://skia.googlesource.com/skia/+/refs/heads/chrome/m138/RELEASE_NOTES.md) で確認できます。

### Navigation 3 のサポート {id="support-for-navigation-3"}
<primary-label ref="Experimental"/>

Navigation 3 は、Compose と連携するように設計された新しいナビゲーションライブラリです。
Navigation 3 を使用すると、バックスタックを完全に制御でき、デスティネーションへのナビゲーションやそこからの遷移は、リストへの項目の追加や削除と同じくらいシンプルになります。
新しい設計方針や決定事項については、[Navigation 3 ドキュメント](https://developer.android.com/guide/navigation/navigation-3) および発表の [ブログ記事](https://android-developers.googleblog.com/2025/05/announcing-jetpack-navigation-3-for-compose.html) を参照してください。

Compose Multiplatform 1.10.0-beta01 では、非 Android ターゲットで新しいナビゲーション API を使用するための Alpha サポートが提供されます。
リリースされたマルチプラットフォームアーティファクトは以下のとおりです。

* Navigation 3 UI ライブラリ: `org.jetbrains.androidx.navigation3:navigation3-ui`
* Navigation 3 用 ViewModel: `org.jetbrains.androidx.lifecycle:lifecycle-viewmodel-navigation3`
* Navigation 3 用 Material 3 アダプティブレイアウト: `org.jetbrains.compose.material3.adaptive:adaptive-navigation3`

マルチプラットフォームの Navigation 3 実装の例は、オリジナルの Android リポジトリからミラーリングされた [nav3-recipes](https://github.com/terrakok/nav3-recipes) サンプルで確認できます。

プラットフォーム固有の実装に関するいくつかの詳細：

* iOS では、[EndEdgePanGestureBehavior](https://github.com/JetBrains/compose-multiplatform-core/pull/2519) オプション（デフォルトは `Disabled`）を使用して、終了エッジ（end edge）の [パンジェスチャー（pan gestures）](https://developer.apple.com/documentation/uikit/handling-pan-gestures) のナビゲーションを管理できるようになりました。
  ここでの「終了エッジ」とは、LTR（左横書き）インターフェースでは画面の右端、RTL（右横書き）では左端を指します。
  開始エッジ（start edge）は終了エッジの反対側であり、常に戻るジェスチャーにバインドされています。
* Web アプリでは、デスクトップアプリと同様に、デスクトップブラウザで **Esc** キーを押すと前の画面に戻る（およびダイアログ、ポップアップ、Material 3 の `SearchBar` などの一部のウィジェットを閉じる）ようになりました。
* [ブラウザ履歴ナビゲーション](compose-navigation-routing.md#support-for-browser-navigation-in-web-apps) のサポートおよびアドレスバーでのデスティネーションの使用は、Compose Multiplatform 1.10 の Navigation 3 には拡張されません。これはマルチプラットフォームライブラリの将来のバージョンまで延期されました。

## iOS {id="ios"}

### ウィンドウインセット {id="window-insets"}

Compose Multiplatform は `WindowInsetsRulers` をサポートするようになりました。これにより、ステータスバー、ナビゲーションバー、オンスクリーンキーボードなどのウィンドウインセットに基づいて UI 要素を配置およびサイズ調整する機能が提供されます。

ウィンドウインセットを管理するこの新しいアプローチでは、プラットフォーム固有のウィンドウインセットデータを取得するために単一の実装が使用されます。
つまり、`WindowInsets` と `WindowInsetsRulers` の両方が共通のメカニズムを使用して、インセットを一貫して管理します。

> 以前は、`WindowInsets.Companion.captionBar` に `@Composable` のマークが付いていませんでした。
> プラットフォーム間での動作を統一するため、`@Composable` 属性を追加しました。
> 
{style="note"}

### IME 設定の改善 {id="improved-ime-configuration"}

[1.9.0 で導入された](whats-new-compose-190.md#ime-options) iOS 固有の IME カスタマイズに続き、本リリースでは `PlatformImeOptions` を使用してテキスト入力ビューを設定するための新しい API が追加されました。

これらの新しい API により、フィールドがフォーカスを取得して IME がトリガーされた際の入力インターフェースをカスタマイズできます。

 * `UIResponder.inputView`: デフォルトのシステムキーボードを置き換えるカスタム入力ビューを指定します。
 * `UIResponder.inputAccessoryView`: IME のアクティブ化時にシステムキーボードまたはカスタム `inputView` にアタッチされるカスタムアクセサリビューを定義します。

### 相互運用ビューのオーバーレイ配置 {id="overlay-placement-for-interop-views"}
<primary-label ref="Experimental"/>

実験的な `placedAsOverlay` フラグを使用して、`UIKitView` および `UIKitViewController` ビューを Compose UI の上に配置できるようになりました。
このフラグにより、相互運用ビューが透明な背景やネイティブのシェーダー効果をサポートできるようになります。

相互運用ビューをオーバーレイとしてレンダリングするには、`@OptIn(ExperimentalComposeUiApi::class)` アノテーションを使用し、`UIKitInteropProperties` で `placedAsOverlay` パラメータを `true` に設定します。

```kotlin
UIKitViewController(
    modifier = modifier,
    update = {},
    factory = { factory.createNativeMap() },
    properties = UIKitInteropProperties(placedAsOverlay = true)
)
```

この設定ではビューが Compose UI レイヤーの上にレンダリングされるため、同じ領域にある他のコンポーザブルが視覚的に覆われることに注意してください。

## Web {id="web"}

### リソースキャッシュ {id="resource-caching"}
<primary-label ref="Experimental"/>

Compose Multiplatform は、静的アセットおよび文字列リソースの正常なレスポンスをキャッシュするために [Web Cache API](https://developer.mozilla.org/en-US/docs/Web/API/Cache) を使用するようになりました。
このアプローチにより、HTTP リクエストを繰り返して保存済みコンテンツを検証するため低速なネットワーク接続で特に遅延が発生しやすい、ブラウザのデフォルトキャッシュに伴う遅延を回避できます。
キャッシュはアプリの起動時やページの再読み込み時に毎回クリアされ、リソースがアプリケーションの現在の状態と一致するように保たれます。

詳細については、[プルリクエスト](https://github.com/JetBrains/compose-multiplatform/pull/5379) および [Web リソースのキャッシュ](compose-web-resources.md#caching-web-resources) ドキュメントを参照してください。

## デスクトップ {id="desktop"}

### Compose Hot Reload の統合 {id="compose-hot-reload-integration"}

Compose Hot Reload プラグインが Compose Multiplatform Gradle プラグインにバンドルされるようになりました。
デスクトップをターゲットとする Compose Multiplatform プロジェクトではデフォルトで有効になっているため、Hot Reload プラグインを個別に設定する必要はなくなりました。

Compose Hot Reload プラグインを明示的に宣言しているプロジェクトへの影響：

 * Compose Multiplatform Gradle プラグインによって提供されるバージョンを使用するために、宣言を安全に削除できます。
 * 特定のバージョンの宣言を保持することを選択した場合、バンドルされたバージョンの代わりにそのバージョンが使用されます。

バンドルされた Compose Hot Reload Gradle プラグインの最小 Kotlin バージョンは 2.1.20 です。
より古いバージョンの Kotlin が検出された場合、ホットリロード機能は無効になります。

## Gradle {id="gradle"}

### AGP 9.0.0 のサポート {id="support-for-agp-9-0-0"}

Compose Multiplatform は Android Gradle Plugin (AGP) のバージョン 9.0.0 をサポートしました。
新しい AGP バージョンとの互換性を確保するために、Compose Multiplatform 1.9.3 または 1.10.0 にアップグレードしてください。

長期的な観点でアップデートプロセスをよりスムーズにするため、専用の Android アプリケーションモジュールを使用するようにプロジェクト構造を変更することをお勧めします。

## 依存関係 {id="dependencies"}

| ライブラリ | Maven 座標 | ベースとなる Jetpack バージョン |
|--------------------|------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| Runtime            | `org.jetbrains.compose.runtime:runtime*:1.10.3`                        | [Runtime 1.10.5](https://developer.android.com/jetpack/androidx/releases/compose-runtime#1.10.5)                                     |
| UI                 | `org.jetbrains.compose.ui:ui*:1.10.3`                                  | [UI 1.10.5](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.10.5)                                               |
| Foundation         | `org.jetbrains.compose.foundation:foundation*:1.10.3`                  | [Foundation 1.10.5](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.10.5)                               |
| Material           | `org.jetbrains.compose.material:material*:1.10.3`                      | [Material 1.10.5](https://developer.android.com/jetpack/androidx/releases/compose-material#1.10.5)                                   |
| Material3          | `org.jetbrains.compose.material3:material3*:1.10.0-alpha05`            | [Material3 1.5.0-alpha08](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.5.0-alpha08)                   |
| Material3 Adaptive | `org.jetbrains.compose.material3.adaptive:adaptive*:1.3.0-alpha02`     | [Material3 Adaptive 1.3.0-alpha03](https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive#1.3.0-alpha03) |
| Lifecycle          | `org.jetbrains.androidx.lifecycle:lifecycle-*:2.10.0`                  | [Lifecycle 2.10.0](https://developer.android.com/jetpack/androidx/releases/lifecycle#2.10.0)                                         |
| Navigation         | `org.jetbrains.androidx.navigation:navigation-*:2.9.2`                 | [Navigation 2.9.7](https://developer.android.com/jetpack/androidx/releases/navigation#2.9.7)                                         |
| Navigation3        | `org.jetbrains.androidx.navigation3:navigation3-*:1.0.0-alpha06`       | [Navigation3 1.0.0](https://developer.android.com/jetpack/androidx/releases/navigation3#1.0.0)                                       |
| Navigation Event   | `org.jetbrains.androidx.navigationevent:navigationevent-compose:1.0.1` | [Navigation Event 1.0.2](https://developer.android.com/jetpack/androidx/releases/navigationevent#1.0.2)                              |
| Savedstate         | `org.jetbrains.androidx.savedstate:savedstate*:1.4.0`                  | [Savedstate 1.4.0](https://developer.android.com/jetpack/androidx/releases/savedstate#1.4.0)                                         |
| WindowManager Core | `org.jetbrains.androidx.window:window-core:1.5.1`                      | [WindowManager 1.5.1](https://developer.android.com/jetpack/androidx/releases/window#1.5.1)                                          |