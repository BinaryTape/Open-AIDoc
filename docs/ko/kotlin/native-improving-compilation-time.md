[//]: # (title: 컴파일 시간 개선을 위한 팁)

<show-structure depth="1"/>

Kotlin/Native 컴파일러는 성능을 개선하기 위해 지속적으로 업데이트되고 있습니다. 최신 Kotlin/Native 컴파일러와 적절히 구성된 빌드 환경을 사용하면 Kotlin/Native 타깃이 포함된 프로젝트의 컴파일 시간을 대폭 단축할 수 있습니다.

Kotlin/Native 컴파일 프로세스의 속도를 높이는 데 도움이 되는 팁을 계속 읽어보세요.

> JetBrains에서 [준비한 스킬(skill)](https://github.com/Kotlin/kotlin-agent-skills/blob/main/skills/kotlin-tooling-native-build-performance/SKILL.md)을 사용하여 원하는 AI 에이전트에 빌드 성능 분석을 맡길 수도 있습니다.
> 단, AI 처리 결과는 완전히 예측 가능하지 않을 수 있다는 점에 유의하세요.
>
{style="tip"}

## 일반적인 권장 사항 {id="general-recommendations"}

### 최신 버전의 Kotlin 사용 {id="use-the-latest-version-of-kotlin"}

최신 버전을 사용하면 항상 최신 성능 개선 사항을 적용받을 수 있습니다. 가장 최근 Kotlin 버전은 %kotlinVersion%입니다.

### 거대한 클래스 생성 피하기 {id="avoid-creating-huge-classes"}

컴파일하고 실행 중에 로드하는 데 오랜 시간이 걸리는 거대한 클래스는 피하는 것이 좋습니다.

### 빌드 간 다운로드 및 캐시된 컴포넌트 보존 {id="preserve-downloaded-and-cached-components-between-builds"}

프로젝트를 컴파일할 때 Kotlin/Native는 필요한 컴포넌트를 다운로드하고 작업 결과의 일부를 `$USER_HOME/.konan` 디렉터리에 캐시합니다. 컴파일러는 후속 컴파일에서 이 디렉터리를 재사용하여 완료 시간을 단축합니다.

컨테이너(예: Docker) 환경이나 지속적 통합(CI) 시스템에서 빌드할 때 컴파일러가 매 빌드마다 `~/.konan` 디렉터리를 처음부터 새로 생성해야 할 수도 있습니다. 이를 방지하려면 빌드 간에 `~/.konan`이 보존되도록 환경을 구성하세요. 예를 들어 `konan.data.dir` Gradle 프로퍼티를 사용하여 해당 디렉터리의 위치를 재정의할 수 있습니다.

또는 `cinterop` 및 `konanc` 도구에서 `-Xkonan-data-dir` 컴파일러 옵션을 사용하여 디렉터리의 사용자 지정 경로를 구성할 수도 있습니다.

## Gradle 구성 {id="gradle-configuration"}

Gradle을 사용한 첫 번째 컴파일은 의존성을 다운로드하고 캐시를 구축하며 추가 단계를 수행해야 하므로 일반적으로 후속 컴파일보다 시간이 더 오래 걸립니다. 실제 컴파일 시간을 정확하게 측정하려면 프로젝트를 최소 두 번 이상 빌드해야 합니다.

다음은 컴파일 성능 향상을 위한 몇 가지 Gradle 구성 권장 사항입니다.

### Gradle 힙 크기 늘리기 {id="increase-gradle-heap-size"}

[Gradle 힙 크기](https://docs.gradle.org/current/userguide/performance.html#adjust_the_daemons_heap_size)를 늘리려면 `gradle.properties` 파일에 `org.gradle.jvmargs=-Xmx3g`를 추가하세요.

[병렬 빌드](https://docs.gradle.org/current/userguide/performance.html#parallel_execution)를 사용하는 경우, `org.gradle.workers.max` 프로퍼티나 `--max-workers` 명령줄 옵션으로 적절한 워커(worker) 수를 설정해야 할 수 있습니다. 기본값은 CPU 프로세서 수입니다.

### 필요한 바이너리만 빌드 {id="build-only-necessary-binaries"}

정말 필요한 경우가 아니라면 `build`나 `assemble`과 같이 전체 프로젝트를 빌드하는 Gradle 태스크는 실행하지 마세요. 이러한 태스크는 동일한 코드를 두 번 이상 빌드하여 컴파일 시간을 늘립니다. IntelliJ IDEA에서 테스트를 실행하거나 Xcode에서 앱을 시작하는 것과 같은 일반적인 상황에서는 Kotlin 도구가 불필요한 태스크의 실행을 방지합니다.

일반적이지 않은 사용 사례나 빌드 구성인 경우, 직접 태스크를 선택해야 할 수 있습니다.

* `linkDebug*`. 개발 중에 코드를 실행하려면 일반적으로 바이너리가 하나만 있으면 되므로, 해당하는 `linkDebug*` 태스크만 실행해도 충분합니다.
* `embedAndSignAppleFrameworkForXcode`. iOS 시뮬레이터와 실제 디바이스는 프로세서 아키텍처가 다르기 때문에 Kotlin/Native 바이너리를 유니버설(fat) 프레임워크로 배포하는 것이 일반적인 방식입니다.

  하지만 로컬 개발 중에는 사용 중인 플랫폼에 맞는 `.framework` 파일만 빌드하는 것이 더 빠릅니다. 플랫폼 전용 프레임워크를 빌드하려면 [embedAndSignAppleFrameworkForXcode](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html#connect-the-framework-to-your-project) 태스크를 사용하세요.

### 필요한 타깃만 빌드 {id="build-only-for-necessary-targets"}

위의 권장 사항과 마찬가지로 모든 네이티브 플랫폼용 바이너리를 한 번에 빌드하지 마세요. 예를 들어 `*XCFramework` 태스크를 사용하여 [XCFramework](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html#build-xcframeworks)를 컴파일하면 모든 타깃에 대해 동일한 코드를 빌드하므로, 단일 타깃을 빌드하는 것보다 비례하여 훨씬 더 많은 시간이 걸립니다.

설정상 XCFramework가 반드시 필요하다면 타깃 수를 줄일 수 있습니다. 예를 들어 Intel 기반 Mac의 iOS 시뮬레이터에서 이 프로젝트를 실행하지 않는다면 `iosX64`는 빌드할 필요가 없습니다.

> 각 타깃별 바이너리는 `linkDebug*$Target` 및 `linkRelease*$Target` Gradle 태스크로 빌드됩니다.
> 실행된 태스크는 빌드 로그에서 확인하거나, `--scan` 옵션을 붙여 Gradle 빌드를 실행한 뒤 [Gradle build scan](https://docs.gradle.org/current/userguide/build_scans.html)에서 확인할 수 있습니다.
>
{style="tip"}

### 불필요한 릴리스 바이너리를 빌드하지 않기 {id="don-t-build-unnecessary-release-binaries"}

Kotlin/Native는 [디버그(debug)와 릴리스(release)](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html#declare-binaries)라는 두 가지 빌드 모드를 지원합니다. 릴리스 모드는 고도로 최적화되므로 많은 시간이 소요됩니다. 릴리스 바이너리 컴파일은 디버그 바이너리에 비해 자릿수가 다를 정도로 훨씬 더 오래 걸립니다.

실제 릴리스를 제외하면, 일반적인 개발 사이클에서는 이러한 모든 최적화가 불필요할 수 있습니다. 개발 과정에서 이름에 `Release`가 포함된 태스크를 사용하고 있다면 `Debug`로 변경하는 것을 고려해 보세요. 마찬가지로 `assembleXCFramework`를 실행하는 대신 `assembleSharedDebugXCFramework` 등을 실행할 수 있습니다.

> 릴리스 바이너리는 `linkRelease*` Gradle 태스크로 빌드됩니다. 빌드 로그를 확인하거나 `--scan` 옵션을 붙여 Gradle 빌드를 실행한 후 [Gradle build scan](https://docs.gradle.org/current/userguide/build_scans.html)에서 해당 태스크들을 확인할 수 있습니다.
>
{style="tip"}

### 릴리스 바이너리에 캐시 활성화 {id="enable-caches-for-release-binaries"}
<primary-label ref="experimental-opt-in"/>

기본적으로 Kotlin/Native는 링크 타임 최적화(LTO, Link-Time Optimization) 모드로 릴리스 바이너리를 컴파일합니다. 즉, 모든 모듈이 함께 컴파일되고 최적화됩니다. 이렇게 하면 런타임에 릴리스 바이너리가 더 빨라지지만, 컴파일 시간은 대폭 늘어납니다.

컴파일러 최적화보다 빠른 컴파일 속도를 우선시하고 싶다면 릴리스 모드에서 캐싱을 활성화할 수 있습니다. 캐싱을 활성화하려면 `gradle.properties` 파일에 다음 두 옵션을 모두 추가하세요.

```properties
# 컴파일러가 릴리스 모드에서 캐시를 사용하도록 설정
kotlin.native.binary.enableReleaseBinaryCache=true
# Kotlin Gradle 플러그인이 `-Xauto-cache-from` 및 관련 옵션으로 컴파일러를 호출하도록 설정
kotlin.internal.native.enableReleaseBinaryCache=true
```

> 이 기능은 활발히 개발 중이므로 런타임 성능에 아직 개선의 여지가 있습니다. 향후 Kotlin 릴리스에서 성능 개선이 예정되어 있습니다.
> 
{style="warning"}

### 릴리스 바이너리 크기 줄이기 {id="reduce-the-size-of-release-binaries"}
<primary-label ref="experimental-opt-in"/>

릴리스 바이너리의 크기를 줄이고 빌드 시간을 개선하려면 `smallBinary` [바이너리 옵션을 활성화](native-binary-options.md#how-to-enable)해 보세요.

이 옵션은 컴파일러의 LLVM 컴파일 단계에서 `-Oz`를 기본 최적화 인수로 효과적으로 설정합니다. 이 옵션은 아직 [실험적(Experimental)](components-stability.md#stability-levels-explained) 단계이며 경우에 따라 런타임 성능에 영향을 줄 수 있습니다.

### 전이적 export(transitive export) 사용 지양 {id="don-t-use-transitive-export"}

[`transitiveExport = true`](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html#export-dependencies-to-binaries)를 사용하면 여러 경우에서 데드 코드 제거(DCE, Dead Code Elimination)가 비활성화되므로 컴파일러가 사용되지 않는 수많은 코드를 처리해야 합니다. 이는 컴파일 시간을 증가시킵니다. 대신 필요한 프로젝트와 의존성을 내보낼 때는 명시적으로 `export` 메서드를 사용하세요.

### 모듈을 과도하게 export하지 않기 {id="don-t-export-modules-too-much"}

불필요한 [모듈 export](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html#export-dependencies-to-binaries)는 피하세요. export되는 모듈 하나하나가 컴파일 시간과 바이너리 크기에 부정적인 영향을 미칩니다.

### Gradle 빌드 캐시 사용 {id="use-gradle-build-caching"}

Gradle [빌드 캐시](https://docs.gradle.org/current/userguide/build_cache.html) 기능을 활성화하세요.

* **로컬 빌드 캐시**: 로컬 캐싱을 사용하려면 `gradle.properties` 파일에 `org.gradle.caching=true`를 추가하거나 명령줄에서 `--build-cache` 옵션을 사용하여 빌드를 실행하세요.
* **원격 빌드 캐시**: 지속적 통합(CI) 환경을 위해 [원격 빌드 캐시 구성 방법](https://docs.gradle.org/current/userguide/build_cache.html#sec:build_cache_configure_remote)을 확인해 보세요.

### Gradle 구성 캐시(Configuration Cache) 사용 {id="use-gradle-configuration-cache"}

Gradle [구성 캐시](https://docs.gradle.org/current/userguide/configuration_cache.html)는 구성 단계의 결과를 캐시하여 빌드 성능을 향상시킵니다. 또한 단일 프로젝트 내에서 독립적인 태스크의 병렬 실행을 가능하게 하고, `org.gradle.parallel` 프로퍼티를 암시적으로 활성화하여 서로 다른 프로젝트 간의 태스크를 [병렬로 실행](https://docs.gradle.org/current/userguide/performance.html#sec:enable_parallel_execution)할 수 있도록 합니다.

Gradle 구성 캐시를 사용하려면 `gradle.properties` 파일에 `org.gradle.configuration-cache=true` 프로퍼티를 추가하세요.

> 구성 캐시를 활성화하면 `link*` 태스크도 병렬로 실행되므로, 특히 CPU 코어가 많은 머신에서 시스템 부하가 심해질 수 있습니다. 이 문제는 [KT-70915](https://youtrack.jetbrains.com/issue/KT-70915)에서 해결될 예정입니다.
>
{style="note"}

### 이전에 비활성화한 기능 다시 활성화 {id="enable-previously-disabled-features"}

빌드 문제를 해결하기 위해 과거에 일부 Kotlin/Native 기능을 비활성화했을 수 있습니다. 예를 들면 다음과 같습니다.

* `kotlin.native.disableCompilerDaemon=true`: [Gradle 데몬](https://docs.gradle.org/current/userguide/gradle_daemon.html)을 비활성화합니다.
* `disableNativeCache`: [컴파일 캐시](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#binaries)를 비활성화합니다.

당시에 이러한 임시 해결책이 필요했던 원인 이슈들이 이미 수정되었을 수 있습니다. `gradle.properties` 파일이나 Gradle 빌드 파일에 이러한 라인이 포함되어 있다면 제거한 후 빌드가 성공적으로 완료되는지 확인해 보세요.

### klib 아티팩트의 증분 컴파일 사용해 보기 {id="try-incremental-compilation-of-klib-artifacts"}
<primary-label ref="beta"/>

증분 컴파일(incremental compilation)을 사용하면 프로젝트 모듈에서 생성된 `klib` 아티팩트의 일부만 변경된 경우, `klib`의 해당 부분만 바이너리로 다시 컴파일됩니다.

이 기능은 [베타(Beta)](components-stability.md#stability-levels-explained) 상태입니다. 활성화하려면 `gradle.properties` 파일에 다음 옵션을 추가하세요.

```properties
kotlin.incremental.native=true
```

문제가 발생하면 [YouTrack에 이슈를 등록](https://kotl.in/issue)해 주세요.

## Windows 구성 {id="windows-configuration"}

Windows 보안(Windows Security)으로 인해 Kotlin/Native 컴파일러 속도가 느려질 수 있습니다. 기본적으로 `%\USERPROFILE%`에 위치한 `.konan` 디렉터리를 Windows 보안 제외 사항에 추가하면 이 문제를 피할 수 있습니다. 자세한 방법은 [Windows 보안에 제외 사항 추가](https://support.microsoft.com/en-us/windows/add-an-exclusion-to-windows-security-811816c0-4dfd-af4a-47e4-c301afe13b26)를 참고하세요.

## LLVM 구성 {id="llvm-configuration"}
<primary-label ref="advanced"/>

위의 팁들로도 컴파일 시간 개선에 도움이 되지 않았다면 [LLVM 백엔드 사용자 정의](native-llvm-passes.md)를 고려해 보세요.