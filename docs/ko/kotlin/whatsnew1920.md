[//]: # (title: Kotlin 1.9.20의 새로운 기능)

<web-summary>새로운 언어 기능, Kotlin Multiplatform, JVM, Native, JS, Wasm 업데이트 및 Gradle과 Maven용 빌드 도구 지원을 다루는 Kotlin 1.9.20 릴리스 노트를 확인해 보세요.</web-summary>

_[출시일: 2023년 11월 1일](releases.md#release-history)_

Kotlin 1.9.20이 출시되었습니다. [모든 타깃을 위한 K2 컴파일러가 이제 베타(Beta) 단계에 진입](#new-kotlin-k2-compiler-updates)했으며, [Kotlin Multiplatform이 정식 안정화(Stable)](#kotlin-multiplatform-is-stable)되었습니다. 이와 더불어 주요 업데이트 사항은 다음과 같습니다.

* [멀티플랫폼 프로젝트 설정을 위한 새로운 기본 계층 템플릿](#template-for-configuring-multiplatform-projects)
* [Kotlin Multiplatform에서 Gradle 구성 캐시(Configuration Cache) 완전 지원](#full-support-for-the-gradle-configuration-cache-in-kotlin-multiplatform)
* [Kotlin/Native에서 커스텀 메모리 할당자 기본 활성화](#custom-memory-allocator-enabled-by-default)
* [Kotlin/Native 가비지 컬렉터 성능 개선](#performance-improvements-for-the-garbage-collector)
* [Kotlin/Wasm의 새로운 타깃 추가 및 이름 변경](#new-wasm-wasi-target-and-the-renaming-of-the-wasm-target-to-wasm-js)
* [Kotlin/Wasm 표준 라이브러리의 WASI API 지원](#support-for-the-wasi-api-in-the-standard-library)

아래 영상에서도 업데이트 내용에 대한 간략한 개요를 확인할 수 있습니다.

<video src="https://www.youtube.com/v/Ol_96CHKqg8" title="Kotlin 1.9.20의 새로운 기능"/>

> Kotlin 릴리스 주기에 대한 자세한 내용은 [Kotlin 릴리스 프로세스](releases.md)를 참조하세요.
>
{style="tip"}

## IDE 지원 {id="ide-support"}

1.9.20을 지원하는 Kotlin 플러그인은 다음 환경에서 사용할 수 있습니다.

| IDE            | 지원 버전                              |
|----------------|----------------------------------------|
| IntelliJ IDEA  | 2023.1.x, 2023.2.x, 2023.x             |
| Android Studio | Hedgehog (2023.1.1), Iguana (2023.2.1) |

> IntelliJ IDEA 2023.3.x 및 Android Studio Iguana (2023.2.1) Canary 15부터는 Kotlin 플러그인이 자동으로 포함되어 업데이트됩니다. 프로젝트의 Kotlin 버전만 업데이트하면 됩니다.
>
{style="note"}

## 새로운 Kotlin K2 컴파일러 업데이트 {id="new-kotlin-k2-compiler-updates"}

JetBrains의 Kotlin 팀은 대대적인 성능 향상을 가져오고, 새로운 언어 기능 개발의 속도를 높이며, Kotlin이 지원하는 모든 플랫폼을 통합하고, 멀티플랫폼 프로젝트를 위한 더 나은 아키텍처를 제공할 새로운 K2 컴파일러의 안정화 작업을 계속해서 진행하고 있습니다.

K2는 현재 모든 타깃에 대해 **베타(Beta)** 상태입니다. [릴리스 블로그 게시물에서 자세히 알아보세요](https://blog.jetbrains.com/kotlin/2023/11/kotlin-1-9-20-released/).

### Kotlin/Wasm 지원 {id="support-for-kotlin-wasm"}

이번 릴리스부터 Kotlin/Wasm에서 새로운 K2 컴파일러를 지원합니다.
[프로젝트에서 활성화하는 방법을 확인해 보세요](#how-to-enable-the-kotlin-k2-compiler).

### K2 기반 kapt 컴파일러 플러그인 미리보기 {id="preview-kapt-compiler-plugin-with-k2"}

> kapt 컴파일러 플러그인의 K2 지원은 [실험적(Experimental)](components-stability.md) 기능입니다.
> 옵트인(Opt-in)이 필요하며(아래 세부 정보 참조), 평가 목적으로만 사용해야 합니다.
>
{style="warning"}

1.9.20에서는 K2 컴파일러와 함께 [kapt 컴파일러 플러그인](kapt.md)을 사용해 볼 수 있습니다.
프로젝트에서 K2 컴파일러를 사용하려면 `gradle.properties` 파일에 다음 옵션을 추가하세요.

```text
kotlin.experimental.tryK2=true
kapt.use.k2=true
```

또는 다음 단계를 통해 kapt에 K2를 활성화할 수도 있습니다.
1. `build.gradle.kts` 파일에서 [언어 버전을 `2.0`으로 설정](gradle-compiler-options.md#example-of-setting-languageversion)합니다.
2. `gradle.properties` 파일에 `kapt.use.k2=true`를 추가합니다.

K2 컴파일러와 함께 kapt를 사용할 때 문제가 발생하는 경우 [이슈 트래커](http://kotl.in/issue)에 제보해 주세요.

### Kotlin K2 컴파일러 활성화 방법 {id="how-to-enable-the-kotlin-k2-compiler"}

#### Gradle에서 K2 활성화하기 {id="enable-k2-in-gradle"}

Kotlin K2 컴파일러를 활성화하고 테스트하려면 다음 컴파일러 옵션을 사용하여 새로운 언어 버전을 지정하세요.

```bash
-language-version 2.0
```

`build.gradle.kts` 파일에 다음과 같이 지정할 수 있습니다.

```kotlin
kotlin {
    sourceSets.all {
        languageSettings {
            languageVersion = "2.0"
        }
    }
}
```

#### Maven에서 K2 활성화하기 {id="enable-k2-in-maven"}

Kotlin K2 컴파일러를 활성화하고 테스트하려면 `pom.xml` 파일의 `<project/>` 섹션을 업데이트하세요.

```xml
<properties>
    <kotlin.compiler.languageVersion>2.0</kotlin.compiler.languageVersion>
</properties>
```

#### IntelliJ IDEA에서 K2 활성화하기 {id="enable-k2-in-intellij-idea"}

IntelliJ IDEA에서 Kotlin K2 컴파일러를 활성화하고 테스트하려면 **Settings** | **Build, Execution, Deployment** | **Compiler** | **Kotlin Compiler**로 이동하여 **Language Version** 필드를 `2.0 (experimental)`로 변경하세요.

### 새로운 K2 컴파일러에 대한 피드백 남기기 {id="leave-your-feedback-on-the-new-k2-compiler"}

여러분의 피드백을 언제나 환영합니다!

* Kotlin Slack에서 K2 개발자에게 직접 피드백을 전달할 수 있습니다. [초대를 받고](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw) [#k2-early-adopters](https://kotlinlang.slack.com/archives/C03PK0PE257) 채널에 참여하세요.
* 새로운 K2 컴파일러 사용 중 겪은 문제는 [이슈 트래커](https://kotl.in/issue)에 제보해 주세요.
* JetBrains가 K2 사용에 관한 익명 데이터를 수집할 수 있도록 [Send usage statistics(사용 통계 전송) 옵션을 활성화](https://www.jetbrains.com/help/idea/settings-usage-statistics.html)해 주세요.

## Kotlin/JVM {id="kotlin-jvm"}

1.9.20 버전부터 컴파일러가 Java 21 바이트코드를 포함하는 클래스를 생성할 수 있습니다.

## Kotlin/Native {id="kotlin-native"}

Kotlin 1.9.20에는 새로운 메모리 할당자가 기본으로 활성화된 안정화(Stable) 버전의 메모리 관리자, 가비지 컬렉터의 성능 개선 및 기타 업데이트가 포함되어 있습니다.

* [커스텀 메모리 할당자 기본 활성화](#custom-memory-allocator-enabled-by-default)
* [가비지 컬렉터 성능 개선](#performance-improvements-for-the-garbage-collector)
* [`klib` 아티팩트의 증분 컴파일](#incremental-compilation-of-klib-artifacts)
* [라이브러리 링키지(Linkage) 문제 관리](#managing-library-linkage-issues)
* [클래스 생성자 호출 시 동반 객체(Companion object) 초기화](#companion-object-initialization-on-class-constructor-calls)
* [모든 cinterop 선언에 대한 옵트인 요구 사항](#opt-in-requirement-for-all-cinterop-declarations)
* [링커 오류에 대한 커스텀 메시지](#custom-message-for-linker-errors)
* [레거시 메모리 관리자 제거](#removal-of-the-legacy-memory-manager)
* [타깃 티어(Target Tiers) 정책 변경](#change-to-our-target-tiers-policy)

### 커스텀 메모리 할당자 기본 활성화 {id="custom-memory-allocator-enabled-by-default"}

Kotlin 1.9.20에서는 새로운 메모리 할당자가 기본적으로 활성화됩니다. 이는 가비지 컬렉션을 더 효율적으로 만들고 [Kotlin/Native 메모리 관리자](native-memory-manager.md)의 런타임 성능을 향상시키기 위해 이전의 기본 할당자였던 `mimalloc`을 대체하도록 설계되었습니다.

새로운 커스텀 할당자는 시스템 메모리를 페이지로 나누어 연속적인 순서로 독립적인 스위핑(sweeping)이 가능하도록 합니다.
각 할당은 페이지 내의 메모리 블록이 되며, 페이지는 블록 크기를 추적합니다.
다양한 할당 크기에 맞게 최적화된 여러 페이지 유형이 존재합니다.
메모리 블록의 연속적인 배치를 통해 할당된 모든 블록을 효율적으로 순회할 수 있습니다.

스레드가 메모리를 할당할 때 할당 크기에 따라 적합한 페이지를 검색합니다.
스레드는 다양한 크기 범주에 대한 페이지 집합을 유지합니다.
일반적으로 지정된 크기의 현재 페이지에서 할당을 수용할 수 있습니다.
그렇지 않은 경우 스레드는 공유 할당 공간에서 다른 페이지를 요청합니다.
이 페이지는 이미 사용 가능한 상태이거나, 스위핑이 필요하거나, 새로 생성해야 할 수도 있습니다.

새로운 할당자는 동시에 여러 개의 독립적인 할당 공간을 가질 수 있도록 지원하므로, Kotlin 팀이 성능을 한층 더 향상시키기 위해 다양한 페이지 레이아웃을 실험해 볼 수 있게 됩니다.

#### 커스텀 메모리 할당자 활성화 방법 {id="how-to-enable-the-custom-memory-allocator"}

Kotlin 1.9.20부터는 새로운 메모리 할당자가 기본값으로 적용됩니다. 별도의 설정이 필요하지 않습니다.

메모리 소비량이 많아진 경우 Gradle 빌드 스크립트에서 `-Xallocator=mimalloc` 또는 `-Xallocator=std`를 사용하여 `mimalloc`이나 시스템 할당자로 되돌릴 수 있습니다. 새로운 메모리 할당자를 개선하는 데 도움이 되도록 이러한 문제가 발생하면 [YouTrack](https://kotl.in/issue)에 제보해 주세요.

새 할당자의 설계에 대한 기술적인 세부 사항은 이 [README](https://github.com/JetBrains/kotlin/blob/master/kotlin-native/runtime/src/alloc/custom/README.md)를 참조하세요.

### 가비지 컬렉터 성능 개선 {id="performance-improvements-for-the-garbage-collector"}

Kotlin 팀은 새로운 Kotlin/Native 메모리 관리자의 성능과 안정성을 지속적으로 개선하고 있습니다.
이번 릴리스에서는 가비지 컬렉터(GC)에 몇 가지 중요한 변경 사항이 적용되었으며, 1.9.20의 주요 내용은 다음과 같습니다.

* [](#full-parallel-mark-to-reduce-the-pause-time-for-the-gc)
* [](#tracking-memory-in-big-chunks-to-improve-the-allocation-performance)

#### GC 일시 중지 시간을 줄이기 위한 전체 병렬 마크(Full parallel mark) {id="full-parallel-mark-to-reduce-the-pause-time-for-the-gc"}

이전에는 기본 가비지 컬렉터가 부분 병렬 마크만 수행했습니다. 뮤테이터(mutator) 스레드가 일시 중지되면 스레드 로컬 변수 및 호출 스택과 같은 자체 루트(root)에서 GC의 시작을 마킹했습니다.
그동안 별도의 GC 스레드가 전역 루트뿐만 아니라 네이티브 코드를 적극적으로 실행 중이어서 일시 중지되지 않은 모든 뮤테이터의 루트에서 시작을 마킹하는 역할을 담당했습니다.

이 접근 방식은 전역 객체의 수가 제한적이고 뮤테이터 스레드가 Kotlin 코드를 실행하며 실행 가능(runnable) 상태에서 상당한 시간을 보내는 경우에는 잘 작동했습니다. 그러나 일반적인 iOS 애플리케이션의 경우는 그렇지 않습니다.

이제 GC는 일시 중지된 뮤테이터, GC 스레드 및 선택적인 마커 스레드를 결합하여 마크 큐를 처리하는 전체 병렬 마크(Full parallel mark) 방식을 사용합니다. 기본적으로 마킹 프로세스는 다음에 의해 수행됩니다.

* 일시 중지된 뮤테이터: 자체 루트를 처리한 후 코드를 적극적으로 실행하지 않는 동안 유휴 상태로 있는 대신, 전체 마킹 프로세스에 기여합니다.
* GC 스레드: 최소 하나의 스레드가 마킹을 수행하도록 보장합니다.

이 새로운 접근 방식을 통해 마킹 프로세스가 더욱 효율화되어 GC의 일시 중지 시간이 단축됩니다.

#### 할당 성능 향상을 위한 대규모 청크 단위 메모리 추적 {id="tracking-memory-in-big-chunks-to-improve-the-allocation-performance"}

이전에는 GC 스케줄러가 각 객체의 할당을 개별적으로 추적했습니다. 그러나 새로운 기본 커스텀 할당자와 `mimalloc` 메모리 할당자 모두 각 객체에 대해 별도의 스토리지를 할당하지 않고, 여러 객체를 위한 큰 영역을 한 번에 할당합니다.

Kotlin 1.9.20에서 GC는 개별 객체 대신 영역을 추적합니다. 이를 통해 각 할당 시 수행되는 작업 수를 줄여 작은 객체의 할당 속도를 높이고, 결과적으로 가비지 컬렉터의 메모리 사용량을 최소화하는 데 도움이 됩니다.

### klib 아티팩트의 증분 컴파일 {id="incremental-compilation-of-klib-artifacts"}

> 이 기능은 [실험적(Experimental)](components-stability.md#stability-levels-explained) 기능입니다.
> 언제든지 중단되거나 변경될 수 있습니다. 옵트인이 필요합니다(아래 세부 정보 참조).
> 평가 목적으로만 사용해 주세요. 기능에 대한 의견은 [YouTrack](https://kotl.in/issue)을 통해 전달해 주시기 바랍니다.
>
{style="warning"}

Kotlin 1.9.20에서는 Kotlin/Native를 위한 새로운 컴파일 시간 최적화가 도입되었습니다.
`klib` 아티팩트를 네이티브 코드로 컴파일하는 과정이 이제 부분적으로 증분 처리됩니다.

Kotlin 소스 코드를 디버그 모드에서 네이티브 바이너리로 컴파일할 때 컴파일은 두 단계를 거칩니다.

1. 소스 코드가 `klib` 아티팩트로 컴파일됩니다.
2. `klib` 아티팩트가 종속 항목과 함께 바이너리로 컴파일됩니다.

두 번째 단계에서 컴파일 시간을 최적화하기 위해, 팀은 이미 종속 항목을 위한 컴파일러 캐시를 구현해 두었습니다.
종속 항목은 네이티브 코드로 한 번만 컴파일되며 바이너리가 컴파일될 때마다 결과가 재사용됩니다.
하지만 프로젝트 소스에서 빌드된 `klib` 아티팩트는 프로젝트가 변경될 때마다 항상 네이티브 코드로 완전히 다시 컴파일되었습니다.

새로운 증분 컴파일을 사용하면 프로젝트 모듈 변경으로 인해 소스 코드가 `klib` 아티팩트로 일부만 다시 컴파일되는 경우, 바이너리로 컴파일할 때도 `klib`의 해당 부분만 다시 컴파일됩니다.

증분 컴파일을 활성화하려면 `gradle.properties` 파일에 다음 옵션을 추가하세요.

```none
kotlin.incremental.native=true
```

문제가 발생하는 경우 해당 사례를 [YouTrack](https://kotl.in/issue)에 제보해 주세요.

### 라이브러리 링키지(Linkage) 문제 관리 {id="managing-library-linkage-issues"}

이번 릴리스에서는 Kotlin/Native 컴파일러가 Kotlin 라이브러리의 링키지 문제를 처리하는 방식이 개선되었습니다. 이제 오류 메시지에 해시 대신 시그니처 이름이 사용되므로 선언을 더 읽기 쉬워졌으며, 문제를 더 쉽게 찾아서 해결할 수 있습니다. 다음은 그 예시입니다.

```text
No function found for symbol 'org.samples/MyClass.removedFunction|removedFunction(kotlin.Int;kotlin.String){}[0]'
```
Kotlin/Native 컴파일러는 서드파티 Kotlin 라이브러리 간의 링키지 문제를 감지하고 런타임에 오류를 보고합니다. 
한 서드파티 Kotlin 라이브러리의 작성자가 다른 서드파티 Kotlin 라이브러리가 사용하는 실험적 API에서 호환되지 않는 변경을 수행할 경우 이러한 문제가 발생할 수 있습니다.

Kotlin 1.9.20부터 컴파일러는 기본적으로 사일런트 모드(silent mode)에서 링키지 문제를 감지합니다. 프로젝트에서 이 설정을 조정할 수 있습니다.

* 이러한 문제를 컴파일 로그에 기록하려면 `-Xpartial-linkage-loglevel=WARNING` 컴파일러 옵션으로 경고를 활성화하세요.
* `-Xpartial-linkage-loglevel=ERROR`를 사용하여 보고되는 경고의 심각도를 컴파일 오류로 높일 수도 있습니다. 이 경우 컴파일이 실패하고 컴파일 로그에 모든 오류가 표시됩니다. 링키지 문제를 더 자세히 조사하려면 이 옵션을 사용하세요.

```kotlin
// Gradle 빌드 파일에서 컴파일러 옵션을 전달하는 예시:
kotlin {
    macosX64("native") {
        binaries.executable()

        compilations.configureEach {
            compilerOptions.configure {
                // 링키지 문제를 경고로 보고하려면:
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=WARNING")

                // 링키지 경고를 오류로 격상하려면:
                freeCompilerArgs.add("-Xpartial-linkage-loglevel=ERROR")
            }
        }
    }
}
```

이 기능에 예상치 못한 문제가 발생하는 경우 언제든지 `-Xpartial-linkage=disable` 컴파일러 옵션을 사용하여 비활성화할 수 있습니다. 이러한 문제가 발생하면 주저하지 마시고 [이슈 트래커](https://kotl.in/issue)에 제보해 주세요.

### 클래스 생성자 호출 시 동반 객체 초기화 {id="companion-object-initialization-on-class-constructor-calls"}

Kotlin 1.9.20부터 Kotlin/Native 백엔드는 클래스 생성자에서 동반 객체(companion object)의 정적 초기화 블록을 호출합니다.

```kotlin
class Greeting {
    companion object {
        init {
            print("Hello, Kotlin!") 
        }
    }
}

fun main() {
    val start = Greeting() // "Hello, Kotlin!" 출력
}
```

이제 Java의 정적 초기화 블록 시맨틱과 일치하도록 해당 클래스가 로드(해석)될 때 동반 객체가 초기화되는 Kotlin/JVM과 동작이 통일되었습니다.

플랫폼 간에 이 기능의 구현이 더욱 일관되게 동작함에 따라, Kotlin Multiplatform 프로젝트에서 코드를 공유하기가 더 쉬워졌습니다.

### 모든 cinterop 선언에 대한 옵트인 요구 사항 {id="opt-in-requirement-for-all-cinterop-declarations"}

Kotlin 1.9.20부터 libcurl 및 libxml과 같은 C 및 Objective-C 라이브러리로부터 `cinterop` 도구가 생성한 모든 Kotlin 선언에는 `@ExperimentalForeignApi`가 표시됩니다. 옵트인 어노테이션이 누락된 경우 코드가 컴파일되지 않습니다.

이 요구 사항은 C 및 Objective-C 라이브러리 임포트 기능의 [실험적(Experimental)](components-stability.md#stability-levels-explained) 상태를 반영한 것입니다. 프로젝트의 특정 영역으로만 사용을 제한하는 것을 권장합니다. 이렇게 하면 향후 임포트 기능의 안정화 작업이 시작될 때 마이그레이션이 더 쉬워집니다.

> Kotlin/Native와 함께 제공되는 네이티브 플랫폼 라이브러리(예: Foundation, UIKit, POSIX)의 경우 일부 API만 `@ExperimentalForeignApi`를 통한 옵트인이 필요합니다. 이러한 경우 옵트인을 요구하는 경고가 표시됩니다.
>
{style="note"}

### 링커 오류에 대한 커스텀 메시지 {id="custom-message-for-linker-errors"}

라이브러리 작성자라면 이제 커스텀 메시지를 통해 사용자가 링커 오류를 해결하도록 도울 수 있습니다.

Kotlin 라이브러리가 [CocoaPods 연동](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html) 등을 통해 C 또는 Objective-C 라이브러리에 의존하는 경우, 사용자의 머신 로컬에 해당 종속 라이브러리가 있거나 프로젝트 빌드 스크립트에 명시적으로 구성되어 있어야 합니다. 그렇지 않은 경우 사용자는 이해하기 어려운 "Framework not found" 메시지를 보게 되었습니다.

이제 컴파일 실패 메시지에 구체적인 안내나 링크를 제공할 수 있습니다. 이를 사용하려면 `cinterop`에 `-Xuser-setup-hint` 컴파일러 옵션을 전달하거나 `.def` 파일에 `userSetupHint=message` 속성을 추가하세요.

### 레거시 메모리 관리자 제거 {id="removal-of-the-legacy-memory-manager"}

[새로운 메모리 관리자](native-memory-manager.md)는 Kotlin 1.6.20에서 도입되었으며 1.7.20에서 기본값이 되었습니다. 이후 추가적인 업데이트와 성능 개선을 거쳐 정식 안정화(Stable)되었습니다.

이제 지원 중단 주기를 마치고 레거시 메모리 관리자를 완전히 제거할 때가 되었습니다. 여전히 이를 사용 중이라면 `gradle.properties`에서 `kotlin.native.binary.memoryModel=strict` 옵션을 제거하고 [마이그레이션 가이드](native-migration-guide.md)에 따라 필요한 변경을 진행하세요.

### 타깃 티어(Target Tiers) 정책 변경 {id="change-to-our-target-tiers-policy"}

[티어 1 지원(tier 1 support)](native-target-support.md#tier-1)에 대한 요구 사항을 강화하기로 결정했습니다. Kotlin 팀은 이제 티어 1에 해당하는 타깃에 대해 컴파일러 릴리스 간 소스 및 바이너리 호환성을 보장하기 위해 최선을 다하고 있습니다. 또한 컴파일 및 실행이 가능한지 확인하기 위해 CI 도구로 정기적인 테스트를 거쳐야 합니다. 현재 macOS 호스트용 티어 1에는 다음 타깃이 포함됩니다.

* `macosX64`
* `macosArm64`
* `iosSimulatorArm64`
* `iosX64`

Kotlin 1.9.20에서는 이전에 지원 중단(deprecated)되었던 다음과 같은 일부 타깃도 제거되었습니다.

* `iosArm32`
* `watchosX86`
* `wasm32`
* `mingwX86`
* `linuxMips32`
* `linuxMipsel32`

현재 [지원되는 타깃](native-target-support.md)의 전체 목록을 확인해 보세요.

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 1.9.20은 Kotlin Multiplatform의 안정화에 중점을 두고 있으며, 새로운 프로젝트 마법사 및 기타 주요 기능을 통해 개발자 경험을 개선하기 위한 새로운 발걸음을 내디뎠습니다.

* [Kotlin Multiplatform 안정화(Stable)](#kotlin-multiplatform-is-stable)
* [멀티플랫폼 프로젝트 구성을 위한 템플릿](#template-for-configuring-multiplatform-projects)
* [새로운 프로젝트 마법사](#new-project-wizard)
* [Gradle 구성 캐시(Configuration Cache) 완전 지원](#full-support-for-the-gradle-configuration-cache-in-kotlin-multiplatform)
* [Gradle에서 새로운 표준 라이브러리 버전 구성 간소화](#easier-configuration-of-new-standard-library-versions-in-gradle)
* [서드파티 cinterop 라이브러리의 기본 지원](#default-support-for-third-party-cinterop-libraries)
* [Compose Multiplatform 프로젝트에서 Kotlin/Native 컴파일 캐시 지원](#support-for-kotlin-native-compilation-caches-in-compose-multiplatform-projects)
* [호환성 가이드라인](#compatibility-guidelines)

### Kotlin Multiplatform 안정화(Stable) {id="kotlin-multiplatform-is-stable"}

1.9.20 릴리스는 Kotlin의 발전에 있어 중요한 이정표가 될 것입니다. [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html)이 마침내 안정화(Stable) 단계에 도달했습니다. 이는 이 기술을 프로젝트에 안전하게 사용할 수 있으며 프로덕션 환경에 100% 준비되었음을 의미합니다. 또한 향후 Kotlin Multiplatform의 개발이 엄격한 [하위 호환성 규칙](https://kotlinfoundation.org/language-committee-guidelines/)에 따라 계속 진행될 것임을 의미합니다.

단, Kotlin Multiplatform의 일부 고급 기능은 여전히 진화 중입니다. 이러한 기능을 사용할 때는 현재 기능의 안정성 상태를 설명하는 경고가 표시됩니다. IntelliJ IDEA에서 실험적 기능을 사용하려면 먼저 **Settings** | **Advanced Settings** | **Kotlin** | **Experimental Multiplatform**에서 명시적으로 활성화해야 합니다.

* Kotlin Multiplatform의 안정화 및 향후 계획에 대한 자세한 내용은 [Kotlin 블로그](https://blog.jetbrains.com/kotlin/2023/11/kotlin-multiplatform-stable/)를 참조하세요.
* 안정화 과정에서 이루어진 중요한 변경 사항은 [멀티플랫폼 호환성 가이드](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html)에서 확인하세요.
* 이번 릴리스에서 부분적으로 안정화된 Kotlin Multiplatform의 핵심 구성 요소인 [expect 및 actual 선언 메커니즘](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html)에 대해 알아보세요.

### 멀티플랫폼 프로젝트 구성을 위한 템플릿 {id="template-for-configuring-multiplatform-projects"}

Kotlin 1.9.20부터 Kotlin Gradle 플러그인은 널리 사용되는 멀티플랫폼 시나리오를 위한 공유 소스 세트를 자동으로 생성합니다.
프로젝트 구성이 이에 해당하는 경우 소스 세트 계층 구조를 수동으로 구성할 필요가 없습니다.
프로젝트에 필요한 타깃만 명시적으로 지정하면 됩니다.

Kotlin Gradle 플러그인의 새로운 기능인 기본 계층 템플릿 덕분에 설정이 훨씬 쉬워졌습니다.
이는 플러그인에 내장된 소스 세트 계층 구조의 사전 정의된 템플릿입니다.
선언한 타깃을 위해 Kotlin이 자동으로 생성하는 중간 소스 세트가 여기에 포함됩니다.
[전체 템플릿 보기](#see-the-full-hierarchy-template).

#### 더 쉬운 프로젝트 생성 {id="create-your-project-easier"}

Apple Silicon MacBook에서 개발하며 Android와 iPhone 기기를 모두 대상으로 하는 멀티플랫폼 프로젝트를 가정해 보겠습니다.
Kotlin 버전에 따라 이 프로젝트가 어떻게 설정되는지 비교해 보세요.

<table>
   <tr>
       <td>Kotlin 1.9.0 이하 (표준 설정)</td>
       <td>Kotlin 1.9.20</td>
   </tr>
   <tr>
<td>

```kotlin
kotlin {
    androidTarget()
    iosArm64()
    iosSimulatorArm64()

    sourceSets {
        val commonMain by getting

        val iosMain by creating {
            dependsOn(commonMain)
        }

        val iosArm64Main by getting {
            dependsOn(iosMain)
        }

        val iosSimulatorArm64Main by getting {
            dependsOn(iosMain)
        }
    }
}
```

</td>
<td>

```kotlin
kotlin {
    androidTarget()
    iosArm64()
    iosSimulatorArm64()

    // iosMain 소스 세트가 자동으로 생성됩니다.
}
```

</td>
</tr>
</table>

기본 계층 템플릿을 사용함으로써 프로젝트 설정에 필요한 보일러플레이트 코드가 얼마나 크게 줄어드는지 확인할 수 있습니다.

코드에서 `androidTarget`, `iosArm64`, `iosSimulatorArm64` 타깃을 선언하면 Kotlin Gradle 플러그인이 템플릿에서 적합한 공유 소스 세트를 찾아 생성해 줍니다. 최종 계층 구조는 다음과 같습니다.

![사용 중인 기본 타깃 계층 구조의 예시](default-hierarchy-example.svg){thumbnail="true" width="350" thumbnail-same-file="true"}

초록색 소스 세트는 실제로 생성되어 프로젝트에 포함된 것이며, 기본 템플릿의 회색 소스 세트는 무시됩니다.

#### 소스 세트 자동 완성 기능 활용 {id="use-completion-for-source-sets"}

생성된 프로젝트 구조 작업을 더 쉽게 할 수 있도록 IntelliJ IDEA는 이제 기본 계층 템플릿으로 생성된 소스 세트에 대한 자동 완성을 제공합니다.

<img src="multiplatform-hierarchy-completion.animated.gif" alt="소스 세트 이름에 대한 IDE 자동 완성" width="350" preview-src="multiplatform-hierarchy-completion.png"/>

또한 해당하는 타깃을 선언하지 않아 존재하지 않는 소스 세트에 접근하려고 하면 Kotlin에서 경고를 표시합니다.
아래 예시에는 JVM 타깃이 없습니다(`androidTarget`만 있으며, 이는 동일하지 않음). 하지만 `jvmMain` 소스 세트를 사용해 보고 어떤 일이 일어나는지 살펴보겠습니다.

```kotlin
kotlin {
    androidTarget()
    iosArm64()
    iosSimulatorArm64()

    sourceSets {
        jvmMain {
        }
    }
}
```

이 경우 Kotlin은 빌드 로그에 경고를 보고합니다.

```none
w: Accessed 'source set jvmMain' without registering the jvm target:
  kotlin {
      jvm() /* <- register the 'jvm' target */

      sourceSets.jvmMain.dependencies {

      }
  }
```

#### 타깃 계층 구조 설정 {id="set-up-the-target-hierarchy"}

Kotlin 1.9.20부터 기본 계층 템플릿이 자동으로 활성화됩니다. 대부분의 경우 별도의 설정이 필요하지 않습니다.

그러나 1.9.20 이전에 생성된 기존 프로젝트를 마이그레이션할 때, 이전에 `dependsOn()` 호출을 통해 중간 소스를 수동으로 도입했다면 경고가 표시될 수 있습니다. 이 문제를 해결하려면 다음을 수행하세요.

* 중간 소스 세트가 현재 기본 계층 템플릿에서 다루는 범위에 속한다면, 수동으로 작성된 모든 `dependsOn()` 호출과 `by creating` 구문으로 생성된 소스 세트를 제거하세요.

  모든 기본 소스 세트 목록을 확인하려면 [전체 계층 템플릿](#see-the-full-hierarchy-template)을 참조하세요.

* 기본 계층 템플릿에서 제공하지 않는 추가 소스 세트(예: macOS와 JVM 타깃 간에 코드를 공유하는 소스 세트)를 원하는 경우, `applyDefaultHierarchyTemplate()`을 사용하여 명시적으로 템플릿을 다시 적용한 후 평소처럼 `dependsOn()`을 사용하여 추가 소스 세트를 수동으로 구성하여 계층 구조를 조정하세요.

  ```kotlin
  kotlin {
      jvm()
      macosArm64()
      iosArm64()
      iosSimulatorArm64()

      // 기본 계층 구조를 명시적으로 적용합니다. 예를 들어 iosMain 소스 세트가 생성됩니다.
      applyDefaultHierarchyTemplate()

      sourceSets {
          // 추가적인 jvmAndMacos 소스 세트 생성
          val jvmAndMacos by creating {
              dependsOn(commonMain.get())
          }

          macosArm64Main.get().dependsOn(jvmAndMacos)
          jvmMain.get().dependsOn(jvmAndMacos)
      }
  }
  ```

* 프로젝트에 이미 템플릿에 의해 생성되는 것과 정확히 이름이 같지만 다른 타깃 세트 간에 공유되는 소스 세트가 있는 경우, 현재로서는 템플릿 소스 세트 간의 기본 `dependsOn` 관계를 수정할 수 없습니다.

  이 경우 기본 계층 템플릿에서 목적에 맞는 다른 소스 세트를 찾거나 수동으로 생성된 소스 세트를 사용하는 방법이 있습니다. 또 다른 옵션은 템플릿 사용을 완전히 해제하는 것입니다.

  사용을 해제하려면 `gradle.properties`에 `kotlin.mpp.applyDefaultHierarchyTemplate=false`를 추가하고 다른 모든 소스 세트를 수동으로 구성하세요.

  이러한 경우 설정 프로세스를 단순화할 수 있도록 현재 고유한 계층 템플릿을 생성할 수 있는 API를 개발하고 있습니다.

#### 전체 계층 템플릿 보기 {initial-collapse-state="collapsed" collapsible="true" id="see-the-full-hierarchy-template"}

프로젝트가 컴파일되는 타깃을 선언하면 플러그인이 그에 맞춰 템플릿에서 공유 소스 세트를 선택하여 프로젝트에 생성합니다.

![기본 계층 템플릿](full-template-hierarchy.svg)

> 이 예시는 프로젝트의 프로덕션 부분만 보여주며 `Main` 접미사는 생략되어 있습니다(예: `commonMain` 대신 `common` 사용). 하지만 `*Test` 소스에서도 동일하게 적용됩니다.
>
{style="tip"}

### 새로운 프로젝트 마법사 {id="new-project-wizard"}

JetBrains 팀은 크로스 플랫폼 프로젝트를 생성하는 새로운 방식인 [Kotlin Multiplatform 웹 마법사](https://kmp.jetbrains.com)를 선보입니다.

새로운 Kotlin Multiplatform 마법사의 첫 번째 구현은 가장 대중적인 Kotlin Multiplatform 사용 사례들을 다룹니다. 이전 프로젝트 템플릿에 대한 모든 피드백을 반영하여 아키텍처를 가능한 한 견고하고 안정적으로 설계했습니다.

새로운 마법사는 통합된 백엔드와 서로 다른 프론트엔드를 가질 수 있는 분산형 아키텍처를 갖추고 있으며, 웹 버전이 그 첫 단계입니다. 향후 IDE 버전 구현과 명령줄 도구 제작도 모두 고려하고 있습니다. 웹에서는 항상 최신 버전의 마법사를 이용할 수 있는 반면, IDE에서는 다음 릴리스까지 기다려야 합니다.

새로운 마법사를 사용하면 프로젝트 설정이 그 어느 때보다 쉬워집니다. 모바일, 서버, 데스크톱 개발을 위한 타깃 플랫폼을 선택하여 필요에 맞게 프로젝트를 맞춤 구성할 수 있습니다. 향후 릴리스에서는 웹 개발도 추가할 계획입니다.

<img src="multiplatform-web-wizard.png" alt="Multiplatform 웹 마법사" width="400"/>

새로운 프로젝트 마법사는 이제 Kotlin으로 크로스 플랫폼 프로젝트를 생성하는 데 권장되는 기본 방식입니다. 1.9.20부터 IntelliJ IDEA 내의 Kotlin 플러그인은 더 이상 **Kotlin Multiplatform** 프로젝트 마법사를 제공하지 않습니다.

새 마법사는 초기 설정을 쉽게 안내하여 온보딩 과정을 훨씬 원활하게 만들어 줍니다.
문제가 발생하는 경우 마법사 경험을 개선할 수 있도록 [YouTrack](https://kotl.in/issue)에 제보해 주세요.

<a href="https://kmp.jetbrains.com">
   <img src="multiplatform-create-project-button.png" alt="프로젝트 생성" style="block"/>
</a>

### Kotlin Multiplatform에서 Gradle 구성 캐시 완전 지원 {id="full-support-for-the-gradle-configuration-cache-in-kotlin-multiplatform"}

이전에 Kotlin 멀티플랫폼 라이브러리를 대상으로 Gradle 구성 캐시의 [미리보기](whatsnew19.md#preview-of-the-gradle-configuration-cache)를 도입한 바 있습니다. 1.9.20에서는 Kotlin Multiplatform 플러그인이 한 걸음 더 나아갔습니다.

이제 [Kotlin CocoaPods Gradle 플러그인](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-dsl-reference.html)뿐만 아니라 `embedAndSignAppleFrameworkForXcode`와 같이 Xcode 빌드에 필요한 통합 태스크에서도 Gradle 구성 캐시를 지원합니다.

이제 모든 멀티플랫폼 프로젝트에서 향상된 빌드 시간의 이점을 누릴 수 있습니다.
Gradle 구성 캐시는 후속 빌드에서 구성 단계의 결과를 재사용하여 빌드 프로세스를 가속화합니다.
자세한 내용과 설정 지침은 [Gradle 문서](https://docs.gradle.org/current/userguide/configuration_cache.html#config_cache:usage)를 참조하세요.

### Gradle에서 새로운 표준 라이브러리 버전 구성 간소화 {id="easier-configuration-of-new-standard-library-versions-in-gradle"}

멀티플랫폼 프로젝트를 생성하면 각 소스 세트에 표준 라이브러리(`stdlib`)에 대한 종속 항목이 자동으로 추가됩니다. 이는 멀티플랫폼 프로젝트를 시작하는 가장 쉬운 방법입니다.

이전에는 표준 라이브러리에 대한 종속성을 수동으로 구성하려면 각 소스 세트마다 개별적으로 구성해야 했습니다. `kotlin-stdlib:1.9.20`부터는 `commonMain` 루트 소스 세트에서 종속성을 **한 번만** 구성하면 됩니다.

<table>
   <tr>
       <td>표준 라이브러리 버전 1.9.10 이하</td>
       <td>표준 라이브러리 버전 1.9.20</td>
   </tr>
   <tr>
<td>

```kotlin
kotlin {
    sourceSets {
        // 공통 소스 세트용
        val commonMain by getting {
            dependencies {
                implementation("org.jetbrains.kotlin:kotlin-stdlib-common:1.9.10")
            }
        }

        // JVM 소스 세트용
        val jvmMain by getting {
            dependencies {
                implementation("org.jetbrains.kotlin:kotlin-stdlib:1.9.10")
            }
        }

        // JS 소스 세트용
        val jsMain by getting {
            dependencies {
                implementation("org.jetbrains.kotlin:kotlin-stdlib-js:1.9.10")
            }
        }
    }
}
```

</td>
<td>

```kotlin
kotlin {
    sourceSets {
        commonMain {
            dependencies {
                implementation("org.jetbrains.kotlin:kotlin-stdlib:1.9.20")
            }
        }
    }
}
```

</td>
</tr>
</table>

이러한 변경은 표준 라이브러리의 Gradle 메타데이터에 새로운 정보를 포함함으로써 가능해졌습니다. 이를 통해 Gradle은 다른 소스 세트에 대해 올바른 표준 라이브러리 아티팩트를 자동으로 해석할 수 있습니다.

### 서드파티 cinterop 라이브러리의 기본 지원 {id="default-support-for-third-party-cinterop-libraries"}

Kotlin 1.9.20은 [Kotlin CocoaPods Gradle](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html) 플러그인이 적용된 프로젝트에서 모든 cinterop 종속성에 대해 (옵트인 방식이 아닌) 기본 지원을 추가합니다.

즉, 플랫폼 전용 종속성에 제약받지 않고 더 많은 네이티브 코드를 공유할 수 있습니다. 예를 들어 `iosMain` 공유 소스 세트에 [Pod 라이브러리에 대한 종속성](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-libraries.html)을 추가할 수 있습니다.

이전에는 Kotlin/Native 배포판과 함께 제공되는 [플랫폼별 라이브러리](native-platform-libs.md)(Foundation, UIKit, POSIX 등)에서만 작동했습니다. 이제 모든 서드파티 Pod 라이브러리를 공유 소스 세트에서 기본적으로 사용할 수 있습니다. 이를 지원하기 위해 별도의 Gradle 프로퍼티를 지정할 필요가 없습니다.

### Compose Multiplatform 프로젝트에서 Kotlin/Native 컴파일 캐시 지원 {id="support-for-kotlin-native-compilation-caches-in-compose-multiplatform-projects"}

이번 릴리스에서는 주로 iOS용 Compose Multiplatform 프로젝트에 영향을 미쳤던 Compose Multiplatform 컴파일러 플러그인과의 호환성 문제가 해결되었습니다.

이 문제를 회피하려면 `kotlin.native.cacheKind=none` Gradle 프로퍼티를 사용하여 캐싱을 비활성화해야 했습니다. 그러나 이 해결 방법은 Kotlin/Native 컴파일러에서 캐싱이 작동하지 않아 컴파일 속도가 느려지는 성능상의 대가가 따랐습니다.

이제 문제가 해결되었으므로 `gradle.properties` 파일에서 `kotlin.native.cacheKind=none`을 제거하고 Compose Multiplatform 프로젝트에서 향상된 컴파일 시간을 누릴 수 있습니다.

컴파일 시간을 개선하는 방법에 대한 추가 팁은 [Kotlin/Native 문서](native-improving-compilation-time.md)를 참조하세요.

### 호환성 가이드라인 {id="compatibility-guidelines"}

프로젝트를 구성할 때 사용 가능한 Gradle, Xcode 및 AGP(Android Gradle 플러그인) 버전과 Kotlin Multiplatform Gradle 플러그인의 호환성을 확인하세요.

| Kotlin Multiplatform Gradle 플러그인 | Gradle | Android Gradle 플러그인 | Xcode |
|---|---|---|---|
| 1.9.20 | 7.5 이상 | 7.4.2–8.2 | 15.0. 아래 세부 정보 참조 |

이번 릴리스 기준으로 권장되는 Xcode 버전은 15.0입니다. Xcode 15.0과 함께 제공되는 라이브러리가 완전히 지원되며, Kotlin 코드 어디에서나 접근할 수 있습니다.

하지만 대부분의 경우 Xcode 14.3도 여전히 작동합니다. 로컬 머신에서 14.3 버전을 사용하는 경우 Xcode 15와 함께 제공되는 라이브러리가 보이기는 하지만 접근할 수는 없다는 점에 유의하세요.

## Kotlin/Wasm {id="kotlin-wasm"}

1.9.20에서 Kotlin Wasm은 [알파(Alpha) 단계](components-stability.md)의 안정성에 도달했습니다.

* [Wasm GC 4단계 및 최종 연산 코드(opcode)와의 호환성](#compatibility-with-wasm-gc-phase-4-and-final-opcodes)
* [새로운 `wasm-wasi` 타깃 추가 및 `wasm` 타깃의 이름을 `wasm-js`로 변경](#new-wasm-wasi-target-and-the-renaming-of-the-wasm-target-to-wasm-js)
* [표준 라이브러리의 WASI API 지원](#support-for-the-wasi-api-in-the-standard-library)
* [Kotlin/Wasm API 개선](#kotlin-wasm-api-improvements)

> Kotlin Wasm은 [알파(Alpha)](components-stability.md) 단계입니다.
> 언제든지 변경될 수 있습니다. 평가 목적으로만 사용해 주세요.
>
> 피드백은 [YouTrack](https://kotl.in/issue)을 통해 전달해 주시면 감사하겠습니다.
>
{style="note"}

### Wasm GC 4단계 및 최종 연산 코드(opcode)와의 호환성 {id="compatibility-with-wasm-gc-phase-4-and-final-opcodes"}

Wasm GC가 최종 단계로 넘어가면서 바이너리 표현에 사용되는 상수 번호인 연산 코드(opcode)의 업데이트가 필요합니다.
Kotlin 1.9.20은 최신 연산 코드를 지원하므로 Wasm 프로젝트를 최신 버전의 Kotlin으로 업데이트하는 것을 강력히 권장합니다.
또한 Wasm 환경이 지원되는 최신 버전의 브라우저를 사용하는 것을 권장합니다.
* Chrome 및 Chromium 기반 브라우저: 버전 119 이상
* Firefox: 버전 119 이상. Firefox 119에서는 [Wasm GC를 수동으로 켜야 합니다](wasm-faq.md).

### 새로운 wasm-wasi 타깃 추가 및 wasm 타깃의 이름을 wasm-js로 변경 {id="new-wasm-wasi-target-and-the-renaming-of-the-wasm-target-to-wasm-js"}

이번 릴리스에서는 Kotlin/Wasm을 위한 새로운 타깃인 `wasm-wasi`를 도입합니다. 또한 기존의 `wasm` 타깃 이름을 `wasm-js`로 변경합니다.
Gradle DSL에서는 이러한 타깃을 각각 `wasmWasi {}` 및 `wasmJs {}`로 사용할 수 있습니다.

프로젝트에서 이러한 타깃을 사용하려면 `build.gradle.kts` 파일을 업데이트하세요.

```kotlin
kotlin {
    wasmWasi {
        // ...
    }
    wasmJs {
        // ...
    }
}
```

이전에 도입되었던 `wasm {}` 블록은 지원 중단(deprecated)되었으며 대신 `wasmJs {}`를 사용해야 합니다.

기존 Kotlin/Wasm 프로젝트를 마이그레이션하려면 다음을 수행하세요.
* `build.gradle.kts` 파일에서 `wasm {}` 블록의 이름을 `wasmJs {}`로 변경합니다.
* 프로젝트 구조에서 `wasmMain` 디렉터리의 이름을 `wasmJsMain`으로 변경합니다.

### 표준 라이브러리의 WASI API 지원 {id="support-for-the-wasi-api-in-the-standard-library"}

이번 릴리스에서는 Wasm 플랫폼의 시스템 인터페이스인 [WASI](https://github.com/WebAssembly/WASI)에 대한 지원이 포함되었습니다.
WASI 지원을 통해 시스템 리소스에 접근하기 위한 표준화된 API 세트를 제공함으로써 브라우저 외부(예: 서버 측 애플리케이션)에서도 Kotlin/Wasm을 더 쉽게 사용할 수 있습니다. 또한 WASI는 기능 기반 보안(capability-based security)을 제공하여 외부 리소스에 접근할 때 또 다른 보안 계층을 형성합니다.

Kotlin/Wasm 애플리케이션을 실행하려면 Node.js 또는 Deno와 같이 Wasm 가비지 컬렉션(GC)을 지원하는 VM이 필요합니다.
Wasmtime, WasmEdge 등은 여전히 완전한 Wasm GC 지원을 위해 작업 중입니다.

WASI 함수를 가져오려면 `@WasmImport` 어노테이션을 사용하세요.

```kotlin
import kotlin.wasm.WasmImport

@WasmImport("wasi_snapshot_preview1", "clock_time_get")
private external fun wasiRawClockTimeGet(clockId: Int, precision: Long, resultPtr: Int): Int
```

[GitHub 저장소에서 전체 예시를 확인할 수 있습니다](https://github.com/Kotlin/kotlin-wasm-examples/tree/main/wasi-example).

> `wasmWasi`를 타깃으로 할 때는 [JavaScript와의 상호 운용(interoperability)](wasm-js-interop.md)을 사용할 수 없습니다.
>
{style="note"}

### Kotlin/Wasm API 개선 {id="kotlin-wasm-api-improvements"}

이번 릴리스에서는 Kotlin/Wasm API에 여러 가지 편의성 개선이 이루어졌습니다.
예를 들어 이제 DOM 이벤트 리스너에서 값을 반환할 필요가 없습니다.

<table>
   <tr>
       <td>1.9.20 이전</td>
       <td>1.9.20</td>
   </tr>
   <tr>
<td>

```kotlin
fun main() {
    window.onload = {
        document.body?.sayHello()
        null
    }
}
```

</td>
<td>

```kotlin
fun main() {
    window.onload = { document.body?.sayHello() }
}
```

</td>
</tr>
</table>

## Gradle {id="gradle"}

Kotlin 1.9.20은 Gradle 6.8.3부터 8.1까지 완벽하게 호환됩니다. 최신 Gradle 릴리스 버전까지도 사용할 수 있지만, 이 경우 지원 중단 경고가 발생하거나 일부 새로운 Gradle 기능이 작동하지 않을 수 있음을 유의하시기 바랍니다.

이번 버전에서는 다음과 같은 변경 사항이 적용되었습니다.
* [internal 선언에 접근하기 위한 테스트 픽스처(test fixtures) 지원](#support-for-test-fixtures-to-access-internal-declarations)
* [Konan 디렉터리 경로 구성을 위한 새로운 프로퍼티](#new-property-to-configure-paths-to-konan-directories)
* [Kotlin/Native 태스크를 위한 새로운 빌드 보고서 메트릭](#new-build-report-metrics-for-kotlin-native-tasks)

### internal 선언에 접근하기 위한 테스트 픽스처 지원 {id="support-for-test-fixtures-to-access-internal-declarations"}

Kotlin 1.9.20에서는 Gradle의 `java-test-fixtures` 플러그인을 사용하는 경우, [테스트 픽스처(test fixtures)](https://docs.gradle.org/current/userguide/java_testing.html#sec:java_test_fixtures)가 메인 소스 세트 클래스 내의 `internal` 선언에 접근할 수 있습니다. 또한 모든 테스트 소스에서도 테스트 픽스처 클래스 내의 `internal` 선언을 볼 수 있습니다.

### Konan 디렉터리 경로 구성을 위한 새로운 프로퍼티 {id="new-property-to-configure-paths-to-konan-directories"}

Kotlin 1.9.20에서는 `konan.data.dir` Gradle 프로퍼티를 사용하여 `~/.konan` 디렉터리 경로를 커스텀할 수 있으므로, 환경 변수 `KONAN_DATA_DIR`을 통해 구성할 필요가 없습니다.

또는 `-Xkonan-data-dir` 컴파일러 옵션을 사용하여 `cinterop` 및 `konanc` 도구를 통해 `~/.konan` 디렉터리의 커스텀 경로를 지정할 수도 있습니다.

### Kotlin/Native 태스크를 위한 새로운 빌드 보고서 메트릭 {id="new-build-report-metrics-for-kotlin-native-tasks"}

Kotlin 1.9.20에서는 Gradle 빌드 보고서에 Kotlin/Native 태스크에 대한 메트릭이 포함됩니다. 다음은 이러한 메트릭이 포함된 빌드 보고서의 예시입니다.

```none
Total time for Kotlin tasks: 20.81 s (93.1 % of all tasks time)
Time   |% of Kotlin time|Task                            
15.24 s|73.2 %          |:compileCommonMainKotlinMetadata
5.57 s |26.8 %          |:compileNativeMainKotlinMetadata

Task ':compileCommonMainKotlinMetadata' finished in 15.24 s
Task info:
  Kotlin language version: 2.0
Time metrics:
  Total Gradle task time: 15.24 s
  Spent time before task action: 0.16 s
  Task action before worker execution: 0.21 s
  Run native in process: 2.70 s
    Run entry point: 2.64 s
Size metrics:
  Start time of task action: 2023-07-27T11:04:17

Task ':compileNativeMainKotlinMetadata' finished in 5.57 s
Task info:
  Kotlin language version: 2.0
Time metrics:
  Total Gradle task time: 5.57 s
  Spent time before task action: 0.04 s
  Task action before worker execution: 0.02 s
  Run native in process: 1.48 s
    Run entry point: 1.47 s
Size metrics:
  Start time of task action: 2023-07-27T11:04:32
```

또한 `kotlin.experimental.tryK2` 빌드 보고서에는 컴파일된 모든 Kotlin/Native 태스크가 포함되며 사용된 언어 버전이 표시됩니다.

```none
##### 'kotlin.experimental.tryK2' results #####
:lib:compileCommonMainKotlinMetadata: 2.0 language version
:lib:compileKotlinJvm: 2.0 language version
:lib:compileKotlinIosArm64: 2.0 language version
:lib:compileKotlinIosSimulatorArm64: 2.0 language version
:lib:compileKotlinLinuxX64: 2.0 language version
:lib:compileTestKotlinJvm: 2.0 language version
:lib:compileTestKotlinIosSimulatorArm64: 2.0 language version
:lib:compileTestKotlinLinuxX64: 2.0 language version
##### 100% (8/8) tasks have been compiled with Kotlin 2.0 #####
```

> Gradle 8.0을 사용하는 경우 특히 Gradle 구성 캐싱이 활성화되어 있을 때 빌드 보고서와 관련된 몇 가지 문제가 발생할 수 있습니다. 이는 알려진 문제이며 Gradle 8.1 이상에서 수정되었습니다.
>
{style="note"}

## 표준 라이브러리 {id="standard-library"}

Kotlin 1.9.20에서는 [Kotlin/Native 표준 라이브러리가 정식 안정화(Stable)](#the-kotlin-native-standard-library-becomes-stable)되었으며, 다음과 같은 새로운 기능이 추가되었습니다.
* [Enum 클래스 values 제네릭 함수 대체](#replacement-of-the-enum-class-values-generic-function)
* [Kotlin/JS에서 HashMap 연산 성능 향상](#improved-performance-of-hashmap-operations-in-kotlin-js)

### Enum 클래스 values 제네릭 함수 대체 {id="replacement-of-the-enum-class-values-generic-function"}

> 이 기능은 [실험적(Experimental)](components-stability.md#stability-levels-explained) 기능입니다. 언제든지 중단되거나 변경될 수 있습니다.
> 옵트인이 필요합니다(아래 세부 정보 참조). 평가 목적으로만 사용해 주세요. 기능에 대한 의견은 [YouTrack](https://kotl.in/issue)을 통해 전달해 주시기 바랍니다.
>
{style="warning"}

Kotlin 1.9.0에서는 enum 클래스의 `entries` 속성이 안정화(Stable)되었습니다. `entries` 속성은 합성(synthetic) `values()` 함수를 대체하는 현대적이고 성능이 우수한 대안입니다. Kotlin 1.9.20의 일환으로 제네릭 `enumValues<T>()` 함수를 대체하는 `enumEntries<T>()`가 도입되었습니다.

> `enumValues<T>()` 함수는 여전히 지원되지만, 성능에 미치는 영향이 적은 `enumEntries<T>()` 함수를 사용하는 것을 권장합니다. `enumValues<T>()`를 호출할 때마다 새로운 배열이 생성되지만, `enumEntries<T>()`를 호출할 때는 매번 동일한 리스트가 반환되므로 훨씬 효율적입니다.
>
{style="tip"}

예시:

```kotlin
enum class RGB { RED, GREEN, BLUE }

@OptIn(ExperimentalStdlibApi::class)
inline fun <reified T : Enum<T>> printAllValues() {
    print(enumEntries<T>().joinToString { it.name })
}

printAllValues<RGB>()
// RED, GREEN, BLUE
```

#### enumEntries 함수 활성화 방법 {id="how-to-enable-the-enumentries-function"}

이 기능을 사용해 보려면 `@OptIn(ExperimentalStdlibApi)`로 옵트인하고 언어 버전 1.9 이상을 사용하세요. 최신 버전의 Kotlin Gradle 플러그인을 사용하는 경우 기능을 테스트하기 위해 언어 버전을 별도로 지정할 필요가 없습니다.

### Kotlin/Native 표준 라이브러리 정식 안정화(Stable) {id="the-kotlin-native-standard-library-becomes-stable"}

Kotlin 1.9.0에서 Kotlin/Native 표준 라이브러리의 안정화라는 목표를 달성하기 위해 [진행해 온 일련의 작업들](whatsnew19.md#the-kotlin-native-standard-library-s-journey-towards-stabilization)을 공유한 바 있습니다. Kotlin 1.9.20에서는 드디어 이 작업을 마무리하고 Kotlin/Native 표준 라이브러리를 정식 안정화(Stable)했습니다. 이번 릴리스의 주요 내용은 다음과 같습니다.

* [`Vector128`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlinx.cinterop/-vector128/) 클래스가 `kotlin.native` 패키지에서 `kotlinx.cinterop` 패키지로 이동되었습니다.
* Kotlin 1.9.0의 일환으로 도입되었던 `ExperimentalNativeApi` 및 `NativeRuntimeApi` 어노테이션의 옵트인 요구 수준이 `WARNING`에서 `ERROR`로 격상되었습니다.
* Kotlin/Native 컬렉션(예: [`ArrayList`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-array-list/) 및 [`HashMap`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/-hash-map/))에서 동시 수정(concurrent modifications)을 감지합니다.
* `Throwable` 클래스의 [`printStackTrace()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-throwable/print-stack-trace.html) 함수가 이제 `STDOUT` 대신 `STDERR`로 출력합니다.
  > `printStackTrace()`의 출력 형식은 안정화(Stable)되지 않았으며 변경될 수 있습니다.
  >
  {style="warning"}

#### Atomics API 개선 {id="improvements-to-the-atomics-api"}

Kotlin 1.9.0에서 Kotlin/Native 표준 라이브러리가 안정화되면 Atomics API도 안정화될 준비를 마칠 것이라고 밝힌 바 있습니다. Kotlin 1.9.20에는 다음과 같은 추가 변경 사항이 포함되어 있습니다.

* 실험적인 `AtomicIntArray`, `AtomicLongArray` 및 `AtomicArray<T>` 클래스가 도입되었습니다. 이 새로운 클래스들은 향후 공통 표준 라이브러리에 포함될 수 있도록 Java의 원자적 배열(atomic arrays)과 일관성을 갖도록 특별히 설계되었습니다.
  > `AtomicIntArray`, `AtomicLongArray` 및 `AtomicArray<T>` 클래스는 [실험적(Experimental)](components-stability.md#stability-levels-explained) 기능입니다. 언제든지 중단되거나 변경될 수 있습니다. 이를 사용하려면 `@OptIn(ExperimentalStdlibApi)`로 옵트인하세요. 평가 목적으로만 사용해 주시기 바라며, 피드백은 [YouTrack](https://kotl.in/issue)에 남겨 주시기 바랍니다.
  >
  {style="warning"}
* `kotlin.native.concurrent` 패키지에서 Kotlin 1.9.0 당시 `WARNING` 수준으로 지원 중단되었던 Atomics API의 지원 중단 수준이 `ERROR`로 격상되었습니다.
* `kotlin.concurrent` 패키지에서 지원 중단 수준이 `ERROR`였던 [`AtomicInt`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.concurrent/-atomic-int/index.html) 및 [`AtomicLong`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.concurrent/-atomic-long/index.html) 클래스의 멤버 함수들이 제거되었습니다.
* `AtomicReference` 클래스의 모든 [멤버 함수](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.concurrent/-atomic-reference/#functions)가 이제 원자적 내장 함수(atomic intrinsic functions)를 사용합니다.

Kotlin 1.9.20의 모든 변경 사항에 대한 자세한 내용은 [YouTrack 티켓](https://youtrack.jetbrains.com/issue/KT-61028/Behavioural-changes-to-the-Native-stdlib-API)을 참조하세요.

### Kotlin/JS에서 HashMap 연산 성능 향상 {id="improved-performance-of-hashmap-operations-in-kotlin-js"}

Kotlin 1.9.20은 Kotlin/JS에서 `HashMap` 연산의 성능을 개선하고 메모리 사용량을 줄였습니다. 내부적으로 Kotlin/JS의 구현 방식을 개방 주소법(open addressing)으로 변경했습니다. 따라서 다음과 같은 작업에서 성능 향상을 확인할 수 있습니다.
* `HashMap`에 새로운 요소 삽입
* `HashMap`에서 기존 요소 검색
* `HashMap`의 키 또는 값 순회

## 문서 업데이트 {id="documentation-updates"}

Kotlin 문서에 몇 가지 주목할 만한 변경 사항이 있었습니다.
* [JVM 메타데이터](https://kotlinlang.org/api/kotlinx-metadata-jvm/) API 레퍼런스 – Kotlin/JVM으로 메타데이터를 파싱하는 방법을 알아봅니다.
* [시간 측정 가이드](time-measurement.md) – Kotlin에서 시간을 계산하고 측정하는 방법을 알아봅니다.
* [Kotlin 둘러보기](kotlin-tour-welcome.md) 컬렉션 챕터 개선 – 이론과 실습이 포함된 챕터를 통해 Kotlin 프로그래밍 언어의 기본기를 학습합니다.
* [확정적 non-nullable 타입(Definitely non-nullable types)](generics.md#definitely-non-nullable-types) – 확정적 non-nullable 제네릭 타입에 대해 알아봅니다.
* 개선된 [배열 페이지](arrays.md) – 배열과 배열을 사용해야 하는 시점에 대해 알아봅니다.
* [Kotlin Multiplatform의 expect 및 actual 선언](https://kotlinlang.org/docs/multiplatform/multiplatform-expect-actual.html) – Kotlin Multiplatform에서 Kotlin의 expect 및 actual 선언 메커니즘에 대해 알아봅니다.

## Kotlin 1.9.20 설치 {id="install-kotlin-1-9-20"}

### IDE 버전 확인 {id="check-the-ide-version"}

[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 2023.1.x 및 2023.2.x에서는 Kotlin 플러그인을 버전 1.9.20으로 업데이트하도록 자동으로 제안합니다. IntelliJ IDEA 2023.3에는 Kotlin 1.9.20 플러그인이 내장되어 있습니다.

Android Studio Hedgehog (231) 및 Iguana (232)는 향후 릴리스에서 Kotlin 1.9.20을 지원할 예정입니다.

새로운 명령줄 컴파일러는 [GitHub 릴리스 페이지](https://github.com/JetBrains/kotlin/releases/tag/v1.9.20)에서 다운로드할 수 있습니다.

### Gradle 설정 구성 {id="configure-gradle-settings"}

Kotlin 아티팩트 및 종속 항목을 다운로드하려면 Maven Central 저장소를 사용하도록 `settings.gradle(.kts)` 파일을 업데이트하세요.

```kotlin
pluginManagement {
    repositories {
        mavenCentral()
        gradlePluginPortal()
    }
}
```
{validate="false"}

저장소가 지정되지 않은 경우 Gradle은 서비스가 종료된 JCenter 저장소를 사용하므로 Kotlin 아티팩트와 관련하여 문제가 발생할 수 있습니다.