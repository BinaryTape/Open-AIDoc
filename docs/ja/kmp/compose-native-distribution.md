[//]: # (title: ネイティブディストリビューション)

ここでは、ネイティブディストリビューションについて説明します。サポートされているすべてのシステム向けにインストーラーやパッケージを作成する方法、およびディストリビューションと同じ設定でアプリケーションをローカルで実行する方法を学びます。

以下のトピックについての詳細は、読み進めてご確認ください：

* [Compose Multiplatform Gradle プラグインとは？](#gradle-plugin)
* アプリケーションのローカル実行などの[基本的なタスクの詳細](#basic-tasks)、および最小化（縮小）や難読化などの[高度なタスク](#minification-and-obfuscation)
* [JDK モジュールを含める方法](#including-jdk-modules)と `ClassNotFoundException` への対処法
* AppCDS や AOT を使用して[デスクトップの起動時間を改善する方法](#improving-startup-time-with-appcds-and-aot)
* [ディストリビューションプロパティを指定する方法](#specifying-distribution-properties): パッケージバージョン、JDK バージョン、出力ディレクトリ、ランチャープロパティ、メタデータ
* リソースライブラリ、JVM リソース読み込み、またはパッケージ化されたアプリケーションへのファイル追加を使用した[リソースの管理方法](#managing-resources)
* Gradle ソースセット、Kotlin JVM ターゲット、または手動による[ソースセットのカスタマイズ方法](#custom-source-sets)
* 各 OS 向けの[アプリケーションアイコンを指定する方法](#application-icon)
* Linux 上のパッケージメンテナーのメールアドレスや、macOS 上の Apple App Store 向けアプリカテゴリなどの[プラットフォーム固有のオプション](#platform-specific-options)
* [macOS 固有の設定](#macos-specific-configuration): 署名、公証（Notarization）、および `Info.plist`

## Gradle プラグイン {id="gradle-plugin"}

このガイドは主に、Compose Multiplatform Gradle プラグインを使用した Compose アプリケーションのパッケージ化に焦点を当てています。
`org.jetbrains.compose` プラグインは、基本的なパッケージ化、難読化、および macOS のコード署名のためのタスクを提供します。

このプラグインを使用すると、`jpackage` を使用したネイティブディストリビューションへのアプリケーションのパッケージ化や、ローカルでのアプリケーションの実行プロセスが簡素化されます。
配布可能なアプリケーションは、必要なすべての Java ランタイムコンポーネントを含む自己完結型のインストール可能なバイナリであり、ターゲットシステムに JDK がインストールされている必要はありません。

パッケージサイズを最小限に抑えるため、Gradle プラグインは [jlink](https://openjdk.org/jeps/282) ツールを使用して、必要な Java モジュールのみが配布可能パッケージにバンドルされるようにします。
ただし、必要なモジュールを指定するには、依然として Gradle プラグインを設定する必要があります。
詳細については、[JDK モジュールを含める](#including-jdk-modules)のセクションを参照してください。

別の方法として、JetBrains が開発したものではない外部ツールの [Conveyor](https://www.hydraulic.software) を使用することもできます。
Conveyor はオンラインアップデート、クロスビルド、その他さまざまな機能をサポートしていますが、オープンソース以外のプロジェクトでは[ライセンス](https://hydraulic.software/pricing.html)が必要です。
詳細については、[Conveyor のドキュメント](https://conveyor.hydraulic.dev/latest/tutorial/hare/jvm)を参照してください。

## 基本的なタスク {id="basic-tasks"}

Compose Multiplatform Gradle プラグインにおける基本的な構成単位は `application` です（非推奨となった [Gradle application](https://docs.gradle.org/current/userguide/application_plugin.html) プラグインと混同しないでください）。

`application` DSL メソッドは、最終的なバイナリのセットに対する共通の設定を定義します。つまり、ファイルのコレクションを JDK ディストリビューションとともに、さまざまな形式の圧縮バイナリインストーラーのセットへとパッケージ化できます。

サポートされているオペレーティングシステムでは、以下の形式が利用可能です：

* **macOS**: `.dmg` (`TargetFormat.Dmg`)、`.pkg` (`TargetFormat.Pkg`)
* **Windows**: `.exe` (`TargetFormat.Exe`)、`.msi` (`TargetFormat.Msi`)
* **Linux**: `.deb` (`TargetFormat.Deb`)、`.rpm` (`TargetFormat.Rpm`)

以下は、基本的なデスクトップ構成を含む `build.gradle.kts` ファイルの例です：

```kotlin
import org.jetbrains.compose.desktop.application.dsl.TargetFormat

plugins {
    kotlin("jvm")
    id("org.jetbrains.compose")
}

dependencies {
    implementation(compose.desktop.currentOs)
}

compose.desktop {
    application {
        mainClass = "example.MainKt"

        nativeDistributions {
            targetFormats(TargetFormat.Dmg, TargetFormat.Msi, TargetFormat.Exe)
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="compose.desktop { application { mainClass = "}

プロジェクトをビルドすると、プラグインによって以下のタスクが作成されます：

<table>
    
<tr>
<td>Gradle タスク</td>
        <td>説明</td>
</tr>

    
<tr>
<td><code>package&lt;FormatName&gt;</code></td> 
        <td>アプリケーションを対応する <code>FormatName</code> バイナリにパッケージ化します。クロスコンパイルは現在サポートされていないため、特定の形式は対応する互換性のある OS を使用してのみビルドできます。
            たとえば、<code>.dmg</code> バイナリをビルドするには、macOS 上で <code>packageDmg</code> タスクを実行する必要があります。
            現在の OS と互換性のないタスクは、デフォルトでスキップされます。</td>
</tr>

    
<tr>
<td><code>packageDistributionForCurrentOS</code></td>
        <td>アプリケーションのすべてのパッケージタスクを集約します。<a href="https://docs.gradle.org/current/userguide/more_about_tasks.html#sec:task_categories">ライフサイクルタスク</a>です。</td>
</tr>

    
<tr>
<td><code>packageUberJarForCurrentOS</code></td>
        <td>現在のオペレーティングシステム用のすべての依存関係を含む単一の jar ファイルを作成します。
        このタスクは、<code>compose.desktop.currentOS</code> が <code>compile</code>、<code>implementation</code>、または <code>runtime</code> 依存関係として使用されていることを前提としています。</td>
</tr>

    
<tr>
<td><code>run</code></td>
        <td><code>mainClass</code> で指定されたエントリポイントからローカルでアプリケーションを実行します。<code>run</code> タスクは、完全なランタイムを備えたパッケージ化されていない JVM アプリケーションを起動します。
        このアプローチは、最小化されたランタイムを持つコンパクトなバイナリイメージを作成するよりも高速でデバッグが容易です。
        最終的なバイナリイメージを実行するには、代わりに <code>runDistributable</code> タスクを使用します。</td>
</tr>

    
<tr>
<td><code>createDistributable</code></td>
        <td>インストーラーを作成せずに、最終的なアプリケーションイメージを作成します。</td>
</tr>

    
<tr>
<td><code>runDistributable</code></td>
        <td>パッケージ化済みのアプリケーションイメージを実行します。</td>
</tr>

</table>

利用可能なすべてのタスクは Gradle ツールウィンドウにリストされます。タスクを実行すると、Gradle は `${project.buildDir}/compose/binaries` ディレクトリに出力バイナリを生成します。

## JDK モジュールを含める {id="including-jdk-modules"}

配布可能なサイズを縮小するために、Gradle プラグインは [jlink](https://openjdk.org/jeps/282) を使用して、必要な JDK モジュールのみをバンドルできるようにします。

現時点では、Gradle プラグインは必要な JDK モジュールを自動的に特定しません。これがコンパイルの問題を引き起こすことはありませんが、必要なモジュールを提供しないと実行時に `ClassNotFoundException` が発生する可能性があります。

パッケージ化されたアプリケーションまたは `runDistributable` タスクの実行時に `ClassNotFoundException` が発生した場合は、`modules` DSL メソッドを使用して追加の JDK モジュールを含めることができます：

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            modules("java.sql")
            // 代替案: includeAllModules = true
        }
    }
}
```

必要なモジュールを手動で指定するか、`suggestModules` を実行することができます。`suggestModules` タスクは、[jdeps](https://docs.oracle.com/javase/9/tools/jdeps.htm) 静的解析ツールを使用して、不足している可能性のあるモジュールを特定します。
このツールの出力は不完全であるか、不要なモジュールがリストされる可能性があることに注意してください。

配布可能ファイルのサイズが重要ではなく無視できる場合は、`includeAllModules` DSL プロパティを使用してすべてのランタイムモジュールを含めるように選択することもできます。

## AppCDS と AOT による起動時間の改善 {id="improving-startup-time-with-appcds-and-aot"}

[Application Class-Data Sharing (AppCDS)](https://openjdk.org/jeps/310) または [事前（AOT）キャッシング](https://openjdk.org/jeps/514) を使用して、デスクトップアプリケーションの起動時間を改善できます。
ベンチマーク結果については、[Compose Multiplatform 1.13.0 リリースノート](whats-new-compose-113.md#faster-desktop-startup-with-appcds-or-aot)を参照してください。

### モードの選択 {id="choose-a-mode"}

初回の起動から高速化が必要かどうかと、[パッケージ化に使用される JDK](#jdk-version) のバージョンに基づいてモードを選択します：

| モード | 最小 JDK | 説明 | アーカイブとパッケージ化 |
|---|---|---|---|
| `None` | — | AppCDS または AOT による最適化を行わないデフォルトの動作。 | — |
| `AppCdsAuto` | 19 | 初回起動は遅くなる可能性がありますが、それ以降の起動は高速になります。 | 初回のシャットダウン（時間がかかります）時にアーカイブを作成します。トレーニング実行は不要です。 |
| `AppCdsPrebuild` | 21 | 初回起動時から起動が高速になります。 | トレーニング実行が必要であり、パッケージにアプリケーションアーカイブを含めます。 |
| `AotPrebuild` | 25 | リンクの改善と JIT ウォームアップにより、初回起動時から起動が高速になります。 | トレーニング実行が必要であり、パッケージにアプリケーションキャッシュを含めます。 |

`None` を除くすべてのモードでは、アプリケーションの起動を高速化する追加データが含まれるため、配布可能ファイルのサイズが増加します。

### 起動の最適化の設定 {id="configure-startup-optimization"}

モードを選択した後、`build.gradle.kts` ファイル内の `application {}` ブロック内に特定のビルドタイプ用の `aot {}` ブロックを追加します。
次の例では、`AotPrebuild` モードを設定しています：

```kotlin
import org.jetbrains.compose.desktop.application.dsl.AotMode

compose.desktop {
    application {
        buildTypes.release.aot {
            mode = AotMode.AotPrebuild
            // AOT ログを有効化
            logging = true
        }
    }
}
```

### トレーニング実行の準備 {id="prepare-a-training-run"}

`AppCdsPrebuild` および `AotPrebuild` では、アーカイブを作成するために、パッケージ化中に Gradle プラグインがアプリケーションを起動します。この起動がトレーニング実行（training run）です。アプリケーションが終了した後にパッケージ化が続行されます。

CI/CD パイプラインの一部としてアプリケーションをパッケージ化する場合、ビルド環境はトレーニング実行用のグラフィカル環境を提供する必要があります。

トレーニング実行中は、アプリケーションの初期ウィンドウが表示されるまで待ちます。
特定の機能の初回使用時も最適化するには、対応する画面を開くか、それらの機能を使用します。
その後、アプリケーションを閉じます。アーカイブには、トレーニング実行中に使用されたクラスが含まれます。

自動化されたビルドの場合は、初期ウィンドウが表示されるまで待機し、トレーニング実行でカバーしたい追加のアクションを実行してから自動的に終了するようにアプリケーションを設定します。
プラグインは `compose.aot.training-run` システムプロパティを `true` に設定するため、アプリケーションはこの実行を識別できます。

次の例では、Compose アプリケーションのエントリポイントでこのプロパティをチェックし、トレーニング実行中は 10 秒の遅延後に終了します：

```kotlin
fun main() = application {
    Window(onCloseRequest = ::exitApplication) {
        App()

        if (System.getProperty("compose.aot.training-run") == "true") {
            LaunchedEffect(Unit) {
                delay(10.seconds)
                exitApplication()
            }
        }
    }
}
```

10 秒の遅延は、アプリケーションが読み込まれる時間を確保するための例です。
信頼性の高い自動ビルドを行うには、`exitApplication()` を呼び出す前に、初期ウィンドウが表示され、追加のアクションが完了したというシグナルを待つようにしてください。

## ディストリビューションプロパティの指定 {id="specifying-distribution-properties"}

### パッケージバージョン {id="package-version"}

ネイティブディストリビューションパッケージには、特定のパッケージバージョンが必要です。
パッケージバージョンを指定するには、以下の DSL プロパティを使用できます（優先度の高い順に記載）：

* `nativeDistributions.<os>.<packageFormat>PackageVersion`: 単一のパッケージ形式のバージョンを指定します。
* `nativeDistributions.<os>.packageVersion`: 単一のターゲット OS のバージョンを指定します。
* `nativeDistributions.packageVersion`: すべてのパッケージのバージョンを指定します。

macOS では、以下の DSL プロパティを使用してビルドバージョンを指定することもできます（こちらも優先度の高い順に記載）：

* `nativeDistributions.macOS.<packageFormat>PackageBuildVersion`: 単一のパッケージ形式のビルドバージョンを指定します。
* `nativeDistributions.macOS.packageBuildVersion`: すべての macOS パッケージのビルドバージョンを指定します。

ビルドバージョンを指定しない場合、Gradle は代わりにパッケージバージョンを使用します。macOS でのバージョニングの詳細については、[`CFBundleShortVersionString`](https://developer.apple.com/documentation/bundleresources/information_property_list/cfbundleshortversionstring) および [`CFBundleVersion`](https://developer.apple.com/documentation/bundleresources/information_property_list/cfbundleversion) のドキュメントを参照してください。

以下は、優先順位に従ってパッケージバージョンを指定するためのテンプレートです：

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            // すべてのパッケージ用のバージョン
            packageVersion = "..." 
          
            macOS {
              // すべての macOS パッケージ用のバージョン
              packageVersion = "..."
              // dmg パッケージのみのバージョン
              dmgPackageVersion = "..." 
              // pkg パッケージのみのバージョン
              pkgPackageVersion = "..." 
              
              // すべての macOS パッケージ用のビルドバージョン
              packageBuildVersion = "..."
              // dmg パッケージのみのビルドバージョン
              dmgPackageBuildVersion = "..." 
              // pkg パッケージのみのビルドバージョン
              pkgPackageBuildVersion = "..." 
            }
            windows {
              // すべての Windows パッケージ用のバージョン
              packageVersion = "..."  
              // msi パッケージのみのバージョン
              msiPackageVersion = "..."
              // exe パッケージのみのバージョン
              exePackageVersion = "..." 
            }
            linux {
              // すべての Linux パッケージ用のバージョン
              packageVersion = "..."
              // deb パッケージのみのバージョン
              debPackageVersion = "..."
              // rpm パッケージのみのバージョン
              rpmPackageVersion = "..."
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="compose.desktop { application { nativeDistributions { packageVersion ="}

パッケージバージョンを定義するには、以下のルールに従ってください：

<table>
    
<tr>
<td>ファイルタイプ</td>
        <td>バージョン形式</td>
        <td>詳細</td>
</tr>

    
<tr>
<td><code>dmg</code>, <code>pkg</code></td>
        <td><code>MAJOR[.MINOR][.PATCH]</code></td>
        <td>
            <ul>
                <li><code>MAJOR</code> は負でない整数</li>
                <li><code>MINOR</code> はオプションの負でない整数</li>
                <li><code>PATCH</code> はオプションの負でない整数</li>
            </ul>
        </td>
</tr>

    
<tr>
<td><code>msi</code>, <code>exe</code></td>
        <td><code>MAJOR.MINOR.BUILD</code></td>
        <td>
            <ul>
                <li><code>MAJOR</code> は最大値 255 の負でない整数</li>
                <li><code>MINOR</code> は最大値 255 の負でない整数</li>
                <li><code>BUILD</code> は最大値 65535 の負でない整数</li>
            </ul>
        </td>
</tr>

    
<tr>
<td><code>deb</code></td>
        <td><code>[EPOCH:]UPSTREAM_VERSION[-DEBIAN_REVISION]</code></td>
        <td>
            <ul>
                <li><code>EPOCH</code> はオプションの負でない整数</li>
                <li><code>UPSTREAM_VERSION</code>:
                    <ul>
                        <li>英数字および <code>.</code>、<code>+</code>、<code>-</code>、<code>~</code> の文字のみを含めることができます</li>
                        <li>数字で始まる必要があります</li>
                    </ul>
                </li>
                <li><code>DEBIAN_REVISION</code>:
                    <ul>
                        <li>オプション</li>
                        <li>英数字および <code>.</code>、<code>+</code>、<code>~</code> の文字のみを含めることができます</li>
                    </ul>
                </li>
            </ul>
            詳細については、<a href="https://www.debian.org/doc/debian-policy/ch-controlfields.html#version">Debian のドキュメント</a>を参照してください。
        </td>
</tr>

    
<tr>
<td><code>rpm</code></td>
        <td>任意の形式</td>
        <td>バージョンに <code>-</code>（ダッシュ）文字を含めることはできません。</td>
</tr>

</table>

### JDK バージョン {id="jdk-version"}

プラグインは `jpackage` を使用します。これには [JDK 17](https://openjdk.java.net/projects/jdk/17/) 以上の JDK バージョンが必要です。
JDK バージョンを指定する場合は、次の要件の少なくとも 1 つを満たしていることを確認してください：

* `JAVA_HOME` 環境変数が、互換性のある JDK バージョンを指している。
* DSL 経由で `javaHome` プロパティが設定されている：

  ```kotlin
  compose.desktop {
      application {
          javaHome = System.getenv("JDK_17")
      }
  }
  ```

### 出力ディレクトリ {id="output-directory"}

ネイティブディストリビューション用のカスタム出力ディレクトリを使用するには、以下のように `outputBaseDir` プロパティを設定します：

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            outputBaseDir.set(project.layout.buildDirectory.dir("customOutputDir"))
        }
    }
}
```

### ランチャープロパティ {id="launcher-properties"}

アプリケーションの起動プロセスをカスタマイズするには、以下のプロパティを設定できます：

<table>
  
<tr>
<td>プロパティ</td>
    <td>説明</td>
</tr>

  
<tr>
<td><code>mainClass</code></td>
    <td><code>main</code> メソッドを含むクラスの完全修飾名。</td>
</tr>

  
<tr>
<td><code>args</code></td>
    <td>アプリケーションの <code>main</code> メソッドに渡す引数。</td>
</tr>

  
<tr>
<td><code>jvmArgs</code></td>
    <td>アプリケーションの JVM に渡す引数。</td>
</tr>

</table>

以下は設定例です：

```kotlin
compose.desktop {
    application {
        mainClass = "MainKt"
        args += listOf("-customArgument")
        jvmArgs += listOf("-Xmx2G")
    }
}
```

### メタデータ {id="metadata"}

`nativeDistributions` DSL ブロック内では、以下のプロパティを設定できます：

<table>
  
<tr>
<td>プロパティ</td>
    <td>説明</td>
    <td>デフォルト値</td>
</tr>

  
<tr>
<td><code>packageName</code></td>
    <td>アプリケーションの名前。</td>
    <td>Gradle プロジェクトの <a href="https://docs.gradle.org/current/javadoc/org/gradle/api/Project.html#getName--">名前（name）</a></td>
</tr>

  
<tr>
<td><code>packageVersion</code></td>
    <td>アプリケーションのバージョン。</td>
    <td>Gradle プロジェクトの <a href="https://docs.gradle.org/current/javadoc/org/gradle/api/Project.html#getVersion--">バージョン（version）</a></td>
</tr>

  
<tr>
<td><code>description</code></td>
    <td>アプリケーションの説明。</td>
    <td>なし</td>
</tr>

  
<tr>
<td><code>copyright</code></td>
    <td>アプリケーションの著作権情報。</td>
    <td>なし</td>
</tr>

  
<tr>
<td><code>vendor</code></td>
    <td>アプリケーションのベンダー。</td>
    <td>なし</td>
</tr>

  
<tr>
<td><code>licenseFile</code></td>
    <td>アプリケーションのライセンスファイル。</td>
    <td>なし</td>
</tr>

</table> 

以下は設定例です：

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            packageName = "ExampleApp"
            packageVersion = "0.1-SNAPSHOT"
            description = "Compose Multiplatform App"
            copyright = "© 2024 My Name. All rights reserved."
            vendor = "Example vendor"
            licenseFile.set(project.file("LICENSE.txt"))
        }
    }
}
```

## リソースの管理 {id="managing-resources"}

リソースをパッケージ化して読み込むには、Compose Multiplatform リソースライブラリ、JVM リソース読み込み、またはパッケージ化されたアプリケーションへのファイル追加を使用できます。

### リソースライブラリ {id="resources-library"}

プロジェクトのリソースをセットアップする最も簡単な方法は、リソースライブラリを使用することです。
リソースライブラリを使用すると、サポートされているすべてのプラットフォーム間で、共通コード（common code）からリソースにアクセスできます。
詳細については、[マルチプラットフォームリソース](compose-multiplatform-resources.md)を参照してください。

### JVM リソース読み込み {id="jvm-resource-loading"}

Compose Multiplatform for desktop は JVM プラットフォーム上で動作するため、`java.lang.Class` API を使用して `.jar` ファイルからリソースを読み込むことができます。[`Class::getResource`](https://docs.oracle.com/en/java/javase/15/docs/api/java.base/java/lang/Class.html#getResource(java.lang.String)) または [`Class::getResourceAsStream`](https://docs.oracle.com/en/java/javase/15/docs/api/java.base/java/lang/Class.html#getResourceAsStream(java.lang.String)) を介して、`src/main/resources` ディレクトリ内のファイルにアクセスできます。

### パッケージ化されたアプリケーションへのファイルの追加 {id="adding-files-to-packaged-application"}

ターゲット固有のアセットがあり、macOS パッケージにのみファイルを含めて Windows パッケージには含めたくない場合など、`.jar` ファイルからのリソースの読み込みが実用的でないシナリオもあります。

このような場合は、Gradle プラグインを設定して、インストールディレクトリに追加のリソースファイルを含めることができます。
次のように DSL を使用してルートリソースディレクトリを指定します：

```kotlin
compose.desktop {
    application {
        mainClass = "MainKt"
        nativeDistributions {
            targetFormats(TargetFormat.Dmg, TargetFormat.Msi, TargetFormat.Deb)
            packageVersion = "1.0.0"

            appResourcesRootDir.set(project.layout.projectDirectory.dir("resources"))
        }
    }
}
```

上記の例では、ルートリソースディレクトリは `<PROJECT_DIR>/resources` として定義されています。

Gradle プラグインは、リソースのサブディレクトリから次のようにファイルを含めます：

1. **共通リソース:**
`<RESOURCES_ROOT_DIR>/common` に配置されたファイルは、ターゲット OS やアーキテクチャに関係なく、すべてのパッケージに含まれます。

2. **OS 固有のリソース:**
`<RESOURCES_ROOT_DIR>/<OS_NAME>` に配置されたファイルは、特定のオペレーティングシステム向けにビルドされたパッケージにのみ含まれます。
`<OS_NAME>` の有効な値は、`windows`、`macos`、`linux` です。

3. **OS およびアーキテクチャ固有のリソース:**
`<RESOURCES_ROOT_DIR>/<OS_NAME>-<ARCH_NAME>` に配置されたファイルは、オペレーティングシステムと CPU アーキテクチャの特定の組み合わせ向けにビルドされたパッケージにのみ含まれます。
`<ARCH_NAME>` の有効な値は、`x64` および `arm64` です。
たとえば、`<RESOURCES_ROOT_DIR>/macos-arm64` 内のファイルは、Apple Silicon Mac 向けのパッケージにのみ含まれます。

含まれているリソースには、`compose.application.resources.dir` システムプロパティを使用してアクセスできます：

```kotlin
import java.io.File

val resourcesDir = File(System.getProperty("compose.application.resources.dir"))

fun main() {
    println(resourcesDir.resolve("resource.txt").readText())
}
```

## カスタムソースセット {id="custom-source-sets"}

`org.jetbrains.kotlin.jvm` または `org.jetbrains.kotlin.multiplatform` プラグインを使用している場合は、デフォルトの設定を利用できます：

* `org.jetbrains.kotlin.jvm` を使用した設定には、`main` [ソースセット](https://docs.gradle.org/current/userguide/java_plugin.html#source_sets)のコンテンツが含まれます。
* `org.jetbrains.kotlin.multiplatform` を使用した設定には、単一の [JVM ターゲット](multiplatform-dsl-reference.md#targets)のコンテンツが含まれます。
  複数の JVM ターゲットを定義している場合、デフォルト設定は無効になります。この場合は、プラグインを手動で設定するか、単一のターゲットを指定する必要があります（以下を参照）。

デフォルト設定があいまいまたは不十分な場合は、いくつかの方法でカスタマイズできます：

Gradle [ソースセット](https://docs.gradle.org/current/userguide/java_plugin.html#source_sets)を使用する場合：

``` kotlin
plugins {
    kotlin("jvm")
    id("org.jetbrains.compose")
}
val customSourceSet = sourceSets.create("customSourceSet")
compose.desktop {
    application {
        from(customSourceSet)
    }
}
``` 

Kotlin [JVM ターゲット](multiplatform-dsl-reference.md#targets)を使用する場合：

``` kotlin
plugins {
    kotlin("multiplatform")
    id("org.jetbrains.compose")
} 
kotlin {
    jvm("customJvmTarget") {}
}
compose.desktop {
    application {
        from(kotlin.targets["customJvmTarget"])
    }
}
```

手動で設定する場合：

* デフォルト設定を無効にするには、`disableDefaultConfiguration` を使用します。
* 含めるファイルを指定するには、`fromFiles` を使用します。
* メインクラスを含む `.jar` ファイルを指すように `mainJar` ファイルプロパティを指定します。
* プラグインのすべてのタスクにタスク依存関係を追加するには、`dependsOn` を使用します。
``` kotlin
compose.desktop {
    application {
        disableDefaultConfiguration()
        fromFiles(project.fileTree("libs/") { include("**/*.jar") })
        mainJar.set(project.file("main.jar"))
        dependsOn("mainJarTask")
    }
}
```

## アプリケーションアイコン {id="application-icon"}

アプリのアイコンが、以下の OS 固有の形式で利用可能であることを確認してください：

* macOS 用: `.icns`
* Windows 用: `.ico`
* Linux 用: `.png`

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            macOS {
                iconFile.set(project.file("icon.icns"))
            }
            windows {
                iconFile.set(project.file("icon.ico"))
            }
            linux {
                iconFile.set(project.file("icon.png"))
            }
        }
    }
}
```

## プラットフォーム固有のオプション {id="platform-specific-options"}

プラットフォーム固有の設定は、対応する DSL ブロックを使用して構成できます：

``` kotlin
compose.desktop {
    application {
        nativeDistributions {
            macOS {
                // macOS 用のオプション
            }
            windows {
                // Windows 用のオプション
            }
            linux {
                // Linux 用のオプション
            }
        }
    }
}
```

次の表は、サポートされているすべてのプラットフォーム固有のオプションを説明したものです。ドキュメントに記載されていないプロパティの使用は**推奨されません**。

<table>
    
<tr>
<td>プラットフォーム</td>
        <td>オプション</td>
        <td width="500">説明</td>
</tr>

    
<tr>
<td rowspan="3">すべてのプラットフォーム</td>
        <td><code>iconFile.set(File("PATH_TO_ICON"))</code></td>
        <td>アプリケーションのプラットフォーム固有のアイコンへのパスを指定します。詳細については、<a href="#application-icon">アプリケーションアイコン</a>のセクションを参照してください。</td>
</tr>

    
<tr>
<td><code>packageVersion = "1.0.0"</code></td>
        <td>プラットフォーム固有のパッケージバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>のセクションを参照してください。</td>
</tr>

    
<tr>
<td><code>installationPath = "PATH_TO_INST_DIR"</code></td>
        <td>デフォルトのインストールディレクトリへの絶対パスまたは相対パスを指定します。
            Windows では、<code>dirChooser = true</code> を使用してインストール時にパスをカスタマイズできるようにすることも可能です。</td>
</tr>

    
<tr>
<td rowspan="8">Linux</td>
        <td><code>packageName = "custom-package-name"</code></td>
        <td>デフォルトのアプリケーション名を上書きします。</td>
</tr>

    
<tr>
<td><code>debMaintainer = "maintainer@example.com"</code></td>
        <td>パッケージメンテナーのメールアドレスを指定します。</td>
</tr>

    
<tr>
<td><code>menuGroup = "my-example-menu-group"</code></td>
        <td>アプリケーションのメニューグループを定義します。</td>
</tr>

    
<tr>
<td><code>appRelease = "1"</code></td>
        <td>rpm パッケージのリリース値、または deb パッケージのリビジョン値を設定します。</td>
</tr>

    
<tr>
<td><code>appCategory = "CATEGORY"</code></td>
        <td>rpm パッケージのグループ値、または deb パッケージのセクション値を割り当てます。</td>
</tr>

    
<tr>
<td><code>rpmLicenseType = "TYPE_OF_LICENSE"</code></td>
        <td>rpm パッケージのライセンスの種類を示します。</td>
</tr>

    
<tr>
<td><code>debPackageVersion = "DEB_VERSION"</code></td>
        <td>deb 固有のパッケージバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>のセクションを参照してください。</td>
</tr>

    
<tr>
<td><code>rpmPackageVersion = "RPM_VERSION"</code></td>
        <td>rpm 固有のパッケージバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>のセクションを参照してください。</td>
</tr>

    
<tr>
<td rowspan="15">macOS</td>
        <td><code>bundleID</code></td>
        <td>
            一意のアプリケーション識別子を指定します。英数字（<code>A-Z</code>、<code>a-z</code>、<code>0-9</code>）、ハイフン（<code>-</code>）、ピリオド（<code>.</code>）のみを含めることができます。リバース DNS 表記（<code>com.mycompany.myapp</code>）の使用が推奨されます。
        </td>
</tr>

    
<tr>
<td><code>packageName</code></td>
        <td>アプリケーションの名前。</td>
</tr>

    
<tr>
<td><code>dockName</code></td>
        <td>
            メニューバー、「&lt;App&gt; について」メニュー項目、および Dock に表示されるアプリケーションの名前。デフォルト値は <code>packageName</code> です。
        </td>
</tr>

    
<tr>
<td><code>minimumSystemVersion</code></td>
        <td>
            アプリケーションの実行に必要な最小の macOS バージョン。詳細については、
            <a href="https://developer.apple.com/documentation/bundleresources/information_property_list/lsminimumsystemversion">
                <code>LSMinimumSystemVersion</code></a> を参照してください。
        </td>
</tr>

    
<tr>
<td><code>signing</code>, <code>notarization</code>, <code>provisioningProfile</code>, <code>runtimeProvisioningProfile</code></td>
        <td>
            <a href="https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials/Signing_and_notarization_on_macOS">
               macOS 向けディストリビューションの署名と公証</a> チュートリアルを参照してください。
        </td>
</tr>

    
<tr>
<td><code>appStore = true</code></td>
        <td>Apple App Store 向けにアプリをビルドして署名するかどうかを指定します。少なくとも JDK 17 が必要です。</td>
</tr>

    
<tr>
<td><code>appCategory</code></td>
        <td>
            Apple App Store 向けのアプリのカテゴリ。App Store 向けにビルドする場合、デフォルト値は 
            <code>public.app-category.utilities</code> であり、それ以外の場合は <code>Unknown</code> です。
            有効なカテゴリのリストについては、
            <a href="https://developer.apple.com/documentation/bundleresources/information_property_list/lsapplicationcategorytype">
                <code>LSApplicationCategoryType</code>
            </a> を参照してください。
        </td>
</tr>

    
<tr>
<td><code>entitlementsFile.set(File("PATH_ENT"))</code></td>
        <td>
            署名時に使用されるエンタイトルメントを含むファイルへのパスを指定します。カスタムファイルを提供する場合は、Java アプリケーションに必要なエンタイトルメントを必ず追加してください。App Store 向けにビルドする際に使用されるデフォルトのファイルについては、
            <a href="https://github.com/openjdk/jdk/blob/master/src/jdk.jpackage/macosx/classes/jdk/jpackage/internal/resources/sandbox.plist">
                sandbox.plist</a> を参照してください。このデフォルトファイルは、JDK のバージョンによって異なる場合があることに注意してください。ファイルが指定されていない場合、プラグインは <code>jpackage</code> によって提供されるデフォルトのエンタイトルメントを使用します。詳細については、
            <a href="https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials/Signing_and_notarization_on_macOS">
               macOS 向けディストリビューションの署名と公証</a> チュートリアルを参照してください。
        </td>
</tr>

    
<tr>
<td><code>runtimeEntitlementsFile.set(File("PATH_R_ENT"))</code></td>
        <td>
            JVM ランタイムの署名時に使用されるエンタイトルメントを含むファイルへのパスを指定します。カスタムファイルを提供する場合は、Java アプリケーションに必要なエンタイトルメントを必ず追加してください。App Store 向けにビルドする際に使用されるデフォルトのファイルについては、
            <a href="https://github.com/openjdk/jdk/blob/master/src/jdk.jpackage/macosx/classes/jdk/jpackage/internal/resources/sandbox.plist">
                sandbox.plist</a> を参照してください。このデフォルトファイルは、JDK のバージョンによって異なる場合があることに注意してください。ファイルが指定されていない場合、プラグインは <code>jpackage</code> によって提供されるデフォルトのエンタイトルメントを使用します。詳細については、
            <a href="https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials/Signing_and_notarization_on_macOS">
               macOS 向けディストリビューションの署名と公証</a> チュートリアルを参照してください。
        </td>
</tr>

    
<tr>
<td><code>dmgPackageVersion = "DMG_VERSION"</code></td>
        <td>
            DMG 固有のパッケージバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>のセクションを参照してください。
        </td>
</tr>

    
<tr>
<td><code>pkgPackageVersion = "PKG_VERSION"</code></td>
        <td>
            PKG 固有のパッケージバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>のセクションを参照してください。
        </td>
</tr>

    
<tr>
<td><code>packageBuildVersion = "DMG_VERSION"</code></td>
        <td>
            パッケージビルドバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>のセクションを参照してください。
        </td>
</tr>

    
<tr>
<td><code>dmgPackageBuildVersion = "DMG_VERSION"</code></td>
        <td>
            DMG 固有のパッケージビルドバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>のセクションを参照してください。
        </td>
</tr>

    
<tr>
<td><code>pkgPackageBuildVersion = "PKG_VERSION"</code></td>
        <td>
            PKG 固有のパッケージビルドバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>のセクションを参照してください。
        </td>
</tr>

    
<tr>
<td><code>infoPlist</code></td>
        <td><a href="#information-property-list-on-macos">macOS 上の <code>Info.plist</code></a> セクションを参照してください。</td>
</tr>

        
<tr>
<td rowspan="7">Windows</td>
            <td><code>console = true</code></td>
            <td>アプリケーションにコンソールランチャーを追加します。</td>
</tr>

        
<tr>
<td><code>dirChooser = true</code></td>
            <td>インストール時にインストールパスをカスタマイズできるようにします。</td>
</tr>

        
<tr>
<td><code>perUserInstall = true</code></td>
            <td>ユーザーごとの単位（per-user）でアプリケーションをインストールできるようにします。</td>
</tr>

        
<tr>
<td><code>menuGroup = "start-menu-group"</code></td>
            <td>指定されたスタートメニューグループにアプリケーションを追加します。</td>
</tr>

        
<tr>
<td><code>upgradeUuid = "UUID"</code></td>
            <td>インストールされているバージョンよりも新しいバージョンがある場合に、ユーザーがインストーラーを介してアプリケーションを更新できるようにする一意の ID を指定します。値は単一のアプリケーションに対して一定である必要があります。詳細については、<a href="https://wixtoolset.org/documentation/manual/v3/howtos/general/generate_guids.html">GUID の生成方法</a>を参照してください。</td>
</tr>

        
<tr>
<td><code>msiPackageVersion = "MSI_VERSION"</code></td>
            <td>MSI 固有のパッケージバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>のセクションを参照してください。</td>
</tr>

        
<tr>
<td><code>exePackageVersion = "EXE_VERSION"</code></td>
            <td>EXE 固有のパッケージバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>のセクションを参照してください。</td>
</tr>

</table>

## macOS 固有の設定 {id="macos-specific-configuration"}

### macOS での署名と公証 {id="signing-and-notarization-on-macos"}

最新の macOS バージョンでは、インターネットからダウンロードした署名されていないアプリケーションを実行することは許可されていません。そのようなアプリケーションを実行しようとすると、「YourApp is damaged and can't be open. You should eject the disk image」（YourApp は壊れているため開けません。ディスクイメージを取り出す必要があります）というエラーが発生します。

アプリケーションの署名と公証（Notarization）を行う方法については、こちらの[チュートリアル](https://github.com/JetBrains/compose-multiplatform/blob/master/tutorials/Signing_and_notarization_on_macOS/README.md)を参照してください。

### macOS 上の Information Property List {id="information-property-list-on-macos"}

DSL は不可欠なプラットフォーム固有のカスタマイズをサポートしていますが、提供されている機能を超えるケースも存在します。
DSL で表現されていない `Info.plist` の値を指定する必要がある場合は、回避策として未加工の XML スニペットを含めることができます。この XML は、アプリケーションの `Info.plist` に追加されます。

#### 例: ディープリンク {id="example-deep-linking"}

1. `build.gradle.kts` ファイルでカスタム URL スキームを定義します：

    ``` kotlin
    compose.desktop {
      application {
          mainClass = "MainKt"
          nativeDistributions {
              targetFormats(TargetFormat.Dmg)
              packageName = "Deep Linking Example App"
              macOS {
                  bundleID = "org.jetbrains.compose.examples.deeplinking"
                  infoPlist {
                      extraKeysRawXml = macExtraPlistKeys
                  }
              }
          }
      }
    }
    
    val macExtraPlistKeys: String
      get() = """
        <key>CFBundleURLTypes</key>
        <array>
          <dict>
            <key>CFBundleURLName</key>
            <string>Example deep link</string>
            <key>CFBundleURLSchemes</key>
            <array>
              <string>compose</string>
            </array>
          </dict>
        </array>
      """
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title="infoPlist { extraKeysRawXml = macExtraPlistKeys"}

2. `src/main/main.kt` ファイルで `java.awt.Desktop` クラスを使用して URI ハンドラーを設定します：

    ``` kotlin 
    import androidx.compose.material.MaterialTheme
    import androidx.compose.material.Text
    import androidx.compose.runtime.getValue
    import androidx.compose.runtime.mutableStateOf
    import androidx.compose.runtime.setValue
    import androidx.compose.ui.window.singleWindowApplication
    import java.awt.Desktop
    
    fun main() {
      var text by mutableStateOf("Hello, World!")
    
      try {
          Desktop.getDesktop().setOpenURIHandler { event ->
              text = "Open URI: " + event.uri
          }
      } catch (e: UnsupportedOperationException) {
          println("setOpenURIHandler is unsupported")
      }
    
      singleWindowApplication {
          MaterialTheme {
              Text(text)
          }
      }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title="Desktop.getDesktop().setOpenURIHandler { event ->"}

3. `runDistributable` タスクを実行します：`./gradlew runDistributable`

その結果、`compose://foo/bar` のようなリンクがブラウザからアプリケーションにリダイレクトされるようになります。

## 最小化と難読化 {id="minification-and-obfuscation"}

Compose Multiplatform Gradle プラグインには、[ProGuard](https://www.guardsquare.com/proguard) のサポートが組み込まれています。
ProGuard は、コードの最小化（縮小）と難読化のための[オープンソースツール](https://github.com/Guardsquare/proguard)です。

各*デフォルト*のパッケージ化タスク（ProGuard なし）に対して、Gradle プラグインは*リリース*タスク（ProGuard あり）を提供します：

<table>
  
<tr>
<td width="400">Gradle タスク</td>
    <td>説明</td>
</tr>

  
<tr>
<td>
        <p>デフォルト: <code>createDistributable</code></p>
        <p>リリース: <code>createReleaseDistributable</code></p>
    </td>
    <td>バンドルされた JDK とリソースを含むアプリケーションイメージを作成します。</td>
</tr>

  
<tr>
<td>
        <p>デフォルト: <code>runDistributable</code></p>
        <p>リリース: <code>runReleaseDistributable</code></p>
    </td>
    <td>バンドルされた JDK とリソースを含むアプリケーションイメージを実行します。</td>
</tr>

  
<tr>
<td>
        <p>デフォルト: <code>run</code></p>
        <p>リリース: <code>runRelease</code></p>
    </td>
    <td>Gradle JDK を使用して、パッケージ化されていないアプリケーション <code>.jar</code> を実行します。</td>
</tr>

  
<tr>
<td>
        <p>デフォルト: <code>package&lt;FORMAT_NAME&gt;</code></p>
        <p>リリース: <code>packageRelease&lt;FORMAT_NAME&gt;</code></p>
    </td>
    <td>アプリケーションイメージを <code>&lt;FORMAT_NAME&gt;</code> ファイルにパッケージ化します。</td>
</tr>

  
<tr>
<td>
        <p>デフォルト: <code>packageDistributionForCurrentOS</code></p>
        <p>リリース: <code>packageReleaseDistributionForCurrentOS</code></p>
    </td>
    <td>アプリケーションイメージを現在の OS と互換性のある形式にパッケージ化します。</td>
</tr>

  
<tr>
<td>
        <p>デフォルト: <code>packageUberJarForCurrentOS</code></p>
        <p>リリース: <code>packageReleaseUberJarForCurrentOS</code></p>
    </td>
    <td>アプリケーションイメージを uber（fat）`.jar` にパッケージ化します。</td>
</tr>

  
<tr>
<td>
        <p>デフォルト: <code>notarize&lt;FORMAT_NAME&gt;</code></p>
        <p>リリース: <code>notarizeRelease&lt;FORMAT_NAME&gt;</code></p>
    </td>
    <td>公証のために <code>&lt;FORMAT_NAME&gt;</code> アプリケーションイメージをアップロードします（macOS のみ）。</td>
</tr>

  
<tr>
<td>
        <p>デフォルト: <code>checkNotarizationStatus</code></p>
        <p>リリース: <code>checkReleaseNotarizationStatus</code></p>
    </td>
    <td>公証が成功したかどうかを確認します（macOS のみ）。</td>
</tr>

</table>

デフォルトの設定では、事前に定義されたいくつかの ProGuard ルールが有効になっています：

* アプリケーションイメージが最小化されます（未使用のクラスが削除されます）。
* `compose.desktop.application.mainClass` がエントリポイントとして使用されます。
* Compose ランタイムが正常に機能し続けることを保証するために、いくつかの `keep` ルールが含まれています。

ほとんどの場合、最小化されたアプリケーションを生成するために追加の設定は必要ありません。
ただし、ProGuard は、クラスがリフレクション経由でアクセスされる場合など、バイトコード内の特定の使用状況を追跡できない場合があります。
ProGuard の処理後にのみ発生する問題が発生した場合は、カスタムルールの追加が必要になることがあります。

以下のオプションを使用して、`buildTypes.release.proguard` ブロック内の Gradle DSL で ProGuard を設定できます：

* `configurationFiles`: カスタムの ProGuard 設定ファイルを指定します。
    ```kotlin
    compose.desktop {
        application {
            buildTypes.release.proguard {
                configurationFiles.from(project.file("compose-desktop.pro"))
            }
        }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title='configurationFiles.from(project.file("compose-desktop.pro"))'}

* `obfuscate`: コードの難読化を有効にします。難読化はデフォルトで無効になっています。
    ```kotlin
    compose.desktop {
        application {
            buildTypes.release.proguard {
                obfuscate.set(true)
            }
        }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title="obfuscate.set(true)"}

* `optimize`: ProGuard の最適化を制御します。最適化はデフォルトで有効になっています。
    ```kotlin
    compose.desktop {
        application {
            buildTypes.release.proguard {
                optimize.set(false)
            }
        }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title="optimize.set(false)"}

* `joinOutputJars`: 単一の uber-JAR を生成します。デフォルトでは、ProGuard は入力 `.jar` ごとに個別の `.jar` ファイルを生成します。
    ```kotlin
    compose.desktop {
        application {
            buildTypes.release.proguard {
                joinOutputJars.set(true)
            }
        }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title="joinOutputJars.set(true)"}

* `version`: 特定の ProGuard バージョンを設定します。JDK 25 には少なくとも ProGuard 7.8.0 が必要です。これは Compose Multiplatform 1.12.0 以降のデフォルトです。
  Compose Multiplatform の以前のバージョンを使用しており、JDK 25 でビルドする場合は、このプロパティを明示的に `7.8.0` に設定してください：
    ```kotlin
    compose.desktop {
        application {
            buildTypes.release.proguard {
                version.set("7.8.0")
            }
        }
    }
    ```
    {initial-collapse-state="collapsed" collapsible="true" collapsed-title='version.set("7.8.0")'}

ProGuard のルールと設定オプションの完全なリストについては、Guardsquare の [ProGuard マニュアル](https://www.guardsquare.com/manual/configuration/usage)を参照してください。

## 次のステップ {id="what-s-next"}

[デスクトップコンポーネント](https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials#desktop)に関するチュートリアルをご覧ください。