---
title: "快速入门"
---

# 快速入门 {#_title}

本节提供了开始使用 Spring AI 的切入点。

请根据您的需求按照以下各小节的步骤进行操作。

::: info
Spring AI 2.0.x 支持 Spring Boot 4.0.x 和 4.1.x。
:::

## Spring Initializr {#spring-initializr}

访问 [start.spring.io](https://start.spring.io/) 并选择您希望在新的应用程序中使用的 AI 模型与向量存储（Vector Stores）。

## 构件仓库 {#artifact-repositories}

### 发布版本 - 使用 Maven Central {#_releases_use_maven_central}

Spring AI 构件可在 Maven Central 中获取。
无需额外的仓库配置。只需确保在构建文件中已启用 Maven Central 即可。

::: code-group

```xml [Maven]
<!-- Maven Central 默认包含在 Maven 构建中。
     通常您不需要显式配置它，
     在此展示仅为了清晰说明。 -->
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

### 快照 - 添加快照仓库 {#_snapshots_add_snapshot_repositories}

要使用最新的开发版本（例如 `2.0.0-SNAPSHOT`），您需要在构建文件中添加以下快照仓库。

将以下仓库定义添加到您的 Maven 或 Gradle 构建文件中：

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

***注意：*** 在 Maven 中使用 Spring AI 快照时，请注意您的 Maven 镜像配置。如果您在 `settings.xml` 中配置了类似如下的镜像：

```xml
<mirror>
    <id>my-mirror</id>
    <mirrorOf>*</mirrorOf>
    <url>https://my-company-repository.com/maven</url>
</mirror>
```

通配符 `*` 会将所有仓库请求重定向到您的镜像，从而导致无法访问 Spring 快照仓库。要解决此问题，请修改 `mirrorOf` 配置以排除 Spring 仓库：

```xml
<mirror>
    <id>my-mirror</id>
    <mirrorOf>*,!spring-snapshots,!central-portal-snapshots</mirrorOf>
    <url>https://my-company-repository.com/maven</url>
</mirror>
```

此配置允许 Maven 直接访问 Spring 快照仓库，同时针对其他依赖项仍继续使用您的镜像。

## 依赖管理 {#dependency-management}

Spring AI 物料清单（BOM）声明了指定版本的 Spring AI 所使用的所有依赖项推荐版本。
这是一个仅包含 BOM 的版本，仅包含依赖管理，不包含插件声明或对 Spring、Spring Boot 的直接引用。
您可以使用 Spring Boot 父 POM，也可以使用 Spring Boot 的 BOM（`spring-boot-dependencies`）来管理 Spring Boot 版本。

将 BOM 添加到您的项目中：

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
  // 请将以下内容替换为您希望使用的特定模块依赖项（例如 spring-ai-openai）或 starter 模块（例如 spring-ai-starter-model-openai）
  implementation 'org.springframework.ai:spring-ai-openai'
}
```

Gradle 用户还可以借助 Gradle 对使用 Maven BOM 声明依赖约束的原生支持来使用 Spring AI BOM。这是通过在 Gradle 构建脚本的 dependencies 部分中添加 “platform” 依赖处理程序方法来实现的。

## 为特定组件添加依赖项 {#add-dependencies}

文档中随后的每个小节都会说明您需要向项目构建系统中添加哪些依赖项。

- [聊天模型 (Chat Models)](./api/chatmodel.md)
- [嵌入模型 (Embeddings Models)](./api/embeddings.md)
- [图像生成模型 (Image Generation Models)](./api/imageclient.md)
- [转录模型 (Transcription Models)](./api/audio/transcriptions.md)
- [文本转语音 (TTS) 模型](./api/audio/speech.md)
- [向量数据库 (Vector Databases)](./api/vectordbs.md)

## Spring AI 示例 {#_spring_ai_samples}

有关 Spring AI 的更多资源和示例，请参阅[此页面](https://github.com/spring-ai-community/awesome-spring-ai)。