[//]: # (title: さまざまなプラットフォームにおけるデフォルトのUI挙動)

Compose Multiplatformは、さまざまなプラットフォーム上で可能な限り同様に動作するアプリを開発できるようにすることを目的としています。
このページでは、Compose Multiplatformを使用して複数のプラットフォーム向けに共通のUIコードを作成する際に想定される、
避けられない相違点や一時的な妥協点について説明します。

## プロジェクト構造 {id="project-structure"}

ターゲットとするプラットフォームに関係なく、各プラットフォームには専用のエントリーポイントが必要です。

* Androidの場合、それは共通コードのメインコンポーザブルを表示する役割を持つ `Activity` です。
* iOSアプリの場合、アプリを初期化する `@main` クラスまたは構造体です。
* JVMアプリの場合、共通のメインコンポーザブルを起動するアプリケーションを開始する `main()` 関数です。
* Kotlin/JSまたはKotlin/Wasmアプリの場合、共通コードのメインコンポーザブルをWebページにアタッチする `main()` 関数です。

アプリに必要な特定のプラットフォーム固有のAPIはマルチプラットフォームをサポートしていない場合があり、
その場合はプラットフォーム固有のソースセットでこれらのAPIの呼び出しを実装する必要があります。
実装する前に、利用可能なすべてのKotlin Multiplatformライブラリを包括的にカタログ化することを目的としたJetBrainsのプロジェクトである[klibs.io](https://klibs.io/)を確認してください。
ネットワークコード、データベース、コルーチンなど、すでに多くのライブラリが利用可能です。

## 入力方法 {id="input-methods"}

### ソフトウェアキーボード {id="software-keyboards"}

各プラットフォームでは、テキストフィールドがアクティブになったときのキーボードの表示方法を含め、ソフトウェアキーボードの処理方法が若干異なる場合があります。

Compose Multiplatformは[Composeのウィンドウインセットのアプローチ](https://developer.android.com/develop/ui/compose/system/insets)を採用しており、
[セーフエリア](https://developer.apple.com/documentation/UIKit/positioning-content-relative-to-the-safe-area)を考慮するためにiOS上でもそれを模倣しています。
実装によっては、iOSでソフトウェアキーボードの配置が若干異なる場合があります。
両方のプラットフォームでキーボードが重要なUI要素を覆い隠していないか、必ず確認してください。

### タッチとマウスのサポート {id="touch-and-mouse-support"}

現在のデスクトップ向け実装では、すべてのポインター操作がマウスジェスチャーとして解釈されるため、
マルチタッチジェスチャーはサポートされていません。
たとえば、一般的なピンチ操作によるズーム（pinch-to-zoom）ジェスチャーは2つのタッチを同時に処理する必要があるため、
デスクトップ向けのCompose Multiplatformでは実装できません。

## UIの挙動と外観 {id="ui-behavior-and-appearance"}

### プラットフォーム固有の機能 {id="platform-specific-functionality"}

一般的なUI要素の中にはCompose Multiplatformでカバーされておらず、フレームワークを使用してカスタマイズできないものもあります。
そのため、プラットフォームごとに異なる外観になることが予想されます。

ネイティブのポップアップビューはその一例です。
Compose Multiplatformのテキストフィールドでテキストを選択した際、**コピー**や**翻訳**などのデフォルトで提案されるアクションは、
アプリが実行されているプラットフォームに固有のものになります。

### スクロールの物理挙動 {id="scroll-physics"}

AndroidとiOSの場合、スクロールの感触は各プラットフォームに合わせられています。
デスクトップの場合、スクロールのサポートはマウスホイールに制限されます（[タッチとマウスのサポート](#touch-and-mouse-support)を参照）。

### 相互運用ビュー (Interop views) {id="interop-views"}

共通のコンポーザブル内にネイティブビューを埋め込みたい場合、あるいはその逆を行いたい場合は、
Compose Multiplatformがサポートするプラットフォーム固有のメカニズムを理解しておく必要があります。

iOS向けには、[SwiftUI](compose-swiftui-integration.md)および[UIKit](compose-uikit-integration.md)との相互運用コードに関する個別のガイドが用意されています。

デスクトップ向けには、Compose Multiplatformは[Swing相互運用性](compose-desktop-swing-interoperability.md)をサポートしています。

Web向けには、Compose Multiplatformは[HTML要素の埋め込み](whats-new-compose-190.md#new-api-for-embedding-html-content)および[WebGL相互運用性](compose-webgl-interop.md)をサポートしています。

### 戻るジェスチャー {id="back-gesture"}

Androidデバイスにはデフォルトで戻るジェスチャーのサポートがあり、すべての画面が何らかの形で**戻る**ボタンに反応します。

iOSではデフォルトの戻るジェスチャーはありませんが、ユーザーエクスペリエンスの期待に応えるために同様の機能を実装することが推奨されています。
iOS向けのCompose Multiplatformは、Androidの機能を模倣するためにデフォルトで戻るジェスチャーをサポートしています。

デスクトップでは、Compose Multiplatformは**Esc**キーをデフォルトの「戻る」トリガーとして使用します。

詳細については、[戻るジェスチャー](compose-navigation.md#back-gesture)のセクションを参照してください。

### テキスト {id="text"}

テキストに関しては、Compose Multiplatformは異なるプラットフォーム間でピクセルパーフェクトな一致を保証するものではありません。

* フォントを明示的に設定しない場合、各システムはテキストに異なるデフォルトフォントを割り当てます。
* 同じフォントであっても、各プラットフォーム固有の文字アンチエイリアス処理のメカニズムによって、目に見える違いが生じる可能性があります。

これはユーザーエクスペリエンスに大きな悪影響を与えるものではありません。むしろ、各プラットフォームで期待通りのデフォルトフォントが表示されます。
ただし、ピクセルの違いはスクリーンショットテストなどに影響を与える可能性があります。

<!-- this should be covered in benchmarking, not as a baseline Compose Multiplatform limitation 
### Initial performance {id="initial-performance"}

On iOS, you may notice a delay in the initial performance of individual screens compared to Android.
This can happen because Compose Multiplatform compiles UI shaders on demand.
So, if a particular shader is not cached yet, compiling it may delay rendering of a scene.

This issue affects only the first launch of each screen.
Once all necessary shaders are cached, subsequent launches are not delayed by compilation.
-->

## 開発者エクスペリエンス {id="developer-experience"}

### プレビュー {id="previews"}

_プレビュー（Previews）_は、`@Preview` でアノテーションが付けられたコンポーザブルのレイアウト表示であり、
IntelliJ IDEAやAndroid Studioで共有UIコードと並べてレンダリングできます。

プレビューを使用するには、明示的な依存関係を持つ特定のプロジェクト構成が必要です。
プロジェクトでプレビューを有効にする方法については、[Compose UIプレビュー](compose-previews.md)を参照してください。

### ホットリロード {id="hot-reload"}

_ホットリロード（Hot reload）_とは、追加の操作を必要とせずに、アプリがコードの変更をその場で即座に反映することを指します。
Compose Multiplatformでは、ホットリロード機能はJVM（デスクトップ）ターゲットでのみ利用可能です。
ただし、対象のプラットフォームに切り替えて微調整を行う前に、この機能を使用して問題を迅速にトラブルシューティングできます。

詳細については、[Compose Hot Reload](compose-hot-reload.md)の記事を参照してください。

## 次のステップ {id="what-s-next"}

以下のコンポーネントにおけるCompose Multiplatformの実装の詳細をご覧ください。
  * [リソース](compose-multiplatform-resources.md)
  * [ライフサイクル](compose-lifecycle.md)
  * [マルチプラットフォームViewModel](compose-viewmodel.md)
  * [ナビゲーションとルーティング](compose-navigation-routing.md)