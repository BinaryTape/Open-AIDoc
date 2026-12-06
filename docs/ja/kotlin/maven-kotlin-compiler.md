[//]: # (title: Maven プロジェクト用の Kotlin コンパイラの設定)

`kotlin-maven-plugin` を使用すると、Maven プロジェクトに対して Kotlin コンパイラを設定できます。
コンパイラオプションの指定、実行戦略の選択、およびインクリメンタルコンパイルの有効化が可能です。

## コンパイラオプションの指定 {id="specify-compiler-options"}

Kotlin Maven プラグインノードの `<configuration>` セクション内の要素として、コンパイラに対する追加のオプションや引数を指定できます。

```xml
<plugin>
    <groupId>org.jetbrains.kotlin</groupId>
    <artifactId>kotlin-maven-plugin</artifactId>
    <version>${kotlin.version}</version>
    <extensions>true</extensions> <!-- ビルドへの実行（executions）の自動追加を有効にする場合 -->
    <executions>...</executions>
    <configuration>
        <nowarn>true</nowarn> <!-- 警告を無効化 -->
        <args>
            <arg>-Xjsr305=strict</arg> <!-- JSR-305 アノテーションの厳格（strict）モードを有効化 -->
            ...
        </args>
    </configuration>
</plugin>
```

多くのオプションはプロパティを通じて設定することもできます。

```xml
<project>
    <properties>
        <kotlin.compiler.languageVersion>%languageVersion%</kotlin.compiler.languageVersion>
    </properties>
</project>
```

以下の属性がサポートされています。

### JVM 固有の属性 {id="attributes-specific-to-jvm"}

| 名前 | プロパティ名 | 説明 | 指定可能な値 | デフォルト値 |
|---|---|---|---|---|
| `nowarn` | | 警告を生成しない | true, false | false |
| `languageVersion` | `kotlin.compiler.languageVersion` | 指定したバージョンの Kotlin とのソース互換性を提供する | "2.2", "2.3", "2.4", "2.5", "2.6" (実験的) | |
| `apiVersion` | `kotlin.compiler.apiVersion` | バンドルされたライブラリの指定されたバージョンからの宣言のみを使用できるようにする | "2.2", "2.3", "2.4", "2.5", "2.6" (実験的) | |
| `sourceDirs` | | コンパイル対象のソースファイルが含まれるディレクトリ | | プロジェクトのソースルート |
| `compilerPlugins` | | 有効にするコンパイラプラグイン | | [] |
| `pluginOptions` | | コンパイラプラグインのオプション | | [] |
| `args` | | 追加のコンパイラ引数 | | [] |
| `jvmTarget` | `kotlin.compiler.jvmTarget` | 生成されるバイトコードのターゲット JVM バージョン。出力のバイトコードバージョンのみを制御し、コードで使用できる JDK API を制限しません。 | "1.8", "9", "10", ..., "28" | "%defaultJvmTargetVersion%" |
| `jdkRelease` | `kotlin.compiler.jdkRelease` | ターゲット JVM バージョン。バイトコードバージョンを制御し、利用可能な API を指定された JDK バージョンに制限して、新しい API の意図しない使用を防ぎます。Java の `--release` コンパイラオプションと同等です。 | "1.8", "9", "10", ..., "28" | |
| `jdkHome` | `kotlin.compiler.jdkHome` | デフォルトの `JAVA_HOME` の代わりに、指定した場所にあるカスタム JDK をクラスパスに含める | | |
| `jdkToolchain` | `kotlin.compiler.jdkToolchain` | ツールチェーンから使用する JDK バージョンを設定する。Kotlin のコンパイルにのみ影響します | | |
| `-Xadd-modules` | | (実験的) 初期モジュールに加えて、指定されたルートモジュールを解決します。モジュールパス上のすべてのモジュールに解決するには `ALL-MODULE-PATH` の値を設定します。 | カンマ区切りのモジュール名、または `<arg>` 経由で渡される `ALL-MODULE-PATH` | |

JVM 固有のオプションが相互にどのように作用するかについて、次の点に注意してください。

* `jvmTarget` を明示的に設定しない場合、Kotlin Maven プラグインは `jdkRelease` の値を使用します。`jdkRelease` も設定されていない場合は、デフォルトの `%defaultJvmTargetVersion%` バージョンを使用します。
* コンパイラが使用する JDK は `jdkHome` オプションによって定義されます。`jdkHome` を明示的に設定しない場合、Kotlin Maven プラグインはツールチェーンの JDK を `jdkHome` としてコンパイラに渡します。[ツールチェーンの JDK](maven-configure-project.md#set-jdk-version) は、`maven-toolchains-plugin` または `jdkToolchain` オプションで指定できます。明示的な `jdkHome` の値は、常にツールチェーンよりも優先されます。
* `jdkHome` オプションもツールチェーンも、`jvmTarget` オプションには影響しません。

## 実行戦略の選択 {id="choose-execution-strategy"}

<snippet id="maven-configure-execution-strategy">

デフォルトでは、Maven は Kotlin デーモンコンパイラ実行戦略を使用します。「in process」戦略に切り替えるには、`pom.xml` ファイルで次のプロパティを設定します。

```xml
<properties>
    <kotlin.compiler.daemon>false</kotlin.compiler.daemon>
</properties>
```

</snippet>

各種戦略の詳細については、[コンパイラの実行戦略](compiler-execution-strategy.md)を参照してください。

## インクリメンタルコンパイルの有効化 {id="enable-incremental-compilation"}

ビルドを高速化するために、`kotlin.compiler.incremental` プロパティを追加してインクリメンタルコンパイルを有効にすることができます。

```xml
<properties>
    <kotlin.compiler.incremental>true</kotlin.compiler.incremental>
</properties>
```

あるいは、`-Dkotlin.compiler.incremental=true` オプションを指定してビルドを実行します。

## 利用可能なゴールとパラメータの確認 {id="explore-available-goals-and-parameters"}

IDE では、`pom.xml` ファイル内の Kotlin Maven プラグイン宣言から、利用可能なゴールとそのパラメータに関する情報が含まれている生成されたプラグイン記述子（plugin descriptor）に移動できます。

また、コマンドラインから標準の Maven Help プラグインを使用してこの情報を取得することもできます。
プロジェクトの `pom.xml` ファイルが含まれているディレクトリから、以下を実行します。

```bash
mvn help:describe \
  -Dplugin=org.jetbrains.kotlin:kotlin-maven-plugin \
  -Ddetail=true
```

出力には、利用可能なすべてのゴールと、そのパラメータに関する詳細情報が一覧表示されます。

特定のゴールの説明を取得するには、`-Dgoal` オプションを追加します。たとえば、`compile` ゴールの場合は次を実行します。

```bash
mvn help:describe \
  -Dplugin=org.jetbrains.kotlin:kotlin-maven-plugin \
  -Ddetail=true \
  -Dgoal=compile
```

## 次のステップ {id="what-s-next"}

[プロジェクトのパッケージ化](maven-compile-package.md)