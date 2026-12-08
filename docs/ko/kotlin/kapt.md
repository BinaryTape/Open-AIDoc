[//]: # (title: kapt 컴파일러 플러그인)

<tldr>

* 다음과 같은 경우 **kapt**를 사용하세요.
   * Maven 프로젝트를 사용하는 경우.
   * Gradle 프로젝트를 사용하지만, 필요한 Java 애노테이션 프로세서가 아직 KSP를 지원하지 않는 경우. [지원되는 라이브러리 목록 보기](ksp-overview.md#supported-libraries).
* 다음과 같은 경우 **[KSP](ksp-overview.md)**를 사용하세요.
   * Gradle 프로젝트를 사용하고, 필요한 Java 애노테이션 프로세서가 KSP를 지원하는 경우.
   * 자체 애노테이션 프로세서를 직접 만들고자 하는 경우.

</tldr>

kapt 컴파일러 플러그인을 사용하면 Kotlin에서 기존 Java 애노테이션 프로세서를 사용할 수 있으며, Maven과 Gradle 모두에서 작동합니다.
Kotlin 소스 코드로부터 스텁(stub) 파일을 생성한 다음, 해당 스텁에 대해 Java 애노테이션 프로세서를 실행합니다.

이를 통해 [MapStruct](https://mapstruct.org/)나 [Data Binding](https://developer.android.com/topic/libraries/data-binding/index.html)과 같은 라이브러리에 대해 Kotlin 프로젝트에서 Java 기반의 애노테이션 처리를 수행할 수 있습니다.

> kapt는 IntelliJ 빌드 시스템에서 지원되지 않습니다. IntelliJ IDEA에서 애노테이션 처리를 다시 실행하려면 **Maven** 도구 창에서 빌드를 실행하세요.
>
{style="warning"}

## 플러그인 설정 {id="set-up-the-plugin"}

[Gradle](#set-up-in-gradle), [Maven](#set-up-in-maven)에 대해 kapt 플러그인을 구성하거나 [명령줄(CLI)](#cli)에서 사용할 수 있습니다.

### Gradle {id="set-up-in-gradle"}

Gradle에서 kapt를 사용하려면 다음 단계를 따르세요.

1. 빌드 스크립트 파일 `build.gradle(.kts)`에 `kapt` Gradle 플러그인을 적용합니다.

   <tabs group="build-script">
   <tab title="Kotlin" group-key="kotlin">

   ```kotlin
   plugins {
       kotlin("kapt") version "%kotlinVersion%"
   }
   ```

   </tab>
   <tab title="Groovy" group-key="groovy">

   ```groovy
   plugins {
       id "org.jetbrains.kotlin.kapt" version "%kotlinVersion%"
   }
   ```

   </tab>
   </tabs>

2. `dependencies {}` 블록에서 `kapt` 구성을 사용하여 해당 의존성을 추가합니다.

   <tabs group="build-script">
   <tab title="Kotlin" group-key="kotlin">

   ```kotlin
   dependencies {
       kapt("groupId:artifactId:version")
   }
   ```

   </tab>
   <tab title="Groovy" group-key="groovy">

   ```groovy
   dependencies {
       kapt 'groupId:artifactId:version'
   }
   ```

   </tab>
   </tabs>

3. 이전에 애노테이션 프로세서용 [Android 지원](https://developer.android.com/build/annotation-processors)을 사용했다면, `annotationProcessor` 구성 사용을 `kapt`로 변경합니다. 프로젝트에 Java 클래스가 포함되어 있는 경우 kapt 플러그인이 해당 클래스도 함께 처리합니다.

   `androidTest` 또는 `test` 소스에 애노테이션 프로세서를 사용하는 경우 해당 `kapt` 구성의 이름은 각각 `kaptAndroidTest` 및 `kaptTest`입니다. `kaptAndroidTest`와 `kaptTest`는 `kapt`를 확장하므로, `kapt` 의존성을 제공하면 프로덕션 소스와 테스트 모두에서 사용할 수 있습니다.

### Maven {id="set-up-in-maven"}

설정을 단순화하기 위해 [`<extensions>` 옵션](#automatic-configuration)을 사용하거나, kapt 실행을 완전히 제어하기 위해 [수동 구성](#manual-configuration)을 사용하여 kapt를 설정할 수 있습니다.

#### 자동 구성 {id="automatic-configuration"}

Kotlin Maven 플러그인에 `<extensions>` 옵션을 활성화하여 kapt 구성을 단순화할 수 있습니다. 이 경우 골(goal)이나 소스 디렉터리를 포함한 kapt의 `<execution>` 섹션을 수동으로 설정할 필요가 없습니다.

kapt를 자동으로 구성하려면 `pom.xml` 빌드 파일의 `kotlin-maven-plugin`에 `<extensions>` 옵션을 `true`로 설정하세요.

```xml
<plugin>
    <groupId>org.jetbrains.kotlin</groupId>
    <artifactId>kotlin-maven-plugin</artifactId>
    <version>${kotlin.version}</version>
    <extensions>true</extensions>
    <configuration>
        <annotationProcessorPaths>
            <!-- 여기에 애노테이션 프로세서를 지정하세요 -->
            <annotationProcessorPath>
                <groupId>org.mapstruct</groupId>
                <artifactId>mapstruct-processor</artifactId>
                <version>1.6.3</version>
            </annotationProcessorPath>
        </annotationProcessorPaths>
    </configuration>
</plugin>
```

`<extensions>` 옵션에 대한 자세한 내용은 [자동 구성](maven-configure-project.md#automatic-configuration)을 참조하세요.

#### 수동 구성 {id="manual-configuration"}

Kotlin Maven 프로젝트에서 kapt를 수동으로 설정하려면 `compile` 실행 전에 `kotlin-maven-plugin`의 `kapt` 골(goal) 실행을 추가하세요.

```xml
<execution>
    <id>kapt</id>
    <goals>
        <goal>kapt</goal>
    </goals>
    <configuration>
        <sourceDirs>
            <sourceDir>src/main/kotlin</sourceDir>
            <sourceDir>src/main/java</sourceDir>
        </sourceDirs>
        <annotationProcessorPaths>
            <!-- 여기에 애노테이션 프로세서를 지정하세요 -->
            <annotationProcessorPath>
                <groupId>org.mapstruct</groupId>
                <artifactId>mapstruct-processor</artifactId>
                <version>1.6.3</version>
            </annotationProcessorPath>
        </annotationProcessorPaths>
    </configuration>
</execution>
```

애노테이션 처리 모드를 구성하려면 `<configuration>` 블록에서 [`aptMode`](#annotation-processor-configuration) 옵션을 설정합니다. 예를 들면 다음과 같습니다.

```xml
<configuration>
   ...
   <aptMode>stubs</aptMode>
</configuration>
```

### CLI {id="cli"}

kapt는 Kotlin 컴파일러 바이너리 배포판에서 독립 실행형 CLI 도구로 제공됩니다.

명령줄에서 kapt를 실행하려면 다음을 사용합니다.

```bash
kapt <options> <source files>
```

예시:

```bash
kapt -Kapt-mode=stubsAndApt \
  -Kapt-sources=build/kapt/sources \
  -Kapt-classes=build/kapt/classes \
  -Kapt-stubs=build/kapt/stubs \
  -Kapt-classpath=lib/ap.jar \
  -Kapt-classpath=lib/anotherAp.jar \
  src/main/kotlin
```

* [kapt 전용 컴파일러 옵션](#compiler-options)의 전체 목록을 확인하세요.
* 유효한 모든 [Kotlin 컴파일러 옵션](compiler-reference.md)도 전달할 수 있습니다. 확인하려면 `kotlinc -help`를 실행하세요.

## 애노테이션 프로세서 구성 {id="configure-annotation-processors"}

kapt는 프로세서 클래스패스 관리, 공유 구성에서의 프로세서 상속, javac 전용 프로세서 활성 유지 등 애노테이션 프로세서가 검색, 정리 및 실행되는 방식을 제어하는 옵션을 제공합니다.

애노테이션 프로세서 및 javac에 옵션을 전달하는 등 더 많은 구성 옵션은 [애노테이션 프로세서 구성](#annotation-processor-configuration)을 참조하세요.

### 프로세서 클래스패스 및 탐색 구성 {id="configure-processor-classpath-and-discovery"}

kapt의 프로세서 경로에 포함되지 않은 애노테이션 프로세서의 검색을 비활성화할 수 있습니다.
이렇게 하면 컴파일 클래스패스에서 불필요한 애노테이션 프로세서가 제외됩니다.

#### Gradle {id="classpath-discovery-gradle"}

Gradle은 프로젝트 재빌드 시 애노테이션 처리를 건너뛰기 위해 [컴파일 회피(compile avoidance)](https://docs.gradle.org/current/userguide/java_plugin.html#sec:java_compile_avoidance)를 사용하여 kapt의 증분 빌드 시간을 개선합니다. 특히 다음과 같은 경우 애노테이션 처리를 건너뜁니다.

* 프로젝트의 소스 파일이 변경되지 않은 경우.
* 의존성의 변경 사항이 [ABI](https://en.wikipedia.org/wiki/Application_binary_interface)와 호환되는 경우(예: 함수 본문만 변경된 경우).

그러나 컴파일 클래스패스에서 발견된 애노테이션 프로세서에 대해서는 컴파일 회피를 사용할 수 없습니다. 프로세서의 ABI가 변경되지 않았더라도 내부 구현이 변경되면 애노테이션 처리 태스크를 다시 실행해야 하기 때문입니다.

이러한 이유로 컴파일 클래스패스에 있는 애노테이션 프로세서를 사용하는 것은 권장되지 않습니다. 이러한 프로세서를 kapt 처리에서 제외하려면 `gradle.properties` 파일에 `kapt.include.compile.classpath` 프로퍼티를 추가하세요.

```none
# gradle.properties
kapt.include.compile.classpath=false
```

이 옵션을 `false`로 설정하면 프로세서 경로(`kapt*` 구성)에 포함되지 않은 애노테이션 프로세서 의존성은 kapt 처리에서 제외됩니다.

#### Maven {id="classpath-discovery-maven"}

kapt의 프로세서 경로에 포함되지 않은 애노테이션 프로세서를 제외하려면 kapt 플러그인의 `<execution>` 섹션에서 `includeCompileClasspath` 옵션을 `false`로 설정하세요.

```xml
<execution>
    <id>kapt</id>
    <goals>
        <goal>kapt</goal>
    </goals>
    <configuration>
        <includeCompileClasspath>false</includeCompileClasspath>
        <sourceDirs>...</sourceDirs>
        <annotationProcessorPaths>...</annotationProcessorPaths>
    </configuration>
</execution>
```

또는 `pom.xml`의 `<properties>` 섹션에서 `kapt.include.compile.classpath` 프로퍼티를 사용할 수 있습니다.

```xml
<properties>
    <kapt.include.compile.classpath>false</kapt.include.compile.classpath>
</properties>
```

이 옵션을 `false`로 설정하면 `<annotationProcessorPaths>` 섹션에 포함되지 않은 애노테이션 프로세서는 kapt 처리에서 제외됩니다.

`includeCompileClasspath` 옵션이 설정되어 있지 않고, 프로세서 경로에 명시적으로 정의되지 않은 애노테이션 프로세서를 kapt가 컴파일 클래스패스에서 감지하면 다음과 같은 지원 중단 경고가 표시됩니다.

```none
[WARNING] Annotation processors discovery from compile classpath is deprecated.
Set 'kapt.include.compile.classpath=false' to disable discovery.
```

> kapt 클래스패스에 포함되지 않은 애노테이션 프로세서 목록을 보려면 `--info` 로그 레벨 옵션으로 빌드를 실행하세요.
>
{style="tip"}

### 상위 구성에서 애노테이션 프로세서 상속 {id="inherit-annotation-processors-from-superconfigurations"}

별도의 Gradle 구성에 공통 애노테이션 프로세서 세트를 상위 구성(superconfiguration)으로 정의하고, 이를 하위 프로젝트의 kapt 전용 구성에서 확장할 수 있습니다.

예를 들어 [MapStruct](https://mapstruct.org/)를 사용하는 하위 프로젝트의 경우 `build.gradle(.kts)` 파일에서 다음과 같은 구성을 사용합니다.

```kotlin
val commonAnnotationProcessors by configurations.creating
configurations.named("kapt") { extendsFrom(commonAnnotationProcessors) }

dependencies {
    implementation("org.mapstruct:mapstruct:1.6.3")
    commonAnnotationProcessors("org.mapstruct:mapstruct-processor:1.6.3")
}
```

이 예제에서 `commonAnnotationProcessors` Gradle 구성은 모든 프로젝트에서 사용할 애노테이션 처리용 공통 상위 구성입니다. [`extendsFrom()`](https://docs.gradle.org/current/dsl/org.gradle.api.artifacts.Configuration.html#org.gradle.api.artifacts.Configuration:extendsFrom) 메서드를 사용하여 `commonAnnotationProcessors`를 상위 구성으로 추가합니다. kapt는 `commonAnnotationProcessors` Gradle 구성에 MapStruct 애노테이션 프로세서에 대한 의존성이 있음을 확인하고, 애노테이션 처리를 위한 자체 구성에 MapStruct 애노테이션 프로세서를 포함합니다.

### Java 컴파일러의 애노테이션 프로세서 유지 {id="keep-java-compiler-s-annotation-processors"}

기본적으로 kapt는 모든 애노테이션 프로세서를 실행하고 javac에 의한 애노테이션 처리를 비활성화합니다.
그러나 [Lombok](https://projectlombok.org/)과 같이 일부 애노테이션 프로세서를 실행하기 위해 javac가 필요할 수 있습니다.

Gradle 빌드 파일에서는 `keepJavacAnnotationProcessors` 옵션을 사용합니다.

```groovy
kapt {
    keepJavacAnnotationProcessors = true
}
```

Maven을 사용하는 경우 플러그인을 명시적으로 구성해야 합니다.
[Lombok 컴파일러 플러그인 설정 예제](lombok.md#using-with-kapt)를 참조하세요.

## kapt 빌드 최적화 {id="optimize-kapt-builds"}

kapt는 태스크 병렬 실행, 빌드 캐시 활용, 프로세서 클래스로더 캐싱, 증분 애노테이션 처리 사용 등 애노테이션 처리 시간을 줄이기 위한 몇 가지 Gradle 전용 전략을 제공합니다.

오류 타입 보정, 스텁 메타데이터 제거, 컴파일 클래스패스 검사와 같이 빌드 동작에 영향을 주는 추가 옵션은 [동작 관련 옵션](#behavioral-options)을 참조하세요.

### kapt 태스크 병렬 실행 {id="run-kapt-tasks-in-parallel"}

kapt는 애노테이션 처리 태스크를 실행하기 위해 [Gradle Worker API](https://docs.gradle.org/current/userguide/worker_api.html)를 사용합니다. Worker API를 사용하면 Gradle이 단일 프로젝트의 독립적인 애노테이션 처리 태스크를 병렬로 실행할 수 있어, 경우에 따라 실행 시간을 대폭 줄일 수 있습니다.

Kotlin Gradle 플러그인에서 [커스텀 JDK 버전](gradle-configure-project.md#gradle-java-toolchains-support)을 설정한 경우, kapt 태스크 워커는 [`processIsolation()`](https://docs.gradle.org/current/userguide/worker_api.html#step_3_change_the_isolation_mode) 모드만 사용합니다.

kapt 워커 프로세스에 추가 JVM 인수를 제공하려면 `KaptWithoutKotlincTask`의 `kaptProcessJvmArgs` 입력을 사용하세요.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
tasks.withType<org.jetbrains.kotlin.gradle.internal.KaptWithoutKotlincTask>()
    .configureEach {
        kaptProcessJvmArgs.add("-Xmx512m")
    }
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
tasks.withType(org.jetbrains.kotlin.gradle.internal.KaptWithoutKotlincTask.class)
    .configureEach {
        kaptProcessJvmArgs.add('-Xmx512m')
    }
```

</tab>
</tabs>

### Gradle 빌드 캐시 안전하게 사용하기 {id="use-gradle-build-cache-safely"}

Gradle은 [기본적으로](https://docs.gradle.org/current/userguide/build_cache_use_cases.html) kapt 애노테이션 처리 태스크를 캐시합니다.
하지만 애노테이션 프로세서는 임의의 코드를 실행할 수 있습니다. 이로 인해 태스크 입력이 출력으로 불필요하게 변환되거나, Gradle이 추적하지 않는 파일에 접근 및 수정할 수 있습니다.

빌드에 사용된 애노테이션 프로세서를 올바르게 캐시할 수 없는 경우, 캐싱을 비활성화하여 kapt 태스크의 오탐(false-positive) 캐시 히트를 방지할 수 있습니다. 이를 위해 빌드 스크립트에서 `useBuildCache` 프로퍼티를 사용하세요.

```groovy
kapt {
    useBuildCache = false
}
```

### 애노테이션 프로세서의 클래스로더 캐싱 {id="cache-annotation-processors-classloaders"}

<primary-label ref="experimental-general"/>

애노테이션 프로세서의 클래스로더를 캐싱하면 여러 Gradle 태스크를 연속으로 실행할 때 kapt가 더 빠르게 작동하도록 도와줍니다.

이 기능을 활성화하려면 `gradle.properties` 파일에서 다음 프로퍼티를 사용하세요.

```none
# gradle.properties
#
# 양수 값을 지정하면 캐싱이 활성화됩니다.
# kapt를 사용하는 모듈 수와 동일한 값을 사용하세요.
kapt.classloaders.cache.size=5

# 캐싱이 작동하려면 비활성화해야 합니다.
kapt.include.compile.classpath=false
```

애노테이션 프로세서 캐싱에 문제가 발생하는 경우 해당 프로세서에 대한 캐싱을 비활성화하세요.

```none
# 캐싱을 비활성화할 애노테이션 프로세서의 전체 이름을 지정하세요.
kapt.classloaders.cache.disableForProcessors=[annotation processors full names]
```

> 이 기능과 관련하여 문제가 발생하면 [YouTrack](https://youtrack.jetbrains.com/issue/KT-28901)으로 피드백을 보내주시면 감사하겠습니다.
>
{style="note"}

### 증분 애노테이션 처리 사용 {id="use-incremental-annotation-processing"}

Gradle을 사용하는 경우 kapt는 변경된 파일만 다시 처리하도록 기본적으로 증분 애노테이션 처리를 지원합니다.

현재 증분 애노테이션 처리는 다음 조건에서만 작동합니다.

* [증분 컴파일](gradle-compilation-and-caches.md#incremental-compilation)이 활성화되어 있는 경우.
* 빌드의 모든 애노테이션 프로세서가 증분을 지원하는 경우.

증분 애노테이션 처리를 비활성화하려면 `gradle.properties` 파일에 다음 줄을 추가하세요.

```none
kapt.incremental.apt=false
```

> 현재 Maven이나 CLI에서는 kapt의 증분 애노테이션 처리가 지원되지 않습니다.
> 
{style="note"}

## 성능 분석 {id="analyze-performance"}

kapt는 애노테이션 처리 성능을 파악할 수 있도록 프로세서별 실행 시간 보고서와 사용되지 않는 프로세서를 식별하기 위한 생성 파일 수 집계 등 내장된 진단 기능을 제공합니다.

증분 처리 디버깅을 위한 파일 읽기 기록 및 메모리 누수 감지와 같은 자세한 진단 옵션은 [진단 및 통계 옵션](#diagnostics-and-statistics-options)을 참조하세요.

### 애노테이션 프로세서 성능 측정 {id="measure-the-performance-of-annotation-processors"}

애노테이션 프로세서 실행에 대한 성능 통계를 얻으려면 [`showProcessorStats`](#diagnostics-and-statistics-options) 옵션을 사용하세요. 출력 예시:

```text
Kapt Annotation Processing performance report:
com.example.processor.TestingProcessor: total: 133 ms, init: 36 ms, 2 round(s): 97 ms, 0 ms
com.example.processor.AnotherProcessor: total: 100 ms, init: 6 ms, 1 round(s): 93 ms
```

[`dumpProcessorStats`](#diagnostics-and-statistics-options) 옵션을 사용하여 이 보고서를 파일로 덤프할 수 있습니다.
예를 들어, 다음 CLI 명령은 kapt를 실행하고 통계를 `ap-perf-report.file` 파일에 덤프합니다.

```bash
kapt -Kapt-mode=stubsAndApt \
  -Kapt-classpath=processor/build/libs/processor.jar \
  -Kapt-dump-processor-stats=ap-perf-report.file \
  sample/src/main/
```

### 생성된 파일 수 추적 {id="track-the-number-of-generated-files"}

kapt 플러그인은 각 애노테이션 프로세서에 대해 생성된 파일 수에 대한 통계를 보고할 수 있습니다.

이를 통해 빌드에 사용되지 않는 애노테이션 프로세서가 포함되어 있는지 추적할 수 있습니다.
생성된 보고서를 사용하여 불필요한 애노테이션 프로세서를 트리거하는 모듈을 찾고, 이를 방지하도록 모듈을 업데이트할 수 있습니다.

통계 보고를 활성화하려면 다음을 수행하세요.

1. Gradle 빌드 파일에서 `showProcessorStats` 옵션을 `true`로 설정합니다.

   ```kotlin
   // build.gradle(.kts)
   kapt {
       showProcessorStats = true
   }
   ```

2. `gradle.properties` 파일에서 `verbose` 컴파일러 옵션을 `true`로 설정합니다.

   ```
   # gradle.properties
   kapt.verbose=true
   ```

통계는 `info` 레벨의 로그에 나타납니다.
`Annotation processor stats:` 줄 뒤에 각 애노테이션 프로세서의 실행 시간에 대한 통계가 표시됩니다.
그 뒤에 `Generated files report:` 줄이 이어지며 각 애노테이션 프로세서에 대해 생성된 파일 수에 대한 통계가 나타납니다. 예를 들면 다음과 같습니다.

```text
[INFO] Annotation processor stats:
[INFO] org.mapstruct.ap.MappingProcessor: total: 290 ms, init: 1 ms, 3 round(s): 289 ms, 0 ms, 0 ms
[INFO] Generated files report:
[INFO] org.mapstruct.ap.MappingProcessor: total sources: 2, sources per round: 2, 0, 0
```

> 현재 `showProcessorStats` 및 `verbose` 컴파일러 옵션을 사용한 생성 파일 수 추적은 Maven이나 CLI에서 지원되지 않습니다.
>
{style="note"}

## Java 스텁 생성 {id="generate-java-stubs"}
<primary-label ref="experimental-opt-in"/>

Java 스텁을 생성하기 위해 kapt 컴파일러 플러그인은 기본적으로 JCTree API를 중간 표현(IR)으로 사용합니다.
이 API는 하위 호환성을 보장하지 않으며, 특히 타입에 대한 올바른 스텁 생성을 복잡하게 만듭니다.

대안으로, kapt는 Java 소스를 직접 작성하는 스텁 생성 스키마를 지원합니다.
직접 생성 스키마(direct scheme)를 사용해보려면 `stubGenerationScheme` 옵션을 `direct`로 설정하세요.

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
// build.gradle.kts
import org.jetbrains.kotlin.gradle.dsl.KaptStubGenerationScheme

kapt {
    stubGenerationScheme = KaptStubGenerationScheme.DIRECT
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<configuration>
    <stubGenerationScheme>direct</stubGenerationScheme>
</configuration>
```

</tab>
<tab title="CLI" group-key="cli">

```bash
-Kapt-stub-generation-scheme=direct
```

</tab>
</tabs>

이 옵션은 [실험적(Experimental)](components-stability.md#stability-levels-explained)이며, 여전히 JCTree 스키마가 기본값으로 유지됩니다.

## Kotlin 소스 생성 {id="generate-kotlin-sources"}

kapt는 Kotlin 소스를 생성할 수 있습니다. 이를 위해 `processingEnv.options["kapt.kotlin.generated"]`를 사용하여 지정된 디렉터리에 생성된 Kotlin 소스 파일을 작성합니다. 그러면 Kotlin 소스 파일이 기본 소스와 함께 컴파일됩니다.

> kapt는 생성된 Kotlin 파일에 대해 여러 라운드의 애노테이션 처리를 지원하지 않습니다.
> 
{style="note"}

## 컴파일러 옵션 {id="compiler-options"}

### 애노테이션 프로세서 구성 {id="annotation-processor-configuration"}

<table sticky-header="true">
    <tr>
        <td width="50">옵션</td>
        <td width="200">설명</td>
        <td width="200">설정 방법</td>
    </tr>
    <tr>
        <td><code>aptMode</code></td>
        <td>
            kapt 워크플로 단계의 실행을 제어합니다.
            <list>
                <li><code>stubsAndApt</code>: 스텁을 생성하고 애노테이션 처리를 실행합니다(기본값).</li>
                <li><code>stubs</code>: Kotlin에서 Java 스텁만 생성합니다.</li>
                <li><code>apt</code>: 애노테이션 프로세서만 실행합니다(스텁이 이미 존재한다고 가정).</li>
            </list>
        </td>
        <td>
            <p><b>Gradle:</b> 직접 사용할 수 없음(Gradle은 stubs와 apt를 별도의 태스크로 실행함).</p>
            <p><b>Maven:</b></p>
                <code-block lang="xml">
                    <![CDATA[
<aptMode>stubsAndApt</aptMode>
                    ]]>
                </code-block>
            <p><b>CLI:</b> <code>-Kapt-mode=stubsAndApt</code></p>
        </td>
    </tr>
    <tr>
        <td><code>classpath</code></td>
        <td>애노테이션 프로세서를 탐색할 클래스패스 항목입니다.</td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    dependencies {
                        kapt("com.example:processor:1.0")
                    }
                </code-block>
            <p><b>Maven:</b></p>
                <code-block lang="xml">
                    <![CDATA[
<annotationProcessorPaths>
    <annotationProcessorPath>...</annotationProcessorPath>
</annotationProcessorPaths>
                    ]]>
                </code-block>
            <p><b>CLI:</b> <code>-Kapt-classpath=lib/my-processor.jar</code></p>
        </td>
    </tr>
    <tr>
        <td><code>processors</code></td>
        <td>탐색 과정을 건너뛰고 실행할 프로세서의 정규화된 클래스 이름(FQCN)을 쉼표로 구분한 목록입니다.</td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        annotationProcessor("com.example.MyProcessor")
                    }
                </code-block>
            <p><b>Maven:</b></p>
                <code-block lang="xml">
                    <![CDATA[
<annotationProcessors>
    <annotationProcessor>com.example.MyProcessor</annotationProcessor>
</annotationProcessors>
                    ]]>
                </code-block>
            <p><b>CLI:</b> <code>-Kapt-processors=com.example.MyProcessor</code></p>
        </td>
    </tr>
    <tr>
        <td><code>apOption</code></td>
        <td>애노테이션 프로세서에 전달할 키-값 옵션입니다.</td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        arguments {
                            arg("room.schemaLocation", "$projectDir/schemas")
                        }
                    }
                </code-block>
            <p><b>Maven:</b></p>
                <code-block lang="xml">
                    <![CDATA[
<annotationProcessorArgs>
    <annotationProcessorArg>room.schemaLocation=/schemas</annotationProcessorArg>
</annotationProcessorArgs>
                    ]]>
                </code-block>
            <p><b>CLI:</b> <code>-Kapt-options:room.schemaLocation=/schemas</code></p>
        </td>
    </tr>
    <tr>
        <td><code>javacOption</code></td>
        <td>Java 컴파일러에 전달할 키-값 옵션입니다.</td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        javacOptions {
                            option("-source", "11")
                        }
                    }
                </code-block>
            <p><b>Maven:</b></p>
                <code-block lang="xml">
                    <![CDATA[
<javacOptions>
    <javacOption>-source=11</javacOption>
</javacOptions>
                    ]]>
                </code-block>
            <p><b>CLI:</b> <code>-Kapt-javac-option:-source=11</code></p>
        </td>
    </tr>
    <tr>
        <td><code>processIncrementally</code></td>
        <td>증분 애노테이션 처리를 활성화하여 변경 사항의 영향을 받는 파일만 다시 처리합니다.</td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    # gradle.properties
                    kapt.incremental.apt=true
                </code-block>
            <p><b>Maven:</b> 현재 지원되지 않음</p>
            <p><b>CLI:</b> 현재 지원되지 않음</p>
        </td>
    </tr>
</table>

### 출력 디렉터리 옵션 {id="output-directory-options"}

<table sticky-header="true">
    <tr>
        <td width="50">옵션</td>
        <td width="200">설명</td>
        <td width="200">설정 방법</td>
    </tr>
    <tr>
        <td><code>sources</code></td>
        <td>애노테이션 프로세서가 <code>.java</code> 소스 파일을 생성하는 디렉터리입니다.</td>
        <td>
            <p><b>Gradle:</b> 자동으로 <code>build/generated/source/kapt/main</code>으로 설정됨</p>
            <p><b>Maven:</b> 자동으로 <code>target/generated-sources/kapt/</code>로 설정됨</p>
            <p><b>CLI:</b> <code>-Kapt-sources=build/kapt/sources</code></p>
        </td>
    </tr>
    <tr>
        <td><code>classes</code></td>
        <td>생성된 소스로부터 컴파일된 <code>.class</code> 파일이 위치할 디렉터리입니다.</td>
        <td>
            <p><b>Gradle:</b> 자동 관리됨</p>
            <p><b>Maven:</b> 자동 관리됨</p>
            <p><b>CLI:</b> <code>-Kapt-classes=build/kapt/classes</code></p>
        </td>
    </tr>
    <tr>
        <td><code>stubs</code></td>
        <td>애노테이션 프로세서의 입력으로 사용되는, Kotlin 소스에서 생성된 Java 스텁 파일이 위치할 디렉터리입니다.</td>
        <td>
            <p><b>Gradle:</b> 자동 관리됨</p>
            <p><b>Maven:</b> 자동 관리됨</p>
            <p><b>CLI:</b> <code>-Kapt-stubs=build/kapt/stubs</code></p>
        </td>
    </tr>
    <tr>
        <td><code>incrementalData</code></td>
        <td>증분 빌드를 위한 상태를 저장합니다.</td>
        <td>
            <p><b>Gradle:</b> 자동 관리됨</p>
            <p><b>Maven:</b> 현재 지원되지 않음</p>
            <p><b>CLI:</b> 현재 지원되지 않음</p>
        </td>
    </tr>
</table>

### 동작 관련 옵션 {id="behavioral-options"}

<table sticky-header="true">
    <tr>
        <td width="50">옵션</td>
        <td width="200">설명</td>
        <td width="200">설정 방법</td>
    </tr>
    <tr>
        <td><code>correctErrorTypes</code></td>
        <td>
            기본적으로 kapt는 알 수 없는 모든 타입(생성될 클래스의 타입 포함)을 <code>NonExistentClass</code>로 대체합니다.
            스텁에서 오류 타입 추론(error type inference)을 활성화하여 해결되지 않은 오류 타입을 생성된 소스의 타입으로 대체할 수 있습니다.
            <p>기본값: <code>false</code></p>
        </td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        correctErrorTypes = true
                    }
                </code-block>
            <p><b>Maven:</b></p>
                <code-block lang="xml">
                    <![CDATA[
<correctErrorTypes>true</correctErrorTypes>
                    ]]>
                </code-block>
            <p><b>CLI:</b> <code>-Kapt-correct-error-types=true</code></p>
        </td>
    </tr>
    <tr>
        <td><code>dumpDefaultParameterValues</code></td>
        <td>
            생성된 스텁에 기본 매개변수 초기화 식을 필드 값으로 포함합니다.
            <p>기본값: <code>false</code></p>
        </td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        dumpDefaultParameterValues = true
                    }
                </code-block>
            <p><b>Maven:</b> 사용할 수 없음</p>
            <p><b>CLI:</b> <code>-Kapt-dump-default-parameter-values=true</code></p>
        </td>
    </tr>
    <tr>
        <td><code>mapDiagnosticLocations</code></td>
        <td>
            스텁 파일의 오류 메시지를 원래의 Kotlin 소스 위치로 다시 매핑합니다.
            <p>기본값: <code>false</code></p>
        </td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        mapDiagnosticLocations = true
                    }
                </code-block>
            <p><b>Maven:</b></p>
                <code-block lang="xml">
                    <![CDATA[
<mapDiagnosticLocations>true</mapDiagnosticLocations>
                    ]]>
                </code-block>
            <p><b>CLI:</b> <code>-Kapt-map-diagnostic-locations=true</code></p>
        </td>
    </tr>
    <tr>
        <td><code>strict</code></td>
        <td>
            스텁 생성 비호환성 경고를 경고 대신 오류로 처리합니다.
            <p>기본값: <code>false</code></p>
        </td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        strictMode = true
                    }
                </code-block>
            <p><b>Maven:</b> 사용할 수 없음</p>
            <p><b>CLI:</b> <code>-Kapt-strict=true</code></p>
        </td>
    </tr>
    <tr>
        <td><code>stripMetadata</code></td>
        <td>
            생성된 스텁에서 <code>@kotlin.Metadata</code> 애노테이션을 제거하여 스텁 크기를 줄이고 프로세서로부터 Kotlin 전용 정보를 숨깁니다.
            <p>기본값: <code>false</code></p>
        </td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        stripMetadata = true
                    }
                </code-block>
            <p><b>Maven:</b> 사용할 수 없음</p>
            <p><b>CLI:</b> <code>-Kapt-strip-metadata=true</code></p>
        </td>
    </tr>
    <tr>
        <td><code>stubGenerationScheme</code></td>
        <td>
            <a href="#generate-java-stubs">Java 스텁 생성 스키마</a>를 선택합니다.
            기본적으로 JCTree API가 사용되며, Java 소스를 직접 작성하는 <code>direct</code> 스키마는 현재 실험적(Experimental) 기능입니다.
        </td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        stubGenerationScheme = KaptStubGenerationScheme.DIRECT
                    }
                </code-block>
            <p><b>Maven:</b></p>
                <code-block lang="xml">
                    <![CDATA[
<stubGenerationScheme>direct</stubGenerationScheme>
                    ]]>
                </code-block>
            <p><b>CLI:</b> <code>-Kapt-stub-generation-scheme=direct</code></p>
        </td>
    </tr>
    <tr>
        <td><code>verbose</code></td>
        <td>
            상세(verbose) kapt 로깅을 활성화합니다.
            <p>기본값: <code>false</code></p>
        </td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    # gradle.properties
                    kapt.verbose=true
                </code-block>
            <p><b>Maven:</b> 현재 지원되지 않음</p>
            <p><b>CLI:</b> 현재 지원되지 않음</p>
        </td>
    </tr>
    <tr>
        <td><code>infoAsWarnings</code></td>
        <td>
            info 레벨의 kapt 메시지를 경고로 승격합니다.
            <p>기본값: <code>false</code></p>
        </td>
        <td>
            <p><b>Gradle:</b> 직접 사용할 수 없음</p>
            <p><b>Maven:</b> 현재 지원되지 않음</p>
            <p><b>CLI:</b> 현재 지원되지 않음</p>
        </td>
    </tr>
    <tr>
        <td><code>includeCompileClasspath</code></td>
        <td>
            컴파일 클래스패스에서 애노테이션 프로세서를 검색합니다. 재현성을 위해 <code>false</code>로 설정할 수 있습니다.
            <p>기본값: <code>true</code></p>
        </td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        includeCompileClasspath = false
                    }
                </code-block>
            <p><b>Maven:</b></p>
                <code-block lang="xml">
                    <![CDATA[
<includeCompileClasspath>false</includeCompileClasspath>
                    ]]>
                </code-block>
            <p><b>CLI:</b> 현재 지원되지 않음</p>
        </td>
    </tr>
</table>

### 진단 및 통계 옵션 {id="diagnostics-and-statistics-options"}

<table sticky-header="true">
    <tr>
        <td width="50">옵션</td>
        <td width="200">설명</td>
        <td width="200">설정 방법</td>
    </tr>
    <tr>
        <td><code>showProcessorStats</code></td>
        <td>프로세서별 실행 시간을 표준 출력(stdout)으로 출력합니다.</td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        showProcessorStats = true
                    }
                </code-block>
            <p><b>Maven:</b> 사용할 수 없음</p>
            <p><b>CLI:</b> <code>-Kapt-show-processor-stats=true</code></p>
        </td>
    </tr>
    <tr>
        <td><code>dumpProcessorStats</code></td>
        <td>프로세서 타이밍 통계를 파일로 작성합니다.</td>
        <td>
            <p><b>Gradle:</b> 사용할 수 없음</p>
            <p><b>Maven:</b> 사용할 수 없음</p>
            <p><b>CLI:</b> <code>-Kapt-dump-processor-stats=build/kapt-stats.txt</code></p>
        </td>
    </tr>
    <tr>
        <td><code>dumpFileReadHistory</code></td>
        <td>프로세서가 읽은 파일 목록을 파일로 작성합니다. 증분 애노테이션 프로세서 디버깅에 유용합니다.</td>
        <td>
            <p><b>Gradle:</b> 사용할 수 없음</p>
            <p><b>Maven:</b> 사용할 수 없음</p>
            <p><b>CLI:</b> <code>-Kapt-dump-file-read-history=build/kapt-reads.txt</code></p>
        </td>
    </tr>
    <tr>
        <td><code>detectMemoryLeaks</code></td>
        <td>메모리 누수 감지 모드를 설정합니다(<code>none</code>, <code>default</code>, <code>paranoid</code>).</td>
        <td>
            <p><b>Gradle:</b></p>
                <code-block lang="kotlin">
                    kapt {
                        detectMemoryLeaks = "paranoid"
                    }
                </code-block>
            <p><b>Maven:</b> 현재 지원되지 않음</p>
            <p><b>CLI:</b> 현재 지원되지 않음</p>
        </td>
    </tr>
</table>

## 다음 단계 {id="what-s-next"}

* [MapStruct 애노테이션 프로세서와 함께 kapt 사용하기](jvm-annotation-processors.md#use-kapt-with-java-annotation-processors)
* [kapt에서 KSP로 마이그레이션하는 방법 확인하기](ksp-kapt-migration.md)