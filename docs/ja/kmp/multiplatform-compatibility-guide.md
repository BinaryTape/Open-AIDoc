[//]: # (title: Kotlin Multiplatformの互換性ガイド)

<show-structure depth="1"/>

このガイドでは、Kotlin Multiplatformでプロジェクトを開発する際に遭遇する可能性がある[非互換の変更（互換性のない変更）](https://kotlinlang.org/docs/kotlin-evolution-principles.html#incompatible-changes)についてまとめています。

> Compose Multiplatformに関する情報については、
> [Compose Multiplatformの新機能](https://kotlinlang.org/docs/multiplatform/whats-new-compose.html)
> および[KotlinとJetpackの互換性](compose-compatibility-and-versioning.md)ページを参照してください。
> 
{style="note"}

現在のKotlinの安定版（Stable）バージョンは %kotlinVersion% です。プロジェクトで使用しているKotlinバージョンに関連して、特定の変更の非推奨サイクルに注意してください。例えば：

* Kotlin 1.7.0からKotlin 1.9.0にアップグレードする場合は、[Kotlin 1.9.0](#kotlin-1-9-0-1-9-25)と[Kotlin 1.7.0〜1.8.22](#kotlin-1-7-0-1-8-22)の両方で有効になった非互換の変更を確認してください。
* Kotlin 1.9.0からKotlin 2.0.0にアップグレードする場合は、[Kotlin 2.0.0](#kotlin-2-0-0-and-later)と[Kotlin 1.9.0〜1.9.25](#kotlin-1-9-0-1-9-25)の両方で有効になった非互換の変更を確認してください。

## バージョンの互換性 {id="version-compatibility"}

プロジェクトを設定する際は、特定のバージョンのKotlin Multiplatform Gradleプラグイン（プロジェクトのKotlinバージョンと同じ）とGradle、Xcode、Android Gradleプラグインの各バージョンとの互換性を確認してください：

| Kotlin Multiplatformプラグインのバージョン | Gradle                                | Android Gradleプラグイン                            | Xcode   |
|-------------------------------------|---------------------------------------|-----------------------------------------------------|---------|
| 2.5.0                               | %minGradleVersion%–%maxGradleVersion% | %minAndroidGradleVersion%–%maxAndroidGradleVersion% | %xcode% |
| 2.4.20–2.4.21                       | 7.6.3–9.7.0                           | 8.5.2–9.3.1                                         | 26.4    |
| 2.4.0–2.4.10                        | 7.6.3–9.5.0                           | 8.5.2–9.1.0                                         | 26.4    |
| 2.3.20–2.3.21                       | 7.6.3–9.3.0                           | 8.2.2–9.0.0                                         | 26.0    |
| 2.3.10                              | 7.6.3–9.0.0                           | 8.2.2–9.0.0                                         | 26.0    |
| 2.3.0                               | 7.6.3–9.0.0                           | 8.2.2–8.13.0                                        | 26.0    |
| 2.2.21                              | 7.6.3–8.14                            | 7.3.1–8.11.1                                        | 26.0    |
| 2.2.20                              | 7.6.3–8.14                            | 7.3.1–8.11.1                                        | 16.4    |
| 2.2.0–2.2.10                        | 7.6.3–8.14                            | 7.3.1–8.10.0                                        | 16.3    |
| 2.1.21                              | 7.6.3–8.12.1                          | 7.3.1–8.7.2                                         | 16.3    |
| 2.1.20                              | 7.6.3–8.11                            | 7.4.2–8.7.2                                         | 16.0    |
| 2.1.0–2.1.10                        | 7.6.3–8.10*                           | 7.4.2–8.7.2                                         | 16.0    |
| 2.0.21                              | 7.5–8.8*                              | 7.4.2–8.5                                           | 16.0    |
| 2.0.20                              | 7.5–8.8*                              | 7.4.2–8.5                                           | 15.3    |
| 2.0.0                               | 7.5–8.5                               | 7.4.2–8.3                                           | 15.3    |
| 1.9.20                              | 7.5–8.1.1                             | 7.4.2–8.2                                           | 15.0    |

> *Kotlin 2.0.20–2.0.21およびKotlin 2.1.0–2.1.10は、8.6までのGradleと完全な互換性があります。
> Gradleバージョン8.7–8.10もサポートされていますが、1点だけ例外があります。Kotlin Multiplatform Gradleプラグインを使用している場合、
> JVMターゲットで`withJava()`関数を呼び出しているマルチプラットフォームプロジェクトで非推奨の警告が表示されることがあります。
> 詳細については、[デフォルトで作成されるJavaソースセット](#java-source-sets-created-by-default)を参照してください。
>
{style="warning"}

## Kotlin 2.0.0以降 {id="kotlin-2-0-0-and-later"}

このセクションでは、非推奨サイクルを終了し、Kotlin 2.0.0〜%kotlinVersion%で有効になる非互換の変更について説明します。

<a id="android-target-rename"></a>
### Androidターゲット向けGoogle製プラグインへの移行 {id="migrate-to-google-s-plugin-for-android-targets"}

**変更点**

Kotlin 2.3.0以前は、`com.android.application`および`com.android.library`プラグインを通じてAndroidターゲットのサポートを提供していました。
これは、GoogleのAndroidチームがKotlin Multiplatform向けに特化した独立したプラグインを開発する間の一時的な解決策でした。

当初は`android`ブロックを使用していましたが、新しいプラグインで`android`という名前を予約して使用できるように、
後に`androidTarget`ブロックへと移行しました。

現在では、Androidチームから[`com.android.kotlin.multiplatform.library`プラグイン](https://developer.android.com/kotlin/multiplatform/plugin)が提供されており、オリジナルの`android`ブロックとともに使用できます。

Kotlin 2.3.0では、Kotlin Multiplatformプロジェクトで`androidTarget`名が使用された場合に非推奨の警告が導入され、Kotlin 2.3.10ではAndroid Gradleプラグイン（AGP）8.xに対してこの警告が一時的に抑制されました。Kotlin 2.5.0以降は、`androidTarget`ブロックを通じた`com.android.application`および`com.android.library`プラグインとの直接の連携は無条件で非推奨となり、AGPのバージョンに関係なく警告が報告されます。

**現在のベストプラクティス**

新しい`com.android.kotlin.multiplatform.library`プラグインへ移行してください。すべての`androidTarget`ブロックを`android`に変更してください。移行方法の詳細な手順については、Googleの[移行ガイド](https://developer.android.com/kotlin/multiplatform/plugin#migrate)を参照してください。

**変更が有効になる時期**

Kotlin Multiplatform Gradleプラグインの非推奨サイクルは以下のとおりです：

* 1.9.0: Kotlin Multiplatformプロジェクトで`android`名が使用された場合に非推奨の警告を導入
* 2.1.0: この警告をエラーに引き上げ
* 2.2.0: Kotlin Multiplatform Gradleプラグインから`android`ターゲットDSLを削除
* 2.3.0: 新しいAndroidプラグインが利用可能になり、Kotlin Multiplatformプロジェクトで`androidTarget`名が使用された場合に非推奨の警告を導入
* 2.3.10: Kotlin Multiplatformプロジェクトで`androidTarget`名が使用された場合の非推奨の警告を元に戻す（抑制）
* 2.5.0: AGPのバージョンに関係なく、`androidTarget`を介したAGPとの直接連携に対して無条件で非推奨警告を報告

### ビットコード埋め込みの非推奨化 {id="deprecated-bitcode-embedding"}

**変更点**

ビットコード（Bitcode）の埋め込みは、Xcode 14で非推奨となり、Xcode 15ですべてのAppleターゲットにおいて削除されました。これに伴い、フレームワーク設定の`embedBitcode`パラメータ、ならびに`-Xembed-bitcode`および`-Xembed-bitcode-marker`コマンドライン引数もKotlinで非推奨となりました。

**現在のベストプラクティス**

以前のバージョンのXcodeを引き続き使用しながらKotlin 2.0.20以降にアップグレードする場合は、Xcodeプロジェクトでビットコードの埋め込みを無効にしてください。

**変更が有効になる時期**

予定されている非推奨サイクルは以下のとおりです：

* 2.0.20: Kotlin/Nativeコンパイラがビットコードの埋め込みをサポートしなくなる
* 2.1.0: Kotlin Multiplatform Gradleプラグインで`embedBitcode` DSLが警告付きで非推奨になる
* 2.2.0: 警告がエラーに引き上げられる
* 2.3.0: `embedBitcode` DSLが削除される

<a id="java-source-set-created-by-default"></a>
### デフォルトで作成されるJavaソースセット {id="java-source-sets-created-by-default"}

**変更点**

Kotlin MultiplatformをGradleの変更に合わせるため、`jvm`ターゲットの`withJava()`関数を段階的に廃止しています。
`withJava()`関数は、必要なJavaソースセットを作成することでGradleのJavaプラグインとの連携を可能にしていました。
Kotlin 2.1.20以降、これらのJavaソースセットはデフォルトで作成されるようになり、Kotlin 2.5.0以降は`withJava()`を呼び出すとコンパイルエラーが発生します（このAPIはGradle 8.14でのみ機能し続け、Gradle 9.0では禁止されました）。

**現在のベストプラクティス**

以前は、`src/jvmMain/java`および`src/jvmTest/java`ソースセットを作成するために、明示的に`withJava()`関数を使用する必要がありました：

```kotlin
kotlin {
    jvm {
        withJava()
    }
}
``` 

今後はビルドスクリプトから`withJava()`関数を削除し、既存のJavaソースをデフォルトのJVMソースセットディレクトリに移動できます：

* メインのJavaソースを`src/main/java`から`src/jvmMain/java`へ移動します。
* テストのJavaソースを`src/test/java`から`src/jvmTest/java`へ移動します。

さらに、GradleはJavaソースが存在する場合にのみJavaコンパイルタスクを実行するようになり、以前は実行されていなかったJVM検証診断がトリガーされます。この診断は、`KotlinJvmCompile`タスクまたは`compilerOptions`内で明示的に互換性のないJVMターゲットを設定している場合に失敗します。JVMターゲットの互換性を確保するためのガイダンスについては、[関連するコンパイルタスクのJVMターゲット互換性の確認](https://kotlinlang.org/docs/gradle-configure-project.html#check-for-jvm-target-compatibility-of-related-compile-tasks)を参照してください。

プロジェクトで8.7より新しいGradleバージョンを使用していて、[Java](https://docs.gradle.org/current/userguide/java_plugin.html)、[Java Library](https://docs.gradle.org/current/userguide/java_library_plugin.html)、[Application](https://docs.gradle.org/current/userguide/application_plugin.html)などのGradle Javaプラグインや、Gradle Javaプラグインに依存するサードパーティのGradleプラグインに依存していない場合は、`withJava()`関数を削除できます。

プロジェクトで[Application](https://docs.gradle.org/current/userguide/application_plugin.html) Gradle Javaプラグインを使用している場合は、[新しい実験的DSL](https://kotlinlang.org/docs/whatsnew2120.html#kotlin-multiplatform-new-dsl-to-replace-gradle-s-application-plugin)への移行を推奨します。Gradle 8.7以降、ApplicationプラグインはKotlin Multiplatform Gradleプラグインと連携して動作しなくなります。

マルチプラットフォームプロジェクトでKotlin Multiplatform Gradleプラグインと他のJava用Gradleプラグインの両方を使用したい場合は、[Kotlin Multiplatform GradleプラグインとJavaプラグインの互換性の非推奨化](multiplatform-compatibility-guide.md#deprecated-compatibility-with-kotlin-multiplatform-gradle-plugin-and-gradle-java-plugins)を参照してください。

Kotlin 2.1.20と8.7より新しいGradleバージョンで[Java test fixtures](https://docs.gradle.org/current/userguide/java_testing.html#sec:java_test_fixtures) Gradleプラグインを使用すると、そのプラグインは動作しません。代わりに、この問題が解決されている[Kotlin 2.1.21](https://kotlinlang.org/docs/releases.html#release-details)にアップグレードしてください。

問題が発生した場合は、JetBrainsの[課題トラッカー（issue tracker）](https://kotl.in/issue)に報告するか、[公式Slackチャンネル](https://kotlinlang.slack.com/archives/C19FD9681)でサポートを求めてください。

**変更が有効になる時期**

予定されている非推奨サイクルは以下のとおりです：

* Gradle >8.6: `withJava()`関数を使用しているマルチプラットフォームプロジェクトにおいて、それ以前のバージョンのKotlinに対して非推奨の警告を導入。
* Gradle 9.0: この警告をエラーに引き上げ。
* 2.1.20: いずれのGradleバージョンでも`withJava()`関数を使用した場合に非推奨の警告を導入。
* 2.5.0: `withJava()`関数を使用した場合の警告をエラーに引き上げ。

<a id="declaring-multiple-targets"></a>
### 複数の類似したターゲットの宣言 {id="declaring-several-similar-targets"}

**変更点**

単一のGradleプロジェクト内で複数の類似したターゲットを宣言することは推奨されなくなりました。例えば：

```kotlin
kotlin {
    jvm("jvmKtor")
    jvm("jvmOkHttp") // 非推奨であり、非推奨の警告が発生します
}
```

よくあるユースケースの1つは、2つの関連するコードを一緒に配置することです。例えば、`:shared` GradleプロジェクトでKtorまたはOkHttpライブラリを使用したネットワーキングを実装するために、`jvm("jvmKtor")`と`jvm("jvmOkHttp")`を使用したい場合などです：

```kotlin
// shared/build.gradle.kts:
kotlin {
    jvm("jvmKtor") {
        attributes.attribute(/* ... */)
    }
    jvm("jvmOkHttp") {
        attributes.attribute(/* ... */)
    }

    sourceSets {
        val commonMain by getting
        val commonJvmMain by sourceSets.creating {
            dependsOn(commonMain)
            dependencies {
                // 共通の依存関係
            }
        }
        val jvmKtorMain by getting {
            dependsOn(commonJvmMain)
            dependencies {
                // Ktorの依存関係
            }
        }
        val jvmOkHttpMain by getting {
            dependsOn(commonJvmMain)
            dependencies {
                // OkHttpの依存関係
            }
        }
    }
}
```

この実装には、軽視できない設定の複雑さが伴います：

* `:shared`側と各コンシューマー側の両方でGradleアトリビュートを設定する必要があります。追加情報がないとコンシューマーがKtorベースとOkHttpベースのどちらの実装を受け取るべきかが明確にならないため、そうしないとGradleがこのようなプロジェクトでの依存関係を解決できなくなります。
* `commonJvmMain`ソースセットを手動で設定する必要があります。
* この設定には、GradleおよびKotlin Gradleプラグインの低レベルの抽象化やAPIが多数関与します。

**現在のベストプラクティス**

設定が複雑になるのは、KtorベースとOkHttpベースの実装が_同一のGradleプロジェクト内にある_ためです。多くの場合、これらの部分を別々のGradleプロジェクトに抽出することが可能です。以下は、そのようなリファクタリングの大まかな概要です：

1. 元のプロジェクトの重複した2つのターゲットを単一のターゲットに置き換えます。これらのターゲット間で共有ソースセットがある場合は、そのソースと設定を新しく作成したターゲットのデフォルトソースセットに移動します：

    ```kotlin
    // shared/build.gradle.kts:
    kotlin {
        jvm()
        
        sourceSets {
            jvmMain {
                // ここにjvmCommonMainの設定をコピーします
            }
        }
    }
    ```

2. 通常は`settings.gradle.kts`ファイルで`include`を呼び出して、2つの新しいGradleプロジェクトを追加します。例えば：

    ```kotlin
    include(":okhttp-impl")
    include(":ktor-impl")
    ```

3. 新しい各Gradleプロジェクトを設定します：

    * これらのプロジェクトは単一のターゲットのみにコンパイルされるため、おそらく`kotlin("multiplatform")`プラグインを適用する必要はありません。この例では、`kotlin("jvm")`を適用できます。
    * 元のターゲット固有のソースセットの内容をそれぞれのプロジェクトに移動します（例: `jvmKtorMain`から`ktor-impl/src`へ）。
    * 依存関係やコンパイラオプションなど、ソースセットの設定をコピーします。
    * 新しいGradleプロジェクトから元のプロジェクトへの依存関係を追加します。

    ```kotlin
    // ktor-impl/build.gradle.kts:
    plugins {
        kotlin("jvm")
    }
    
    dependencies {
        project(":shared") // 元のプロジェクトへの依存関係を追加
        // ここにjvmKtorMainの依存関係をコピーします
    }
    
    kotlin {
        compilerOptions {
            // ここにjvmKtorMainのコンパイラオプションをコピーします
        }
    }
    ```

このアプローチは初期設定の手間が増えるものの、GradleやKotlin Gradleプラグインの低レベルなエンティティを使用しないため、結果としてビルドの利用や保守が容易になります。

> 残念ながら、すべてのケースに対応した詳細な移行手順を提供することはできません。上記の手順でうまくいかない場合は、この[YouTrack課題](https://youtrack.jetbrains.com/issue/KT-59316)でユースケースをお知らせください。
>
{style="tip"}

**変更が有効になる時期**

予定されている非推奨サイクルは以下のとおりです：

* 1.9.20: Kotlin Multiplatformプロジェクトで複数の類似ターゲットが使用された場合に非推奨の警告を導入
* 2.1.0: Kotlin/JSターゲットを除き、このようなケースでエラーを報告。この例外の詳細については、[YouTrackの課題](https://youtrack.jetbrains.com/issue/KT-47038/KJS-MPP-Split-JS-target-into-JsBrowser-and-JsNode)を参照してください

<a id="deprecate-pre-hmpp-dependencies"></a>
### レガシーモードで公開されたマルチプラットフォームライブラリのサポート非推奨化 {id="deprecated-support-of-multiplatform-libraries-published-in-legacy-mode"}

**変更点**

以前、Kotlin Multiplatformプロジェクトにおいて「レガシー」バイナリの公開を防ぐために[レガシーモードを非推奨化](#deprecated-gradle-properties-for-hierarchical-structure-support)し、プロジェクトを[階層構造（hierarchical structure）](multiplatform-hierarchy.md)に移行することを推奨しました。

エコシステムから「レガシー」バイナリの段階的排除を継続するため、Kotlin 1.9.0以降はレガシーライブラリの使用も非推奨となります。プロジェクトでレガシーライブラリへの依存関係を使用している場合、次の警告が表示されます：

```none
The dependency group:artifact:1.0 was published in the legacy mode. Support for such dependencies will be removed in the future
```

**現在のベストプラクティス**

_マルチプラットフォームライブラリの利用者の場合_、ほとんどのライブラリはすでに「階層構造」モードに移行しているため、ライブラリのバージョンを更新するだけで済みます。詳細については、各ライブラリのドキュメントを参照してください。

ライブラリがまだ非レガシーバイナリをサポートしていない場合は、メンテナーに連絡してこの互換性の問題について伝えてください。

_ライブラリの作者の場合_、Kotlin Gradleプラグインを最新バージョンに更新し、[非推奨のGradleプロパティ](#deprecated-gradle-properties-for-hierarchical-structure-support)を修正したことを確認してください。

Kotlinチームはエコシステムの移行を積極的に支援しています。問題が発生した場合は、遠慮なく[YouTrackで課題を作成](https://kotl.in/issue)してください。

**変更が有効になる時期**

予定されている非推奨サイクルは以下のとおりです：

* 1.9.0: レガシーライブラリへの依存関係に対して非推奨の警告を導入
* 2.0.0: レガシーライブラリへの依存関係に対する警告をエラーに引き上げ
* &gt;2.0.0: レガシーライブラリへの依存関係のサポートを削除。そのような依存関係を使用するとビルドエラーが発生する可能性があります

<a id="deprecate-hmpp-properties"></a>
### 階層構造サポート用のGradleプロパティの非推奨化 {id="deprecated-gradle-properties-for-hierarchical-structure-support"}

**変更点**

Kotlinの進化の過程で、マルチプラットフォームプロジェクトにおける[階層構造](multiplatform-hierarchy.md)（共通ソースセット`commonMain`と`jvmMain`などの任意のプラットフォーム固有ソースセットとの間に中間ソースセットを持つ機能）のサポートが段階的に導入されてきました。

ツールチェーンが十分に安定していなかった移行期間中は、きめ細かいオプトインおよびオプトアウトを可能にするいくつかのGradleプロパティが導入されていました。

Kotlin 1.6.20以降、階層的なプロジェクト構造のサポートはデフォルトで有効になっています。しかし、ブロッキングの問題が発生した場合のオプトアウト用として、これらのプロパティは維持されていました。すべてのフィードバックを検討した結果、現在これらのプロパティの完全な廃止を進めています。

以下のプロパティが非推奨となりました：

* `kotlin.internal.mpp.hierarchicalStructureByDefault`
* `kotlin.mpp.enableCompatibilityMetadataVariant`
* `kotlin.mpp.hierarchicalStructureSupport`
* `kotlin.mpp.enableGranularSourceSetsMetadata`
* `kotlin.native.enableDependencyPropagation`

**現在のベストプラクティス**

* `gradle.properties`および`local.properties`ファイルからこれらのプロパティを削除してください。
* GradleビルドスクリプトやGradleプラグイン内でこれらをプログラムから設定しないようにしてください。
* ビルドで使用されているサードパーティのGradleプラグインによって非推奨のプロパティが設定されている場合は、プラグインのメンテナーにこれらのプロパティを設定しないよう依頼してください。

Kotlin 1.6.20以降、Kotlinツールチェーンのデフォルトの動作にはこれらのプロパティが含まれていないため、重大な影響はないと見込んでいます。ほとんどの影響は、プロジェクトをリビルドした直後に確認できます。

ライブラリ作者で念のため確認しておきたい場合は、コンシューマーがそのライブラリを使用できるか確認してください。

**変更が有効になる時期**

予定されている非推奨サイクルは以下のとおりです：

* 1.8.20: 非推奨のGradleプロパティが使用された場合に警告を報告
* 1.9.20: この警告をエラーに引き上げ
* 2.0.0: 非推奨のプロパティを削除。Kotlin Gradleプラグインはそれらの使用を無視するようになります

万が一、これらのプロパティを削除した後に問題が発生した場合は、[YouTrackで課題を作成](https://kotl.in/issue)してください。

<a id="target-presets-deprecation"></a>
### ターゲットプリセット（target presets）APIの非推奨化 {id="deprecated-target-presets-api"}

**変更点**

ごく初期の開発段階において、Kotlin Multiplatformはいわゆる_ターゲットプリセット（target presets）_を扱うためのAPIを導入しました。各ターゲットプリセットは基本的にKotlin Multiplatformターゲットのファクトリを表していました。しかし、`jvm()`や`iosSimulatorArm64()`のようなDSL関数の方がはるかに直感的で簡潔でありながら同じユースケースをカバーできるため、このAPIは大部分が冗長であることが判明しました。

混乱を減らし、より明確なガイドラインを提供するために、Kotlin Gradleプラグインの公開APIにおいてプリセット関連のすべてのAPIが非推奨となりました。これには以下が含まれます：

* `org.jetbrains.kotlin.gradle.dsl.KotlinMultiplatformExtension`の`presets`プロパティ
* `org.jetbrains.kotlin.gradle.plugin.KotlinTargetPreset`インターフェースおよびそのすべての継承クラス
* `fromPreset`オーバーロード

**現在のベストプラクティス**

代わりにそれぞれの[Kotlinターゲット](multiplatform-dsl-reference.md#targets)を使用してください。例えば：

<table>
    
<tr>
<td>変更前</td>
        <td>変更後</td>
</tr>

    
<tr>
<td>
<code-block lang="kotlin" code="kotlin {&#10;    targets {&#10;        fromPreset(presets.iosArm64, 'ios')&#10;    }&#10;}"/>
</td>
<td>
<code-block lang="kotlin" code="kotlin {&#10;    iosArm64()&#10;}"/>
</td>
</tr>

</table>

**変更が有効になる時期**

予定されている非推奨サイクルは以下のとおりです：

* 1.9.20: プリセット関連APIの使用に対して警告を報告
* 2.0.0: この警告をエラーに引き上げ
* 2.2.0: Kotlin Gradleプラグインの公開APIからプリセット関連APIを削除。これらを引き続き使用しているソースコードは「unresolved reference」エラーで失敗し、バイナリ（Gradleプラグインなど）は最新バージョンのKotlin Gradleプラグインに対して再コンパイルされない限りリンケージエラーで失敗する可能性があります

<a id="target-shortcuts-deprecation"></a>
### Appleターゲット用ショートカットの非推奨化 {id="deprecated-apple-target-shortcuts"}

**変更点**

Kotlin Multiplatform DSLにおける`ios()`、`watchos()`、`tvos()`ターゲットショートカットを非推奨としています。これらはAppleターゲット向けのソースセット階層を部分的に作成するために設計されたものでした。しかし、拡張が難しく、時に混乱を招くことが判明しました。

例えば、`ios()`ショートカットは`iosArm64`と`iosX64`の両方のターゲットを作成しましたが、Apple Siliconチップを搭載したホストでの作業に必要な`iosSimulatorArm64`ターゲットが含まれていませんでした。しかし、このショートカットの挙動を変更することは実装が難しく、既存のユーザープロジェクトで問題を引き起こす可能性がありました。

**現在のベストプラクティス**

Kotlin Gradleプラグインは現在、組み込みの階層テンプレートを提供しています。Kotlin 1.9.20以降、これはデフォルトで有効になっており、一般的なユースケース向けに事前定義された中間ソースセットが含まれています。

ショートカットの代わりにターゲットのリストを指定すると、プラグインがそのリストに基づいて自動的に中間ソースセットを設定します。

例えば、プロジェクトに`iosArm64`と`iosSimulatorArm64`ターゲットがある場合、プラグインは自動的に`iosMain`と`iosTest`中間ソースセットを作成します。`iosArm64`と`macosArm64`ターゲットがある場合は、`appleMain`と`appleTest`ソースセットが作成されます。

詳細については、[階層的なプロジェクト構造](multiplatform-hierarchy.md)を参照してください。

**変更が有効になる時期**

予定されている非推奨サイクルは以下のとおりです：

* 1.9.20: `ios()`、`watchos()`、`tvos()`ターゲットショートカットが使用された場合に警告を報告。代わりにデフォルトの階層テンプレートがデフォルトで有効になる
* 2.1.0: ターゲットショートカットが使用された場合にエラーを報告
* 2.2.0: Kotlin Multiplatform GradleプラグインからターゲットショートカットDSLを削除

### Kotlinアップグレード後にiOSフレームワークのバージョンが正しくなくなる問題 {id="incorrect-version-of-ios-framework-after-kotlin-upgrade"}

**問題の内容**

直接連携を使用している場合、Kotlinコードの変更がXcodeのiOSアプリに反映されないことがあります。直接連携は、マルチプラットフォームプロジェクトのiOSフレームワークをXcodeのiOSアプリに接続する`embedAndSignAppleFrameworkForXcode`タスクによって設定されます。

これは、マルチプラットフォームプロジェクトでKotlinのバージョンを1.9.2xから2.0.0にアップグレードした（または2.0.0から1.9.2xにダウングレードした）後、Kotlinファイルを変更してアプリをビルドしようとした際に、Xcodeが誤って以前のバージョンのiOSフレームワークを使用してしまうことで発生する可能性があります。その結果、XcodeのiOSアプリに変更が反映されません。

**回避策**

1. Xcodeで、**Product** | **Clean Build Folder**を使用してビルドディレクトリをクリーンアップします。
2. ターミナルで以下のコマンドを実行します：

   ```none
   ./gradlew clean
   ```

3. 再度アプリをビルドし、新しいバージョンのiOSフレームワークが使用されていることを確認します。

**問題が修正される時期**

この問題はKotlin 2.0.10で修正される予定です。[Kotlin Early Access Previewへの参加](https://kotlinlang.org/docs/eap.html)セクションで、Kotlin 2.0.10のプレビューバージョンがすでに利用可能かどうかを確認できます。

詳細については、[YouTrackの該当課題](https://youtrack.jetbrains.com/issue/KT-68257)を参照してください。

## Kotlin 1.9.0〜1.9.25 {id="kotlin-1-9-0-1-9-25"}

このセクションでは、非推奨サイクルを終了し、Kotlin 1.9.0〜1.9.25で有効になる非互換の変更について説明します。

<a id="compilation-source-deprecation"></a>
### KotlinコンパイルにKotlinソースセットを直接追加するAPIの削除 {initial-collapse-state="collapsed" collapsible="true" id="removed-api-for-adding-kotlin-source-sets-directly-to-the-kotlin-compilation"}

**変更点**

`KotlinCompilation.source`へのアクセスが削除されました。以下のようなコードはサポートされなくなりました：

```kotlin
kotlin {
    jvm()
    js()
    iosArm64()
    iosSimulatorArm64()
    
    sourceSets {
        val commonMain by getting
        val myCustomIntermediateSourceSet by creating {
            dependsOn(commonMain)
        }
        
        targets["jvm"].compilations["main"].source(myCustomIntermediateSourceSet)
    }
}
```

**現在のベストプラクティス**

`KotlinCompilation.source(someSourceSet)`を置き換えるには、`.srcDir()`関数を使用して適切なソースセットに直接ソースを追加します。あるいは、`KotlinCompilation`のデフォルトソースセットから`someSourceSet`への`dependsOn`関係を追加して新しいソースセットを作成することもできます。また、IDEとの親和性が高く最も堅牢なアプローチと見なされている[ソースセットの規約](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.dsl/-kotlin-multiplatform-source-set-conventions/)を使用して直接ソースを参照することもできます。最後に、あらゆるケースで機能する`KotlinCompilation.defaultSourceSet.dependsOn(someSourceSet)`を使用することも可能です。

上記のコードは、以下のいずれかの方法に変更できます：

```kotlin
kotlin {
    jvm()
    js()
    iosArm64()
    iosSimulatorArm64()

    sourceSets {
        val myCustomIntermediateSourceSet by creating {
            // commonMainソースセットには .get() 関数でアクセスする必要があります
            dependsOn(commonMain.get())
        }

        // 選択肢1: 適切なソースセットに直接ソースを追加する:
        commonMain {
            kotlin.srcDir(layout.projectDirectory.dir("src/commonMain/my-custom-kotlin"))
        }

        // 選択肢2: デフォルトのKotlin Multiplatformターゲットで提供されている
        // mainおよびtestソースセットの規約を使用する:
        jvmMain {
            dependsOn(myCustomIntermediateSourceSet)
        }

        // 選択肢3: より汎用的なソリューション。ビルドスクリプトでより高度な
        // アプローチが必要な場合に使用します:
        targets["jvm"].compilations["main"].defaultSourceSet.dependsOn(myCustomIntermediateSourceSet)
    }
}
```

**変更が有効になる時期**

非推奨サイクルは以下のとおりです：

* 1.9.0: `KotlinCompilation.source`が使用された場合に非推奨の警告を導入
* 1.9.20: この警告をエラーに引き上げ
* 2.3.0: Kotlin Gradleプラグインから`KotlinCompilation.source`を削除。これを使用しようとするとビルドスクリプトのコンパイル時に「unresolved reference」エラーが発生します

<a id="kotlin-js-plugin-deprecation"></a>
### kotlin-js Gradleプラグインからkotlin-multiplatform Gradleプラグインへの移行 {initial-collapse-state="collapsed" collapsible="true" id="migration-from-kotlin-js-gradle-plugin-to-kotlin-multiplatform-gradle-plugin"}

**変更点**

Kotlin 1.9.0以降、`kotlin-js` Gradleプラグインは非推奨となりました。基本的に、これは`js()`ターゲットを持つ`kotlin-multiplatform`プラグインの機能を重複して提供しており、内部的にも同じ実装を共有していました。このような重複は混乱を生み、Kotlinチームの保守負担を増大させていました。代わりに`js()`ターゲットを持つ`kotlin-multiplatform` Gradleプラグインに移行することを推奨します。

**現在のベストプラクティス**

1. `pluginManagement {}`ブロックを使用している場合は、プロジェクトから`kotlin-js` Gradleプラグインを削除し、`settings.gradle.kts`ファイルで`kotlin-multiplatform`を適用します：

   <Tabs>
   <TabItem title="kotlin-js">

   ```kotlin
   // settings.gradle.kts:
   pluginManagement {
       plugins {
           // 次の行を削除:
           kotlin("js") version "1.9.0"
       }
       
       repositories {
           // ...
       }
   }
   ```

   </TabItem>
   <TabItem title="kotlin-multiplatform">

   ```kotlin
   // settings.gradle.kts:
   pluginManagement {
       plugins {
           // 代わりに次の行を追加:
           kotlin("multiplatform") version "1.9.0"
       }
       
       repositories {
           // ...
       }
   }
   ```

   </TabItem>
   </Tabs>

   プラグインの適用に別の方法を使用している場合は、移行手順について[Gradleドキュメント](https://docs.gradle.org/current/userguide/plugins.html)を参照してください。

2. ソースファイルを同じディレクトリ内の`main`および`test`フォルダから`jsMain`および`jsTest`フォルダに移動します。
3. 依存関係の宣言を調整します：

   * `sourceSets {}`ブロックを使用して各ソースセットの依存関係を設定することを推奨します（製品用依存関係には`jsMain {}`、テスト用依存関係には`jsTest {}`）。詳細については、[依存関係の追加](multiplatform-add-dependencies.md)を参照してください。
   * ただし、トップレベルブロックで依存関係を宣言したい場合は、宣言を`api("group:artifact:1.0")`から`add("jsMainApi", "group:artifact:1.0")`などに変更してください。

     > この場合、トップレベルの`dependencies {}`ブロックが必ず`kotlin {}`ブロックの**後**に来るようにしてください。そうしないと、「Configuration not found」というエラーが発生します。
     >
     {style="note"}

   `build.gradle.kts`ファイルのコードは、以下のいずれかの方法で変更できます：

   <Tabs>
   <TabItem title="kotlin-js">

   ```kotlin
   // build.gradle.kts:
   plugins {
       kotlin("js") version "1.9.0"
   }
   
   dependencies {
       testImplementation(kotlin("test"))
       implementation("org.jetbrains.kotlinx:kotlinx-html:0.8.0")
   }
   
   kotlin {
       js {
           // ...
       }
   }
   ```

   </TabItem>
   <TabItem title="kotlin-multiplatform">

   ```kotlin
   // build.gradle.kts:
   plugins {
       kotlin("multiplatform") version "1.9.0"
   }
   
   kotlin {
       js {
           // ...
       }
       
       // 選択肢1: sourceSets {} ブロックで依存関係を宣言する:
       sourceSets {
           val jsMain by getting {
               dependencies {
                   // ここではjsプレフィックスは不要で、トップレベルのブロックからコピー＆ペーストできます
                   implementation("org.jetbrains.kotlinx:kotlinx-html:0.8.0")
               }
          }
       }
   }
   
   dependencies {
       // 選択肢2: 依存関係の宣言にjsプレフィックスを追加する:
       add("jsTestImplementation", kotlin("test"))
   }
   ```

   </TabItem>
   </Tabs>

4. `kotlin {}`ブロック内でKotlin Gradleプラグインによって提供されるDSLは、ほとんどの場合変更されません。ただし、タスクやコンフィグレーションなどの低レベルのGradleエンティティを名前で参照していた場合は、通常`js`プレフィックスを追加して調整する必要があります。例えば、`browserTest`タスクは`jsBrowserTest`という名前で見つかります。

**変更が有効になる時期**

`kotlin-js` Gradleプラグインの非推奨サイクルは以下のとおりです：

* 1.9.0: `kotlin-js`プラグインが使用された場合に非推奨の警告を出力
* 2.4.0: [警告をエラーに引き上げ](https://youtrack.jetbrains.com/issue/KT-59305)
* 2.5.0: [`kotlin-js` Gradleプラグインを削除](https://youtrack.jetbrains.com/issue/KT-85440)

<a id="jvmWithJava-preset-deprecation"></a>
### jvmWithJavaプリセットの非推奨化 {initial-collapse-state="collapsed" collapsible="true" id="deprecated-jvmwithjava-preset"}

**変更点**

`targetPresets.jvmWithJava`は非推奨となり、その使用は推奨されません。

**現在のベストプラクティス**

代わりに`jvm { withJava() }`ターゲットを使用してください。`jvm { withJava() }`に切り替えた後は、`.java`ソースが含まれるソースディレクトリへのパスを調整する必要がある点に注意してください。

例えば、デフォルト名「jvm」の`jvm`ターゲットを使用している場合：

| 変更前          | 変更後             |
|-----------------|--------------------|
| `src/main/java` | `src/jvmMain/java` |
| `src/test/java` | `src/jvmTest/java` |

**変更が有効になる時期**

予定されている非推奨サイクルは以下のとおりです：

* 1.3.40: `targetPresets.jvmWithJava`が使用された場合に警告を導入
* 1.9.20: この警告をエラーに引き上げ
* &gt;1.9.20: `targetPresets.jvmWithJava` APIを削除。使用しようとするとビルドスクリプトのコンパイルエラーが発生します

> `targetPresets` API全体が非推奨となっていますが、`jvmWithJava`プリセットの非推奨スケジュールはそれとは異なります。
>
{style="note"}

<a id="android-sourceset-layout-v1-deprecation"></a>
### レガシーなAndroidソースセットレイアウトの非推奨化 {initial-collapse-state="collapsed" collapsible="true" id="deprecated-legacy-android-source-set-layout"}

**変更点**

Kotlin 1.9.0以降、[新しいAndroidソースセットレイアウト](multiplatform-android-layout.md)がデフォルトで使用されます。レガシーレイアウトのサポートは非推奨となり、`kotlin.mpp.androidSourceSetLayoutVersion` Gradleプロパティを使用すると非推奨の診断メッセージがトリガーされるようになりました。

**変更が有効になる時期**

非推奨サイクルは以下のとおりです：

* <=1.9.0: `kotlin.mpp.androidSourceSetLayoutVersion=1`が使用された場合に警告を報告。この警告は`kotlin.mpp.androidSourceSetLayoutVersion1.nowarn=true` Gradleプロパティで抑制可能
* 1.9.20: この警告をエラーに引き上げ。このエラーは抑制**不可**
* 2.4.0: レガシーなAndroidソースセットレイアウトのサポートを削除し、[`kotlin.mpp.androidSourceSetLayoutVersion=1` Gradleプロパティを削除](https://youtrack.jetbrains.com/issue/KT-82265)

<a id="common-sourceset-with-dependson-deprecation"></a>
### カスタムdependsOnを持つcommonMainおよびcommonTestの非推奨化 {initial-collapse-state="collapsed" collapsible="true" id="deprecated-commonmain-and-commontest-with-custom-dependson"}

**変更点**

通常、`commonMain`および`commonTest`ソースセットは、それぞれ`main`および`test`ソースセット階層のルートを表します。しかし、これまではこれらのソースセットの`dependsOn`関係を手動で設定することによって、それを上書きすることが可能でした。

このような設定を維持するには、マルチプラットフォームビルドの内部構造に関する追加の手間と知識が必要です。さらに、特定のビルドスクリプトを読まない限り`commonMain`が`main`ソースセット階層のルートであるかどうかが確信できないため、コードの可読性や再利用性が低下します。

そのため、`commonMain`および`commonTest`での`dependsOn`へのアクセスは非推奨となりました。

**現在のベストプラクティス**

`commonMain.dependsOn(customCommonMain)`を使用している`customCommonMain`ソースセットを1.9.20へ移行する必要があるとします。ほとんどの場合、`customCommonMain`は`commonMain`と同じコンパイルに参加するため、`customCommonMain`を`commonMain`に統合できます：

1. `customCommonMain`のソースを`commonMain`にコピーします。
2. `customCommonMain`のすべての依存関係を`commonMain`に追加します。
3. `customCommonMain`のすべてのコンパイラオプション設定を`commonMain`に追加します。

まれに、`customCommonMain`が`commonMain`よりも多くのコンパイルに参加している場合があります。そのような構成にはビルドスクリプトの追加の低レベル設定が必要です。それがご自身のユースケースに該当するかどうかわからない場合は、ほとんどの場合該当しません。

もし該当する場合は、`customCommonMain`のソースと設定を`commonMain`に移動し、その逆も行うことで、これら2つのソースセットを「入れ替え」てください。

**変更が有効になる時期**

予定されている非推奨サイクルは以下のとおりです：

* 1.9.0: `commonMain`で`dependsOn`が使用された場合に警告を報告
* &gt;=1.9.20: `commonMain`または`commonTest`で`dependsOn`が使用された場合にエラーを報告

### 前方宣言に対する新しいアプローチ {initial-collapse-state="collapsed" collapsible="true" id="new-approach-to-forward-declarations"}

**変更点**

JetBrainsチームは、前方宣言（forward declarations）の動作をより予測しやすくするために、Kotlinにおける前方宣言へのアプローチを刷新しました：

* 前方宣言は、`cnames`または`objcnames`パッケージを使用してのみインポートできます。
* 対応するCおよびObjective-Cの前方宣言との間で、明示的なキャストを行う必要があります。

**現在のベストプラクティス**

* `cstructName`前方宣言を宣言している`library.package`を持つCライブラリを考えてみましょう。
  以前は、`import library.package.cstructName`によってライブラリから直接インポートすることが可能でした。
  現在は、そのための特別な前方宣言パッケージを使用する必要があります: `import cnames.structs.cstructName`。
  これは`objcnames`についても同様です。

* 2つのobjcinteropライブラリを考えてみましょう。1つは`objcnames.protocols.ForwardDeclaredProtocolProtocol`を使用し、もう1つは実際の定義を持っています：

  ```ObjC
  // 1つ目のobjcinteropライブラリ
  #import <Foundation/Foundation.h>
  
  @protocol ForwardDeclaredProtocol;
  
  NSString* consumeProtocol(id<ForwardDeclaredProtocol> s) {
      return [NSString stringWithUTF8String:"Protocol"];
  }
  ```

  ```ObjC
  // 2つ目のobjcinteropライブラリ
  // ヘッダー:
  #import <Foundation/Foundation.h>
  @protocol ForwardDeclaredProtocol
  @end
  // 実装:
  @interface ForwardDeclaredProtocolImpl : NSObject <ForwardDeclaredProtocol>
  @end

  id<ForwardDeclaredProtocol> produceProtocol() {
      return [ForwardDeclaredProtocolImpl new];
  }
  ```

  以前は、それらの間でシームレスにオブジェクトを受け渡すことが可能でした。現在は、前方宣言に対して明示的な`as`キャストが必要になります：

  ```kotlin
  // Kotlinコード:
  fun test() {
      consumeProtocol(produceProtocol() as objcnames.protocols.ForwardDeclaredProtocolProtocol)
  }
  ```

  > `objcnames.protocols.ForwardDeclaredProtocolProtocol`へのキャストは、対応する実際のクラスからのみ行えます。
  > それ以外の場合はエラーが発生します。
  >
  {style="note"}

**変更が有効になる時期**

Kotlin 1.9.20以降、対応するCおよびObjective-Cの前方宣言との間で明示的なキャストを行う必要があります。また、前方宣言のインポートは特別なパッケージを使用することによってのみ可能になりました。

## Kotlin 1.7.0〜1.8.22 {id="kotlin-1-7-0-1-8-22"}

このセクションでは、非推奨サイクルを終了し、Kotlin 1.7.0〜1.8.22で有効になる非互換の変更について説明します。

<a id="deprecated-compatibility-with-kmp-gradle-plugin-and-gradle-java-plugins"></a>
### Kotlin Multiplatform GradleプラグインとGradle Javaプラグインの互換性の非推奨化 {initial-collapse-state="collapsed" collapsible="true" id="deprecated-compatibility-with-kotlin-multiplatform-gradle-plugin-and-gradle-java-plugins"}

**変更点**

Kotlin Multiplatform GradleプラグインとGradleの[Java](https://docs.gradle.org/current/userguide/java_plugin.html)、[Java Library](https://docs.gradle.org/current/userguide/java_library_plugin.html)、および[Application](https://docs.gradle.org/current/userguide/application_plugin.html)プラグインとの互換性の問題により、これらを同一プロジェクトに適用した際に非推奨の警告が表示されるようになりました。この警告は、マルチプラットフォームプロジェクト内の別のGradleプラグインがGradle Javaプラグインを適用している場合にも表示されます。例えば、[Spring Boot Gradle Plugin](https://docs.spring.io/spring-boot/gradle-plugin/index.html)はApplicationプラグインを自動的に適用します。

この非推奨警告が追加された理由は、Kotlin MultiplatformのプロジェクトモデルとGradleのJavaエコシステムプラグインとの間に根本的な互換性の問題があるためです。GradleのJavaエコシステムプラグインは現在、他のプラグインが以下のようなケースを持つ可能性を考慮していません：

* Javaエコシステムプラグインとは異なる方法でJVMターゲット向けに公開またはコンパイルも行う。
* 同一プロジェクト内にJVMとAndroidなど、2つの異なるJVMターゲットを持つ。
* 複数の非JVMターゲットを持つ可能性のある複雑なマルチプラットフォームプロジェクト構造を持つ。

残念ながら、現在のところGradleはこれらの問題に対処するためのAPIを提供していません。

以前は、Javaエコシステムプラグインとの統合を支援するためにKotlin Multiplatform内でいくつかの回避策を使用していました。しかし、これらの回避策は互換性の問題を根本的に解決するものではなく、Gradle 8.8のリリース以降はこれらの回避策が不可能になりました。詳細については、JetBrainsの[YouTrack課題](https://youtrack.jetbrains.com/issue/KT-66542/Gradle-JVM-target-with-withJava-produces-a-deprecation-warning)を参照してください。

この互換性の問題をどのように解決するかはまだ確定していませんが、Kotlin Multiplatformプロジェクト内での何らかの形でのJavaソースコンパイルのサポートは継続することを約束します。少なくとも、Javaソースのコンパイルと、マルチプラットフォームプロジェクト内でのGradleの[`java-base`](https://docs.gradle.org/current/javadoc/org/gradle/api/plugins/JavaBasePlugin.html)プラグインの使用はサポートされます。

**現在のベストプラクティス**

マルチプラットフォームプロジェクトでこの非推奨警告が表示された場合は、以下を行うことを推奨します：
1. プロジェクトでGradle Javaプラグインが本当に必要かどうかを確認します。不要な場合は、削除を検討してください。
2. Gradle Javaプラグインが単一のタスクのためだけに使用されているか確認します。もしそうであれば、大きな手間をかけずにプラグインを削除できる可能性があります。例えば、タスクがJavadoc JARファイルを作成するためにGradle Javaプラグインを使用している場合は、代わりに手動でJavadocタスクを定義できます。

マルチプラットフォームプロジェクトでKotlin Multiplatform GradleプラグインとこれらのJava用Gradleプラグインの両方を使用したい場合は、以下を行うことを推奨します：

1. Gradleプロジェクト内に別のサブプロジェクトを作成します。
2. その別のサブプロジェクトでJava用Gradleプラグインを適用します。
3. その別のサブプロジェクトで親マルチプラットフォームプロジェクトへの依存関係を追加します。

> この別のサブプロジェクトはマルチプラットフォームプロジェクトであっては**ならず**、親マルチプラットフォームプロジェクトへの依存関係を設定するためだけにのみ使用してください。
>
{style="warning"}

例えば、`my-main-project`というマルチプラットフォームプロジェクトがあり、[Java Library](https://docs.gradle.org/current/userguide/java_library_plugin.html) Gradleプラグインを使用したいとします。

`subproject-A`というサブプロジェクトを作成すると、親プロジェクトの構造は以下のようになります：

```text
.
├── build.gradle
├── settings.gradle.kts
├── subproject-A
    └── build.gradle.kts
    └── src
        └── Main.java
```

サブプロジェクトの`build.gradle.kts`ファイルで、`plugins {}`ブロック内にJava Libraryプラグインを適用します：

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    id("java-library")
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
plugins {
    id('java-library')
}
```

</TabItem>
</Tabs>

サブプロジェクトの`build.gradle.kts`ファイルで、親マルチプラットフォームプロジェクトへの依存関係を追加します：

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
dependencies {
    implementation(project(":my-main-project")) // 親マルチプラットフォームプロジェクトの名前
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
dependencies {
    implementation project(':my-main-project') // 親マルチプラットフォームプロジェクトの名前
}
```

</TabItem>
</Tabs>

これで、親プロジェクトは両方のプラグインと連携して動作するようにセットアップされました。

### 自動生成されたターゲットに対する新しいアプローチ {initial-collapse-state="collapsed" collapsible="true" id="new-approach-to-auto-generated-targets"}

**変更点**

Gradleによって自動生成されたターゲットアクセサは、`kotlin.targets {}`ブロック内では利用できなくなりました。代わりに`findByName("targetName")`メソッドを使用してください。

なお、`kotlin.targets.linuxX64`のように、`kotlin.targets`のスコープ外ではそのようなアクセサを引き続き使用できます。

**現在のベストプラクティス**

<table>
    
<tr>
<td>変更前</td>
        <td>変更後</td>
</tr>

    
<tr>
<td>
<code-block lang="kotlin" code="kotlin {&#10;    targets {&#10;        configure(['windows',&#10;            'linux']) {&#10;        }&#10;    }&#10;}"/>
</td>
<td>
<code-block lang="kotlin" code="kotlin {&#10;    targets {&#10;        configure([findByName('windows'),&#10;            findByName('linux')]) {&#10;        }&#10;    }&#10;}"/>
</td>
</tr>

</table>

**変更が有効になる時期**

Kotlin 1.7.20において、`kotlin.targets {}`ブロック内でターゲットアクセサを使用した場合にエラーが発生するようになりました。

詳細については、[YouTrackの該当課題](https://youtrack.jetbrains.com/issue/KT-47047)を参照してください。

### Gradleのコンパイルタスクにおける入力と出力の変更 {initial-collapse-state="collapsed" collapsible="true" id="changes-in-gradle-input-and-output-compile-tasks"}

**変更点**

Kotlinコンパイルタスクは、`sourceCompatibility`および`targetCompatibility`の入力を持つGradleの`AbstractCompile`タスクを継承しなくなり、Kotlinユーザーのスクリプトでそれらを利用できなくなりました。

コンパイルタスクにおけるその他の破壊的変更：

**現在のベストプラクティス**

| 変更前                                                              | 変更後                                                                                                         |
|---------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------|
| `SourceTask.stableSources`入力は利用不可になりました。               | 代わりに`sources`入力を利用してください。また、`setSource()`メソッドは引き続き利用可能です。                   |
| `sourceFilesExtensions`入力は削除されました。                       | コンパイルタスクは引き続き`PatternFilterable`インターフェースを実装しています。Kotlinソースのフィルタリングにはそのメソッドを使用してください。 |
| `Gradle destinationDir: File`出力は非推奨になりました。             | 代わりに`destinationDirectory: DirectoryProperty`出力を利用してください。                                       |
| `KotlinCompile`タスクの`classpath`プロパティは非推奨になりました。  | すべてのコンパイルタスクで、コンパイルに必要なライブラリの一覧として`libraries`入力を利用するようになりました。|

**変更が有効になる時期**

Kotlin 1.7.20において、入力が利用不可になり、出力が置き換えられ、`classpath`プロパティが非推奨になりました。

詳細については、[YouTrackの該当課題](https://youtrack.jetbrains.com/issue/KT-32805)を参照してください。

### コンパイルに対する依存関係の新しいコンフィグレーション名 {initial-collapse-state="collapsed" collapsible="true" id="new-configuration-names-for-dependencies-on-the-compilation"}

**変更点**

Kotlin Multiplatform Gradleプラグインによって作成されるコンパイルコンフィグレーションに新しい名前が付けられました。

Kotlin Multiplatformプロジェクトのターゲットには、`main`と`test`の2つのデフォルトコンパイルがあります。これらのコンパイルにはそれぞれ、`jvmMain`や`jvmTest`といった独自のデフォルトソースセットがあります。以前はテストコンパイルとそのデフォルトソースセットのコンフィグレーション名が同じであったため、プラットフォーム固有のアトリビュートでマークされたコンフィグレーションが別のコンフィグレーションに含まれる際に名前の衝突が発生し、問題を引き起こす可能性がありました。

現在、コンパイルコンフィグレーションには末尾に`Compilation`が付加されるようになり、古いハードコードされたコンフィグレーション名を使用しているプロジェクトやプラグインはコンパイルできなくなりました。

対応するソースセットに対する依存関係のコンフィグレーション名は変更されていません。

**現在のベストプラクティス**

<table>
    
<tr>
<td></td>
        <td>変更前</td>
        <td>変更後</td>
</tr>

    
<tr>
<td rowspan="2"><code>jvmMain</code>コンパイルの依存関係</td>
<td>
<code-block lang="kotlin" code="jvm&lt;Scope&gt;"/>
</td>
<td>
<code-block lang="kotlin" code="jvmCompilation&lt;Scope&gt;"/>
</td>
</tr>

    
<tr>
<td>
<code-block lang="kotlin" code="dependencies {&#10;    add(&quot;jvmImplementation&quot;,&#10;        &quot;foo.bar.baz:1.2.3&quot;)&#10;}"/>
</td>
<td>
<code-block lang="kotlin" code="dependencies {&#10;    add(&quot;jvmCompilationImplementation&quot;,&#10;        &quot;foo.bar.baz:1.2.3&quot;)&#10;}"/>
</td>
</tr>

    
<tr>
<td><code>jvmMain</code>ソースセットの依存関係</td>
<td colspan="2">
<code-block lang="kotlin" code="jvmMain&lt;Scope&gt;"/>
</td>
</tr>

    
<tr>
<td><code>jvmTest</code>コンパイルの依存関係</td>
<td>
<code-block lang="kotlin" code="jvmTest&lt;Scope&gt;"/>
</td>
<td>
<code-block lang="kotlin" code="jvmTestCompilation&lt;Scope&gt;"/>
</td>
</tr>

    
<tr>
<td><code>jvmTest</code>ソースセットの依存関係</td>
<td colspan="2">
<code-block lang="kotlin" code="jvmTest&lt;Scope&gt;"/>
</td>
</tr>

</table>

利用可能なスコープは`Api`、`Implementation`、`CompileOnly`、`RuntimeOnly`です。

**変更が有効になる時期**

Kotlin 1.8.0において、ハードコードされた文字列で古いコンフィグレーション名を使用するとエラーが発生するようになりました。

詳細については、[YouTrackの該当課題](https://youtrack.jetbrains.com/issue/KT-35916/)を参照してください。