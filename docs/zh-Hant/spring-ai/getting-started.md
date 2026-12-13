---
title: "快速入門"
---

# 快速入門 {#_title}

本節提供開始使用 Spring AI 的切入點。

您應根據自身需求，依照以下各節中的步驟操作。

::: info
Spring AI 2.0.x 支援 Spring Boot 4.0.x 與 4.1.x。
:::

## Spring Initializr {#spring-initializr}

前往 [start.spring.io](https://start.spring.io/) 並選取您想要在新應用程式中使用的 AI 模型與向量存儲庫 (Vector Stores)。

## 構件倉庫 {#artifact-repositories}

### 正式版本 - 使用 Maven Central {#_releases_use_maven_central}

Spring AI 構件可於 Maven Central 取得。
無需進行額外的存儲庫設定。只需確認您的建置檔已啟用 Maven Central 即可。

::: code-group

```xml [Maven]
<!-- Maven Central 預設包含在 Maven 建置中。
     您通常不需要明確進行設定，
     此處展示僅為清楚說明。 -->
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

### 快照 - 新增快照存儲庫 {#_snapshots_add_snapshot_repositories}

若要使用最新的開發版本（例如 `2.0.0-SNAPSHOT`），您需要在建置檔中新增以下快照存儲庫。

將以下存儲庫定義新增至您的 Maven 或 Gradle 建置檔：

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

***注意：*** 在將 Maven 與 Spring AI 快照搭配使用時，請注意您的 Maven 鏡像 (mirror) 設定。若您在 `settings.xml` 中設定了如下的鏡像：

```xml
<mirror>
    <id>my-mirror</id>
    <mirrorOf>*</mirrorOf>
    <url>https://my-company-repository.com/maven</url>
</mirror>
```

萬用字元 `*` 會將所有存儲庫請求重新導向至您的鏡像，進而阻止對 Spring 快照存儲庫的存取。若要修正此問題，請修改 `mirrorOf` 設定以排除 Spring 存儲庫：

```xml
<mirror>
    <id>my-mirror</id>
    <mirrorOf>*,!spring-snapshots,!central-portal-snapshots</mirrorOf>
    <url>https://my-company-repository.com/maven</url>
</mirror>
```

此設定允許 Maven 直接存取 Spring 快照存儲庫，同時仍將您的鏡像用於其他相依性。

## 相依性管理 {#dependency-management}

Spring AI 物料清單 (BOM) 宣告了指定 Spring AI 版本所使用的所有相依性的建議版本。
這是一個僅包含 BOM 的版本，僅包含相依性管理，不包含外掛程式宣告或對 Spring 或 Spring Boot 的直接參照。
您可以使用 Spring Boot 父 POM，或是使用來自 Spring Boot 的 BOM (`spring-boot-dependencies`) 來管理 Spring Boot 版本。

將 BOM 新增至您的專案：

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
  // 請將以下內容替換為您想要使用的特定模組相依性（例如 spring-ai-openai）或 starter 模組（例如 spring-ai-starter-model-openai）
  implementation 'org.springframework.ai:spring-ai-openai'
}
```

Gradle 使用者也可以利用 Gradle 透過 Maven BOM 宣告相依性條件約束的原生支援，來使用 Spring AI BOM。此操作是透過在 Gradle 建置指令碼的 dependencies 區段新增「platform」相依性處理常式方法來實作的。

## 為特定組建新增相依性 {#add-dependencies}

文件中的以下各節說明了您需要新增至專案建構系統的相依性。

- [聊天模型](./api/chatmodel.md)
- [嵌入模型](./api/embeddings.md)
- [影像生成模型](./api/imageclient.md)
- [轉錄模型](./api/audio/transcriptions.md)
- [語音合成 (TTS) 模型](./api/audio/speech.md)
- [向量資料庫](./api/vectordbs.md)

## Spring AI 範例 {#_spring_ai_samples}

請參閱[此頁面](https://github.com/spring-ai-community/awesome-spring-ai)以取得更多與 Spring AI 相關的資源與範例。