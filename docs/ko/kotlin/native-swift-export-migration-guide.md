[//]: # (title: Objective-C 상호 운용성에서 Swift export로 마이그레이션)
<primary-label ref="beta"/>

이전에는 Kotlin 코드를 Swift에서 사용할 때 [Objective-C 프레임워크](native-objc-interop.md)를 거쳐 간접적으로만 접근할 수 있었습니다.
대신 [Swift export](native-swift-export.md)를 사용하면 Kotlin 소스로부터 실제 Swift API가 직접 생성되므로, 중간에 Objective-C 레이어가 존재하지 않습니다.

이 가이드에서는 두 가지 접근 방식을 비교하고, 기존 Kotlin Multiplatform 프로젝트를 Objective-C 프레임워크 방식에서 Swift export 방식으로 마이그레이션하는 방법을 설명합니다.

1. Gradle 빌드를 `binaries.framework {}`에서 `export { swift {} }` 블록으로 [전환합니다](#update-the-gradle-configuration).
2. Xcode 프로젝트를 직접 통합 또는 Swift 패키지 통합 방식으로 [전환합니다](#update-the-xcode-project).
3. Swift export가 노출할 public 선언 및 의존성을 제어할 수 있도록 [내보낼 Kotlin API를 준비합니다](#prepare-the-kotlin-api).
4. Swift에서 거의 모든 Kotlin 선언의 형태가 달라지므로 [Swift 코드를 재작성합니다](#update-the-swift-code).

> Swift export가 이미 설정되어 있는 [공개 샘플 프로젝트](https://github.com/Kotlin/swift-export-sample)를 살펴보세요.
>
> 또한 [사전 준비된 skill](https://github.com/Kotlin/kotlin-agent-skills/blob/main/skills/kotlin-native-swift-export-migration/SKILL.md)을 사용하여 원하는 AI 에이전트에 마이그레이션 작업을 맡길 수도 있습니다.
> 단, AI의 처리 결과는 완전히 예측하기 어려울 수 있음을 염두에 두세요.
>
{style="tip"}

## 요구 사항 확인 {id="check-the-requirements"}

Swift export는 [Beta](components-stability.md#stability-levels-explained) 단계이며 Objective-C를 통한 상호 운용성보다 더 엄격한 요구 사항을 가지고 있습니다. 마이그레이션을 시작하기 전에 다음 사항을 모두 확인하세요.

| 요구 사항 | 상세 내용 |
|------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Kotlin | 2.5.0 이상. 컴파일러 플러그인과 KSP 프로세서의 버전이 해당 Kotlin 버전과 호환되어야 합니다. 이전 버전에는 지원 중단(deprecated)된 `swiftExport {}` DSL이 포함되어 있습니다. |
| 빌드 도구 | Gradle 8.14 이상, 그리고 프로젝트에 Android 타깃이 포함된 경우 Android Gradle 플러그인 8.8.2 이상. |
| 배포 타깃(Deployment target) | iOS 18.0, macOS 15.0, tvOS 18.0 또는 watchOS 11.0 이상. 생성된 동시성 지원 코드가 최신 Apple 런타임 API에 의존하므로, 더 낮은 배포 타깃에서는 빌드가 실패합니다. |
| Xcode | Xcode 16 이상, `ENABLE_USER_SCRIPT_SANDBOXING`이 `NO`로 설정되어 있어야 합니다. |
| Xcode 통합 방식 | [CocoaPods 통합](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)은 지원되지 않습니다. 마이그레이션을 진행하기 전에 프로젝트를 [Swift 패키지 통합](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-export.html) 또는 [직접 통합](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html)으로 먼저 전환하세요. |

앱이 구버전 iOS를 지원해야 하는 등의 이유로 프로젝트가 이러한 요구 사항 중 하나라도 충족할 수 없다면, 부분적으로 적용하기보다는 마이그레이션을 연기하세요.

> Swift export와 Objective-C 상호 운용성은 동일한 Gradle 모듈 내에 공존할 수 있지만, 동일한 Xcode 타깃에 둘 다 링크하지 마세요. 두 개의 Kotlin 런타임이 임베드될 수 있습니다. 프로젝트에 여러 Apple 타깃이 있다면 한 번에 하나씩 마이그레이션하세요.
>
{style="note"}

## 현재 설정 검토 {id="review-your-current-setup"}

설정을 변경하기 전에 프로젝트에 대한 다음 정보를 수집하세요.

* Apple 앱이 사용하는 엄브렐러(umbrella) Kotlin 모듈, 프레임워크의 `baseName`, 그리고 `export()`에 나열된 의존성.
* 프레임워크를 링크하는 Xcode 프로젝트와 타깃, 빌드 단계(build phases), 빌드 설정(build settings), 그리고 사용 중인 통합 방식(직접 통합, CocoaPods, 또는 커스텀 XCFramework 설정으로 생성된 Swift 패키지).
* Objective-C 내보내기에 관련된 Kotlin 의존성 및 컴파일러 플러그인(특히 [SKIE](https://skie.touchlab.co/) 및 KMP-NativeCoroutines).
* Objective-C 상호 운용성 전용 Kotlin 어노테이션(`@ObjCName`, `@HiddenFromObjC`, `@ShouldRefineInSwift`, `@Throws`) 및 `@NativeCoroutines`와 같은 KMP-NativeCoroutines 어노테이션.
* Swift 코드에서 사용되는 Objective-C 관용구: `FooKt.` 파일 퍼사드(file facade), `KotlinInt` 및 기타 박싱된 타입(boxed type), `companion`, `doCopy()`, 컴플리션 핸들러(completion handler), `onEnum(of:)`와 같은 SKIE 헬퍼.

이후 발생하는 모든 오류가 마이그레이션으로 인한 것인지 명확히 알 수 있도록, 시작하기 전에 프로젝트를 한 번 빌드해 두세요.

## Gradle 설정 업데이트 {id="update-the-gradle-configuration"}

엄브렐러 모듈의 프레임워크 선언을 `kotlin {}` 확장의 `export {}` 블록으로 대체합니다.

<compare first-title="변경 전" second-title="변경 후">
    <code-block lang="kotlin">
        kotlin {
            listOf(iosArm64(), iosSimulatorArm64()).forEach {
                it.binaries.framework {
                    baseName = "Shared"
                    isStatic = true
                    export(project(":models"))
                }
            }
        }
    </code-block>
    <code-block lang="kotlin">
        kotlin {
            iosArm64()
            iosSimulatorArm64()
            export {
                swift {
                    // 이 모듈에 대해 기존 프레임워크 이름을 유지합니다. 내보낸 의존성은 고유한 Swift 모듈 이름을 갖습니다.
                    moduleName = "Shared"
                    // 생성된 Swift 코드에서 패키지 접두사를 제거합니다.
                    rootPackage = "com.example.shared"
                    // 이 모듈에 대한 Xcode 통합을 활성화합니다.
                    xcodeIntegration {
                        // 선택 사항: 내보낸 의존성의 옵션을 재정의합니다.
                        configure(project(":models")) {
                            moduleName = "Models"
                            rootPackage = "com.example.models"
                        }
                    }
                }
            }
            sourceSets {
                commonMain.dependencies {
                    // 직접 api 의존성은 완전히 내보내집니다.
                    api(project(":models"))
                }
            }
        }
    </code-block>
</compare>

내보낸 각 Gradle 프로젝트는 고유한 Swift 모듈을 갖게 됩니다. 이전 프레임워크 이름을 유지하면 해당 모듈의 선언에 대한 import만 유지됩니다. 멀티모듈 앱에서는 내보낸 의존성의 선언에 대한 import도 새 모듈 이름으로 업데이트해야 합니다.

빌드 파일을 다시 작성할 때 다음 차이점에 유의하세요.

* Swift export는 자체적인 정적 라이브러리를 빌드하므로 `binaries.framework {}` 블록은 더 이상 필요하지 않습니다. 다른 소비자가 Objective-C 프레임워크에 여전히 의존하고 있지 않다면 이를 제거하세요. `baseName`, `isStatic`, `export()`, `transitiveExport`, `linkerOpts` 옵션은 Swift export에 아무런 영향을 주지 않습니다.
* 더 이상 `export()` 목록이 없습니다. 직접적인 `api` 의존성은 완전히 내보내지는 반면, `implementation` 및 전이적(transitive) 의존성은 내보낸 공개 API에서 도달 가능한 범위까지만 내보내집니다. `xcodeIntegration {}` 또는 `swiftPackageIntegration {}` 블록 내의 `configure()` 함수를 사용하여 의존성의 옵션을 재정의하거나 `SwiftExportVisibility.HIDDEN`으로 제외할 수 있습니다.
* 엄브렐러 모듈은 사용하는 통합 방식을 선언해야 합니다. `xcodeIntegration()`은 직접 통합을 위한 `embedSwiftExportForXcode` 작업을 등록하고, `swiftPackageIntegration()`은 Swift 패키지 통합을 위한 `export<BuildType>SwiftPackage` 작업을 등록합니다. 둘 중 하나라도 없으면 통합 작업이 등록되지 않습니다. 서로 다른 소비자가 각기 다른 출력을 필요로 하는 경우 둘 다 선언할 수 있습니다.
* `export { swift {} }` 블록을 사용 중단된 `swiftExport {}` 블록과 함께 사용하지 마세요. 빌드 오류가 발생합니다. `rootPackage`는 이전 DSL에서 사용되던 `flattenPackage`에 해당합니다.
* 컴파일러 인자는 일반 `compilerOptions {}` 블록에 속합니다. KDoc 주석은 기본적으로 내보내지므로 `-Xexport-kdoc` 인자는 필요하지 않습니다.

### Objective-C 관련 도구 제거 {id="remove-the-tooling-related-to-objective-c"}

Objective-C 상호 운용성의 한계를 극복하기 위해 사용되었던 대부분의 도구는 Swift export에 대응되는 기능이 있습니다.

<deflist type="medium">
    <def title="CocoaPods 플러그인">
        <p><code>kotlin("native.cocoapods")</code> 플러그인과 <code>cocoapods {}</code> 블록, 그리고 <code>Podfile</code>에서 해당 pod을 제거하세요. Swift export는 CocoaPods를 지원하지 않으므로, 마이그레이션 전 별도의 단계로 프로젝트를 로컬 Swift 패키지로 전환한 다음 Swift 패키지 통합을 사용하세요.</p>
    </def>
    <def title="SKIE">
        <p>플러그인과 <code>skie {}</code> 블록을 제거하세요. Swift export는 주요 SKIE 기능을 네이티브하게 지원합니다: sealed 계층 구조는 <code>sealedType()</code> 함수를 통해 Swift <code>enum</code> 타입이 되고, suspending 함수는 <code>async</code> 함수가 되며, flow는 <code>AsyncSequence</code>가 됩니다.</p>
    </def>
    <def title="KMP-NativeCoroutines">
        <p>마이그레이션 중에는 Gradle 플러그인, KSP 프로세서 및 관련 어노테이션을 Swift export 호환 모드로 유지하세요. 이렇게 하면 기존 Swift 호출부가 계속 작동하여 diff를 훨씬 작게 유지할 수 있습니다. 호출부가 생성된 Swift export API를 직접 사용하도록 변경된 후에 정리할 수 있습니다.</p>
    </def>
    <def title="XCFramework 및 Swift 패키지 배포">
        <p>커스텀 XCFramework 배포, KMMBridge 또는 <code>multiplatform-swiftpackage</code> 플러그인을 <code>swift {}</code> 블록 내의 기본 제공 Swift 패키지 통합 기능인 <code>swiftPackageIntegration()</code> 함수로 대체하세요.</p>
    </def>
    <def title="남아 있는 Gradle 프로퍼티">
        <p><code>kotlin.native.cocoapods.&#42;</code> 및 SKIE 관련 프로퍼티를 제거하세요.</p>
    </def>
</deflist>

의존성 그래프에 `kotlinx.coroutines`가 포함되어 있으면 Swift export의 코루틴 지원이 자동으로 활성화됩니다.

## Xcode 프로젝트 업데이트 {id="update-the-xcode-project"}

Swift export는 두 가지 통합 방식을 지원하며, Xcode 설정 변경 사항은 선택한 방식에 따라 달라집니다.

* [직접 통합](#migrate-to-the-direct-integration): 빌드할 때마다 Gradle을 호출하는 **Run Script** 빌드 단계를 유지합니다.
* [Swift 패키지 통합](#migrate-to-the-swift-package-integration): Xcode 프로젝트가 패키지 의존성으로 사용하는 로컬 Swift 패키지를 생성합니다.

현재 Xcode 프로젝트에서 Kotlin 코드를 사용하는 방식에 따라 Swift export 통합 방식을 선택하세요.

<deflist type="medium">
    <def title="직접 통합">
        <p>직접 통합 방식을 유지하세요. 현재 설정과 가장 유사한 방식이므로 run script 단계와 빌드 설정만 수정하면 됩니다.</p>
    </def>
    <def title="CocoaPods">
        <p>CocoaPods는 지원이 중단되었으며 Swift export에서 지원되지 않습니다. 먼저 프로젝트를 CocoaPods에서 로컬 Swift 패키지로 전환한 후 Swift export로 마이그레이션하세요. 두 작업을 동시에 수행하지 마세요. 각 단계마다 프로젝트의 다른 부분이 수정됩니다.</p>
        <p>마이그레이션 후 <code>Podfile</code>에서 해당 pod을 제거하세요.</p>
    </def>
    <def title="XCFramework">
        <p>먼저 원격 통합을 구축하기 위해 XCFramework를 Swift 패키지로 감싼 다음 Swift export로 전환하세요. Swift export에 내장된 Swift 패키지 생성이 커스텀 패키징을 대체하므로 두 작업을 한 번에 진행할 수도 있습니다.</p>
        <p>마이그레이션 후 Xcode 프로젝트에서 커스텀 XCFramework 의존성을 제거하세요.</p>
    </def>
</deflist>

### 직접 통합으로 마이그레이션 {id="migrate-to-the-direct-integration"}

Kotlin 프레임워크를 링크했던 모든 애플리케이션 또는 익스텐션 타깃에 대해 다음을 수행합니다.

1. **Build Phases** 탭의 **Run Script** 단계에서 `embedAndSignAppleFrameworkForXcode` 작업을 `embedSwiftExportForXcode` 작업으로 대체합니다.

   ```bash
   cd "$SRCROOT/.."
   ./gradlew :shared:embedSwiftExportForXcode
   ```

   이 단계는 여전히 **Compile Sources** 단계보다 먼저 실행되어야 합니다.
2. `Debug` 및 `Release` 구성 모두에서 빌드 설정을 업데이트합니다.

   | 설정 | 값 |
   |---------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
   | `IPHONEOS_DEPLOYMENT_TARGET` | `18.0` 이상. 다른 플랫폼의 경우 해당하는 설정을 사용하세요: macOS는 `15.0`, tvOS는 `18.0`, watchOS는 `11.0`. 로컬 `Package.swift` 파일의 `platforms` 옵션도 함께 올려주세요. |
   | `ENABLE_USER_SCRIPT_SANDBOXING` | `NO` |
   | `OTHER_LDFLAGS` | `-framework <baseName>` 플래그를 제거합니다. 생성된 라이브러리는 자동으로 링크(autolink)됩니다. 링크 오류가 발생하는 경우에만 시스템 라이브러리(예: `-lsqlite3`)를 추가하세요. |
   | `FRAMEWORK_SEARCH_PATHS` | Kotlin 모듈의 `build/xcode-frameworks` 디렉터리 경로를 제거합니다. |

3. 프로젝트에서 SKIE를 사용하는 곳이 없어지면 SKIE Swift 패키지를 제거합니다. 프로젝트가 Swift export 호환 모드를 사용하는 동안에는 KMP-NativeCoroutines 패키지를 유지하고, 추후 해당 코드를 정리한 후에 제거할 수 있습니다.

빌드 결과물은 `BUILT_PRODUCTS_DIR` 디렉터리에 생성됩니다: `lib<Module>.a` 정적 라이브러리, 내보낸 모듈당 하나의 `.swiftmodule` 파일, 그리고 `KotlinRuntime`, `KotlinRuntimeSupport`, `KotlinCoroutineSupport` 모듈이 포함됩니다.

> 직접 통합 방식에서는 Xcode 환경 변수를 사용할 수 있을 때만 Swift export 작업이 등록됩니다. Gradle을 직접 호출하기보다는 Xcode 또는 `xcodebuild`를 통해 프로젝트를 빌드하세요.
>
{style="note"}

### Swift 패키지 통합으로 마이그레이션 {id="migrate-to-the-swift-package-integration"}

Swift export는 빌드 단계에 의존하는 대신 로컬 Swift 패키지를 생성할 수 있습니다.
`swift {}` 블록에 `swiftPackageIntegration()` 호출을 추가합니다.

```kotlin
export {
    swift {
        moduleName = "Shared"

        swiftPackageIntegration {
            // 선택 사항: 기본값은 해당 모듈의 SwiftPackage 디렉터리입니다.
            outputDirectory = layout.projectDirectory.dir("SwiftPackage")
        }
    }
}
```

그런 다음 Xcode 프로젝트를 업데이트합니다.

1. 필요한 빌드 타입에 맞는 export 작업으로 패키지를 생성합니다.

   ```bash
   ./gradlew :shared:exportReleaseSwiftPackage
   ```

   직접 통합과 달리 이 작업은 Xcode 환경이 필요하지 않으므로 커맨드 라인이나 CI에서 실행할 수 있습니다. Kotlin 코드가 변경될 때마다 다시 실행하세요.
2. Xcode에서 **Run Script** 단계와 pod 또는 XCFramework 의존성을 제거한 다음, **File** | **Add Package Dependencies** | **Add Local**을 선택하고 출력 디렉터리의 빌드 타입 하위 디렉터리(예: `SwiftPackage/Debug`)를 선택합니다. 애플리케이션 타깃에 `<Module>Library` 프로덕트를 링크합니다.

   앱에 이미 `Package.swift` 매니페스트가 있는 경우 거기에 의존성을 대신 선언하세요.

   ```swift
   dependencies: [
       .package(name: "Shared", path: "../shared/SwiftPackage/Release")
   ],
   targets: [
       .target(name: "App", dependencies: [.product(name: "SharedLibrary", package: "Shared")])
   ]
   ```

3. [직접 통합](#migrate-to-the-direct-integration)에서 설명한 대로 배포 타깃 및 `OTHER_LDFLAGS` 빌드 설정을 업데이트합니다.
4. 프로젝트에서 SKIE를 사용하는 곳이 없어지면 SKIE Swift 패키지를 제거합니다. 프로젝트가 Swift export 호환 모드를 사용하는 동안에는 KMP-NativeCoroutines 패키지를 유지하고, 추후 해당 코드를 정리한 후에 제거할 수 있습니다.

두 통합 방식은 독립적으로 구성되므로 둘 다 유지하는 경우 `swiftPackageIntegration {}` 블록에도 의존성별 `configure()` 재정의를 동일하게 반복 적용하세요.

> 출력 디렉터리 자체가 아니라 빌드 타입 하위 디렉터리를 의존성 경로로 지정해야 합니다. export 작업은 해당 하위 디렉터리에 있는 알 수 없는 파일을 삭제하므로, 본인의 파일을 그곳에 두지 말고 버전 관리(VCS)에서 제외하세요. 모든 Apple 타깃은 동일한 모듈 집합을 내보내야 합니다.
>
{style="warning"}

## Kotlin API 준비 {id="prepare-the-kotlin-api"}

내보내는 각 Gradle 프로젝트는 자체 `export.swift {}` 블록을 정의하여 Gradle 빌드 파일에서 `moduleName`과 `rootPackage`를 설정할 수 있습니다. 내보낸 모듈의 이름을 지정하는 데 이를 사용하세요. 그렇지 않으면 Swift export가 Gradle 좌표로부터 긴 모듈 이름을 유추합니다.

Swift export는 내보낸 모듈의 모든 public 선언과 그 선언에서 접근 가능한 의존성 부분을 내보냅니다. 직접적인 `api` 의존성은 완전히 내보내집니다. `kotlinx.coroutines`, SQLDelight, Koin, `kotlinx.serialization`과 같은 일반적인 라이브러리의 경우, 전체를 내보내면 빌드가 실패하거나 매우 느려질 수 있으므로 Swift가 사용하는 모듈의 직접적인 `api` 의존성으로 추가하지 마세요. 앱을 향한 API만 노출하고 라이브러리 타입을 public 시그니처에서 배제하는 슬림한 엄브렐러 모듈로 시작하는 것이 좋습니다.

Objective-C 상호 운용성과 마찬가지로, Swift export는 Swift가 전혀 참조하지 않는 선언을 자동으로 정리하지 않습니다. 광범위한 public API 표면적은 빌드 속도 저하, 많은 양의 코드 생성, 혼란스러운 Swift API로 이어지므로 이를 축소하는 것이 좋습니다.

* 의존성 주입 모듈, HTTP 클라이언트, 리포지토리 구현체, 매퍼, 유틸리티 확장 함수 등 Swift에서 호출하지 않는 코드는 `internal`로 변경하세요.
* 내보낸 모듈에서 `explicitApi()` 활성화를 고려하세요. 이를 통해 모든 public 선언을 의도적으로 선택하고 명시적인 반환 타입을 갖도록 할 수 있습니다.
* 타사 라이브러리 타입을 public 시그니처에서 배제하는 것을 고려하세요. 최상위 팩토리 함수가 포함된 인터페이스를 노출하고 구현은 `internal`로 유지하며, `internal` 생성자를 사용하고 Swift용 진입점에서는 `Unit` 또는 자체 타입을 반환하세요.
* 엄브렐러 모듈을 가볍게 유지하세요: 일반 라이브러리에는 `implementation`을 우선 사용하고, 라이브러리 타입 대신 자체 인터페이스, 팩토리 함수, 데이터 타입, `StateFlow` 또는 `Flow` 프로퍼티를 노출하세요. 앱에 의존성 타입이 필요한 경우 Swift에서 생성된 해당 의존성 모듈을 명시적으로 import하세요.
* 내부적으로만 사용되는 의존성은 `api`가 아닌 `implementation`으로 표시하세요. 해당 타입이 내보낸 public API로 여전히 유출되는 경우 `xcodeIntegration { configure(libs.example, SwiftExportVisibility.HIDDEN) }`으로 의존성을 숨기세요. 숨겨진 모듈은 얕은(shallow) 선언으로 변환되므로 빌드를 깨뜨리지도 않고 Swift API를 오염시키지도 않습니다.

> 내보낸 Kotlin 모듈의 가시성 변경은 해당 모듈을 사용하는 모든 플랫폼에 영향을 미칩니다. 가시성을 변경한 후에는 Apple 타깃뿐만 아니라 Android나 JVM과 같은 다른 Kotlin Multiplatform 타깃도 다시 빌드하세요.
>
{style="note"}

### Swift에서 Kotlin 클래스 사용 {id="use-kotlin-classes-from-swift"}

Final Kotlin 클래스는 final Swift 클래스로 생성됩니다. `open` 및 `abstract` 클래스도 지원되며, Swift `open` 클래스로 생성되어 Swift에서 서브클래싱할 수 있습니다. Kotlin 인터페이스를 구현하거나 Kotlin 클래스를 서브클래싱하는 Swift 클래스는 직접적으로든 생성된 Kotlin 클래스를 통해서든 `KotlinBase`를 상속해야 합니다. 생성된 `<Module>.swift` 파일은 `@_exported` 없이 `KotlinRuntime`을 import하므로, `KotlinBase`를 직접 명시하는 모든 Swift 파일에 명시적인 `import KotlinRuntime`을 추가하세요.

Swift에서 커스터마이징해야 하는 모든 `open` Kotlin 멤버를 오버라이드하세요. 특히 추상 멤버의 오버라이드가 누락되면 컴파일은 성공하지만 런타임에 실패할 수 있으므로, 검증 시 모든 Swift 서브클래스를 테스트하세요.

### 지원되지 않는 구문 조정 {id="adjust-unsupported-constructs"}

일부 Kotlin 구문은 잘 변환되지 않으며, 이를 사용하는 선언은 생성된 Swift 코드에서 누락되거나 빌드를 실패하게 만듭니다. Kotlin 코드를 다음과 같이 업데이트하세요.

| Kotlin 패턴 | 문제 | 대처 방법 |
|---------------------------------------------------------------------------------------------------|-----------------------------------------------------------------|---------------------------------------------------------------------------------------------------|
| `MutableList`, `MutableSet`, `MutableMap` 파라미터 | 가변(mutable) 컬렉션 타입은 지원되지 않음 | 읽기 전용 `List`, `Set`, `Map` 파라미터 사용 |
| `List`, `Set`, `Map`을 상속하는 커스텀 타입 | 생성된 브릿지는 컴파일되지만 Swift에서 해당 타입을 인스턴스화할 수 없음 | 래퍼 타입을 노출하거나 읽기 전용 컬렉션 상위 타입을 사용 |
| `Box<String>`과 같이 구체적인 타입 인자를 가진 제네릭 클래스로 타입 지정된 파라미터 | 해당 함수가 내보내지지 않음 | 상위 바운드(upper bound) 또는 스타 프로젝션(star projection)을 사용하거나 비제네릭 래퍼 타입 도입 |
| Swift용 API에 포함된 제네릭 클래스, 인터페이스, sealed 계층 구조 | 타입 인자가 소거되어 Swift 코드가 타입 캐스팅으로 가득 차게 됨 | sealed `ProfileState` 계층 구조나 `ProfileRepository` 인터페이스와 같이 Kotlin에서 매핑된 비제네릭 래퍼 노출 |
| 기본 인자 값(Default argument values) | 내보내지지 않음 | Swift 호출 형태를 위한 명시적 오버로드 또는 보조 생성자 추가 |
| `reified` 타입 파라미터가 있는 `inline fun` | 내보내지지 않음 | `KClass` 파라미터를 받는 변형 추가 |
| `protected` 멤버 | Swift 서브클래스를 포함하여 Swift에서 보이지 않음 | public으로 변경하거나 public 접근자 추가 |
| `hash` 또는 `description`과 같이 [NSObject](https://developer.apple.com/documentation/objectivec/nsobject-swift.class)의 멤버와 동일한 이름의 선언 | Swift가 이를 상속된 `NSObject` 멤버로 해석하기 때문에 내보내기에서 제외됨 ([KT-90497](https://youtrack.jetbrains.com/issue/KT-90497)) | Kotlin에서 이름을 바꾸거나 `@ObjCName(swiftName = "...")` 사용 |
| `Shape`, `Color`, `Result`와 같이 Swift 및 SwiftUI 타입과 동일한 이름의 선언 | SwiftUI 또는 Foundation도 import하는 Swift 파일에서 모호성이 발생함 | Kotlin에서 이름을 바꾸거나 Swift에서 모듈 이름을 붙여 정규화(qualify)하여 사용 |
| non-suspending 함수에서 던져진 예외 | Swift에 도달하면 앱이 종료됨 | 함수에 `@Throws` 어노테이션 지정 |

Objective-C 상호 운용성 때문에만 존재했던 다음과 같은 우회책도 제거할 수 있습니다.
* 생성된 헤더에 타입을 강제로 포함시키기 위해 사용했던 `@Throws` 함수.
* Objective-C 이름 맹글링(name mangling)만을 수정하기 위한 `@ObjCName` 어노테이션.
* `doInit` 접두사를 피하기 위한 이름 변경.

`@HiddenFromObjC`는 Swift export에서도 선언을 숨기며, `@ObjCName(swiftName = "...")`은 여전히 이름 변경에 유효합니다.

## Swift 코드 업데이트 {id="update-the-swift-code"}

프로젝트를 빌드한 다음 컴파일러 오류를 파일별로 하나씩 해결하세요.
import, 파일 퍼사드, 박싱된 타입과 같은 기계적인 변경 사항을 먼저 적용한 다음, 코루틴이나 sealed 계층 구조와 같은 의미론적 변경 사항을 적용하세요.

### 이름 및 네임스페이스 {id="names-and-namespaces"}

| Objective-C 상호 운용성 | Swift export |
|-----------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `import shared` | 엄브렐러 모듈의 선언에 대해 `import Shared` 사용. 내보낸 각 Gradle 모듈은 고유한 Swift 모듈 이름을 가지므로 사용하는 선언을 소유한 모듈을 import해야 합니다. `KotlinBase`를 사용하는 파일에는 `import KotlinRuntime`을 추가하세요. 런타임 모듈은 생성된 모듈에 의해 import되지만 Swift 파일로 다시 export되지는 않습니다. |
| 모든 패키지에 대해 `Item` | `rootPackage`에 있는 선언에 대해서만 `Item`; 그 외에는 `packageName.Declaration` 또는 `ExportedKotlinPackages.packageName.Declaration` |
| `PlatformKt.platformName()` | 루트 패키지에서는 `platformName()`, 그 외에는 `packageName.platformName()` |
| `UiStateSuccess` | 중첩 타입이 그대로 유지되므로 `UiState.Success` |
| `doInit()`, `doCopy()`, `doSomething()` | 원래 Kotlin 이름: `init()`, `copy()`, `something()` |
| `MyObject()` | `MyObject.shared` |
| `Foo.companion.bar` | `Foo.Companion.shared.bar` |

### 타입 및 함수 {id="types-and-functions"}

| Objective-C 상호 운용성 | Swift export |
|----------------------------------------------------------------|----------------------------------------------------------------|
| `KotlinInt(value: 1)`, `[KotlinInt]`, `KotlinBoolean(bool: b)` | `Int32(1)`, `[Int32]`, `b`. 옵셔널 값은 있는 그대로 전달됨(예: `Int32?`) |
| `KotlinUnit()`, `KotlinNothing` | `()`, `Never` |
| `NSString`, `NSNumber`, `NSArray`, `NSDictionary` 래퍼 | 순수 Swift 값 |
| `MyEnum.entryOne`, `.name`, `.ordinal`, `values()` | 정확한 Kotlin 이름을 사용하는 `MyEnum.ENTRY_ONE`, `.description`, `.rawValue`, `allCases` |
| `Box<NSString>(value:)`, `Repository<User>` | 생성된 `Box(value:)` 및 `Repository` 타입은 비제네릭이며 소거된 값을 읽을 때 `as!` 캐스팅 필요 |
| 오버로드에 대한 `f(param_: 2.0)` | 실제 파라미터 레이블을 사용하는 `f(param: 2.0 as Float)` |
| `a.plus(other: b)`, `a.get(index: i)` | `a + b`, `a[i]` |
| 모든 패키지에 대해 `receiver.extensionFunction()` | 루트 패키지 확장의 경우 `receiver.extensionFunction()`, 그 외에는 `pkg.extensionFunction(receiver)` |
| `catch let error as NSError` | `kotlin.Throwable`이 `Swift.Error`를 준수하므로 `catch let error as MyKotlinException` |

### 코루틴 {id="coroutines"}

Suspending 함수에는 더 이상 컴플리션 핸들러(completion handler) 변형이 존재하지 않습니다. 생성된 Swift export API는 타사 보강 도구 없이 이를 직접 지원합니다. KMP-NativeCoroutines를 Swift export 호환 모드로 유지하면 마이그레이션 중에도 기존 KMP-NativeCoroutines 호출부가 계속 작동할 수 있습니다. 이를 점진적으로 직접 호출 형태로 마이그레이션하세요.

```swift
// 변경 전: Objective-C 컴플리션 핸들러 사용
repository.loadItem(id: 1) { item, error in /* ... */ }

// 변경 전: KMP-NativeCoroutines 사용
let item = try await asyncFunction(for: repository.loadItem(id: 1))

// 변경 후
Task {
    do {
        let item = try await repository.loadItem(id: 1)
    } catch is CancellationError {
        // Swift 태스크가 취소되면 코루틴도 함께 취소됩니다.
    } catch {
        print(error)
    }
}
```

Flow는 타입이 지정된 요소를 갖는 `AsyncSequence` 인스턴스가 되며, `StateFlow`의 현재 값은 `value` 프로퍼티를 통해 접근할 수 있습니다. Suspending 함수와 마찬가지로 KMP-NativeCoroutines의 flow 호출부를 이러한 직접 호출 형태로 점진적으로 마이그레이션하세요.

```swift
// 변경 전: Objective-C 컬렉터 사용
try await repository.numbers().collect(collector: NumberCollector())

// 변경 전: SKIE 사용
for await value in repository.numbers() { print(value) }

// 변경 후
for try await value in repository.numbers().asAsyncSequence() { print(value) }

let current = viewModel.state.value
```

### 봉인된 계층 구조(Sealed hierarchies) {id="sealed-hierarchies"}

`as?` 캐스팅 체인과 SKIE의 `onEnum(of:)` 함수를 Swift `enum`을 반환하여 완전한(exhaustive) `switch` 문을 사용할 수 있게 해주는 `sealedType()` 함수로 대체하세요.

```swift
// 변경 전
if let success = state as? UiStateSuccess {
    // ...
} else if let error = state as? UiStateError {
    // ...
}

// 변경 후
switch state.sealedType() {
    case .success(let success): print(success.value.items)
    case .error(let error): print(error.value.message)
    case .loading: break
}
```

`value` 프로퍼티에 주목하세요: 각 enum case는 해당하는 Kotlin 인스턴스를 래핑합니다.

제네릭 sealed 인터페이스에는 `sealedType()` 함수가 제공되지 않습니다. 중첩된 Swift 이름에 대해 캐스팅을 유지하거나 Kotlin에서 비제네릭 계층 구조를 노출하세요.

## 마이그레이션 검증 {id="verify-the-migration"}

마이그레이션 단계를 완료한 후 모든 것이 예상대로 작동하는지 확인하세요. 어떤 문제는 런타임에만 드러나므로 단순히 프로젝트를 컴파일하는 것만으로는 충분하지 않습니다. 마이그레이션을 검증하려면 다음을 수행하세요.

1. Xcode 또는 `xcodebuild`를 통해 프로젝트를 빌드하고, 항상 실패하거나 아무 효과가 없는 캐스팅에 대한 경고를 확인하세요. 이러한 경고는 대개 런타임 크래시를 나타냅니다. Swift 패키지 통합 방식을 사용하는 경우 패키지가 현재 Kotlin 코드를 반영할 수 있도록 먼저 `export<BuildType>SwiftPackage` 작업을 다시 실행하세요.
2. 시뮬레이터에서 애플리케이션을 실행하고 Kotlin 코드를 사용하는 모든 화면을 확인합니다. 추상 멤버의 누락된 오버라이드, 실패하는 `as!` 캐스팅, 선언되지 않은 Kotlin 예외를 확인하세요.
3. 해당 프레임워크를 사용하던 다른 Apple 타깃뿐만 아니라 Android 및 JVM 타깃도 빌드하세요. Kotlin 코드의 가시성 변경 사항은 이들 타깃에도 영향을 미칩니다.

### 문제 해결 {id="troubleshooting"}

| 문제 | 해결 방법 |
|----------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `Task 'embedSwiftExportForXcode' not found` | 해당 모듈의 `export { swift {} }` 블록에 `xcodeIntegration()`을 추가하세요. |
| `swiftExport {}` 블록과 `export { swift {} }` 블록이 충돌하여 빌드가 실패함 | 지원 중단된 `swiftExport {}` 블록을 제거하세요. |
| `Swift export needs IPHONEOS_DEPLOYMENT_TARGET to be 18.0 or newer` | Xcode 타깃의 배포 타깃(deployment target)을 상향 조정하세요. |
| 내보낸 두 모듈이 동일한 Swift 모듈 이름으로 확인됨 | `configure(dependency) { moduleName = "..." }`을 사용하여 둘 중 하나의 이름을 변경하세요. |
| 자체 모듈 내에서 생성된 Kotlin 브릿지의 컴파일이 실패함 | 지원되지 않는 구문을 사용하는 선언이 있습니다. Kotlin 시그니처를 조정하거나 선언을 숨기세요. [YouTrack](https://kotl.in/issue)에 이슈를 제보하여 문제 해결을 도와주세요. |
| 의존성의 생성된 코드 내부에서 빌드가 실패함 | `configure(dependency, SwiftExportVisibility.HIDDEN)`으로 의존성을 숨기고 Swift 코드에 필요한 래퍼만 자체 모듈에서 노출하세요. |
| 생성된 Swift 코드에서 선언이 누락되었거나 사용 불가(unavailable)로 표시됨 | [제한 사항](native-swift-export-setup.md#current-limitations)을 기준으로 Kotlin 시그니처를 확인하고 조정하세요. |
| 모듈의 함수가 런타임에 치명적 오류(fatal error)로 실패함 | 선언이 숨겨진 의존성의 타입을 참조하고 있습니다. 해당 타입을 노출하지 않는 래퍼로 교체하세요. |
| Swift export 워커의 메모리가 부족함 | 내보내는 API 표면적을 줄이거나 `kotlin.native.swiftExportWorkerJvmArgs=-Xmx4g` Gradle 프로퍼티로 메모리 제한을 늘리세요. 기본 워커 힙 크기는 `-Xmx1g`입니다. |
| Apple 타깃마다 서로 다른 모듈 세트를 내보내어 Swift 패키지 내보내기가 실패함 | Swift 패키지는 단일 모듈 세트를 가지므로 모든 Apple 타깃에서 내보내는 모듈을 일치시키세요. |

## 다음 단계 {id="what-s-next"}

* [프로젝트에 Swift export 설정하기](native-swift-export-setup.md)
* [Kotlin 선언이 Swift로 매핑되는 방식 알아보기](native-swift-export-mappings.md)
* [Objective-C 상호 운용성 매핑과 비교하기](native-objc-interop.md#mappings)
* [Swift 패키지 내보내기 설정에 대해 자세히 알아보기](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-export.html)
* [Swift export가 이미 설정된 샘플 프로젝트 살펴보기](https://github.com/Kotlin/swift-export-sample)