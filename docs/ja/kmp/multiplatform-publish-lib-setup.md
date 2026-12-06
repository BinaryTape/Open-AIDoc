[//]: # (title: マルチプラットフォームライブラリの公開の設定)

マルチプラットフォームライブラリの公開先として、さまざまな場所を設定できます。

* [ローカルMavenリポジトリ](#publishing-to-a-local-maven-repository)
* Maven Centralリポジトリ。アカウント認証情報の設定、ライブラリメタデータのカスタマイズ、および公開プラグインの設定方法については、[チュートリアル](multiplatform-publish-libraries-to-maven.md)をご覧ください。
* GitHubリポジトリ。詳細については、[GitHub Packages](https://docs.github.com/en/packages)に関するGitHubのドキュメントを参照してください。

## ローカルMavenリポジトリへの公開 {id="publishing-to-a-local-maven-repository"}

`maven-publish` Gradleプラグインを使用すると、マルチプラットフォームライブラリをローカルMavenリポジトリに公開できます。

1. `shared/build.gradle.kts` ファイルに、[`maven-publish` Gradleプラグイン](https://docs.gradle.org/current/userguide/publishing_maven.html)を追加します。
2. ライブラリのグループとバージョン、および公開先の[リポジトリ](https://docs.gradle.org/current/userguide/publishing_maven.html#publishing_maven:repositories)を指定します。

   ```kotlin
   plugins {
       // ...
       id("maven-publish")
   }

   group = "com.example"
   version = "1.0"

   publishing {
       repositories {
           maven {
               //...
           }
       }
   }
   ```

`maven-publish` と併用すると、Kotlinプラグインは、現在のホスト上でビルドできる各ターゲット向けのパブリケーションを自動的に作成します（ただし、[公開を設定するための追加ステップ](#publish-an-android-library)が必要なAndroidターゲットを除きます）。

## パブリケーションの構造 {id="structure-of-publications"}

Kotlin Multiplatformライブラリのパブリケーションには、特定のターゲットにそれぞれ対応する複数のMavenパブリケーションが含まれます。さらに、ライブラリ全体を表す包括的な（umbrella）*ルート*パブリケーションである `kotlinMultiplatform` も公開されます。

commonソースセットに[依存関係](multiplatform-add-dependencies.md)として追加されると、ルートパブリケーションは適切なプラットフォーム固有のアーティファクトに自動的に解決されます。

### ターゲット固有のパブリケーションとルートパブリケーション {id="target-specific-and-root-publications"}

Kotlin Multiplatform Gradleプラグインは、ターゲットごとに個別のパブリケーションを設定します。次のプロジェクト設定を考えてみましょう。

```kotlin
// projectName = "lib"
group = "test"
version = "1.0"

kotlin {
    jvm()
    iosArm64()
}
```

この構成により、以下のMavenパブリケーションが生成されます。

**ターゲット固有のパブリケーション**

* `jvm` ターゲット向け: `test:lib-jvm:1.0`
* `iosArm64` ターゲット向け: `test:lib-iosarm64:1.0`

各ターゲット固有のパブリケーションは独立しています。たとえば、`publishJvmPublicationTo<MavenRepositoryName>` を実行するとJVMモジュールのみが公開され、他のモジュールは未公開のままになります。

**ルートパブリケーション**

`kotlinMultiplatform` ルートパブリケーション: `test:lib:1.0`。

ルートパブリケーションは、すべてのターゲット固有のパブリケーションを参照するエントリーポイントとして機能します。これにはメタデータアーティファクトが含まれており、他のパブリケーションへの参照（個々のプラットフォームアーティファクトに対する想定されるURLや座標（coordinates））を含めることで、適切な依存関係の解決を保証します。

* Maven Centralなどの一部のリポジトリでは、ルートモジュールに `kotlinMultiplatform-1.0.jar` のようにクラシファイア（classifier）のないJARアーティファクトを含めることが求められます。Kotlin Multiplatformプラグインは、メタデータアーティファクトが埋め込まれた必要なアーティファクトを自動的に生成します。これにより、リポジトリの要件を満たすためにライブラリのルートモジュールに空のアーティファクトを追加する必要がなくなります。

  > [Gradle](multiplatform-configure-compilations.md#compilation-for-jvm) および [Maven](https://kotlinlang.org/docs/maven.html#create-jar-file) ビルドシステムでのJARアーティファクト生成の詳細をご覧ください。
  >
  {style="tip"}

* リポジトリで要求されている場合、`kotlinMultiplatform` パブリケーションにはソースコードやドキュメントのアーティファクトも必要な場合があります。その場合は、パブリケーションのスコープ内で [`artifact()`](https://docs.gradle.org/current/javadoc/org/gradle/api/publish/maven/MavenPublication.html#artifact-java.lang.Object-) を使用してください。

### ライブラリ全体の公開 {id="publishing-a-complete-library"}

必要なすべてのアーティファクトを一度に公開するには、`publishAllPublicationsTo<MavenRepositoryName>` アンブレラタスクを使用します。例：

```bash
./gradlew publishAllPublicationsToGithubPackagesRepository
```

Maven Localに公開する場合は、専用のタスクを使用できます。

```bash
./gradlew publishToMavenLocal
```

これらのタスクにより、すべてのターゲット固有のパブリケーションとルートパブリケーションがまとめて公開され、ライブラリが依存関係解決のために完全に利用可能になります。

または、個別のパブリケーションタスクを使用することもできます。まずルートパブリケーションを実行します。

```bash
./gradlew publishKotlinMultiplatformPublicationToMavenLocal
```

このタスクはターゲット固有のパブリケーションに関する情報を含む `*.module` ファイルを公開しますが、ターゲット自体は未公開のままです。プロセスを完了するには、ターゲット固有の各パブリケーションを個別に公開します。

```bash
./gradlew publish<TargetName>PublicationToMavenLocal
```

これにより、すべてのアーティファクトが利用可能になり、正しく参照されることが保証されます。

## 公開フォーマット {id="publication-format"}
<primary-label ref="Experimental"/>

デフォルトでは、Kotlin Multiplatformはプラットフォームアーティファクトを個別に公開します。プラットフォームアーティファクトを単一の `.kar` アーカイブとして公開するフォーマットをオプトインできます（JVMとAndroidを除く）。`.kar` ファイルは、さらにXZで圧縮されたZIPアーカイブです。

このフォーマットにより、公開されるファイルの数とサイズが削減され、ライブラリが [Maven Centralの公開サイズ制限](https://central.sonatype.org/publish/maven-central-publishing-limits/) 内に収まるようになります。ターゲットを追加してもファイルが追加で作成されなくなり、パブリケーション全体のサイズが以前の単一ターゲットのパブリケーションよりも小さくなる可能性があります。

特定のモジュールで `.kar` フォーマットの公開を有効にするには、モジュールのビルドスクリプトで次のように設定します。

```kotlin
kotlin {
    publishing {
        publicationFormat.set(KotlinPublicationFormat.KOTLIN_ARCHIVE)
    }
}
```

プロジェクト内のすべてのモジュールで有効にするには、`gradle.properties` に次のプロパティを追加します。

```properties
kotlin.publicationFormat=KOTLIN_ARCHIVE
```

> `.kar` フォーマットでの公開は[実験的（Experimental）](supported-platforms.md#compose-multiplatform-ui-framework-stability-levels)ですが、そのようなアーティファクトの利用（consumption）はすべてのプロジェクトですでに利用可能です。
>
{style="note"}

## ホストの要件 {id="host-requirements"}

Kotlin/Nativeはクロスコンパイルをサポートしているため、任意のホストで必要な `.klib` アーティファクトを生成できます。ただし、留意すべきいくつかの制限事項があります。

### Appleターゲット向けのコンパイル {id="compilation-for-apple-targets"}

Appleターゲットを含むプロジェクトのアーティファクトを生成するために、任意のホストを使用できます。ただし、以下の場合には引き続きMacマシンを使用する必要があります。

* ライブラリまたは依存モジュールに [cinterop の依存関係](https://kotlinlang.org/docs/native-c-interop.html) がある場合。
* プロジェクトに [CocoaPods連携](multiplatform-cocoapods-overview.md) が設定されている場合。
* Appleターゲット向けの[最終バイナリ](multiplatform-build-native-binaries.md)をビルドまたはテストする必要がある場合。

### パブリケーションの重複 {id="duplicating-publications"}

リポジトリ内でパブリケーションが重複するのを防ぐため、すべてのアーティファクトは単一のホストから公開してください。たとえば、Maven Centralでは重複したパブリケーションが明示的に禁止されており、重複が発生した場合は処理が失敗します。

## Androidライブラリの公開 {id="publish-an-android-library"}

Androidライブラリを公開するには、追加の設定を行う必要があります。デフォルトでは、Androidライブラリのアーティファクトは何も公開されません。

> このセクションは、Android Gradle Library Pluginを使用していることを前提としています。プラグインのセットアップや、従来の `com.android.library` プラグインからの移行に関するガイドについては、Androidドキュメントの [Set up the Android Gradle Library Plugin](https://developer.android.com/kotlin/multiplatform/plugin#migrate) ページを参照してください。
> 
{style="note"}

アーティファクトを公開するには、`shared/build.gradle.kts` ファイルに `androidLibrary {}` ブロックを追加し、KMP DSLを使用して公開を設定します。例：

```kotlin
kotlin {
    androidLibrary {
        namespace = "org.example.library"
        compileSdk = libs.versions.android.compileSdk.get().toInt()
        minSdk = libs.versions.android.minSdk.get().toInt()

        // Javaコンパイルのサポートを有効化します。
        // これにより、Javaコンパイルが不要な場合のビルド時間が改善されます
        withJava()

        compilations.configureEach {
            compilerOptions.configure {
                jvmTarget.set(
                    JvmTarget.JVM_11
                )
            }
        }
    }
}
```

Android Gradle Libraryプラグインはプロダクトフレーバー（product flavors）やビルドバリアント（build variants）をサポートしておらず、設定が簡素化されている点に注意してください。その結果、テストソースセットと構成を作成するにはオプトインする必要があります。例：

```kotlin
kotlin {
    androidLibrary {
        // ...

        // ホスト側（ユニット）テストを有効化および設定するためにオプトイン
        withHostTestBuilder {}.configure {}

        // ソースセット名を指定して、デバイステストを有効化するためにオプトイン
        withDeviceTestBuilder {
            sourceSetTreeName = "test"
        }

        // ...
    }
}
```

以前は、たとえばGitHub Actionsでテストを実行する場合、debugバリアントとreleaseバリアントを個別に指定する必要がありました。

```yaml
- target: testDebugUnitTest
  os: ubuntu-latest
- target: testReleaseUnitTest
  os: ubuntu-latest
```

Android Gradle Libraryプラグインを使用すると、ソースセット名を含む一般的なターゲットのみを指定するだけで済みます。

```yaml
- target: testAndroidHostTest
  os: ubuntu-latest
```

## ソースコード公開の無効化 {id="disable-sources-publication"}

デフォルトでは、Kotlin Multiplatform Gradleプラグインは指定されたすべてのターゲットのソースコードを公開します。ただし、`shared/build.gradle.kts` ファイルで `withSourcesJar()` APIを使用して、ソースコードの公開を設定・無効化できます。

* すべてのターゲットに対してソースコードの公開を無効にする場合:

  ```kotlin
  kotlin {
      withSourcesJar(publish = false)

      jvm()
      linuxX64()
  }
  ```

* 指定したターゲットのみソースコードの公開を無効にする場合:

  ```kotlin
  kotlin {
       // JVMに対してのみソースコードの公開を無効化:
      jvm {
          withSourcesJar(publish = false)
      }
      linuxX64()
  }
  ```

* 指定したターゲット以外のすべてのターゲットに対してソースコードの公開を無効にする場合:

  ```kotlin
  kotlin {
      // JVM以外のすべてのターゲットに対してソースコードの公開を無効化:
      withSourcesJar(publish = false)

      jvm {
          withSourcesJar(publish = true)
      }
      linuxX64()
  }
  ```

## ライブラリのプロモーション {id="promote-your-library"}

ライブラリを [JetBrainsのマルチプラットフォームライブラリカタログ](https://klibs.io/) に掲載することができます。これは、ターゲットプラットフォームに基づいてKotlin Multiplatformライブラリを簡単に検索できるように設計されています。

基準を満たすライブラリは自動的に追加されます。ライブラリが確実にカタログに掲載されるようにする方法についての詳細は、[FAQ](https://klibs.io/faq) を参照してください。

## 次のステップ {id="what-s-next"}

* [Kotlin MultiplatformライブラリをMaven Centralリポジトリに公開する方法を学ぶ](multiplatform-publish-libraries-to-maven.md)
* [Kotlin Multiplatform向けライブラリ設計のベストプラクティスとヒントについては、ライブラリ作成者向けガイドラインを参照してください](https://kotlinlang.org/docs/api-guidelines-build-for-multiplatform.html)