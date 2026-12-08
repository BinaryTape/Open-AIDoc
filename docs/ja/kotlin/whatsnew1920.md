[//]: # (title: Kotlin 1.9.20 の新機能)

<web-summary>新しい言語機能、Kotlin Multiplatform、JVM、Native、JS、Wasm のアップデート、Gradle および Maven 向けビルドツールのサポートを網羅した Kotlin 1.9.20 リリースノートをご覧ください。</web-summary>

_[リリース日: 2023年11月1日](releases.md#release-history)_

Kotlin 1.9.20 リリースが公開されました。[すべてのターゲット向けの K2 コンパイラがベータ版（Beta）](#new-kotlin-k2-compiler-updates)となり、[Kotlin Multiplatform が安定版（Stable）](#kotlin-multiplatform-is-stable)になりました。さらに、以下のような主なハイライトがあります。

* [マルチプラットフォームプロジェクトのセットアップ用の新しいデフォルト階層テンプレート](#template-for-configuring-multiplatform-projects)
* [Kotlin Multiplatform における Gradle 設定キャッシュ（Configuration Cache）の完全サポート](#full-support-for-the-gradle-configuration-cache-in-kotlin-multiplatform)
* [Kotlin/Native でカスタムメモリアロケータがデフォルトで有効化](#custom-memory-allocator-enabled-by-default)
* [Kotlin/Native のガベージコレクタのパフォーマンス改善](#performance-improvements-for-the-garbage-collector)
* [Kotlin/Wasm の新しいターゲットおよび名称変更されたターゲット](#new-wasm-wasi-target-and-the-renaming-of-the-wasm-target-to-wasm-js)
* [Kotlin/Wasm の標準ライブラリにおける WASI API のサポート](#support-for-the-wasi-api-in-the-standard-library)

これらのアップデートの概要は、以下の動画でもご覧いただけます。

<video src="https://www.youtube.com/v/Ol_96CHKqg8" title="What's new in Kotlin 1.9.20"/>

> Kotlin のリリースサイクルの詳細については、[Kotlin のリリースプロセス](releases.md)を参照してください。
>
{style="tip"}

## IDE のサポート {id="ide-support"}

1.9.20 をサポートする Kotlin プラグインは以下で利用可能です。

| IDE            | サポートされるバージョン               |
|----------------|----------------------------------------|
| IntelliJ IDEA  | 2023.1.x, 2023.2.x, 2023.x             |
| Android Studio | Hedgehog (2023.1.1), Iguana (2023.2.1) |

> IntelliJ IDEA 2023.3.x および Android Studio Iguana (2023.2.1) Canary 15 以降、Kotlin プラグインは自動的に同梱・更新されます。プロジェクト内の Kotlin バージョンを更新するだけで使用できます。
>
{style="note"}

## 新しい Kotlin K2 コンパイラのアップデート {id="new-kotlin-k2-compiler-updates"}

JetBrains の Kotlin チームは、新しい K2 コンパイラの安定化を継続して進めています。このコンパイラは、大幅なパフォーマンスの向上、新機能開発の迅速化、Kotlin がサポートするすべてのプラットフォームの統一、そしてマルチプラットフォームプロジェクトにより優れたアーキテクチャをもたらします。

K2 は現在、すべてのターゲットで**ベータ版（Beta）**です。[リリースのブログ記事で詳細を読む](https://blog.jetbrains.com/kotlin/2023/11/kotlin-1-9-20-released/)

### Kotlin/Wasm のサポート {id="support-for-kotlin-wasm"}

本リリースより、Kotlin/Wasm が新しい K2 コンパイラをサポートします。[プロジェクトで有効にする方法を確認してください](#how-to-enable-the-kotlin-k2-compiler)。

### K2 による kapt コンパイラプラグインのプレビュー {id="preview-kapt-compiler-plugin-with-k2"}

> kapt コンパイラプラグインでの K2 サポートは[試験的（Experimental）](components-stability.md)です。オプトインが必要であり（詳細は下記を参照）、評価目的でのみ使用してください。
>
{style="warning"}

1.9.20 では、K2 コンパイラで [kapt コンパイラプラグイン](kapt.md) を試すことができます。プロジェクトで K2 コンパイラを使用するには、`gradle.properties` ファイルに以下のオプションを追加します。

```text
kotlin.experimental.tryK2=true
kapt.use.k2=true
```

あるいは、次の手順を実行して kapt 用の K2 を有効にすることもできます。
1. `build.gradle.kts` ファイルで、[言語バージョンを `2.0` に設定](gradle-compiler-options.md#example-of-setting-languageversion)します。
2. `gradle.properties` ファイルに `kapt.use.k2=true` を追加します。

K2 コンパイラで kapt を使用する際に問題が発生した場合は、[課題トラッカー](http://kotl.in/issue)に報告してください。

### Kotlin K2 コンパイラを有効にする方法 {id="how-to-enable-the-kotlin-k2-compiler"}

#### Gradle で K2 を有効にする {id="enable-k2-in-gradle"}

Kotlin K2 コンパイラを有効にしてテストするには、以下のコンパイラオプションを使用して新しい言語バージョンを指定します。

```bash
-language-version 2.0
```

`build.gradle.kts` ファイルで次のように指定できます。

```kotlin
kotlin {
    sourceSets.all {
        languageSettings {
            languageVersion = "2.0"
        }
    }
}
```

#### Maven で K2 を有効にする {id="enable-k2-in-maven"}

Kotlin K2 コンパイラを有効にしてテストするには、`pom.xml` ファイルの `<project/>` セクションを更新します。

```xml
<properties>
    <kotlin.compiler.languageVersion>2.0</kotlin.compiler.languageVersion>
</properties>
```

#### IntelliJ IDEA で K2 を有効にする {id="enable-k2-in-intellij-idea"}

IntelliJ IDEA で Kotlin K2 コンパイラを有効にしてテストするには、**Settings** | **Build, Execution, Deployment** | **Compiler** | **Kotlin Compiler** に移動し、**Language Version** フィールドを `2.0 (experimental)` に更新します。

### 新しい K2 コンパイラに関するフィードバックのお願い {id="leave-your-feedback-on-the-new-k2-compiler"}

皆様からのフィードバックをお待ちしております。

* Kotlin Slack で K2 の開発者に直接フィードバックを提供してください – [招待を受け取る](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)、そして [#k2-early-adopters](https://kotlinlang.slack.com/archives/C03PK0PE257) チャンネルに参加してください。
* 新しい K2 コンパイラで発生した問題は、[弊社の課題トラッカー](https://kotl.in/issue)に報告してください。
* [使用統計情報の送信（Send usage statistics）オプションを有効](https://www.jetbrains.com/help/idea/settings-usage-statistics.html)にして、JetBrains が K2 の使用に関する匿名データを収集できるようにご協力ください。

## Kotlin/JVM {id="kotlin-jvm"}

バージョン 1.9.20 より、コンパイラは Java 21 バイトコードを含むクラスを生成できるようになりました。

## Kotlin/Native {id="kotlin-native"}

Kotlin 1.9.20 には、新しいメモリアロケータがデフォルトで有効になった安定版のメモリマネージャー、ガベージコレクタのパフォーマンス向上、その他のアップデートが含まれています。

* [カスタムメモリアロケータがデフォルトで有効化](#custom-memory-allocator-enabled-by-default)
* [ガベージコレクタのパフォーマンス改善](#performance-improvements-for-the-garbage-collector)
* [`klib` アーティファクトのインクリメンタルコンパイル](#incremental-compilation-of-klib-artifacts)
* [ライブラリのリンケージ問題の管理](#managing-library-linkage-issues)
* [クラスコンストラクタ呼び出し時のコンパニオンオブジェクトの初期化](#companion-object-initialization-on-class-constructor-calls)
* [すべての cinterop 宣言に対するオプトインの義務化](#opt-in-requirement-for-all-cinterop-declarations)
* [リンカーエラー用のカスタムメッセージ](#custom-message-for-linker-errors)
* [レガシーメモリマネージャーの削除](#removal-of-the-legacy-memory-manager)
* [ターゲットティア（Target Tiers）ポリシーの変更](#change-to-our-target-tiers-policy)

### カスタムメモリアロケータがデフォルトで有効化 {id="custom-memory-allocator-enabled-by-default"}

Kotlin 1.9.20 では、新しいメモリアロケータがデフォルトで有効になっています。これは、ガベージコレクションをより効率的にし、[Kotlin/Native メモリマネージャー](native-memory-manager.md)のランタイムパフォーマンスを向上させるため、従来のデフォルトアロケータであった `mimalloc` を置き換える目的で設計されました。

新しいカスタムアロケータは、システムメモリをページに分割し、連続した順序で独立したスイープ（Sweeping）を行えるようにします。各割り当てはページ内のメモリブロックとなり、ページがブロックサイズを追跡します。さまざまな割り当てサイズに最適化された異なるページタイプが存在します。メモリブロックが連続して配置されているため、割り当てられたすべてのブロックを効率的に反復処理できます。

スレッドがメモリを割り当てる際、割り当てサイズに基づいて適切なページを検索します。スレッドはサイズカテゴリごとにページのセットを保持します。通常、特定のサイズの現在のページで割り当てを賄うことができます。賄えない場合、スレッドは共有割り当てスペースに別のページを要求します。このページはすでに利用可能である場合もあれば、スイープが必要な場合、あるいは新しく作成する必要がある場合もあります。

新しいアロケータは複数の独立した割り当てスペースを同時に持つことができるため、Kotlin チームはパフォーマンスをさらに向上させるためにさまざまなページレイアウトを実験できるようになります。

#### カスタムメモリアロケータを有効にする方法 {id="how-to-enable-the-custom-memory-allocator"}

Kotlin 1.9.20 以降、新しいメモリアロケータがデフォルトになります。追加の設定は必要ありません。

メモリ消費量が多い場合は、Gradle ビルドスクリプトで `-Xallocator=mimalloc` または `-Xallocator=std` を指定して、`mimalloc` またはシステムアロケータに戻すことができます。新しいメモリアロケータの改善に役立てるため、そのような問題が発生した場合は [YouTrack](https://kotl.in/issue) に報告してください。

新しいアロケータ設計の技術的な詳細については、こちらの [README](https://github.com/JetBrains/kotlin/blob/master/kotlin-native/runtime/src/alloc/custom/README.md) を参照してください。

### ガベージコレクタのパフォーマンス改善 {id="performance-improvements-for-the-garbage-collector"}

Kotlin チームは、新しい Kotlin/Native メモリマネージャーのパフォーマンスと安定性の向上を継続しています。本リリースでは、ガベージコレクタ（GC）に多くの重要な変更が加えられました。1.9.20 のハイライトは以下のとおりです。

* [](#full-parallel-mark-to-reduce-the-pause-time-for-the-gc)
* [](#tracking-memory-in-big-chunks-to-improve-the-allocation-performance)

#### GC の一時停止時間を短縮する完全な並列マーク（Full parallel mark） {id="full-parallel-mark-to-reduce-the-pause-time-for-the-gc"}

以前は、デフォルトのガベージコレクタは部分的な並列マークのみを実行していました。ミューテータスレッド（mutator thread）が一時停止されると、スレッドローカル変数やコールスタックなど、自身のリソース（ルート）から GC の開始をマークしていました。その間、独立した GC スレッドが、グローバルルートや、ネイティブコードをアクティブに実行していて一時停止していないすべてのミューテータのルートからのマーク処理を担当していました。

このアプローチは、グローバルオブジェクトの数が限られており、ミューテータスレッドが Kotlin コードを実行する実行可能（runnable）状態でかなりの時間を費やす場合にはうまく機能しました。しかし、一般的な iOS アプリケーションではそうではありません。

現在、GC は一時停止したミューテータ、GC スレッド、およびオプションのマーカースレッドを組み合わせてマークキューを処理する「完全な並列マーク」を使用しています。デフォルトでは、マーク処理は以下によって実行されます。

* 一時停止したミューテータ。自身のルートを処理した後にコードをアクティブに実行しないままアイドル状態になるのではなく、マーク処理全体に貢献します。
* GC スレッド。これにより、少なくとも1つのスレッドが確実にマーク処理を実行します。

この新しいアプローチによりマーク処理がより効率的になり、GC の一時停止時間が短縮されます。

#### 割り当てパフォーマンス向上のための大きなチャンク単位でのメモリ追跡 {id="tracking-memory-in-big-chunks-to-improve-the-allocation-performance"}

以前は、GC スケジューラが各オブジェクトの割り当てを個別に追跡していました。しかし、新しいデフォルトのカスタムアロケータも `mimalloc` メモリアロケータも、オブジェクトごとに個別のストレージを割り当てるわけではなく、複数のオブジェクトに対して一度に大きな領域を割り当てます。

Kotlin 1.9.20 では、GC は個々のオブジェクトではなく領域を追跡します。これにより、割り当てごとに実行されるタスク数が削減され、小さなオブジェクトの割り当てが高速化されるため、ガベージコレクタのメモリ使用量を最小限に抑えることができます。

### klib アーティファクトのインクリメンタルコンパイル {id="incremental-compilation-of-klib-artifacts"}

> この機能は[試験的（Experimental）](components-stability.md#stability-levels-explained)です。いつでも廃止または変更される可能性があります。オプトインが必要です（詳細は下記を参照）。評価目的でのみ使用してください。[YouTrack](https://kotl.in/issue) へのフィードバックをお待ちしております。
>
{style="warning"}

Kotlin 1.9.20 では、Kotlin/Native 向けの新しいコンパイル時間最適化が導入されました。`klib` アーティファクトからネイティブコードへのコンパイルが部分的にインクリメンタル（差分ビルド）になりました。

Kotlin ソースコードをデバッグモードでネイティブバイナリにコンパイルする場合、コンパイルは2つの段階を経ます。

1. ソースコードが `klib` アーティファクトにコンパイルされます。
2. `klib` アーティファクトが依存関係とともにバイナリにコンパイルされます。

第2段階でのコンパイル時間を最適化するため、開発チームは依存関係用のコンパイラキャッシュをすでに実装しています。これらはネイティブコードに一度だけコンパイルされ、バイナリがコンパイルされるたびにその結果が再利用されます。しかし、プロジェクトのソースからビルドされた `klib` アーティファクトは、プロジェクトに変更があるたびに常にネイティブコードへと完全に再コンパイルされていました。

新しいインクリメンタルコンパイルでは、プロジェクトモジュールの変更によってソースコードから `klib` アーティファクトへの部分的な再コンパイルしか発生しない場合、バイナリへの再コンパイルも `klib` の一部のみにとどまります。

インクリメンタルコンパイルを有効にするには、`gradle.properties` ファイルに以下のオプションを追加します。

```none
kotlin.incremental.native=true
```

問題が発生した場合は、[YouTrack](https://kotl.in/issue) にご報告ください。

### ライブラリのリンケージ問題の管理 {id="managing-library-linkage-issues"}

本リリースでは、Kotlin ライブラリにおけるリンケージ（linkage）問題を Kotlin/Native コンパイラが処理する方法が改善されました。エラーメッセージにハッシュの代わりにシグネチャ名が使用されるようになり、宣言が読みやすくなったため、問題の発見と修正が容易になりました。以下はエラーの例です。

```text
No function found for symbol 'org.samples/MyClass.removedFunction|removedFunction(kotlin.Int;kotlin.String){}[0]'
```
Kotlin/Native コンパイラは、サードパーティの Kotlin ライブラリ間のリンケージ問題を検出し、実行時にエラーを報告します。あるサードパーティ Kotlin ライブラリの作者が、別のサードパーティ Kotlin ライブラリが利用している実験的 API に互換性のない変更を加えた場合、このような問題に遭遇することがあります。

Kotlin 1.9.20 以降、コンパイラはデフォルトでサイレントモードでリンケージ問題を検出します。プロジェクト内でこの設定を調整できます。

* これらの問題をコンパイルログに記録したい場合は、コンパイラオプション `-Xpartial-linkage-loglevel=WARNING` で警告を有効にします。
* `-Xpartial-linkage-loglevel=ERROR` を使用して、報告される警告の重大度をコンパイルエラーに引き上げることも可能です。この場合、コンパイルは失敗し、すべてのエラーがコンパイルログに出力されます。リンケージ問題をより詳細に調査したい場合にこのオプションを使用してください。

```kotlin
// Gradle ビルドファイルでコンパイラオプションを渡す例：
kotlin {
    macosX64("native") {
        binaries.executable()

        compilations.configureEach {
            compilerOptions.configure {
                // リンケージ問題を警告として報告する場合：
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=WARNING")

                // リンケージの警告をエラーに引き上げる場合：
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=ERROR")
            }
        }
    }
}
```

この機能で予期しない問題が発生した場合は、コンパイラオプション `-Xpartial-linkage=disable` でいつでも無効化（オプトアウト）できます。そのような事例がありましたら、ぜひ[弊社の課題トラッカー](https://kotl.in/issue)にご報告ください。

### クラスコンストラクタ呼び出し時のコンパニオンオブジェクトの初期化 {id="companion-object-initialization-on-class-constructor-calls"}

Kotlin 1.9.20 以降、Kotlin/Native バックエンドはクラスコンストラクタ内でコンパニオンオブジェクトの静的初期化子を呼び出します。

```kotlin
class Greeting {
    companion object {
        init {
            print("Hello, Kotlin!") 
        }
    }
}

fun main() {
    val start = Greeting() // "Hello, Kotlin!" を出力
}
```

この動作は Kotlin/JVM と統一されたものになりました。Kotlin/JVM では、Java の静的初期化子のセマンティクスに準拠して、対応するクラスがロード（解決）されたときにコンパニオンオブジェクトが初期化されます。

この機能の実装がプラットフォーム間でより一貫したものになったため、Kotlin Multiplatform プロジェクトでのコード共有がより容易になります。

### すべての cinterop 宣言に対するオプトインの義務化 {id="opt-in-requirement-for-all-cinterop-declarations"}

Kotlin 1.9.20 以降、libcurl や libxml などの C および Objective-C ライブラリから `cinterop` ツールによって生成されたすべての Kotlin 宣言に、`@ExperimentalForeignApi` のマークが付けられるようになりました。オプトインアノテーションがない場合、コードはコンパイルされません。

この要件は、C および Objective-C ライブラリのインポートが[実験的（Experimental）](components-stability.md#stability-levels-explained)ステータスであることを反映しています。プロジェクト内の特定領域のみにその使用を限定することをお勧めします。そうすることで、将来インポート機能の安定化に着手した際の移行が容易になります。

> Kotlin/Native に同梱されているネイティブプラットフォームライブラリ（Foundation、UIKit、POSIX など）については、一部の API のみ `@ExperimentalForeignApi` によるオプトインが必要です。その場合、オプトインを要求する警告が表示されます。
>
{style="note"}

### リンカーエラー用のカスタムメッセージ {id="custom-message-for-linker-errors"}

ライブラリ作者は、カスタムメッセージを使用して利用者がリンカーエラーを解決できるよう手助けできるようになりました。

Kotlin ライブラリが C または Objective-C ライブラリに依存している場合（例: [CocoaPods の統合](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)を使用している場合）、そのライブラリの利用者はマシン上にローカルで依存ライブラリを持っているか、プロジェクトのビルドスクリプトで明示的に設定する必要があります。そうでない場合、ユーザーにはわかりにくい「Framework not found」というメッセージが表示されていました。

コンパイル失敗時のメッセージに、具体的な指示やリンクを提供できるようになりました。これを行うには、`cinterop` に `-Xuser-setup-hint` コンパイラオプションを渡すか、`.def` ファイルに `userSetupHint=message` プロパティを追加します。

### レガシーメモリマネージャーの削除 {id="removal-of-the-legacy-memory-manager"}

[新しいメモリマネージャー](native-memory-manager.md)は Kotlin 1.6.20 で導入され、1.7.20 でデフォルトとなりました。それ以降もさらなるアップデートとパフォーマンス改善が重ねられ、安定版（Stable）となっています。

非推奨サイクルを完了し、レガシーメモリマネージャーを削除する時期が来ました。まだ使用している場合は、`gradle.properties` から `kotlin.native.binary.memoryModel=strict` オプションを削除し、[移行ガイド](native-migration-guide.md)に従って必要な変更を行ってください。

### ターゲットティア（Target Tiers）ポリシーの変更 {id="change-to-our-target-tiers-policy"}

[Tier 1 サポート](native-target-support.md#tier-1)の要件を引き上げることを決定しました。Kotlin チームは、Tier 1 の対象となるターゲットに対して、コンパイラリリース間でのソースおよびバイナリの後方互換性を提供することをお約束します。また、コンパイルと実行が可能であることを保証するため、CI ツールで定期的にテストされる必要があります。現在、Tier 1 には macOS ホスト向けの以下のターゲットが含まれます。

* `macosX64`
* `macosArm64`
* `iosSimulatorArm64`
* `iosX64`

Kotlin 1.9.20 では、以前から非推奨とされていた以下のターゲットも多数削除されました。

* `iosArm32`
* `watchosX86`
* `wasm32`
* `mingwX86`
* `linuxMips32`
* `linuxMipsel32`

現在[サポートされているターゲット](native-target-support.md)の全リストをご確認ください。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 1.9.20 では Kotlin Multiplatform の安定化に焦点を当てており、新しいプロジェクトウィザードやその他の注目すべき機能により、開発者体験を向上させる新たな一歩を踏み出しています。

* [Kotlin Multiplatform が安定版（Stable）に](#kotlin-multiplatform-is-stable)
* [マルチプラットフォームプロジェクトを設定するためのテンプレート](#template-for-configuring-multiplatform-projects)
* [新しいプロジェクトウィザード](#new-project-wizard)
* [Gradle 設定キャッシュの完全サポート](#full-support-for-the-gradle-configuration-cache-in-kotlin-multiplatform)
* [Gradle における新しい標準ライブラリバージョンの設定の容易化](#easier-configuration-of-new-standard-library-versions-in-gradle)
* [サードパーティ cinterop ライブラリのデフォルトサポート](#default-support-for-third-party-cinterop-libraries)
* [Compose Multiplatform プロジェクトにおける Kotlin/Native コンパイルキャッシュのサポート](#support-for-kotlin-native-compilation-caches-in-compose-multiplatform-projects)
* [互換性ガイドライン](#compatibility-guidelines)

### Kotlin Multiplatform が安定版（Stable）に {id="kotlin-multiplatform-is-stable"}

1.9.20 リリースは、Kotlin の進化における重要な節目となります。[Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) がついに安定版（Stable）となりました。これは、この技術をプロジェクトで安全に使用でき、本番環境（プロダクション）への導入準備が 100% 整ったことを意味します。また、Kotlin Multiplatform の今後の開発が弊社の厳格な[後方互換性ルール](https://kotlinfoundation.org/language-committee-guidelines/)に従って継続されることも意味します。

なお、Kotlin Multiplatform の一部の高度な機能は現在も進化を続けています。それらを使用する際には、使用中の機能の現在の安定性ステータスを説明する警告が表示されます。IntelliJ IDEA で実験的な機能を使用する前に、**Settings** | **Advanced Settings** | **Kotlin** | **Experimental Multiplatform** で明示的に有効にする必要があります。

* Kotlin Multiplatform の安定化と今後の計画について詳しく知るには、[Kotlin ブログ](https://blog.jetbrains.com/kotlin/2023/11/kotlin-multiplatform-stable/)をご覧ください。
* 安定化に向けてどのような重要な変更が行われたかについては、[Multiplatform 互換性ガイド](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html)をご確認ください。
* Kotlin Multiplatform の重要な構成要素であり、本リリースで部分的に安定化された [expected および actual 宣言のメカニズム](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)についてお読みください。

### マルチプラットフォームプロジェクトを設定するためのテンプレート {id="template-for-configuring-multiplatform-projects"}

Kotlin 1.9.20 以降、Kotlin Gradle プラグインは一般的なマルチプラットフォームのシナリオ向けに共有ソースセットを自動的に作成します。プロジェクトのセットアップがそれに該当する場合、ソースセットの階層を手動で設定する必要はありません。プロジェクトに必要なターゲットを明示的に指定するだけで済みます。

Kotlin Gradle プラグインの新機能である「デフォルト階層テンプレート」のおかげで、セットアップがより簡単になりました。これは、プラグインに組み込まれたソースセット階層の事前定義テンプレートです。宣言したターゲットに対して Kotlin が自動的に作成する中間ソースセットが含まれています。[テンプレートの全体を見る](#see-the-full-hierarchy-template)。

#### プロジェクトの作成がより簡単に {id="create-your-project-easier"}

Apple シリコンの MacBook 上で開発され、Android と iPhone デバイスの両方をターゲットとするマルチプラットフォームプロジェクトを考えてみましょう。Kotlin のバージョン間でこのプロジェクトのセットアップがどう変わるかを比較してください。

<table>
   <tr>
       <td>Kotlin 1.9.0 以前（標準的なセットアップ）</td>
       <td>Kotlin 1.9.20</td>
   </tr>
   <tr>
<td>

```kotlin
kotlin {
    androidTarget()
    iosArm64()
    iosSimulatorArm64()

    sourceSets {
        val commonMain by getting

        val iosMain by creating {
            dependsOn(commonMain)
        }

        val iosArm64Main by getting {
            dependsOn(iosMain)
        }

        val iosSimulatorArm64Main by getting {
            dependsOn(iosMain)
        }
    }
}
```

</td>
<td>

```kotlin
kotlin {
    androidTarget()
    iosArm64()
    iosSimulatorArm64()

    // iosMain ソースセットは自動的に作成されます
}
```

</td>
</tr>
</table>

デフォルト階層テンプレートを使用することで、プロジェクトのセットアップに必要なボイラープレートコードが大幅に削減される点にご注目ください。

コード内で `androidTarget`、`iosArm64`、`iosSimulatorArm64` ターゲットを宣言すると、Kotlin Gradle プラグインがテンプレートから適切な共有ソースセットを見つけて自動的に作成します。結果として得られる階層は次のようになります。

![使用中のデフォルトターゲット階層の例](default-hierarchy-example.svg){thumbnail="true" width="350" thumbnail-same-file="true"}

緑色のソースセットが実際に作成されてプロジェクトに含まれるもので、デフォルトテンプレートの灰色のものは無視されます。

#### ソースセットの補完機能を使用する {id="use-completion-for-source-sets"}

作成されたプロジェクト構造での作業を容易にするため、IntelliJ IDEA ではデフォルト階層テンプレートで作成されたソースセットの補完候補が表示されるようになりました。

<img src="multiplatform-hierarchy-completion.animated.gif" alt="ソースセット名の IDE 補完" width="350" preview-src="multiplatform-hierarchy-completion.png"/>

また、対応するターゲットを宣言していないために存在しないソースセットにアクセスしようとした場合、Kotlin は警告を表示します。以下の例では、JVM ターゲットが存在しません（`androidTarget` のみであり、同じではありません）。ここで `jvmMain` ソースセットを使用しようとするとどうなるか見てみましょう。

```kotlin
kotlin {
    androidTarget()
    iosArm64()
    iosSimulatorArm64()

    sourceSets {
        jvmMain {
        }
    }
}
```

この場合、Kotlin はビルドログに警告を出力します。

```none
w: Accessed 'source set jvmMain' without registering the jvm target:
  kotlin {
      jvm() /* <- register the 'jvm' target */

      sourceSets.jvmMain.dependencies {

      }
  }
```

#### ターゲット階層のセットアップ {id="set-up-the-target-hierarchy"}

Kotlin 1.9.20 以降、デフォルト階層テンプレートは自動的に有効になります。ほとんどの場合、追加の設定は必要ありません。

ただし、1.9.20 より前に作成された既存のプロジェクトを移行する場合、以前に `dependsOn()` の呼び出しで手動で中間ソースセットを導入していたと、警告が発生することがあります。この問題を解決するには、以下の操作を行ってください。

* 中間ソースセットが現在デフォルト階層テンプレートでカバーされている場合は、手動の `dependsOn()` 呼び出しおよび `by creating` 構文で作成されたソースセットをすべて削除します。

  すべてのデフォルトソースセットのリストを確認するには、[階層テンプレートの全体](#see-the-full-hierarchy-template)を参照してください。

* デフォルト階層テンプレートが提供していない追加のソースセット（macOS と JVM ターゲット間でコードを共有するソースセットなど）が必要な場合は、`applyDefaultHierarchyTemplate()` で明示的にテンプレートを再適用し、通常どおり `dependsOn()` で追加のソースセットを手動構成して階層を調整します。

  ```kotlin
  kotlin {
      jvm()
      macosArm64()
      iosArm64()
      iosSimulatorArm64()

      // デフォルト階層を明示的に適用します。これにより、例えば iosMain ソースセットが作成されます：
      applyDefaultHierarchyTemplate()

      sourceSets {
          // 追加の jvmAndMacos ソースセットを作成
          val jvmAndMacos by creating {
              dependsOn(commonMain.get())
          }

          macosArm64Main.get().dependsOn(jvmAndMacos)
          jvmMain.get().dependsOn(jvmAndMacos)
      }
  }
  ```

* テンプレートによって生成される名前とまったく同じ名前のソースセットがプロジェクトに既に存在し、それらが異なるターゲットセット間で共有されている場合、現時点ではテンプレートのソースセット間のデフォルトの `dependsOn` 関係を変更する方法はありません。

  ここでの選択肢の1つは、目的に合った別のソースセットをデフォルト階層テンプレートから見つけるか、手動で作成することです。もう1つの選択肢は、テンプレートを完全に無効化（オプトアウト）することです。

  無効化するには、`gradle.properties` に `kotlin.mpp.applyDefaultHierarchyTemplate=false` を追加し、他のすべてのソースセットを手動で設定します。

  このようなケースでのセットアッププロセスを簡素化するため、独自の階層テンプレートを作成するための API の開発を現在進めています。

#### 階層テンプレートの全体を見る {initial-collapse-state="collapsed" collapsible="true" id="see-the-full-hierarchy-template"}

プロジェクトがコンパイル対象とするターゲットを宣言すると、プラグインはそれに応じてテンプレートから共有ソースセットを選択し、プロジェクト内に作成します。

![デフォルト階層テンプレート](full-template-hierarchy.svg)

> この例はプロジェクトのプロダクション（本番コード）部分のみを示しており、`Main` サフィックスを省略しています（例: `commonMain` の代わりに `common` を使用）。ただし、`*Test` ソースについてもすべて同様に動作します。
>
{style="tip"}

### 新しいプロジェクトウィザード {id="new-project-wizard"}

JetBrains チームは、クロスプラットフォームプロジェクトを作成するための新しい方法として、[Kotlin Multiplatform Web ウィザード](https://kmp.jetbrains.com)を導入しました。

この新しい Kotlin Multiplatform ウィザードの初期実装は、最も一般的な Kotlin Multiplatform のユースケースをカバーしています。以前のプロジェクトテンプレートに関するすべてのフィードバックを取り入れ、アーキテクチャを可能な限り堅牢かつ信頼性の高いものにしています。

新しいウィザードは分散アーキテクチャを備えており、統一されたバックエンドと異なるフロントエンドを持つことができます。Web バージョンはその第一歩です。将来的には IDE バージョンの実装とコマンドラインツールの作成の両方を検討しています。Web 上では常に最新バージョンのウィザードを利用できますが、IDE では次のリリースを待つ必要があります。

新しいウィザードを使用すれば、プロジェクトのセットアップはこれまで以上に簡単です。モバイル、サーバー、デスクトップ開発用のターゲットプラットフォームを選択することで、ニーズに合わせてプロジェクトをカスタマイズできます。今後のリリースでは Web 開発も追加する予定です。

<img src="multiplatform-web-wizard.png" alt="Multiplatform Web ウィザード" width="400"/>

新しいプロジェクトウィザードは、Kotlin を使用してクロスプラットフォームプロジェクトを作成するための推奨される方法になりました。1.9.20 以降、Kotlin プラグインは IntelliJ IDEA 内で **Kotlin Multiplatform** プロジェクトウィザードを提供しなくなりました。

新しいウィザードが初期セットアップをスムーズに案内し、導入プロセスを大幅に効率化します。問題が発生した場合は、ウィザードの使い勝手向上のため、ぜひ [YouTrack](https://kotl.in/issue) にご報告ください。

<a href="https://kmp.jetbrains.com">
   <img src="multiplatform-create-project-button.png" alt="プロジェクトを作成" style="block"/>
</a>

### Kotlin Multiplatform における Gradle 設定キャッシュの完全サポート {id="full-support-for-the-gradle-configuration-cache-in-kotlin-multiplatform"}

以前、Kotlin マルチプラットフォームライブラリ向けに利用可能だった Gradle 設定キャッシュ（Configuration Cache）の[プレビュー](whatsnew19.md#preview-of-the-gradle-configuration-cache)を導入しました。1.9.20 では、Kotlin Multiplatform プラグインがさらに一歩前進しました。

[Kotlin CocoaPods Gradle プラグイン](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-dsl-reference.html)に加え、`embedAndSignAppleFrameworkForXcode` のように Xcode のビルドに必要な統合タスクでも、Gradle 設定キャッシュがサポートされるようになりました。

これにより、すべてのマルチプラットフォームプロジェクトでビルド時間の短縮という恩恵を受けられるようになりました。Gradle 設定キャッシュは、以降のビルドで設定フェーズの結果を再利用することで、ビルドプロセスを高速化します。詳細およびセットアップ手順については、[Gradle のドキュメント](https://docs.gradle.org/current/userguide/configuration_cache.html#config_cache:usage)を参照してください。

### Gradle における新しい標準ライブラリバージョンの設定の容易化 {id="easier-configuration-of-new-standard-library-versions-in-gradle"}

マルチプラットフォームプロジェクトを作成すると、各ソースセットに標準ライブラリ（`stdlib`）への依存関係が自動的に追加されます。これが、マルチプラットフォームプロジェクトを始める最も簡単な方法です。

以前は、標準ライブラリへの依存関係を手動で構成する場合、ソースセットごとに個別に設定する必要がありました。`kotlin-stdlib:1.9.20` 以降は、ルートの `commonMain` ソースセットで**一度だけ**依存関係を設定するだけで済みます。

<table>
   <tr>
       <td>標準ライブラリ バージョン 1.9.10 以前</td>
       <td>標準ライブラリ バージョン 1.9.20</td>
   </tr>
   <tr>
<td>

```kotlin
kotlin {
    sourceSets {
        // common ソースセット用
        val commonMain by getting {
            dependencies {
                implementation("org.jetbrains.kotlin:kotlin-stdlib-common:1.9.10")
            }
        }

        // JVM ソースセット用
        val jvmMain by getting {
            dependencies {
                implementation("org.jetbrains.kotlin:kotlin-stdlib:1.9.10")
            }
        }

        // JS ソースセット用
        val jsMain by getting {
            dependencies {
                implementation("org.jetbrains.kotlin:kotlin-stdlib-js:1.9.10")
            }
        }
    }
}
```

</td>
<td>

```kotlin
kotlin {
    sourceSets {
        commonMain {
            dependencies {
                implementation("org.jetbrains.kotlin:kotlin-stdlib:1.9.20")
            }
        }
    }
}
```

</td>
</tr>
</table>

この変更は、標準ライブラリの Gradle メタデータに新しい情報を含めることによって実現されました。これにより、Gradle は他のソースセットに対しても適切な標準ライブラリアーティファクトを自動的に解決できるようになります。

### サードパーティ cinterop ライブラリのデフォルトサポート {id="default-support-for-third-party-cinterop-libraries"}

Kotlin 1.9.20 では、[Kotlin CocoaPods Gradle](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html) プラグインが適用されているプロジェクトにおいて、すべての cinterop 依存関係がデフォルトでサポート（オプトインによるサポートではなく）されるようになりました。

これにより、プラットフォーム固有の依存関係に制限されることなく、より多くのネイティブコードを共有できるようになります。例えば、`iosMain` 共有ソースセットに [Pod ライブラリへの依存関係](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-libraries.html)を追加できます。

以前は、これは Kotlin/Native ディストリビューションに同梱されている[プラットフォーム固有のライブラリ](native-platform-libs.md)（Foundation、UIKit、POSIX など）でのみ機能していました。すべてのサードパーティ Pod ライブラリが、デフォルトで共有ソースセットで利用できるようになりました。それらをサポートするために個別の Gradle プロパティを指定する必要はもうありません。

### Compose Multiplatform プロジェクトにおける Kotlin/Native コンパイルキャッシュのサポート {id="support-for-kotlin-native-compilation-caches-in-compose-multiplatform-projects"}

本リリースでは、主に iOS 向けの Compose Multiplatform プロジェクトに影響を与えていた Compose Multiplatform コンパイラプラグインとの互換性の問題が解決されました。

この問題を回避するために、従来は `kotlin.native.cacheKind=none` Gradle プロパティを使用してキャッシュを無効にする必要がありました。しかし、この回避策にはパフォーマンスの代償が伴いました。Kotlin/Native コンパイラでキャッシュが機能しないため、コンパイル時間が長くなっていたのです。

問題が修正されたため、`gradle.properties` ファイルから `kotlin.native.cacheKind=none` を削除し、Compose Multiplatform プロジェクトで改善されたコンパイル時間を享受できます。

コンパイル時間を改善するためのヒントについては、[Kotlin/Native のドキュメント](native-improving-compilation-time.md)を参照してください。

### 互換性ガイドライン {id="compatibility-guidelines"}

プロジェクトを設定する際は、利用可能な Gradle、Xcode、および Android Gradle プラグイン（AGP）のバージョンに対する Kotlin Multiplatform Gradle プラグインの互換性を確認してください。

| Kotlin Multiplatform Gradle プラグイン | Gradle | Android Gradle プラグイン | Xcode |
|---------------------------|------|----|----|
| 1.9.20        | 7.5 以降 | 7.4.2–8.2 | 15.0。詳細は下記を参照 |

本リリース時点で推奨される Xcode のバージョンは 15.0 です。Xcode 15.0 に同梱されているライブラリは完全にサポートされており、Kotlin コードのどこからでもアクセスできます。

ただし、大半のケースでは Xcode 14.3 でも引き続き動作するはずです。ローカルマシンでバージョン 14.3 を使用している場合、Xcode 15 に同梱されているライブラリは可視（visible）ではあるもののアクセスできない点にご留意ください。

## Kotlin/Wasm {id="kotlin-wasm"}

1.9.20 では、Kotlin Wasm の安定性が[アルファ（Alpha）レベル](components-stability.md)に到達しました。

* [Wasm GC フェーズ4および最終オペコードとの互換性](#compatibility-with-wasm-gc-phase-4-and-final-opcodes)
* [新しい `wasm-wasi` ターゲット、および `wasm` ターゲットから `wasm-js` への名称変更](#new-wasm-wasi-target-and-the-renaming-of-the-wasm-target-to-wasm-js)
* [標準ライブラリにおける WASI API のサポート](#support-for-the-wasi-api-in-the-standard-library)
* [Kotlin/Wasm API の改善](#kotlin-wasm-api-improvements)

> Kotlin Wasm は[アルファ（Alpha）](components-stability.md)段階です。いつでも変更される可能性があります。評価目的でのみ使用してください。
>
> [YouTrack](https://kotl.in/issue) へのフィードバックをお待ちしております。
>
{style="note"}

### Wasm GC フェーズ4および最終オペコードとの互換性 {id="compatibility-with-wasm-gc-phase-4-and-final-opcodes"}

Wasm GC は最終フェーズへと移行しており、バイナリ表現で使用される定数値であるオペコード（opcode）の更新が必要です。Kotlin 1.9.20 は最新のオペコードをサポートしているため、Wasm プロジェクトを最新バージョンの Kotlin にアップデートすることを強くお勧めします。また、Wasm 環境を備えたブラウザの最新バージョンを使用することをお勧めします。
* Chrome および Chromium ベースのブラウザの場合はバージョン 119 以降。
* Firefox の場合はバージョン 119 以降。Firefox 119 では、[Wasm GC を手動で有効にする](wasm-faq.md)必要があることに注意してください。

### 新しい wasm-wasi ターゲット、および wasm ターゲットから wasm-js への名称変更 {id="new-wasm-wasi-target-and-the-renaming-of-the-wasm-target-to-wasm-js"}

本リリースでは、Kotlin/Wasm 向けの新しいターゲットである `wasm-wasi` を導入します。また、従来の `wasm` ターゲットの名前を `wasm-js` に変更します。Gradle DSL では、これらのターゲットはそれぞれ `wasmWasi {}` および `wasmJs {}` として利用可能です。

プロジェクトでこれらのターゲットを使用するには、`build.gradle.kts` ファイルを更新します。

```kotlin
kotlin {
    wasmWasi {
        // ...
    }
    wasmJs {
        // ...
    }
}
```

以前導入された `wasm {}` ブロックは非推奨となり、代わりに `wasmJs {}` が使用されます。

既存の Kotlin/Wasm プロジェクトを移行するには、次の手順を行います。
* `build.gradle.kts` ファイルで、`wasm {}` ブロックを `wasmJs {}` に名前変更します。
* プロジェクト構造内で、`wasmMain` ディレクトリを `wasmJsMain` に名前変更します。

### 標準ライブラリにおける WASI API のサポート {id="support-for-the-wasi-api-in-the-standard-library"}

本リリースでは、Wasm プラットフォーム用のシステムインターフェースである [WASI](https://github.com/WebAssembly/WASI) のサポートが含まれました。WASI のサポートにより、システムリソースにアクセスするための標準化された一連の API が提供され、サーバーサイドアプリケーションなど、ブラウザ外で Kotlin/Wasm を使用しやすくなります。さらに、WASI はケイパビリティベースのセキュリティ（capability-based security）を提供し、外部リソースへのアクセス時にさらなるセキュリティ層をもたらします。

Kotlin/Wasm アプリケーションを実行するには、Node.js や Deno など、Wasm ガベージコレクション（GC）をサポートする VM が必要です。Wasmtime や WasmEdge などは、現在も完全な Wasm GC サポートに向けて対応中です。

WASI 関数をインポートするには、`@WasmImport` アノテーションを使用します。

```kotlin
import kotlin.wasm.WasmImport

@WasmImport("wasi_snapshot_preview1", "clock_time_get")
private external fun wasiRawClockTimeGet(clockId: Int, precision: Long, resultPtr: Int): Int
```

[完全な例は弊社の GitHub リポジトリにあります](https://github.com/Kotlin/kotlin-wasm-examples/tree/main/wasi-example)。

> `wasmWasi` をターゲットとする場合、[JavaScript との相互運用性（interoperability）](wasm-js-interop.md)を使用することはできません。
>
{style="note"}

### Kotlin/Wasm API の改善 {id="kotlin-wasm-api-improvements"}

本リリースでは、Kotlin/Wasm API にいくつかの利便性向上が施されました。例えば、DOM イベントリスナーで値を返す必要がなくなりました。

<table>
   <tr>
       <td>1.9.20 より前</td>
       <td>1.9.20</td>
   </tr>
   <tr>
<td>

```kotlin
fun main() {
    window.onload = {
        document.body?.sayHello()
        null
    }
}
```

</td>
<td>

```kotlin
fun main() {
    window.onload = { document.body?.sayHello() }
}
```

</td>
</tr>
</table>

## Gradle {id="gradle"}

Kotlin 1.9.20 は、Gradle 6.8.3 から 8.1 までと完全な互換性があります。最新の Gradle リリースまでのバージョンも使用できますが、その場合は非推奨の警告が発生したり、一部の新しい Gradle 機能が動作しなかったりする可能性がある点にご留意ください。

本バージョンには、以下の変更が含まれています。
* [内部（internal）宣言にアクセスするためのテストフィクスチャ（test fixtures）のサポート](#support-for-test-fixtures-to-access-internal-declarations)
* [Konan ディレクトリへのパスを設定するための新しいプロパティ](#new-property-to-configure-paths-to-konan-directories)
* [Kotlin/Native タスク用の新しいビルドレポートメトリクス](#new-build-report-metrics-for-kotlin-native-tasks)

### 内部宣言にアクセスするためのテストフィクスチャのサポート {id="support-for-test-fixtures-to-access-internal-declarations"}

Kotlin 1.9.20 では、Gradle の `java-test-fixtures` プラグインを使用している場合、[テストフィクスチャ（test fixtures）](https://docs.gradle.org/current/userguide/java_testing.html#sec:java_test_fixtures)からメインソースセットのクラス内にある `internal` 宣言にアクセスできるようになりました。さらに、テストソースからもテストフィクスチャクラス内のすべての `internal` 宣言を参照できます。

### Konan ディレクトリへのパスを設定するための新しいプロパティ {id="new-property-to-configure-paths-to-konan-directories"}

Kotlin 1.9.20 では、環境変数 `KONAN_DATA_DIR` を設定しなくても済むように、`~/.konan` ディレクトリへのパスをカスタマイズするための `konan.data.dir` Gradle プロパティが利用可能になりました。

あるいは、`-Xkonan-data-dir` コンパイラオプションを使用して、`cinterop` および `konanc` ツールを介して `~/.konan` ディレクトリへのカスタムパスを設定することもできます。

### Kotlin/Native タスク用の新しいビルドレポートメトリクス {id="new-build-report-metrics-for-kotlin-native-tasks"}

Kotlin 1.9.20 では、Gradle ビルドレポートに Kotlin/Native タスクのメトリクスが含まれるようになりました。以下は、これらのメトリクスを含むビルドレポートの例です。

```none
Total time for Kotlin tasks: 20.81 s (93.1 % of all tasks time)
Time   |% of Kotlin time|Task                            
15.24 s|73.2 %          |:compileCommonMainKotlinMetadata
5.57 s |26.8 %          |:compileNativeMainKotlinMetadata

Task ':compileCommonMainKotlinMetadata' finished in 15.24 s
Task info:
  Kotlin language version: 2.0
Time metrics:
  Total Gradle task time: 15.24 s
  Spent time before task action: 0.16 s
  Task action before worker execution: 0.21 s
  Run native in process: 2.70 s
    Run entry point: 2.64 s
Size metrics:
  Start time of task action: 2023-07-27T11:04:17

Task ':compileNativeMainKotlinMetadata' finished in 5.57 s
Task info:
  Kotlin language version: 2.0
Time metrics:
  Total Gradle task time: 5.57 s
  Spent time before task action: 0.04 s
  Task action before worker execution: 0.02 s
  Run native in process: 1.48 s
    Run entry point: 1.47 s
Size metrics:
  Start time of task action: 2023-07-27T11:04:32
```

さらに、`kotlin.experimental.tryK2` ビルドレポートに、コンパイルされた Kotlin/Native タスクと使用された言語バージョンが含まれるようになりました。

```none
##### 'kotlin.experimental.tryK2' results #####
:lib:compileCommonMainKotlinMetadata: 2.0 language version
:lib:compileKotlinJvm: 2.0 language version
:lib:compileKotlinIosArm64: 2.0 language version
:lib:compileKotlinIosSimulatorArm64: 2.0 language version
:lib:compileKotlinLinuxX64: 2.0 language version
:lib:compileTestKotlinJvm: 2.0 language version
:lib:compileTestKotlinIosSimulatorArm64: 2.0 language version
:lib:compileTestKotlinLinuxX64: 2.0 language version
##### 100% (8/8) tasks have been compiled with Kotlin 2.0 #####
```

> Gradle 8.0 を使用している場合、特に Gradle 設定キャッシュが有効になっていると、ビルドレポートで問題が発生することがあります。これは既知の問題であり、Gradle 8.1 以降で修正されています。
>
{style="note"}

## 標準ライブラリ {id="standard-library"}

Kotlin 1.9.20 では、[Kotlin/Native 標準ライブラリが安定版（Stable）となり](#the-kotlin-native-standard-library-becomes-stable)、以下のようないくつかの新機能が追加されました。
* [Enum クラスの values ジェネリック関数の代替](#replacement-of-the-enum-class-values-generic-function)
* [Kotlin/JS における HashMap 操作のパフォーマンス改善](#improved-performance-of-hashmap-operations-in-kotlin-js)

### Enum クラスの values ジェネリック関数の代替 {id="replacement-of-the-enum-class-values-generic-function"}

> この機能は[試験的（Experimental）](components-stability.md#stability-levels-explained)です。いつでも廃止または変更される可能性があります。オプトインが必要です（詳細は下記を参照）。評価目的でのみ使用してください。[YouTrack](https://kotl.in/issue) へのフィードバックをお待ちしております。
>
{style="warning"}

Kotlin 1.9.0 では、enum クラスの `entries` プロパティが安定版（Stable）になりました。`entries` プロパティは、合成（synthetic）された `values()` 関数に代わる、モダンでパフォーマンスの高い機能です。Kotlin 1.9.20 の一部として、ジェネリックな `enumValues<T>()` 関数に代わる `enumEntries<T>()` が提供されます。

> `enumValues<T>()` 関数も引き続きサポートされますが、パフォーマンスへの影響が少ないため、`enumEntries<T>()` 関数の使用をお勧めします。`enumValues<T>()` を呼び出すたびに新しい配列が作成されますが、`enumEntries<T>()` を呼び出すと毎回同じリストが返されるため、はるかに効率的です。
>
{style="tip"}

例:

```kotlin
enum class RGB { RED, GREEN, BLUE }

@OptIn(ExperimentalStdlibApi::class)
inline fun <reified T : Enum<T>> printAllValues() {
    print(enumEntries<T>().joinToString { it.name })
}

printAllValues<RGB>()
// RED, GREEN, BLUE
```

#### enumEntries 関数を有効にする方法 {id="how-to-enable-the-enumentries-function"}

この機能を試すには、`@OptIn(ExperimentalStdlibApi)` でオプトインし、言語バージョン 1.9 以降を使用します。最新バージョンの Kotlin Gradle プラグインを使用している場合は、機能をテストするために言語バージョンを指定する必要はありません。

### Kotlin/Native 標準ライブラリが安定版（Stable）に {id="the-kotlin-native-standard-library-becomes-stable"}

Kotlin 1.9.0 において、Kotlin/Native 標準ライブラリの安定化という目標に向けて実施した対応について[説明](whatsnew19.md#the-kotlin-native-standard-library-s-journey-towards-stabilization)しました。Kotlin 1.9.20 では、この作業が最終的に完了し、Kotlin/Native 標準ライブラリが安定版（Stable）になりました。本リリースでのハイライトは以下のとおりです。

* [`Vector128`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlinx.cinterop/-vector128/) クラスが、`kotlin.native` パッケージから `kotlinx.cinterop` パッケージに移動しました。
* Kotlin 1.9.0 で導入された `ExperimentalNativeApi` および `NativeRuntimeApi` アノテーションのオプトイン要件レベルが、`WARNING` から `ERROR` に引き上げられました。
* Kotlin/Native のコレクション（[`ArrayList`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-array-list/) や [`HashMap`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-hash-map/) など）で、並行変更（concurrent modifications）が検出されるようになりました。
* `Throwable` クラスの [`printStackTrace()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-throwable/print-stack-trace.html) 関数が、`STDOUT` ではなく `STDERR` に出力するようになりました。
  > `printStackTrace()` の出力形式は安定（Stable）しておらず、変更される可能性があります。
  >
  {style="warning"}

#### Atomics API の改善 {id="improvements-to-the-atomics-api"}

Kotlin 1.9.0 では、Kotlin/Native 標準ライブラリが安定版になった時点で Atomics API も安定版にする準備が整うとお伝えしていました。Kotlin 1.9.20 には、以下の追加の変更が含まれています。

* 実験的な `AtomicIntArray`、`AtomicLongArray`、および `AtomicArray<T>` クラスが導入されました。これらの新しいクラスは、将来的に共通の標準ライブラリに含められるよう、Java のアトミック配列と整合性を持つように特別に設計されています。
  > `AtomicIntArray`、`AtomicLongArray`、`AtomicArray<T>` クラスは[試験的（Experimental）](components-stability.md#stability-levels-explained)です。いつでも廃止または変更される可能性があります。試すには、`@OptIn(ExperimentalStdlibApi)` でオプトインしてください。評価目的でのみ使用してください。[YouTrack](https://kotl.in/issue) へのフィードバックをお待ちしております。
  >
  {style="warning"}
* `kotlin.native.concurrent` パッケージにおいて、Kotlin 1.9.0 で非推奨レベルが `WARNING` とされていた Atomics API の非推奨レベルが `ERROR` に引き上げられました。
* `kotlin.concurrent` パッケージにおいて、非推奨レベルが `ERROR` だった [`AtomicInt`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.concurrent/-atomic-int/index.html) および [`AtomicLong`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.concurrent/-atomic-long/index.html) クラスのメンバ関数が削除されました。
* `AtomicReference` クラスのすべての[メンバ関数](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.concurrent/-atomic-reference/#functions)で、アトミック組込み関数（atomic intrinsic functions）が使用されるようになりました。

Kotlin 1.9.20 におけるすべての変更の詳細については、[YouTrack チケット](https://youtrack.jetbrains.com/issue/KT-61028/Behavioural-changes-to-the-Native-stdlib-API)を参照してください。

### Kotlin/JS における HashMap 操作のパフォーマンス改善 {id="improved-performance-of-hashmap-operations-in-kotlin-js"}

Kotlin 1.9.20 では、Kotlin/JS における `HashMap` 操作のパフォーマンスが向上し、メモリフットプリントが削減されました。内部的には、Kotlin/JS はオープンアドレス法（open addressing）へと内部実装を変更しました。これにより、以下の操作を行う際にパフォーマンスの向上が見られます。
* `HashMap` への新しい要素の挿入
* `HashMap` 内の既存の要素の検索
* `HashMap` 内のキーや値の反復処理

## ドキュメントの更新 {id="documentation-updates"}

Kotlin ドキュメントにいくつかの注目すべき更新が行われました。
* [JVM メタデータ](https://kotlinlang.org/api/kotlinx-metadata-jvm/) API リファレンス – Kotlin/JVM でメタデータをパースする方法を確認できます。
* [時間計測ガイド](time-measurement.md) – Kotlin で時間を計算および計測する方法を学べます。
* [Kotlin ツアー](kotlin-tour-welcome.md)の「コレクション」章の改善 – 理論と実践の両方を含むチャプターで、Kotlin プログラミング言語の基礎を学べます。
* [明確に非 null な型（Definitely non-nullable types）](generics.md#definitely-non-nullable-types) – 明確に null を許容しないジェネリック型について学べます。
* 改善された[配列のページ](arrays.md) – 配列とその使用場面について学べます。
* [Kotlin Multiplatform における expected および actual 宣言](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html) – Kotlin Multiplatform における expected / actual 宣言のメカニズムについて学べます。

## Kotlin 1.9.20 のインストール {id="install-kotlin-1-9-20"}

### IDE バージョンの確認 {id="check-the-ide-version"}

[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 2023.1.x および 2023.2.x は、Kotlin プラグインのバージョン 1.9.20 へのアップデートを自動的に提案します。IntelliJ IDEA 2023.3 には Kotlin 1.9.20 プラグインが同梱されます。

Android Studio Hedgehog (231) および Iguana (232) は、今後のリリースで Kotlin 1.9.20 をサポートする予定です。

新しいコマンドラインコンパイラは、[GitHub のリリースページ](https://github.com/JetBrains/kotlin/releases/tag/v1.9.20)からダウンロードできます。

### Gradle 設定の構成 {id="configure-gradle-settings"}

Kotlin のアーティファクトと依存関係をダウンロードするには、Maven Central リポジトリを使用するように `settings.gradle(.kts)` ファイルを更新します。

```kotlin
pluginManagement {
    repositories {
        mavenCentral()
        gradlePluginPortal()
    }
}
```
{validate="false"}

リポジトリが指定されていない場合、Gradle はサービス終了（sunset）した JCenter リポジトリを使用するため、Kotlin アーティファクトで問題が発生する可能性があります。