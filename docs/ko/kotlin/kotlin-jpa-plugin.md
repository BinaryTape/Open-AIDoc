[//]: # (title: Kotlin-jpa 컴파일러 플러그인)

`kotlin-jpa` 컴파일러 플러그인은 Kotlin 프로젝트를 JPA(Java Persistence API)에 맞게 구성합니다.
JPA에는 Kotlin의 기본 동작과 상충하는 두 가지 요구 사항이 있습니다.

* **인자 없는 생성자(Zero-argument constructor):** JPA는 리플렉션을 통해 엔티티를 인스턴스화하므로(_하이드레이션(hydration)_이라고 하는 프로세스),
  인자 없는 생성자가 필요합니다. 하지만 Kotlin 클래스는 기본적으로 이를 선언하지 않습니다.
* **Non-final 클래스:** JPA 제공자(Provider)는 지연 로딩(lazy loading)을 지원하기 위해(예: `@ManyToOne` 및 `@OneToOne` 연관 관계)
  엔티티의 프록시 서브클래스를 생성합니다. Kotlin 클래스와 그 멤버는 기본적으로 `final`이므로 이러한 동작이 불가능합니다.
  엔티티가 `open` 상태가 아니면 지연 로딩이 작동하지 않습니다.

`kotlin-jpa` 플러그인은 이 두 가지 문제를 모두 해결합니다. 이 플러그인은 다음을 적용하는 사전 구성된 래퍼(wrapper)입니다.

* JPA 애너테이션이 추가된 클래스에 인자 없는 생성자를 생성하는 [`no-arg` 플러그인](no-arg-plugin.md)
* JPA 애너테이션이 추가된 클래스와 그 멤버를 `open`으로 만들어 주는 [`all-open` 플러그인](all-open-plugin.md)

생성된 생성자에는 `HIDDEN` 수준의 `@Deprecated` 애너테이션이 붙으므로 Java에서는 호출할 수 있지만 Kotlin에서는 직접 호출할 수 없습니다.
JPA는 리플렉션을 통해 이 생성자를 호출할 수 있습니다.

> JPA 의존성을 포함하여 [start.spring.io](https://start.spring.io/#!language=kotlin)에서 프로젝트 템플릿을 생성하면
> `kotlin-jpa` 플러그인이 기본적으로 활성화됩니다.
>
{style="note"}

## 지원되는 JPA 애너테이션 {id="supported-jpa-annotations"}

JPA 애너테이션은 기존의 `javax.persistence`(Java EE)와 최신의 `jakarta.persistence`(Jakarta EE 9 이후, Spring Boot 3.x 이상에서 사용)라는
두 개의 패키지 네임스페이스로 나뉩니다. `kotlin-jpa` 플러그인은 두 네임스페이스를 모두 인식하며,
내부의 `no-arg` 및 `all-open` 플러그인을 위해 다음 애너테이션을 자동으로 지정합니다.

* `javax.persistence.Entity` 및 `jakarta.persistence.Entity`
* `javax.persistence.Embeddable` 및 `jakarta.persistence.Embeddable`
* `javax.persistence.MappedSuperclass` 및 `jakarta.persistence.MappedSuperclass`

사용 중인 프레임워크 버전에 일치하는 네임스페이스의 애너테이션을 사용하세요.
두 네임스페이스 모두 기본으로 활성화되어 있으므로 플러그인을 별도로 구성할 필요가 없습니다.

## 플러그인 적용하기 {id="apply-the-plugin"}

### Gradle {id="gradle"}

`build.gradle(.kts)` 파일의 `plugins {}` 블록에 `kotlin-jpa` 플러그인을 추가합니다.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("jvm") version "%kotlinVersion%"  // 사용할 Kotlin 버전
    kotlin("plugin.jpa") version "%kotlinVersion%" // Kotlin JPA 플러그인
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

Maven에서는 `kotlin-maven-noarg` 플러그인을 통해 `kotlin-jpa` 플러그인에 대한 지원을 제공합니다.
`pom.xml` 파일에 다음과 같이 추가합니다.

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

> Kotlin 2.3.20부터는 `kotlin-maven-noarg`가 `kotlin-maven-allopen`을 암시적으로 포함하므로,
> 더 이상 `all-open` 의존성을 명시적으로 추가할 필요가 없습니다.
>
{style="note"}

## `kotlin-jpa` 플러그인 사용하기 {id="use-the-kotlin-jpa-plugin"}

플러그인을 적용하면 일반적인 JPA 애너테이션이 붙은 클래스가 컴파일 시점에 `open`이 되고 인자 없는 생성자가 추가됩니다.
따라서 `open` 키워드를 추가하거나 인자 없는 생성자를 직접 선언하지 않고도 일반 클래스로 엔티티를 작성할 수 있습니다.

다음 예제에서는 `jakarta.persistence` 네임스페이스를 사용합니다. 프레임워크에서 여전히 Java EE를 사용하는 경우에는
`javax.persistence`에서 동일한 애너테이션을 임포트하면 되며, 플러그인이 두 가지 모두 처리합니다.

```kotlin
import jakarta.persistence.Entity
import jakarta.persistence.GeneratedValue
import jakarta.persistence.Id

@Entity
class Message(
    var text: String,
) {
    // kotlin-jpa 플러그인이 이 클래스를 open으로 만들고,
    // JPA가 인스턴스화하는 데 사용하는 인자 없는 생성자를 생성합니다.
    @Id
    @GeneratedValue
    var id: Long? = null
}
```

## JPA 엔티티를 위한 모범 사례 {id="best-practices-for-jpa-entities"}

플러그인을 적용하면 엔티티가 `open`이 되고 인자 없는 생성자가 추가되지만, 몇 가지 Kotlin 관용구는
여전히 JPA 제공자의 엔티티 관리 방식과 충돌할 수 있습니다. 자주 발생하는 문제를 방지하려면 다음 지침을 따르세요.

* **`data class` 대신 일반 클래스를 사용하세요.** 데이터 클래스는 불변(immutable) `val` 프로퍼티를 권장하며,
  모든 프로퍼티를 기반으로 `equals()`, `hashCode()`, `toString()`을 파생합니다. 엔티티의 경우 이는 프록시 동작을 깨뜨리며,
  `toString()`이나 `equals()` 호출 시 지연 연관 관계에 대해 불필요한 쿼리를 추가로 유발할 수 있습니다. 엔티티는 일반 클래스로 모델링하고(플러그인이
  `open`으로 만들어 줌), 데이터 클래스는 DTO나 쿼리 결과용으로만 사용하세요.
* **매핑된 프로퍼티는 `var`로 선언하세요.** JPA는 엔티티를 하이드레이션할 때 필드를 설정하므로 매핑된 프로퍼티는 가변(mutable)이어야 합니다.
* **생성된 식별자(Identifier)는 널 허용(Nullable) 및 가변(Mutable)으로 만드세요.** `@GeneratedValue` 식별자는 엔티티가
  영속화되기 전까지 `null`이므로 `var id: Long? = null`과 같이 선언하세요.
  
  > Kotlin에서는 기본형(primitive types)에 `lateinit`을 사용할 수 없습니다.
  >
  {style="note"}
  
* **`equals()`와 `hashCode()`는 모든 프로퍼티가 아닌 식별자와 타입에만 기반하도록 구현하세요.** 이렇게 하면
  엔티티 수명 주기 전반에 걸쳐 일관성을 유지할 수 있고 지연 로딩 필드가 불필요하게 로드되는 것을 방지할 수 있습니다.

이러한 문제점에 대한 자세한 내용은 [JPA와 Kotlin 사용 시 흔히 발생하는 함정을 피하는 방법(How to avoid common pitfalls with JPA and Kotlin)](https://blog.jetbrains.com/idea/2026/01/how-to-avoid-common-pitfalls-with-jpa-and-kotlin/) 블로그 게시글을 참조하세요.

> [사전 준비된 스킬(prepared skill)](https://github.com/Kotlin/kotlin-agent-skills/blob/main/skills/kotlin-backend-jpa-entity-mapping/SKILL.md)을 활용하여 원하는 AI 에이전트에게 엔티티 매핑 설계를 맡길 수도 있습니다.
> 단, AI 처리 결과는 완전히 예측 가능하지 않을 수 있다는 점을 유의하세요.
>
{style="tip"}

## JPA 애너테이션이 없는 클래스 처리하기 {id="cover-classes-without-jpa-annotations"}

`kotlin-jpa` 플러그인은 [지원되는 JPA 애너테이션](#supported-jpa-annotations)만 구성합니다. JPA 애너테이션이 붙어 있지 않은 타입에 대해
인자 없는 생성자를 생성하거나 클래스를 `open`으로 만들려면 커스텀 애너테이션을 선언하고
이를 내부의 `no-arg` 및 `all-open` 플러그인에 등록하세요.

1. 커스텀 애너테이션을 선언합니다.

   ```kotlin
   package com.example

   annotation class OpenNoArgAnnotation
   ```

2. 빌드 파일에서 해당 애너테이션을 내부 플러그인에 등록합니다.

   <tabs group="build-script">
   <tab title="Gradle (Kotlin)" group-key="kotlin">

   `build.gradle.kts` 파일에서 `kotlin-jpa` 플러그인을 통해 제공되는 `noArg {}` 및 `allOpen {}` 블록에 애너테이션을 등록합니다.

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

   `build.gradle` 파일에서 `kotlin-jpa` 플러그인을 통해 제공되는 `noArg {}` 및 `allOpen {}` 블록에 애너테이션을 등록합니다.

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

   `pom.xml` 파일에서 `kotlin-maven-plugin` 설정에 `no-arg:annotation` 및 `all-open:annotation` 옵션을 추가합니다.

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
               <!-- 여러 애너테이션을 사용할 경우 여러 줄로 추가 -->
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

3. JPA 애너테이션이 없는 클래스에 해당 애너테이션을 추가합니다.

   ```kotlin
   package com.example

   import jakarta.persistence.Entity
   import jakarta.persistence.GeneratedValue
   import jakarta.persistence.Id

   // kotlin-jpa 플러그인에 의해 자동으로 적용됨
   @Entity
   class Message(
       var text: String,
   ) {
       @Id
       @GeneratedValue
       var id: Long? = null
   }

   // 커스텀 애너테이션을 통해 클래스가 open이 되고
   // 인자 없는 생성자가 생성됨
   @OpenNoArgAnnotation
   class MessageMetadata(
       var author: String,
   )
   ```

자세한 내용은 [`no-arg`](no-arg-plugin.md) 및 [`all-open`](all-open-plugin.md) 문서를 참조하세요.

## 다음 단계 {id="what-s-next"}

* [흔히 발생하는 엔티티 매핑 문제를 방지하는 방법(How to avoid common entity-mapping issues)](https://blog.jetbrains.com/idea/2026/01/how-to-avoid-common-pitfalls-with-jpa-and-kotlin/) 블로그 게시글을 읽어보세요.
* 클래스가 `open`이어야 하는 Spring 애플리케이션의 경우, `@Component`, `@Transactional`, `@Configuration`과 같은 Spring 애너테이션과 함께 `all-open` 플러그인을 구성하는 [`kotlin-spring` 플러그인](kotlin-spring-plugin.md)을 사용하세요.
* [Spring Boot 및 Kotlin 시작하기](jvm-get-started-spring-boot.md) 튜토리얼을 통해 첫 번째 Spring Boot 애플리케이션을 만들어 보세요.