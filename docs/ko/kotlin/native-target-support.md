[//]: # (title: Kotlin/Native에서 지원하는 타깃 및 호스트)

이 문서는 Kotlin/Native 컴파일러에서 지원하는 타깃(target)과 호스트(host)에 대해 설명합니다.

> 지원되는 타깃 및 호스트 목록, 티어(tier)의 수, 그리고 각 티어의 기능은 상황에 따라 조정될 수 있습니다.
>
{style="tip"}

## 타깃 티어 (Target tiers) {id="target-tiers"}

Kotlin/Native 컴파일러는 여러 가지 다양한 타깃을 지원하지만, 각 타깃에 대한 지원 수준은 서로 다릅니다.
이러한 수준을 명확히 구분하기 위해, 컴파일러가 타깃을 얼마나 잘 지원하는지에 따라 타깃들을 몇 가지 티어로 분류했습니다.

티어 표는 다음과 같은 열(column)로 구성되어 있습니다:

* **Gradle 타깃 이름(Gradle target name)**: 타깃을 활성화하기 위해 Kotlin Multiplatform Gradle 플러그인에서 사용되는 [타깃 이름](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#targets)입니다.
* **타깃 트리플(Target triple)**: [컴파일러에서 일반적으로 사용하는](https://clang.llvm.org/docs/CrossCompilation.html#target-triple) `<architecture>-<vendor>-<system>-<abi>` 구조에 따른 타깃 이름입니다.
* **테스트 실행(Running tests)**: Gradle 및 IDE에서 기본적으로(out of the box) 사용자가 테스트를 실행할 수 있는지 여부를 나타냅니다 (타깃 자체에 대해 실행되는 CI 테스트와 혼동하지 마세요).
  
  이 기능은 특정 타깃을 위한 네이티브 호스트에서만 사용할 수 있습니다. 예를 들어 `macosArm64` 및 `iosArm64` 테스트는 macOS ARM64 호스트에서만 실행할 수 있습니다.

### 티어 1 (Tier 1) {id="tier-1"}

* CI에서 정기적으로 테스트되어 컴파일 및 실행이 보장되는 타깃입니다.
* [컴파일러 릴리스 간의 소스 및 바이너리 호환성](https://youtrack.jetbrains.com/issue/KT-42293)을 제공합니다.

| Gradle target name      | Target triple                 | Running tests | Description                                                   |
|-------------------------|-------------------------------|---------------|---------------------------------------------------------------|
| Apple macOS 호스트 전용: |                               |               |                                                               |
| `macosArm64`            | `aarch64-apple-macos`         | ✅            | Apple Silicon 플랫폼 기반 Apple macOS 12.0 이상               |
| `iosSimulatorArm64`     | `aarch64-apple-ios-simulator` | ✅            | Apple Silicon 플랫폼 기반 Apple iOS 시뮬레이터 15.0 이상      |
| `iosArm64`              | `aarch64-apple-ios`           |               | ARM64 플랫폼 기반 Apple iOS 및 iPadOS 15.0 이상               |

### 티어 2 (Tier 2) {id="tier-2"}

* CI에서 컴파일 가능 여부를 정기적으로 테스트하지만, 실행 가능 여부는 자동으로 테스트되지 않을 수 있는 타깃입니다.
* [컴파일러 릴리스 간의 소스 및 바이너리 호환성](https://youtrack.jetbrains.com/issue/KT-42293)을 제공하기 위해 최선을 다하고 있습니다.

| Gradle target name      | Target triple                     | Running tests | Description                                                      |
|-------------------------|-----------------------------------|---------------|------------------------------------------------------------------|
| `linuxX64`              | `x86_64-unknown-linux-gnu`        | ✅            | x86_64 플랫폼 기반 Linux                                         |
| `linuxArm64`            | `aarch64-unknown-linux-gnu`       |               | ARM64 플랫폼 기반 Linux                                          |
| Apple macOS 호스트 전용: |                                   |               |                                                                  |
| `watchosSimulatorArm64` | `aarch64-apple-watchos-simulator` | ✅            | Apple Silicon 플랫폼 기반 Apple watchOS 시뮬레이터 8.0 이상      |
| `watchosArm64`          | `arm64_32-apple-watchos`          |               | ILP32를 지원하는 ARM64 플랫폼 기반 Apple watchOS 8.0 이상        |
| `tvosSimulatorArm64`    | `aarch64-apple-tvos-simulator`    | ✅            | Apple Silicon 플랫폼 기반 Apple tvOS 시뮬레이터 15.0 이상        |
| `tvosArm64`             | `aarch64-apple-tvos`              |               | ARM64 플랫폼 기반 Apple tvOS 15.0 이상                           |

### 티어 3 (Tier 3) {id="tier-3"}

* CI에서의 테스트가 보장되지 않는 타깃입니다.
* 컴파일러 릴리스 간의 소스 및 바이너리 호환성을 보장할 수 없으나, 이러한 타깃에 대한 변경 사항은 매우 드뭅니다.

> 티어 3 타깃은 활발하게 개발 중이지 않으며, 치명적인 문제(breaking issues)가 발생할 수 있습니다.
> 사용 시 주의하세요.
> 
{style="warning"}

| Gradle target name      | Target triple                    | Running tests | Description                                                                              |
|-------------------------|----------------------------------|---------------|------------------------------------------------------------------------------------------|
| `mingwX64`              | `x86_64-pc-windows-gnu`          | ✅            | [MinGW](https://www.mingw-w64.org) 호환 레이어를 사용하는 64비트 Windows 10 이상        |
| Apple macOS 호스트 전용: |                                  |               |                                                                                          |
| `watchosDeviceArm64`    | `aarch64-apple-watchos`          |               | ARM64 플랫폼 기반 Apple watchOS 8.0 이상                                                 |
| `iosX64`                | `x86_64-apple-ios-simulator`     |               | x86-64 플랫폼 기반 Apple iOS 시뮬레이터 15.0 이상                                        |

### 사용 중단된 타깃 (Deprecated targets) {id="deprecated-targets"}

다음 타깃은 사용 중단(deprecated)되었으며 제거될 예정입니다:

| Target               | Deprecation start | Description                                                          |
|----------------------|-------------------|-----------------------------------------------------------------------|
| `androidNativeArm32` | Kotlin 2.5.0      | ARM32 플랫폼 기반 [Android NDK](https://developer.android.com/ndk)  |
| `androidNativeArm64` | Kotlin 2.5.0      | ARM64 플랫폼 기반 [Android NDK](https://developer.android.com/ndk)  |
| `androidNativeX86`   | Kotlin 2.5.0      | x86 플랫폼 기반 [Android NDK](https://developer.android.com/ndk)    |
| `androidNativeX64`   | Kotlin 2.5.0      | x86_64 플랫폼 기반 [Android NDK](https://developer.android.com/ndk) |
| `watchosArm32`       | Kotlin 2.4.20     | ARM32 플랫폼 기반 Apple watchOS 기기                                 |
| `macosX64`           | Kotlin 2.3.20     | x86_64 플랫폼 기반 Apple macOS                                       |
| `watchosX64`         | Kotlin 2.3.20     | x86_64 플랫폼 기반 Apple watchOS 64비트 시뮬레이터                   |
| `tvosX64`            | Kotlin 2.3.20     | x86_64 플랫폼 기반 Apple tvOS 시뮬레이터                             |
| `linuxArm32Hfp`      | Kotlin 1.8.20     | ARM32 플랫폼 기반 Linux                                              |

### 더 낮은 버전의 Apple 타깃 지원하기 {id="supporting-lower-apple-target-versions"}

현재 기본적으로 지원되는 Apple 타깃의 최소 버전은 다음과 같습니다:

* iOS 및 tvOS의 경우: 15.0.
* macOS의 경우: 12.0.
* watchOS의 경우: 8.0.

프로젝트에서 기본 버전보다 낮은 버전을 지원해야 한다면 빌드 파일에서 `freeCompilerArgs` 옵션을 사용하세요:

```kotlin
kotlin {
    targets.withType<org.jetbrains.kotlin.gradle.plugin.mpp.KotlinNativeTarget>().configureEach {
        binaries.configureEach {
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.ios=14.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.macos=11.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.tvos=14.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.watchos=7.0"
        }
    }
}
```

### 라이브러리 제작자를 위한 안내 {id="for-library-authors"}

라이브러리 제작자가 Kotlin/Native 컴파일러보다 더 많은 타깃을 테스트하거나 더 엄격한 보장을 제공하는 것은 권장하지 않습니다. 네이티브 타깃 지원을 고려할 때 다음 방식을 활용할 수 있습니다:

* 티어 1, 2, 3의 모든 타깃을 지원합니다.
* 테스트를 기본적으로 실행할 수 있는 티어 1 및 2의 타깃을 정기적으로 테스트합니다.

Kotlin 팀 역시 공식 Kotlin 라이브러리(예: [kotlinx.coroutines](coroutines-guide.md) 및 [kotlinx.serialization](serialization.md))에서 이 방식을 채택하고 있습니다.

## 호스트 (Hosts) {id="hosts"}

Kotlin/Native 컴파일러는 다음과 같은 호스트를 지원합니다:

| Host OS                                            | Building final binaries                             | Producing `.klib` artifacts                                            |
|----------------------------------------------------|-----------------------------------------------------|------------------------------------------------------------------------|
| Apple Silicon 기반 macOS (ARM64)                   | 지원되는 모든 타깃                                  | 지원되는 모든 타깃                                                     |
| x86_64 아키텍처 기반 Linux                         | Apple 타깃을 제외한 지원되는 모든 타깃              | 지원되는 모든 타깃 (Apple 타깃은 cinterop 의존성이 없는 경우에만 지원) |
| x86_64 아키텍처 기반 Windows (MinGW 툴체인)        | Apple 타깃을 제외한 지원되는 모든 타깃              | 지원되는 모든 타깃 (Apple 타깃은 cinterop 의존성이 없는 경우에만 지원) |

> Kotlin 2.5.0부터 Kotlin/Native 컴파일러는 Intel 칩(x86_64) 기반 macOS를 호스트로 지원하지 않습니다.
> Apple 타깃용으로 빌드하려면 Apple Silicon(ARM64) 기반 macOS 호스트를 사용해야 합니다. 아직 호스트를 변경할 수 없는 경우, 2.5.0 이전 버전의 Kotlin을 계속 사용하세요.
>
{style="note"}

### 최종 바이너리 빌드 {id="building-final-binaries"}

최종 바이너리를 생성하려면 _지원되는 호스트_에서만 [지원되는 타깃](#target-tiers)에 대해 컴파일할 수 있습니다. 예를 들어, FreeBSD나 ARM64 아키텍처에서 실행되는 Linux 머신에서는 빌드할 수 없습니다.

Linux 및 Windows에서 Apple 타깃용 최종 바이너리를 빌드하는 것 역시 불가능합니다.

### `.klib` 아티팩트 생성 {id="producing-klib-artifacts"}

일반적으로 Kotlin/Native는 _지원되는 호스트_라면 어느 호스트에서든 지원되는 타깃에 대한 `.klib` 아티팩트를 생성할 수 있도록 허용합니다.

그러나 Linux 및 Windows에서 Apple 타깃용 아티팩트를 생성할 때는 여전히 몇 가지 제약 사항이 있습니다. 프로젝트에서 [cinterop 의존성](native-c-interop.md)([CocoaPods](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html) 포함)을 사용하는 경우 macOS 호스트를 사용해야 합니다.

예를 들어, x86_64 아키텍처에서 실행되는 Windows 머신에서는 cinterop 의존성이 없는 경우에만 `macosArm64` 타깃용 `.klib`을 생성할 수 있습니다.

## 다음 단계 {id="what-s-next"}

* [최종 네이티브 바이너리 빌드](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)
* [Apple 타깃을 위한 컴파일](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-lib-setup.html#compilation-for-apple-targets)