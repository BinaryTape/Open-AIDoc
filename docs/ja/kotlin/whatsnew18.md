[//]: # (title: Kotlin 1.8.0 の新機能)

<web-summary>新しい言語機能、Kotlin Multiplatform、JVM、Native、JSのアップデート、GradleおよびMavenのビルドツールサポートを網羅したKotlin 1.8.0のリリースノートをご覧ください。</web-summary>

_[リリース日: 2022年12月28日](releases.md#release-history)_

Kotlin 1.8.0 がリリースされました。主なハイライトは以下の通りです：

* [JVM向けの新しい実験的関数: ディレクトリコンテンツの再帰的なコピーまたは削除](#recursive-copying-or-deletion-of-directories)
* [kotlin-reflect のパフォーマンス向上](#improved-kotlin-reflect-performance)
* [デバッグ体験を向上させる新しい -Xdebug コンパイラオプション](#a-new-compiler-option-for-disabling-optimizations)
* [`kotlin-stdlib-jdk7` と `kotlin-stdlib-jdk8` が `kotlin-stdlib` に統合](#updated-jvm-compilation-target)
* [Objective-C/Swift との相互運用性の向上](#improved-objective-c-swift-interoperability)
* [Gradle 7.3 との互換性](#gradle)

> Kotlinのリリースサイクルに関する情報は、[Kotlinのリリースプロセス](releases.md)を参照してください。
>
{style="tip"}

## IDE サポート {id="ide-support"}

1.8.0 をサポートする Kotlin プラグインは、以下で利用可能です：

| IDE            | サポートされているバージョン       |
|----------------|------------------------------------|
| IntelliJ IDEA  | 2021.3, 2022.1, 2022.2             |
| Android Studio | Electric Eel (221), Flamingo (222) |

> IntelliJ IDEA 2022.3 では、IDEプラグインをアップデートすることなくプロジェクトを Kotlin 1.8.0 にアップデートできます。
>
> IntelliJ IDEA 2022.3 で既存のプロジェクトを Kotlin 1.8.0 に移行するには、Kotlin のバージョンを `1.8.0` に変更し、Gradle または Maven プロジェクトを再インポートしてください。
>
{style="note"}

## Kotlin/JVM {id="kotlin-jvm"}

バージョン 1.8.0 以降、コンパイラは JVM 19 に対応するバイトコードバージョンのクラスを生成できるようになりました。
また、新しい言語バージョンには以下も含まれています：

* [JVM アノテーションターゲットの生成を無効にするコンパイラオプション](#ability-to-not-generate-type-use-and-type-parameter-annotation-targets)
* [最適化を無効にする新しい `-Xdebug` コンパイラオプション](#a-new-compiler-option-for-disabling-optimizations)
* [古いバックエンドの削除](#removal-of-the-old-backend)
* [Lombok の @Builder アノテーションのサポート](#support-for-lombok-s-builder-annotation)

### TYPE_USE および TYPE_PARAMETER アノテーションターゲットを生成しない機能 {id="ability-to-not-generate-type-use-and-type-parameter-annotation-targets"}

Kotlin アノテーションの Kotlin ターゲットに `TYPE` が含まれている場合、そのアノテーションは Java アノテーションターゲットのリストで `java.lang.annotation.ElementType.TYPE_USE` にマッピングされます。これは、Kotlin ターゲットの `TYPE_PARAMETER` が Java ターゲットの `java.lang.annotation.ElementType.TYPE_PARAMETER` にマッピングされるのと同様です。これは、API にこれらのターゲットが存在しない API レベル 26 未満の Android クライアントで問題となります。

Kotlin 1.8.0 以降では、新しいコンパイラオプション `-Xno-new-java-annotation-targets` を使用して、`TYPE_USE` および `TYPE_PARAMETER` アノテーションターゲットの生成を回避できます。

### 最適化を無効にする新しいコンパイラオプション {id="a-new-compiler-option-for-disabling-optimizations"}

Kotlin 1.8.0 では、デバッグ体験を向上させるために最適化を無効にする新しい `-Xdebug` コンパイラオプションが追加されました。
現時点では、このオプションはコルーチンの「was optimized out（最適化によって除去されました）」機能を無効にします。将来的により多くの最適化が追加された後には、それらの最適化もこのオプションで無効化される予定です。

「was optimized out」機能は、サスペンド関数を使用する際に変数を最適化します。しかし、変数の値が確認できなくなるため、最適化された変数を含むコードのデバッグは困難です。

> **本番環境では絶対にこのオプションを使用しないでください**: `-Xdebug` を介してこの機能を無効にすると、[メモリリークを引き起こす可能性](https://youtrack.jetbrains.com/issue/KT-48678/Coroutine-debugger-disable-was-optimised-out-compiler-feature#focus=Comments-27-6015585.0-0)があります。
>
{style="warning"}

### 古いバックエンドの削除 {id="removal-of-the-old-backend"}

Kotlin 1.5.0 において、IRベースのバックエンドが[安定版（Stable）](components-stability.md)になったことを[発表しました](whatsnew15.md#stable-jvm-ir-backend)。
これは、Kotlin 1.4.* までの古いバックエンドが非推奨になったことを意味していました。Kotlin 1.8.0 では、この古いバックエンドが完全に削除されました。
これに伴い、コンパイラオプション `-Xuse-old-backend` および Gradle の `useOldBackend` オプションも削除されています。

### Lombok の @Builder アノテーションのサポート {id="support-for-lombok-s-builder-annotation"}

コミュニティから YouTrack の課題である [Kotlin Lombok: Support generated builders (@Builder)](https://youtrack.jetbrains.com/issue/KT-46959) に非常に多くの投票が寄せられたため、[@Builder アノテーション](https://projectlombok.org/features/Builder)のサポートを追加しました。

現時点では `@SuperBuilder` や `@Tolerate` アノテーションをサポートする予定はありませんが、[@SuperBuilder](https://youtrack.jetbrains.com/issue/KT-53563/Kotlin-Lombok-Support-SuperBuilder) や [@Tolerate](https://youtrack.jetbrains.com/issue/KT-53564/Kotlin-Lombok-Support-Tolerate) の課題に十分な投票が集まった場合は再検討します。

[Lombok コンパイラプラグインの設定方法を見る](lombok.md#gradle)。

## Kotlin/Native {id="kotlin-native"}

Kotlin 1.8.0 には、Objective-C および Swift との相互運用性の変更、Xcode 14.1 のサポート、および CocoaPods Gradle プラグインの改善が含まれています：

* [Xcode 14.1 のサポート](#support-for-xcode-14-1)
* [Objective-C/Swift との相互運用性の向上](#improved-objective-c-swift-interoperability)
* [CocoaPods Gradle プラグインでダイナミックフレームワークがデフォルトに](#dynamic-frameworks-by-default-in-the-cocoapods-gradle-plugin)

### Xcode 14.1 のサポート {id="support-for-xcode-14-1"}

Kotlin/Native コンパイラが最新の安定版 Xcode バージョンである 14.1 をサポートするようになりました。互換性の向上には以下の変更が含まれます：

* ARM64 プラットフォーム上の Apple watchOS をサポートする watchOS ターゲット用の新しい `watchosDeviceArm64` プリセットが追加されました。
* Kotlin CocoaPods Gradle プラグインでは、デフォルトで Apple フレームワークへのビットコード（bitcode）埋め込みを行わなくなりました。
* Apple ターゲット向けの Objective-C フレームワークの変更を反映して、プラットフォームライブラリが更新されました。

### Objective-C/Swift との相互運用性の向上 {id="improved-objective-c-swift-interoperability"}

Kotlin と Objective-C および Swift との相互運用性を高めるため、3つの新しいアノテーションが追加されました：

* [`@ObjCName`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native/-obj-c-name/) は、Kotlin側の宣言名を変更することなく、Swift や Objective-C でよりイディオマティックな名前を指定できるようにします。

  このアノテーションは、対象のクラス、プロパティ、パラメータ、または関数に対して、カスタムの Objective-C および Swift 名を使用するよう Kotlin コンパイラに指示します：

   ```kotlin
   @ObjCName(swiftName = "MySwiftArray")
   class MyKotlinArray {
       @ObjCName("index")
       fun indexOf(@ObjCName("of") element: String): Int = TODO()
   }

   // ObjCName アノテーションを使用した呼び出し例
   let array = MySwiftArray()
   let index = array.index(of: "element")
   ```

* [`@HiddenFromObjC`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native/-hidden-from-obj-c/) を使用すると、Kotlin の宣言を Objective-C から非表示にできます。

  このアノテーションは、関数やプロパティを Objective-C（ひいては Swift）にエクスポートしないよう Kotlin コンパイラに指示します。これにより、Kotlin コードをより Objective-C/Swift フレンドリーにすることができます。

* [`@ShouldRefineInSwift`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native/-should-refine-in-swift/) は、Kotlin の宣言を Swift で書かれたラッパーに置き換える際に役立ちます。

  このアノテーションは、生成される Objective-C API において関数やプロパティを `swift_private` としてマークするよう Kotlin コンパイラに指示します。このような宣言には `__` プレフィックスが付与され、Swift コードからは見えなくなります。

  これらの宣言を Swift コード内で使用して Swift フレンドリーな API を作成することは引き続き可能ですが、Xcode のオートコンプリートなどでは候補に表示されなくなります。

  Swift での Objective-C 宣言のリファインに関する詳細については、[Apple の公式ドキュメント](https://developer.apple.com/documentation/swift/improving-objective-c-api-declarations-for-swift)を参照してください。

> 新しいアノテーションを使用するには [オプトイン（opt-in）](opt-in-requirements.md) が必要です。
>
{style="note"}

Kotlin チームは、これらのアノテーションを実装してくださった [Rick Clephas](https://github.com/rickclephas) 氏に深く感謝いたします。

### CocoaPods Gradle プラグインでダイナミックフレームワークがデフォルトに {id="dynamic-frameworks-by-default-in-the-cocoapods-gradle-plugin"}

Kotlin 1.8.0 以降、CocoaPods Gradle プラグインによって登録される Kotlin フレームワークは、デフォルトで動的リンク（dynamic）されるようになりました。従来の静的（static）な実装は、Kotlin Gradle プラグインの動作と一致していませんでした。

```kotlin
kotlin {
    cocoapods {
        framework {
            baseName = "MyFramework"
            isStatic = false // デフォルトで dynamic になりました
        }
    }
}
```

静的リンクタイプを使用している既存のプロジェクトがあり、Kotlin 1.8.0 にアップグレードした場合（またはリンクタイプを明示的に変更した場合）、プロジェクトの実行時にエラーが発生することがあります。修正するには、Xcode プロジェクトを閉じて、Podfile のあるディレクトリで `pod install` を実行してください。

詳細については、[CocoaPods Gradle プラグイン DSL リファレンス](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-dsl-reference.html)を参照してください。

## Kotlin Multiplatform: 新しい Android ソースセットレイアウト {id="kotlin-multiplatform-a-new-android-source-set-layout"}

Kotlin 1.8.0 では、複数の面で混乱を招いていた従来のディレクトリ命名スキーマを置き換える、新しい Android ソースセットレイアウトが導入されました。

現在のレイアウトで作成される2つの `androidTest` ディレクトリの例を考えてみます。1つは `KotlinSourceSets` 用、もう1つは `AndroidSourceSets` 用です：

* これらは異なるセマンティクスを持っています：Kotlin の `androidTest` は `unitTest` タイプに属するのに対し、Android のものは `integrationTest` タイプに属します。
* これらは紛らわしい `SourceDirectories` レイアウトを生み出します。`src/androidTest/kotlin` には `UnitTest` が含まれ、`src/androidTest/java` には `InstrumentedTest` が含まれることになります。
* `KotlinSourceSets` と `AndroidSourceSets` の両方が Gradle の設定に類似した命名スキーマを使用するため、Kotlin と Android のソースセットの両方で `androidTest` の結果の設定が同じになります：`androidTestImplementation`、`androidTestApi`、`androidTestRuntimeOnly`、および `androidTestCompileOnly`。

これらをはじめとする既存の課題に対処するため、新しい Android ソースセットレイアウトを導入しました。
以下は2つのレイアウトの主な違いです：

#### KotlinSourceSet 命名スキーマ {id="kotlinsourceset-naming-schema"}

| 現在のソースセットレイアウト           | 新しいソースセットレイアウト        |
|----------------------------------------|-------------------------------------|
| `targetName` + `AndroidSourceSet.name` | `targetName` + `AndroidVariantType` |

`{AndroidSourceSet.name}` は `{KotlinSourceSet.name}` に以下のようにマッピングされます：

|             | 現在のソースセットレイアウト | 新しいソースセットレイアウト   |
|-------------|---------------------------|--------------------------------|
| main        | androidMain               | androidMain                    |
| test        | androidTest               | android<b>Unit</b>Test         |
| androidTest | android<b>Android</b>Test | android<b>Instrumented</b>Test |

#### SourceDirectories {id="sourcedirectories"}

| 現在のソースセットレイアウト                            | 新しいソースセットレイアウト                                              |
|---------------------------------------------------------|---------------------------------------------------------------------------|
| レイアウトにより追加の `/kotlin` SourceDirectories が追加される | `src/{AndroidSourceSet.name}/kotlin`、`src/{KotlinSourceSet.name}/kotlin` |

`{AndroidSourceSet.name}` は `{含まれる SourceDirectories}` に以下のようにマッピングされます：

|             | 現在のソースセットレイアウト                               | 新しいソースセットレイアウト                                                                   |
|-------------|------------------------------------------------------------|------------------------------------------------------------------------------------------------|
| main        | src/androidMain/kotlin, src/main/kotlin, src/main/java     | src/androidMain/kotlin, src/main/kotlin, src/main/java                                         |
| test        | src/androidTest/kotlin, src/test/kotlin, src/test/java     | src/android<b>Unit</b>Test/kotlin, src/test/kotlin, src/test/java                              |
| androidTest | src/android<b>Android</b>Test/kotlin, src/androidTest/java | src/android<b>Instrumented</b>Test/kotlin, src/androidTest/java, <b>src/androidTest/kotlin</b> |

#### AndroidManifest.xml ファイルの場所 {id="the-location-of-the-androidmanifest-xml-file"}

| 現在のソースセットレイアウト                           | 新しいソースセットレイアウト                          |
|-------------------------------------------------------|-------------------------------------------------------|
| src/{<b>Android</b>SourceSet.name}/AndroidManifest.xml | src/{<b>Kotlin</b>SourceSet.name}/AndroidManifest.xml |

`{AndroidSourceSet.name}` は `{AndroidManifest.xml の場所}` に以下のようにマッピングされます：

|       | 現在のソースセットレイアウト  | 新しいソースセットレイアウト                |
|-------|-------------------------------|---------------------------------------------|
| main  | src/main/AndroidManifest.xml  | src/<b>android</b>Main/AndroidManifest.xml  |
| debug | src/debug/AndroidManifest.xml | src/<b>android</b>Debug/AndroidManifest.xml |

#### Android テストとコモン（common）テストの関係 {id="the-relation-between-android-and-common-tests"}

新しい Android ソースセットレイアウトでは、Android インストゥルメンテッドテスト（新しいレイアウトでは `androidInstrumentedTest` に改名）とコモンテストの関係が変更されます。

以前は、`androidAndroidTest` と `commonTest` の間にデフォルトで `dependsOn` の関係がありました。実際には、これは以下を意味していました：

* `commonTest` 内のコードが `androidAndroidTest` で利用可能である。
* `commonTest` 内の `expect` 宣言に対応する `actual` 実装を `androidAndroidTest` に持たせる必要があった。
* `commonTest` で宣言されたテストが Android インストゥルメンテッドテストとしても実行されていた。

新しい Android ソースセットレイアウトでは、`dependsOn` の関係はデフォルトでは追加されません。従来の動作を維持したい場合は、`build.gradle.kts` ファイルでこの関係を手動で宣言してください：

```kotlin
kotlin {
    // ...
    sourceSets {
        val commonTest by getting
        val androidInstrumentedTest by getting {
            dependsOn(commonTest)
        }
    }
}
```

#### Android フレーバーのサポート {id="support-for-android-flavors"}

従来、Kotlin Gradle プラグインは `debug` および `release` ビルドタイプ、または `demo` や `full` などのカスタムフレーバーに対応する Android ソースセットに対応するソースセットを先行して（eagerly）作成していました。
そのため、`val androidDebug by getting { ... }` のような構文でアクセス可能でした。

新しい Android ソースセットレイアウトでは、これらのソースセットは `afterEvaluate` フェーズで作成されます。これにより上記のような式が無効になり、`org.gradle.api.UnknownDomainObjectException: KotlinSourceSet with name 'androidDebug' not found` のようなエラーが発生します。

これを回避するには、`build.gradle.kts` ファイルで新しい `invokeWhenCreated()` API を使用してください：

```kotlin
kotlin {
    // ...
    sourceSets.invokeWhenCreated("androidFreeDebug") {
        // ...
    }
}
```

### 設定とセットアップ {id="configuration-and-setup"}

新しいレイアウトは今後のリリースでデフォルトになる予定です。今すぐ有効にするには、以下の Gradle オプションを設定します：

```none
kotlin.mpp.androidSourceSetLayoutVersion=2
```

> 新しいレイアウトには Android Gradle プラグイン 7.0 以降が必要であり、Android Studio 2022.3 以降でサポートされています。
>
{style="note"}

以前の Android スタイルのディレクトリの使用は現在推奨されていません（非推奨化サイクルが開始されました）。Kotlin 1.8.0 では現在のレイアウトに対して警告が表示されるようになります。この警告は以下の Gradle プロパティで抑制できます：

```none
kotlin.mpp.androidSourceSetLayoutVersion1.nowarn=true
```

## Kotlin/JS {id="kotlin-js"}

Kotlin 1.8.0 では JS IR コンパイラバックエンドが安定化し、JavaScript 関連の Gradle ビルドスクリプトに新機能がもたらされます：
* [安定した JS IR コンパイラバックエンド](#stable-js-ir-compiler-backend)
* [yarn.lock が更新されたことを報告する新しい設定](#new-settings-for-reporting-that-yarn-lock-has-been-updated)
* [Gradle プロパティを介したブラウザ用テストターゲットの追加](#add-test-targets-for-browsers-via-gradle-properties)
* [プロジェクトに CSS サポートを追加するための新しいアプローチ](#new-approach-to-adding-css-support-to-your-project)

### 安定した JS IR コンパイラバックエンド {id="stable-js-ir-compiler-backend"}

本リリースより、[Kotlin/JS 中間表現（IRベース）コンパイラ](js-ir-compiler.md)バックエンドが安定版（Stable）になりました。3つのバックエンドすべてのインフラストラクチャを統合するのには時間がかかりましたが、現在ではすべてが Kotlin コード用の同一の IR で動作します。

JS IR コンパイラバックエンドの安定化に伴い、従来の古いバックエンドは今後非推奨となります。

安定版 JS IR コンパイラと併せて、インクリメンタルコンパイルがデフォルトで有効になっています。

古いコンパイラをまだ使用している場合は、プロジェクトを新しいバックエンドに切り替えてください。

### yarn.lock が更新されたことを報告する新しい設定 {id="new-settings-for-reporting-that-yarn-lock-has-been-updated"}

`yarn` パッケージマネージャーを使用している場合、`yarn.lock` ファイルが更新された際に通知を受け取ることができる3つの特別な Gradle 設定が新たに追加されました。CI ビルドプロセスの最中に `yarn.lock` が暗黙的に変更されたかどうかを検知したい場合に、これらの設定を使用できます。

これら3つの新しい Gradle プロパティは以下の通りです：

* `YarnLockMismatchReport`: `yarn.lock` ファイルへの変更をどのように報告するかを指定します。以下のいずれかの値を使用できます：
    * `FAIL`: 該当する Gradle タスクを失敗させます。これがデフォルトです。
    * `WARNING`: 変更に関する情報を警告ログに出力します。
    * `NONE`: 報告を無効化します。
* `reportNewYarnLock`: 新しく作成された `yarn.lock` ファイルについて明示的に報告します。デフォルトでは、このオプションは無効になっています。初回起動時に新しい `yarn.lock` ファイルを生成するのが一般的なプラクティスであるためです。このオプションを使用して、ファイルがリポジトリにコミットされていることを確認できます。
* `yarnLockAutoReplace`: Gradle タスクが実行されるたびに `yarn.lock` を自動的に置き換えます。

これらのオプションを使用するには、ビルドスクリプトファイル `build.gradle.kts` を以下のように更新します：

```kotlin
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnLockMismatchReport
import org.jetbrains.kotlin.gradle.targets.js.yarn.YarnRootExtension

rootProject.plugins.withType(org.jetbrains.kotlin.gradle.targets.js.yarn.YarnPlugin::class.java) {
    rootProject.the<YarnRootExtension>().yarnLockMismatchReport =
        YarnLockMismatchReport.WARNING // NONE | FAIL
    rootProject.the<YarnRootExtension>().reportNewYarnLock = false // true
    rootProject.the<YarnRootExtension>().yarnLockAutoReplace = false // true
}
```

### Gradle プロパティを介したブラウザ用テストターゲットの追加 {id="add-test-targets-for-browsers-via-gradle-properties"}

Kotlin 1.8.0 以降、Gradle プロパティファイル内で直接さまざまなブラウザ向けのテストターゲットを設定できるようになりました。これにより、`build.gradle.kts` 内にすべてのターゲットを記述する必要がなくなるため、ビルドスクリプトファイルのサイズを縮小できます。

このプロパティを使用して全モジュール向けのブラウザリストを定義し、特定のモジュールのビルドスクリプトで個別のブラウザを追加するといった使い方が可能です。

例えば、Gradle プロパティファイルに以下の行を記述すると、すべてのモジュールで Firefox と Safari でテストが実行されます：

```none
kotlin.js.browser.karma.browsers=firefox,safari
```

このプロパティで[利用可能な値の完全なリストは GitHub](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-plugin/src/common/kotlin/org/jetbrains/kotlin/gradle/targets/js/testing/karma/KotlinKarma.kt#L106) で確認できます。

Kotlin チームは、この機能を実装してくださった [Martynas Petuška](https://github.com/mpetuska) 氏に深く感謝いたします。

### プロジェクトに CSS サポートを追加するための新しいアプローチ {id="new-approach-to-adding-css-support-to-your-project"}

本リリースでは、プロジェクトに CSS サポートを追加するための新しいアプローチが提供されます。これは多くのプロジェクトに影響を与えると予想されるため、以下で説明するように Gradle ビルドスクリプトファイルを忘れずに更新してください。

Kotlin 1.8.0 より前は、CSS サポートを追加するために `cssSupport.enabled` プロパティが使用されていました：

```kotlin
browser {
    commonWebpackConfig {
        cssSupport.enabled = true
    }
}
```

今後は、`cssSupport {}` ブロック内の `enabled.set()` メソッドを使用する必要があります：

```kotlin
browser {
    commonWebpackConfig {
        cssSupport {
            enabled.set(true)
        }
    }
}
```

## Gradle {id="gradle"}

Kotlin 1.8.0 は Gradle バージョン 7.2 および 7.3 を**完全に**サポートしています。最新の Gradle リリースまでのバージョンも使用できますが、その場合は非推奨の警告が発生したり、一部の新しい Gradle 機能が動作しなかったりする可能性がある点にご注意ください。

本バージョンでは多くの変更が行われています：
* [Kotlin コンパイラオプションを Gradle の Lazy プロパティとして公開](#exposing-kotlin-compiler-options-as-gradle-lazy-properties)
* [サポートされる最小バージョンの引き上げ](#bumping-the-minimum-supported-versions)
* [Kotlin デーモンのフォールバック戦略を無効化する機能](#ability-to-disable-the-kotlin-daemon-fallback-strategy)
* [推移的依存関係における最新 kotlin-stdlib バージョンの使用](#usage-of-the-latest-kotlin-stdlib-version-in-transitive-dependencies)
* [関連する Kotlin および Java コンパイルタスクの JVM ターゲット互換性一致の必須チェック](#obligatory-check-for-jvm-targets-of-related-kotlin-and-java-compile-tasks)
* [Kotlin Gradle プラグインの推移的依存関係の解決](#resolution-of-kotlin-gradle-plugins-transitive-dependencies)
* [非推奨化と削除](#deprecations-and-removals)

### Kotlin コンパイラオプションを Gradle の Lazy プロパティとして公開 {id="exposing-kotlin-compiler-options-as-gradle-lazy-properties"}

利用可能な Kotlin コンパイラオプションを [Gradle の Lazy プロパティ](https://docs.gradle.org/current/userguide/lazy_configuration.html)として公開し、Kotlin タスクへより良く統合するために、多数の変更を行いました：

* コンパイルタスクに新しい `compilerOptions` 入力が追加されました。これは既存の `kotlinOptions` に似ていますが、戻り値の型として Gradle Properties API の [`Property`](https://docs.gradle.org/current/javadoc/org/gradle/api/provider/Property.html) を使用します：

  ```kotlin
  tasks.named("compileKotlin", org.jetbrains.kotlin.gradle.tasks.KotlinJvmCompile::class.java) {
      compilerOptions {
          useK2.set(true)
      }
  }
  ```

* Kotlin ツールタスクの `KotlinJsDce` と `KotlinNativeLink` に、既存の `kotlinOptions` 入力に似た新しい `toolOptions` 入力が追加されました。
* 新しい入力には [`@Nested` Gradle アノテーション](https://docs.gradle.org/current/javadoc/org/gradle/api/tasks/Nested.html)が付与されています。入力内の各プロパティには、[`@Input` や `@Internal`](https://docs.gradle.org/current/userguide/more_about_tasks.html#sec:up_to_date_checks) などの関連する Gradle アノテーションが付いています。
* Kotlin Gradle プラグイン API アーティファクトに2つの新しいインターフェースが追加されました：
    * `org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask`: `compilerOptions` 入力と `compileOptions()` メソッドを持ちます。すべての Kotlin コンパイルタスクがこのインターフェースを実装します。
    * `org.jetbrains.kotlin.gradle.tasks.KotlinToolTask`: `toolOptions` 入力と `toolOptions()` メソッドを持ちます。すべての Kotlin ツールタスク（`KotlinJsDce`、`KotlinNativeLink`、`KotlinNativeLinkArtifactTask`）がこのインターフェースを実装します。
* 一部の `compilerOptions` では、`String` 型の代わりに新しい型が使用されます：
    * [`JvmTarget`](https://github.com/JetBrains/kotlin/blob/1.8.0/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/JvmTarget.kt)
    * [`KotlinVersion`](https://github.com/JetBrains/kotlin/blob/1.8.0/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/KotlinVersion.kt)（`apiVersion` および `languageVersion` 入力用）
    * [`JsMainFunctionExecutionMode`](https://github.com/JetBrains/kotlin/blob/1.8.0/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/JsMainFunctionExecutionMode.kt)
    * [`JsModuleKind`](https://github.com/JetBrains/kotlin/blob/1.8.0/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/JsModuleKind.kt)
    * [`JsSourceMapEmbedMode`](https://github.com/JetBrains/kotlin/blob/1.8.0/libraries/tools/kotlin-gradle-compiler-types/src/generated/kotlin/org/jetbrains/kotlin/gradle/dsl/JsSourceMapEmbedMode.kt)

  例えば、`kotlinOptions.jvmTarget = "11"` の代わりに `compilerOptions.jvmTarget.set(JvmTarget.JVM_11)` を使用できます。

  `kotlinOptions` の型は変更されておらず、内部的に `compilerOptions` の型へと変換されます。
* Kotlin Gradle プラグイン API は、以前のリリースとのバイナリ互換性を維持しています。ただし、`kotlin-gradle-plugin` アーティファクトには一部のソースおよび ABI を破壊する変更（breaking changes）があります。これらの変更のほとんどは、一部の内部型へのジェネリックパラメータの追加によるものです。重要な変更の1つとして、`KotlinNativeLink` タスクが `AbstractKotlinNativeCompile` タスクを継承しなくなりました。
* `KotlinJsCompilerOptions.outputFile` および関連する `KotlinJsOptions.outputFile` オプションは非推奨となりました。代わりに `Kotlin2JsCompile.outputFileProperty` タスク入力を使用してください。

> Kotlin Gradle プラグインは、依然として Android エクステンションに `KotlinJvmOptions` DSL を追加します：
>
> ```kotlin
> android { 
>     kotlinOptions {
>         jvmTarget = "11"
>     }
> }
> ```
>
> これは、モジュールレベルに `compilerOptions` DSL が追加される予定の[この課題](https://youtrack.jetbrains.com/issue/KT-15370/Gradle-DSL-add-module-level-kotlin-options)のスコープで変更される予定です。
>
{style="note"}

#### 制限事項 {id="limitations"}

> `kotlinOptions` タスク入力および `kotlinOptions{...}` タスク DSL はサポートモードとなっており、今後のリリースで非推奨となる予定です。改善は `compilerOptions` と `toolOptions` に対してのみ行われます。
>
{style="warning"}

`kotlinOptions` 上のセッターまたはゲッターの呼び出しは、`compilerOptions` 内の関連プロパティへ委譲されます。
これにより、以下の制限が生じます：
* `compilerOptions` および `kotlinOptions` はタスク実行フェーズでは変更できません（下記の段落にある1つの例外を除く）。
* `freeCompilerArgs` は不変（immutable）な `List<String>` を返すため、例えば `kotlinOptions.freeCompilerArgs.remove("something")` は失敗します。

`kotlin-dsl` や [Jetpack Compose](https://developer.android.com/jetpack/compose) が有効な Android Gradle プラグイン（AGP）を含むいくつかのプラグインは、タスク実行フェーズで `freeCompilerArgs` 属性を変更しようとします。Kotlin 1.8.0 では、それらのための回避策（ワークアラウンド）を追加しました。この回避策により、任意のビルドスクリプトやプラグインが実行フェーズで `kotlinOptions.freeCompilerArgs` を変更できるようになりますが、ビルドログに警告が出力されます。この警告を無効にするには、新しい Gradle プロパティ `kotlin.options.suppressFreeCompilerArgsModificationWarning=true` を使用してください。Gradle 側でも、[`kotlin-dsl` プラグイン](https://github.com/gradle/gradle/issues/22091)および [Jetpack Compose が有効な AGP](https://issuetracker.google.com/u/1/issues/247544167) への修正が追加される予定です。

### サポートされる最小バージョンの引き上げ {id="bumping-the-minimum-supported-versions"}

Kotlin 1.8.0 より、サポートされる最小 Gradle バージョンは 6.8.3、サポートされる最小 Android Gradle プラグインバージョンは 4.1.3 となりました。

ドキュメントの [利用可能な Gradle バージョンと Kotlin Gradle プラグインの互換性](gradle-configure-project.md#apply-the-plugin) を参照してください。

### Kotlin デーモンのフォールバック戦略を無効化する機能 {id="ability-to-disable-the-kotlin-daemon-fallback-strategy"}

新しい Gradle プロパティ `kotlin.daemon.useFallbackStrategy` が追加されました。デフォルト値は `true` です。値が `false` の場合、デーモンの起動や通信に問題が発生するとビルドが失敗します。また、Kotlin コンパイルタスクには新しい `useDaemonFallbackStrategy` プロパティも追加されており、両方を使用している場合は Gradle プロパティよりもこちらが優先されます。コンパイルを実行するのに十分なメモリがない場合、ログにその旨のメッセージが表示されます。

Kotlin コンパイラのフォールバック戦略とは、何らかの理由でデーモンが失敗した場合に、Kotlin デーモンの外でコンパイルを実行することです。Gradle デーモンがオンの場合、コンパイラは「In process」戦略を使用します。Gradle デーモンがオフの場合、コンパイラは「Out of process」戦略を使用します。詳細については、[コンパイラ実行戦略](compiler-execution-strategy.md)を参照してください。
別の戦略へのサイレントなフォールバックは、大量のシステムリソースを消費したり、非決定論的なビルドを引き起こしたりする可能性があることに注意してください。詳細については、この [YouTrack の課題](https://youtrack.jetbrains.com/issue/KT-48843/Add-ability-to-disable-Kotlin-daemon-fallback-strategy)を参照してください。

### 推移的依存関係における最新 kotlin-stdlib バージョンの使用 {id="usage-of-the-latest-kotlin-stdlib-version-in-transitive-dependencies"}

依存関係に Kotlin バージョン 1.8.0 以上を明示的に記述した場合（例: `implementation("org.jetbrains.kotlin:kotlin-stdlib:1.8.0")`）、Kotlin Gradle プラグインは推移的な `kotlin-stdlib-jdk7` および `kotlin-stdlib-jdk8` の依存関係に対してもその Kotlin バージョンを使用します。これは、異なる stdlib バージョンによるクラスの重複を避けるために行われます（詳細については、[`kotlin-stdlib-jdk7` と `kotlin-stdlib-jdk8` の `kotlin-stdlib` への統合](#updated-jvm-compilation-target)を参照してください）。この動作は、Gradle プロパティ `kotlin.stdlib.jdk.variants.version.alignment` で無効化できます：

```none
kotlin.stdlib.jdk.variants.version.alignment=false
```

バージョンのアライメント（整合性）で問題が発生した場合は、ビルドスクリプトで `kotlin-bom` へのプラットフォーム依存関係を宣言することにより、Kotlin [BOM](https://docs.gradle.org/current/userguide/platforms.html#sub:bom_import) を介してすべてのバージョンを揃えてください：

```kotlin
implementation(platform("org.jetbrains.kotlin:kotlin-bom:1.8.0"))
```

その他のケースおよび推奨される解決策については、[ドキュメント](gradle-configure-project.md#other-ways-to-align-versions)を参照してください。

### 関連する Kotlin および Java コンパイルタスクの JVM ターゲット互換性一致の必須チェック {id="obligatory-check-for-jvm-targets-of-related-kotlin-and-java-compile-tasks"}

> このセクションは、ソースファイルが Kotlin のみで構成され、Java を使用していない場合でも JVM プロジェクトに適用されます。
>
{style="note"}

[本リリースより](https://youtrack.jetbrains.com/issue/KT-54993/Raise-kotlin.jvm.target.validation.mode-check-default-level-to-error-when-build-is-running-on-Gradle-8)、Gradle 8.0 以上（このバージョンの Gradle はまだリリースされていません）のプロジェクトにおいて、[`kotlin.jvm.target.validation.mode` プロパティ](gradle-configure-project.md#check-for-jvm-target-compatibility-of-related-compile-tasks)のデフォルト値が `error` になり、JVM ターゲットに互換性がない場合にプラグインがビルドを失敗させるようになります。

デフォルト値を `warning` から `error` へ移行することは、Gradle 8.0 へのスムーズな移行のための準備ステップです。**このプロパティを `error` に設定**し、[ツールチェーンを設定](gradle-configure-project.md#gradle-java-toolchains-support)するか、手動で JVM バージョンを揃えることをお勧めします。

詳細については、[ターゲットの互換性をチェックしない場合にどのような問題が発生するか](gradle-configure-project.md#what-can-go-wrong-if-targets-are-incompatible)を参照してください。

### Kotlin Gradle プラグインの推移的依存関係の解決 {id="resolution-of-kotlin-gradle-plugins-transitive-dependencies"}

Kotlin 1.7.0 では、[Gradle プラグインバリアントのサポート](whatsnew17.md#support-for-gradle-plugin-variants)を導入しました。これらのプラグインバリアントにより、ビルドクラスパス上に、特定の依存関係（通常は `kotlin-gradle-plugin-api`）の異なるバージョンに依存する異なるバージョンの [Kotlin Gradle プラグイン](https://plugins.gradle.org/u/kotlin) が共存する可能性があります。これにより依存関係解決の問題が発生することがあるため、`kotlin-dsl` プラグインを例として以下の回避策を提案します。

Gradle 7.6 の `kotlin-dsl` プラグインは `org.jetbrains.kotlin.plugin.sam.with.receiver:1.7.10` プラグインに依存しており、これはさらに `kotlin-gradle-plugin-api:1.7.10` に依存しています。ここに `org.jetbrains.kotlin.gradle.jvm:1.8.0` プラグインを追加すると、バージョン（`1.8.0` と `1.7.10`）の不一致とバリアント属性の [`org.gradle.plugin.api-version`](https://docs.gradle.org/current/javadoc/org/gradle/api/attributes/plugin/GradlePluginApiVersion.html) の値により、この `kotlin-gradle-plugin-api:1.7.10` 推移的依存関係が依存関係解決エラーを引き起こす可能性があります。回避策として、以下の[制約（constraint）](https://docs.gradle.org/current/userguide/dependency_constraints.html#sec:adding-constraints-transitive-deps)を追加してバージョンを揃えます。この回避策は、計画中である [Kotlin Gradle プラグインライブラリのアライメントプラットフォーム](https://youtrack.jetbrains.com/issue/KT-54691/Kotlin-Gradle-Plugin-libraries-alignment-platform)が実装されるまで必要となる場合があります：

```kotlin
dependencies {
    constraints {
        implementation("org.jetbrains.kotlin:kotlin-sam-with-receiver:1.8.0")
    }
}
```

この制約により、推移的依存関係についてビルドクラスパスで `org.jetbrains.kotlin:kotlin-sam-with-receiver:1.8.0` バージョンが強制的に使用されます。詳細については、[Gradle issue トラッカーの類似事例](https://github.com/gradle/gradle/issues/22510#issuecomment-1292259298)を参照してください。

### 非推奨化と削除 {id="deprecations-and-removals"}

Kotlin 1.8.0 では、以下のプロパティおよびメソッドに対する非推奨化サイクルが継続しています：

* [Kotlin 1.7.0 のリリースノート](whatsnew17.md#changes-in-compile-tasks)において、`KotlinCompile` タスクに将来のリリースで削除予定の非推奨の Kotlin プロパティ `classpath` が残っていることをお知らせしました。今回、`KotlinCompile` タスクの `classpath` プロパティの非推奨レベルを `error` に変更しました。すべてのコンパイルタスクは、コンパイルに必要なライブラリのリストとして `libraries` 入力を使用します。
* Gradle Workers API を介して [kapt](kapt.md) を実行できるようにしていた `kapt.use.worker.api` プロパティを削除しました。Kotlin 1.3.70 以降、[kapt はデフォルトで Gradle ワーカーを使用](kapt.md#run-kapt-tasks-in-parallel)しており、この方法を引き続き使用することをお勧めします。
* Kotlin 1.7.0 では、[`kotlin.compiler.execution.strategy` プロパティの非推奨化サイクルの開始を発表](whatsnew17.md#deprecation-of-the-kotlin-compiler-execution-strategy-system-property)しました。本リリースでは、このプロパティを削除しました。他の方法で [Kotlin コンパイラ実行戦略を定義する](compiler-execution-strategy.md)方法を確認してください。

## 標準ライブラリ {id="standard-library"}

Kotlin 1.8.0 では以下の変更が行われました：
* [JVM コンパイルターゲット](#updated-jvm-compilation-target)の更新。
* 多数の関数の安定化 – [Java と Kotlin 間の TimeUnit 変換](#timeunit-conversion-between-java-and-kotlin)、[`cbrt()`](#cbrt)、[Java `Optional` の拡張関数](#java-optionals-extension-functions)。
* [比較および減算が可能な `TimeMark` のプレビュー](#comparable-and-subtractable-timemarks)の提供。
* [`java.nio.file.Path` 向けの実験的拡張関数](#recursive-copying-or-deletion-of-directories)の追加。
* [kotlin-reflect のパフォーマンス向上](#improved-kotlin-reflect-performance)。

### 更新された JVM コンパイルターゲット {id="updated-jvm-compilation-target"}

Kotlin 1.8.0 では、標準ライブラリ（`kotlin-stdlib`、`kotlin-reflect`、`kotlin-script-*`）が JVM ターゲット 1.8 でコンパイルされるようになりました。以前は、標準ライブラリは JVM ターゲット 1.6 でコンパイルされていました。

Kotlin 1.8.0 は JVM ターゲット 1.6 および 1.7 をサポートしなくなりました。その結果、これらのアーティファクトの内容が `kotlin-stdlib` に統合されたため、ビルドスクリプトで `kotlin-stdlib-jdk7` と `kotlin-stdlib-jdk8` を個別に宣言する必要はなくなりました。

> ビルドスクリプトで `kotlin-stdlib-jdk7` および `kotlin-stdlib-jdk8` を依存関係として明示的に宣言している場合は、それらを `kotlin-stdlib` に置き換えてください。
>
{style="note"}

異なるバージョンの stdlib アーティファクトが混在すると、クラスの重複やクラスが見つからない問題が発生する可能性があることに注意してください。これを避けるため、Kotlin Gradle プラグインを利用して [stdlib バージョンを揃える](#usage-of-the-latest-kotlin-stdlib-version-in-transitive-dependencies)ことができます。

### cbrt() {id="cbrt"}

`double` または `float` の実数立方根を計算できる `cbrt()` 関数が安定版（Stable）になりました。

```kotlin
import kotlin.math.*

fun main() {
    val num = 27
    val negNum = -num

    println("The cube root of ${num.toDouble()} is: " +
            cbrt(num.toDouble()))
    println("The cube root of ${negNum.toDouble()} is: " +
            cbrt(negNum.toDouble()))
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="1.8"}

### Java と Kotlin 間の TimeUnit 変換 {id="timeunit-conversion-between-java-and-kotlin"}

`kotlin.time` の `toTimeUnit()` および `toDurationUnit()` 関数が安定版（Stable）になりました。Kotlin 1.6.0 で実験的機能として導入されたこれらの関数は、Kotlin と Java 間の相互運用性を向上させます。Java の `java.util.concurrent.TimeUnit` と Kotlin の `kotlin.time.DurationUnit` の間を簡単に変換できるようになりました。これらの関数は JVM でのみサポートされます。

```kotlin
import kotlin.time.*

// Java からの使用向け
fun wait(timeout: Long, unit: TimeUnit) {
    val duration: Duration = timeout.toDuration(unit.toDurationUnit())
    ...
}
```

### 比較および減算が可能な TimeMark {id="comparable-and-subtractable-timemarks"}

> `TimeMark` の新機能は[実験的（Experimental）](components-stability.md#stability-levels-explained)であり、使用するには `@OptIn(ExperimentalTime::class)` または `@ExperimentalTime` を使用してオプトインする必要があります。
>
{style="warning"}

Kotlin 1.8.0 より前は、複数の `TimeMark` と**現在（now）**との時間差を計算したい場合、1度に1つの `TimeMark` に対してしか `elapsedNow()` を呼び出すことができませんでした。2つの `elapsedNow()` 関数呼び出しを完全に同時に実行することはできないため、結果を比較するのが困難でした。

これを解決するため、Kotlin 1.8.0 では同じタイムソース（time source）からの `TimeMark` 同士の減算と比較ができるようになりました。**現在**を表す新しい `TimeMark` インスタンスを作成し、そこから他の `TimeMark` を減算することができます。これにより、これらの計算から収集される結果は確実に互いに関連付けられた相対的なものになります。

```kotlin
import kotlin.time.*
fun main() {
//sampleStart
    val timeSource = TimeSource.Monotonic
    val mark1 = timeSource.markNow()
    Thread.sleep(500) // 0.5秒スリープ
    val mark2 = timeSource.markNow()

    // 1.8.0 より前
    repeat(4) { n ->
        val elapsed1 = mark1.elapsedNow()
        val elapsed2 = mark2.elapsedNow()

        // elapsed1 と elapsed2 の差は、2回の elapsedNow() 呼び出しの間に
        // 経過した時間に応じて変化する可能性がある
        println("Measurement 1.${n + 1}: elapsed1=$elapsed1, " +
                "elapsed2=$elapsed2, diff=${elapsed1 - elapsed2}")
    }
    println()

    // 1.8.0 以降
    repeat(4) { n ->
        val mark3 = timeSource.markNow()
        val elapsed1 = mark3 - mark1
        val elapsed2 = mark3 - mark2

        // 経過時間は固定値である mark3 に対して相対的に計算されるようになった
        println("Measurement 2.${n + 1}: elapsed1=$elapsed1, " +
                "elapsed2=$elapsed2, diff=${elapsed1 - elapsed2}")
    }
    // タイムマーク同士を比較することも可能
    // mark2 は mark1 より後に取得されたため、これは true となる
    println(mark2 > mark1)
//sampleEnd
}

```
{kotlin-runnable="true" kotlin-min-compiler-version="1.8"}

この新機能は、異なるフレームを表す複数の `TimeMark` 間の差を計算したり比較したりするアニメーションの計算において特に役立ちます。

### ディレクトリの再帰的なコピーまたは削除 {id="recursive-copying-or-deletion-of-directories"}

> `java.nio.file.Path` 向けのこれらの新しい関数は[実験的（Experimental）](components-stability.md#stability-levels-explained)です。
> 使用するには、`@OptIn(kotlin.io.path.ExperimentalPathApi::class)` または `@kotlin.io.path.ExperimentalPathApi` でオプトインする必要があります。
> あるいは、コンパイラオプション `-opt-in=kotlin.io.path.ExperimentalPathApi` を使用することもできます。
>
{style="warning"}

`java.nio.file.Path` 用に2つの新しい拡張関数 `copyToRecursively()` と `deleteRecursively()` を導入しました。これにより、以下の処理を再帰的に実行できます：

* ディレクトリとその内容を別の移動先へコピーする。
* ディレクトリとその内容を削除する。

これらの関数はバックアッププロセスの一環として非常に便利です。

#### エラーハンドリング {id="error-handling"}

`copyToRecursively()` を使用する場合、`onError` ラムダ関数をオーバーロードすることで、コピー中に例外が発生した際の動作を定義できます：

```kotlin
sourceRoot.copyToRecursively(destinationRoot, followLinks = false,
    onError = { source, target, exception ->
        logger.logError(exception, "Failed to copy $source to $target")
        OnErrorResult.TERMINATE
    })
```
{validate="false"}

`deleteRecursively()` を使用する場合、ファイルやフォルダの削除中に例外が発生すると、そのファイルまたはフォルダはスキップされます。削除が完了すると、`deleteRecursively()` は発生したすべての例外を抑制された例外（suppressed exceptions）として含む `IOException` をスローします。

#### ファイルの上書き {id="file-overwrite"}

`copyToRecursively()` がコピー先ディレクトリにファイルが既に存在することを発見した場合、例外が発生します。代わりにファイルを上書きしたい場合は、引数に `overwrite` を持つオーバーロードを使用し、それを `true` に設定します：

```kotlin
fun setUpEnvironment(projectDirectory: Path, fixtureName: String) {
    fixturesRoot.resolve(COMMON_FIXTURE_NAME)
        .copyToRecursively(projectDirectory, followLinks = false)
    fixturesRoot.resolve(fixtureName)
        .copyToRecursively(projectDirectory, followLinks = false,
            overwrite = true) // 共通フィクスチャにパッチを適用
}
```
{validate="false"}

#### カスタムコピーアクション {id="custom-copying-action"}

コピー時の独自のカスタムロジックを定義するには、追加の引数として `copyAction` を持つオーバーロードを使用します。`copyAction` を使用することで、任意のアクションを含むラムダ関数を提供できます：

```kotlin
sourceRoot.copyToRecursively(destinationRoot, followLinks = false) { source, target ->
    if (source.name.startsWith(".")) {
        CopyActionResult.SKIP_SUBTREE
    } else {
        source.copyToIgnoringExistingDirectory(target, followLinks = false)
        CopyActionResult.CONTINUE
    }
}
```
{validate="false"}

これらの拡張関数の詳細については、[API リファレンス](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.io.path/java.nio.file.-path/copy-to-recursively.html)を参照してください。

### Java Optional の拡張関数 {id="java-optionals-extension-functions"}

[Kotlin 1.7.0 で導入された](whatsnew17.md#new-experimental-extension-functions-for-java-optionals)拡張関数が安定版（Stable）になりました。これらの関数は、Java の Optional クラスの扱いを簡素化します。JVM 上で `Optional` オブジェクトをアンラップおよび変換したり、Java API の扱いをより簡潔にしたりするために使用できます。詳細については、[Kotlin 1.7.0 の新機能](whatsnew17.md#new-experimental-extension-functions-for-java-optionals)を参照してください。

### kotlin-reflect のパフォーマンス向上 {id="improved-kotlin-reflect-performance"}

`kotlin-reflect` が JVM ターゲット 1.8 でコンパイルされるようになった利点を活かし、内部のキャッシュメカニズムを Java の `ClassValue` に移行しました。従来は `KClass` のみをキャッシュしていましたが、現在は `KType` や `KDeclarationContainer` もキャッシュするようになりました。これらの変更により、`typeOf()` の呼び出し時に大幅なパフォーマンス向上がもたらされました。

## ドキュメントの更新 {id="documentation-updates"}

Kotlin のドキュメントにいくつかの注目すべき変更が加えられました：

### 改訂および新規ページ {id="revamped-and-new-pages"}

* [Gradle の概要](gradle.md) – Gradle ビルドシステムを使用した Kotlin プロジェクトの設定とビルド方法、利用可能なコンパイラオプション、Kotlin Gradle プラグインでのコンパイルおよびキャッシュについて説明しています。
* [Java と Kotlin における Null 許容性](java-to-kotlin-nullability-guide.md) – null 許容（nullable）変数の処理に関する Java と Kotlin のアプローチの違いを確認できます。
* [Lincheck ガイド](lincheck-guide.md) – JVM 上で並行アルゴリズムをテストするための Lincheck フレームワークのセットアップと使用方法について説明しています。

### 新規および更新されたチュートリアル {id="new-and-updated-tutorials"}

* [Gradle と Kotlin/JVM 入門](get-started-with-jvm-gradle-project.md) – IntelliJ IDEA と Gradle を使用してコンソールアプリケーションを作成します。
* [Ktor と SQLDelight を使用したマルチプラットフォームアプリの作成](https://kotlinlang.org/docs/multiplatform/multiplatform-ktor-sqldelight.html) – Kotlin Multiplatform Mobile を使用して iOS および Android 向けのモバイルアプリケーションを作成します。
* [Kotlin Multiplatform 入門](https://kotlinlang.org/docs/multiplatform/multiplatform-create-first-app.html) – Kotlin によるクロスプラットフォームモバイル開発について学び、Android と iOS の両方で動作するアプリを作成します。

## Kotlin 1.8.0 のインストール {id="install-kotlin-1-8-0"}

[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 2021.3、2022.1、および 2022.2 では、Kotlin プラグインをバージョン 1.8.0 にアップデートするよう自動的に提案されます。IntelliJ IDEA 2022.3 では、今後のマイナーアップデートで Kotlin プラグインのバージョン 1.8.0 がバンドルされる予定です。

> IntelliJ IDEA 2022.3 で既存のプロジェクトを Kotlin 1.8.0 に移行するには、Kotlin のバージョンを `1.8.0` に変更し、Gradle または Maven プロジェクトを再インポートしてください。
>
{style="note"}

Android Studio Electric Eel (221) および Flamingo (222) については、今後の Android Studio のアップデートで Kotlin プラグインのバージョン 1.8.0 が提供されます。新しいコマンドラインコンパイラは、[GitHub リリースページ](https://github.com/JetBrains/kotlin/releases/tag/v1.8.0)からダウンロード可能です。

## Kotlin 1.8.0 互換性ガイド {id="compatibility-guide-for-kotlin-1-8-0"}

Kotlin 1.8.0 は機能リリース（feature release）であるため、言語の以前のバージョン向けに書かれたコードと互換性のない変更が含まれる可能性があります。これらの変更の詳細なリストについては、[Kotlin 1.8.0 互換性ガイド](compatibility-guide-18.md)を参照してください。