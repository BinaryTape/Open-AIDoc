[//]: # (title: ネイティブディストリビューション)

ここでは、ネイティブディストリビューションについて学びます。サポートされているすべてのシステム向けのインストーラーとパッケージの作成方法、およびディストリビューションと同じ設定でローカルでアプリケーションを実行する方法について説明します。

以下のトピックの詳細については、この先をお読みください。

* [Compose Multiplatform Gradleプラグインとは](#gradle-plugin)
* アプリケーションをローカルで実行するなどの[基本的なタスクの詳細](#basic-tasks)、および縮小（Minification）や難読化（Obfuscation）などの[高度なタスク](#minification-and-obfuscation)
* [JDKモジュールを含める方法](#including-jdk-modules)と`ClassNotFoundException`への対処法
* AppCDSまたはAOTを使用して[デスクトップの起動時間を改善する方法](#improving-startup-time-with-appcds-and-aot)
* [ディストリビューションプロパティを指定する方法](#specifying-distribution-properties): パッケージバージョン、JDKバージョン、出力ディレクトリ、ランチャープロパティ、およびメタデータ
* リソースライブラリ、JVMリソース読み込み、またはパッケージ化されたアプリケーションへのファイル追加を使用した[リソースの管理方法](#managing-resources)
* Gradleソースセット、Kotlin JVMターゲット、または手動を使用した[ソースセットのカスタマイズ方法](#custom-source-sets)
* 各OS用の[アプリケーションアイコンを指定する方法](#application-icon)
* LinuxでのパッケージメンテナーのメールアドレスやmacOSでのApple App Store用アプリアプリカテゴリなどの[プラットフォーム固有のオプション](#platform-specific-options)
* [macOS固有の設定](#macos-specific-configuration): 署名、公証（Notarization）、および`Info.plist`

## Gradleプラグイン {id="gradle-plugin"}

このガイドでは主に、Compose Multiplatform Gradleプラグインを使用したComposeアプリケーションのパッケージ化に焦点を当てています。
`org.jetbrains.compose`プラグインは、基本的なパッケージ化、難読化、およびmacOSのコード署名用のタスクを提供します。

このプラグインは、`jpackage`を使用してアプリケーションをネイティブディストリビューションにパッケージ化し、ローカルでアプリケーションを実行するプロセスを簡素化します。
配布可能なアプリケーションは、必要なすべてのJavaランタイムコンポーネントを含む自己完結型のインストール可能なバイナリであり、ターゲットシステムにJDKがインストールされている必要はありません。

パッケージサイズを最小限に抑えるため、Gradleプラグインは[jlink](https://openjdk.org/jeps/282)ツールを使用して、配布可能なパッケージに必要なJavaモジュールのみをバンドルします。
ただし、必要なモジュールを指定するには、Gradleプラグインを設定する必要があります。
詳細については、[JDKモジュールを含める](#including-jdk-modules)セクションを参照してください。

別の方法として、JetBrainsによって開発されていない外部ツールである[Conveyor](https://www.hydraulic.software)を使用することもできます。
Conveyorはオンラインアップデート、クロスビルド、その他のさまざまな機能をサポートしていますが、オープンソース以外のプロジェクトでは[ライセンス](https://hydraulic.software/pricing.html)が必要です。
詳細については、[Conveyorのドキュメント](https://conveyor.hydraulic.dev/latest/tutorial/hare/jvm)を参照してください。

## 基本的なタスク {id="basic-tasks"}

Compose Multiplatform Gradleプラグインにおける基本的な設定可能単位は`application`です（非推奨となった[Gradle application](https://docs.gradle.org/current/userguide/application_plugin.html)プラグインと混同しないでください）。

`application` DSLメソッドは、一連の最終バイナリに対する共通の設定を定義します。つまり、ファイルのコレクションをJDKディストリビューションと一緒に、さまざまな形式の圧縮バイナリインストーラーのセットにパックすることができます。

サポートされているオペレーティングシステムでは、以下の形式を使用できます。

* **macOS**: `.dmg` (`TargetFormat.Dmg`)、`.pkg` (`TargetFormat.Pkg`)
* **Windows**: `.exe` (`TargetFormat.Exe`)、`.msi` (`TargetFormat.Msi`)
* **Linux**: `.deb` (`TargetFormat.Deb`)、`.rpm` (`TargetFormat.Rpm`)

以下は、基本的なデスクトップ設定を含む`build.gradle.kts`ファイルの例です。

```kotlin
import org.jetbrains.compose.desktop.application.dsl.TargetFormat

plugins {
    kotlin("jvm")
    id("org.jetbrains.compose")
}

dependencies {
    implementation("org.jetbrains.compose.ui:ui:%org.jetbrains.compose%")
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

プロジェクトをビルドすると、プラグインは以下のタスクを作成します。

<table>
    
<tr>
<td>Gradleタスク</td>
        <td>説明</td>
</tr>

    
<tr>
<td><code>package&lt;FormatName&gt;</code></td> 
        <td>アプリケーションを対応する<code>FormatName</code>バイナリにパッケージ化します。現在クロスコンパイルはサポートされていないため、特定の形式は対応する互換性のあるOSを使用してのみビルドできます。
            例えば、<code>.dmg</code>バイナリをビルドするには、macOSで<code>packageDmg</code>タスクを実行する必要があります。
            現在のOSと互換性のないタスクは、デフォルトでスキップされます。</td>
</tr>

    
<tr>
<td><code>packageDistributionForCurrentOS</code></td>
        <td>アプリケーションのすべてのパッケージタスクを集約します。これは<a href="https://docs.gradle.org/current/userguide/more_about_tasks.html#sec:task_categories">ライフサイクルタスク</a>です。</td>
</tr>

    
<tr>
<td><code>packageUberJarForCurrentOS</code></td>
        <td>現在のオペレーティングシステム用のすべての依存関係を含む単一のJARファイルを作成します。
            コードが直接使用する各Composeモジュール（<code>org.jetbrains.compose.ui:ui</code>など）には<code>implementation</code>を使用します。
            実行時にのみ必要な依存関係には<code>runtimeOnly</code>を使用します。</td>
</tr>

    
<tr>
<td><code>run</code></td>
        <td><code>mainClass</code>で指定されたエントリポイントからローカルでアプリケーションを実行します。<code>run</code>タスクは、完全なランタイムを使用してパッケージ化されていないJVMアプリケーションを起動します。
        このアプローチは、最小化されたランタイムを持つコンパクトなバイナリイメージを作成するよりも高速でデバッグが容易です。
        最終的なバイナリイメージを実行するには、代わりに<code>runDistributable</code>タスクを使用してください。</td>
</tr>

    
<tr>
<td><code>createDistributable</code></td>
        <td>インストーラーを作成せずに、最終的なアプリケーションイメージを作成します。</td>
</tr>

    
<tr>
<td><code>runDistributable</code></td>
        <td>事前パッケージ化されたアプリケーションイメージを実行します。</td>
</tr>

</table>

利用可能なすべてのタスクはGradleツールウィンドウに一覧表示されます。タスクを実行すると、Gradleは`${project.buildDir}/compose/binaries`ディレクトリに出力バイナリを生成します。

## JDKモジュールを含める {id="including-jdk-modules"}

配布可能なサイズを小さくするため、Gradleプラグインは[jlink](https://openjdk.org/jeps/282)を使用して、必要なJDKモジュールのみをバンドルします。

現時点では、Gradleプラグインは必要なJDKモジュールを自動的に判別しません。これによりコンパイルエラーが発生することはありませんが、必要なモジュールを提供しないと、実行時に`ClassNotFoundException`が発生する可能性があります。

パッケージ化されたアプリケーションまたは`runDistributable`タスクの実行時に`ClassNotFoundException`が発生した場合は、`modules` DSLメソッドを使用して追加のJDKモジュールを含めることができます。

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            modules("java.sql")
            // または: includeAllModules = true
        }
    }
}
```

必要なモジュールを手動で指定するか、`suggestModules`を実行することができます。`suggestModules`タスクは、[jdeps](https://docs.oracle.com/javase/9/tools/jdeps.htm)静的解析ツールを使用して、不足している可能性のあるモジュールを特定します。
ツールの出力は不完全であるか、不要なモジュールがリストされる場合があることに注意してください。

配布可能ファイルのサイズが重要な要素ではなく無視できる場合は、`includeAllModules` DSLプロパティを使用してすべてのランタイムモジュールを含めることを選択できます。

## AppCDSとAOTによる起動時間の改善 {id="improving-startup-time-with-appcds-and-aot"}

[Application Class-Data Sharing (AppCDS)](https://openjdk.org/jeps/310)または[事前（AOT: ahead-of-time）キャッシュ](https://openjdk.org/jeps/514)を使用することで、デスクトップアプリケーションの起動時間を改善できます。
ベンチマーク結果については、[Compose Multiplatform 1.13.0リリースノート](whats-new-compose-113.md#faster-desktop-startup-with-appcds-or-aot)を参照してください。

### モードの選択 {id="choose-a-mode"}

初回の起動から高速化が必要かどうか、および[パッケージ化に使用されるJDK](#jdk-version)のバージョンに基づいてモードを選択します。

| モード           | 最小JDK | 説明                                                                        | アーカイブとパッケージ化                                                     |
|------------------|-------------|-----------------------------------------------------------------------------|------------------------------------------------------------------------------|
| `None`           | —           | デフォルトの動作。AppCDSやAOTによる最適化はありません。                     | —                                                                            |
| `AppCdsAuto`     | 19          | 初回起動が遅くなる可能性がありますが、それ以降の起動は高速になります。     | 初回終了時の処理時間が長くなり、その間にアーカイブを作成します。トレーニング実行は不要です。 |
| `AppCdsPrebuild` | 21          | 初回起動から高速化されます。                                                | トレーニング実行が必要で、アプリケーションアーカイブがパッケージに含まれます。 |
| `AotPrebuild`    | 25          | 初回起動から高速化され、リンクとJITウォームアップも向上します。              | トレーニング実行が必要で、アプリケーションキャッシュがパッケージに含まれます。   |

`None`以外のすべてのモードでは、アプリケーションの起動を高速化する追加データが含まれるため、配布可能ファイルのサイズが増加します。

### 起動の最適化を設定する {id="configure-startup-optimization"}

モードを選択したら、`build.gradle.kts`ファイル内の`application {}`ブロックの内部に、特定のビルドタイプ用の`aot {}`ブロックを追加します。
以下の例では、`AotPrebuild`モードを設定しています。

```kotlin
import org.jetbrains.compose.desktop.application.dsl.AotMode

compose.desktop {
    application {
        buildTypes.release.aot {
            mode = AotMode.AotPrebuild
            // AOTログを有効化
            logging = true
        }
    }
}
```

### トレーニング実行の準備 {id="prepare-a-training-run"}

`AppCdsPrebuild`および`AotPrebuild`では、Gradleプラグインがパッケージ化中にアプリケーションを起動してアーカイブを作成します。この起動がトレーニング実行（training run）です。アプリケーションが終了した後にパッケージ化が続行されます。

CI/CDパイプラインの一部としてアプリケーションをパッケージ化する場合、ビルド環境はトレーニング実行のためのグラフィカル環境を提供する必要があります。

トレーニング実行中は、アプリケーションの初期ウィンドウが表示されるまで待ちます。
特定の機能の初回使用時も最適化するには、対応する画面を開くか、それらの機能を使用してください。
その後、アプリケーションを閉じます。アーカイブには、トレーニング実行中に使用されたクラスが含まれます。

自動ビルドの場合は、初期ウィンドウが表示されるまで待機し、トレーニング実行でカバーしたい追加のアクションを実行してから、自動的に終了するようにアプリケーションを設定します。
プラグインは`compose.aot.training-run`システムプロパティを`true`に設定するため、アプリケーションはこの実行を識別できます。

以下の例では、Composeアプリケーションのエントリポイントでこのプロパティをチェックし、トレーニング実行中には10秒の遅延後に終了します。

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

10秒の遅延は、アプリケーションが読み込まれる時間を確保するための一例です。
信頼性の高い自動ビルドを行うには、`exitApplication()`を呼び出す前に、初期ウィンドウが表示され、追加のアクションが完了したというシグナルを待つようにしてください。

## ディストリビューションプロパティの指定 {id="specifying-distribution-properties"}

### パッケージバージョン {id="package-version"}

ネイティブディストリビューションパッケージには、特定のパッケージバージョンが必要です。
パッケージバージョンを指定するには、以下のDSLプロパティを使用できます（優先度の高い順にリストされています）。

* `nativeDistributions.<os>.<packageFormat>PackageVersion`: 単一のパッケージ形式のバージョンを指定します。
* `nativeDistributions.<os>.packageVersion`: 単一のターゲットOSのバージョンを指定します。
* `nativeDistributions.packageVersion`: すべてのパッケージのバージョンを指定します。

macOSでは、以下のDSLプロパティを使用してビルドバージョンを指定することもできます（こちらも優先度の高い順にリストされています）。

* `nativeDistributions.macOS.<packageFormat>PackageBuildVersion`: 単一のパッケージ形式のビルドバージョンを指定します。
* `nativeDistributions.macOS.packageBuildVersion`: すべてのmacOSパッケージのビルドバージョンを指定します。

ビルドバージョンを指定しない場合、Gradleは代わりにパッケージバージョンを使用します。macOSでのバージョニングの詳細については、[`CFBundleShortVersionString`](https://developer.apple.com/documentation/bundleresources/information_property_list/cfbundleshortversionstring)および[`CFBundleVersion`](https://developer.apple.com/documentation/bundleresources/information_property_list/cfbundleversion)のドキュメントを参照してください。

以下は、優先順位に従ってパッケージバージョンを指定するためのテンプレートです。

```kotlin
compose.desktop {
    application {
        nativeDistributions {
            // すべてのパッケージのバージョン
            packageVersion = "..." 
          
            macOS {
              // すべてのmacOSパッケージのバージョン
              packageVersion = "..."
              // dmgパッケージのみのバージョン
              dmgPackageVersion = "..." 
              // pkgパッケージのみのバージョン
              pkgPackageVersion = "..." 
              
              // すべてのmacOSパッケージのビルドバージョン
              packageBuildVersion = "..."
              // dmgパッケージのみのビルドバージョン
              dmgPackageBuildVersion = "..." 
              // pkgパッケージのみのビルドバージョン
              pkgPackageBuildVersion = "..." 
            }
            windows {
              // すべてのWindowsパッケージのバージョン
              packageVersion = "..."  
              // msiパッケージのみのバージョン
              msiPackageVersion = "..."
              // exeパッケージのみのバージョン
              exePackageVersion = "..." 
            }
            linux {
              // すべてのLinuxパッケージのバージョン
              packageVersion = "..."
              // debパッケージのみのバージョン
              debPackageVersion = "..."
              // rpmパッケージのみのバージョン
              rpmPackageVersion = "..."
            }
        }
    }
}
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="compose.desktop { application { nativeDistributions { packageVersion ="}

パッケージバージョンを定義するには、次のルールに従ってください。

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
                <li><code>MAJOR</code>は非負の整数</li>
                <li><code>MINOR</code>はオプションの非負の整数</li>
                <li><code>PATCH</code>はオプションの非負の整数</li>
            </ul>
        </td>
</tr>

    
<tr>
<td><code>msi</code>, <code>exe</code></td>
        <td><code>MAJOR.MINOR.BUILD</code></td>
        <td>
            <ul>
                <li><code>MAJOR</code>は255を最大値とする非負の整数</li>
                <li><code>MINOR</code>は255を最大値とする非負の整数</li>
                <li><code>BUILD</code>は65535を最大値とする非負の整数</li>
            </ul>
        </td>
</tr>

    
<tr>
<td><code>deb</code></td>
        <td><code>[EPOCH:]UPSTREAM_VERSION[-DEBIAN_REVISION]</code></td>
        <td>
            <ul>
                <li><code>EPOCH</code>はオプションの非負の整数</li>
                <li><code>UPSTREAM_VERSION</code>:
                    <ul>
                        <li>英数字および<code>.</code>、<code>+</code>、<code>-</code>、<code>~</code>文字のみを含むことができます</li>
                        <li>数字で始まる必要があります</li>
                    </ul>
                </li>
                <li><code>DEBIAN_REVISION</code>:
                    <ul>
                        <li>オプション</li>
                        <li>英数字および<code>.</code>、<code>+</code>、<code>~</code>文字のみを含むことができます</li>
                    </ul>
                </li>
            </ul>
            詳細については、<a href="https://www.debian.org/doc/debian-policy/ch-controlfields.html#version">Debianのドキュメント</a>を参照してください。
        </td>
</tr>

    
<tr>
<td><code>rpm</code></td>
        <td>任意の形式</td>
        <td>バージョンに<code>-</code>（ハイフン）文字を含めることはできません。</td>
</tr>

</table>

### JDKバージョン {id="jdk-version"}

このプラグインは`jpackage`を使用しますが、これには[JDK 17](https://openjdk.java.net/projects/jdk/17/)以上のJDKバージョンが必要です。
JDKバージョンを指定する際は、以下の要件の少なくとも1つを満たしていることを確認してください。

* `JAVA_HOME`環境変数が互換性のあるJDKバージョンを指していること。
* `javaHome`プロパティがDSL経由で設定されていること。

  ```kotlin
  compose.desktop {
      application {
          javaHome = System.getenv("JDK_17")
      }
  }
  ```

### 出力ディレクトリ {id="output-directory"}

ネイティブディストリビューションにカスタム出力ディレクトリを使用するには、以下のように`outputBaseDir`プロパティを設定します。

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

アプリケーションの起動プロセスをカスタマイズするには、以下のプロパティを設定できます。

<table>
  
<tr>
<td>プロパティ</td>
    <td>説明</td>
</tr>

  
<tr>
<td><code>mainClass</code></td>
    <td><code>main</code>メソッドを含むクラスの完全修飾名。</td>
</tr>

  
<tr>
<td><code>args</code></td>
    <td>アプリケーションの<code>main</code>メソッドへの引数。</td>
</tr>

  
<tr>
<td><code>jvmArgs</code></td>
    <td>アプリケーションのJVMへの引数。</td>
</tr>

</table>

設定例を以下に示します。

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

`nativeDistributions` DSLブロック内で、以下のプロパティを設定できます。

<table>
  
<tr>
<td>プロパティ</td>
    <td>説明</td>
    <td>デフォルト値</td>
</tr>

  
<tr>
<td><code>packageName</code></td>
    <td>アプリケーションの名前。</td>
    <td>Gradleプロジェクトの<a href="https://docs.gradle.org/current/javadoc/org/gradle/api/Project.html#getName--">名前</a></td>
</tr>

  
<tr>
<td><code>packageVersion</code></td>
    <td>アプリケーションのバージョン。</td>
    <td>Gradleプロジェクトの<a href="https://docs.gradle.org/current/javadoc/org/gradle/api/Project.html#getVersion--">バージョン</a></td>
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

設定例を以下に示します。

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

リソースのパッケージ化と読み込みには、Compose MultiplatformリソースライブラリやJVMリソース読み込みを使用するか、パッケージ化されたアプリケーションにファイルを追加することができます。

### リソースライブラリ {id="resources-library"}

プロジェクトのリソースを設定する最も簡単な方法は、リソースライブラリを使用することです。
リソースライブラリを使用すると、サポートされているすべてのプラットフォーム間で共通コードからリソースにアクセスできます。
詳細については、[マルチプラットフォームリソース](compose-multiplatform-resources.md)を参照してください。

### JVMリソース読み込み {id="jvm-resource-loading"}

デスクトップ向けのCompose MultiplatformはJVMプラットフォーム上で動作するため、`java.lang.Class` APIを使用して`.jar`ファイルからリソースを読み込むことができます。`src/main/resources`ディレクトリ内のファイルには、[`Class::getResource`](https://docs.oracle.com/en/java/javase/15/docs/api/java.base/java/lang/Class.html#getResource(java.lang.String))または[`Class::getResourceAsStream`](https://docs.oracle.com/en/java/javase/15/docs/api/java.base/java/lang/Class.html#getResourceAsStream(java.lang.String))を介してアクセスできます。

### パッケージ化されたアプリケーションへのファイルの追加 {id="adding-files-to-packaged-application"}

ターゲット固有のアセットがあり、macOSパッケージにはファイルを含めるがWindowsパッケージには含めないようにする必要がある場合など、`.jar`ファイルからリソースを読み込むことが実用的でないシナリオもあります。

このような場合は、インストールディレクトリに追加のリソースファイルを含めるようにGradleプラグインを設定できます。
次のようにDSLを使用してルートリソースディレクトリを指定します。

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

上記の例では、ルートリソースディレクトリは`<PROJECT_DIR>/resources`として定義されています。

Gradleプラグインは、リソースのサブディレクトリから以下のようにファイルを含めます。

1. **共通リソース:**
`<RESOURCES_ROOT_DIR>/common`にあるファイルは、ターゲットOSやアーキテクチャに関係なく、すべてのパッケージに含まれます。

2. **OS固有のリソース:**
`<RESOURCES_ROOT_DIR>/<OS_NAME>`にあるファイルは、特定のオペレーティングシステム向けにビルドされたパッケージにのみ含まれます。
`<OS_NAME>`の有効な値は、`windows`、`macos`、`linux`です。

3. **OSおよびアーキテクチャ固有のリソース:**
`<RESOURCES_ROOT_DIR>/<OS_NAME>-<ARCH_NAME>`にあるファイルは、オペレーティングシステムとCPUアーキテクチャの特定の組み合わせ向けにビルドされたパッケージにのみ含まれます。
`<ARCH_NAME>`の有効な値は、`x64`と`arm64`です。
例えば、`<RESOURCES_ROOT_DIR>/macos-arm64`にあるファイルは、AppleシリコンMac向けのパッケージにのみ含まれます。

含まれているリソースには、`compose.application.resources.dir`システムプロパティを使用してアクセスできます。

```kotlin
import java.io.File

val resourcesDir = File(System.getProperty("compose.application.resources.dir"))

fun main() {
    println(resourcesDir.resolve("resource.txt").readText())
}
```

## カスタムソースセット {id="custom-source-sets"}

`org.jetbrains.kotlin.jvm`または`org.jetbrains.kotlin.multiplatform`プラグインを使用している場合は、デフォルト設定を利用できます。

* `org.jetbrains.kotlin.jvm`を使用した設定には、`main` [ソースセット](https://docs.gradle.org/current/userguide/java_plugin.html#source_sets)のコンテンツが含まれます。
* `org.jetbrains.kotlin.multiplatform`を使用した設定には、単一の[JVMターゲット](multiplatform-dsl-reference.md#targets)のコンテンツが含まれます。
  複数のJVMターゲットを定義した場合、デフォルト設定は無効になります。この場合は、プラグインを手動で設定するか、単一のターゲットを指定する必要があります（下記参照）。

デフォルト設定が曖昧または不十分な場合は、いくつかの方法でカスタマイズできます。

Gradleの[ソースセット](https://docs.gradle.org/current/userguide/java_plugin.html#source_sets)を使用する場合:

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

Kotlinの[JVMターゲット](multiplatform-dsl-reference.md#targets)を使用する場合:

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

手動設定の場合:

* デフォルト設定を無効にするには`disableDefaultConfiguration`を使用します。
* 含めるファイルを指定するには`fromFiles`を使用します。
* メインクラスを含む`.jar`ファイルを指すように`mainJar`ファイルプロパティを指定します。
* すべてのプラグインタスクにタスク依存関係を追加するには`dependsOn`を使用します。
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

アプリのアイコンが、以下のOS固有の形式で利用可能であることを確認してください。

* macOS用: `.icns`
* Windows用: `.ico`
* Linux用: `.png`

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

プラットフォーム固有の設定は、対応するDSLブロックを使用して構成できます。

``` kotlin
compose.desktop {
    application {
        nativeDistributions {
            macOS {
                // macOS用オプション
            }
            windows {
                // Windows用オプション
            }
            linux {
                // Linux用オプション
            }
        }
    }
}
```

以下の表は、サポートされているすべてのプラットフォーム固有のオプションを示しています。ドキュメント化されていないプロパティの使用は**推奨されません**。

<table>
    
<tr>
<td>プラットフォーム</td>
        <td>オプション</td>
        <td width="500">説明</td>
</tr>

    
<tr>
<td rowspan="3">すべてのプラットフォーム</td>
        <td><code>iconFile.set(File("PATH_TO_ICON"))</code></td>
        <td>アプリケーションのプラットフォーム固有のアイコンへのパスを指定します。詳細については、<a href="#application-icon">アプリケーションアイコン</a>セクションを参照してください。</td>
</tr>

    
<tr>
<td><code>packageVersion = "1.0.0"</code></td>
        <td>プラットフォーム固有のパッケージバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>セクションを参照してください。</td>
</tr>

    
<tr>
<td><code>installationPath = "PATH_TO_INST_DIR"</code></td>
        <td>デフォルトのインストールディレクトリへの絶対パスまたは相対パスを指定します。
            Windowsでは、<code>dirChooser = true</code>を使用してインストール中にパスのカスタマイズを有効にすることもできます。</td>
</tr>

    
<tr>
<td rowspan="8">Linux</td>
        <td><code>packageName = "custom-package-name"</code></td>
        <td>デフォルトのアプリケーション名をオーバーライドします。</td>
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
        <td>rpmパッケージのリリース値、またはdebパッケージのリビジョン値を設定します。</td>
</tr>

    
<tr>
<td><code>appCategory = "CATEGORY"</code></td>
        <td>rpmパッケージのグループ値、またはdebパッケージのセクション値を割り当てます。</td>
</tr>

    
<tr>
<td><code>rpmLicenseType = "TYPE_OF_LICENSE"</code></td>
        <td>rpmパッケージのライセンスの種類を示します。</td>
</tr>

    
<tr>
<td><code>debPackageVersion = "DEB_VERSION"</code></td>
        <td>deb固有のパッケージバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>セクションを参照してください。</td>
</tr>

    
<tr>
<td><code>rpmPackageVersion = "RPM_VERSION"</code></td>
        <td>rpm固有のパッケージバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>セクションを参照してください。</td>
</tr>

    
<tr>
<td rowspan="15">macOS</td>
        <td><code>bundleID</code></td>
        <td>
            英数字（<code>A-Z</code>、<code>a-z</code>、<code>0-9</code>）、ハイフン（<code>-</code>）、ピリオド（<code>.</code>）のみを含むことができる、一意のアプリケーション識別子を指定します。逆DNS表記（<code>com.mycompany.myapp</code>）を使用することをお勧めします。
        </td>
</tr>

    
<tr>
<td><code>packageName</code></td>
        <td>アプリケーションの名前。</td>
</tr>

    
<tr>
<td><code>dockName</code></td>
        <td>
            メニューバー、「&lt;App&gt; について」メニュー項目、およびDockに表示されるアプリケーションの名前。デフォルト値は<code>packageName</code>です。
        </td>
</tr>

    
<tr>
<td><code>minimumSystemVersion</code></td>
        <td>
            アプリケーションの実行に必要な最小macOSバージョン。詳細については、
            <a href="https://developer.apple.com/documentation/bundleresources/information_property_list/lsminimumsystemversion">
                <code>LSMinimumSystemVersion</code></a>を参照してください。
        </td>
</tr>

    
<tr>
<td><code>signing</code>, <code>notarization</code>, <code>provisioningProfile</code>, <code>runtimeProvisioningProfile</code></td>
        <td>
            <a href="https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials/Signing_and_notarization_on_macOS">
               macOS向けディストリビューションの署名と公証</a>のチュートリアルを参照してください。
        </td>
</tr>

    
<tr>
<td><code>appStore = true</code></td>
        <td>Apple App Store向けにアプリをビルドして署名するかどうかを指定します。JDK 17以上が必要です。</td>
</tr>

    
<tr>
<td><code>appCategory</code></td>
        <td>
            Apple App Store用のアプリのカテゴリ。App Store向けにビルドする場合、デフォルト値は<code>public.app-category.utilities</code>で、それ以外の場合は<code>Unknown</code>です。
            有効なカテゴリのリストについては、
            <a href="https://developer.apple.com/documentation/bundleresources/information_property_list/lsapplicationcategorytype">
                <code>LSApplicationCategoryType</code>
            </a>を参照してください。
        </td>
</tr>

    
<tr>
<td><code>entitlementsFile.set(File("PATH_ENT"))</code></td>
        <td>
            署名時に使用されるエンタイトルメントを含むファイルへのパスを指定します。カスタムファイルを提供する場合は、Javaアプリケーションに必要なエンタイトルメントを必ず追加してください。App Store向けにビルドする際に使用されるデフォルトファイルについては、
            <a href="https://github.com/openjdk/jdk/blob/master/src/jdk.jpackage/macosx/classes/jdk/jpackage/internal/resources/sandbox.plist">
                sandbox.plist</a>を参照してください。このデフォルトファイルはJDKのバージョンによって異なる場合があることに注意してください。ファイルが指定されていない場合、プラグインは<code>jpackage</code>によって提供されるデフォルトのエンタイトルメントを使用します。詳細については、
            <a href="https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials/Signing_and_notarization_on_macOS">
               macOS向けディストリビューションの署名と公証</a>のチュートリアルを参照してください。
        </td>
</tr>

    
<tr>
<td><code>runtimeEntitlementsFile.set(File("PATH_R_ENT"))</code></td>
        <td>
            JVMランタイムの署名時に使用されるエンタイトルメントを含むファイルへのパスを指定します。カスタムファイルを提供する場合は、Javaアプリケーションに必要なエンタイトルメントを必ず追加してください。App Store向けにビルドする際に使用されるデフォルトファイルについては、
            <a href="https://github.com/openjdk/jdk/blob/master/src/jdk.jpackage/macosx/classes/jdk/jpackage/internal/resources/sandbox.plist">
                sandbox.plist</a>を参照してください。このデフォルトファイルはJDKのバージョンによって異なる場合があることに注意してください。ファイルが指定されていない場合、プラグインは<code>jpackage</code>によって提供されるデフォルトのエンタイトルメントを使用します。詳細については、
            <a href="https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials/Signing_and_notarization_on_macOS">
               macOS向けディストリビューションの署名と公証</a>のチュートリアルを参照してください。
        </td>
</tr>

    
<tr>
<td><code>dmgPackageVersion = "DMG_VERSION"</code></td>
        <td>
            DMG固有のパッケージバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>セクションを参照してください。
        </td>
</tr>

    
<tr>
<td><code>pkgPackageVersion = "PKG_VERSION"</code></td>
        <td>
            PKG固有のパッケージバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>セクションを参照してください。
        </td>
</tr>

    
<tr>
<td><code>packageBuildVersion = "DMG_VERSION"</code></td>
        <td>
            パッケージビルドバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>セクションを参照してください。
        </td>
</tr>

    
<tr>
<td><code>dmgPackageBuildVersion = "DMG_VERSION"</code></td>
        <td>
            DMG固有のパッケージビルドバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>セクションを参照してください。
        </td>
</tr>

    
<tr>
<td><code>pkgPackageBuildVersion = "PKG_VERSION"</code></td>
        <td>
            PKG固有のパッケージビルドバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>セクションを参照してください。
        </td>
</tr>

    
<tr>
<td><code>infoPlist</code></td>
        <td><a href="#information-property-list-on-macos">macOSにおける<code>Info.plist</code></a>セクションを参照してください。</td>
</tr>

        
<tr>
<td rowspan="7">Windows</td>
            <td><code>console = true</code></td>
            <td>アプリケーションのコンソールランチャーを追加します。</td>
</tr>

        
<tr>
<td><code>dirChooser = true</code></td>
            <td>インストール中にインストールパスのカスタマイズを有効にします。</td>
</tr>

        
<tr>
<td><code>perUserInstall = true</code></td>
            <td>ユーザーごとのアプリケーションのインストールを有効にします。</td>
</tr>

        
<tr>
<td><code>menuGroup = "start-menu-group"</code></td>
            <td>指定したスタートメニューグループにアプリケーションを追加します。</td>
</tr>

        
<tr>
<td><code>upgradeUuid = "UUID"</code></td>
            <td>インストールされているバージョンよりも新しいバージョンがある場合に、ユーザーがインストーラー経由でアプリケーションをアップデートできるようにする一意のIDを指定します。この値は単一のアプリケーションに対して一定である必要があります。詳細については、<a href="https://wixtoolset.org/documentation/manual/v3/howtos/general/generate_guids.html">How To: Generate a GUID</a>を参照してください。</td>
</tr>

        
<tr>
<td><code>msiPackageVersion = "MSI_VERSION"</code></td>
            <td>MSI固有のパッケージバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>セクションを参照してください。</td>
</tr>

        
<tr>
<td><code>exePackageVersion = "EXE_VERSION"</code></td>
            <td>EXE固有のパッケージバージョンを設定します。詳細については、<a href="#package-version">パッケージバージョン</a>セクションを参照してください。</td>
</tr>

</table>

## macOS固有の設定 {id="macos-specific-configuration"}

### macOSでの署名と公証 {id="signing-and-notarization-on-macos"}

最新のmacOSバージョンでは、インターネットからダウンロードした未署名のアプリケーションをユーザーが実行することを許可していません。このようなアプリケーションを実行しようとすると、「YourAppは壊れているため開けません。ディスクイメージを取り出す必要があります」というエラーが発生します。

アプリケーションの署名と公証（Notarization）の方法については、こちらの[チュートリアル](https://github.com/JetBrains/compose-multiplatform/blob/master/tutorials/Signing_and_notarization_on_macOS/README.md)を参照してください。

### macOSにおけるInformation Property List {id="information-property-list-on-macos"}

DSLは不可欠なプラットフォーム固有のカスタマイズをサポートしていますが、提供されている機能では対応しきれないケースもあります。
DSLで表現されていない`Info.plist`の値を指定する必要がある場合は、回避策として未加工のXMLスニペットを含めることができます。このXMLはアプリケーションの`Info.plist`に追加されます。

#### 例: ディープリンク {id="example-deep-linking"}

1. `build.gradle.kts`ファイルでカスタムURLスキームを定義します。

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

2. `src/main/main.kt`ファイルで`java.awt.Desktop`クラスを使用してURIハンドラーを設定します。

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

3. `runDistributable`タスクを実行します: `./gradlew runDistributable`。

その結果、ブラウザから`compose://foo/bar`のようなリンクをアプリケーションにリダイレクトできるようになります。

## 縮小と難読化 {id="minification-and-obfuscation"}

Compose Multiplatform Gradleプラグインには、[ProGuard](https://www.guardsquare.com/proguard)の組み込みサポートが含まれています。
ProGuardは、コードの縮小（Minification）と難読化（Obfuscation）のための[オープンソースツール](https://github.com/Guardsquare/proguard)です。

各*デフォルト*のパッケージ化タスク（ProGuardなし）に対して、Gradleプラグインは*リリース*タスク（ProGuardあり）を提供します。

<table>
  
<tr>
<td width="400">Gradleタスク</td>
    <td>説明</td>
</tr>

  
<tr>
<td>
        <p>デフォルト: <code>createDistributable</code></p>
        <p>リリース: <code>createReleaseDistributable</code></p>
    </td>
    <td>バンドルされたJDKとリソースを含むアプリケーションイメージを作成します。</td>
</tr>

  
<tr>
<td>
        <p>デフォルト: <code>runDistributable</code></p>
        <p>リリース: <code>runReleaseDistributable</code></p>
    </td>
    <td>バンドルされたJDKとリソースを含むアプリケーションイメージを実行します。</td>
</tr>

  
<tr>
<td>
        <p>デフォルト: <code>run</code></p>
        <p>リリース: <code>runRelease</code></p>
    </td>
    <td>Gradle JDKを使用して、パッケージ化されていないアプリケーションの<code>.jar</code>を実行します。</td>
</tr>

  
<tr>
<td>
        <p>デフォルト: <code>package&lt;FORMAT_NAME&gt;</code></p>
        <p>リリース: <code>packageRelease&lt;FORMAT_NAME&gt;</code></p>
    </td>
    <td>アプリケーションイメージを<code>&lt;FORMAT_NAME&gt;</code>ファイルにパッケージ化します。</td>
</tr>

  
<tr>
<td>
        <p>デフォルト: <code>packageDistributionForCurrentOS</code></p>
        <p>リリース: <code>packageReleaseDistributionForCurrentOS</code></p>
    </td>
    <td>アプリケーションイメージを現在のOSと互換性のある形式にパッケージ化します。</td>
</tr>

  
<tr>
<td>
        <p>デフォルト: <code>packageUberJarForCurrentOS</code></p>
        <p>リリース: <code>packageReleaseUberJarForCurrentOS</code></p>
    </td>
    <td>アプリケーションイメージをuber（fat）`.jar`にパッケージ化します。</td>
</tr>

  
<tr>
<td>
        <p>デフォルト: <code>notarize&lt;FORMAT_NAME&gt;</code></p>
        <p>リリース: <code>notarizeRelease&lt;FORMAT_NAME&gt;</code></p>
    </td>
    <td>公証のために<code>&lt;FORMAT_NAME&gt;</code>アプリケーションイメージをアップロードします（macOSのみ）。</td>
</tr>

  
<tr>
<td>
        <p>デフォルト: <code>checkNotarizationStatus</code></p>
        <p>リリース: <code>checkReleaseNotarizationStatus</code></p>
    </td>
    <td>公証が成功したかどうかを確認します（macOSのみ）。</td>
</tr>

</table>

デフォルトの設定では、いくつかの定義済みProGuardルールが有効になっています。

* アプリケーションイメージが縮小され、未使用のクラスが削除されます。
* `compose.desktop.application.mainClass`がエントリポイントとして使用されます。
* Composeランタイムが正常に機能し続けるように、いくつかの`keep`ルールが含まれています。

ほとんどの場合、縮小されたアプリケーションを生成するために追加の設定は必要ありません。
ただし、ProGuardはバイトコード内の特定の使用状況（例えば、リフレクション経由でクラスにアクセスする場合など）を追跡できない場合があります。
ProGuardによる処理の後にのみ現れる問題が発生した場合は、カスタムルールを追加する必要があるかもしれません。

`buildTypes.release.proguard`ブロック内のGradle DSLを使用して、以下のオプションでProGuardを設定できます。

* `configurationFiles`: カスタムのProGuard設定ファイルを指定します。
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

* `optimize`: ProGuardの最適化を制御します。最適化はデフォルトで有効になっています。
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

* `joinOutputJars`: 単一のuber-JARを生成します。デフォルトでは、ProGuardは入力の各`.jar`に対して別々の`.jar`ファイルを生成します。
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

* `version`: 特定のProGuardバージョンを設定します。JDK 25にはProGuard 7.8.0以上が必要であり、これはCompose Multiplatform 1.12.0以降のデフォルトです。
  Compose Multiplatformの以前のバージョンを使用しており、JDK 25でビルドする場合は、このプロパティを明示的に`7.8.0`に設定してください。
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

ProGuardのルールおよび設定オプションの完全なリストについては、Guardsquareの[ProGuardマニュアル](https://www.guardsquare.com/manual/configuration/usage)を参照してください。

## 次のステップ {id="what-s-next"}

[デスクトップコンポーネント](https://github.com/JetBrains/compose-multiplatform/tree/master/tutorials#desktop)に関するチュートリアルをご覧ください。