[//]: # (title: Kotlin-jpa 編譯器外掛程式)

`kotlin-jpa` 編譯器外掛程式為 Java Persistence API (JPA) 設定 Kotlin 專案。
JPA 有兩項與 Kotlin 預設行為衝突的需求：

* **零引數建構函式。** JPA 透過反射來具現化實體（此程序稱為 _hydration_），
  這需要一個零引數建構函式。Kotlin 類別預設不會宣告此類建構函式。
* **非 final 類別。** JPA 提供者會建立實體的代理子類別以支援延遲載入
  （例如用於 `@ManyToOne` 和 `@OneToOne` 關聯）。Kotlin 類別及其成員預設為 `final`，
  這會阻礙代理子類別的建立。如果實體不是 `open`，延遲載入將無法運作。

`kotlin-jpa` 外掛程式解決了這兩個問題。它是一個預先設定的包裝器，套用了：

* [`no-arg` 外掛程式](no-arg-plugin.md)，為帶有 JPA 註解的類別產生零引數建構函式。
* [`all-open` 外掛程式](all-open-plugin.md)，將帶有 JPA 註解的類別及其成員設為 `open`。

產生的建構函式帶有 `HIDDEN` 層級的 `@Deprecated` 註解，因此你可以從 Java 呼叫它，但無法從 Kotlin 呼叫。
JPA 則可以透過反射來呼叫它。

> 如果你使用 [start.spring.io](https://start.spring.io/#!language=kotlin) 並加入 JPA 相依性來產生專案樣板，
> `kotlin-jpa` 外掛程式會預設啟用。
>
{style="note"}

## 支援的 JPA 註解 {id="supported-jpa-annotations"}

JPA 註解存在於兩個套件命名空間中：較舊的 `javax.persistence` (Java EE) 以及較新的
`jakarta.persistence`（自 Jakarta EE 9 起引入，由 Spring Boot 3.x 及更新版本使用）。`kotlin-jpa` 外掛程式能辨識
這兩個命名空間，並自動為底層的 `no-arg` 與 `all-open` 外掛程式指定以下註解：

* `javax.persistence.Entity` 與 `jakarta.persistence.Entity`
* `javax.persistence.Embeddable` 與 `jakarta.persistence.Embeddable`
* `javax.persistence.MappedSuperclass` 與 `jakarta.persistence.MappedSuperclass`

請使用與你的架構版本相符之命名空間中的註解。你不需要為任一命名空間特別設定
此外掛程式：兩者皆已預設啟用。

## 套用外掛程式 {id="apply-the-plugin"}

### Gradle {id="gradle"}

在你的 `build.gradle(.kts)` 檔案中的 `plugins {}` 區塊加入 `kotlin-jpa` 外掛程式：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("jvm") version "%kotlinVersion%"  // 要使用的 Kotlin 版本
    kotlin("plugin.jpa") version "%kotlinVersion%" // Kotlin JPA 外掛程式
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

在 Maven 中，`kotlin-jpa` 外掛程式的支援是由 `kotlin-maven-noarg` 外掛程式提供的。
請將其加入至你的 `pom.xml` 檔案：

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

> 自 Kotlin 2.3.20 起，`kotlin-maven-noarg` 已隱式包含 `kotlin-maven-allopen`，
> 因此你不再需要明確新增 `all-open` 相依性。
>
{style="note"}

## 使用 `kotlin-jpa` 外掛程式 {id="use-the-kotlin-jpa-plugin"}

套用此外掛程式後，帶有常見 JPA 註解的類別會在編譯期變為 `open`，並獲得
零引數建構函式。你可以將實體編寫為一般類別，而無需手動新增 `open`
關鍵字或宣告零引數建構函式。

以下範例使用 `jakarta.persistence` 命名空間。如果你的架構仍在使用 Java EE，
請改從 `javax.persistence` 匯入相同的註解，此外掛程式均可處理：

```kotlin
import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.Id

@Entity
class Message(
    var text: String,
) {
    // kotlin-jpa 外掛程式使該類別成為 open，並產生一個
    // JPA 用於具現化它的零引數建構函式
    @Id
    @GeneratedValue
    var id: Long? = null
}
```

## JPA 實體的最佳實務 {id="best-practices-for-jpa-entities"}

套用此外掛程式可讓實體變為 `open` 並為其提供零引數建構函式，但某些 Kotlin 慣用法仍
與 JPA 提供者管理實體的方式存在衝突。請遵循以下準則以避免常見問題：

* **使用一般類別，而非 `data class`。** 資料類別偏好使用不可變的 `val` 屬性，並根據所有屬性衍生出
  `equals()`、`hashCode()` 與 `toString()`。對於實體而言，這會破壞代理，且 `toString()`
  或 `equals()` 可能會觸發對延遲關聯的額外查詢。請將實體建模為一般類別（此外掛程式會將它們設為
  `open`），並將資料類別保留給 DTO 與查詢結果使用。
* **將對應屬性宣告為 `var`。** JPA 在為實體填入資料時會設定欄位，因此對應屬性必須是可變的。
* **將產生的識別碼設為可為 null 且可變。** `@GeneratedValue` 識別碼在實體持久化之前為
  `null`，因此請將其宣告為 `var id: Long? = null`。
  
  > 在 Kotlin 中，你無法在基元型別上使用 `lateinit`。
  >
  {style="note"}
  
* **僅根據識別碼與型別來實作 `equals()` 和 `hashCode()`**，而非所有屬性。這樣可以使它們在實體生命週期中保持穩定，
  並避免載入延遲欄位。

若要深入了解這些陷阱，請參閱
[How to avoid common pitfalls with JPA and Kotlin](https://blog.jetbrains.com/idea/2026/01/how-to-avoid-common-pitfalls-with-jpa-and-kotlin/) 部落格文章。

> 你也可以使用我們[準備的技能](https://github.com/Kotlin/kotlin-agent-skills/blob/main/skills/kotlin-backend-jpa-entity-mapping/SKILL.md)，將實體對應的設計交給你選擇的 AI agent。
> 請記住，AI 處理結果並非完全可預測。
>
{style="tip"}

## 涵蓋沒有 JPA 註解的類別 {id="cover-classes-without-jpa-annotations"}

`kotlin-jpa` 外掛程式僅設定了[支援的 JPA 註解](#supported-jpa-annotations)。若要為未帶有 JPA 註解的型別產生零引數
建構函式或將類別設為 `open`，請宣告你自己的註解，並向底層的 `no-arg` 和 `all-open` 外掛程式註冊該註解：

1. 宣告你自己的註解：

   ```kotlin
   package com.example

   annotation class OpenNoArgAnnotation
   ```

2. 在你的建置檔案中，向底層外掛程式註冊該註解：

   <tabs group="build-script">
   <tab title="Gradle (Kotlin)" group-key="kotlin">

   在你的 `build.gradle.kts` 檔案中，於透過 `kotlin-jpa` 外掛程式提供的 `noArg {}` 和 `allOpen {}` 區塊中註冊該註解：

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

   在你的 `build.gradle` 檔案中，於透過 `kotlin-jpa` 外掛程式提供的 `noArg {}` 和 `allOpen {}` 區塊中註冊該註解：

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

   在你的 `pom.xml` 檔案中，將 `no-arg:annotation` 和 `all-open:annotation` 選項新增至 `kotlin-maven-plugin` 設定：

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
               <!-- 多個註解請新增多行 -->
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

3. 標記未帶有 JPA 註解的類別：

   ```kotlin
   package com.example

   import jakarta.persistence.Entity
   import jakarta.persistence.GeneratedValue
   import jakarta.persistence.Id

   // 自動由 kotlin-jpa 外掛程式處理
   @Entity
   class Message(
       var text: String,
   ) {
       @Id
       @GeneratedValue
       var id: Long? = null
   }

   // 自訂註解使該類別成為 open
   // 並產生零引數建構函式
   @OpenNoArgAnnotation
   class MessageMetadata(
       var author: String,
   )
   ```

如需更多詳細資訊，請參閱 [`no-arg`](no-arg-plugin.md) 和 [`all-open`](all-open-plugin.md)。

## 後續步驟 {id="what-s-next"}

* 閱讀關於[如何避免常見實體對應問題](https://blog.jetbrains.com/idea/2026/01/how-to-avoid-common-pitfalls-with-jpa-and-kotlin/)的部落格文章。
* 對於需要類別為 `open` 的 Spring 應用程式，請使用 [`kotlin-spring` 外掛程式](kotlin-spring-plugin.md)，
  它會使用 Spring 註解（例如 `@Component`、`@Transactional` 和 `@Configuration`）來設定 `all-open` 外掛程式。
* 透過[開始使用 Spring Boot 與 Kotlin](jvm-get-started-spring-boot.md) 教學建立你的第一個 Spring Boot 應用程式。