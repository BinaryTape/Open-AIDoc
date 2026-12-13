---
title: "はじめに"
---

# はじめに {#_title}

このセクションでは、Spring AI を使い始めるための導入手順について説明します。

ニーズに応じて、以下の各セクションの手順に従ってください。

::: info
Spring AI 2.0.x は Spring Boot 4.0.x および 4.1.x をサポートしています。
:::

## Spring Initializr {#spring-initializr}

[start.spring.io](https://start.spring.io/) にアクセスし、新しいアプリケーションで使用したい AI モデル（AI Models）やベクターストア（Vector Stores）を選択してください。

## アーティファクトリポジトリ {#artifact-repositories}

### リリース - Maven Central の使用 {#_releases_use_maven_central}

Spring AI のアーティファクトは Maven Central で利用可能です。
追加のリポジトリ設定は不要です。ビルドファイルで Maven Central が有効になっていることを確認してください。

::: code-group

```xml [Maven]
<!-- Maven Central は Maven ビルドにデフォルトで含まれています。
     通常は明示的に設定する必要はありませんが、
     ここではわかりやすさのために記載しています。 -->
<repositories>
    <repository>
        <id>central</id>
        <url>https://repo.maven.apache.org/maven2</url>
    </repository>
</repositories>
```

```groovy [Gradle]
repositories {
    mavenCentral()
}
```

:::

### スナップショット - スナップショットリポジトリの追加 {#_snapshots_add_snapshot_repositories}

最新の開発バージョン（例: `2.0.0-SNAPSHOT`）を使用するには、ビルドファイルに以下のスナップショットリポジトリを追加する必要があります。

Maven または Gradle のビルドファイルに以下のリポジトリ定義を追加してください。

::: code-group

```xml [Maven]
<repositories>
  <repository>
    <id>spring-snapshots</id>
    <name>Spring Snapshots</name>
    <url>https://repo.spring.io/snapshot</url>
    <releases>
      <enabled>false</enabled>
    </releases>
  </repository>
  <repository>
    <name>Central Portal Snapshots</name>
    <id>central-portal-snapshots</id>
    <url>https://central.sonatype.com/repository/maven-snapshots/</url>
    <releases>
      <enabled>false</enabled>
    </releases>
    <snapshots>
      <enabled>true</enabled>
    </snapshots>
  </repository>
</repositories>
```

```groovy [Gradle]
repositories {
  mavenCentral()
  maven { url 'https://repo.spring.io/milestone' }
  maven { url 'https://repo.spring.io/snapshot' }
  maven {
    name = 'Central Portal Snapshots'
    url = 'https://central.sonatype.com/repository/maven-snapshots/'
  }
}
```

:::

***注意:*** Spring AI のスナップショットで Maven を使用する場合は、Maven のミラー設定に注意してください。`settings.xml` で以下のようにミラーを設定している場合:

```xml
<mirror>
    <id>my-mirror</id>
    <mirrorOf>*</mirrorOf>
    <url>https://my-company-repository.com/maven</url>
</mirror>
```

ワイルドカード `*` はすべてのリポジトリリクエストをミラーにリダイレクトするため、Spring のスナップショットリポジトリへのアクセスが遮断されます。これを修正するには、`mirrorOf` 設定を変更して Spring リポジトリを除外します。

```xml
<mirror>
    <id>my-mirror</id>
    <mirrorOf>*,!spring-snapshots,!central-portal-snapshots</mirrorOf>
    <url>https://my-company-repository.com/maven</url>
</mirror>
```

この設定により、他の依存関係にはミラーを使用し続けながら、Maven が Spring のスナップショットリポジトリに直接アクセスできるようになります。

## 依存関係管理 {#dependency-management}

Spring AI の BOM (Bill of Materials) は、Spring AI の特定のリリースで使用されるすべての依存関係の推奨バージョンを宣言します。
これは BOM 専用のバージョンであり、依存関係管理のみを含み、プラグインの宣言や Spring または Spring Boot への直接の参照は含まれていません。
Spring Boot のバージョンを管理するには、Spring Boot の親 POM を使用するか、Spring Boot の BOM (`spring-boot-dependencies`) を使用できます。

プロジェクトに BOM を追加します。

**Maven**

```xml
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.ai</groupId>
            <artifactId>spring-ai-bom</artifactId>
            <version>2.0.0</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>
```

**Gradle**

```groovy
dependencies {
  implementation platform("org.springframework.ai:spring-ai-bom:2.0.0")
  // 以下を使用したい特定のモジュール依存関係（例: spring-ai-openai）またはスターターモジュール（例: spring-ai-starter-model-openai）に置き換えてください
  implementation 'org.springframework.ai:spring-ai-openai'
}
```

Gradle ユーザーは、Maven BOM を使用して依存関係制約を宣言する Gradle のネイティブサポートを利用して、Spring AI BOM を使用することもできます。これは、Gradle ビルドスクリプトの `dependencies` セクションに 'platform' 依存関係ハンドラーメソッドを追加することによって実装されます。

## 特定コンポーネントの依存関係の追加 {#add-dependencies}

ドキュメントの以下の各セクションでは、プロジェクトのビルドシステムに追加する必要がある依存関係について説明しています。

- [チャットモデル (Chat Models)](./api/chatmodel.md)
- [埋め込みモデル (Embeddings Models)](./api/embeddings.md)
- [画像生成モデル (Image Generation Models)](./api/imageclient.md)
- [音声文字起こしモデル (Transcription Models)](./api/audio/transcriptions.md)
- [音声合成モデル (Text-To-Speech (TTS) Models)](./api/audio/speech.md)
- [ベクターデータベース (Vector Databases)](./api/vectordbs.md)

## Spring AI のサンプル {#_spring_ai_samples}

Spring AI に関連するその他のリソースやサンプルについては、[こちらのページ](https://github.com/spring-ai-community/awesome-spring-ai)を参照してください。