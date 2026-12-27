# プロジェクトのセットアップ

このページでは、Maven または Gradle のビルドに Spring AI を追加する方法について説明します。具体的には、アーティファクトリポジトリ、Spring AI BOM、および使用するコンポーネントのモジュールについて解説します。

::: info
Spring AI 2.1.x には、Java 17 以降および Spring Boot 4.2.x が必要です。
:::

## Spring Initializr {#spring-initializr}

[start.spring.io](https://start.spring.io/) にアクセスし、新しいアプリケーションで使用したい AI モデルとベクターストアを選択してください。

## アーティファクトリポジトリ {#artifact-repositories}

### リリース - Maven Central を使用 {#_releases_use_maven_central}

Spring AI のアーティファクトは Maven Central で利用可能です。
追加のリポジトリ設定は必要ありません。
ビルドファイルで Maven Central が有効になっていることを確認してください。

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

最新の開発バージョン（例: `2.1.1-SNAPSHOT`）を使用するには、ビルドファイルに以下のスナップショットリポジトリを追加する必要があります。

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

***注意:*** Spring AI のスナップショットで Maven を使用する場合は、Maven のミラー（mirror）設定に注意してください。
`settings.xml` で次のようにミラーを設定している場合：

```xml
<mirror>
    <id>my-mirror</id>
    <mirrorOf>*</mirrorOf>
    <url>https://my-company-repository.com/maven</url>
</mirror>
```

ワイルドカード `*` によってすべてのリポジトリリクエストが自社のミラーにリダイレクトされ、Spring のスナップショットリポジトリへのアクセスがブロックされます。
これを解決するには、`mirrorOf` の設定を変更して Spring のリポジトリを除外してください。

```xml
<mirror>
    <id>my-mirror</id>
    <mirrorOf>*,!spring-snapshots,!central-portal-snapshots</mirrorOf>
    <url>https://my-company-repository.com/maven</url>
</mirror>
```

この設定により、他の依存関係には引き続きミラーを使用しつつ、Maven が Spring のスナップショットリポジトリへ直接アクセスできるようになります。

## 依存関係管理 {#dependency-management}

Spring AI の Bill of Materials (BOM) は、Spring AI の特定のリリースで使用されるすべての依存関係の推奨バージョンを宣言します。
これは BOM 専用のバージョンであり、依存関係の管理のみを含んでおり、プラグインの宣言や Spring または Spring Boot への直接的な参照は含まれていません。
Spring Boot のバージョンを管理するには、Spring Boot の親 POM を使用するか、Spring Boot の BOM（`spring-boot-dependencies`）を使用できます。

プロジェクトに BOM を追加します。

**Maven**

```xml
<dependencyManagement>
    <dependencies>
        <dependency>
            <groupId>org.springframework.ai</groupId>
            <artifactId>spring-ai-bom</artifactId>
            <version>2.1.0</version>
            <type>pom</type>
            <scope>import</scope>
        </dependency>
    </dependencies>
</dependencyManagement>
```

**Gradle**

```groovy
dependencies {
  implementation platform("org.springframework.ai:spring-ai-bom:2.1.0")
  // 以下を使用したい特定のモジュール依存関係（例: spring-ai-openai）またはスターターモジュール（例: spring-ai-starter-model-openai）に置き換えてください
  implementation 'org.springframework.ai:spring-ai-openai'
}
```

Gradle ユーザーは、Maven BOM を使用して依存関係制約を宣言する Gradle のネイティブサポートを利用して、Spring AI BOM を使用することもできます。
これは、Gradle ビルドスクリプトの `dependencies` セクションに 'platform' 依存関係ハンドラーメソッドを追加することによって実装されます。

## 特定のコンポーネントの依存関係を追加 {#add-dependencies}

[モジュールとスターター](../reference/modules.md)には、Spring AI が公開しているすべてのモジュールと Spring Boot スターターが一覧表示されています。
各連携機能のページには、必要なスターターまたはモジュールが記載されています。

- [モデルプロバイダー](../integrations/models/index.md)
- [ベクターストア](../integrations/vector-stores/index.md)
- [セッションおよびメモリストア](../integrations/stores/index.md)
- [ドキュメントリーダー](../integrations/document-readers/index.md)
- [Model Context Protocol](../mcp/index.md)