[//]: # (title: Swift 패키지 익스포트 설정)

<web-summary>iOS 앱용 Swift Package Manager 의존성으로 XCFramework를 빌드하고 게시하는 방법을 알아봅니다.</web-summary>

<tldr>
   이 방식은 원격 통합(remote integration) 방식입니다. 다음과 같은 경우에 적합합니다.<br/>

   * 최종 애플리케이션의 코드베이스를 공통 코드베이스와 분리하려는 경우.
   * 로컬 머신에 iOS를 타깃으로 하는 Kotlin Multiplatform 프로젝트를 이미 설정한 경우.
   * iOS 프로젝트의 의존성 관리에 Swift Package Manager를 사용하는 경우.<br/>

   [가장 적합한 통합 방식 선택하기](multiplatform-ios-integration-overview.md)
</tldr>

Apple 타깃에 대한 Kotlin/Native 출력물을 Swift Package Manager(SwiftPM) 의존성으로 사용할 수 있도록 설정할 수 있습니다.

iOS 타깃이 포함된 Kotlin Multiplatform 프로젝트를 가정해 보겠습니다. 이 iOS 바이너리를 네이티브 Swift 프로젝트를 작업하는 iOS 개발자가 의존성으로 사용할 수 있도록 제공하고 싶을 수 있습니다. Kotlin Multiplatform 도구를 사용하면 그들의 Xcode 프로젝트와 매끄럽게 통합되는 아티팩트를 제공할 수 있습니다.

이 튜토리얼에서는 Kotlin Gradle 플러그인으로 [XCFramework](multiplatform-build-native-binaries.md#build-xcframeworks)를 빌드하여 이를 수행하는 방법을 보여줍니다.

## 원격 통합 설정 {id="set-up-remote-integration"}

프레임워크를 소비(consume)할 수 있게 만들려면 다음 두 개의 파일을 업로드해야 합니다.

* XCFramework가 포함된 ZIP 아카이브 파일. 직접 접근 가능한 편리한 파일 스토리지(예: 아카이브가 첨부된 GitHub 릴리스 생성, Amazon S3 또는 Maven 사용)에 업로드해야 합니다.
  워크플로에 가장 쉽게 통합할 수 있는 옵션을 선택하세요.
* 패키지를 설명하는 `Package.swift` 파일. 이 파일은 별도의 Git 리포지토리에 푸시해야 합니다.

#### 프로젝트 구성 옵션 {initial-collapse-state="collapsed" collapsible="true" id="project-configuration-options"}

이 튜토리얼에서는 XCFramework를 원하는 파일 스토리지에 바이너리로 저장하고, `Package.swift` 파일은 별도의 Git 리포지토리에 저장합니다.

하지만 프로젝트를 다르게 구성할 수도 있습니다. Git 리포지토리 구성을 위해 다음 옵션들을 고려해 보세요.

* `Package.swift` 파일과 XCFramework로 패키징할 코드를 별도의 Git 리포지토리에 저장합니다.
  이렇게 하면 파일이 설명하는 프로젝트와 별도로 Swift 매니페스트의 버전을 관리할 수 있습니다. 이는 권장되는 방식이며, 확장이 가능하고 일반적으로 유지 관리가 더 쉽습니다.
* `Package.swift` 파일을 Kotlin Multiplatform 코드 바로 옆에 둡니다. 더 간단한 방식이지만, 이 경우 Swift 패키지와 코드가 동일한 버전 관리를 사용한다는 점에 유의하세요. SwiftPM은 패키지 버전 관리에 Git 태그를 사용하므로, 프로젝트에서 사용하는 태그와 충돌할 수 있습니다.
* `Package.swift` 파일을 사용하는 측(consumer) 프로젝트의 리포지토리 내에 저장합니다. 버전 관리 및 유지 관리 문제를 피하는 데 도움이 됩니다.
  하지만 이 접근 방식은 사용하는 측 프로젝트의 멀티 리포지토리 SwiftPM 설정 및 향후 자동화에서 문제를 일으킬 수 있습니다.

  * 멀티 패키지 프로젝트에서는 (프로젝트 내 의존성 충돌을 방지하기 위해) 단 하나의 컨슈머 패키지만 외부 모듈에 의존할 수 있습니다. 따라서 Kotlin Multiplatform 모듈에 의존하는 모든 로직은 특정 컨슈머 패키지 내에 캡슐화되어야 합니다.
  * 자동화된 CI 프로세스를 사용하여 Kotlin Multiplatform 프로젝트를 게시하는 경우, 이 프로세스에 업데이트된 `Package.swift` 파일을 컨슈머 리포지토리에 게시하는 작업도 포함되어야 합니다. 이는 컨슈머 리포지토리의 업데이트 충돌로 이어질 수 있으므로 CI의 이러한 단계를 유지 관리하기 어려울 수 있습니다.

> 서로 다른 팀에서 유지 관리하는 여러 라이브러리를 하나의 iOS 앱에서 사용하는 경우 엄브렐러 모듈(umbrella module)을 사용해야 합니다.
> [iOS 앱을 위한 엄브렐러 모듈 배치](multiplatform-ios-umbrella-module-placement.md)를 참고하세요.
>
{style="tip"}

### 멀티플랫폼 프로젝트 구성 {id="configure-your-multiplatform-project"}

다음 예제에서 Kotlin Multiplatform 프로젝트의 공유 코드는 로컬의 `shared` 모듈에 저장되어 있습니다.
프로젝트 구조가 다른 경우 코드 및 경로 예제의 "shared"를 해당 모듈 이름으로 바꾸세요.

XCFramework 게시를 설정하려면 다음을 수행합니다.

1. iOS 타깃 목록에 `XCFramework` 호출을 추가하여 `shared/build.gradle.kts` 구성 파일을 업데이트합니다.

   ```kotlin
   import org.jetbrains.kotlin.gradle.plugin.mpp.apple.XCFramework
   
   kotlin {
       // 기타 Kotlin Multiplatform 타깃
       // ...
       // 컨슈머 프로젝트에서 임포트할 모듈 이름
       val xcframeworkName = "Shared"
       val xcf = XCFramework(xcframeworkName)
   
       listOf(
           iosArm64(),
           iosSimulatorArm64(),
       ).forEach { 
           it.binaries.framework {
               baseName = xcframeworkName
               
               // 프레임워크를 고유하게 식별하기 위한 CFBundleIdentifier 지정
               binaryOption("bundleId", "org.example.${xcframeworkName}")
               xcf.add(this)
               isStatic = true
           }
       }
       //...
   }
   ```
   
2. Gradle 작업을 실행하여 프레임워크를 생성합니다.
   
   ```shell
   ./gradlew :shared:assembleSharedXCFramework
   ```
  
   결과 프레임워크는 프로젝트 디렉터리의 `shared/build/XCFrameworks/release/Shared.xcframework` 폴더로 생성됩니다.

   > 프로젝트에서 SwiftPM 의존성을 사용하는 경우, Kotlin %kotlinEapVersion%부터는
   > 이 작업이 XCFramework 옆에 일련의 SwiftPM 관련 파일도 함께 생성합니다.
   > [아래](#prepare-the-xcframework-and-the-swift-package-manifest)에서 설명하듯이,
   > 매니페스트를 처음부터 작성하는 대신 생성된 `Package.swift`를 프레임워크와 함께 배포할 수 있습니다.
   >
   {style="note"} 

3. 익스포트하려는 공유 코드 모듈이 둘 이상인 경우(예: 공유 로직 모듈과 공유 UI 모듈),
   [이들을 하나의 새로운 모듈로 결합](#exporting-multiple-modules-as-an-xcframework)한 후 이 엄브렐러 모듈을 대신 배포하세요.

### XCFramework 및 Swift 패키지 매니페스트 준비 {id="prepare-the-xcframework-and-the-swift-package-manifest"}

1. `Shared.xcframework` 폴더를 ZIP 파일로 압축하고, 생성된 아카이브의 체크섬을 계산합니다. 예:
   
   `swift package compute-checksum Shared.xcframework.zip`

2. 원하는 파일 스토리지에 ZIP 파일을 업로드합니다. 파일은 직접 링크를 통해 접근할 수 있어야 합니다. 예를 들어 GitHub의 릴리스(Releases) 기능을 사용하는 방법은 다음과 같습니다.
   
   <deflist collapsible="true">
       <def title="GitHub 릴리스에 업로드하기">
           <list type="decimal">
               <li><a href="https://github.com">GitHub</a>로 이동하여 계정에 로그인합니다.</li>
               <li>릴리스를 생성하려는 리포지토리로 이동합니다.</li>
               <li>우측의 <b>Releases</b> 섹션에서 <b>Create a new release</b> 링크를 클릭합니다.</li>
               <li>릴리스 정보를 입력하고 새 태그를 추가하거나 생성한 후, 릴리스 제목을 지정하고 설명을 작성합니다.</li>
               <li>
                   <p>하단의 <b>Attach binaries by dropping them here or selecting them</b> 필드를 통해 XCFramework가 포함된 ZIP 파일을 업로드합니다.</p>
                   <img src="github-release-description.png" alt="릴리스 정보 입력" width="700"/>
               </li>
               <li><b>Publish release</b>를 클릭합니다.</li>
               <li>
                   <p>릴리스의 <b>Assets</b> 섹션에서 ZIP 파일을 마우스 우클릭하고 브라우저에서 <b>링크 주소 복사(Copy link address)</b> 또는 유사한 옵션을 선택합니다.</p>
                   <img src="github-release-link.png" alt="업로드된 파일 링크 복사" width="500"/>
               </li>
         </list>
       </def>
   </deflist>

3. [권장] 링크가 작동하고 파일을 다운로드할 수 있는지 확인합니다. 터미널에서 다음 명령을 실행합니다.

    ```none
    curl <업로드된 XCFramework ZIP 파일의 다운로드 가능한 링크>
    ```

4. 프로젝트에서 SwiftPM 의존성을 사용하는 경우, Kotlin %kotlinEapVersion%부터는
   `assembleSharedXCFramework` Gradle 작업이 XCFramework 옆에 `Package.swift` 파일을 생성합니다.

   그렇지 않은 경우 다음 템플릿을 사용하여 `Package.swift` 파일을 수동으로 생성할 수 있습니다.

   ```Swift
   // swift-tools-version:5.3
   import PackageDescription
    
   let package = Package(
      name: "Shared",
      platforms: [
        .iOS(.v14),
      ],
      products: [
         .library(name: "Shared", targets: ["Shared"])
      ],
      targets: [
         .binaryTarget(
            name: "Shared",
            url: "<업로드된 XCFramework ZIP 파일 링크>",
            checksum:"<ZIP 파일에 대해 계산된 체크섬>")
      ]
   )
   ```
   
5. 누락된 필드를 지정합니다.
   * `url` 필드에 XCFramework가 포함된 ZIP 아카이브 링크를 지정합니다.
   * `checksum` 필드에 앞서 ZIP 파일에 대해 계산한 체크섬을 지정합니다.

6. [권장] 결과 매니페스트의 유효성을 검사하려면 `Package.swift` 파일이 있는 디렉터리에서 다음 셸 명령을 실행할 수 있습니다.

    ```shell
    swift package reset && swift package show-dependencies --format json
    ```
    
    출력 결과에는 발견된 오류가 표시되거나, 매니페스트가 올바른 경우 성공적인 다운로드 및 파싱 결과가 표시됩니다.

7. `Package.swift` 파일을 원격 리포지토리에 푸시합니다. 패키지의 시맨틱 버전(semantic version)이 지정된 Git 태그를 생성하고 푸시해야 합니다.

### 패키지 의존성 추가 {id="add-the-package-dependency"}

이제 두 파일 모두에 접근할 수 있으므로, 생성한 패키지에 대한 의존성을 기존 클라이언트 iOS 프로젝트에 추가하거나 새 프로젝트를 생성할 수 있습니다. 패키지 의존성을 추가하려면 다음 단계를 따르세요.

1. Xcode에서 **File | Add Package Dependencies**를 선택합니다.
2. 검색 필드에 `Package.swift` 파일이 포함된 Git 리포지토리의 URL을 입력합니다.

   ![패키지 파일이 있는 리포지토리 지정](multiplatform-spm-url.png)

3. **Add package** 버튼을 클릭한 다음, 패키지에 대한 제품(products) 및 해당 타깃을 선택합니다.

   > Swift 패키지를 제작 중인 경우에는 대화상자가 다릅니다. 이 경우 **Copy package** 버튼을 클릭하세요.
   > 그러면 클립보드에 `.package` 라인이 복사됩니다. 이 라인을 자체 `Package.swift` 파일의 [Package.Dependency](https://developer.apple.com/documentation/packagedescription/package/dependency) 블록에 붙여넣고, 적절한 `Target.Dependency` 블록에 필요한 제품을 추가하세요.
   >
   {style="tip"}

### 설정 확인 {id="check-your-setup"}

모든 것이 올바르게 설정되었는지 확인하려면 Xcode에서 임포트를 테스트해 보세요.

1. 프로젝트에서 UI 뷰 파일(예: `ContentView.swift`)로 이동합니다.
2. 코드를 다음 스니펫으로 교체합니다.
   
    ```Swift
    import SwiftUI
    import Shared
    
    struct ContentView: View {
        var body: some View {
            VStack {
                Image(systemName: "globe")
                    .imageScale(.large)
                    .foregroundStyle(.tint)
                Text("Hello, world! \(Shared.Platform_iosKt.getPlatform().name)")
            }
            .padding()
        }
    }
    
    #Preview {
        ContentView()
    }
    ```
   
    여기서는 `Shared` XCFramework를 임포트한 다음, `Text` 필드에서 플랫폼 이름을 가져오는 데 사용합니다.

3. 미리보기가 새 텍스트로 업데이트되는지 확인합니다.

## 여러 모듈을 하나의 XCFramework로 익스포트하기 {id="exporting-multiple-modules-as-an-xcframework"}

여러 Kotlin Multiplatform 모듈의 코드를 하나의 iOS 바이너리로 사용하려면, 이 모듈들을 단일 엄브렐러 모듈로 결합하세요. 그런 다음 이 엄브렐러 모듈의 XCFramework를 빌드하고 익스포트합니다.

예를 들어, `together` 모듈로 결합할 `network` 모듈과 `database` 모듈이 있는 경우:

1. `together/build.gradle.kts` 파일에 의존성 및 프레임워크 구성을 지정합니다.

    ```kotlin
    kotlin {
        val frameworkName = "together"
        val xcf = XCFramework(frameworkName)
    
        listOf(
            iosArm64(),
            iosSimulatorArm64()
        ).forEach { iosTarget ->
            // 위 예제와 동일하지만,
            // 의존성에 대한 export 호출이 추가됨
            iosTarget.binaries.framework {
                export(projects.network)
                export(projects.database)
    
                baseName = frameworkName
                xcf.add(this)
            }
        }
    
        // 하위 모듈을 익스포트하기 위해 의존성을 ("implementation" 대신) "api"로 설정
        sourceSets {
            commonMain.dependencies {
                api(projects.network)
                api(projects.database)
            }
        }
    }
    ```

2. 포함된 각 모듈에도 iOS 타깃이 구성되어 있어야 합니다. 예:

    ```kotlin
    kotlin {
        android {
            //...
        }
        
        iosArm64()
        iosSimulatorArm64()
        
        //...
    }
    ```

3. `together` 폴더 내에 빈 Kotlin 파일을 생성합니다(예: `together/src/commonMain/kotlin/Together.kt`).
   이는 현재 Gradle 스크립트가 익스포트되는 모듈에 소스 코드가 전혀 포함되어 있지 않으면 프레임워크를 어셈블할 수 없는 문제를 해결하기 위한 임시 방편(workaround)입니다.

4. 프레임워크를 어셈블하는 Gradle 작업을 실행합니다.

    ```shell
    ./gradlew :together:assembleTogetherReleaseXCFramework
    ```

5. [이전 섹션](#prepare-the-xcframework-and-the-swift-package-manifest)의 단계에 따라 `together.xcframework`를 준비합니다. 아카이브 압축, 체크섬 계산, 압축된 XCFramework를 파일 스토리지에 업로드, `Package.swift` 파일 생성 및 푸시를 진행합니다.

이제 Xcode 프로젝트로 의존성을 임포트할 수 있습니다. `import together` 지시문을 추가하면 Swift 코드에서 `network` 및 `database` 모듈의 클래스를 모두 임포트하여 사용할 수 있습니다.

> 익스포트된 모듈들이 독립적으로 개발 및 릴리스되는 경우, 단일 모듈이 업데이트될 때마다 엄브렐러 XCFramework의 새 릴리스가 필요합니다.
> iOS 앱 리포지토리에서 엄브렐러 프레임워크를 빌드하는 대안에 대해 알아보려면 [iOS 앱을 위한 엄브렐러 모듈 배치](multiplatform-ios-umbrella-module-placement.md)를 참고하세요.
>
{style="note"}