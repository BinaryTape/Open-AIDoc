[//]: # (title: Objective-C 상호 운용성에서 Swift export로 이전하기)
<primary-label ref="beta"/>

이전에는 Kotlin 코드를 [Objective-C 프레임워크](native-objc-interop.md)를 통해서만 간접적으로 Swift에서 사용할 수 있었습니다.
하지만 [Swift export](native-swift-export.md)는 Kotlin 소스로부터 실제 Swift API를 직접 생성하므로 중간에 Objective-C 레이어가 존재하지 않습니다.

이 가이드에서는 두 가지 접근 방식을 비교하고, 기존 Kotlin Multiplatform 프로젝트를 Objective-C 프레임워크에서 Swift export로 마이그레이션하는 방법을 설명합니다:

1. Gradle 빌드를 `binaries.framework {}`에서 `export { swift {} }` 블록으로 [전환합니다](#update-the-gradle-configuration).
2. Xcode 프로젝트를 직접 통합(direct integration) 또는 Swift 패키지 통합으로 [전환합니다](#update-the-xcode-project).
3. Swift export가 노출할 public 선언 및 의존성을 제어하기 위해 [내보낼 Kotlin API를 준비합니다](#prepare-the-kotlin-api).
4. 거의 모든 Kotlin 선언이 Swift에서 달라지므로 [Swift 코드를 재작성합니다](#update-the-swift-code).

> Swift export가 이미 설정된 [공개 샘플 프로젝트](https://github.com/Kotlin/swift-export-sample)를 살펴보세요.
>
{style="tip"}

## 요구 사항 확인 {id="check-the-requirements"}

Swift export는 [Beta](components-stability.md#stability-levels-explained) 단계이며 Objective-C를 통한 상호 운용성보다 더 엄격한 요구 사항을 갖습니다. 마이그레이션을 시작하기 전에 다음 사항을 모두 확인하세요:

| 요구 사항 | 상세 내용 |
|------------------------|------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Kotlin | 2.5.0 이상. 컴파일러 플러그인 및 KSP 프로세서는 해당 Kotlin 버전과 호환되는 버전이어야 합니다. 이전 버전에는 지원 중단된(deprecated) `swiftExport {}` DSL이 포함되어 있습니다. |
| 빌드 도구 | Gradle 8.14 이상, 프로젝트에 Android 타깃이 포함된 경우 Android Gradle 플러그인 8.8.2 이상. |
| 배포 타깃(Deployment target) | iOS 18.0, macOS 15.0, tvOS 18.0 또는 watchOS 11.0 이상. 생성된 동시성(concurrency) 지원 기능이 최신 Apple 런타임 API에 의존하므로, 더 낮은 배포 타깃에서는 빌드가 실패합니다. |
| Xcode | Xcode 16 이상, `ENABLE_USER_SCRIPT_SANDBOXING`이 `NO`로 설정되어 있어야 합니다. |
| Xcode 통합 유형 | [CocoaPods 통합](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)은 지원되지 않습니다. 마이그레이션 전에 프로젝트를 먼저 [Swift 패키지 통합](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-export.html) 또는 [직접 통합](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html)으로 이전하세요. |

앱이 구버전 iOS를 지원해야 하는 등의 이유로 프로젝트가 이러한 요구 사항 중 하나라도 아직 충족하지 못한다면, 부분적으로 적용하기보다는 마이그레이션을 연기하세요.

> Swift export와 Objective-C interop은 동일한 Gradle 모듈에 공존할 수 있지만, 동일한 Xcode 타깃에 둘 다 링크하지 마세요. 두 개의 Kotlin 런타임이 임베드될 수 있습니다. 프로젝트에 여러 Apple 타깃이 있는 경우 한 번에 하나씩 마이그레이션하세요.
>
{style="note"}

## 현재 설정 검토 {id="review-your-current-setup"}

변경을 시작하기 전에 프로젝트에 대한 다음 정보를 수집하세요:

* Apple 앱이 사용하는 우산(umbrella) Kotlin 모듈, 프레임워크의 `baseName`, 그리고 `export()`에 나열된 의존성.
* 프레임워크를 링크하는 Xcode 프로젝트와 타깃, 해당 타깃의 빌드 단계(build phase) 및 빌드 설정(build settings), 그리고 사용 중인 통합 유형: 직접 통합, CocoaPods, 또는 커스텀 XCFramework 설정으로 생성된 Swift 패키지.
* Objective-C 내보내기와 관련된 Kotlin 의존성 및 컴파일러 플러그인, 특히 [SKIE](https://skie.touchlab.co/) 및 KMP-NativeCoroutines.
* Objective-C interop 전용 Kotlin 어노테이션: `@ObjCName`, `@HiddenFromObjC`, `@ShouldRefineInSwift`, `@Throws`, 그리고 `@NativeCoroutines`와 같은 KMP-NativeCoroutines 어노테이션.
* Swift 코드에서 사용되는 Objective-C 관용구: `FooKt.` 파일 퍼사드(facade), `KotlinInt` 및 기타 박싱된 타입, `companion`, `doCopy()`, 컴플리션 핸들러(completion handler), 그리고 `onEnum(of:)`과 같은 SKIE 헬퍼.

마이그레이션을 시작하기 전에 프로젝트를 한 번 빌드하여, 이후 발생하는 모든 오류가 마이그레이션으로 인한 것인지 확인할 수 있도록 하세요.

## Gradle 구성 업데이트 {id="update-the-gradle-configuration"}

우산(umbrella) 모듈의 프레임워크 선언을 `kotlin {}` 확장의 `export {}` 블록으로 교체합니다:

<compare first-title="이전" second-title="이후">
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
                    // 이 모듈에 대해 기존 프레임워크 이름을 유지합니다. 내보낸 의존성은 고유한 Swift 모듈 이름을 갖습니다
                    moduleName = "Shared"
                    // 생성된 Swift 코드에서 패키지 접두사를 제거합니다
                    rootPackage = "com.example.shared"
                    // 이 모듈에 대해 Xcode 통합을 활성화합니다
                    xcodeIntegration {
                        // 선택 사항: 내보낸 의존성의 옵션을 오버라이드합니다
                        configure(project(":models")) {
                            moduleName = "Models"
                            rootPackage = "com.example.models"
                        }
                    }
                }
            }
            sourceSets {
                commonMain.dependencies {
                    // 직접적인 api 의존성은 완전히 내보내집니다
                    api(project(":models"))
                }
            }
        }
    </code-block>
</compare>

내보내지는 각 Gradle 프로젝트는 고유한 Swift 모듈을 갖게 됩니다. 이전 프레임워크 이름을 유지하면 해당 모듈의 선언에 대한 import만 유지됩니다. 멀티모듈 앱에서는 내보낸 의존성의 선언에 대한 import도 새 모듈 이름으로 업데이트하세요.

빌드 파일을 다시 작성할 때 다음 차이점에 유의하세요:

* Swift export는 자체 정적 라이브러리를 빌드하므로 `binaries.framework {}` 블록은 더 이상 필요하지 않습니다. 다른 소비자가 Objective-C 프레임워크에 여전히 의존하지 않는 한 제거하세요. `baseName`, `isStatic`, `export()`, `transitiveExport`, `linkerOpts` 옵션은 Swift export에 아무런 영향을 주지 않습니다.
* 더 이상 `export()` 목록이 없습니다. 직접적인 `api` 의존성은 완전히 내보내지며, `implementation` 및 전이적(transitive) 의존성은 내보낸 공개(public) API에서 도달 가능한 범위까지만 내보내집니다. `xcodeIntegration {}` 또는 `swiftPackageIntegration {}` 블록 내부의 `configure()` 함수를 사용하여 의존성의 옵션을 오버라이드하거나 `SwiftExportVisibility.HIDDEN`으로 제외하세요.
* 우산 모듈은 사용할 통합 방식을 선언해야 합니다. `xcodeIntegration()`은 직접 통합을 위한 `embedSwiftExportForXcode` 태스크를 등록하고, `swiftPackageIntegration()`은 Swift 패키지 통합을 위한 `export<BuildType>SwiftPackage` 태스크를 등록합니다. 둘 중 하나가 없으면 통합 태스크가 등록되지 않습니다. 서로 다른 소비자에게 서로 다른 결과물이 필요한 경우 둘 다 선언할 수 있습니다.
* `export { swift {} }` 블록을 지원 중단된 `swiftExport {}` 블록과 함께 사용하지 마세요. 빌드 오류가 발생합니다. `rootPackage`는 이전 DSL에서 사용되던 `flattenPackage`에 해당합니다.
* 컴파일러 인자는 일반 `compilerOptions {}` 블록에 속합니다. KDoc 주석은 기본적으로 내보내지므로 `-Xexport-kdoc` 인자는 필요하지 않습니다.

### Objective-C 관련 도구 제거 {id="remove-the-tooling-related-to-objective-c"}

Objective-C interop의 한계를 극복하기 위해 사용되던 대부분의 도구는 Swift export에 상응하는 기능이 있습니다:

<deflist type="medium">
    <def title="CocoaPods 플러그인">
        <p><code>kotlin("native.cocoapods")</code> 플러그인과 <code>cocoapods {}</code> 블록, 그리고 <code>Podfile</code>에서 해당 pod을 제거하세요. Swift export는 CocoaPods를 지원하지 않으므로, 마이그레이션 전 별도의 단계로 프로젝트를 로컬 Swift 패키지로 이전한 후 Swift 패키지 통합을 사용하세요.</p>
    </def>
    <def title="SKIE">
        <p>플러그인과 <code>skie {}</code> 블록을 제거하세요. Swift export는 주요 SKIE 기능을 네이티브로 지원합니다. sealed 계층 구조는 <code>sealedType()</code> 함수를 통해 Swift <code>enum</code> 타입이 되고, suspending 함수는 <code>async</code> 함수가 되며, flow는 <code>AsyncSequence</code>가 됩니다.</p>
    </def>
    <def title="KMP-NativeCoroutines">
        <p>마이그레이션 중에는 Gradle 플러그인, KSP 프로세서 및 어노테이션을 Swift export 호환 모드로 유지하세요. 이렇게 하면 기존 Swift 호출부가 계속 작동하여 변경 사항의 차이(diff)를 훨씬 줄일 수 있습니다. 호출부가 생성된 Swift export API를 직접 사용하도록 변경한 후에 정리할 수 있습니다.</p>
    </def>
    <def title="XCFramework 및 Swift 패키지 배포">
        <p>커스텀 XCFramework 배포, KMMBridge 또는 <code>multiplatform-swiftpackage</code> 플러그인을 <code>swift {}</code> 블록의 <code>swiftPackageIntegration()</code> 함수(내장 Swift 패키지 통합)로 교체하세요.</p>
    </def>
    <def title="남은 Gradle 속성">
        <p><code>kotlin.native.cocoapods.&#42;</code> 및 SKIE 관련 속성 등의 설정을 제거하세요.</p>
    </def>
</deflist>

Swift export의 코루틴 지원은 의존성 그래프에 `kotlinx.coroutines`가 포함되어 있을 때 자동으로 활성화됩니다.

## Xcode 프로젝트 업데이트 {id="update-the-xcode-project"}

Swift export는 두 가지 통합 유형을 지원하며, Xcode 변경 사항은 선택한 방식에 따라 달라집니다:

* [직접 통합](#migrate-to-the-direct-integration)은 매 빌드마다 Gradle을 호출하는 **Run Script** 빌드 단계를 유지합니다.
* [Swift 패키지 통합](#migrate-to-the-swift-package-integration)은 Xcode 프로젝트가 패키지 의존성으로 소비할 수 있는 로컬 Swift 패키지를 생성합니다.

현재 Xcode 프로젝트가 Kotlin 코드를 소비하는 방식에 따라 Swift export 통합 유형을 선택하세요:

<deflist type="medium">
    <def title="직접 통합">
        <p>직접 통합을 그대로 유지하세요. 현재 설정과 가장 유사하므로 run script 단계와 빌드 설정만 수정하면 됩니다.</p>
    </def>
    <def title="CocoaPods">
        <p>CocoaPods는 지원 중단되었으며 Swift export에서 지원되지 않습니다. 먼저 프로젝트를 CocoaPods에서 로컬 Swift 패키지로 이전한 다음, Swift export로 마이그레이션하세요. 두 작업을 동시에 수행하지 마세요. 각 단계는 프로젝트의 서로 다른 부분을 변경합니다.</p>
        <p>마이그레이션 후 <code>Podfile</code>에서 해당 pod을 제거하세요.</p>
    </def>
    <def title="XCFramework">
        <p>먼저 XCFramework를 Swift 패키지로 래핑하여 원격 통합을 구축한 다음 Swift export로 전환하세요. Swift export에 내장된 Swift 패키지 생성이 커스텀 패키징을 대체하므로 두 작업을 한 번에 진행할 수도 있습니다.</p>
        <p>마이그레이션 후 Xcode 프로젝트에서 커스텀 XCFramework 의존성을 제거하세요.</p>
    </def>
</deflist>

### 직접 통합으로 이전 {id="migrate-to-the-direct-integration"}

Kotlin 프레임워크를 링크했던 모든 애플리케이션 또는 익스텐션 타깃에 대해:

1. **Build Phases** 탭의 **Run Script** 단계에서 `embedAndSignAppleFrameworkForXcode` 태스크를 `embedSwiftExportForXcode` 태스크로 교체합니다:

   ```bash
   cd "$SRCROOT/.."
   ./gradlew :shared:embedSwiftExportForXcode
   ```

   이 단계는 여전히 **Compile Sources** 단계 전에 실행되어야 합니다.
2. `Debug` 및 `Release` 구성 모두에서 빌드 설정을 업데이트합니다:

   | 설정 | 값 |
   |---------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
   | `IPHONEOS_DEPLOYMENT_TARGET` | `18.0` 이상. 다른 플랫폼의 경우 해당하는 설정을 사용하세요: macOS는 `15.0`, tvOS는 `18.0`, watchOS는 `11.0`. 로컬 `Package.swift` 파일의 `platforms` 옵션도 함께 올려주어야 합니다. |
   | `ENABLE_USER_SCRIPT_SANDBOXING` | `NO` |
   | `OTHER_LDFLAGS` | `-framework <baseName>` 플래그를 제거합니다. 생성된 라이브러리는 자동으로 링크(autolink)됩니다. `-lsqlite3`과 같은 시스템 라이브러리는 링크가 실패할 때만 추가하세요. |
   | `FRAMEWORK_SEARCH_PATHS` | Kotlin 모듈의 `build/xcode-frameworks` 디렉터리 경로를 제거합니다. |

3. 프로젝트에서 SKIE Swift 패키지를 더 이상 사용하지 않게 되면 제거합니다. 프로젝트가 Swift export 호환 모드를 사용하는 동안에는 KMP-NativeCoroutines 패키지를 유지하고, 추후 관련 정리를 마친 후에만 제거할 수 있습니다.

빌드 결과물은 `BUILT_PRODUCTS_DIR` 디렉터리에 생성됩니다: `lib<Module>.a` 정적 라이브러리, 내보낸 모듈당 하나의 `.swiftmodule` 파일, 그리고 `KotlinRuntime`, `KotlinRuntimeSupport`, `KotlinCoroutineSupport` 모듈입니다.

> 직접 통합을 사용할 때 Swift export 태스크는 Xcode 환경 변수를 사용할 수 있을 때만 등록됩니다. Gradle을 직접 호출하기보다는 Xcode 또는 `xcodebuild`를 통해 프로젝트를 빌드하세요.
>
{style="note"}

### Swift 패키지 통합으로 이전 {id="migrate-to-the-swift-package-integration"}

Swift export는 빌드 단계에 의존하는 대신 로컬 Swift 패키지를 생성할 수 있습니다.
`swift {}` 블록에 `swiftPackageIntegration()` 호출을 추가합니다:

```kotlin
export {
    swift {
        moduleName = "Shared"

        swiftPackageIntegration {
            // 선택 사항: 기본값은 모듈의 SwiftPackage 디렉터리입니다
            outputDirectory = layout.projectDirectory.dir("SwiftPackage")
        }
    }
}
```

그런 다음 Xcode 프로젝트를 업데이트합니다:

1. 필요한 빌드 타입에 맞는 export 태스크로 패키지를 생성합니다:

   ```bash
   ./gradlew :shared:exportReleaseSwiftPackage
   ```

   직접 통합과 달리 이 태스크는 Xcode 환경을 필요로 하지 않으므로 명령줄이나 CI에서 실행할 수 있습니다. Kotlin 코드가 변경될 때마다 다시 실행하세요.
2. Xcode에서 **Run Script** 단계와 pod 또는 XCFramework 의존성을 제거한 다음, **File** | **Add Package Dependencies** | **Add Local**을 선택하고 출력 디렉터리의 빌드 타입 하위 디렉터리(예: `SwiftPackage/Debug`)를 선택합니다. 애플리케이션 타깃에 `<Module>Library` 제품(product)을 링크합니다.

   앱에 이미 `Package.swift` 매니페스트가 있는 경우 대신 거기에 의존성을 선언하세요:

   ```swift
   dependencies: [
       .package(name: "Shared", path: "../shared/SwiftPackage/Release")
   ],
   targets: [
       .target(name: "App", dependencies: [.product(name: "SharedLibrary", package: "Shared")])
   ]
   ```

3. [직접 통합](#migrate-to-the-direct-integration)에 설명된 대로 배포 타깃 및 `OTHER_LDFLAGS` 빌드 설정을 업데이트합니다.
4. 프로젝트에서 SKIE Swift 패키지를 더 이상 사용하지 않게 되면 제거합니다. 프로젝트가 Swift export 호환 모드를 사용하는 동안에는 KMP-NativeCoroutines 패키지를 유지하고, 추후 관련 정리를 마친 후에만 제거할 수 있습니다.

두 통합 방식은 독립적으로 구성되므로 둘 다 유지하는 경우 `swiftPackageIntegration {}` 블록에서도 의존성별 `configure()` 오버라이드를 반복해서 작성해야 합니다.

> 출력 디렉터리 자체가 아닌 빌드 타입 하위 디렉터리를 의존성 경로로 지정하세요. export 태스크는 해당 하위 디렉터리에 있는 알 수 없는 파일을 삭제하므로, 본인의 파일을 그곳에 두지 말고 버전 관리에서 제외하세요. 모든 Apple 타깃은 동일한 모듈 세트를 내보내야 합니다.
>
{style="warning"}

## Kotlin API 준비 {id="prepare-the-kotlin-api"}

내보내지는 각 Gradle 프로젝트는 Gradle 빌드 파일에서 자체 `export.swift {}` 블록을 정의하여 `moduleName`과 `rootPackage`를 설정할 수 있습니다. 이를 사용하여 내보낸 모듈의 이름을 지정하세요. 그렇지 않으면 Swift export가 Gradle 좌표로부터 긴 모듈 이름을 유추합니다.

Swift export는 내보낸 모듈의 모든 public 선언과 이들로부터 도달 가능한 의존성 부분을 내보냅니다. 직접적인 `api` 의존성은 전체가 내보내집니다. `kotlinx.coroutines`, SQLDelight, Koin, `kotlinx.serialization`과 같은 공통 라이브러리의 경우 전체 내보내기를 수행하면 빌드가 실패하거나 매우 느려지는 경우가 많으므로, Swift가 사용하는 모듈의 직접적인 `api` 의존성으로 추가하지 마세요. 앱이 바라보는 API만 노출하고 라이브러리 타입을 public 시그니처에서 배제하는 얇은 우산(umbrella) 모듈부터 시작하세요.

Objective-C interop과 마찬가지로 Swift export는 Swift가 참조하지 않는 선언을 정리(prune)하지 않습니다. public API 표면적이 넓으면 빌드가 느려지고 생성되는 코드가 많아지며 혼란스러운 Swift API가 만들어지므로 크기를 줄이는 것이 좋습니다:

* Swift에서 절대 호출하지 않는 코드는 `internal`로 지정하세요: 의존성 주입 모듈, HTTP 클라이언트, 리포지토리 구현체, 매퍼, 유틸리티 확장 함수 등.
* 내보낸 모듈에서 `explicitApi()` 활성화를 고려하세요. 이를 통해 모든 public 선언을 의도적으로 선택하고 명시적인 반환 타입을 갖도록 할 수 있습니다.
* 타사 라이브러리 타입을 public 시그니처에서 배제하는 것을 고려하세요. 최상위 팩토리 함수를 가진 인터페이스를 노출하고 구현체는 `internal`로 유지하며, `internal` 생성자를 사용하고 Swift용 진입점에서 `Unit`이나 자체 타입을 반환하세요.
* 우산 모듈을 얇게 유지하세요: 일반 라이브러리는 `implementation`으로 설정하고 라이브러리 타입 대신 자체 인터페이스, 팩토리 함수, 데이터 타입, `StateFlow` 또는 `Flow` 프로퍼티를 노출하는 것이 좋습니다. 앱에 의존성 타입이 필요한 경우 Swift에서 생성된 해당 의존성 모듈을 명시적으로 import하세요.
* 내부적으로만 사용되는 의존성은 `api`가 아닌 `implementation`으로 표시하세요. 해당 타입이 내보낸 public API로 여전히 유출되는 경우 `xcodeIntegration { configure(libs.example, SwiftExportVisibility.HIDDEN) }`을 사용하여 의존성을 숨기세요. 숨겨진 모듈은 얕은 선언(shallow declarations)으로 변환되므로 빌드를 깨뜨리지도 않고 Swift API를 오염시키지도 않습니다.

> 내보낸 Kotlin 모듈의 가시성(visibility) 변경은 해당 모듈을 사용하는 모든 플랫폼에 영향을 줍니다. 가시성을 변경한 후에는 Apple 타깃뿐만 아니라 Android나 JVM과 같은 다른 Kotlin Multiplatform 타깃도 다시 빌드하세요.
>
{style="note"}

### Swift에서 Kotlin 클래스 사용 {id="use-kotlin-classes-from-swift"}

final Kotlin 클래스는 final Swift 클래스로 생성됩니다. `open` 및 `abstract` 클래스도 지원됩니다. 이들은 Swift `open` 클래스로 생성되며 Swift에서 서브클래싱할 수 있습니다. Kotlin 인터페이스를 구현하거나 Kotlin 클래스를 서브클래싱하는 Swift 클래스는 직접적으로든 생성된 Kotlin 클래스를 통해서든 `KotlinBase`를 상속해야 합니다. 생성된 `<Module>.swift` 파일은 `@_exported` 없이 `KotlinRuntime`을 import하므로, `KotlinBase`를 직접 지정하는 모든 Swift 파일에 명시적으로 `import KotlinRuntime`을 추가하세요.

Swift에서 커스텀해야 하는 모든 `open` Kotlin 멤버를 오버라이드하세요. 특히 추상 멤버의 오버라이드가 누락되면 컴파일은 성공하지만 런타임에 실패할 수 있으므로, 검증 중에 모든 Swift 서브클래스를 테스트하세요.

### 미지원 구문 조정 {id="adjust-unsupported-constructs"}

일부 Kotlin 구문은 잘 변환되지 않으며, 이를 사용하는 선언은 생성된 Swift 코드에서 누락되거나 빌드를 깨뜨립니다. Kotlin 코드를 다음과 같이 업데이트하세요:

| Kotlin 패턴 | 문제점 | 해결 방법 |
|---------------------------------------------------------------------------------------------------|-----------------------------------------------------------------|---------------------------------------------------------------------------------------------------|
| `MutableList`, `MutableSet`, `MutableMap` 파라미터 | 가변(mutable) 컬렉션 타입은 지원되지 않음 | 읽기 전용 `List`, `Set`, `Map` 파라미터 사용 |
| `List`, `Set` 또는 `Map`을 상속하는 커스텀 타입 | 생성된 브리지는 컴파일되지만 Swift에서 해당 타입을 인스턴스화할 수 없음 | 래퍼 타입을 노출하거나 읽기 전용 컬렉션 상위 타입을 사용 |
| `Box<String>`과 같이 구체적인 타입 인자를 가진 제네릭 클래스로 타입이 지정된 파라미터 | 함수가 내보내지지 않음 | 상위 바운드(upper bound) 또는 스타 프로젝션(star projection)을 사용하거나 제네릭이 아닌 래퍼 타입 도입 |
| Swift용 API에 제네릭 클래스, 인터페이스 및 sealed 계층 구조 사용 | 타입 인자가 소거(erased)되어 Swift 코드가 캐스트로 가득 차게 됨 | Kotlin에서 매핑된 제네릭이 아닌 래퍼(예: sealed `ProfileState` 계층 구조 또는 `ProfileRepository` 인터페이스)를 노출 |
| 기본 인자 값(Default argument values) | 내보내지지 않음 | Swift 호출 형태에 맞게 명시적 오버로드 또는 보조 생성자 추가 |
| `reified` 타입 파라미터를 가진 `inline fun` | 내보내지지 않음 | `KClass` 파라미터를 받는 변형 추가 |
| `protected` 멤버 | Swift 서브클래스를 포함하여 Swift에서 보이지 않음 | public으로 변경하거나 public 접근자 추가 |
| `hash`나 `description` 같이 [NSObject](https://developer.apple.com/documentation/objectivec/nsobject-swift.class) 멤버와 동일한 이름의 선언 | Swift가 이를 상속된 `NSObject` 멤버로 확인하여 내보내기에서 제외됨 ([KT-90497](https://youtrack.jetbrains.com/issue/KT-90497)) | Kotlin에서 이름을 바꾸거나 `@ObjCName(swiftName = "...")` 사용 |
| `Shape`, `Color`, `Result`와 같이 Swift 및 SwiftUI 타입과 동일한 이름의 선언 | SwiftUI 또는 Foundation도 함께 import하는 Swift 파일에서 모호함 발생 | Kotlin에서 이름을 바꾸거나 Swift에서 모듈 이름을 붙여(qualify) 사용 |
| non-suspending 함수에서 던져지는 예외 | Swift에 도달하면 앱이 종료됨 | 함수에 `@Throws` 어노테이션 추가 |

Objective-C interop 때문에만 존재했던 우회 방법들도 제거할 수 있습니다:
* 생성된 헤더에 타입을 강제하기 위한 `@Throws` 함수.
* Objective-C 이름 맹글링(name mangling)만을 수정하기 위한 `@ObjCName` 어노테이션.
* `doInit` 접두사를 피하기 위한 이름 변경.

`@HiddenFromObjC`는 Swift export에서도 여전히 선언을 숨기며, `@ObjCName(swiftName = "...")`은 여전히 이름을 바꿉니다.

## Swift 코드 업데이트 {id="update-the-swift-code"}

프로젝트를 빌드한 다음 컴파일러 오류를 파일별로 하나씩 해결해 나갑니다.
import, 파일 퍼사드, 박싱된 타입과 같은 기계적인 변경 사항을 먼저 적용한 다음, 코루틴 및 sealed 계층 구조와 같은 의미론적(semantic) 변경 사항을 적용하세요.

### 이름 및 네임스페이스 {id="names-and-namespaces"}

| Objective-C interop | Swift export |
|-----------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `import shared` | 우산 모듈의 선언에 대해 `import Shared`. 내보낸 각 Gradle 모듈은 고유한 Swift 모듈 이름을 가지므로 사용하는 선언을 소유한 모듈을 import하세요. `KotlinBase`를 사용하는 파일에는 `import KotlinRuntime`을 추가하세요. 런타임 모듈은 생성된 모듈에 의해 import되지만 Swift 파일로 다시 export(re-export)되지는 않습니다 |
| 모든 패키지에 대해 `Item` | `rootPackage`에 있는 선언에 대해서만 `Item`. 그렇지 않은 경우 `packageName.Declaration` 또는 `ExportedKotlinPackages.packageName.Declaration` |
| `PlatformKt.platformName()` | 루트 패키지의 경우 `platformName()`, 그렇지 않은 경우 `packageName.platformName()` |
| `UiStateSuccess` | 중첩 타입이 그대로 중첩되어 유지되므로 `UiState.Success` |
| `doInit()`, `doCopy()`, `doSomething()` | 원래 Kotlin 이름 유지: `init()`, `copy()`, `something()` |
| `MyObject()` | `MyObject.shared` |
| `Foo.companion.bar` | `Foo.Companion.shared.bar` |

### 타입 및 함수 {id="types-and-functions"}

| Objective-C interop | Swift export |
|----------------------------------------------------------------|----------------------------------------------------------------|
| `KotlinInt(value: 1)`, `[KotlinInt]`, `KotlinBoolean(bool: b)` | `Int32(1)`, `[Int32]`, `b`. 옵셔널 값은 있는 그대로 전달됨(예: `Int32?`) |
| `KotlinUnit()`, `KotlinNothing` | `()`, `Never` |
| `NSString`, `NSNumber`, `NSArray`, `NSDictionary` 래퍼 | 순수 Swift 값 |
| `MyEnum.entryOne`, `.name`, `.ordinal`, `values()` | 정확한 Kotlin 이름을 사용하는 `MyEnum.ENTRY_ONE`, `.description`, `.rawValue`, `allCases` |
| `Box<NSString>(value:)`, `Repository<User>` | 생성된 `Box(value:)` 및 `Repository` 타입은 제네릭이 아니며, 소거된 값을 읽을 때 `as!` 캐스트 사용 |
| 오버로드에 대해 `f(param_: 2.0)` | 실제 파라미터 레이블을 사용하는 `f(param: 2.0 as Float)` |
| `a.plus(other: b)`, `a.get(index: i)` | `a + b`, `a[i]` |
| 모든 패키지에 대해 `receiver.extensionFunction()` | 루트 패키지 확장의 경우 `receiver.extensionFunction()`, 그렇지 않은 경우 `pkg.extensionFunction(receiver)` |
| `catch let error as NSError` | `kotlin.Throwable`이 `Swift.Error`를 준수하므로 `catch let error as MyKotlinException` |

### 코루틴 {id="coroutines"}

suspending 함수는 더 이상 컴플리션 핸들러 변형을 갖지 않습니다. 생성된 Swift export API는 서드파티 인핸서 없이 직접 suspending 함수를 지원합니다. KMP-NativeCoroutines를 Swift export 호환 모드로 유지하면 마이그레이션 중에도 기존 KMP-NativeCoroutines 호출부가 계속 작동할 수 있습니다. 이를 점진적으로 직접 호출하는 형태로 마이그레이션하세요:

```swift
// 이전: Objective-C 컴플리션 핸들러 사용
repository.loadItem(id: 1) { item, error in /* ... */ }

// 이전: KMP-NativeCoroutines 사용
let item = try await asyncFunction(for: repository.loadItem(id: 1))

// 이후
Task {
    do {
        let item = try await repository.loadItem(id: 1)
    } catch is CancellationError {
        // Swift 태스크가 취소되었으며, 이는 코루틴도 취소합니다
    } catch {
        print(error)
    }
}
```

Flow는 타입이 지정된 요소를 갖는 `AsyncSequence` 인스턴스가 되며, `StateFlow`의 현재 값은 `value` 프로퍼티를 통해 사용할 수 있습니다. suspending 함수와 마찬가지로 KMP-NativeCoroutines flow 호출부를 이러한 직접적인 형태로 점진적으로 마이그레이션하세요:

```swift
// 이전: Objective-C 수집기(collector) 사용
try await repository.numbers().collect(collector: NumberCollector())

// 이전: SKIE 사용
for await value in repository.numbers() { print(value) }

// 이후
for try await value in repository.numbers().asAsyncSequence() { print(value) }

let current = viewModel.state.value
```

### Sealed 계층 구조 {id="sealed-hierarchies"}

연쇄적인 `as?` 캐스트와 SKIE `onEnum(of:)` 함수를 Swift `enum`을 반환하여 완전한(exhaustive) `switch` 문을 사용할 수 있게 해주는 `sealedType()` 함수로 교체하세요:

```swift
// 이전
if let success = state as? UiStateSuccess {
    // ...
} else if let error = state as? UiStateError {
    // ...
}

// 이후
switch state.sealedType() {
    case .success(let success): print(success.value.items)
    case .error(let error): print(error.value.message)
    case .loading: break
}
```

`value` 프로퍼티에 주목하세요. 각 enum case는 해당하는 Kotlin 인스턴스를 래핑합니다.

제네릭 sealed 인터페이스에는 `sealedType()` 함수가 없습니다. 중첩된 Swift 이름에 대한 캐스트를 유지하거나 Kotlin에서 제네릭이 아닌 계층 구조를 노출하세요.

## 마이그레이션 검증 {id="verify-the-migration"}

마이그레이션 단계를 완료한 후 모든 것이 정상 작동하는지 확인하세요. 일부 문제는 런타임에만 나타나므로 프로젝트를 컴파일하는 것만으로는 충분하지 않습니다. 마이그레이션을 검증하려면:

1. Xcode 또는 `xcodebuild`를 통해 프로젝트를 빌드하고, 항상 실패하거나 아무런 효과가 없는 캐스트에 대한 경고를 검토하세요. 이는 대개 런타임 크래시를 나타냅니다. Swift 패키지 통합의 경우 패키지에 최신 Kotlin 코드가 반영되도록 먼저 `export<BuildType>SwiftPackage` 태스크를 다시 실행하세요.
2. 시뮬레이터에서 애플리케이션을 실행하고 Kotlin 코드를 사용하는 모든 화면을 확인하세요. 추상 멤버의 오버라이드 누락, 실패하는 `as!` 캐스트, 선언되지 않은 Kotlin 예외가 있는지 살펴보세요.
3. 프레임워크를 소비하던 다른 Apple 타깃뿐만 아니라 Android 및 JVM 타깃도 빌드하세요. Kotlin 코드의 가시성 변경은 이 타깃들에도 영향을 미칩니다.

### 문제 해결 {id="troubleshooting"}

| 문제점 | 해결 방법 |
|----------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `Task 'embedSwiftExportForXcode' not found` | 모듈의 `export { swift {} }` 블록에 `xcodeIntegration()`을 추가합니다. |
| `swiftExport {}` 블록과 `export { swift {} }` 블록이 충돌하여 빌드 실패 | 지원 중단된 `swiftExport {}` 블록을 제거합니다. |
| `Swift export needs IPHONEOS_DEPLOYMENT_TARGET to be 18.0 or newer` | Xcode 타깃의 배포 타깃을 올립니다. |
| 내보낸 두 모듈이 동일한 Swift 모듈 이름으로 확인됨 | `configure(dependency) { moduleName = "..." }`을 사용하여 둘 중 하나의 이름을 바꿉니다. |
| 자체 모듈에서 생성된 Kotlin 브리지 컴파일 실패 | 선언이 지원되지 않는 구문을 사용하고 있습니다. Kotlin 시그니처를 조정하거나 해당 선언을 숨기세요. 이러한 사례를 [YouTrack](https://kotl.in/issue)에 보고하여 개선에 도움을 주세요. |
| 의존성의 생성된 코드 내부에서 빌드 실패 | `configure(dependency, SwiftExportVisibility.HIDDEN)`으로 의존성을 숨기고 Swift 코드에 필요한 래퍼만 자체 모듈에서 노출하세요. |
| 생성된 Swift 코드에서 선언이 누락되었거나 사용할 수 없음(unavailable)으로 표시됨 | Kotlin 시그니처를 [제한 사항](native-swift-export-setup.md#current-limitations)과 대조하여 확인하고 조정하세요. |
| 자체 모듈의 함수가 런타임에 치명적 오류(fatal error)로 실패함 | 해당 선언이 숨겨진 의존성의 타입을 언급하고 있습니다. 해당 타입을 노출하지 않는 래퍼로 교체하세요. |
| Swift export 워커의 메모리가 부족함 | 내보낼 API 표면적을 줄이거나 `kotlin.native.swiftExportWorkerJvmArgs=-Xmx4g` Gradle 속성을 사용하여 메모리 제한을 늘리세요. 기본 워커 힙은 `-Xmx1g`입니다. |
| Apple 타깃들이 서로 다른 모듈 세트를 내보내어 Swift 패키지 내보내기 실패 | Swift 패키지는 단일 모듈 세트를 가지므로 모든 Apple 타깃에서 내보내는 모듈을 일치시키세요. |

## 다음 단계 {id="what-s-next"}

* [프로젝트에 Swift export 설정하기](native-swift-export-setup.md)
* [Kotlin 선언이 Swift로 매핑되는 방식 알아보기](native-swift-export-mappings.md)
* [Objective-C interop 매핑과 비교하기](native-objc-interop.md#mappings)
* [Swift 패키지 export 설정에 대해 자세히 알아보기](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-export.html)
* [Swift export가 이미 설정된 샘플 프로젝트 살펴보기](https://github.com/Kotlin/swift-export-sample)