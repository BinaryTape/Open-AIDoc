[//]: # (title: Kotlin %kotlinEapVersion% の新機能)

<primary-label ref="eap"/>

<show-structure depth="1"/>

<web-summary>Kotlin Early Access Preview のリリースノートを読み、正式リリース前に最新の実験的 Kotlin 機能を試してみましょう。</web-summary>

_[リリース日: %kotlinEapReleaseDate%](eap.md#build-details)_

> このドキュメントでは、Early Access Preview (EAP) リリースのすべての機能を網羅しているわけではありませんが、
> いくつかの主要な改善点を紹介しています。
>
> 変更内容の完全なリストについては、[GitHub のチェンジログ](https://github.com/JetBrains/kotlin/releases/tag/v%kotlinEapVersion%) を参照してください。
>
{style="note"}

Kotlin %kotlinEapVersion% がリリースされました！この EAP リリースの詳細を以下に紹介します。

* **言語**: [すべてのプラットフォームにおける明示的な `inline` バリュークラスのサポート](#language-support-for-explicit-inline-value-classes)
* **Kotlin Multiplatform**: [JVM ターゲット向け共通コードのインクリメンタルコンパイルがデフォルトで有効化](#kotlin-multiplatform-incremental-compilation-of-common-code-for-jvm-targets)
* **Kotlin/JS**: [Gradle の Isolated Projects をサポートする新しい npm 依存関係解決](#kotlin-js-new-npm-dependency-resolution-to-support-gradle-isolated-projects)
* **Kotlin コンパイラ**: [Java ソース解決の新しいデフォルト実装](#kotlin-compiler-changes-to-java-source-resolution)
* **Maven**: [Kotlin コンパイラプラグインを設定するための新しい実験的 DSL](#maven-new-dsl-for-compiler-plugins)

> Kotlin のリリースサイクルに関する詳細については、[Kotlin のリリースプロセス](releases.md) を参照してください。
>
{style="tip"}

## Kotlin %kotlinEapVersion% へのアップデート {id="update-to-kotlin-kotlineapversion"}

最新バージョンの Kotlin は、最新バージョンの [IntelliJ IDEA](https://www.jetbrains.com/idea/download/) および [Android Studio](https://developer.android.com/studio) に含まれています。

新しい Kotlin バージョンにアップデートするには、IDE が最新バージョンに更新されていることを確認し、ビルドスクリプトで [Kotlin バージョンを %kotlinEapVersion% に変更](releases.md#update-to-a-new-kotlin-version) してください。

## 言語: 明示的な inline バリュークラスのサポート {id="language-support-for-explicit-inline-value-classes"}
<primary-label ref="beta"/>
<secondary-label ref="language"/>

Kotlin %kotlinEapVersion% では、共通コードおよびすべてのプラットフォームで明示的な `inline` バリュークラスがサポートされます。
[インラインバリュークラス](inline-classes.md) は、引き続き厳密に 1 つの基礎となるプロパティをラップします。

[完全なバリュークラス (full value classes)](https://blog.jetbrains.com/kotlin/2026/12/value-classes-in-kotlin-2-5-0-and-beyond/) を有効にすると、`inline` 修飾子のない `value class` 宣言は、プロパティが 1 つだけであっても完全なバリュークラスとして宣言されます。既存のインラインの振る舞いを維持するには、クラスを明示的に `inline` として宣言してください。これは、JVM バイナリ、シリアライズ、およびプラットフォームのエクスポート境界において重要であり、値の表現方法に影響を与える可能性があります。

既存の `@JvmInline value class` 宣言を変更する必要はありません。これらは引き続き機能し、インラインのまま維持されます。マルチプラットフォームコードでは、`expect` とそれに対応する `actual` 宣言の間で、そのバリュークラスがインラインであるか完全であるかを明示的に一致させる必要があります。

Kotlin %kotlinEapVersion% では、バリュークラスがプロパティを 1 つだけ持つためにインラインであると推論される宣言に対して、デフォルトで警告を出力します。プログレッシブモードでは代わりにエラーを出力します。この診断は Kotlin 2.6.0 でデフォルトでエラーにする予定です。

移行の詳細については、[KEEP-0468](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0468-inline-value-classes.md#migration) を参照してください。

## Kotlin Multiplatform: JVM ターゲット向け共通コードのインクリメンタルコンパイル {id="kotlin-multiplatform-incremental-compilation-of-common-code-for-jvm-targets"}
<secondary-label ref="multiplatform"/>

[Kotlin 2.5.0](whatsnew25.md#incremental-compilation-of-common-code-for-jvm-targets) では、同一モジュール内で JVM をターゲットとする共通コード向けの実験的なインクリメンタルコンパイルが導入されました。

Kotlin %kotlinEapVersion% では、この機能がデフォルトで有効になりました。`commonMain` に対する変更は影響を受けるファイルのみを再コンパイルし、クリーンビルドと同じ結果を生成します。共通コードは引き続き `commonMain` から参照可能な宣言のみを解決します。この機能を無効にする（オプトアウトする）には、`gradle.properties` ファイルに次のプロパティを追加してください:

```properties
kotlin.jvm.enableIncrementalCompilationOfCommonSources=false
```

問題が発生した場合は、[YouTrack](https://kotl.in/issue) で報告してください。

## Kotlin/JS: Gradle の Isolated Projects をサポートする新しい npm 依存関係解決 {id="kotlin-js-new-npm-dependency-resolution-to-support-gradle-isolated-projects"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin %kotlinEapVersion% では、各プロジェクトが独自の依存関係を提供するように、npm 依存関係の解決とインストールの仕組みが再実装されました。

従来、Kotlin Gradle プラグインによる npm 依存関係の解決とインストールは、Gradle の [Isolated Projects](https://docs.gradle.org/current/userguide/isolated_projects.html) 機能と互換性のない方法で行われていました。新しい依存関係解決スキームにより、Kotlin プロジェクトは Isolated Projects がもたらす設定時間短縮やキャッシュの改善のメリットを享受できるようになります。

新しい実装はプレビューとして利用可能です。試すには、まず `settings.gradle.kts` ファイルに Kotlin Ecosystem 設定プラグインを適用します:

```kotlin
plugins {
    id("org.jetbrains.kotlin.ecosystem") version "%kotlinEapVersion%"
}
```

次に、`gradle.properties` ファイルで [Node.js ツールチェーンプロビジョニング](js-project-setup.md#node-js-toolchain-provisioning) と新しい npm 依存関係解決を有効にします:

```properties
kotlin.js.nodeJsToolchainMode=download
kotlin.npmIsolatedProjectsSupport=Preview
```

新しい実装には、いくつかの移行手順が必要です:

* このモードでは現在 Yarn パッケージマネージャーはサポートされていません。Kotlin Gradle プラグインは自動的に npm に切り替わり、新しい `package-lock.json` ファイルを生成しますが、これには異なる依存関係バージョンが含まれる可能性があります。

  > Yarn から npm に切り替える前に、`./gradlew clean` を実行するか、プロジェクトのルートにある `build/` ディレクトリを手動で削除してください。
  > そうしないと、npm が残された `node_modules` ディレクトリから配置に依存した `package-lock.json` ファイルを作成してしまい、依存関係のインストールに失敗する可能性があります。詳細については、[KT-88943](https://youtrack.jetbrains.com/issue/KT-88943) を参照してください。
  >
  > {style="warning"}

* ロックファイルをアップグレードするタスクが変更されました。`js` および `wasmJs` ターゲット両方のロックファイルをアップグレードするには、`kotlinUpgradePackageLock` タスクを実行してください。

フィードバックがありましたら、[YouTrack](https://youtrack.jetbrains.com/issue/KT-90504) までお寄せください。

## Kotlin コンパイラ: Java ソース解決の変更 {id="kotlin-compiler-changes-to-java-source-resolution"}
<secondary-label ref="compiler"/>

Kotlin %kotlinEapVersion% では、Java ソースコードを解決するための新しい実装が導入されました。
この実装はデフォルトで有効になっており、Kotlin と Java が混在するモジュールのコンパイルパフォーマンスをわずかに向上させることができます。

新しい Java ソース解決で問題が発生した場合は、ビルドファイルに以下のコンパイラオプションを追加することで、以前の実装に戻すことができます:

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
// build.gradle(.kts)
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xjava-direct=false")
    }
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<!-- pom.xml -->
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <args>
                    <arg>-Xjava-direct=false</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

フィードバックの共有や問題の報告は、[YouTrack](https://youtrack.jetbrains.com/issue/KT-90115) でお願いいたします。

## Maven: コンパイラプラグイン向けの新しい DSL {id="maven-new-dsl-for-compiler-plugins"}
<primary-label ref="experimental-general"/>
<secondary-label ref="maven"/>

Kotlin %kotlinEapVersion% では、Kotlin Maven コンパイラプラグインの適用が大幅に簡素化されました。現在、all-open、no-arg、SAM-with-receiver、Lombok、Power-assert、serialization、および DataFrame といった Kotlin 独自のコンパイラプラグインの設定が、Kotlin Maven プラグインの下に統合されています:

* 各 Kotlin コンパイラプラグインに対して `kotlin-maven-*` 依存関係を宣言する必要がなくなりました。Kotlin Maven プラグインが自動的に解決します。
* 各コンパイラプラグインに、汎用的な文字列オプションではなく型付けされたオプションを持つ専用の設定ブロックが用意されました。このブロックを設定すると、Kotlin Maven プラグインが関連する Kotlin コンパイルにプラグインを自動的に適用します。

たとえば、Spring や JPA 向けのプリセットを指定した `all-open` および `no-arg` プラグインの 1 行設定や、カスタムアノテーションを指定した `all-open` の新しい設定をご覧ください:

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <!-- Spring プリセットで all-open を有効化 -->
                <spring/>
                <!-- no-arg と all-open の両方に JPA プリセットを適用 -->
                <jpa/>
                <!-- カスタムアノテーションとオプションのプリセットで all-open を有効化 -->
                <allOpen>
                    <annotations>
                        <annotation>com.example.OpenForProxying</annotation>
                    </annotations>
                    <presets>
                        <preset>quarkus</preset>
                    </presets>
                </allOpen>
            </configuration>
        </plugin>
    </plugins>
</build>
```

各 Kotlin コンパイラプラグインに対して `kotlin-maven-*` 依存関係を追加し、`<compilerPlugins>` セクションにプラグインをリストし、`<pluginOptions>` セクションでその設定を渡すという従来の設定方法も、引き続き従来どおり動作します。サードパーティ製コンパイラプラグインには現在も同じ設定が使用されます。

マルチモジュール Maven プロジェクトでは、古い `kotlin-maven-*` プラグインの依存関係を削除することをお勧めします。これにより、コンパイルパフォーマンスが向上する可能性があります。`kotlin-maven-plugin` が複数のモジュールで同じ依存関係のセットを使用する場合、コンパイラのクラスローダーキャッシュを共有できます。

フィードバックがありましたら、[YouTrack](https://youtrack.jetbrains.com/issue/KT-88545) までお寄せください。