[//]: # (title: EAP 向けにビルドを設定する)

<tldr>
    <p>現在利用可能なプレビューバージョンはありません。</p>
    <!-- <p>Latest Kotlin EAP release: <strong>%kotlinEapVersion%</strong></p> -->
    <!-- <p><a href="eap.md#build-details">Explore Kotlin EAP release details</a></p> -->
</tldr>

Kotlin の EAP バージョンを使用するようにビルドを設定するには、以下の手順を行う必要があります。

* Kotlin の EAP バージョンを指定します。[利用可能な EAP バージョンの一覧はこちら](eap.md#build-details)。
* 依存関係のバージョンを EAP のものに変更します。
Kotlin の EAP バージョンは、以前にリリースされたバージョンのライブラリとは動作しない可能性があります。

次の手順では、Gradle および Maven でビルドを設定する方法について説明します。

* [Gradle で設定する](#configure-in-gradle)
* [Maven で設定する](#configure-in-maven)

## Gradle で設定する {id="configure-in-gradle"}

このセクションでは、以下の方法について説明します。

* [Kotlin バージョンを調整する](#adjust-the-kotlin-version)
* [依存関係のバージョンを調整する](#adjust-versions-in-dependencies)

### Kotlin バージョンを調整する {id="adjust-the-kotlin-version"}

`build.gradle(.kts)` 内の `plugins` ブロックで、`KOTLIN-EAP-VERSION` を `%kotlinEapVersion%` などの実際の EAP バージョンに変更します。[利用可能な EAP バージョンの一覧はこちら](eap.md#build-details)。

または、`settings.gradle(.kts)` の `pluginManagement` ブロックで EAP バージョンを指定することもできます。詳細は [Gradle のドキュメント](https://docs.gradle.org/current/userguide/plugins.html#sec:plugin_version_management) を参照してください。

マルチプラットフォームプロジェクトの例は以下のとおりです。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    java
    kotlin("multiplatform") version "KOTLIN-EAP-VERSION"
}

repositories {
    mavenCentral()
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id 'java'
    id 'org.jetbrains.kotlin.multiplatform' version 'KOTLIN-EAP-VERSION'
}

repositories {
    mavenCentral()
}
```

</tab>
</tabs>

### 依存関係のバージョンを調整する {id="adjust-versions-in-dependencies"}

プロジェクトで kotlinx ライブラリを使用している場合、ライブラリのバージョンが Kotlin の EAP バージョンと互換性がない可能性があります。

この問題を解決するには、依存関係で互換性のあるライブラリのバージョンを指定する必要があります。互換性のあるライブラリの一覧については、[EAP ビルドの詳細](eap.md#build-details) を参照してください。

> ほとんどの場合、特定のリリースにおける最初の EAP バージョンに対してのみライブラリが作成され、これらのライブラリはそのリリースの後続の EAP バージョンでも動作します。
> 
> 次の EAP バージョンで互換性のない変更がある場合は、ライブラリの新しいバージョンをリリースします。
>
{style="note"}

例を示します。

**kotlinx.coroutines** ライブラリの場合は、`%kotlinEapVersion%` と互換性のあるバージョン番号（`%coroutinesEapVersion%`）を追加します。

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
dependencies {
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesEapVersion%")
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
dependencies {
    implementation "org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesEapVersion%"
}
```

</tab>
</tabs>

## Maven で設定する {id="configure-in-maven"}

サンプルの Maven プロジェクト定義で、`KOTLIN-EAP-VERSION` を `%kotlinEapVersion%` などの実際のバージョンに置き換えます。[利用可能な EAP バージョンの一覧はこちら](eap.md#build-details)。

```xml
<project ...>
    <properties>
        <kotlin.version>KOTLIN-EAP-VERSION</kotlin.version>
    </properties>

    <repositories>
        <repository>
           <id>mavenCentral</id>
           <url>https://repo1.maven.org/maven2/</url>
        </repository>
    </repositories>

    <pluginRepositories>
       <pluginRepository>
          <id>mavenCentral</id>
          <url>https://repo1.maven.org/maven2/</url>
       </pluginRepository>
    </pluginRepositories>

    <dependencies>
        <dependency>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-stdlib</artifactId>
            <version>${kotlin.version}</version>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.jetbrains.kotlin</groupId>
                <artifactId>kotlin-maven-plugin</artifactId>
                <version>${kotlin.version}</version>
                ...
            </plugin>
        </plugins>
    </build>
</project>
```

## 問題が発生した場合 {id="if-you-run-into-any-problems"}

* [課題トラッカー（YouTrack）](https://kotl.in/issue) に問題を報告してください。
* [Kotlin Slack の #eap チャンネル](https://app.slack.com/client/T09229ZC6/C0KLZSCHF) でサポートを求めてください（[招待はこちらから](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)）。
* 最新の安定版にロールバックします: [ビルドスクリプトファイルで変更してください](#adjust-the-kotlin-version)。