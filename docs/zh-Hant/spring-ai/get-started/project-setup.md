# 專案設定

本頁面說明如何將 Spring AI 新增至 Maven 或 Gradle 組建中：構件倉庫、Spring AI BOM，以及所使用組建的模組。

::: info
Spring AI 2.1.x 需要 Java 17 或更新版本，以及 Spring Boot 4.2.x。
:::

## Spring Initializr {#spring-initializr}

前往 [start.spring.io](https://start.spring.io/) 並選擇要在新應用程式中使用的 AI 模型與向量儲存庫 (Vector Stores)。

## 構件倉庫 {#artifact-repositories}

### 發行版本 - 使用 Maven Central {#_releases_use_maven_central}

Spring AI 構件可在 Maven Central 中取得。
不需要額外的儲存庫設定。
只需確保在組建檔案中已啟用 Maven Central 即可。

::: code-group

```xml [Maven]
<!-- Maven Central 預設已包含在 Maven 組建中。
     通常不需要明確設定，
     此處列出僅為清楚說明。 -->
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

### 快照版本 - 新增快照儲存庫 {#_snapshots_add_snapshot_repositories}

若要使用最新的開發版本（例如 `2.1.1-SNAPSHOT`），您需要在組建檔案中新增以下快照儲存庫。

將以下儲存庫定義新增至您的 Maven 或 Gradle 組建檔案中：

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

***注意：*** 當在 Maven 中使用 Spring AI 快照版本時，請特別注意您的 Maven 鏡像 (mirror) 設定。
如果您在 `settings.xml` 中設定了如下的鏡像：

```xml
<mirror>
    <id>my-mirror</id>
    <mirrorOf>*</mirrorOf>
    <url>https://my-company-repository.com/maven</url>
</mirror>
```

萬用字元 `*` 會將所有儲存庫請求重定向至您的鏡像，進而阻止存取 Spring 快照儲存庫。
若要解決此問題，請修改 `mirrorOf` 設定以排除 Spring 儲存庫：

```xml
<mirror>
    <id>my-mirror</id>
    <mirrorOf>*,!spring-snapshots,!central-portal-snapshots</mirrorOf>
    <url>https://my-company-repository.com/maven</url>
</mirror>
```

此設定允許 Maven 直接存取 Spring 快照儲存庫，同時其他相依性仍繼續使用您的鏡像。

## 相依性管理 {#dependency-management}

Spring AI 物料清單 (BOM) 宣告了特定 Spring AI 發行版本所使用的所有相依性的建議版本。
這是一個純 BOM 版本，僅包含相依性管理，沒有外掛程式宣告或對 Spring 或 Spring Boot 的直接參照。
您可以使用 Spring Boot 父 POM，或使用來自 Spring Boot 的 BOM（`spring-boot-dependencies`）來管理 Spring Boot 版本。

將 BOM 新增至您的專案：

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
  // 請將以下內容替換為您想要使用的特定模組相依性（例如 spring-ai-openai）或 starter 模組（例如 spring-ai-starter-model-openai）
  implementation 'org.springframework.ai:spring-ai-openai'
}
```

Gradle 使用者還可以利用 Gradle 原生支援使用 Maven BOM 宣告相依性條件約束，從而使用 Spring AI BOM。
這是透過在 Gradle 組建指令碼的 dependencies 區段中新增「platform」相依性處理常式方法來實作的。

## 新增特定組件的相依性 {#add-dependencies}

[模組與 Starters](../reference/modules.md) 列出了 Spring AI 發佈的每個模組與 Spring Boot starter。
各個整合的頁面均有說明其所需的 starter 或模組：

- [模型提供者](../integrations/models/index.md)
- [向量儲存庫](../integrations/vector-stores/index.md)
- [工作階段與記憶體儲存庫](../integrations/stores/index.md)
- [文件讀取器](../integrations/document-readers/index.md)
- [Model Context Protocol](../mcp/index.md)