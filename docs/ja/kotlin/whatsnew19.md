[//]: # (title: Kotlin 1.9.0 の新機能)

<web-summary>言語の新機能、Kotlin Multiplatform、JVM、Native、JS、Wasm のアップデート、Gradle および Maven のビルドツールサポートを網羅した Kotlin 1.9.0 のリリースノートをお読みください。</web-summary>

_[リリース日: 2023年7月6日](releases.md#release-history)_

Kotlin 1.9.0 がリリースされ、JVM 向けの K2 コンパイラが **Beta** になりました。さらに、今回の主なハイライトは以下のとおりです。

* [Kotlin K2 コンパイラの最新アップデート](#new-kotlin-k2-compiler-updates)
* [enum クラスの values 関数の安定版となる代替機能](#stable-replacement-of-the-enum-class-values-function)
* [終端を含まない範囲（open-ended range）を表す `..<` 演算子の安定化](#stable-operator-for-open-ended-ranges)
* [名前で正規表現キャプチャグループを取得する新しい共通関数](#new-common-function-to-get-regex-capture-group-by-name)
* [親ディレクトリを作成する新しいパスユーティリティ](#new-path-utility-to-create-parent-directories)
* [Kotlin Multiplatform での Gradle コンフィグレーションキャッシュのプレビュー](#preview-of-the-gradle-configuration-cache)
* [Kotlin Multiplatform における Android ターゲットサポートの変更](#changes-to-android-target-support)
* [Kotlin/Native でのカスタムメモリアロケータのプレビュー](#preview-of-custom-memory-allocator)
* [Kotlin/Native でのライブラリリンケージ](#library-linkage-in-kotlin-native)
* [Kotlin/Wasm でのサイズ関連の最適化](#size-related-optimizations)

この動画でもアップデートの簡単な概要をご覧いただけます。

<video src="https://www.youtube.com/v/fvwTZc-dxsM" title="What's new in Kotlin 1.9.0"/>

> Kotlin のリリースサイクルに関する詳細については、[Kotlin のリリースプロセス](releases.md)を参照してください。
>
{style="tip"}

## IDE サポート {id="ide-support"}

1.9.0 をサポートする Kotlin プラグインは以下で利用可能です。

| IDE | サポートバージョン |
|--|--|
| IntelliJ IDEA | 2022.3.x, 2023.1.x |
| Android Studio | Giraffe (223), Hedgehog (231)* |

*Kotlin 1.9.0 プラグインは、今後のリリースで Android Studio Giraffe (223) および Hedgehog (231) に同梱される予定です。

Kotlin 1.9.0 プラグインは、今後のリリースで IntelliJ IDEA 2023.2 に同梱される予定です。

> Kotlin のアーティファクトと依存関係をダウンロードするには、Maven Central リポジトリを使用するように [Gradle 設定を構成](#configure-gradle-settings) してください。
>
{style="warning"}

## Kotlin K2 コンパイラの最新アップデート {id="new-kotlin-k2-compiler-updates"}

JetBrains の Kotlin チームは K2 コンパイラの安定化を継続しており、1.9.0 リリースでさらなる進歩を遂げました。
JVM 向けの K2 コンパイラは **Beta** になりました。

また、Kotlin/Native およびマルチプラットフォームプロジェクトの基本的なサポートも追加されました。

### kapt コンパイラプラグインと K2 コンパイラの互換性 {id="compatibility-of-the-kapt-compiler-plugin-with-the-k2-compiler"}

プロジェクトで K2 コンパイラとともに [kapt プラグイン](kapt.md) を使用できますが、いくつか制限事項があります。
`languageVersion` を `2.0` に設定しても、kapt コンパイラプラグインは引き続き旧コンパイラを利用します。

`languageVersion` が `2.0` に設定されているプロジェクト内で kapt コンパイラプラグインを実行すると、kapt は自動的に `1.9` に切り替わり、特定のバージョン互換性チェックを無効にします。この動作は、以下のコマンド引数を含めることと同等です。
* `-Xskip-metadata-version-check`
* `-Xskip-prerelease-check`
* `-Xallow-unstable-dependencies`

これらのチェックは kapt タスク専用に無効化されます。他のすべてのコンパイルタスクは引き続き新しい K2 コンパイラを利用します。

K2 コンパイラで kapt を使用する際に問題が発生した場合は、[課題トラッカー](http://kotl.in/issue) に報告してください。

### プロジェクトで K2 コンパイラを試す {id="try-the-k2-compiler-in-your-project"}

1.9.0 から Kotlin 2.0 のリリースまで、`gradle.properties` ファイルに `kotlin.experimental.tryK2=true` Gradle プロパティを追加することで、K2 コンパイラを簡単にテストできます。以下のコマンドを実行することも可能です。

```shell
./gradlew assemble -Pkotlin.experimental.tryK2=true
```

この Gradle プロパティは自動的に言語バージョンを 2.0 に設定し、現在のコンパイラと比較して K2 コンパイラを使用してコンパイルされた Kotlin タスクの数でビルドレポートを更新します。

```none
##### 'kotlin.experimental.tryK2' results (Kotlin/Native not checked) #####
:lib:compileKotlin: 2.0 language version
:app:compileKotlin: 2.0 language version
##### 100% (2/2) tasks have been compiled with Kotlin 2.0 #####
```

### Gradle ビルドレポート {id="gradle-build-reports"}

[Gradle ビルドレポート](gradle-compilation-and-caches.md#build-reports) で、コードのコンパイルに現在のコンパイラと K2 コンパイラのどちらが使用されたかが表示されるようになりました。Kotlin 1.9.0 では、この情報を [Gradle Build Scan](https://scans.gradle.com/) で確認できます。

![Gradle build scan - K1](gradle-build-scan-k1.png){width=700}

![Gradle build scan - K2](gradle-build-scan-k2.png){width=700}

また、プロジェクトで使用されている Kotlin のバージョンをビルドレポート内で直接確認することもできます。

```none
Task info:
  Kotlin language version: 1.9
```

> Gradle 8.0 を使用している場合、特に Gradle コンフィグレーションキャッシュが有効になっていると、ビルドレポートで問題が発生することがあります。これは既知の問題であり、Gradle 8.1 以降で修正されています。
>
{style="note"}

### 現在の K2 コンパイラの制限事項 {id="current-k2-compiler-limitations"}

Gradle プロジェクトで K2 を有効にすると、特定の制限が伴い、Gradle 8.3 未満を使用しているプロジェクトにおいて以下の場合に影響が出る可能性があります。

* `buildSrc` からのソースコードのコンパイル。
* インクルードされたビルド（included builds）内の Gradle プラグインのコンパイル。
* Gradle 8.3 未満のプロジェクトで使用されている場合の他の Gradle プラグインのコンパイル。
* Gradle プラグイン依存関係のビルド。

上記の問題が発生した場合は、以下の手順で対処できます。

* `buildSrc`、任意の Gradle プラグイン、およびそれらの依存関係に対して言語バージョンを設定します。

```kotlin
kotlin {
    compilerOptions {
        languageVersion.set(org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9)
        apiVersion.set(org.jetbrains.kotlin.gradle.dsl.KotlinVersion.KOTLIN_1_9)
    }
}
```

* プロジェクトの Gradle バージョンが利用可能になり次第、8.3 にアップデートします。

### 新しい K2 コンパイラに関するフィードバックのお願い {id="leave-your-feedback-on-the-new-k2-compiler"}

皆様からのフィードバックをお待ちしております。

* Kotlin の Slack で K2 の開発者に直接フィードバックをお寄せください。[招待を受け取り](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)、[#k2-early-adopters](https://kotlinlang.slack.com/archives/C03PK0PE257) チャンネルにご参加ください。
* 新しい K2 コンパイラで直面した問題は、[課題トラッカー](https://kotl.in/issue) に報告してください。
* [**使用統計の送信 (Send usage statistics)** オプションを有効](https://www.jetbrains.com/help/idea/settings-usage-statistics.html) にして、JetBrains が K2 の使用状況に関する匿名データを収集できるようにご協力ください。

## 言語機能 {id="language"}

Kotlin 1.9.0 では、以前導入されたいくつかの新しい言語機能を安定化しています。
* [enum クラスの values 関数の代替](#stable-replacement-of-the-enum-class-values-function)
* [データクラスとの対称性のためのデータオブジェクト](#stable-data-objects-for-symmetry-with-data-classes)
* [インライン値クラスでの本文を持つセカンダリコンストラクタのサポート](#support-for-secondary-constructors-with-bodies-in-inline-value-classes)

### enum クラスの values 関数の安定版となる代替機能 {id="stable-replacement-of-the-enum-class-values-function"}

1.8.20 では、enum クラスの `entries` プロパティが実験的機能として導入されました。`entries` プロパティは、合成関数である `values()` の現代的でパフォーマンスの高い代替機能です。1.9.0 では、`entries` プロパティが Stable（安定版）になりました。

> `values()` 関数は引き続きサポートされますが、代わりに `entries` プロパティを使用することをお勧めします。
>
{style="tip"}

```kotlin
enum class Color(val colorName: String, val rgb: String) {
    RED("Red", "#FF0000"),
    ORANGE("Orange", "#FF7F00"),
    YELLOW("Yellow", "#FFFF00")
}

fun findByRgb(rgb: String): Color? = Color.entries.find { it.rgb == rgb }
```
{validate="false"}

enum クラスの `entries` プロパティの詳細については、[Kotlin 1.8.20 の新機能](whatsnew1820.md#a-modern-and-performant-replacement-of-the-enum-class-values-function) を参照してください。

### データクラスとの対称性のための安定版データオブジェクト {id="stable-data-objects-for-symmetry-with-data-classes"}

[Kotlin 1.8.20](whatsnew1820.md#preview-of-data-objects-for-symmetry-with-data-classes) で導入されたデータオブジェクト（data object）宣言が Stable になりました。これには、データクラスとの対称性のために追加された `toString()`、`equals()`、`hashCode()` 関数が含まれます。

この機能は、`sealed` 階層（`sealed class` や `sealed interface` の階層など）で特に役立ちます。`data object` 宣言を `data class` 宣言と並んで便利に使用できるためです。この例では、単なる `object` ではなく `data object` として `EndOfFile` を宣言することで、手動でオーバーライドしなくても自動的に `toString()` 関数が提供されます。これにより、対応するデータクラス定義との対称性が保たれます。

```kotlin
sealed interface ReadResult
data class Number(val number: Int) : ReadResult
data class Text(val text: String) : ReadResult
data object EndOfFile : ReadResult

fun main() {
    println(Number(7)) // Number(number=7)
    println(EndOfFile) // EndOfFile
}
```
{validate="false"}

詳細については、[Kotlin 1.8.20 の新機能](whatsnew1820.md#preview-of-data-objects-for-symmetry-with-data-classes) を参照してください。

### インライン値クラスでの本文を持つセカンダリコンストラクタのサポート {id="support-for-secondary-constructors-with-bodies-in-inline-value-classes"}

Kotlin 1.9.0 より、[インライン値クラス（inline value class）](inline-classes.md) において、本文を持つセカンダリコンストラクタの使用がデフォルトで可能になりました。

```kotlin
@JvmInline
value class Person(private val fullName: String) {
    // Kotlin 1.4.30 以降許可:
    init {
        check(fullName.isNotBlank()) {
            "Full name shouldn't be empty"
        }
    }
    // Kotlin 1.9.0 以降デフォルトで許可:
    constructor(name: String, lastName: String) : this("$name $lastName") {
        check(lastName.isNotBlank()) {
            "Last name shouldn't be empty"
        }
    }
}
```
{validate="false"}

以前の Kotlin では、インラインクラスにおいてパブリックなプライマリコンストラクタのみが許可されていました。その結果、内部の値をカプセル化したり、制約付きの値を表すインラインクラスを作成したりすることができませんでした。

Kotlin の発展に伴い、これらの問題は解決されました。Kotlin 1.4.30 で `init` ブロックの制限が緩和され、Kotlin 1.8.20 では本文を持つセカンダリコンストラクタがプレビューとして導入されました。これらが現在、デフォルトで利用可能になっています。Kotlin のインラインクラスの開発経緯について詳しくは、[こちらの KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/inline-classes.md) を参照してください。

## Kotlin/JVM {id="kotlin-jvm"}

バージョン 1.9.0 より、コンパイラは JVM 20 に対応するバイトコードバージョンのクラスを生成できるようになりました。さらに、`JvmDefault` アノテーションおよびレガシーな `-Xjvm-default` モードの非推奨化が進められています。

### JvmDefault アノテーションとレガシーな -Xjvm-default モードの非推奨化 {id="deprecation-of-jvmdefault-annotation-and-legacy-xjvm-default-modes"}

Kotlin 1.5 以降、より新しい `-Xjvm-default` モード（`all` および `all-compatibility`）の導入に伴い、`JvmDefault` アノテーションの使用は非推奨となっていました。Kotlin 1.4 での `JvmDefaultWithoutCompatibility` や Kotlin 1.6 での `JvmDefaultWithCompatibility` の導入により、これらのモードは `DefaultImpls` クラスの生成を包括的に制御し、古い Kotlin コードとのシームレスな互換性を確保します。

その結果、Kotlin 1.9.0 では `JvmDefault` アノテーションにはもはや何の意味もなくなり、エラーを発生させる非推奨（deprecated with error）としてマークされました。将来のバージョンで Kotlin から完全に削除される予定です。

## Kotlin/Native {id="kotlin-native"}

他の改善点に加え、今回のリリースでは [Kotlin/Native メモリマネージャ](native-memory-manager.md) がさらに進化し、堅牢性とパフォーマンスが向上しました。

* [カスタムメモリアロケータのプレビュー](#preview-of-custom-memory-allocator)
* [メインスレッドでの Objective-C または Swift オブジェクト解放フック](#objective-c-or-swift-object-deallocation-hook-on-the-main-thread)
* [Kotlin/Native で定数値アクセス時のオブジェクト初期化を回避](#no-object-initialization-when-accessing-constant-values-in-kotlin-native)
* [iOS シミュレータテストのスタンドアロンモードを設定する機能](#ability-to-configure-standalone-mode-for-ios-simulator-tests-in-kotlin-native)
* [Kotlin/Native でのライブラリリンケージ](#library-linkage-in-kotlin-native)

### カスタムメモリアロケータのプレビュー {id="preview-of-custom-memory-allocator"}

Kotlin 1.9.0 では、カスタムメモリアロケータのプレビューが導入されています。その割り当てシステムにより、[Kotlin/Native メモリマネージャ](native-memory-manager.md) のランタイムパフォーマンスが向上します。

Kotlin/Native の現在のオブジェクト割り当てシステムは、効率的なガベージコレクションのための機能を備えていない汎用アロケータを使用しています。それを補うため、ガベージコレクタ（GC）がスイープ中に反復処理できる単一のリストにマージするまで、割り当てられたすべてのオブジェクトのスレッドローカルなリンクされたリストを保持しています。このアプローチには、パフォーマンス上のいくつかの欠点があります。

* スイープの順序にメモリ局所性が欠けており、メモリへのアクセスパターンが分散しがちで、パフォーマンスの低下につながる可能性がある。
* リンクされたリストは各オブジェクトに対して追加のメモリを必要とし、特に多数の小さなオブジェクトを扱う場合にメモリ使用量が増加する。
* 割り当てられたオブジェクトの単一リストにより、スイープの並列化が難しくなり、ミューテータスレッドが GC スレッドの回収速度を上回るペースでオブジェクトを割り当てた場合に、メモリ使用量の問題を引き起こす可能性がある。

これらの問題に対処するため、Kotlin 1.9.0 ではカスタムアロケータのプレビューを導入しました。これはシステムメモリをページに分割し、連続した順序で独立してスイープできるようにします。各割り当てはページ内のメモリブロックとなり、ページがブロックサイズを追跡します。さまざまな割り当てサイズに合わせて異なるページタイプが最適化されています。メモリブロックが連続して配置されるため、割り当てられたすべてのブロックを効率的に反復処理できます。

スレッドがメモリを割り当てる際、割り当てサイズに基づいて適切なページを検索します。スレッドは異なるサイズカテゴリのページのセットを保持しています。通常、指定されたサイズの現在のページで割り当てを収容できます。収容できない場合、スレッドは共有割り当てスペースから別のページを要求します。このページはすでに利用可能であるか、スイープが必要であるか、または最初に作成される必要があります。

新しいアロケータでは複数の独立した割り当てスペースを同時に持つことができるため、Kotlin チームはパフォーマンスをさらに向上させるために異なるページレイアウトを実験できるようになります。

新しいアロケータの設計の詳細については、こちらの [README](https://github.com/JetBrains/kotlin/blob/master/kotlin-native/runtime/src/alloc/custom/README.md) を参照してください。

#### 有効にする方法 {id="how-to-enable"}

コンパイラオプション `-Xallocator=custom` を追加します。

```kotlin
kotlin {
    macosX64("native") {
        binaries.executable()

        compilations.configureEach {
            compilerOptions.configure {
                freeCompilerArgs.add("-Xallocator=custom")
            }
        }
    }
}
```
{validate="false"}

#### フィードバックのお願い {id="leave-feedback"}

カスタムアロケータを改善するため、[YouTrack](https://youtrack.jetbrains.com/issue/KT-55364/Implement-custom-allocator-for-Kotlin-Native) でフィードバックをお寄せいただけますと幸いです。

### メインスレッドでの Objective-C または Swift オブジェクト解放フック {id="objective-c-or-swift-object-deallocation-hook-on-the-main-thread"}

Kotlin 1.9.0 より、Objective-C または Swift のオブジェクトがメインスレッドで Kotlin に渡された場合、そのオブジェクトの解放フックはメインスレッドで呼び出されるようになりました。[Kotlin/Native メモリマネージャ](native-memory-manager.md) が以前行っていた Objective-C オブジェクトへの参照の処理方法では、メモリリークが発生する可能性がありました。新しい動作により、メモリマネージャの堅牢性が向上すると確信しています。

引数として渡されたり、関数から返されたり、コレクションから取得されたりするなどして、Kotlin コード内で参照されている Objective-C オブジェクトを考えてみてください。この場合、Kotlin は Objective-C オブジェクトへの参照を保持する自身のオブジェクトを作成します。Kotlin オブジェクトが破棄されると、Kotlin/Native ランタイムは Objective-C の参照を解放する `objc_release` 関数を呼び出します。

以前は、Kotlin/Native メモリマネージャは専用の GC スレッドで `objc_release` を実行していました。それが最後のオブジェクト参照である場合、オブジェクトは解放されます。Objective-C オブジェクトに Objective-C の `dealloc` メソッドや Swift の `deinit` ブロックのようなカスタム解放フックがあり、これらのフックが特定のスレッドで呼び出されることを期待している場合に問題が生じる可能性がありました。

メインスレッド上のオブジェクトのフックは通常メインスレッドで呼び出されることが期待されるため、Kotlin/Native ランタイムもメインスレッドで `objc_release` を呼び出すようになりました。これにより、Objective-C オブジェクトがメインスレッドで Kotlin に渡され、そこで Kotlin のピアオブジェクトが作成されたケースをカバーできるはずです。これは、通常の UI アプリケーションのようにメインディスパッチキューが処理されている場合にのみ機能します。メインキューではない場合や、オブジェクトがメイン以外のスレッドで Kotlin に渡された場合は、従来通り専用の GC スレッドで `objc_release` が呼び出されます。

#### オプトアウト（無効化）する方法 {id="how-to-opt-out"}

問題が発生した場合は、`gradle.properties` ファイルに以下のオプションを指定してこの動作を無効にできます。

```none
kotlin.native.binary.objcDisposeOnMain=false
```

このようなケースに遭遇した場合は、遠慮なく [課題トラッカー](https://kotl.in/issue) にご報告ください。

### Kotlin/Native で定数値アクセス時のオブジェクト初期化を回避 {id="no-object-initialization-when-accessing-constant-values-in-kotlin-native"}

Kotlin 1.9.0 より、Kotlin/Native バックエンドは `const val` フィールドにアクセスする際にオブジェクトを初期化しなくなりました。

```kotlin
object MyObject {
    init {
        println("side effect!")
    }

    const val y = 1
}

fun main() {
    println(MyObject.y) // 最初は初期化されない
    val x = MyObject    // ここで初期化が発生する
    println(x.y)
}
```
{validate="false"}

この動作は Kotlin/JVM と統一され、Java と一貫した実装となり、このケースではオブジェクトが初期化されることはなくなりました。この変更により、Kotlin/Native プロジェクトのパフォーマンス向上も期待できます。

### iOS シミュレータテストのスタンドアロンモードを設定する機能 {id="ability-to-configure-standalone-mode-for-ios-simulator-tests-in-kotlin-native"}

デフォルトでは、Kotlin/Native の iOS シミュレータテストを実行する際、手動でのシミュレータの起動とシャットダウンを避けるために `--standalone` フラグが使用されます。1.9.0 では、`standalone` プロパティを介して Gradle タスクでこのフラグを使用するかどうかを設定できるようになりました。デフォルトでは `--standalone` フラグが使用されるため、スタンドアロンモードが有効になっています。

以下は、`build.gradle.kts` ファイルでスタンドアロンモードを無効にする例です。

```kotlin
tasks.withType<org.jetbrains.kotlin.gradle.targets.native.tasks.KotlinNativeSimulatorTest>().configureEach {
    standalone.set(false)
}
```
{validate="false"}

> スタンドアロンモードを無効にした場合は、シミュレータを手動で起動する必要があります。CLI からシミュレータを起動するには、次のコマンドを使用できます。
>
> ```shell
> /usr/bin/xcrun simctl boot <DeviceId>
>```
>
{style="warning"}

### Kotlin/Native でのライブラリリンケージ {id="library-linkage-in-kotlin-native"}

Kotlin 1.9.0 より、Kotlin/Native コンパイラは Kotlin ライブラリのリンケージ問題を Kotlin/JVM と同様に扱うようになりました。あるサードパーティの Kotlin ライブラリの作成者が、別のサードパーティ Kotlin ライブラリが利用している実験的 API に非互換の変更を加えた場合、このような問題に直面することがあります。

サードパーティの Kotlin ライブラリ間でリンケージ問題が発生しても、コンパイル時にビルドが失敗することはなくなりました。代わりに、JVM とまったく同じように、実行時にのみこれらのエラーが発生します。

Kotlin/Native コンパイラは、ライブラリのリンケージに関する問題を検出するたびに警告を出力します。このような警告はコンパイルログで確認できます（例:）:

```text
No function found for symbol 'org.samples/MyRemovedClass.doSomething|3657632771909858561[0]'

Can not get instance of singleton 'MyEnumClass.REMOVED_ENTRY': No enum entry found for symbol 'org.samples/MyEnumClass.REMOVED_ENTRY|null[0]'

Function 'getMyRemovedClass' can not be called: Function uses unlinked class symbol 'org.samples/MyRemovedClass|null[0]'
```

プロジェクトにおいて、この動作をさらに設定したり、無効にしたりすることも可能です。

* これらの警告をコンパイルログに表示したくない場合は、`-Xpartial-linkage-loglevel=INFO` コンパイラオプションで抑制できます。
* `-Xpartial-linkage-loglevel=ERROR` を指定して、報告された警告の重大度をコンパイルエラーに引き上げることも可能です。この場合、コンパイルは失敗し、コンパイルログにすべてのエラーが表示されます。リンケージの問題をより詳細に調査するには、このオプションを使用してください。
* この機能で予期しない問題が発生した場合は、`-Xpartial-linkage=disable` コンパイラオプションでいつでもオプトアウトできます。このようなケースに遭遇した場合は、遠慮なく [課題トラッカー](https://kotl.in/issue) にご報告ください。

```kotlin
// Gradle ビルドファイルを介してコンパイラオプションを渡す例
kotlin {
    macosX64("native") {
        binaries.executable()

        compilations.configureEach {
            compilerOptions.configure {
                // リンケージ警告を抑制する場合:
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=INFO")

                // リンケージ警告をエラーに引き上げる場合:
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=ERROR")

                // 機能を完全に無効にする場合:
                freeCompilerArgs.add("-Xpartial-linkage=disable")
            }
        }
    }
}
```
{validate="false"}

### C 相互運用における暗黙の整数変換用コンパイラオプション {id="compiler-option-for-c-interop-implicit-integer-conversions"}

C 相互運用（C interop）において暗黙的な整数変換を可能にするコンパイラオプションを導入しました。慎重に検討した結果、この機能にはまだ改善の余地があり、最高品質の API を目指しているため、意図しない使用を防ぐ目的でこのコンパイラオプションを導入しました。

以下のコードサンプルでは、[`options`](https://developer.apple.com/documentation/foundation/nscalendar/options) が符号なし型 `UInt` であり `0` が符号付きであるにもかかわらず、暗黙の整数変換によって `options = 0` が許可されています。

```kotlin
val today = NSDate()
val tomorrow = NSCalendar.currentCalendar.dateByAddingUnit(
    unit = NSCalendarUnitDay,
    value = 1,
    toDate = today,
    options = 0
)
```
{validate="false"}

ネイティブ相互運用ライブラリで暗黙の変換を使用するには、`-XXLanguage:+ImplicitSignedToUnsignedIntegerConversion` コンパイラオプションを使用します。

Gradle の `build.gradle.kts` ファイルで次のように設定できます。
```kotlin
tasks.withType<org.jetbrains.kotlin.gradle.tasks.KotlinNativeCompile>().configureEach {
    compilerOptions.freeCompilerArgs.addAll(
        "-XXLanguage:+ImplicitSignedToUnsignedIntegerConversion"
    )
}
```
{validate="false"}

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin Multiplatform には、開発者体験を向上させるために設計されたいくつかの注目すべきアップデートが 1.9.0 で導入されました。

* [Android ターゲットサポートの変更](#changes-to-android-target-support)
* [新しい Android ソースセットレイアウトがデフォルトで有効化](#new-android-source-set-layout-enabled-by-default)
* [マルチプラットフォームプロジェクトでの Gradle コンフィグレーションキャッシュのプレビュー](#preview-of-the-gradle-configuration-cache)

### Android ターゲットサポートの変更 {id="changes-to-android-target-support"}

Kotlin Multiplatform の安定化に向けた取り組みを継続しています。重要なステップは、Android ターゲットに対するファーストクラスのサポートを提供することです。将来的に、Google の Android チームが Kotlin Multiplatform で Android をサポートするための独自の Gradle プラグインを提供する予定であることをお知らせします。

Google からのこの新しいソリューションに向けた道を開くため、1.9.0 では現在の Kotlin DSL における `android` ブロックの名前を変更します。ビルドスクリプト内のすべての `android` ブロックの出現箇所を `androidTarget` に変更してください。これは、Google による今後の DSL のために `android` という名前を空けるために必要な一時的な変更です。

Google のプラグインは、マルチプラットフォームプロジェクトで Android を扱う際の推奨される方法となる予定です。準備が整い次第、以前と同様に短い `android` という名前を使用できるように、必要な移行手順を提供する予定です。

### 新しい Android ソースセットレイアウトがデフォルトで有効化 {id="new-android-source-set-layout-enabled-by-default"}

Kotlin 1.9.0 より、新しい Android ソースセットレイアウトがデフォルトになりました。これにより、さまざまな点で混乱を招いていた以前のディレクトリ命名スキーマが置き換えられます。新しいレイアウトには、多くの利点があります。

* 型セマンティクスの簡素化 – 新しい Android ソースレイアウトは、さまざまなタイプのソースセットを明確に区別するのに役立つ、明確で一貫した命名規則を提供します。
* ソースディレクトリ配置の改善 – 新しいレイアウトにより `SourceDirectories` の配置が一貫したものになり、コードの整理やソースファイルの特定が容易になります。
* Gradle コンフィグレーションの明確な命名スキーマ – `KotlinSourceSets` と `AndroidSourceSets` の両方において、スキーマの整合性と予測可能性が向上しました。

新しいレイアウトには Android Gradle プラグインバージョン 7.0 以降が必要であり、Android Studio 2022.3 以降でサポートされています。`build.gradle(.kts)` ファイルで必要な変更を行うには、[移行ガイド](https://kotlinlang.org/docs/multiplatform/multiplatform-android-layout.html) を参照してください。

### Gradle コンフィグレーションキャッシュのプレビュー {id="preview-of-the-gradle-configuration-cache"}

<p id="preview-of-gradle-configuration-cache">Kotlin 1.9.0 では、マルチプラットフォームライブラリにおける <a href="https://docs.gradle.org/current/userguide/configuration_cache.html">Gradle コンフィグレーションキャッシュ</a>のサポートが追加されました。ライブラリの作者であれば、ビルドパフォーマンスの向上の恩恵をすでに享受できます。</p>

Gradle コンフィグレーションキャッシュは、後続のビルドで設定フェーズの結果を再利用することにより、ビルドプロセスを高速化します。この機能は Gradle 8.1 から Stable になりました。有効にするには、[Gradle ドキュメント](https://docs.gradle.org/current/userguide/configuration_cache.html#config_cache:usage) の手順に従ってください。

> Kotlin Multiplatform プラグインは、Xcode 統合タスクや [Kotlin CocoaPods Gradle プラグイン](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-dsl-reference.html) での Gradle コンフィグレーションキャッシュをまだサポートしていません。今後の Kotlin リリースでこの機能を追加する予定です。
>
{style="note"}

## Kotlin/Wasm {id="kotlin-wasm"}

Kotlin チームは、新しい Kotlin/Wasm ターゲットの実験を続けています。本リリースでは、いくつかのパフォーマンス向上と [サイズ関連の最適化](#size-related-optimizations)、および [JavaScript 相互運用のアップデート](#updates-in-javascript-interop) が導入されています。

### サイズ関連の最適化 {id="size-related-optimizations"}

Kotlin 1.9.0 では、WebAssembly（Wasm）プロジェクトの大幅なサイズ改善が導入されています。2つの「Hello World」プロジェクトを比較すると、Kotlin 1.9.0 の Wasm のコードフットプリントは、Kotlin 1.8.20 よりも10倍以上小さくなっています。

![Kotlin/Wasm size-related optimizations](wasm-1-9-0-size-improvements.png){width=700}

これらのサイズ最適化により、Kotlin コードで Wasm プラットフォームをターゲットにする際のリソース利用の効率化とパフォーマンスの向上が実現します。

### JavaScript 相互運用のアップデート {id="updates-in-javascript-interop"}

今回の Kotlin アップデートでは、Kotlin/Wasm における Kotlin と JavaScript 間の相互運用性に変更が加えられています。Kotlin/Wasm は [Experimental（実験的）](components-stability.md#stability-levels-explained) な機能であるため、その相互運用性には特定の制限が適用されます。

#### Dynamic 型の制限 {id="restriction-of-dynamic-types"}

バージョン 1.9.0 より、Kotlin は Kotlin/Wasm における `Dynamic` 型の使用をサポートしなくなりました。これは非推奨となり、代わりに JavaScript の相互運用性を容易にする新しい汎用型 `JsAny` が推奨されます。

詳細については、[Kotlin/Wasm の JavaScript との相互運用性](wasm-js-interop.md) のドキュメントを参照してください。

#### 非外部型の制限 {id="restriction-of-non-external-types"}

Kotlin/Wasm は、JavaScript との間で値をやり取りする際、特定の Kotlin 静的型の変換をサポートしています。これらのサポート対象の型には以下が含まれます。

* 符号付き数値、`Boolean`、`Char` などのプリミティブ型。
* `String`。
* 関数型。

その他の型は不透明な参照（opaque references）として変換なしで渡されていたため、JavaScript と Kotlin のサブタイピングの間で不整合が生じていました。

これに対処するため、Kotlin は JavaScript 相互運用を適切にサポートされた型のセットに制限します。Kotlin 1.9.0 以降、Kotlin/Wasm の JavaScript 相互運用では、external 型、プリミティブ型、文字列型、および関数型のみがサポートされます。さらに、JavaScript 相互運用で使用できる Kotlin/Wasm オブジェクトへのハンドルを表すために、`JsReference` という個別の明示的な型が導入されました。

詳細については、[Kotlin/Wasm の JavaScript との相互運用性](wasm-js-interop.md) のドキュメントを参照してください。

### Kotlin Playground での Kotlin/Wasm {id="kotlin-wasm-in-kotlin-playground"}

Kotlin Playground は Kotlin/Wasm ターゲットをサポートしています。
Kotlin/Wasm をターゲットとする Kotlin コードを記述、実行、共有できます。[ぜひお試しください！](https://pl.kotl.in/HDFAvimga)

> Kotlin/Wasm を使用するには、ブラウザで実験的機能を有効にする必要があります。
>
> [これらの機能を有効にする方法の詳細](wasm-faq.md)。
>
{style="note"}

```kotlin
import kotlin.time.*
import kotlin.time.measureTime

fun main() {
    println("Hello from Kotlin/Wasm!")
    computeAck(3, 10)
}

tailrec fun ack(m: Int, n: Int): Int = when {
    m == 0 -> n + 1
    n == 0 -> ack(m - 1, 1)
    else -> ack(m - 1, ack(m, n - 1))
}

fun computeAck(m: Int, n: Int) {
    var res = 0
    val t = measureTime {
        res = ack(m, n)
    }
    println()
    println("ack($m, $n) = ${res}")
    println("duration: ${t.inWholeNanoseconds / 1e6} ms")
}
```
{kotlin-runnable="true" id="kotlin-whats-new-1-9-0-kotlin-wasm-playground"}

## Kotlin/JS {id="kotlin-js"}

このリリースでは、従来の Kotlin/JS コンパイラの削除、Kotlin/JS Gradle プラグインの非推奨化、および ES2015 の実験的サポートを含む、Kotlin/JS に関するアップデートが導入されています。

* [従来の Kotlin/JS コンパイラの削除](#removal-of-the-old-kotlin-js-compiler)
* [Kotlin/JS Gradle プラグインの非推奨化](#deprecation-of-the-kotlin-js-gradle-plugin)
* [external enum の非推奨化](#deprecation-of-external-enum)
* [ES2015 クラスおよびモジュールの実験的サポート](#experimental-support-for-es2015-classes-and-modules)
* [JS 本番用ディストリビューションのデフォルト出力先の変更](#changed-default-destination-of-js-production-distribution)
* [stdlib-js からの org.w3c 宣言の抽出](#extract-org-w3c-declarations-from-stdlib-js)

> バージョン 1.9.0 より、[部分的なライブラリリンケージ](#library-linkage-in-kotlin-native) は Kotlin/JS でも有効になります。
>
{style="note"}

### 従来の Kotlin/JS コンパイラの削除 {id="removal-of-the-old-kotlin-js-compiler"}

Kotlin 1.8.0 において、IR ベースのバックエンドが [Stable](components-stability.md) になったことを [発表しました](whatsnew18.md#stable-js-ir-compiler-backend)。それ以降、コンパイラを指定しないとエラーになり、従来のコンパイラを使用すると警告が出るようになっていました。

Kotlin 1.9.0 では、古いバックエンドを使用するとエラーになります。IR コンパイラへの移行をお願いいたします。

### Kotlin/JS Gradle プラグインの非推奨化 {id="deprecation-of-the-kotlin-js-gradle-plugin"}

Kotlin 1.9.0 より、`kotlin-js` Gradle プラグインは非推奨となりました。代わりに `js()` ターゲットを指定した `kotlin-multiplatform` Gradle プラグインを使用することをお勧めします。

Kotlin/JS Gradle プラグインの機能は実質的に `kotlin-multiplatform` プラグインと重複しており、内部では同じ実装を共有していました。この重複が混乱を招き、Kotlin チームのメンテナンス負荷を増大させていました。

移行手順については、[Kotlin Multiplatform 互換性ガイド](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#migration-from-kotlin-js-gradle-plugin-to-kotlin-multiplatform-gradle-plugin) を参照してください。ガイドに記載されていない問題が見つかった場合は、[課題トラッカー](http://kotl.in/issue) に報告してください。

### external enum の非推奨化 {id="deprecation-of-external-enum"}

Kotlin 1.9.0 では、Kotlin の外部には存在できない `entries` のような静的 enum メンバーに関する問題のため、external enum の使用が非推奨になります。代わりに、object サブクラスを持つ external sealed class を使用することをお勧めします。

```kotlin
// 変更前
external enum class ExternalEnum { A, B }

// 変更後
external sealed class ExternalEnum {
    object A: ExternalEnum
    object B: ExternalEnum
}
```
{validate="false"}

object サブクラスを持つ external sealed class に切り替えることで、デフォルトメソッドに関連する問題を回避しながら、external enum と同様の機能を実現できます。

Kotlin 1.9.0 以降、external enum の使用は非推奨としてマークされます。互換性と将来のメンテナンスのため、推奨される external sealed class の実装を使用するようにコードを更新することをお勧めします。

### ES2015 クラスおよびモジュールの実験的サポート {id="experimental-support-for-es2015-classes-and-modules"}

本リリースでは、ES2015 モジュールおよび ES2015 クラスの生成に対する [Experimental（実験的）](components-stability.md#stability-levels-explained) なサポートが導入されています。
* モジュールは、コードベースを簡素化し、保守性を向上させる方法を提供します。
* クラスによりオブジェクト指向プログラミング（OOP）の原則を組み込むことができ、よりクリーンで直感的なコードになります。

これらの機能を有効にするには、`build.gradle.kts` ファイルを適宜更新してください。

```kotlin
// build.gradle.kts
kotlin {
    js(IR) {
        useEsModules() // ES2015 モジュールを有効化
        browser()
    }
}

// ES2015 クラス生成を有効化
tasks.withType<KotlinJsCompile>().configureEach {
    kotlinOptions {
        useEsClasses = true
    }
}
```
{validate="false"}

[ES2015（ECMAScript 2015、ES6）について詳しくは公式ドキュメントをご覧ください](https://262.ecma-international.org/6.0/)。

### JS 本番用ディストリビューションのデフォルト出力先の変更 {id="changed-default-destination-of-js-production-distribution"}

Kotlin 1.9.0 より前は、ディストリビューションのターゲットディレクトリは `build/distributions` でした。しかし、これは Gradle アーカイブの一般的なディレクトリです。この問題を解決するため、Kotlin 1.9.0 ではデフォルトのディストリビューションターゲットディレクトリを `build/dist/<targetName>/<binaryName>` に変更しました。

たとえば、`productionExecutable` は以前は `build/distributions` にありましたが、Kotlin 1.9.0 では `build/dist/js/productionExecutable` に配置されます。

> これらのビルド結果を使用するパイプラインがある場合は、必ずディレクトリを更新してください。
>
{style="warning"}

### stdlib-js からの org.w3c 宣言の抽出 {id="extract-org-w3c-declarations-from-stdlib-js"}

Kotlin 1.9.0 以降、`stdlib-js` には `org.w3c` 宣言が含まれなくなりました。代わりに、これらの宣言は独立した Gradle 依存関係に移動されました。`build.gradle.kts` ファイルに Kotlin Multiplatform Gradle プラグインを追加すると、標準ライブラリと同様に、これらの宣言が自動的にプロジェクトに含まれます。

手動での対応や移行作業は不要です。必要な調整は自動的に処理されます。

## Gradle {id="gradle"}

Kotlin 1.9.0 には、新しい Gradle コンパイラオプションをはじめとする多くの機能が追加されています。

* [削除された classpath プロパティ](#removed-classpath-property)
* [新しい Gradle コンパイラオプション](#new-compiler-options)
* [Kotlin/JVM 向けのプロジェクトレベルのコンパイラオプション](#project-level-compiler-options-for-kotlin-jvm)
* [Kotlin/Native モジュール名用のコンパイラオプション](#compiler-option-for-kotlin-native-module-name)
* [公式 Kotlin ライブラリ用の個別のコンパイラプラグイン](#separate-compiler-plugins-for-official-kotlin-libraries)
* [サポートされる最小バージョンの引き上げ](#incremented-minimum-supported-version)
* [kapt が Gradle タスクの先行作成を引き起こさないように改善](#kapt-doesn-t-cause-eager-task-creation-in-gradle)
* [JVM ターゲット検証モードのプログラムによる設定](#programmatic-configuration-of-the-jvm-target-validation-mode)

### 削除された classpath プロパティ {id="removed-classpath-property"}

Kotlin 1.7.0 において、`KotlinCompile` タスクのプロパティである `classpath` の非推奨サイクルの開始を発表しました。非推奨レベルは Kotlin 1.8.0 で `ERROR` に引き上げられました。本リリースにおいて、ついに `classpath` プロパティが削除されました。今後はすべてのコンパイルタスクで、コンパイルに必要なライブラリのリストとして `libraries` 入力を使用する必要があります。

### 新しいコンパイラオプション {id="new-compiler-options"}

Kotlin Gradle プラグインは、オプトインおよびコンパイラのプログレッシブモード（progressive mode）用の新しいプロパティを提供するようになりました。

* 新しい API にオプトインするには、`optIn` プロパティを使用して `optIn.set(listOf(a, b, c))` のように文字列のリストを渡すことができるようになりました。
* プログレッシブモードを有効にするには、`progressiveMode.set(true)` を使用します。

### Kotlin/JVM 向けのプロジェクトレベルのコンパイラオプション {id="project-level-compiler-options-for-kotlin-jvm"}

Kotlin 1.9.0 より、`kotlin` 設定ブロック内で新しい `compilerOptions` ブロックが利用可能になりました。

```kotlin
kotlin {
    compilerOptions {
        jvmTarget.set(JVM.Target_11)
    }
}
```
{validate="false"}

これにより、コンパイラオプションの設定が大幅に容易になります。ただし、いくつかの重要な点に注意してください。

* この設定はプロジェクトレベルでのみ機能します。
* Android プラグインの場合、このブロックは以下と同じオブジェクトを設定します。

```kotlin
android {
    kotlinOptions {}
}
```
{validate="false"}

* `android.kotlinOptions` と `kotlin.compilerOptions` の設定ブロックは互いに上書きし合います。ビルドファイル内で最後（一番下）にあるブロックが常に有効になります。
* `moduleName` がプロジェクトレベルで設定されている場合、コンパイラに渡される際にその値が変更される可能性があります。これは `main` のコンパイルでは発生しませんが、テストソースなどの他のタイプの場合、Kotlin Gradle プラグインによって `_test` サフィックスが追加されます。
* `tasks.withType<KotlinJvmCompile>().configureEach {}`（または `tasks.named<KotlinJvmCompile>("compileKotlin") { }`）内の設定は、`kotlin.compilerOptions` と `android.kotlinOptions` の両方を上書きします。

### Kotlin/Native モジュール名用のコンパイラオプション {id="compiler-option-for-kotlin-native-module-name"}

Kotlin/Native の [`module-name`](compiler-reference.md#module-name-name-native) コンパイラオプションが、Kotlin Gradle プラグインで簡単に利用できるようになりました。

このオプションはコンパイルモジュールの名前を指定し、Objective-C にエクスポートされる宣言のプレフィックス名を追加するためにも使用できます。

Gradle ビルドファイルの `compilerOptions` ブロックで直接モジュール名を設定できるようになりました。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks.named<org.jetbrains.kotlin.gradle.tasks.KotlinNativeCompile>("compileKotlinLinuxX64") {
    compilerOptions {
        moduleName.set("my-module-name")
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks.named("compileKotlinLinuxX64", org.jetbrains.kotlin.gradle.tasks.KotlinNativeCompile.class) {
    compilerOptions {
        moduleName = "my-module-name"
    }
}
```

</tab>
</tabs>

### 公式 Kotlin ライブラリ用の個別のコンパイラプラグイン {id="separate-compiler-plugins-for-official-kotlin-libraries"}

Kotlin 1.9.0 では、公式ライブラリ用のコンパイラプラグインが個別に導入されました。以前は、コンパイラプラグインは対応する Gradle プラグインに組み込まれていました。そのため、Gradle ビルドの Kotlin ランタイムバージョンよりも高い Kotlin バージョンに対してコンパイラプラグインがコンパイルされていた場合、互換性の問題が発生することがありました。

今後はコンパイラプラグインが個別の依存関係として追加されるため、古い Gradle バージョンとの互換性の問題に直面することはなくなります。新しいアプローチのもう1つの大きな利点は、新しいコンパイラプラグインを [Bazel](https://bazel.build/) などの他のビルドシステムでも使用できることです。

Maven Central に現在公開されている新しいコンパイラプラグインのリストは以下のとおりです。

* kotlin-atomicfu-compiler-plugin
* kotlin-allopen-compiler-plugin
* kotlin-lombok-compiler-plugin
* kotlin-noarg-compiler-plugin
* kotlin-sam-with-receiver-compiler-plugin
* kotlinx-serialization-compiler-plugin

各プラグインには対応する `-embeddable` 版が存在します。たとえば、`kotlin-allopen-compiler-plugin-embeddable` は、スクリプトアーティファクトのデフォルトオプションである `kotlin-compiler-embeddable` アーティファクトと連携するように設計されています。

Gradle はこれらのプラグインをコンパイラ引数として追加します。既存のプロジェクトで変更を加える必要はありません。

### サポートされる最小バージョンの引き上げ {id="incremented-minimum-supported-version"}

Kotlin 1.9.0 より、サポートされる Android Gradle プラグインの最小バージョンは 4.2.2 になりました。

[利用可能な Gradle バージョンと Kotlin Gradle プラグインの互換性については、ドキュメントを参照してください](gradle-configure-project.md#apply-the-plugin)。

### kapt が Gradle タスクの先行作成を引き起こさないように改善 {id="kapt-doesn-t-cause-eager-task-creation-in-gradle"}

1.9.0 より前は、[kapt コンパイラプラグイン](kapt.md) が設定済みの Kotlin コンパイルタスクのインスタンスを要求することにより、タスクの先行作成（eager task creation）を引き起こしていました。この動作は Kotlin 1.9.0 で修正されました。`build.gradle.kts` ファイルでデフォルトの設定を使用している場合、この変更による影響はありません。

> カスタム構成を使用している場合、セットアップに悪影響が出る可能性があります。
> たとえば、Gradle の tasks API を使用して `KotlinJvmCompile` タスクを変更している場合は、ビルドスクリプト内の `KaptGenerateStubs` タスクも同様に変更する必要があります。
>
> たとえば、スクリプトに `KotlinJvmCompile` タスクに対する以下の設定がある場合:
> ```kotlin
> tasks.named<KotlinJvmCompile>("compileKotlin") { // カスタム設定 }
> ```
> {validate="false"}
>
> この場合、同じ変更が `KaptGenerateStubs` タスクの一部としても含まれていることを確認する必要があります。
> ```kotlin
> tasks.named<KaptGenerateStubs>("kaptGenerateStubs") { // カスタム設定 }
>```
> {validate="false"}
> 
{style="warning"}

詳細については、[YouTrack のチケット](https://youtrack.jetbrains.com/issue/KT-54468/KAPT-Gradle-plugin-causes-eager-task-creation) を参照してください。

### JVM ターゲット検証モードのプログラムによる設定 {id="programmatic-configuration-of-the-jvm-target-validation-mode"}

Kotlin 1.9.0 より前は、Kotlin と Java の間の JVM ターゲットの非互換性の検出を調整する方法は1つしかありませんでした。プロジェクト全体に対して `gradle.properties` で `kotlin.jvm.target.validation.mode=ERROR` を設定する必要がありました。

`build.gradle.kts` ファイル内のタスクレベルでも設定できるようになりました。

```kotlin
tasks.named<org.jetbrains.kotlin.gradle.tasks.KotlinJvmCompile>("compileKotlin") {
    jvmTargetValidationMode.set(org.jetbrains.kotlin.gradle.dsl.jvm.JvmTargetValidationMode.WARNING)
}
```
{validate="false"}

## 標準ライブラリ {id="standard-library"}

Kotlin 1.9.0 には、標準ライブラリに関する優れた改善がいくつか含まれています。
* [`..<` 演算子](#stable-operator-for-open-ended-ranges) および [time API](#stable-time-api) が Stable になりました。
* [Kotlin/Native 標準ライブラリが徹底的に見直され、更新されました](#the-kotlin-native-standard-library-s-journey-towards-stabilization)。
* [`@Volatile` アノテーションがより多くのプラットフォームで使用できるようになりました](#stable-volatile-annotation)。
* [名前で正規表現キャプチャグループを取得する**共通**関数が追加されました](#new-common-function-to-get-regex-capture-group-by-name)。
* [16進数のフォーマットとパースを行う `HexFormat` クラスが導入されました](#new-hexformat-class-to-format-and-parse-hexadecimals)。

### 終端を含まない範囲を表す ..< 演算子の安定化 {id="stable-operator-for-open-ended-ranges"}

[Kotlin 1.7.20](whatsnew1720.md#preview-of-the-operator-for-creating-open-ended-ranges) で導入され、1.8.0 で言語機能として Stable になった終端を含まない範囲（open-ended range）のための新しい `..<` 演算子ですが、1.9.0 ではこの範囲を扱う標準ライブラリ API も Stable になりました。

調査によると、新しい `..<` 演算子を使用することで、終端を含まない範囲が宣言されていることが理解しやすくなります。中置関数 [`until`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.ranges/until.html) を使用している場合、上限が含まれると誤認してしまうミスが起こりやすくなります。

以下は `until` 関数を使用した例です。

```kotlin
fun main() {
    for (number in 2 until 10) {
        if (number % 2 == 0) {
            print("$number ")
        }
    }
    // 2 4 6 8
}
```
{validate="false"}

そして以下が、新しい `..<` 演算子を使用した例です。

```kotlin
fun main() {
    for (number in 2..<10) {
        if (number % 2 == 0) {
            print("$number ")
        }
    }
    // 2 4 6 8
}
```
{validate="false"}

> IntelliJ IDEA バージョン 2023.1.1 以降では、`..<` 演算子を使用できる場所をハイライトする新しいコードインスペクションが利用可能です。
>
{style="note"}

この演算子で何ができるかの詳細については、[Kotlin 1.7.20 の新機能](whatsnew1720.md#preview-of-the-operator-for-creating-open-ended-ranges) を参照してください。

### time API の安定化 {id="stable-time-api"}

1.3.50 以降、新しい時間計測 API のプレビューを提供してきました。この API の duration（期間）部分は 1.6.0 で Stable になりました。1.9.0 では、残りの時間計測 API も Stable になりました。

従来の time API では `measureTimeMillis` や `measureNanoTime` 関数が提供されていましたが、これらは直感的に使用できるものではありませんでした。両者が異なる単位で時間を測定することは明確であるものの、`measureTimeMillis` が時間測定に[ウォールクロック（実時間）](https://en.wikipedia.org/wiki/Elapsed_real_time) を使用しているのに対し、`measureNanoTime` が単調増加時間ソース（monotonic time source）を使用していることは自明ではありませんでした。新しい time API は、この問題やその他の問題を解決し、API をよりユーザーフレンドリーにしています。

新しい time API を使用すると、以下が簡単に実行できます。
* 単調増加時間ソースを使用して、希望の時間単位でコードの実行時間を測定する。
* ある時点（moment in time）をマークする。
* 2つの時点を比較し、その差を求める。
* 特定の時点からどれだけの時間が経過したかを確認する。
* 現在時刻が特定の時点を過ぎたかどうかを確認する。

#### コード実行時間の測定 {id="measure-code-execution-time"}

コードブロックの実行にかかった時間を測定するには、[`measureTime`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/measure-time.html) インライン関数を使用します。

コードブロックの実行にかかった時間を測定し、**かつ**そのコードブロックの結果を返すには、[`measureTimedValue`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/measure-timed-value.html) インライン関数を使用します。

デフォルトでは、どちらの関数も単調増加時間ソースを使用します。ただし、経過実時間（elapsed real-time）ソースを使用したい場合は、そのようにすることも可能です。
たとえば Android では、デフォルトの時間ソースである `System.nanoTime()` はデバイスがアクティブな間のみ時間をカウントします。デバイスがディープスリープに入ると時間の追跡が失われます。デバイスがディープスリープ中も時間を追跡するには、代わりに [`SystemClock.elapsedRealtimeNanos()`](https://developer.android.com/reference/android/os/SystemClock#elapsedRealtimeNanos()) を使用する時間ソースを作成できます。

```kotlin
object RealtimeMonotonicTimeSource : AbstractLongTimeSource(DurationUnit.NANOSECONDS) {
    override fun read(): Long = SystemClock.elapsedRealtimeNanos()
}
```
{validate="false"}

#### 時間の差のマーキングと測定 {id="mark-and-measure-differences-in-time"}

特定の時点をマークするには、[`TimeSource`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-time-source/) インターフェースと [`markNow()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-time-source/mark-now.html) 関数を使用して [`TimeMark`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-time-mark/) を作成します。同じ時間ソースからの `TimeMark` 間の差を測定するには、減算演算子（`-`）を使用します。

```kotlin
import kotlin.time.*

fun main() {
    val timeSource = TimeSource.Monotonic
    val mark1 = timeSource.markNow()
    Thread.sleep(500) // 0.5 秒スリープ
    val mark2 = timeSource.markNow()

    repeat(4) { n ->
        val mark3 = timeSource.markNow()
        val elapsed1 = mark3 - mark1
        val elapsed2 = mark3 - mark2

        println("Measurement 1.${n + 1}: elapsed1=$elapsed1, elapsed2=$elapsed2, diff=${elapsed1 - elapsed2}")
    }
    // タイムマーク同士を比較することも可能です。
    println(mark2 > mark1) // mark2 は mark1 より後に取得されたため、true になります。
}
```
{kotlin-runnable="true" id="kotlin-whats-new-time-elapsed"}

期限（デッドライン）が過ぎたか、タイムアウトに達したかを確認するには、[`hasPassedNow()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-time-mark/has-passed-now.html) および [`hasNotPassedNow()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.time/-time-mark/has-not-passed-now.html) 拡張関数を使用します。

```kotlin
import kotlin.time.*
import kotlin.time.Duration.Companion.seconds

fun main() {
    val timeSource = TimeSource.Monotonic
    val mark1 = timeSource.markNow()
    val fiveSeconds: Duration = 5.seconds
    val mark2 = mark1 + fiveSeconds

    // まだ 5 秒経過していません
    println(mark2.hasPassedNow())
    // false

    // 6 秒待機します
    Thread.sleep(6000)
    println(mark2.hasPassedNow())
    // true
}
```
{kotlin-runnable="true" id="kotlin-whats-new-time-passednow"}

### Kotlin/Native 標準ライブラリの安定化に向けた道のり {id="the-kotlin-native-standard-library-s-journey-towards-stabilization"}

Kotlin/Native の標準ライブラリの成長に伴い、高い基準を満たしていることを確認するための完全な見直しを行う時期が来たと判断しました。その一環として、既存の**すべての**パブリックシグネチャを慎重にレビューしました。各シグネチャについて、以下を満たしているかどうかを検討しました。

* 独自の目的を持っているか。
* 他の Kotlin API と一貫性があるか。
* JVM 向けの対応する機能と同様の振る舞いをするか。
* 将来性があるか。

これらの考慮事項に基づき、以下の決定のいずれかを下しました。
* Stable に設定。
* Experimental に設定。
* `private` としてマーク。
* 動作を変更。
* 別の場所に移動。
* 非推奨（Deprecated）に設定。
* 廃止予定（Obsolete）としてマーク。

> 既存のシグネチャが以下のように変更された場合:
> * 別のパッケージに移動された場合、元のパッケージにもシグネチャは残りますが、非推奨レベル `WARNING` で非推奨になります。IntelliJ IDEA はコードインスペクション時に代替案を自動的に提案します。
> * 非推奨になった場合、非推奨レベル `WARNING` で非推奨になります。
> * 廃止予定（obsolete）としてマークされた場合、引き続き使用できますが、将来的に置き換えられます。
>
{style="note"}

レビュー結果のすべてをここに列挙することはしませんが、いくつかのハイライトを挙げます。
* Atomics API を安定化しました。
* [`kotlinx.cinterop`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlinx.cinterop/) を Experimental に設定し、パッケージを使用するために異なるオプトインを要求するようにしました。詳細については、[明示的な C 相互運用性の安定性保証](#explicit-c-interoperability-stability-guarantees) を参照してください。
* [`Worker`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native.concurrent/-worker/) クラスおよびその関連 API を廃止予定としてマークしました。
* [`BitSet`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native/-bit-set/) クラスを廃止予定としてマークしました。
* `kotlin.native.internal` パッケージ内のすべての `public` API を `private` としてマークするか、他のパッケージに移動しました。

#### 明示的な C 相互運用性の安定性保証 {id="explicit-c-interoperability-stability-guarantees"}

API の高い品質を維持するため、[`kotlinx.cinterop`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlinx.cinterop/) を Experimental にすることを決定しました。`kotlinx.cinterop` は徹底的に試用・テストされてきましたが、Stable にするのに十分納得できる状態になるまでには、まだ改善の余地があります。相互運用のためにこの API を使用することは推奨しますが、プロジェクト内の特定の領域にその使用を限定することをお勧めします。そうすることで、この API を Stable に向けて進化させ始めた際の移行が容易になります。

ポインタなどの C ライクな外部 API を使用する場合は、`@OptIn(ExperimentalForeignApi)` でオプトインする必要があります。そうしないとコードがコンパイルされません。

Objective-C/Swift の相互運用性をカバーする `kotlinx.cinterop` の残りの部分を使用するには、`@OptIn(BetaInteropApi)` でオプトインする必要があります。オプトインせずにこの API を使用しようとすると、コードはコンパイルされますが、コンパイラはどのような動作が期待されるかを明確に説明する警告を出力します。

これらのアノテーションの詳細については、[`Annotations.kt`](https://github.com/JetBrains/kotlin/blob/master/kotlin-native/Interop/Runtime/src/main/kotlin/kotlinx/cinterop/Annotations.kt) のソースコードを参照してください。

このレビューに伴う**すべての**変更の詳細については、[YouTrack のチケット](https://youtrack.jetbrains.com/issue/KT-55765) を参照してください。

皆様からのフィードバックをお待ちしております！[チケット](https://youtrack.jetbrains.com/issue/KT-57728) にコメントすることで、直接フィードバックをお寄せいただけます。

### 安定版の @Volatile アノテーション {id="stable-volatile-annotation"}

`var` プロパティに `@Volatile` をアノテーションすると、バッキングフィールドにマークが付けられ、このフィールドへの読み書きがアトミックになり、書き込みが常に他のスレッドから見えるようになります。

1.8.20 より前は、共通の標準ライブラリで [`kotlin.jvm.Volatile` アノテーション](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-volatile/) が利用可能でした。しかし、このアノテーションは JVM 上でのみ有効でした。他のプラットフォームで使用した場合は無視され、エラーにつながっていました。

1.8.20 では、実験的な共通アノテーションである `kotlin.concurrent.Volatile` を導入し、JVM と Kotlin/Native の両方でプレビューできるようにしました。

Kotlin 1.9.0 では、`kotlin.concurrent.Volatile` が Stable になりました。マルチプラットフォームプロジェクトで `kotlin.jvm.Volatile` を使用している場合は、`kotlin.concurrent.Volatile` に移行することをお勧めします。

### 名前で正規表現キャプチャグループを取得する新しい共通関数 {id="new-common-function-to-get-regex-capture-group-by-name"}

1.9.0 より前は、正規表現の一致結果から名前によって正規表現キャプチャグループを取得するための拡張機能が各プラットフォームごとに存在していました。しかし、共通の関数はありませんでした。標準ライブラリが JVM ターゲット 1.6 および 1.7 をサポートしていたため、Kotlin 1.8.0 より前には共通関数を用意することができませんでした。

Kotlin 1.8.0 現在、標準ライブラリは JVM ターゲット 1.8 でコンパイルされています。そのため 1.9.0 では、正規表現の一致結果から名前によってグループの内容を取得するために使用できる**共通**の [`groups`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/-match-result/groups.html) 関数が提供されるようになりました。これは、特定のキャプチャグループに属する正規表現の一致結果にアクセスしたい場合に便利です。

以下は、`city`、`state`、`areaCode` という3つのキャプチャグループを含む正規表現の例です。これらのグループ名を使用して、一致した値にアクセスできます。

```kotlin
fun main() {
    val regex = """\b(?<city>[A-Za-z\s]+),\s(?<state>[A-Z]{2}):\s(?<areaCode>[0-9]{3})\b""".toRegex()
    val input = "Coordinates: Austin, TX: 123"
    
    val match = regex.find(input)!!
    println(match.groups["city"]?.value)
    // Austin
    println(match.groups["state"]?.value)
    // TX
    println(match.groups["areaCode"]?.value)
    // 123
}
```
{validate="false"}

### 親ディレクトリを作成する新しいパスユーティリティ {id="new-path-utility-to-create-parent-directories"}

1.9.0 には、必要なすべての親ディレクトリとともに新しいファイルを作成するために使用できる新しい `createParentDirectories()` 拡張関数が追加されました。`createParentDirectories()` にファイルパスを渡すと、親ディレクトリがすでに存在するかどうかを確認します。存在する場合は何もしません。存在しない場合は、作成してくれます。

`createParentDirectories()` は、ファイルをコピーする際に特に役立ちます。たとえば、`copyToRecursively()` 関数と組み合わせて使用できます。

 ```kotlin
sourcePath.copyToRecursively(
    destinationPath.createParentDirectories(), 
    followLinks = false
 )
 ```
{validate="false"}

### 16進数のフォーマットとパースを行う新しい HexFormat クラス {id="new-hexformat-class-to-format-and-parse-hexadecimals"}

> 新しい `HexFormat` クラスおよび関連する拡張関数は [Experimental（実験的）](components-stability.md#stability-levels-explained) であり、使用するには `@OptIn(ExperimentalStdlibApi::class)` またはコンパイラ引数 `-opt-in=kotlin.ExperimentalStdlibApi` でオプトインできます。
>
{style="warning"}

1.9.0 では、数値と16進数文字列の相互変換を可能にする実験的機能として、[`HexFormat`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/-hex-format/) クラスおよび関連する拡張関数が提供されています。具体的には、拡張関数を使用して、16進数文字列と `ByteArray` またはその他の数値型（`Int`、`Short`、`Long`）との間で変換を行うことができます。

例:

```kotlin
println(93.toHexString()) // "0000005d"
```
{validate="false"}

`HexFormat` クラスには、`HexFormat{}` ビルダーで設定できるフォーマットオプションが含まれています。

`ByteArray` を扱う場合、プロパティによって設定可能な以下のオプションがあります。

| オプション | 説明 |
|--|--|
| `upperCase` | 16進数の文字を大文字にするか小文字にするか。デフォルトでは小文字と見なされます（`upperCase = false`）。 |
| `bytes.bytesPerLine` | 1行あたりの最大バイト数。 |
| `bytes.bytesPerGroup` | 1グループあたりの最大バイト数。 |
| `bytes.bytesSeparator` | バイト間の区切り文字。デフォルトではなし。 |
| `bytes.bytesPrefix` | 各バイトの2桁の16進数表現の直前に置く文字列。デフォルトではなし。 |
| `bytes.bytesSuffix` | 各バイトの2桁の16進数表現の直後に置く文字列。デフォルトではなし。 |

例:

```kotlin
val macAddress = "001b638445e6".hexToByteArray()

// HexFormat{} ビルダーを使用して 16進数文字列をコロンで区切る
println(macAddress.toHexString(HexFormat { bytes.byteSeparator = ":" }))
// "00:1b:63:84:45:e6"

// HexFormat{} ビルダーを使用して以下を実行:
// * 16進数文字列を大文字にする
// * バイトを2つずつグループ化する
// * ピリオドで区切る
val threeGroupFormat = HexFormat { upperCase = true; bytes.bytesPerGroup = 2; bytes.groupSeparator = "." }

println(macAddress.toHexString(threeGroupFormat))
// "001B.6384.45E6"
```
{validate="false"}

数値型を扱う場合、プロパティによって設定可能な以下のオプションがあります。

| オプション | 説明 |
|--|--|
| `number.prefix` | 16進数文字列のプレフィックス。デフォルトではなし。 |
| `number.suffix` | 16進数文字列のサフィックス。デフォルトではなし。 |
| `number.removeLeadingZeros` | 16進数文字列の先頭のゼロを削除するかどうか。デフォルトでは、先頭のゼロは削除されません（`number.removeLeadingZeros = false`）。 |

例:

```kotlin
// HexFormat{} ビルダーを使用してプレフィックス "0x" を持つ 16進数をパースする
println("0x3a".hexToInt(HexFormat { number.prefix = "0x" })) // "58"
```
{validate="false"}

## ドキュメントのアップデート {id="documentation-updates"}

Kotlin のドキュメントにいくつかの注目すべき変更が加えられました。
* [Kotlin ツアー](kotlin-tour-welcome.md) – 理論と実践の両方の章を通じて、Kotlin プログラミング言語の基礎を学びます。
* [Android ソースセットレイアウト](https://kotlinlang.org/docs/multiplatform/multiplatform-android-layout.html) – 新しい Android ソースセットレイアウトについて学びます。
* [Kotlin Multiplatform 互換性ガイド](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html) – Kotlin Multiplatform でプロジェクトを開発する際に遭遇する可能性のある非互換の変更について学びます。
* [Kotlin Wasm](wasm-overview.md) – Kotlin/Wasm と、Kotlin Multiplatform プロジェクトでの使用方法について学びます。

## Kotlin 1.9.0 のインストール {id="install-kotlin-1-9-0"}

### IDE バージョンの確認 {id="check-the-ide-version"}

[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 2022.3.3 および 2023.1.1 は、Kotlin プラグインをバージョン 1.9.0 にアップデートすることを自動的に提案します。IntelliJ IDEA 2023.2 には Kotlin 1.9.0 プラグインが含まれる予定です。

Android Studio Giraffe (223) および Hedgehog (231) は、今後のリリースで Kotlin 1.9.0 をサポートする予定です。

新しいコマンドラインコンパイラは、[GitHub のリリースページ](https://github.com/JetBrains/kotlin/releases/tag/v1.9.0) からダウンロードできます。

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

リポジトリが指定されていない場合、Gradle は廃止された JCenter リポジトリを使用するため、Kotlin アーティファクトで問題が発生する可能性があります。

## Kotlin 1.9.0 互換性ガイド {id="compatibility-guide-for-kotlin-1-9-0"}

Kotlin 1.9.0 は機能リリースであるため、以前のバージョンの言語向けに記述されたコードと互換性のない変更が含まれる可能性があります。これらの変更の詳細なリストについては、[Kotlin 1.9.0 互換性ガイド](compatibility-guide-19.md) を参照してください。