# 项目设置

本页介绍如何将 Spring AI 添加到 Maven 或 Gradle 构建中：构件仓库、Spring AI BOM 以及所用组件的模块。

::: info
Spring AI 2.1.x 需要 Java 17 或更高版本以及 Spring Boot 4.2.x。
:::

## Spring Initializr {#spring-initializr}

访问 [start.spring.io](https://start.spring.io/)，并为你全新的应用程序选择所需的 AI 模型和向量存储。

## 构件仓库 {#artifact-repositories}

### 正式版本 - 使用 Maven Central {#_releases_use_maven_central}

Spring AI 构件可在 Maven Central 中获取。
无需额外的仓库配置。
只需确保在构建文件中启用了 Maven Central 即可。

::: code-group

```xml [Maven]
<!-- Maven 构建默认包含 Maven Central。
     通常无需显式配置，
     但此处展示以供参考。 -->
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

要使用最新的开发版本（例如 `2.1.1-SNAPSHOT`），你需要在构建文件中添加以下快照仓库。

将以下仓库定义添加到你的 Maven 或 Gradle 构建文件中：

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

***注意：*** 在 Maven 中使用 Spring AI 快照版本时，请注意你的 Maven 镜像配置。
如果你在 `settings.xml` 中配置了类似如下的镜像：

```xml
<mirror>
    <id>my-mirror</id>
    <mirrorOf>*</mirrorOf>
    <url>https://my-company-repository.com/maven</url>
</mirror>
```

通配符 `*` 会将所有仓库请求重定向到你的镜像，从而阻止对 Spring 快照仓库的访问。
要解决此问题，请修改 `mirrorOf` 配置以排除 Spring 仓库：

```xml
<mirror>
    <id>my-mirror</id>
    <mirrorOf>*,!spring-snapshots,!central-portal-snapshots</mirrorOf>
    <url>https://my-company-repository.com/maven</url>
</mirror>
```

此配置允许 Maven 直接访问 Spring 快照仓库，同时其他依赖项仍使用你的镜像。

## 依赖管理 {#dependency-management}

Spring AI 物料清单（BOM）声明了特定 Spring AI 版本推荐使用的所有依赖项版本。
这是一个仅含 BOM 的版本，只包含依赖管理，不包含插件声明，也不直接引用 Spring 或 Spring Boot。
你可以使用 Spring Boot 父 POM，也可以使用 Spring Boot 的 BOM（`spring-boot-dependencies`）来管理 Spring Boot 版本。

将 BOM 添加到你的项目中：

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
  // 将以下内容替换为你希望使用的具体模块依赖项（例如 spring-ai-openai）或 starter 模块（例如 spring-ai-starter-model-openai）
  implementation 'org.springframework.ai:spring-ai-openai'
}
```

Gradle 用户还可以利用 Gradle 原生支持的 Maven BOM 声明依赖约束来使用 Spring AI BOM。
这可以通过在 Gradle 构建脚本的 dependencies 块中添加 “platform” 依赖项处理程序方法来实现。

## 为特定组件添加依赖项 {#add-dependencies}

[模块和 Starter](../reference/modules.md) 列出了 Spring AI 发布的所有模块和 Spring Boot starter。
每个集成页面都说明了它所需的 starter 或模块：

- [模型提供商 (Model Providers)](../integrations/models/index.md)
- [向量存储 (Vector Stores)](../integrations/vector-stores/index.md)
- [会话与内存存储 (Session and Memory Stores)](../integrations/stores/index.md)
- [文档读取器 (Document Readers)](../integrations/document-readers/index.md)
- [模型上下文协议 (Model Context Protocol)](../mcp/index.md)