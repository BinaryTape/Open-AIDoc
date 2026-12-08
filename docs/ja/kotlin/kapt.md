[//]: # (title: kapt コンパイラープラグイン)

<tldr>

* 次の場合は **kapt** を使用してください:
   * Maven プロジェクトを使用している場合。
   * Gradle プロジェクトを使用しているが、必要な Java アノテーションプロセッサーがまだ KSP をサポートしていない場合。[サポートされているライブラリの一覧を参照してください](ksp-overview.md#supported-libraries)。
* 次の場合は **[KSP](ksp-overview.md)** を使用してください:
   * Gradle プロジェクトを使用しており、必要な Java アノテーションプロセッサーが KSP をサポートしている場合。
   * 独自のアノテーションプロセッサーを作成したい場合。

</tldr>

kapt コンパイラープラグインを使用すると、Kotlin で既存の Java アノテーションプロセッサーを利用でき、Maven と Gradle の両方で動作します。
これは Kotlin ソースコードからスタブファイルを生成し、それらのスタブに対して Java アノテーションプロセッサーを実行します。

これにより、[MapStruct](https://mapstruct.org/) や [Data Binding](https://developer.android.com/topic/libraries/data-binding/index.html) などのライブラリ向けに、Kotlin プロジェクトで Java ベースのアノテーション処理（Annotation Processing）が可能になります。

> kapt は IntelliJ のビルドシステムではサポートされていません。IntelliJ IDEA でアノテーション処理を再実行するには、**Maven** ツールウィンドウからビルドを起動してください。
>
{style="warning"}

## プラグインのセットアップ {id="set-up-the-plugin"}

kapt プラグインは [Gradle](#set-up-in-gradle)、[Maven](#set-up-in-maven) 用に設定できるほか、[コマンドライン](#cli) から使用することもできます。

### Gradle {id="set-up-in-gradle"}

Gradle で kapt を使用するには、次の手順を実行します:

1. ビルドスクリプトファイル `build.gradle(.kts)` に `kapt` Gradle プラグインを適用します:

   <tabs group="build-script">
   <tab title="Kotlin" group-key="kotlin">

   ```kotlin
   plugins {
       kotlin("kapt") version "%kotlinVersion%"
   }
   ```

   </tab>
   <tab title="Groovy" group-key="groovy">

   ```groovy
   plugins {
       id "org.jetbrains.kotlin.kapt" version "%kotlinVersion%"
   }
   ```

   </tab>
   </tabs>

2. `dependencies {}` ブロックで `kapt` 設定を使用してそれぞれの依存関係を追加します:

   <tabs group="build-script">
   <tab title="Kotlin" group-key="kotlin">

   ```kotlin
   dependencies {
       kapt("groupId:artifactId:version")
   }
   ```

   </tab>
   <tab title="Groovy" group-key="groovy">

   ```groovy
   dependencies {
       kapt 'groupId:artifactId:version'
   }
   ```

   </tab>
   </tabs>

3. 以前にアノテーションプロセッサー向けの [Android サポート](https://developer.android.com/build/annotation-processors) を使用していた場合は、`annotationProcessor` 設定の使用箇所を `kapt` に置き換えます。
   プロジェクトに Java クラスが含まれている場合、kapt プラグインはそれらも同様に処理します。

   `androidTest` や `test` ソースにアノテーションプロセッサーを使用する場合、対応する `kapt` 設定はそれぞれ `kaptAndroidTest` および `kaptTest` という名前になります。`kaptAndroidTest` と `kaptTest` は `kapt` を拡張しているため、`kapt` の依存関係を提供すれば、本番ソースとテストの両方で利用可能になります。

### Maven {id="set-up-in-maven"}

kapt のセットアップを簡略化する [`<extensions>` オプション](#automatic-configuration) を使用するか、kapt の実行を完全に制御できる [手動設定](#manual-configuration) のいずれかを使用して設定できます。

#### 自動設定 {id="automatic-configuration"}

Kotlin Maven プラグインの `<extensions>` オプションを有効にすることで、kapt の設定を簡素化できます。この場合、ゴールやソースディレクトリを指定して kapt の `<execution>` セクションを手動で設定する必要はありません。

kapt を自動的に設定するには、`pom.xml` ビルドファイル内の `kotlin-maven-plugin` で `<extensions>` オプションを `true` に設定します:

```xml
<plugin>
    <groupId>org.jetbrains.kotlin</groupId>
    <artifactId>kotlin-maven-plugin</artifactId>
    <version>${kotlin.version}</version>
    <extensions>true</extensions>
    <configuration>
        <annotationProcessorPaths>
            <!-- ここに使用するアノテーションプロセッサーを指定します -->
            <annotationProcessorPath>
                <groupId>org.mapstruct</groupId>
                <artifactId>mapstruct-processor</artifactId>
                <version>1.6.3</version>
            </annotationProcessorPath>
        </annotationProcessorPaths>
    </configuration>
</plugin>
```

`<extensions>` オプションの詳細については、[自動設定](maven-configure-project.md#automatic-configuration) を参照してください。

#### 手動設定 {id="manual-configuration"}

Kotlin Maven プロジェクトで kapt を手動設定するには、`compile` の実行の前に `kotlin-maven-plugin` の `kapt` ゴールの実行を追加します:

```xml
<execution>
    <id>kapt</id>
    <goals>
        <goal>kapt</goal>
    </goals>
    <configuration>
        <sourceDirs>
            <sourceDir>src/main/kotlin</sourceDir>
            <sourceDir>src/main/java</sourceDir>
        </sourceDirs>
        <annotationProcessorPaths>
            <!-- ここに使用するアノテーションプロセッサーを指定します -->
            <annotationProcessorPath>
                <groupId>org.mapstruct</groupId>
                <artifactId>mapstruct-processor</artifactId>
                <version>1.6.3</version>
            </annotationProcessorPath>
        </annotationProcessorPaths>
    </configuration>
</execution>
```

アノテーション処理モードを設定するには、`<configuration>` ブロックで [`aptMode`](#annotation-processor-configuration) オプションを設定します。例:

```xml
<configuration>
   ...
   <aptMode>stubs</aptMode>
</configuration>
```

### CLI {id="cli"}

kapt は、Kotlin コンパイラーのバイナリ配布物にスタンドアロンの CLI ツールとして含まれています。

コマンドラインから kapt を実行するには、次のように使用します:

```bash
kapt <options> <source files>
```

例:

```bash
kapt -Kapt-mode=stubsAndApt \
  -Kapt-sources=build/kapt/sources \
  -Kapt-classes=build/kapt/classes \
  -Kapt-stubs=build/kapt/stubs \
  -Kapt-classpath=lib/ap.jar \
  -Kapt-classpath=lib/anotherAp.jar \
  src/main/kotlin
```

* [kapt 固有のコンパイラーオプション](#compiler-options) の完全なリストを参照してください。
* 有効な [Kotlin コンパイラーオプション](compiler-reference.md) もすべて渡すことができます。これらを確認するには `kotlinc -help` を実行してください。

## アノテーションプロセッサーの設定 {id="configure-annotation-processors"}

kapt には、プロセッサーのクラスパスの管理、共有設定からのプロセッサーの継承、javac 固有のプロセッサーのアクティブ状態の維持など、アノテーションプロセッサーがどのように検出、整理、実行されるかを制御するオプションが用意されています。

アノテーションプロセッサーや javac へのオプションの受け渡しなど、その他の設定オプションについては、[アノテーションプロセッサーの設定](#annotation-processor-configuration) を参照してください。

### プロセッサーのクラスパスと検出の設定 {id="configure-processor-classpath-and-discovery"}

kapt のプロセッサーパスに含まれていないアノテーションプロセッサーの検出を無効にすることができます。
これにより、不要なアノテーションプロセッサーがコンパイルクラスパスから除外されます。

#### Gradle {id="classpath-discovery-gradle"}

Gradle は [コンパイル回避 (compile avoidance)](https://docs.gradle.org/current/userguide/java_plugin.html#sec:java_compile_avoidance) を使用して、プロジェクトの再ビルド時にアノテーション処理をスキップし、kapt によるインクリメンタルビルド時間を短縮します。特に、次の場合にアノテーション処理がスキップされます:

* プロジェクトのソースファイルが変更されていない場合。
* 依存関係の変更が [ABI](https://en.wikipedia.org/wiki/Application_binary_interface) 互換である場合（例: 関数の本体のみが変更された場合など）。

ただし、コンパイルクラスパス上で検出されたアノテーションプロセッサーに対してはコンパイル回避を使用できません。プロセッサーの ABI が変更されていなくても、内部実装の変更によってアノテーション処理タスクの実行が必要になるためです。

そのため、コンパイルクラスパスからのアノテーションプロセッサーの使用は推奨されません。これらのプロセッサーを kapt の処理から除外するには、`gradle.properties` ファイルに `kapt.include.compile.classpath` プロパティを追加します:

```none
# gradle.properties
kapt.include.compile.classpath=false
```

このオプションを `false` に設定すると、プロセッサーパス（`kapt*` 設定）に含まれていないアノテーションプロセッサーの依存関係は、kapt の処理から除外されます。

#### Maven {id="classpath-discovery-maven"}

kapt のプロセッサーパスに含まれていないアノテーションプロセッサーを除外するには、kapt プラグインの `<execution>` セクションで `includeCompileClasspath` オプションを `false` に設定します:

```xml
<execution>
    <id>kapt</id>
    <goals>
        <goal>kapt</goal>
    </goals>
    <configuration>
        <includeCompileClasspath>false</includeCompileClasspath>
        <sourceDirs>...</sourceDirs>
        <annotationProcessorPaths>...</annotationProcessorPaths>
    </configuration>
</execution>
```

あるいは、`pom.xml` の `<properties>` セクションで `kapt.include.compile.classpath` プロパティを使用することもできます:

```xml
<properties>
    <kapt.include.compile.classpath>false</kapt.include.compile.classpath>
</properties>
```

このオプションを `false` に設定すると、`<annotationProcessorPaths>` セクションに含まれていないアノテーションプロセッサーは、kapt の処理から除外されます。

`includeCompileClasspath` オプションが設定されておらず、プロセッサーパスで明示的に定義されていないアノテーションプロセッサーがコンパイルクラスパス上で検出された場合、非推奨（deprecation）の警告が表示されます:

```none
[WARNING] Annotation processors discovery from compile classpath is deprecated.
Set 'kapt.include.compile.classpath=false' to disable discovery.
```

> kapt クラスパスに含まれていないアノテーションプロセッサーの一覧を確認するには、`--info` ログレベルオプションを付けてビルドを実行してください。
>
{style="tip"}

### 親設定からのアノテーションプロセッサーの継承 {id="inherit-annotation-processors-from-superconfigurations"}

独立した Gradle 設定に共通のアノテーションプロセッサーセットを親設定（superconfiguration）として定義し、それをサブプロジェクトの kapt 固有の設定で拡張することができます。

例として、[MapStruct](https://mapstruct.org/) を使用するサブプロジェクトの場合、`build.gradle(.kts)` ファイルで次の設定を使用します:

```kotlin
val commonAnnotationProcessors by configurations.creating
configurations.named("kapt") { extendsFrom(commonAnnotationProcessors) }

dependencies {
    implementation("org.mapstruct:mapstruct:1.6.3")
    commonAnnotationProcessors("org.mapstruct:mapstruct-processor:1.6.3")
}
```

この例では、`commonAnnotationProcessors` Gradle 設定が、すべてのプロジェクトで使用したいアノテーション処理用の共通の親設定です。[`extendsFrom()`](https://docs.gradle.org/current/dsl/org.gradle.api.artifacts.Configuration.html#org.gradle.api.artifacts.Configuration:extendsFrom) メソッドを使用して、`commonAnnotationProcessors` を親設定として追加します。kapt は、`commonAnnotationProcessors` Gradle 設定が MapStruct アノテーションプロセッサーへの依存関係を持っていることを認識します。そのため、kapt はアノテーション処理用の設定に MapStruct アノテーションプロセッサーを含めます。

### Java コンパイラーのアノテーションプロセッサーの維持 {id="keep-java-compiler-s-annotation-processors"}

デフォルトでは、kapt はすべてのアノテーションプロセッサーを実行し、javac によるアノテーション処理を無効にします。
しかし、[Lombok](https://projectlombok.org/) など、一部のアノテーションプロセッサーを実行するために javac が必要な場合があります。

Gradle ビルドファイルでは、`keepJavacAnnotationProcessors` オプションを使用します:

```groovy
kapt {
    keepJavacAnnotationProcessors = true
}
```

Maven を使用している場合は、プラグインを明示的に設定してください。
[Lombok コンパイラープラグインのセットアップ例](lombok.md#using-with-kapt) を参照してください。

## kapt ビルドの最適化 {id="optimize-kapt-builds"}

kapt は、タスクの並列実行、ビルドキャッシュの活用、プロセッサーのクラスローダーのキャッシュ、インクリメンタルアノテーション処理の使用など、アノテーション処理時間を短縮するための Gradle 固有の戦略をいくつか提供しています。

エラー型の修正、スタブのメタデータ除去、コンパイルクラスパスのスキャンなど、ビルドの挙動に影響を与えるその他のオプションについては、[挙動に関するオプション](#behavioral-options) を参照してください。

### kapt タスクの並列実行 {id="run-kapt-tasks-in-parallel"}

kapt は [Gradle Worker API](https://docs.gradle.org/current/userguide/worker_api.html) を使用してアノテーション処理タスクを実行します。
Worker API を使用することで、Gradle は単一プロジェクト内の独立したアノテーション処理タスクを並列で実行できるようになり、場合によっては実行時間を大幅に短縮できます。

Kotlin Gradle プラグインで [カスタム JDK バージョン](gradle-configure-project.md#gradle-java-toolchains-support) を設定した場合、kapt タスクワーカーは [`processIsolation()`](https://docs.gradle.org/current/userguide/worker_api.html#step_3_change_the_isolation_mode) モードのみを使用します。

kapt ワーカープロセスに追加の JVM 引数を指定したい場合は、`KaptWithoutKotlincTask` の `kaptProcessJvmArgs` 入力を使用します:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks.withType<org.jetbrains.kotlin.gradle.internal.KaptWithoutKotlincTask>()
    .configureEach {
        kaptProcessJvmArgs.add("-Xmx512m")
    }
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks.withType(org.jetbrains.kotlin.gradle.internal.KaptWithoutKotlincTask.class)
    .configureEach {
        kaptProcessJvmArgs.add('-Xmx512m')
    }
```

</tab>
</tabs>

### Gradle ビルドキャッシュの安全な使用 {id="use-gradle-build-cache-safely"}

Gradle は [デフォルトで](https://docs.gradle.org/current/userguide/build_cache_use_cases.html) kapt アノテーション処理タスクをキャッシュします。
しかし、アノテーションプロセッサーは任意のコードを実行できます。これにより、タスク入力から出力への不要な変換が発生したり、Gradle が追跡していないファイルにアクセスして変更を加えたりする可能性があります。

ビルドで使用されているアノテーションプロセッサーを適切にキャッシュできない場合は、キャッシュを無効にして kapt タスクの誤ったキャッシュヒット（false-positive hits）を防ぐことができます。これを行うには、ビルドスクリプトで `useBuildCache` プロパティを使用します:

```groovy
kapt {
    useBuildCache = false
}
```

### アノテーションプロセッサーのクラスローダーのキャッシュ {id="cache-annotation-processors-classloaders"}

<primary-label ref="experimental-general"/>

アノテーションプロセッサーのクラスローダーをキャッシュすると、多数の Gradle タスクを連続して実行する場合に kapt のパフォーマンスが向上します。

この機能を有効にするには、`gradle.properties` ファイルで次のプロパティを使用します:

```none
# gradle.properties
#
# 正の値を指定するとキャッシュが有効になります
# kapt を使用するモジュール数と同じ値を設定します
kapt.classloaders.cache.size=5

# キャッシュを機能させるために無効化します
kapt.include.compile.classpath=false
```

アノテーションプロセッサーのキャッシュで問題が発生した場合は、それらのキャッシュを無効にしてください:

```none
# キャッシュを無効化するアノテーションプロセッサーの完全修飾名を指定します
kapt.classloaders.cache.disableForProcessors=[annotation processors full names]
```

> この機能に関して何らかの問題が発生した場合は、[YouTrack](https://youtrack.jetbrains.com/issue/KT-28901) にフィードバックをお寄せいただけると幸いです。
>
{style="note"}

### インクリメンタルアノテーション処理の使用 {id="use-incremental-annotation-processing"}

Gradle では、kapt はデフォルトでインクリメンタルアノテーション処理（Incremental Annotation Processing）をサポートしているため、変更されたファイルのみが再処理されます。

現在、インクリメンタルアノテーション処理は次の場合にのみ機能します:

* [インクリメンタルコンパイル](gradle-compilation-and-caches.md#incremental-compilation) が有効になっている場合。
* ビルド内のすべてのアノテーションプロセッサーがインクリメンタル対応である場合。

インクリメンタルアノテーション処理を無効にするには、`gradle.properties` ファイルに次の行を追加します:

```none
kapt.incremental.apt=false
```

> 現在、kapt のインクリメンタルアノテーション処理は Maven や CLI ではサポートされていません。
> 
{style="note"}

## パフォーマンスの分析 {id="analyze-performance"}

kapt には、アノテーション処理のパフォーマンスを把握するのに役立つ組み込みの診断機能が用意されており、プロセッサーごとの実行時間レポートや、未使用のプロセッサーを特定するための生成ファイル数が含まれます。

インクリメンタル処理をデバッグするためのファイル読み取り履歴やメモリリーク検出など、その他の診断オプションについては、[診断および統計オプション](#diagnostics-and-statistics-options) を参照してください。

### アノテーションプロセッサーのパフォーマンス測定 {id="measure-the-performance-of-annotation-processors"}

アノテーションプロセッサーの実行に関するパフォーマンス統計を取得するには、[`showProcessorStats`](#diagnostics-and-statistics-options) オプションを使用します。出力例:

```text
Kapt Annotation Processing performance report:
com.example.processor.TestingProcessor: total: 133 ms, init: 36 ms, 2 round(s): 97 ms, 0 ms
com.example.processor.AnotherProcessor: total: 100 ms, init: 6 ms, 1 round(s): 93 ms
```

このレポートは、[`dumpProcessorStats`](#diagnostics-and-statistics-options) オプションを使用してファイルに出力できます。
例えば、次の CLI コマンドは kapt を実行し、統計情報を `ap-perf-report.file` ファイルに出力します:

```bash
kapt -Kapt-mode=stubsAndApt \
  -Kapt-classpath=processor/build/libs/processor.jar \
  -Kapt-dump-processor-stats=ap-perf-report.file \
  sample/src/main/
```

### 生成されたファイル数の追跡 {id="track-the-number-of-generated-files"}

kapt プラグインは、アノテーションプロセッサーごとに生成されたファイル数に関する統計をレポートできます。

これにより、未使用のアノテーションプロセッサーがビルドに含まれていないかを追跡できます。
生成されたレポートを使用して、不要なアノテーションプロセッサーをトリガーしているモジュールを見つけ、それを回避するようにモジュールを更新できます。

統計レポートを有効にするには:

1. Gradle ビルドファイルで、`showProcessorStats` オプションを `true` に設定します:

   ```kotlin
   // build.gradle(.kts)
   kapt {
       showProcessorStats = true
   }
   ```

2. `gradle.properties` ファイルで、`verbose` コンパイラーオプションを `true` に設定します:

   ```
   # gradle.properties
   kapt.verbose=true
   ```

統計情報は `info` レベルのログに表示されます。
`Annotation processor stats:` という行に続いて、各アノテーションプロセッサーの実行時間に関する統計が表示されます。
これらの行の後に `Generated files report:` という行が表示され、各アノテーションプロセッサーによって生成されたファイル数に関する統計が続きます。例:

```text
[INFO] Annotation processor stats:
[INFO] org.mapstruct.ap.MappingProcessor: total: 290 ms, init: 1 ms, 3 round(s): 289 ms, 0 ms, 0 ms
[INFO] Generated files report:
[INFO] org.mapstruct.ap.MappingProcessor: total sources: 2, sources per round: 2, 0, 0
```

> 現在、`showProcessorStats` および `verbose` コンパイラーオプションを使用した生成ファイル数の追跡は、Maven や CLI ではサポートされていません。
>
{style="note"}

## Java スタブの生成 {id="generate-java-stubs"}
<primary-label ref="experimental-opt-in"/>

Java スタブを生成するために、kapt コンパイラープラグインはデフォルトで中間表現として JCTree API を使用します。
この API は後方互換性を保証しておらず、特に型に関して正しいスタブの生成を複雑にしています。

その代替手段として、kapt は Java ソースを直接書き出すスタブ生成スキームをサポートしています。
直接スキーム（direct scheme）を試すには、`stubGenerationScheme` オプションを `direct` に設定します:

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
// build.gradle.kts
import org.jetbrains.kotlin.gradle.dsl.KaptStubGenerationScheme

kapt {
    stubGenerationScheme = KaptStubGenerationScheme.DIRECT
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<configuration>
    <stubGenerationScheme>direct</stubGenerationScheme>
</configuration>
```

</tab>
<tab title="CLI" group-key="cli">

```bash
-Kapt-stub-generation-scheme=direct
```

</tab>
</tabs>

このオプションは[実験的（Experimental）](components-stability.md#stability-levels-explained)であり、デフォルトは引き続き JCTree スキームです。

## Kotlin ソースの生成 {id="generate-kotlin-sources"}

kapt は Kotlin ソースを生成できます。これを行うには、`processingEnv.options["kapt.kotlin.generated"]` を使用して、指定されたディレクトリに生成された Kotlin ソースファイルを書き込みます。その後、Kotlin ソースファイルはメインソースと一緒にコンパイルされます。

> kapt は、生成された Kotlin ファイルに対する複数ラウンドのアノテーション処理はサポートしていません。
> 
{style="note"}

## コンパイラーオプション {id="compiler-options"}

### アノテーションプロセッサーの設定 {id="annotation-processor-configuration"}

<table sticky-header="true">
    <tr>
        <td width="50">オプション</td>
        <td width="200">説明</td>
        <td width="200">設定方法</td>
    </tr>
    <tr>
        <td><code>aptMode</code></td>
        <td>
            kapt ワークフローステージの実行を制御します:
            <list>
                <li><code>stubsAndApt</code>: スタブを生成し、アノテーション処理を実行します（デフォルト）</li>
                <li><code>stubs</code>: Kotlin から Java スタブのみを生成します</li>
                <li><code>apt</code>: アノテーションプロセッサーのみを実行します（スタブが既に存在することを前提とします）</li>
            </list>
        </td>
        <td>
            <p><b>Gradle:</b> 直接は使用不可。Gradle は stubs と apt を個別のタスクとして実行します</p>
            <p><b>Maven:</b></p>
                <code-block lang="xml">
                    <![CDATA[
<aptMode>stubsAndApt</aptMode>
                    ]]>
                </code-block>
            <p><b>CLI:</b> <code>-Kapt-mode=stubsAndApt</code></p>
        </td>
    </tr>
    <tr>
        <td><code>classpath</code></td>
        <td>アノテーションプロセッサーが検出されるクラスパスエントリ。</td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    dependencies {
                        kapt("com.example:processor:1.0")
                    }
                </code-block>
            <p><b>Maven:</b></p>
                <code-block lang="xml">
                    <![CDATA[
<annotationProcessorPaths>
    <annotationProcessorPath>...</annotationProcessorPath>
</annotationProcessorPaths>
                    ]]>
                </code-block>
            <p><b>CLI:</b> <code>-Kapt-classpath=lib/my-processor.jar</code></p>
        </td>
    </tr>
    <tr>
        <td><code>processors</code></td>
        <td>検出をバイパスして実行するプロセッサーのカンマ区切りの完全修飾クラス名。</td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        annotationProcessor("com.example.MyProcessor")
                    }
                </code-block>
            <p><b>Maven:</b></p>
                <code-block lang="xml">
                    <![CDATA[
<annotationProcessors>
    <annotationProcessor>com.example.MyProcessor</annotationProcessor>
</annotationProcessors>
                    ]]>
                </code-block>
            <p><b>CLI:</b> <code>-Kapt-processors=com.example.MyProcessor</code></p>
        </td>
    </tr>
    <tr>
        <td><code>apOption</code></td>
        <td>アノテーションプロセッサーに渡されるキーと値のオプション。</td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        arguments {
                            arg("room.schemaLocation", "$projectDir/schemas")
                        }
                    }
                </code-block>
            <p><b>Maven:</b></p>
                <code-block lang="xml">
                    <![CDATA[
<annotationProcessorArgs>
    <annotationProcessorArg>room.schemaLocation=/schemas</annotationProcessorArg>
</annotationProcessorArgs>
                    ]]>
                </code-block>
            <p><b>CLI:</b> <code>-Kapt-options:room.schemaLocation=/schemas</code></p>
        </td>
    </tr>
    <tr>
        <td><code>javacOption</code></td>
        <td>Java コンパイラーに渡されるキーと値のオプション。</td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        javacOptions {
                            option("-source", "11")
                        }
                    }
                </code-block>
            <p><b>Maven:</b></p>
                <code-block lang="xml">
                    <![CDATA[
<javacOptions>
    <javacOption>-source=11</javacOption>
</javacOptions>
                    ]]>
                </code-block>
            <p><b>CLI:</b> <code>-Kapt-javac-option:-source=11</code></p>
        </td>
    </tr>
    <tr>
        <td><code>processIncrementally</code></td>
        <td>インクリメンタルアノテーション処理を有効にします。変更の影響を受けるファイルのみを再処理します。</td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    # gradle.properties
                    kapt.incremental.apt=true
                </code-block>
            <p><b>Maven:</b> 現在サポートされていません</p>
            <p><b>CLI:</b> 現在サポートされていません</p>
        </td>
    </tr>
</table>

### 出力ディレクトリのオプション {id="output-directory-options"}

<table sticky-header="true">
    <tr>
        <td width="50">オプション</td>
        <td width="200">説明</td>
        <td width="200">設定方法</td>
    </tr>
    <tr>
        <td><code>sources</code></td>
        <td>アノテーションプロセッサーが <code>.java</code> ソースファイルを生成するディレクトリ。</td>
        <td>
            <p><b>Gradle:</b> 自動的に <code>build/generated/source/kapt/main</code> に設定されます</p>
            <p><b>Maven:</b> 自動的に <code>target/generated-sources/kapt/</code> に設定されます</p>
            <p><b>CLI:</b> <code>-Kapt-sources=build/kapt/sources</code></p>
        </td>
    </tr>
    <tr>
        <td><code>classes</code></td>
        <td>生成されたソースからコンパイルされた <code>.class</code> ファイルのディレクトリ。</td>
        <td>
            <p><b>Gradle:</b> 自動的に管理されます</p>
            <p><b>Maven:</b> 自動的に管理されます</p>
            <p><b>CLI:</b> <code>-Kapt-classes=build/kapt/classes</code></p>
        </td>
    </tr>
    <tr>
        <td><code>stubs</code></td>
        <td>アノテーションプロセッサーへの入力として使用される、Kotlin ソースから生成された Java スタブファイルのディレクトリ。</td>
        <td>
            <p><b>Gradle:</b> 自動的に管理されます</p>
            <p><b>Maven:</b> 自動的に管理されます</p>
            <p><b>CLI:</b> <code>-Kapt-stubs=build/kapt/stubs</code></p>
        </td>
    </tr>
    <tr>
        <td><code>incrementalData</code></td>
        <td>インクリメンタルビルド用の状態を保存します。</td>
        <td>
            <p><b>Gradle:</b> 自動的に管理されます</p>
            <p><b>Maven:</b> 現在サポートされていません</p>
            <p><b>CLI:</b> 現在サポートされていません</p>
        </td>
    </tr>
</table>

### 挙動に関するオプション {id="behavioral-options"}

<table sticky-header="true">
    <tr>
        <td width="50">オプション</td>
        <td width="200">説明</td>
        <td width="200">設定方法</td>
    </tr>
    <tr>
        <td><code>correctErrorTypes</code></td>
        <td>
            デフォルトでは、kapt はすべての未知の型（生成されるクラスの型を含む）を <code>NonExistentClass</code> に置き換えます。
            スタブでのエラー型の推論を有効にして、未解決のエラー型を生成されたソースの型に置き換えることができます。
            <p>デフォルトは <code>false</code></p>
        </td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        correctErrorTypes = true
                    }
                </code-block>
            <p><b>Maven:</b></p>
                <code-block lang="xml">
                    <![CDATA[
<correctErrorTypes>true</correctErrorTypes>
                    ]]>
                </code-block>
            <p><b>CLI:</b> <code>-Kapt-correct-error-types=true</code></p>
        </td>
    </tr>
    <tr>
        <td><code>dumpDefaultParameterValues</code></td>
        <td>
            生成されたスタブに、デフォルト引数の初期化式をフィールド値として含めます。
            <p>デフォルトは <code>false</code></p>
        </td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        dumpDefaultParameterValues = true
                    }
                </code-block>
            <p><b>Maven:</b> 利用不可</p>
            <p><b>CLI:</b> <code>-Kapt-dump-default-parameter-values=true</code></p>
        </td>
    </tr>
    <tr>
        <td><code>mapDiagnosticLocations</code></td>
        <td>
            スタブファイルからのエラーメッセージを、元の Kotlin ソースの位置にマッピングします。
            <p>デフォルトは <code>false</code></p>
        </td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        mapDiagnosticLocations = true
                    }
                </code-block>
            <p><b>Maven:</b></p>
                <code-block lang="xml">
                    <![CDATA[
<mapDiagnosticLocations>true</mapDiagnosticLocations>
                    ]]>
                </code-block>
            <p><b>CLI:</b> <code>-Kapt-map-diagnostic-locations=true</code></p>
        </td>
    </tr>
    <tr>
        <td><code>strict</code></td>
        <td>
            スタブ生成の非互換性を警告ではなくエラーとして扱います。
            <p>デフォルトは <code>false</code></p>
        </td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        strictMode = true
                    }
                </code-block>
            <p><b>Maven:</b> 利用不可</p>
            <p><b>CLI:</b> <code>-Kapt-strict=true</code></p>
        </td>
    </tr>
    <tr>
        <td><code>stripMetadata</code></td>
        <td>
            生成されたスタブから <code>@kotlin.Metadata</code> アノテーションを削除し、スタブのサイズを削減してプロセッサーから Kotlin 固有の情報を隠します。
            <p>デフォルトは <code>false</code></p>
        </td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        stripMetadata = true
                    }
                </code-block>
            <p><b>Maven:</b> 利用不可</p>
            <p><b>CLI:</b> <code>-Kapt-strip-metadata=true</code></p>
        </td>
    </tr>
    <tr>
        <td><code>stubGenerationScheme</code></td>
        <td>
            <a href="#generate-java-stubs">Java スタブを生成するためのスキーム</a>を選択します:
            デフォルトでは JCTree API が使用されます。Java ソースを直接書き出す <code>direct</code> スキームは現在実験的（Experimental）です。
        </td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        stubGenerationScheme = KaptStubGenerationScheme.DIRECT
                    }
                </code-block>
            <p><b>Maven:</b></p>
                <code-block lang="xml">
                    <![CDATA[
<stubGenerationScheme>direct</stubGenerationScheme>
                    ]]>
                </code-block>
            <p><b>CLI:</b> <code>-Kapt-stub-generation-scheme=direct</code></p>
        </td>
    </tr>
    <tr>
        <td><code>verbose</code></td>
        <td>
            詳細な（verbose）kapt ログを有効にします。
            <p>デフォルトは <code>false</code></p>
        </td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    # gradle.properties
                    kapt.verbose=true
                </code-block>
            <p><b>Maven:</b> 現在サポートされていません</p>
            <p><b>CLI:</b> 現在サポートされていません</p>
        </td>
    </tr>
    <tr>
        <td><code>infoAsWarnings</code></td>
        <td>
            info レベルの kapt メッセージを警告に昇格させます。
            <p>デフォルトは <code>false</code></p>
        </td>
        <td>
            <p><b>Gradle:</b> 直接は使用不可</p>
            <p><b>Maven:</b> 現在サポートされていません</p>
            <p><b>CLI:</b> 現在サポートされていません</p>
        </td>
    </tr>
    <tr>
        <td><code>includeCompileClasspath</code></td>
        <td>
            コンパイルクラスパスをスキャンしてアノテーションプロセッサーを探します。再現性を確保するには <code>false</code> に設定します。
            <p>デフォルトは <code>true</code></p>
        </td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        includeCompileClasspath = false
                    }
                </code-block>
            <p><b>Maven:</b></p>
                <code-block lang="xml">
                    <![CDATA[
<includeCompileClasspath>false</includeCompileClasspath>
                    ]]>
                </code-block>
            <p><b>CLI:</b> 現在サポートされていません</p>
        </td>
    </tr>
</table>

### 診断および統計オプション {id="diagnostics-and-statistics-options"}

<table sticky-header="true">
    <tr>
        <td width="50">オプション</td>
        <td width="200">説明</td>
        <td width="200">設定方法</td>
    </tr>
    <tr>
        <td><code>showProcessorStats</code></td>
        <td>プロセッサーごとの実行時間を標準出力（stdout）に出力します。</td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        showProcessorStats = true
                    }
                </code-block>
            <p><b>Maven:</b> 利用不可</p>
            <p><b>CLI:</b> <code>-Kapt-show-processor-stats=true</code></p>
        </td>
    </tr>
    <tr>
        <td><code>dumpProcessorStats</code></td>
        <td>プロセッサーの実行時間統計をファイルに書き込みます。</td>
        <td>
            <p><b>Gradle:</b> 利用不可</p>
            <p><b>Maven:</b> 利用不可</p>
            <p><b>CLI:</b> <code>-Kapt-dump-processor-stats=build/kapt-stats.txt</code></p>
        </td>
    </tr>
    <tr>
        <td><code>dumpFileReadHistory</code></td>
        <td>プロセッサーによって読み取られたファイルのリストをファイルに書き込みます。インクリメンタルアノテーションプロセッサーのデバッグに役立ちます。</td>
        <td>
            <p><b>Gradle:</b> 利用不可</p>
            <p><b>Maven:</b> 利用不可</p>
            <p><b>CLI:</b> <code>-Kapt-dump-file-read-history=build/kapt-reads.txt</code></p>
        </td>
    </tr>
    <tr>
        <td><code>detectMemoryLeaks</code></td>
        <td>メモリリーク検出モード: <code>none</code>、<code>default</code>、または <code>paranoid</code>。</td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        detectMemoryLeaks = "paranoid"
                    }
                </code-block>
            <p><b>Maven:</b> 現在サポートされていません</p>
            <p><b>CLI:</b> 現在サポートされていません</p>
        </td>
    </tr>
</table>

## 次のステップ {id="what-s-next"}

* [MapStruct アノテーションプロセッサーで kapt を使用する](jvm-annotation-processors.md#use-kapt-with-java-annotation-processors)
* [kapt から KSP への移行方法を確認する](ksp-kapt-migration.md)