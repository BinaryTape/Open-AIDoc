[//]: # (title: Kotlin Gradle プラグインにおけるコンパイルとキャッシュ)

このページでは、以下のトピックについて説明します：
* [増分コンパイル（Incremental compilation）](#incremental-compilation)
* [Gradle ビルドキャッシュのサポート](#gradle-build-cache-support)
* [Gradle 構成キャッシュ（Configuration cache）のサポート](#gradle-configuration-cache-support)
* [Kotlin デーモンとその Gradle での使い方](#the-kotlin-daemon-and-how-to-use-it-with-gradle)
* [以前のコンパイラへのロールバック](#rolling-back-to-the-previous-compiler)
* [Kotlin コンパイラ実行戦略の定義](compiler-execution-strategy.md)
* [Kotlin コンパイラのフォールバック戦略](compiler-execution-strategy.md#fallback-strategy)
* [最新言語バージョンの試用](#trying-the-latest-language-version)
* [ビルドレポート](#build-reports)

## 増分コンパイル {id="incremental-compilation"}

Kotlin Gradle プラグインは増分コンパイルをサポートしており、Kotlin/JVM および Kotlin/JS プロジェクトではデフォルトで有効になっています。
増分コンパイルは、ビルド間でクラスパス内のファイルの変更を追跡し、それらの変更の影響を受けるファイルのみがコンパイルされるようにします。
このアプローチは [Gradle のビルドキャッシュ](#gradle-build-cache-support)と連動し、[コンパイル回避（compilation avoidance）](https://docs.gradle.org/current/userguide/java_plugin.html#sec:java_compile_avoidance)をサポートします。

Kotlin/JVM では、増分コンパイルはクラスパススナップショットに依存しています。
これはモジュールの API 構造をキャプチャして、いつ再コンパイルが必要かを判断するものです。
パイプライン全体を最適化するために、Kotlin コンパイラは 2 種類のクラスパススナップショットを使用します：

* **粒度の細かいスナップショット（Fine-grained snapshots）：** プロパティや関数など、クラスメンバーに関する詳細情報を含みます。
メンバーレベルの変更が検出されると、Kotlin コンパイラは変更されたメンバーに依存するクラスのみを再コンパイルします。
パフォーマンスを維持するため、Kotlin Gradle プラグインは Gradle キャッシュ内の `.jar` ファイルに対しては粒度の粗いスナップショットを作成します。
* **粒度の粗いスナップショット（Coarse-grained snapshots）：** クラスの [ABI](https://en.wikipedia.org/wiki/Application_binary_interface) ハッシュのみを含みます。
ABI の一部が変更されると、Kotlin コンパイラは変更されたクラスに依存するすべてのクラスを再コンパイルします。
これは、外部ライブラリのように滅多に変更されないクラスに役立ちます。

> Kotlin/JS プロジェクトでは、履歴ファイルに基づく異なる増分コンパイルアプローチが使用されます。
>
{style="note"}

増分コンパイルを無効にする方法はいくつかあります：

* Kotlin/JVM の場合、`kotlin.incremental=false` を設定します。
* Kotlin/JS プロジェクトの場合、`kotlin.incremental.js=false` を設定します。
* コマンドラインパラメータとして `-Pkotlin.incremental=false` または `-Pkotlin.incremental.js=false` を使用します。

  このパラメータは、以降の各ビルドに追加する必要があります。

増分コンパイルを無効にすると、ビルド後に増分キャッシュが無効になります。最初のビルドが増分になることはありません。

> 増分コンパイルに関する問題は、障害が発生してから数回後のビルドで表面化することがあります。[ビルドレポート](#build-reports)を使用して変更とコンパイルの履歴を追跡してください。これにより、再現性のあるバグレポートを作成するのに役立ちます。
>
{style="tip"}

現在の増分コンパイルアプローチの仕組みや以前のアプローチとの比較について詳しくは、[ブログ記事](https://blog.jetbrains.com/kotlin/2022/07/a-new-approach-to-incremental-compilation-in-kotlin/)をご覧ください。

## Gradle ビルドキャッシュのサポート {id="gradle-build-cache-support"}

Kotlin プラグインは [Gradle ビルドキャッシュ](https://docs.gradle.org/current/userguide/build_cache.html)を使用します。これは将来のビルドで再利用できるようにビルド出力を保存します。

すべての Kotlin タスクでキャッシュを無効にするには、システムプロパティ `kotlin.caching.enabled` を `false` に設定します
（引数 `-Dkotlin.caching.enabled=false` を指定してビルドを実行します）。

## Gradle 構成キャッシュのサポート {id="gradle-configuration-cache-support"}

Kotlin プラグインは [Gradle 構成キャッシュ（Configuration cache）](https://docs.gradle.org/current/userguide/configuration_cache.html)を使用します。
これは後続のビルドで構成フェーズの結果を再利用することにより、ビルドプロセスを高速化します。

構成キャッシュを有効にする方法については、[Gradle ドキュメント](https://docs.gradle.org/current/userguide/configuration_cache.html#config_cache:usage)を参照してください。この機能を有効にすると、Kotlin Gradle プラグインは自動的にこれを使用し始めます。

## Kotlin デーモンとその Gradle での使い方 {id="the-kotlin-daemon-and-how-to-use-it-with-gradle"}

[Kotlin デーモン](kotlin-daemon.md)は：
* プロジェクトをコンパイルするために Gradle デーモンと一緒に動作します。
* IntelliJ IDEA の組み込みビルドシステムでプロジェクトをコンパイルする場合は、Gradle デーモンとは別に実行されます。

Kotlin デーモンは、Kotlin コンパイルタスクの 1 つがソースのコンパイルを開始したときの Gradle の[実行フェーズ（execution stage）](https://docs.gradle.org/current/userguide/build_lifecycle.html#sec:build_phases)で起動します。
Kotlin デーモンは、Gradle デーモンが停止したとき、または Kotlin のコンパイルが行われないままアイドル状態が 2 時間続いた後に停止します。

Kotlin デーモンは、Gradle デーモンと同じ JDK を使用します。

### Kotlin デーモンの JVM 引数の設定 {id="setting-kotlin-daemon-s-jvm-arguments"}

引数を設定する以下の各方法は、それより前に挙げられているものをオーバーライドします：
* [Gradle デーモンの引数の継承](#gradle-daemon-arguments-inheritance)
* [`kotlin.daemon.jvm.options` システムプロパティ](#kotlin-daemon-jvm-options-system-property)
* [`kotlin.daemon.jvmargs` プロパティ](#kotlin-daemon-jvmargs-property)
* [`kotlin` エクステンション](#kotlin-extension)
* [特定のタスクでの定義](#specific-task-definition)

#### Gradle デーモンの引数の継承 {id="gradle-daemon-arguments-inheritance"}

デフォルトでは、Kotlin デーモンは Gradle デーモンから特定の引数セットを継承しますが、Kotlin デーモンに対して直接指定された JVM 引数によってそれらを上書きします。例えば、`gradle.properties` ファイルに次の JVM 引数を追加した場合：

```none
org.gradle.jvmargs=-Xmx1500m -Xms500m -XX:MaxMetaspaceSize=1g
```

これらの引数は Kotlin デーモンの JVM 引数に追加されます：

```none
-Xmx1500m -XX:ReservedCodeCacheSize=320m -XX:MaxMetaspaceSize=1g -XX:UseParallelGC -ea -XX:+UseCodeCacheFlushing -XX:+HeapDumpOnOutOfMemoryError -Djava.awt.headless=true -Djava.rmi.server.hostname=127.0.0.1 --add-exports=java.base/sun.nio.ch=ALL-UNNAMED
```

> JVM 引数に関する Kotlin デーモンのデフォルトの動作について詳しくは、[Kotlin デーモンの JVM 引数に関する動作](#kotlin-daemon-s-behavior-with-jvm-arguments)を参照してください。
>
{style="note"}

#### kotlin.daemon.jvm.options システムプロパティ {id="kotlin-daemon-jvm-options-system-property"}

Gradle デーモンの JVM 引数に `kotlin.daemon.jvm.options` システムプロパティが含まれている場合、`gradle.properties` ファイルでこれを使用します：

```none
org.gradle.jvmargs=-Dkotlin.daemon.jvm.options=-Xmx1500m,Xms500m
```

引数を渡す際は、以下のルールに従ってください：
* マイナス記号 `-` は、引数 `Xmx`、`XX:MaxMetaspaceSize`、`XX:ReservedCodeCacheSize` の前に**のみ**使用します。
* 引数はスペースを入れずにカンマ（`,`）で区切ります。スペースの後に続く引数は、Kotlin デーモンではなく Gradle デーモン用として扱われます。

#### kotlin.daemon.jvmargs プロパティ {id="kotlin-daemon-jvmargs-property"}

`gradle.properties` ファイルに `kotlin.daemon.jvmargs` プロパティを追加できます：

```none
kotlin.daemon.jvmargs=-Xmx1500m -Xms500m
```

ここや Gradle の JVM 引数で `ReservedCodeCacheSize` 引数を指定しない場合、Kotlin Gradle プラグインはデフォルト値の `320m` を適用することに注意してください：

```none
-Xmx1500m -XX:ReservedCodeCacheSize=320m -Xms500m
```

#### kotlin エクステンション {id="kotlin-extension"}

`kotlin` エクステンションで引数を指定できます：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    kotlinDaemonJvmArgs = listOf("-Xmx486m", "-Xms256m", "-XX:+UseParallelGC")
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlin {
    kotlinDaemonJvmArgs = ["-Xmx486m", "-Xms256m", "-XX:+UseParallelGC"]
}
```

</tab>
</tabs>

#### 特定のタスクでの定義 {id="specific-task-definition"}

特定のタスクに対して引数を指定できます：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks.withType<CompileUsingKotlinDaemon>().configureEach {
    kotlinDaemonJvmArguments.set(listOf("-Xmx486m", "-Xms256m", "-XX:+UseParallelGC"))
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks.withType(CompileUsingKotlinDaemon).configureEach { task ->
    task.kotlinDaemonJvmArguments = ["-Xmx1g", "-Xms512m"]
}
```

</tab>
</tabs>

> この場合、タスクの実行時に新しい Kotlin デーモンインスタンスが起動する可能性があります。詳しくは [Kotlin デーモンの JVM 引数に関する動作](#kotlin-daemon-s-behavior-with-jvm-arguments)を参照してください。
>
{style="note"}

### Kotlin デーモンの JVM 引数に関する動作 {id="kotlin-daemon-s-behavior-with-jvm-arguments"}

Kotlin デーモンの JVM 引数を構成する際は、以下の点に注意してください：

* 異なるサブプロジェクトやタスクが異なる JVM 引数セットを持つ場合、複数の Kotlin デーモンインスタンスが同時に実行されることが想定されています。
* 新しい Kotlin デーモンインスタンスは、Gradle が関連するコンパイルタスクを実行し、既存の Kotlin デーモンが同一の JVM 引数セットを持っていない場合にのみ起動します。
  プロジェクトに多数のサブプロジェクトがあるとします。その大半は Kotlin デーモン用にいくらかのヒープメモリを必要とするだけですが、1 つのモジュールだけが大量のメモリを必要とするとします（ただし滅多にコンパイルされないとします）。
  この場合、そのようなモジュールに対して異なる JVM 引数セットを提供することで、その特定のモジュールに変更を加える開発者に対してのみ、より大きなヒープサイズの Kotlin デーモンが起動するようにできます。
  > コンパイル要求を処理するのに十分なヒープサイズを持つ Kotlin デーモンがすでに実行されている場合、
  > 要求された他の JVM 引数が異なっていても、新しいデーモンを起動する代わりにそのデーモンが再利用されます。
  >
  {style="note"}

以下の引数が指定されていない場合、Kotlin デーモンはそれらを Gradle デーモンから継承します：

* `-Xmx`
* `-XX:MaxMetaspaceSize`
* `-XX:ReservedCodeCacheSize`。指定も継承もされていない場合のデフォルト値は `320m` です。

Kotlin デーモンには、以下のデフォルト JVM 引数があります：
* `-XX:UseParallelGC`。この引数は、他のガベージコレクタが指定されていない場合にのみ適用されます。
* `-ea`
* `-XX:+UseCodeCacheFlushing`
* `-Djava.awt.headless=true`
* `-D{java.servername.property}={localhostip}`
* `--add-exports=java.base/sun.nio.ch=ALL-UNNAMED`

> Kotlin デーモンのデフォルト JVM 引数のリストは、バージョンによって異なる場合があります。Kotlin デーモンのような実行中の JVM プロセスの実際の設定を確認するには、[VisualVM](https://visualvm.github.io/) のようなツールを使用できます。
>
{style="note"}

## 以前のコンパイラへのロールバック {id="rolling-back-to-the-previous-compiler"}

Kotlin 2.0.0 から、K2 コンパイラがデフォルトで使用されます。

Kotlin 2.0.0〜2.3.21 で以前のコンパイラを使用するには、以下のいずれかを行います：

* `build.gradle.kts` ファイルで、[言語バージョンを設定](gradle-compiler-options.md#example-of-setting-languageversion)して `1.9` にします。

  または
* 次のコンパイラオプションを使用します：`-language-version 1.9`。

Kotlin 2.4.0 以降は、以前のコンパイラにロールバックすることはできません。

K2 コンパイラのメリットについて詳しくは、[K2 コンパイラ移行ガイド](k2-compiler-migration-guide.md)を参照してください。

## 最新言語バージョンの試用 {id="trying-the-latest-language-version"}

Kotlin 2.0.0 以降、最新の言語バージョンを試すには、`gradle.properties` ファイルで `kotlin.experimental.tryNext` プロパティを設定します。このプロパティを使用すると、Kotlin Gradle プラグインは言語バージョンをお使いの Kotlin バージョンのデフォルト値より 1 つ上のバージョンに引き上げます。例えば、Kotlin 2.0.0 ではデフォルトの言語バージョンは 2.0 であるため、このプロパティによって言語バージョン 2.1 が構成されます。

あるいは、以下のコマンドを実行することもできます：

```shell
./gradlew assemble -Pkotlin.experimental.tryNext=true
``` 

[ビルドレポート](#build-reports)では、各タスクのコンパイルに使用された言語バージョンを確認できます。

## ビルドレポート {id="build-reports"}

ビルドレポートには、各コンパイルフェーズの所要時間や、コンパイルが増分にならなかった理由が含まれます。
コンパイル時間が長すぎる場合や、同じプロジェクトでコンパイル時間が異なる場合のパフォーマンス問題の調査にビルドレポートを使用してください。

Kotlin ビルドレポートは、単一の Gradle タスクを粒度の単位とする [Gradle Build Scan](https://scans.gradle.com/) よりも効率的にビルドパフォーマンスの問題を調査するのに役立ちます。

長時間のコンパイルに関するビルドレポートの分析によって解決できる一般的なケースが 2 つあります：
* ビルドが増分でなかった場合。理由を分析し、根本的な問題を修正します。
* ビルドは増分だったが、時間がかかりすぎた場合。ソースファイルの再編成を試みてください — 大きなファイルを分割する、個別のクラスを異なるファイルに保存する、巨大なクラスをリファクタリングする、トップレベル関数を別のファイルで宣言するなど。

ビルドレポートには、プロジェクトで使用されている Kotlin バージョンも表示されます。さらに、Kotlin 1.9.0 以降では、[Gradle Build Scan](https://scans.gradle.com/) においてコードのコンパイルに使用されたコンパイラを確認できます。

[ビルドレポートの読み方](https://blog.jetbrains.com/kotlin/2022/06/introducing-kotlin-build-reports/#how_to_read_build_reports)および [JetBrains におけるビルドレポートの活用方法](https://blog.jetbrains.com/kotlin/2022/06/introducing-kotlin-build-reports/#how_we_use_build_reports_in_jetbrains)について詳細をご覧ください。

### ビルドレポートの有効化 {id="enabling-build-reports"}

ビルドレポートを有効にするには、`gradle.properties` でビルドレポートの出力先を宣言します：

```none
kotlin.build.report.output=file
```

出力には以下の値およびそれらの組み合わせを使用できます：

| オプション | 説明 |
|---|---|
| `file` | ビルドレポートを人間が読みやすい形式でローカルファイルに保存します。デフォルトは `${project_folder}/build/reports/kotlin-build/${project_name}-timestamp.txt` です。 |
| `single_file` | ビルドレポートをオブジェクト形式で指定されたローカルファイルに保存します。 |
| `build_scan` | ビルドレポートを [Build Scan](https://scans.gradle.com/) の `custom values` セクションに保存します。Gradle Enterprise プラグインはカスタム値の数とその長さを制限していることに注意してください。大規模なプロジェクトでは、一部の値が失われる可能性があります。 |
| `http` | HTTP(S) を使用してビルドレポートを送信（POST）します。POST メソッドは JSON 形式でメトリクスを送信します。送信されるデータの現在のバージョンは、[Kotlin リポジトリ](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-plugin/src/common/kotlin/org/jetbrains/kotlin/gradle/report/data/GradleCompileStatisticsData.kt)で確認できます。HTTP エンドポイントのサンプルは [こちらのブログ記事](https://blog.jetbrains.com/kotlin/2022/06/introducing-kotlin-build-reports/#enable_build_reports) にあります。 |
| `json` | ビルドレポートを JSON 形式でローカルファイルに保存します。デフォルトは `${project_folder}/build/reports/kotlin-build/${project_name}-build-<date-time>-<index>.json` です。 |

`kotlin.build.report` で利用可能なオプションの一覧は以下のとおりです：

```none
# 必須の出力形式。任意の組み合わせが可能です
kotlin.build.report.output=file,single_file,http,build_scan,json

# single_file 出力を使用する場合は必須。レポートの出力先
# 非推奨となった `kotlin.internal.single.build.metrics.file` プロパティの代わりに使用します
kotlin.build.report.single_file=my/directory/path/some_filename

# 任意。ファイルベースまたは JSON レポートの出力ディレクトリ。デフォルト: build/reports/kotlin-build/
kotlin.build.report.file.output_dir=kotlin-reports

# 任意。ビルドレポートを識別するためのラベル（例: デバッグパラメータなど）
kotlin.build.report.label=some_label
```

HTTP にのみ適用可能なオプション：

```none
# 必須。HTTP(S) ベースのレポートの送信先
kotlin.build.report.http.url=http://127.0.0.1:8080

# 任意。HTTP エンドポイントが認証を必要とする場合のユーザー名とパスワード
kotlin.build.report.http.user=someUser
kotlin.build.report.http.password=somePassword

# 任意。ビルドの Git ブランチ名をビルドレポートに追加する
kotlin.build.report.http.include_git_branch.name=true|false

# 任意。コンパイラ引数をビルドレポートに追加する
# プロジェクトに多数のモジュールが含まれる場合、レポート内のコンパイラ引数が非常に肥大化し、あまり役に立たない場合があります
kotlin.build.report.include_compiler_arguments=true|false
```

### カスタム値の制限 {id="limit-of-custom-values"}

Build Scan の統計情報を収集するために、Kotlin ビルドレポートは [Gradle のカスタム値（custom values）](https://docs.gradle.com/enterprise/tutorials/extending-build-scans/)を使用します。
ユーザー自身と各種 Gradle プラグインの双方がカスタム値にデータを書き込むことができます。カスタム値の数には上限があります。
現在の最大カスタム値カウントについては、[Build Scan プラグインのドキュメント](https://docs.gradle.com/enterprise/gradle-plugin/#adding_custom_values)を参照してください。

大規模なプロジェクトの場合、そのようなカスタム値の数が非常に多くなる可能性があります。この数が上限を超えると、ログに次のメッセージが表示されることがあります：

```text
Maximum number of custom values (1,000) exceeded
```

Kotlin プラグインが生成するカスタム値の数を減らすには、`gradle.properties` で以下のプロパティを使用できます：

```none
kotlin.build.report.build_scan.custom_values_limit=500
```

### プロジェクトプロパティおよびシステムプロパティの収集の無効化 {id="switching-off-collecting-project-and-system-properties"}

HTTP ビルド統計ログには、一部のプロジェクトプロパティやシステムプロパティが含まれる場合があります。これらのプロパティはビルドの動作を変更する可能性があるため、ビルド統計に記録しておくと便利です。
ただし、これらのプロパティにはパスワードやプロジェクトのフルパスなど、機密データが含まれている可能性があります。

`gradle.properties` に `kotlin.build.report.http.verbose_environment` プロパティを追加することで、これらの統計情報の収集を無効にできます。

> JetBrains はこれらの統計情報を収集しません。[レポートを保存する場所](#enabling-build-reports)はユーザーが選択します。
> 
{style="note"}

## 次のステップ {id="what-s-next"}

以下について詳しく学ぶ：
* [Gradle の基本と詳細](https://docs.gradle.org/current/userguide/userguide.html)
* [Gradle プラグインバリアントのサポート](gradle-plugin-variants.md)
* [コンパイラ実行戦略](compiler-execution-strategy.md)