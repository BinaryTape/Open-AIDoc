[//]: # (title: 프로젝트에서 Swift export 설정하기)
<primary-label ref="beta"/>

Swift export를 설정하려면 빌드 파일의 `export { swift {} }` DSL을 사용하세요. 이 DSL은 Swift 모듈 이름이나 축약 규칙(collapse rule)과 같이 모듈이 Swift로 export되는 방식을 정의합니다. `@OptIn(ExperimentalSwiftExportDsl::class)`를 통해 이 DSL의 사용을 활성화(opt-in)할 수 있습니다.

Swift export의 출력물을 Xcode에 연결하는 방법은 두 가지가 있습니다:

* [Xcode 직접 연동(Direct integration)](#direct-integration): Gradle이 Xcode 빌드의 빌드 단계(build phase)로 실행되어 생성된 Swift 모듈을 앱의 빌드 디렉터리에 배치합니다.
* [Swift 패키지 생성(Swift package generation)](#swift-package-generation): Gradle이 독립적인 Swift 패키지를 생성하며, Xcode의 별도 빌드 단계 없이 이를 Xcode 프로젝트나 다른 Swift 패키지에 종속성(dependency)으로 추가할 수 있습니다.

> Swift export가 이미 설정되어 있는 [공개 샘플(public sample)](https://github.com/Kotlin/swift-export-sample)을 클론하여 사용할 수도 있습니다.
> 이 샘플에는 구성 예시, 정상 동작하는 패키지 컨슈머, 알려진 제한 사항 등이 포함되어 있습니다.
>
{style="tip"}

## 직접 연동 (Direct integration) {id="direct-integration"}

iOS 프레임워크를 Xcode 프로젝트에 연결하는 [직접 연동 방식](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html)은 IntelliJ IDEA의 Kotlin Multiplatform 플러그인 또는 [웹 마법사](https://kmp.jetbrains.com/)로 생성된 Kotlin Multiplatform 프로젝트의 표준 구성입니다.

### Kotlin 프로젝트 구성 {id="configure-kotlin-project"}

Xcode와 직접 연동하려면 공유 모듈(shared module)의 `build.gradle.kts` 파일을 구성해야 합니다. Xcode를 Swift export의 컨슈머로 활성화하고 다음과 같이 연동을 설정하려면 `xcodeIntegration()` 호출이 포함되어야 합니다:

* Xcode가 **Run Script** 빌드 단계에서 실행할 [`embedSwiftExportForXcode` 태스크](#configure-xcode-project) 등록
* export 그래프를 해석하고, 해당 모듈 및 종속성에 대한 Swift 코드를 생성하며, 이를 Xcode용으로 컴파일하는 Gradle 구성(configuration)과 태스크 추가

내보낸 모듈에 선언된 종속성은 자동으로 export됩니다:

* 직접적인 `api` 종속성은 완전히 export되므로, 전체 퍼블릭 API를 Swift에서 사용할 수 있습니다.
* 직접적인 `implementation` 종속성 및 전이적(transitive) 종속성은 전이적으로 export되므로, 내보낸 모듈의 퍼블릭 API로 노출되는(leak) API만 Swift에서 사용할 수 있습니다.

Swift export 설정을 시작할 때 프로젝트의 빌드 파일 구성으로 다음 예시를 참고할 수 있습니다:

```kotlin
// subproject/build.gradle.kts
import org.jetbrains.kotlin.gradle.swiftexport.ExperimentalSwiftExportDsl

kotlin {

    iosArm64()
    iosSimulatorArm64()

    // ":subproject"를 ":shared"의 종속성으로
    // export할 때 사용되는 구성
    export {
        @OptIn(ExperimentalSwiftExportDsl::class)
        swift {
            // 루트 모듈 이름 설정
            moduleName = "Subproject"

            // 축약 규칙(collapse rule) 설정
            // 생성된 Swift 코드에서 패키지 접두사 제거
            rootPackage = "com.subproject.library"
        }
    }
}
```

```kotlin
// shared/build.gradle.kts
import org.jetbrains.kotlin.gradle.swiftexport.ExperimentalSwiftExportDsl

kotlin {

    iosArm64()
    iosSimulatorArm64()

    export {
        @OptIn(ExperimentalSwiftExportDsl::class)
        swift {
            // 루트 모듈 이름 설정
            moduleName = "Shared"

            // 축약 규칙 설정
            // 생성된 Swift 코드에서 패키지 접두사 제거
            rootPackage = "com.example.sandbox"

            // 이 모듈에 대해 Xcode 연동 활성화
            xcodeIntegration {
                // 외부 모듈 export 구성
                configure(libs.utils) {
                    // 선택 사항: 내보낸 모듈 이름 재정의
                    moduleName = "Utils"
                    // 선택 사항: 내보낸 종속성의 축약 규칙 재정의
                    rootPackage = "com.example.utils"
                }
            }
        }
    }

    sourceSets {
        commonMain {
            dependencies {
                // 이 종속성들은 Swift export에
                // 자동으로 포함됩니다.
                api(project(":subproject"))
                api(libs.utils)
            }
        }
    }
}
```

직접 연동을 사용하면 `swiftmodule` 파일, 정적 `.a` 라이브러리, 헤더 파일, `modulemap` 파일 등 필요한 모든 파일이 자동으로 생성되어 Xcode의 빌드 디렉터리로 복사됩니다.

내보낸 종속성의 기본 `moduleName` 및 `rootPackage` 값은 두 가지 방식으로 재정의(override)할 수 있습니다:

* 종속성 자체의 빌드 파일에 있는 `export { swift {} }` 블록에서 설정
* 해당 종속성을 소비(consume)하는 모듈의 빌드 파일 내 `xcodeIntegration {}` 블록 안에서 `configure()` 함수를 사용해 설정. 이 함수는 프로젝트 종속성, 외부 종속성 및 버전 카탈로그(version catalog) 접근자를 인수로 허용합니다.

여러 값이 존재하는 경우 Swift export는 다음 순서에 따라 사용 가능한 첫 번째 값을 적용합니다:

1. 소비하는 모듈의 `xcodeIntegration {}` 블록에서 설정한 값
2. 종속성 자체의 빌드 파일에 선언된 값
3. 종속성의 좌표(coordinates)로부터 파생된 기본값

종속성에 선언된 구성은 배포(publish)가 가능합니다. 라이브러리 작성자가 라이브러리에 대한 옵션 재정의를 제공하면, Gradle은 Swift export 중에 이를 자동으로 가져와 적용합니다. 반면 `xcodeIntegration {}` 블록에 선언된 재정의는 로컬 빌드에만 적용되며 배포되지 않습니다.

> export 그래프에 포함되지 않은 종속성에 대해 `configure()`를 호출하거나 두 개의 내보낸 종속성이 동일한 Swift 모듈 이름을 가지는 경우 빌드가 실패합니다.
>
{style="warning"}

### Xcode 프로젝트 구성 {id="configure-xcode-project"}

Swift export를 프로젝트에 연동하도록 Xcode를 구성하려면:

1. Xcode에서 프로젝트 설정을 엽니다.
2. **Build Phases** 탭에서 `embedAndSignAppleFrameworkForXcode` 태스크가 포함된 **Run Script** 단계를 찾습니다.
3. 해당 Run Script 단계의 스크립트를 `embedSwiftExportForXcode` 태스크로 교체합니다.
   [위의 예시](#configure-kotlin-project)를 기준으로 하면 다음과 같습니다:

   ```bash
   ./gradlew :shared:embedSwiftExportForXcode
   ```

   ![Swift export 스크립트 추가](xcode-swift-export-run-script-phase.png){width=700}

4. 프로젝트를 빌드합니다.

빌드가 완료되면 출력 디렉터리에 Swift 모듈이 생성됩니다.

## Swift 패키지 생성 (Swift package generation) {id="swift-package-generation"}

직접 연동의 대안으로, Swift Export는 Swift API 소스, 브릿지 및 런타임 헤더, 컴파일된 Kotlin 라이브러리가 포함된 XCFramework로 구성된 Swift 패키지를 생성할 수 있습니다.

이 경우 Xcode 프로젝트에서 생성된 Swift 패키지를 종속성으로 가져오기만 하면 됩니다.
Xcode가 Swift 소스를 컴파일하므로 별도의 Gradle 빌드 단계가 필요하지 않습니다.
Xcode가 설치된 macOS 환경에서 패키지를 생성하고, iOS 앱의 배포 타깃(deployment target)을 **iOS 18.0** 이상으로 설정하세요.

공유 모듈에서 [직접 연동](#configure-kotlin-project)에 사용되는 `xcodeIntegration` 대신 `swiftPackageIntegration`을 활성화하세요.
직접 연동 방식에서 전환하는 경우, Xcode에서 `embedSwiftExportForXcode` Run Script도 제거해야 합니다:

```kotlin
// shared/build.gradle.kts
import org.jetbrains.kotlin.gradle.swiftexport.ExperimentalSwiftExportDsl

kotlin {
    iosArm64()
    iosSimulatorArm64()

    export {
        @OptIn(ExperimentalSwiftExportDsl::class)
        swift {
            moduleName = "Shared"
            rootPackage = "com.example.sandbox"

            swiftPackageIntegration {
                // 선택 사항: 패키지 출력 디렉터리 지정 
                outputDirectory.set(
                    layout.projectDirectory.dir("SwiftPackage")
                )
            }
        }
    }
}
```

`outputDirectory`는 선택 사항이며, 기본값은 모듈의 빌드 스크립트와 동일한 위치의 `SwiftPackage` 디렉터리입니다.
패키지에는 구성된 Apple 타깃(이 예시에서는 iOS 기기 및 시뮬레이터)이 포함됩니다.
종속성 export를 커스터마이징하려면 직접 연동 예시와 동일하게 `swiftPackageIntegration` 내부에 `configure()` 호출을 추가하세요.

진행 예시 순서:

1. `shared/src/commonMain/kotlin/Greeting.kt`에 함수를 선언합니다:

    ```kotlin
    package com.example.sandbox
    
    fun greeting(): String = "Hello from Kotlin"
    ```

2. 필요한 Kotlin 바이너리 구성에 맞는 export 태스크를 실행합니다:

    ```bash
    # shared/SwiftPackage/Debug 생성
    ./gradlew :shared:exportDebugSwiftPackage
    
    # shared/SwiftPackage/Release 생성
    ./gradlew :shared:exportReleaseSwiftPackage
    ```

3. Xcode에서 **File | Add Package Dependencies | Add Local**을 선택하고 `shared/SwiftPackage/Debug` 또는 `shared/SwiftPackage/Release`를 선택합니다(상위 디렉터리가 아님).

4. 앱 타깃에 **SharedLibrary** 프로덕트를 추가합니다. 이 프로덕트의 이름은 설정된 `moduleName` 뒤에 `Library`가 붙은 형태입니다.
   Swift 코드에서 `import`할 때는 `Shared`만 단독으로 사용합니다.

5. Swift에서 모듈을 import하고 export된 함수를 호출합니다.
   `rootPackage`에 패키지가 지정되어 있으므로 `greeting()`을 직접 호출할 수 있습니다:

    ```swift
    import Shared
    
    print(greeting())
    ```

Kotlin 코드나 export 구성을 변경할 때는 export 태스크를 다시 실행한 후 앱을 다시 빌드하세요.
Xcode의 빌드 구성을 전환하더라도 패키지 디렉터리가 자동으로 전환되지는 않습니다. 즉, `Debug`에 대한 종속성은 계속 Debug Kotlin 바이너리를 사용합니다. 릴리스 바이너리가 필요할 때는 `Release` 패키지를 선택하세요.

Swift 패키지 생성과 관련된 알려진 문제:

* `swiftPMDependencies`를 통해 가져온 종속성은 현재 지원되지 않습니다.
* 생성된 패키지로 인해 SwiftUI 미리보기(preview)에서 충돌이 발생하는 경우, **Editor | Canvas | Use Legacy Previews Execution**을 시도하거나 패키지 프로덕트를 동적(dynamic)으로 만들어 보세요([KT-91412](https://youtrack.jetbrains.com/issue/KT-91412) 참조).

## 현재 제한 사항 {id="current-limitations"}

Swift export 전반에 걸친 알려진 문제:

* Swift export DSL에는 링크 태스크용 인수를 포함하여 컴파일러 인수를 전달할 수 있는 API가 없습니다. 필요한 옵션은 `compilerOptions {}` 블록의 _모듈 수준_에서 대신 설정하세요. 프로젝트에서 Swift export DSL을 통해 컴파일러 인수를 전달해야 하는 경우, [YouTrack](https://kotl.in/issue)에 사용 사례를 남겨 주시기 바랍니다.
* 옵트인(opt-in)이 필요한 선언을 사용하는 경우, 내보내는 모듈의 Gradle 빌드 파일에 명시적인 `optIn` 컴파일러 옵션을 추가하세요. 예를 들어 `kotlinx.datetime` 라이브러리의 경우 다음과 같습니다:

  ```kotlin
  export {
      swift {
          moduleName = "Shared"

          xcodeIntegration {
              configure("org.jetbrains.kotlinx:kotlinx-datetime:%dateTimeVersion%") {
                  moduleName = "KotlinDateTime"
                  rootPackage = "kotlinx.datetime"
              }
          }
      }
  }

  // 모듈 수준에 별도의 opt-in 블록 추가
  compilerOptions {
      optIn.add("kotlin.time.ExperimentalTime")
  }
  ```

## 다음 단계 {id="what-s-next"}

* [Kotlin 선언이 Swift로 매핑되는 방식 살펴보기](native-swift-export-mappings.md)
* [Objective-C 상호 운용에서 Swift export로 마이그레이션하기](native-swift-export-migration-guide.md)
* [iOS 연동 방식에 대해 자세히 알아보기](https://kotlinlang.org/docs/multiplatform/multiplatform-ios-integration-overview.html)