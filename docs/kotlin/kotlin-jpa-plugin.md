[//]: # (title: Kotlin-jpa 编译器插件)

`kotlin-jpa` 编译器插件用于为 Java 持久化 API (JPA) 配置 Kotlin 项目。
JPA 有两个与 Kotlin 默认设置相冲突的要求：

* **零实参构造函数。** JPA 通过反射实例化实体（这一过程称为*注水 (hydration)*），这需要一个零实参构造函数。Kotlin 类默认不会声明该构造函数。
* **非 final 类。** JPA 提供程序会为实体创建代理子类以支持延迟加载（例如针对 `@ManyToOne` 和 `@OneToOne` 关联）。Kotlin 类及其成员默认均为 `final`，这会阻止该行为。如果实体不是 `open` 的，延迟加载将无法正常工作。

`kotlin-jpa` 插件同时解决了这两个问题。它是一个预配置的包装器，应用了以下插件：

* [`no-arg` 插件](no-arg-plugin.md)：为带有 JPA 注解的类生成零实参构造函数。
* [`all-open` 插件](all-open-plugin.md)：使带有 JPA 注解的类及其成员变为 `open`。

生成的构造函数带有 `HIDDEN` 级别的 `@Deprecated` 注解，因此你可以从 Java 调用它，但不能从 Kotlin 中调用。JPA 可以通过反射调用它。

> 如果使用 [start.spring.io](https://start.spring.io/#!language=kotlin) 并包含 JPA 依赖项来生成项目模板，则 `kotlin-jpa` 插件默认已启用。
>
{style="note"}

## 支持的 JPA 注解 {id="supported-jpa-annotations"}

JPA 注解存在于两个软件包命名空间中：较旧的 `javax.persistence`（Java EE）和较新的 `jakarta.persistence`（自 Jakarta EE 9 起引入，由 Spring Boot 3.x 及更高版本使用）。`kotlin-jpa` 插件可以识别这两个命名空间，并自动为底层的 `no-arg` 和 `all-open` 插件指定以下注解：

* `javax.persistence.Entity` 和 `jakarta.persistence.Entity`
* `javax.persistence.Embeddable` 和 `jakarta.persistence.Embeddable`
* `javax.persistence.MappedSuperclass` 和 `jakarta.persistence.MappedSuperclass`

请使用与你的框架版本相符的命名空间中的注解。你无需针对任何一个命名空间专门配置该插件：两者默认均已启用。

## 应用插件 {id="apply-the-plugin"}

### Gradle {id="gradle"}

在 `build.gradle(.kts)` 文件的 `plugins {}` 块中添加 `kotlin-jpa` 插件：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("jvm") version "%kotlinVersion%"  // 要使用的 Kotlin 版本
    kotlin("plugin.jpa") version "%kotlinVersion%" // Kotlin JPA 插件
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id "org.jetbrains.kotlin.jvm" version "%kotlinVersion%"
    id "org.jetbrains.kotlin.plugin.jpa" version "%kotlinVersion%"
}
```

</tab>
</tabs>

### Maven {id="maven"}

在 Maven 中，对 `kotlin-jpa` 插件的支持由 `kotlin-maven-noarg` 插件提供。将其添加到你的 `pom.xml` 文件中：

```xml
<properties>
    <kotlin.version>%kotlinVersion%</kotlin.version>
</properties>

<plugin>
    <groupId>org.jetbrains.kotlin</groupId>
    <artifactId>kotlin-maven-plugin</artifactId>
    <version>${kotlin.version}</version>
    <configuration>
        <compilerPlugins>
            <plugin>jpa</plugin>
        </compilerPlugins>
    </configuration>
    <dependencies>
        <dependency>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-noarg</artifactId>
            <version>${kotlin.version}</version>
        </dependency>
    </dependencies>
</plugin>
```

> 自 Kotlin 2.3.20 起，`kotlin-maven-noarg` 隐式包含了 `kotlin-maven-allopen`，因此你不再需要显式添加 `all-open` 依赖项。
>
{style="note"}

## 使用 `kotlin-jpa` 插件 {id="use-the-kotlin-jpa-plugin"}

应用该插件后，在编译时，使用常见 JPA 注解标记的类将变为 `open`，并获得一个零实参构造函数。你可以将实体编写为常规类，而无需手动添加 `open` 关键字或声明零实参构造函数。

以下示例使用了 `jakarta.persistence` 命名空间。如果你的框架仍在使用 Java EE，请改为从 `javax.persistence` 导入相同的注解，该插件对两者均提供支持：

```kotlin
import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.Id

@Entity
class Message(
    var text: String,
) {
    // kotlin-jpa 插件会使此类变为 open，
    // 并生成一个 JPA 用于其实例化的零实参构造函数
    @Id
    @GeneratedValue
    var id: Long? = null
}
```

## JPA 实体的最佳做法 {id="best-practices-for-jpa-entities"}

应用该插件会使实体变为 `open` 并赋予它们一个零实参构造函数，但某些 Kotlin 惯用法仍与 JPA 提供程序管理实体的方式相冲突。请遵循以下准则以避免常见问题：

* **使用常规类，而非 `data class`。** 数据类倾向于使用不可变的 `val` 属性，并根据所有属性派生 `equals()`、`hashCode()` 和 `toString()`。对于实体而言，这会破坏代理机制，且 `toString()` 或 `equals()` 可能会在延迟关联上触发额外的查询。请将实体建模为常规类（插件会使它们变为 `open`），并仅将数据类保留用于 DTO 和查询结果。
* **将映射属性声明为 `var`。** JPA 在装载实体时会设置字段，因此映射属性必须是可变的。
* **使生成的标识符可为 null 且可变。** 在实体持久化之前，带有 `@GeneratedValue` 的标识符为 `null`，因此应将其声明为 `var id: Long? = null`。
  
  > 在 Kotlin 中，不能在基本类型上使用 `lateinit`。
  >
  {style="note"}
  
* **仅基于标识符和类型来实现 `equals()` 与 `hashCode()`**，而不是基于所有属性。这可以使它们在整个实体生命周期中保持稳定，并避免加载延迟字段。

有关这些陷阱的详细讨论，请参阅博客文章 [How to avoid common pitfalls with JPA and Kotlin](https://blog.jetbrains.com/idea/2026/01/how-to-avoid-common-pitfalls-with-jpa-and-kotlin/)。

> 你还可以使用我们[准备好的技能 (skill)](https://github.com/Kotlin/kotlin-agent-skills/blob/main/skills/kotlin-backend-jpa-entity-mapping/SKILL.md)，将实体映射的设计交由你选择的 AI 代理处理。请记住，AI 的处理结果并非完全可预测。
>
{style="tip"}

## 覆盖未添加 JPA 注解的类 {id="cover-classes-without-jpa-annotations"}

`kotlin-jpa` 插件仅配置[受支持的 JPA 注解](#supported-jpa-annotations)。若要为未带有 JPA 注解的类型生成零实参构造函数或使其变为 `open` 类，请声明你自己的注解，并将其注册到底层的 `no-arg` 和 `all-open` 插件中：

1. 声明你自己的注解：

   ```kotlin
   package com.example

   annotation class OpenNoArgAnnotation
   ```

2. 在构建文件中向底层插件注册该注解：

   <tabs group="build-script">
   <tab title="Gradle (Kotlin)" group-key="kotlin">

   在 `build.gradle.kts` 文件中，通过 `kotlin-jpa` 插件提供的 `noArg {}` 和 `allOpen {}` 块注册该注解：

   ```kotlin
   plugins {
       kotlin("jvm") version "%kotlinVersion%"
       kotlin("plugin.jpa") version "%kotlinVersion%"
   }

   noArg {
       annotation("com.example.OpenNoArgAnnotation")
   }

   allOpen {
       annotation("com.example.OpenNoArgAnnotation")
   }
   ```

   </tab>
   <tab title="Gradle (Groovy)" group-key="groovy">

   在 `build.gradle` 文件中，通过 `kotlin-jpa` 插件提供的 `noArg {}` 和 `allOpen {}` 块注册该注解：

   ```groovy
   plugins {
       id "org.jetbrains.kotlin.jvm" version "%kotlinVersion%"
       id "org.jetbrains.kotlin.plugin.jpa" version "%kotlinVersion%"
   }

   noArg {
       annotation("com.example.OpenNoArgAnnotation")
   }

   allOpen {
       annotation("com.example.OpenNoArgAnnotation")
   }
   ```

   </tab>
   <tab title="Maven" group-key="maven">

   在 `pom.xml` 文件中，将 `no-arg:annotation` 和 `all-open:annotation` 选项添加到 `kotlin-maven-plugin` 配置中：

   ```xml
   <properties>
       <kotlin.version>%kotlinVersion%</kotlin.version>
   </properties>

   <plugin>
       <groupId>org.jetbrains.kotlin</groupId>
       <artifactId>kotlin-maven-plugin</artifactId>
       <version>${kotlin.version}</version>
       <configuration>
           <compilerPlugins>
               <plugin>jpa</plugin>
           </compilerPlugins>

           <pluginOptions>
               <!-- 若有多个注解，请添加多行 -->
               <option>no-arg:annotation=com.example.OpenNoArgAnnotation</option>
               <option>all-open:annotation=com.example.OpenNoArgAnnotation</option>
           </pluginOptions>
       </configuration>
       <dependencies>
           <dependency>
               <groupId>org.jetbrains.kotlin</groupId>
               <artifactId>kotlin-maven-noarg</artifactId>
               <version>${kotlin.version}</version>
           </dependency>
       </dependencies>
   </plugin>
   ```

   </tab>
   </tabs>

3. 标记未带有 JPA 注解的类：

   ```kotlin
   package com.example

   import jakarta.persistence.Entity
   import jakarta.persistence.GeneratedValue
   import jakarta.persistence.Id

   // 自动由 kotlin-jpa 插件覆盖
   @Entity
   class Message(
       var text: String,
   ) {
       @Id
       @GeneratedValue
       var id: Long? = null
   }

   // 自定义注解使此类变为 open
   // 并生成一个零实参构造函数
   @OpenNoArgAnnotation
   class MessageMetadata(
       var author: String,
   )
   ```

有关更多详细信息，请参阅 [`no-arg`](no-arg-plugin.md) 与 [`all-open`](all-open-plugin.md)。

## 后续步骤 {id="what-s-next"}

* 阅读关于[如何避免常见实体映射问题](https://blog.jetbrains.com/idea/2026/01/how-to-avoid-common-pitfalls-with-jpa-and-kotlin/)的博客文章。
* 对于需要类为 `open` 的 Spring 应用程序，请使用 [`kotlin-spring` 插件](kotlin-spring-plugin.md)，该插件使用 `@Component`、`@Transactional` 和 `@Configuration` 等 Spring 注解来配置 `all-open` 插件。
* 按照 [Spring Boot 与 Kotlin 入门指南](jvm-get-started-spring-boot.md)教程创建你的第一个 Spring Boot 应用程序。