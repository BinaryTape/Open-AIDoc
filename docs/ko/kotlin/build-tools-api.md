[//]: # (title: 빌드 도구 API)

<primary-label ref="beta"/>

<tldr>BTA는 Kotlin/JVM, Kotlin/JS, Kotlin/Wasm을 지원합니다.<p/>  현재 Kotlin/Native는 지원하지 않습니다.</tldr>

Kotlin에는 빌드 시스템이 Kotlin 컴파일러와 연동하는 방식을 단순화해 주는 빌드 도구 API(Build tools API, BTA)가 있습니다.

빌드 시스템에 완전한 Kotlin 지원(증분 컴파일, Kotlin 컴파일러 플러그인, 데몬, Kotlin Multiplatform 등)을 추가하려면 상당한 노력이 필요합니다. BTA는 빌드 시스템과 Kotlin 컴파일러 생태계 간에 일원화된 API를 제공하여 이러한 복잡성을 줄이는 것을 목표로 합니다.

BTA는 빌드 시스템이 구현할 수 있는 단일 진입점을 정의합니다. 이를 통해 컴파일러 내부 세부 사항과 깊게 연동해야 할 필요가 사라집니다.

안정성 수준은 타깃별로 다릅니다. BTA는 Kotlin/JVM의 경우 베타(Beta)이며, Kotlin/JS 및 Kotlin/Wasm의 경우 알파(Alpha)입니다. 자세한 내용은 [](components-stability.md#build-tools-api-bta)를 참고하세요. BTA를 사용하려면 `@OptIn(ExperimentalBuildToolsApi::class)`로 옵트인(opt-in)해야 합니다.

> 제안에 관심이 있거나 피드백을 공유하고 싶다면 [KEEP](https://github.com/Kotlin/KEEP/blob/build-tools-api/proposals/extensions/build-tools-api.md)을 참고하세요.
> 구현 상태는 [YouTrack](https://youtrack.jetbrains.com/issue/KT-76255)에서 확인할 수 있습니다.
> 
{style="note"}

## Gradle 연동 {id="integration-with-gradle"}

Kotlin Gradle 플러그인(KGP)은 다음 대상을 컴파일할 때 기본적으로 BTA를 사용합니다.

* Kotlin/JVM
* Kotlin/JS
* Kotlin 메타데이터
* Kotlin/Wasm

> KGP 사용 경험에 대한 피드백을 [YouTrack](https://youtrack.jetbrains.com/issue/KT-56574)에 남겨주시면 감사하겠습니다.
> 
{style="note"}

### 다른 컴파일러 버전 구성 {id="configure-different-compiler-versions"}

BTA를 사용하면 KGP에서 사용하는 버전과 다른 Kotlin 컴파일러 버전을 사용할 수 있습니다. 이는 다음과 같은 경우에 유용합니다.

* 새로운 Kotlin 기능을 사용해 보고 싶지만 아직 빌드 스크립트를 업데이트하지 않은 경우.
* 최신 플러그인 수정 사항은 필요하지만 당분간 이전 컴파일러 버전을 유지하려는 경우.

#### 호환 가능한 Kotlin 컴파일러 및 KGP 버전 {id="compatible-kotlin-compiler-and-kgp-versions"}

BTA는 다음 버전을 지원합니다.

* 이전 세 개의 Kotlin 릴리스 라인.
* 이후 한 개의 Kotlin 릴리스 라인.

예를 들어 KGP 2.4.0에서 지원되는 Kotlin 릴리스 라인은 다음과 같습니다.

* 2.1.x
* 2.2.x
* 2.3.x
* 2.4.x
* 2.5.x

#### Kotlin 컴파일러 버전 구성 {id="configure-the-kotlin-compiler-version"}

<tabs group="kotlin-projects">
<tab title="Kotlin/JVM" group-key="kotlin-jvm">

Kotlin/JVM 프로젝트의 경우 `build.gradle.kts`에서 `compilerVersion` 프로퍼티를 설정합니다.

```kotlin
import org.jetbrains.kotlin.buildtools.api.ExperimentalBuildToolsApi
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi

plugins {
    kotlin("jvm") version "2.5.0"
}

group = "org.jetbrains.example"
version = "1.0-SNAPSHOT"

repositories {
    mavenCentral()
}

kotlin {
    jvmToolchain(17)
    @OptIn(ExperimentalBuildToolsApi::class, ExperimentalKotlinGradlePluginApi::class)
    compilerVersion.set("2.4.21") // 2.5.0과 다른 버전
}
```

</tab>
<tab title="Kotlin/JS and Kotlin/Wasm" group-key="kotlin-js-wasm">

Kotlin/JS 또는 Kotlin/Wasm 타깃이 있는 프로젝트의 경우 `build.gradle.kts`에서 `compilerVersion` 및 [`coreLibrariesVersion`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.dsl/-kotlin-top-level-extension-config/core-libraries-version.html) 프로퍼티를 동일한 버전으로 설정합니다. 다음 예제에는 Kotlin/JS 타깃만 있지만 Kotlin/Wasm 타깃에도 동일한 구성이 적용됩니다.

```kotlin
import org.jetbrains.kotlin.buildtools.api.ExperimentalBuildToolsApi
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi

plugins {
    kotlin("multiplatform") version "2.5.0"
}

group = "org.jetbrains.example"
version = "1.0-SNAPSHOT"

repositories {
    mavenCentral()
}

// 컴파일러와 코어 라이브러리를 동일한 버전으로 유지
val kotlinCompilerVersion = "2.4.21"

kotlin {
    js {
        browser()
    }

    @OptIn(ExperimentalBuildToolsApi::class, ExperimentalKotlinGradlePluginApi::class)
    compilerVersion.set(kotlinCompilerVersion) // 2.5.0과 
                                               // 다른 버전

    // kotlin-stdlib 및 kotlin()으로 선언된 의존성 버전을 맞춤
    coreLibrariesVersion = kotlinCompilerVersion

    sourceSets {
        commonTest.dependencies {
            // coreLibrariesVersion이 kotlin("test")의 버전을 설정함
            implementation(kotlin("test"))
        }
    }
}
```

> `coreLibrariesVersion` 프로퍼티는 버전 카탈로그(version catalog) 등에서 명시적으로 선언된 버전의 의존성을 재정의하지 않습니다. 이러한 의존성은 `compilerVersion`과 동일한 버전으로 설정하세요.
>
{style="note"}

</tab>
</tabs>

#### 제한 사항 {id="limitations"}

서로 다른 컴파일러 버전을 컴파일러 플러그인과 함께 사용하면 Kotlin 컴파일러 예외가 발생할 수 있습니다. 이 경우 플러그인 버전을 별도로 맞춰야 할 수도 있습니다. 다음 예제는 이름이 `kotlinCompilerPluginClasspath`로 시작하는 구성(configurations)의 모든 `org.jetbrains.kotlin` 의존성이 `compilerVersion`과 동일한 버전을 사용하도록 구성합니다.

```kotlin
import org.jetbrains.kotlin.buildtools.api.ExperimentalBuildToolsApi
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi

plugins {
    kotlin("jvm") version "2.4.20"
}

group = "org.jetbrains.example"
version = "1.0-SNAPSHOT"

repositories {
    mavenCentral()
}

kotlin {
    jvmToolchain(17)
    @OptIn(ExperimentalBuildToolsApi::class, ExperimentalKotlinGradlePluginApi::class)
    compilerVersion.set("2.3.21") // 2.4.20과 
                                  // 다른 버전
}

@OptIn(ExperimentalBuildToolsApi::class, ExperimentalKotlinGradlePluginApi::class)
configurations
    .matching { it.name.startsWith("kotlinCompilerPluginClasspath") }
    .configureEach {
        resolutionStrategy.eachDependency {
            // 각 의존성을 Kotlin 컴파일러 버전과 일치시킴
            if (requested.group == "org.jetbrains.kotlin") {
                useVersion(kotlin.compilerVersion.get())
            }
        }
    }
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="Example"}

Kotlin 팀은 향후 Kotlin 릴리스에서 이 문제를 해결할 계획입니다.

### "in process" 전략으로 증분 컴파일 활성화 {id="enable-incremental-compilation-with-in-process-strategy"}

KGP는 세 가지 [컴파일러 실행 전략](compiler-execution-strategy.md)을 지원합니다.
일반적으로 Gradle 데몬에서 컴파일러를 실행하는 "in-process" 전략은 증분 컴파일을 지원하지 않습니다.

BTA를 사용하면 이제 "in-process" 전략에서도 증분 컴파일이 지원됩니다. 이를 활성화하려면 `gradle.properties` 파일에 다음 프로퍼티를 추가하세요.

```kotlin
kotlin.compiler.execution.strategy=in-process
```

## Maven 연동 {id="integration-with-maven"}

BTA를 사용하면 [`kotlin-maven-plugin`](maven.md)에서 기본 [컴파일러 실행 전략](maven-kotlin-compiler.md#choose-execution-strategy)인 [Kotlin 데몬](kotlin-daemon.md)을 지원할 수 있습니다. `kotlin-maven-plugin`은 기본적으로 BTA를 사용하므로 아무것도 구성할 필요가 없습니다.

BTA를 통해 향후 [증분 컴파일 안정화](https://youtrack.jetbrains.com/issue/KT-77086)와 같은 더 많은 기능을 제공할 수 있게 됩니다.