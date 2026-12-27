[//]: # (title: Kotlin %kotlinEapVersion%의 새로운 기능)

<primary-label ref="eap"/>

<show-structure depth="1"/>

<web-summary>Kotlin Early Access Preview 릴리스 노트를 읽고 공식 출시 전에 최신 실험적 Kotlin 기능을 사용해 보세요.</web-summary>

_[출시일: %kotlinEapReleaseDate%](eap.md#build-details)_

> 이 문서는 얼리 액세스 프리뷰(EAP, Early Access Preview) 릴리스의 모든 기능을 다루지는 않으며,
> 주요 개선 사항을 중점적으로 소개합니다.
>
> 변경 사항의 전체 목록은 [GitHub 변경 로그](https://github.com/JetBrains/kotlin/releases/tag/v%kotlinEapVersion%)에서 확인하세요.
>
{style="note"}

Kotlin %kotlinEapVersion% 버전이 출시되었습니다! 이번 EAP 릴리스의 주요 내용은 다음과 같습니다:

* **언어**: [모든 플랫폼에서 명시적 `inline` value 클래스 지원](#language-support-for-explicit-inline-value-classes).
* **Kotlin Multiplatform**: [JVM 타깃을 위한 공통 코드의 증분 컴파일 기본 활성화](#kotlin-multiplatform-incremental-compilation-of-common-code-for-jvm-targets).
* **Kotlin/JS**: [Gradle Isolated Projects 지원을 위한 새로운 npm 의존성 해결 방식](#kotlin-js-new-npm-dependency-resolution-to-support-gradle-isolated-projects).
* **Kotlin 컴파일러**: [자바 소스 해석을 위한 새로운 기본 구현 도입](#kotlin-compiler-changes-to-java-source-resolution).
* **Maven**: [Kotlin 컴파일러 플러그인 설정을 위한 새로운 실험적 DSL](#maven-new-dsl-for-compiler-plugins).

> Kotlin 릴리스 주기에 대한 자세한 내용은 [Kotlin 릴리스 프로세스](releases.md)를 참조하세요.
>
{style="tip"}

## Kotlin %kotlinEapVersion%으로 업데이트 {id="update-to-kotlin-kotlineapversion"}

최신 버전의 Kotlin은 최신 버전의 [IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 및 [Android Studio](https://developer.android.com/studio)에 포함되어 있습니다.

새로운 Kotlin 버전으로 업데이트하려면 IDE를 최신 버전으로 업데이트하고, 빌드 스크립트에서 [Kotlin 버전을 %kotlinEapVersion%으로 변경](releases.md#update-to-a-new-kotlin-version)하세요.

## 언어: 명시적 inline value 클래스 지원 {id="language-support-for-explicit-inline-value-classes"}
<primary-label ref="beta"/>
<secondary-label ref="language"/>

Kotlin %kotlinEapVersion%은 공통 코드 및 모든 플랫폼에서 명시적 `inline` value 클래스를 지원합니다.
[인라인 값 클래스(inline value class)](inline-classes.md)는 여전히 정확히 하나의 내부 프로퍼티만 래핑합니다.

[전체 값 클래스(full value classes)](https://blog.jetbrains.com/kotlin/2026/12/value-classes-in-kotlin-2-5-0-and-beyond/)를 활성화한 경우, `inline` 수식어가 없는 `value class` 선언은 프로퍼티가 정확히 하나만 있더라도 전체 값 클래스(full value class)로 선언됩니다.
기존의 인라인 동작을 유지하려면 클래스를 명시적으로 `inline`으로 선언해야 합니다. 이는 값이 표현되는 방식에 영향을 줄 수 있는 JVM 바이너리, 직렬화, 플랫폼 익스포트 경계에서 매우 중요합니다.

기존의 `@JvmInline value class` 선언은 그대로 계속 작동하며 인라인 상태를 유지하므로 변경할 필요가 없습니다.
멀티플랫폼 코드에서는 `expect` 및 그에 대응하는 `actual` 선언이 해당 값 클래스가 인라인인지 전체인지 여부를 명시적으로 일치시켜야 합니다.

Kotlin %kotlinEapVersion%은 프로퍼티가 정확히 하나뿐이어서 값 클래스를 인라인으로 추론할 때 기본적으로 경고를 보고합니다. 점진적 모드(Progressive mode)에서는 대신 오류를 보고합니다. Kotlin 2.6.0에서는 이 진단을 기본적으로 오류로 처리하도록 변경할 예정입니다.

마이그레이션에 대한 자세한 내용은 [KEEP-0468](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0468-inline-value-classes.md#migration)을 참조하세요.

## Kotlin Multiplatform: JVM 타깃을 위한 공통 코드의 증분 컴파일 {id="kotlin-multiplatform-incremental-compilation-of-common-code-for-jvm-targets"}
<secondary-label ref="multiplatform"/>

[Kotlin 2.5.0](whatsnew25.md#incremental-compilation-of-common-code-for-jvm-targets)에서는 동일한 모듈 내에서 JVM을 타깃으로 하는 공통 코드의 실험적 증분 컴파일(incremental compilation)이 도입되었습니다.

Kotlin %kotlinEapVersion%에서는 이제 이 기능이 기본적으로 활성화됩니다. `commonMain`이 변경되면 클린 빌드와 동일한 결과를 생성하면서 영향받은 파일만 다시 컴파일합니다. 공통 코드는 계속해서 `commonMain`에 표시되는 선언만 해석(resolve)합니다.
이 기능을 비활성화하려면 `gradle.properties` 파일에 다음 프로퍼티를 추가하세요:

```properties
kotlin.jvm.enableIncrementalCompilationOfCommonSources=false
```

문제가 발생하면 [YouTrack](https://kotl.in/issue)에 제보해 주세요.

## Kotlin/JS: Gradle Isolated Projects 지원을 위한 새로운 npm 의존성 해결 방식 {id="kotlin-js-new-npm-dependency-resolution-to-support-gradle-isolated-projects"}
<primary-label ref="experimental-opt-in"/>
<secondary-label ref="js"/>

Kotlin %kotlinEapVersion%은 각 프로젝트가 자체 의존성을 제공하도록 npm 의존성 해결(resolution) 및 설치 방식을 다시 구현했습니다.

이전에는 Kotlin Gradle 플러그인이 Gradle의 [Isolated Projects](https://docs.gradle.org/current/userguide/isolated_projects.html) 기능과 호환되지 않는 방식으로 npm 의존성을 해결하고 설치했습니다. 새로운 의존성 해결 체계를 통해 Kotlin 프로젝트는 이제 Isolated Projects가 제공하는 구성(configuration) 시간 단축 및 캐싱 개선의 이점을 누릴 수 있습니다.

새로운 구현은 프리뷰로 제공됩니다. 이를 사용해 보려면 먼저 `settings.gradle.kts` 파일에 Kotlin Ecosystem 설정 플러그인을 적용하세요:

```kotlin
plugins {
    id("org.jetbrains.kotlin.ecosystem") version "%kotlinEapVersion%"
}
```

그런 다음 `gradle.properties` 파일에서 [Node.js 툴체인 프로비저닝](js-project-setup.md#node-js-toolchain-provisioning)과 새로운 npm 의존성 해결 방식을 활성화합니다:

```properties
kotlin.js.nodeJsToolchainMode=download
kotlin.npmIsolatedProjectsSupport=Preview
```

새로운 구현을 사용하려면 몇 가지 마이그레이션 단계가 필요합니다:

* 이 모드에서는 Yarn 패키지 관리자가 현재 지원되지 않습니다. Kotlin Gradle 플러그인이 자동으로 npm으로 전환하며, 다른 의존성 버전이 포함될 수 있는 새로운 `package-lock.json` 파일을 생성합니다.

  > Yarn에서 npm으로 전환하기 전에 `./gradlew clean`을 실행하거나 프로젝트의 루트 `build/` 디렉터리를 수동으로 삭제하세요.
  > 그렇지 않으면 npm이 남아 있는 `node_modules` 디렉터리로부터 위치에 따라 결과가 달라지는 `package-lock.json` 파일을 생성하여 의존성 설치가 실패할 수 있습니다. 자세한 내용은 [KT-88943](https://youtrack.jetbrains.com/issue/KT-88943)을 참조하세요.
  >
  > {style="warning"}

* 락(lock) 파일을 업그레이드하는 작업이 변경되었습니다. `js` 및 `wasmJs` 타깃 모두에 대해 락 파일을 업그레이드하려면 `kotlinUpgradePackageLock` 작업을 실행하세요.

피드백이 있으시다면 [YouTrack](https://youtrack.jetbrains.com/issue/KT-90504)을 통해 공유해 주시기 바랍니다.

## Kotlin 컴파일러: 자바 소스 해석 방식 변경 {id="kotlin-compiler-changes-to-java-source-resolution"}
<secondary-label ref="compiler"/>

Kotlin %kotlinEapVersion%은 자바 소스 코드를 해석(resolve)하기 위한 새로운 구현을 도입했습니다.
이 구현은 기본적으로 활성화되어 있으며, Kotlin-자바 혼합 모듈의 컴파일 성능을 약간 향상시킬 수 있습니다.

새로운 자바 소스 해석 방식에서 문제가 발생하는 경우, 빌드 파일에 다음 컴파일러 옵션을 추가하여 이전 구현으로 전환할 수 있습니다:

<tabs group="build-system">
<tab title="Gradle" group-key="gradle">

```kotlin
// build.gradle(.kts)
kotlin {
    compilerOptions {
        freeCompilerArgs.add("-Xjava-direct=false")
    }
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<!-- pom.xml -->
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <args>
                    <arg>-Xjava-direct=false</arg>
                </args>
            </configuration>
        </plugin>
    </plugins>
</build>
```

</tab>
</tabs>

피드백이나 문제가 있다면 [YouTrack](https://youtrack.jetbrains.com/issue/KT-90115)에 공유해 주세요.

## Maven: 컴파일러 플러그인을 위한 새로운 DSL {id="maven-new-dsl-for-compiler-plugins"}
<primary-label ref="experimental-general"/>
<secondary-label ref="maven"/>

Kotlin %kotlinEapVersion%은 Kotlin Maven 컴파일러 플러그인 적용 방식을 대폭 단순화했습니다. 이제 all-open, no-arg, SAM-with-receiver, Lombok, Power-assert, serialization, DataFrame 등 Kotlin 자체 컴파일러 플러그인의 설정이 Kotlin Maven 플러그인 아래로 통합됩니다:

* 더 이상 각 Kotlin 컴파일러 플러그인마다 `kotlin-maven-*` 의존성을 선언할 필요가 없습니다. Kotlin Maven 플러그인이 이를 대신 해결해 줍니다.
* 이제 각 컴파일러 플러그인에는 범용 문자열 옵션 대신 타입이 지정된 옵션이 포함된 전용 설정 블록이 제공됩니다.
  해당 블록을 구성하면 Kotlin Maven 플러그인이 관련된 Kotlin 컴파일에 플러그인을 자동으로 적용합니다.

예를 들어, Spring 및 JPA 프리셋이 포함된 `all-open` 및 `no-arg` 플러그인의 한 줄 설정이나, 커스텀 어노테이션을 사용하는 `all-open`의 새로운 설정을 확인해 보세요:

```xml
<build>
    <plugins>
        <plugin>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-plugin</artifactId>
            <configuration>
                <!-- Enable all-open with the Spring preset -->
                <spring/>
                <!-- Apply the JPA preset to both no-arg and all-open -->
                <jpa/>
                <!-- Enable all-open with custom annotations and an optional preset -->
                <allOpen>
                    <annotations>
                        <annotation>com.example.OpenForProxying</annotation>
                    </annotations>
                    <presets>
                        <preset>quarkus</preset>
                    </presets>
                </allOpen>
            </configuration>
        </plugin>
    </plugins>
</build>
```

각 Kotlin 컴파일러 플러그인에 대해 `kotlin-maven-*` 의존성을 추가하고, `<compilerPlugins>` 섹션에 플러그인을 나열한 후 `<pluginOptions>` 섹션에서 설정을 전달하던 이전 설정 방식도 기존과 동일하게 계속 작동합니다. 서드파티 컴파일러 플러그인에는 여전히 동일한 설정 방식이 사용됩니다.

멀티 모듈 Maven 프로젝트에서는 기존의 `kotlin-maven-*` 플러그인 의존성을 제거하는 것을 권장합니다. 이를 통해 컴파일 성능을 향상시킬 수 있습니다. `kotlin-maven-plugin`이 여러 모듈에서 동일한 의존성 집합을 사용할 때 컴파일러 클래스 로더 캐시를 공유할 수 있기 때문입니다.

피드백이 있으시다면 [YouTrack](https://youtrack.jetbrains.com/issue/KT-88545)을 통해 공유해 주시기 바랍니다.