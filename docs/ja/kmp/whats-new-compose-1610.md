[//]: # (title: Compose Multiplatform 1.6.10 の新機能)

この機能リリースのハイライトは以下のとおりです。

* [破壊的変更: 新しい Compose Compiler Gradle プラグイン](#breaking-change-new-compose-compiler-gradle-plugin)
* [Compose Multiplatform リソースによるマルチモジュールプロジェクトのサポート](#support-for-multimodule-projects-with-compose-multiplatform-resources)
* [実験的な Navigation ライブラリ](#experimental-navigation-library)
* [実験的な共通 ViewModel を含む Lifecycle ライブラリ](#lifecycle-library)
* [既知の問題: MissingResourceException](#known-issue-missingresourceexception)

このリリースの変更点の全リストについては、[GitHub](https://github.com/JetBrains/compose-multiplatform/blob/master/CHANGELOG.md#1610-may-2024) を参照してください。

## 依存関係 {id="dependencies"}

* Gradle プラグイン `org.jetbrains.compose`、バージョン 1.6.10。Jetpack Compose ライブラリに基づいています:
  * [Compiler 1.5.14](https://developer.android.com/jetpack/androidx/releases/compose-compiler#1.5.14)
  * [Runtime 1.6.7](https://developer.android.com/jetpack/androidx/releases/compose-runtime#1.6.7)
  * [UI 1.6.7](https://developer.android.com/jetpack/androidx/releases/compose-ui#1.6.7)
  * [Foundation 1.6.7](https://developer.android.com/jetpack/androidx/releases/compose-foundation#1.6.7)
  * [Material 1.6.7](https://developer.android.com/jetpack/androidx/releases/compose-material#1.6.7)
  * [Material3 1.2.1](https://developer.android.com/jetpack/androidx/releases/compose-material3#1.2.1)
* Lifecycle ライブラリ `org.jetbrains.androidx.lifecycle:lifecycle-*:2.8.0`。[Jetpack Lifecycle 2.8.0](https://developer.android.com/jetpack/androidx/releases/lifecycle#2.8.0) に基づいています。
* Navigation ライブラリ `org.jetbrains.androidx.navigation:navigation-*:2.7.0-alpha07`。[Jetpack Navigation 2.7.7](https://developer.android.com/jetpack/androidx/releases/navigation#2.7.7) に基づいています。

## 破壊的変更: 新しい Compose Compiler Gradle プラグイン {id="breaking-change-new-compose-compiler-gradle-plugin"}

Kotlin 2.0.0 以降、Compose Multiplatform には新しい Compose Compiler Gradle プラグイン（[`org.jetbrains.kotlin.plugin.compose`](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.compose)）が必要になります。

## プラットフォーム共通 {id="across-platforms"}

### リソース {id="resources"}

#### 安定版リソースライブラリ {id="stable-resource-library"}

[リソースライブラリ API](compose-multiplatform-resources.md) の大部分が安定版とみなされるようになりました。

#### Compose Multiplatform リソースによるマルチモジュールプロジェクトのサポート {id="support-for-multimodule-projects-with-compose-multiplatform-resources"}

Compose Multiplatform 1.6.10 以降、リソースを任意の Gradle モジュールおよびソースセットに配置できるようになり、リソースを含めたプロジェクトやライブラリの公開も可能になりました。

マルチモジュールサポートを有効にするには、プロジェクトを Kotlin バージョン 2.0.0 以降および Gradle 7.6 以降に更新してください。

#### マルチプラットフォームリソース用の設定 DSL {id="configuration-dsl-for-multiplatform-resources"}

プロジェクト内での `Res` クラスの生成を細かく調整できるようになりました。クラスのモダリティ（修飾子）や割り当てられるパッケージの変更、さらに生成条件（常に生成、生成しない、リソースライブラリへの明示的な依存関係がある場合のみ生成）の選択が可能です。

詳細については、[ドキュメントのセクション](compose-multiplatform-resources-usage.md#customizing-accessor-class-generation)を参照してください。

#### リソース URI を生成するパブリック関数 {id="public-function-for-generating-resource-uri"}

新しい `getUri()` 関数を使用すると、リソースのプラットフォーム依存の URI を外部ライブラリに渡して、ファイルに直接アクセスさせることができます。
詳細については、[ドキュメント](compose-multiplatform-resources-usage.md#accessing-multiplatform-resources-from-external-libraries)を参照してください。

#### 文字列リソースの複数形（Plurals） {id="plurals-for-string-resources"}

他のマルチプラットフォーム文字列リソースとともに、複数形（数量文字列／quantity strings）を定義できるようになりました。
詳細については、[ドキュメント](compose-multiplatform-resources-usage.md#plurals)を参照してください。

#### 3文字ロケールのサポート {id="support-three-letter-locales"}

[言語修飾子](compose-multiplatform-resources-setup.md#language-and-regional-qualifiers)がロケールの alpha-3（ISO 639-2）コードをサポートするようになりました。

#### 画像およびフォント用の実験的なバイト配列関数 {id="experimental-byte-array-functions-for-images-and-fonts"}

フォントや画像をバイト配列として取得できる 2 つの関数 `getDrawableResourceBytes()` と `getFontResourceBytes()` を試すことができます。
これらの関数は、サードパーティ製ライブラリからマルチプラットフォームリソースへのアクセスを支援することを目的としています。

詳細については、[プルリクエスト](https://github.com/JetBrains/compose-multiplatform/pull/4651)を参照してください。

### 実験的な Navigation ライブラリ {id="experimental-navigation-library"}

Jetpack Compose をベースにした共通の Navigation ライブラリが利用可能になりました。
詳細については、[ドキュメント](compose-navigation-routing.md)を参照してください。

このバージョンにおける主な制限事項:
* [ディープリンク](https://developer.android.com/guide/navigation/design/deep-link)（処理や遷移）はまだサポートされていません。
* [BackHandler](https://developer.android.com/develop/ui/compose/libraries#handling_the_system_back_button) 関数および[予測型「戻る」ジェスチャー](https://developer.android.com/guide/navigation/custom-back/predictive-back-gesture)は、Android でのみサポートされています。

### Lifecycle ライブラリ {id="lifecycle-library"}

Jetpack Lifecycle をベースにした共通の Lifecycle ライブラリが利用可能になりました。詳細については、[ドキュメント](compose-lifecycle.md)を参照してください。

このライブラリは主に共通の Navigation 機能をサポートするために導入されましたが、実験的なクロスプラットフォーム対応の `ViewModel` 実装も提供し、プロジェクトで実装可能な共通の `LifecycleOwner` インターフェースも含まれています。

Compose Multiplatform は一般的な `ViewModelStoreOwner` の実装も提供します。

### Kotlin 2.0.0 のサポート {id="support-for-kotlin-2-0-0"}

Kotlin 2.0.0 は、Compose Compiler 向けの新しい Gradle プラグインとともにリリースされました。
最新のコンパイラバージョンで Compose Multiplatform を使用するには、プロジェクト内のモジュールに [`org.jetbrains.kotlin.plugin.compose`](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.compose) プラグインを適用してください。

## デスクトップ {id="desktop"}

### BasicTextField2 の基本的なサポート {id="basic-support-of-basictextfield2"}

デスクトップターゲットにおいて、Compose コンポーネントである `BasicTextField2` が基本的なレベルでサポートされるようになりました。
プロジェクトでどうしても必要な場合やテスト用途で使用することはできますが、カバーされていないエッジケースが存在する可能性があることに注意してください。
たとえば、現在のところ `BasicTextField2` は IME イベントをサポートしていないため、中国語、日本語、韓国語の仮想キーボードを使用することはできません。

このコンポーネントの完全なサポートおよび他のプラットフォームへの対応は、Compose Multiplatform 1.7.0 リリースで予定されています。

### DialogWindow の alwaysOnTop フラグ {id="alwaysontop-flag-for-dialogwindow"}

ダイアログウィンドウが他のウィンドウの背面に隠れてしまうのを防ぐため、`DialogWindow` コンポーザブルで `alwaysOnTop` フラグを使用できるようになりました。

詳細については、[プルリクエスト](https://github.com/JetBrains/compose-multiplatform-core/pull/1120)を参照してください。

## iOS {id="ios"}

### アクセシビリティサポートの改善 {id="accessibility-support-improvements"}

このリリースでは以下の対応が行われました。

* ダイアログとポップアップがアクセシビリティ機能と適切に統合されました。
* `UIKitView` および `UIKitViewController` を使用して作成された相互運用ビューが、アクセシビリティサービスからアクセス可能になりました。
* `LiveRegion` セマンティクスがアクセシビリティ API でサポートされました。
* [アクセシビリティスクロール](https://github.com/JetBrains/compose-multiplatform-core/pull/1169)がサポートされました。
* `HapticFeedback` がサポートされました。

### iOS 17 以降での選択コンテナの拡大鏡 {id="selection-container-magnifier-for-ios-17-and-higher"}

iOS 上の Compose Multiplatform の選択コンテナが、ネイティブの拡大鏡ツールをエミュレートするようになりました。

![テキスト拡大鏡がアクティブな iPhone チャットアプリのスクリーンショット](compose-1610-ios-magnifier.png){width=390}

### Dialog のセンタリングにおけるソフトウェアキーボードのインセット対応 {id="software-keyboard-inset-for-dialog-centering"}

`Dialog` コンポーザブルの動作が Android と共通化されました。ソフトウェアキーボードが画面に表示された際、アプリケーションウィンドウの有効な高さを考慮してダイアログが中央に配置されます。
`DialogProperties.useSoftwareKeyboardInset` プロパティを使用して、この動作を無効にするオプションも用意されています。

## Web {id="web"}

### Kotlin/Wasm サポートが Alpha に {id="kotlin-wasm-support-in-alpha"}

実験的だった Compose Multiplatform for Web が Alpha 段階になりました:

* Web 機能の大部分は Compose Multiplatform for Desktop を反映しています。
* チームは Web プラットフォームの正式リリースに向けて注力しています。
* 次のステップとして、大部分のコンポーネントに対する徹底したブラウザ適合が行われます。

共通 UI コードを使用して Web アプリをセットアップし、実行する方法については、[最初のアプリ作成チュートリアル](quickstart.md)に従ってください。

### 基本的な IME キーボードのサポート {id="basic-ime-keyboard-support"}

Compose Multiplatform の Web ターゲットで、仮想（IME）キーボードが基本的にサポートされるようになりました。

## Gradle プラグイン {id="gradle-plugin"}

### macOS の最小バージョンの変更が可能に {id="possibility-to-modify-the-macos-minimum-version"}

以前のバージョンでは、Intel バージョンを含めずに macOS アプリを App Store にアップロードすることはできませんでした。
プラットフォーム固有の Compose Multiplatform オプションで、アプリの最小 macOS バージョンを設定できるようになりました:

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            macOS {
                minimumSystemVersion = "12.0"
            }
        }
    }
}
```

詳細については、[プルリクエスト](https://github.com/JetBrains/compose-multiplatform/pull/4271)を参照してください。

### ProGuard サポートによる Uber JAR 作成オプション {id="option-to-create-uber-jars-with-proguard-support"}

ProGuard の Gradle タスクを使用して、Uber JAR（アプリケーションとそのすべての依存関係の JAR をまとめた複合パッケージ）を作成できるようになりました。

詳細については、[縮小と難読化](compose-native-distribution.md#minification-and-obfuscation)のガイドを参照してください。

### 既知の問題: MissingResourceException {id="known-issue-missingresourceexception"}

Kotlin 1.9.x から 2.0.0 への切り替え（またはその逆）を行った後に、`org.jetbrains.compose.resources.MissingResourceException: Missing resource with path: ...` というエラーが発生する場合があります。
これを解決するには、プロジェクト内のすべての `build` ディレクトリを削除してください。
これには、プロジェクトのルートディレクトリおよびモジュールディレクトリにあるものが含まれます。