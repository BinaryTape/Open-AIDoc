[//]: # (title: Compose Multiplatform 1.11.1 の新機能)

この機能リリースの主なハイライトは以下のとおりです。

* [ネイティブ iOS テキスト入力](#native-text-input)
* [Compose UI テスト API の v2 バージョン](#compose-ui-tests-v2)
* [Web ターゲットでのスクロール改善](#scroll-on-web-targets-brought-in-line-with-native-ui)

変更点の完全なリストは [GitHub](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.11.0) で確認できます。
このリリースの各コンポーネントのバージョンは、[依存関係](#dependencies)セクションに記載されています。

## 互換性を破る変更と非推奨事項 {id="breaking-changes-and-deprecations"}

### 非 Android ターゲット向けの Shader ラッパー {id="shader-wrapper-for-non-android-targets"}

非 Android ターゲットにおいて、`Shader` 型が `org.jetbrains.skia.Shader` の `actual typealias` から Compose 固有のラッパークラスへとリファクタリングされました。この変更により、共通 API が Skia/Skiko への直接的な依存から分離されます。

移行手順:

* Compose API で Skia/Skiko のシェーダーを使用するには、`SkShader.asComposeShader()` を使用してラップします。
* Compose の `Shader` から低レベルの Skia 型にアクセスするには、`Shader.skiaShader` 拡張プロパティを使用します。
* `Shader` API に依存するサードパーティ製ライブラリを使用している場合は、新しい互換性のあるバージョンにアップデートしてください。

### Kotlin の最小バージョンの引き上げ {id="minimum-kotlin-version-increased"}

プロジェクトに Native または Web ターゲットが含まれている場合、最新の機能を利用するには Kotlin 2.3.10 へのアップグレードが必要です。

### iOS ターゲットサポートの変更 {id="changes-to-ios-target-support"}

Compose Multiplatform は、Kotlin で非推奨となった Apple x86_64 ターゲットのサポートを終了しました。その結果、すべてのモジュールから `iosX64` および `macosX64` ターゲットが完全に削除されました。

また、サポートされる最小 iOS バージョンを 13.0 から 14.0 に引き上げました。

### 非推奨事項 {id="deprecations"}

* Compose Multiplatform 1.9.0 では、Web アプリケーションに HTML 要素をシームレスに統合できるように [`WebElementView`](https://kotlinlang.org/docs/multiplatform/whats-new-compose-190.html#new-api-for-embedding-html-content) コンポーザブルを導入しました。しかし、この名称が少し不明瞭であったため、HTML 専用の用途をより明確に反映するよう `HtmlElementView` に改名しました。これに伴い、`WebElementView` は非推奨となり、`HtmlElementView` の使用が推奨されます。
* `Key.Home` は誤ってマッピングされていたため非推奨となりました。キーボードナビゲーションには `Key.MoveHome` を、システムレベルのアクションには `Key.SystemHome` を使用してください。

## プラットフォーム共通 {id="across-platforms"}

### Compose UI テスト v2 {id="compose-ui-tests-v2"}

Compose Multiplatform は、非 Android ターゲットで [v2 `ComposeUiTest` API](https://developer.android.com/develop/ui/compose/testing/migrate-v2) のサポートを導入しました。これらの新しい API は、デフォルトのテストディスパッチャとして `UnconfinedTestDispatcher` の代わりに `StandardTestDispatcher` を使用します。この変更により、イベントキューに従ってコルーチンが順番に実行されるようになり、テストの信頼性が向上し、本番環境の動作と整合します。

また、Compose UI テスト v2 で `effectContext` パラメータのサポートも追加されました。このパラメータを使用すると、コンポジションを実行する際にカスタムのコルーチンコンテキストを指定できます。

以前提供されていたテスト API（`runComposeUiTest`、`runSkikoComposeUiTest`、`runDesktopComposeUiTest` など）は非推奨となり、v2 バージョンの使用が推奨されます。

### Skia を Milestone 144 にアップデート {id="skia-updated-to-milestone-144"}

Skiko を介して Compose Multiplatform で使用されている Skia のバージョンが、Milestone 144 にアップデートされました。

これまでに使用されていた Skia のバージョンは Milestone 138 でした。これらのバージョン間で行われた変更については、[リリースノート](https://skia.googlesource.com/skia/+/refs/heads/chrome/m144/RELEASE_NOTES.md)を参照してください。

## iOS {id="ios"}

### ネイティブテキスト入力 {id="native-text-input"}
<primary-label ref="Experimental"/>

Compose Multiplatform に、`UITextInput` および `UIKeyInput` プロトコルを介して入力を管理するためにネイティブ iOS の `UIView` を使用する新しいテキスト入力実装が導入されました。これにより、正確なキャレット移動、ネイティブジェスチャー、ネイティブ選択処理、および `Autofill`、`Translate`、`Search` などの項目を含むシステムコンテキストメニューなど、完全にネイティブな iOS のテキスト編集動作が可能になります。この新しいアプローチは、ネイティブ iOS のルック＆フィールに調和するとともに、今後の Apple のアップデートとの互換性も向上させます。

従来の Compose Multiplatform のテキスト入力は、プラットフォーム間の一貫性を保つための安定した選択肢として引き続き利用可能ですが、新しいネイティブアプローチは iOS に特化したユーザーエクスペリエンスに焦点を当てています。

新しいテキスト入力を有効にするには、iOS のソースセットで `usingNativeTextInput` オプションを使用します。

```kotlin
@ExperimentalComposeUiApi
BasicTextField(
    value = state,
    keyboardOptions = KeyboardOptions(
        platformImeOptions = PlatformImeOptions {
            usingNativeTextInput(true)
        }
    )
)
```

新しいネイティブテキスト入力は `BasicTextField(TextFieldValue)` と `BasicTextField(TextFieldState)` の両方の API をサポートしており、`isNewContextMenuEnabled` フラグを介して有効化される新しいコンテキストメニュー API とも互換性があります。

### 並行レンダリングがデフォルトで有効化 {id="concurrent-rendering-enabled-by-default"}

Compose Multiplatform 1.8.0 では、レンダリングタスクを専用のレンダリングスレッドにオフロードする実験的機能を、オプトイン機能として[導入しました](whats-new-compose-180.md#opt-in-concurrent-rendering)。

Compose Multiplatform 1.11.0 以降、並行レンダリング（concurrent rendering）はデフォルトで有効になっています。

## Web {id="web"}

### Web ターゲットでのスクロールがネイティブ UI と同等に {id="scroll-on-web-targets-brought-in-line-with-native-ui"}

Compose Multiplatform では、Web 上でのスクロールパフォーマンスがネイティブ UI に比べて遅れをとっていました。1.11.0 リリースでは、タッチ処理において多くの見直しと修正が行われ、Compose Web アプリのスクロールが他の利用可能なターゲットと同等になりました。これらの改善の効果は、[KotlinConf アプリの最新 Web バージョン](https://jetbrains.github.io/kotlinconf-app/)で確認できます。

この取り組みの一環として、[Web 上での Coil 画像デコードも改善されました](https://github.com/coil-kt/coil/pull/3305)。Coil を使用している場合は、最高の体験を得るためにバージョン 3.4.0 にアップデートしてください。

修正のリスト、および改善に関する説明とデモは、課題 [CMP-9727](https://youtrack.jetbrains.com/issue/CMP-9727) で確認できます。

## 依存関係 {id="dependencies"}

| ライブラリ         | Maven 座標                                                             | ベースとなる Jetpack バージョン                                                                                                      |
|--------------------|------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| Runtime            | `org.jetbrains.compose.runtime:runtime*:1.11.1`                        | [Runtime 1.11.2](https://developer.android.com/jetpack/androidx/releases/compose-runtime#1.11.2)                                     |
| UI                 | `org.jetbrains.compose.ui:ui*:1.11.1`                                  | [UI 1.11.2](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.11.2)                                               |
| Foundation         | `org.jetbrains.compose.foundation:foundation*:1.11.1`                  | [Foundation 1.11.2](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.11.2)                               |
| Material           | `org.jetbrains.compose.material:material*:1.11.1`                      | [Material 1.11.2](https://developer.android.com/jetpack/androidx/releases/compose-material#1.11.2)                                   |
| Material3          | `org.jetbrains.compose.material3:material3*:1.11.0-alpha07`            | [Material3 1.5.0-alpha17](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.5.0-alpha17)                   |
| Material3 Adaptive | `org.jetbrains.compose.material3.adaptive:adaptive*:1.3.0-alpha07`     | [Material3 Adaptive 1.3.0-alpha10](https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive#1.3.0-alpha10) |
| Lifecycle          | `org.jetbrains.androidx.lifecycle:lifecycle-*:2.11.0-beta01`           | [Lifecycle 2.11.0-beta01](https://developer.android.com/jetpack/androidx/releases/lifecycle#2.11.0-beta01)                           |
| Navigation         | `org.jetbrains.androidx.navigation:navigation-*:2.9.2`                 | [Navigation 2.9.7](https://developer.android.com/jetpack/androidx/releases/navigation#2.9.7)                                         |
| Navigation3        | `org.jetbrains.androidx.navigation3:navigation3-*:1.1.2`               | [Navigation3 1.1.2](https://developer.android.com/jetpack/androidx/releases/navigation3#1.1.2)                                       |
| Navigation Event   | `org.jetbrains.androidx.navigationevent:navigationevent-compose:1.1.1` | [Navigation Event 1.1.1](https://developer.android.com/jetpack/androidx/releases/navigationevent#1.1.1)                              |
| Savedstate         | `org.jetbrains.androidx.savedstate:savedstate*:1.4.0`                  | [Savedstate 1.4.0](https://developer.android.com/jetpack/androidx/releases/savedstate#1.4.0)                                         |
| WindowManager Core | `org.jetbrains.androidx.window:window-core:1.5.1`                      | [WindowManager 1.5.1](https://developer.android.com/jetpack/androidx/releases/window#1.5.1)                                          |