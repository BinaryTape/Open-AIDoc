[//]: # (title: iOS 앱을 위한 엄브렐러 모듈 배치)

<web-summary>iOS 앱을 위한 엄브렐러 모듈 배치 방식을 비교하고, 각 iOS 앱 저장소에 엄브렐러 모듈을 배치하여 라이브러리 업데이트를 단순화하는 방법을 알아봅니다.</web-summary>

여러 팀에서 코드를 개발할 때는 일반적으로 코드를 서로 다른 저장소에 보관되고 각자의 일정에 따라 릴리스되는 라이브러리로 분할합니다.
Kotlin Multiplatform(KMP)에서도 마찬가지이지만, iOS 앱의 경우 생성된 의존성을 모든 공유 모듈에 의존하는 단일 프레임워크인 [엄브렐러 프레임워크(umbrella framework)](multiplatform-project-module-configurations.md#several-shared-modules)로 결합해야 합니다.
이 프레임워크를 생성하는 엄브렐러 모듈의 위치에 따라 변경 사항이 iOS 앱에 전달되는 방식이 결정됩니다.

이 페이지에서는 엄브렐러 모듈을 배치할 수 있는 여러 옵션을 비교하고, 여러 팀이 협업하는 환경에서 권장하는 접근 방식인 '각 iOS 앱 저장소에 엄브렐러 모듈 유지하기'를 설명합니다.

## 엄브렐러 프레임워크를 별도로 게시할 때의 문제점 {id="the-problems-with-a-separately-published-umbrella-framework"}

iOS 앱은 Kotlin 런타임과 그 의존성의 중복을 방지하기 위해 Kotlin/Native에서 생성된 프레임워크를 하나만 링크해야 합니다([왜 엄브렐러 프레임워크가 필요할까요?](multiplatform-project-module-configurations.md#why-do-you-need-an-umbrella-framework) 참조).

단일 프레임워크를 제공하는 일반적인 방법은 공유 코드가 있는 저장소 또는 별도의 저장소에서 빌드한 다음, SwiftPM이나 CocoaPods를 통해 바이너리 XCFramework로 게시하는 것입니다.
이 구성에서 엄브렐러 저장소는 사실상 iOS 앱에 포함된 모든 라이브러리 버전의 락 파일(lock file) 역할을 합니다.
이로 인해 다음과 같은 문제가 발생합니다.

* **모든 변경 작업에 여러 단계가 필요합니다**. 단일 라이브러리의 업데이트를 제공하려면 엄브렐러 모듈을 업데이트하고, 새 엄브렐러 프레임워크를 빌드하여 게시한 다음, iOS 앱에서 프레임워크 버전을 업데이트해야 합니다.
* **업데이트가 일괄 처리(batch)됩니다**. 오버헤드를 줄이기 위해 팀들은 여러 라이브러리의 변경 사항을 모아 한 번에 엄브렐러 프레임워크를 릴리스하는 경향이 생깁니다.
* **iOS 변경 사항의 규모가 커집니다**. 새 엄브렐러 버전에 여러 라이브러리의 변경 사항이 포함되어 있으면, iOS 개발자는 관련 없는 기능을 작업 중이더라도 모든 변경 사항을 한 번에 반영해야 합니다. 하나의 라이브러리에 문제가 발생하면 다른 모든 라이브러리의 업데이트까지 차단됩니다.
* **배포 비용이 발생합니다**. CI가 지원되는 모든 Apple 타깃에 대해 엄브렐러 프레임워크의 릴리스 버전을 빌드해야 하며, XCFramework 아티팩트를 호스팅하고 버전을 관리하며 정리해야 합니다.
* **하나의 앱에 여러 Kotlin 프레임워크가 포함될 수 있습니다**. KMP 기반 SDK가 XCFramework로 게시될 때, 이미 자체 Kotlin 프레임워크나 다른 KMP 기반 SDK를 링크하고 있는 앱에는 여러 개의 Kotlin/Native 프레임워크가 포함되어 Kotlin 런타임 및 공유 의존성이 중복될 수 있습니다.

<!-- TODO: diagram of the separate umbrella repository workflow, see the KEDOC-337 report -->

## 엄브렐러 모듈 배치 옵션 {id="options-for-placing-the-umbrella-module"}

다음 표는 다양한 [저장소 구성](multiplatform-project-repository-configurations.md)에서 엄브렐러 모듈이 위치할 수 있는 위치를 요약합니다.

<table>
  
<tr>
<th>엄브렐러 모듈 위치</th>
     <th>iOS 앱이 프레임워크를 가져오는 방법</th>
     <th>가장 적합한 대상</th>
     <th>단점</th>
</tr>

  
<tr>
<td>앱과 공유 코드가 함께 있는 모노레포(Monorepo)</td>
     <td>iOS 빌드의 일부로 소스에서 빌드됨</td>
     <td>전체 코드베이스를 함께 작업하는 팀</td>
     <td>이미 서로 다른 저장소에 분리되어 있는 기존 앱에는 비현실적인 경우가 많음</td>
</tr>

  
<tr>
<td>iOS 앱 외부의 저장소(공유 코드 저장소 또는 전용 엄브렐러 저장소)</td>
     <td>사전 빌드된 XCFramework로 게시됨</td>
     <td>iOS 빌드에서 Gradle을 배제하고 모든 공유 라이브러리를 함께 릴리스할 수 있는 팀</td>
     <td>라이브러리를 업데이트할 때마다 여전히 새 엄브렐러 프레임워크 릴리스와 앱 측 업데이트가 필요함. 서로 다른 iOS 앱에 서로 다른 라이브러리 하위 집합을 제공하려면 각 앱마다 별도의 엄브렐러 모듈과 프레임워크 릴리스가 필요함</td>
</tr>

  
<tr>
<td>iOS 앱 저장소</td>
     <td>iOS 빌드의 일부로 게시된 Kotlin 라이브러리로부터 로컬에서 빌드됨</td>
     <td>하나 이상의 iOS 앱을 위해 독립적인 라이브러리를 게시하는 여러 팀</td>
     <td>iOS 빌드 시 Gradle이 실행되고 프레임워크를 링크하므로 iOS 빌드 시간이 늘어남</td>
</tr>

</table>

## 권장 사항: iOS 앱 저장소에 엄브렐러 모듈 두기 {id="recommended-umbrella-module-in-the-ios-app-repository"}

이 구성에서는 공유 코드가 일반 Kotlin Multiplatform 아티팩트로 분할되어 내부 Maven 저장소 등에 게시됩니다.
각 iOS 앱 저장소에는 단일 엄브렐러 모듈이 포함된 소규모 Gradle 프로젝트가 포함됩니다.
엄브렐러 모듈 자체에는 기능 코드가 없으며, iOS 앱이 사용하는 라이브러리와 버전만 선언합니다.

iOS 앱이 빌드될 때 Xcode는 라이브러리 버전을 확인(resolve)하고, 현재 빌드 구성에 맞는 엄브렐러 프레임워크를 빌드한 후 앱에 임베드하는 Gradle 작업을 실행합니다.
이는 본질적으로 엄브렐러 모듈에만 적용된 [직접 연동(direct integration)](multiplatform-direct-integration.md) 방식입니다.

![엄브렐러 모듈을 포함하고, 게시된 공유 라이브러리를 확인하며, 앱 빌드 중에 단일 iOS 프레임워크를 빌드하는 iOS 앱 저장소를 보여주는 다이어그램](umbrella-module-ios-repo.svg)

이 구성은 앞에서 설명한 일반적인 문제들을 해결합니다.

* **독립적인 라이브러리 업데이트**. 라이브러리를 업데이트한다는 것은 iOS 저장소에서 버전 하나를 변경하는 것을 의미합니다. 각 라이브러리를 별도의 변경 사항으로 업데이트할 수 있고, 여러 업데이트를 병렬로 준비할 수 있으며, 문제가 있는 업데이트는 다른 업데이트에 영향을 주지 않고 되돌릴 수 있습니다.
* **작아진 iOS 변경 사항 규모**. 각 업데이트는 하나의 라이브러리 변경 사항만 가져오므로 iOS 개발자는 한 번에 한 세트의 API 변경 사항에만 적응하면 됩니다.
* **XCFramework 배포 불필요**. 엄브렐러 XCFramework를 빌드, 게시, 호스팅하거나 버전을 관리할 필요가 없습니다. 라이브러리 저장소는 KLIB 아티팩트를 게시하며, 이는 대부분의 경우 [어떤 호스트에서든 빌드할 수 있습니다](multiplatform-publish-lib-setup.md#host-requirements).
* **더 빨라진 라이브러리 CI**. 사전 빌드된 엄브렐러 프레임워크 대신 klib을 게시하면 라이브러리 업데이트마다 지원되는 모든 Apple 타깃과 아키텍처에 대해 릴리스 바이너리를 다시 빌드하지 않아도 됩니다.
* **더 빠른 로컬 디버그 빌드**. 개발 중에 Xcode는 활성 아키텍처를 컴파일하고 Kotlin/Native 디버그 캐시를 재사용하는 디버그 구성으로 프레임워크를 링크할 수 있습니다.
* **앱마다 서로 다른 라이브러리 하위 집합 구성 가능**. 각 iOS 앱 저장소에는 자체 엄브렐러 모듈이 있으므로 앱에 필요한 라이브러리만 포함합니다. [서로 다른 라이브러리 세트를 사용하는 여러 iOS 앱](#multiple-ios-apps-with-different-sets-of-libraries)을 참조하세요.
* **KMP 기반 SDK를 klib으로 사용할 수 있음**. 벤더가 XCFramework와 함께 klib을 게시하는 경우, Kotlin Multiplatform을 사용하는 소비자는 해당 SDK의 klib을 자체 엄브렐러 모듈에 추가하여 전체 앱을 위한 하나의 프레임워크로 빌드할 수 있습니다. KMP를 사용하지 않는 소비자는 계속해서 XCFramework를 사용하면 됩니다.

  소비자의 엄브렐러 모듈은 SDK의 klib과 호환되는 Kotlin 버전을 사용해야 합니다.

이 접근 방식에는 다음과 같이 유의해야 할 제한 사항이 있습니다.

* 각 iOS 빌드에 프레임워크 빌드가 포함됩니다. 첫 번째 빌드에서는 Kotlin/Native 툴체인과 라이브러리를 다운로드하며, 릴리스 빌드에서는 최적화된 프레임워크를 링크하므로 디버그 빌드보다 눈에 띄게 오랜 시간이 걸립니다. 이제 앱 빌드의 일부로 릴리스 프레임워크를 빌드해야 하므로 iOS CI에서 이 점을 고려해야 합니다.

  릴리스 빌드의 경우 반복 빌드 비용을 줄이기 위해 실험적 기능인 [릴리스 바이너리 캐시 활성화](https://kotlinlang.org/docs/native-improving-compilation-time.html#enable-caches-for-release-binaries)를 고려해 보세요.

* 여러 iOS 앱이 있는 경우 각 앱이 라이브러리 업데이트를 개별적으로 적용하므로 앱마다 서로 다른 라이브러리 버전을 사용할 수 있습니다. 라이브러리 팀은 이전 버전을 더 오랫동안 지원해야 할 수도 있습니다. 모든 앱이 동일한 라이브러리를 사용하고 함께 업데이트하는 경우라면 단일 공유 엄브렐러 프레임워크가 더 간단할 수 있습니다.

* iOS 앱 빌드 시 Gradle이 실행되므로 iOS 앱을 빌드하는 개발자 머신과 CI 에이전트는 iOS 저장소에 커밋된 Gradle 래퍼를 실행할 수 있어야 합니다. iOS 개발자가 Kotlin 코드를 편집하거나 IntelliJ IDEA 또는 Android Studio에서 작업할 필요는 없습니다.

  이 설정은 일반적으로 관리가 수월합니다. 래퍼가 Gradle 자체를 처리하며, SDKMAN!이나 mise와 같은 JDK 도구를 통해 필요한 Java 런타임을 제공할 수 있습니다.
  
  > [Kotlin Toolchain](https://kotlin-toolchain.org)을 사용하면 빌드 시간 증가, Gradle 설치 및 구성 관리 등 Gradle과 관련된 많은 문제를 완화할 수도 있습니다.
  > 단, Kotlin Toolchain은 초기 개발 단계에 있으므로 모든 프로젝트에 적합하지는 않을 수 있습니다.
  > 
  {style="tip"}

### 엄브렐러 모듈 설정 {id="set-up-the-umbrella-module"}

다음 단계는 일반적인 설정 방법을 설명합니다. 라이브러리 저장소와 iOS 앱 저장소가 포함된 완전한 예제 프로젝트는 [ios-side-umbrella](https://github.com/kotlin-hands-on/ios-side-umbrella) 샘플을 참조하세요.

1. 라이브러리 저장소에서 각 라이브러리를 `iosArm64` 및 `iosSimulatorArm64`와 같은 iOS 타깃과 함께 게시합니다. [멀티플랫폼 라이브러리 게시 설정](multiplatform-publish-lib-setup.md)을 참조하세요.
2. iOS 앱 저장소에서 `umbrella` 모듈이 포함된 Gradle 프로젝트를 생성합니다. 별도의 Gradle 설치 없이도 Xcode가 `./gradlew`를 실행할 수 있도록 [Gradle 래퍼(Gradle wrapper)](https://docs.gradle.org/current/userguide/gradle_wrapper.html)를 생성하고 래퍼 파일을 커밋합니다.
   `settings.gradle.kts` 파일에 라이브러리가 게시된 저장소를 추가합니다.

    ```kotlin
    dependencyResolutionManagement {
        repositories {
            mavenCentral()

            // 게시된 라이브러리가 있는 내부 저장소
            maven("https://maven.example.com/releases")
        }
    }

    rootProject.name = "ios-app"
    include(":umbrella")
    ```

3. `gradle/libs.versions.toml`과 같은 버전 카탈로그에 라이브러리 버전을 선언합니다. 이 파일은 직접 의존성에 대한 락 파일과 유사하게 iOS 앱이 각 라이브러리의 어떤 버전을 사용하는지 정의합니다.

    ```toml
    [versions]
    kotlin = "%kotlinVersion%"
    feature-a = "1.4.0"
    feature-b = "2.0.1"

    [libraries]
    feature-a = { module = "com.example:feature-a", version.ref = "feature-a" }
    feature-b = { module = "com.example:feature-b", version.ref = "feature-b" }

    [plugins]
    kotlin-multiplatform = { id = "org.jetbrains.kotlin.multiplatform", version.ref = "kotlin" }
    ```

4. `umbrella/build.gradle.kts` 파일에서 라이브러리를 의존성으로 선언하고 Swift 코드에서 API를 사용하는 라이브러리를 export(내보내기)합니다. 이 예제에서는 `feature-a`는 완전히 export되고 `feature-b`는 export되지 않습니다.

    <Tabs group="ios-export">
    <TabItem title="Objective-C export" group-key="objc">

    ```kotlin
    plugins {
        alias(libs.plugins.kotlin.multiplatform)
    }

    kotlin {
        listOf(
            iosArm64(),
            iosSimulatorArm64(),
        ).forEach { iosTarget ->
            iosTarget.binaries.framework {
                // Swift 코드에서 import할 모듈 이름
                baseName = "Shared"
                isStatic = true
                // export된 라이브러리만 Swift에서 완전히 사용할 수 있습니다
                export(libs.feature.a)
            }
        }

        sourceSets {
            commonMain.dependencies {
                // export 대상 라이브러리는 반드시 api() 의존성이어야 합니다
                api(libs.feature.a)
                // export되지 않음
                implementation(libs.feature.b)
            }
        }
    }
    ```

    </TabItem>
    <TabItem title="Swift export (Beta)" group-key="swift">

    ```kotlin
    plugins {
        alias(libs.plugins.kotlin.multiplatform)
    }

    kotlin {
        iosArm64()
        iosSimulatorArm64()

        export {
            @OptIn(ExperimentalSwiftExportDsl::class)
            swift {
                // Swift 코드에서 import할 모듈 이름
                moduleName = "Shared"

                xcodeIntegration {
                    reconfigureDependencies()
                }
            }
        }

        sourceSets {
            commonMain.dependencies {
                // api() 의존성은 Swift로 완전히 export됩니다
                api(libs.feature.a)
                // implementation() 의존성은 완전히 export되지 않습니다
                implementation(libs.feature.b)
            }
        }
    }
    ```

    자세한 내용은 [Swift export를 사용한 Swift와의 상호 운용성](https://kotlinlang.org/docs/native-swift-export.html)을 참조하세요.

    </TabItem>
    </Tabs>

    > 의존성을 프레임워크로 export하면 해당 의존성에 대한 미사용 코드 제거(Dead Code Elimination)가 비활성화됩니다.
    > 이는 Kotlin/Native의 일반적인 동작입니다.
    > 이로 인한 영향을 줄이려면 Swift에서 API를 사용하는 라이브러리만 export하고 다른 라이브러리는 일반 의존성으로 추가하세요.
    > [바이너리로 의존성 내보내기](multiplatform-build-native-binaries.md#export-dependencies-to-binaries)를 참조하세요.
    >
    {style="note"}

5. 엄브렐러 모듈에 빈 Kotlin 파일을 추가합니다(예: `umbrella/src/commonMain/kotlin/Umbrella.kt`). 소스 코드가 전혀 포함되어 있지 않은 모듈에서는 Gradle이 프레임워크를 어셈블할 수 없습니다.
6. Xcode 프로젝트에 프레임워크를 연결합니다([프로젝트에 프레임워크 연결하기](multiplatform-direct-integration.md#connect-the-framework-to-your-project)에 설명된 내용 참조).
   이를 위해 실행 스크립트의 `cd` 명령에 저장소 내 Gradle 프로젝트의 루트 경로를 지정하고, `./gradlew` 명령에 엄브렐러 모듈 이름을 지정합니다. 예를 들면 다음과 같습니다.

    <Tabs group="ios-export">
    <TabItem title="Objective-C export" group-key="objc">

    ```bash
    if [ "YES" = "$OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED" ]; then
        echo "Skipping Gradle build task invocation due to OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED environment variable set to \"YES\""
        exit 0
    fi
    cd "$SRCROOT/.."
    ./gradlew :umbrella:embedAndSignAppleFrameworkForXcode
    ```

    </TabItem>
    <TabItem title="Swift export (Beta)" group-key="swift">

    ```bash
    if [ "YES" = "$OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED" ]; then
        echo "Skipping Gradle build task invocation due to OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED environment variable set to \"YES\""
        exit 0
    fi
    cd "$SRCROOT/.."
    ./gradlew :umbrella:embedSwiftExportForXcode
    ```

    </TabItem>
    </Tabs>

이후에는 Swift 코드에서 `import Shared`를 통해 export된 모든 라이브러리의 API를 사용할 수 있습니다.

## 변경 사항 및 버전 관리 {id="manage-changes-and-versions"}

라이브러리가 독립적으로 업데이트될 때 명확한 버전 관리 규칙이 있으면 라이브러리 팀과 iOS 팀이 예기치 않은 문제를 방지하는 데 도움이 됩니다.

### 시맨틱 버저닝 적용 {id="version-libraries-semantically"}

각 라이브러리에 [시맨틱 버저닝(Semantic Versioning)](https://semver.org/)을 사용하고, Swift에서 노출되는 퍼블릭 API에 대한 모든 변경 사항을 라이브러리 API 계약(contract)의 일부로 취급하세요.

릴리스 전에 Kotlin API의 의도치 않은 변경을 감지하려면 라이브러리 프로젝트에서 [바이너리 호환성 검증(Binary Compatibility Validator)](https://kotlinlang.org/docs/gradle-binary-compatibility-validation.html)을 활성화할 수 있습니다.
이 도구는 라이브러리의 Kotlin ABI를 검사하여, 다른 라이브러리가 빌드되었을 때의 버전보다 더 최신 버전의 라이브러리를 엄브렐러 모듈이 확인할 때 발생할 수 있는 오류를 방지해 줍니다. 단, 프레임워크용으로 생성된 Objective-C 및 Swift API는 검사하지 않습니다.

### 라이브러리 간 이름 충돌 방지 {id="avoid-name-clashes-between-libraries"}

프레임워크의 Swift API는 export된 모든 라이브러리를 종합하여 생성됩니다.
Objective-C는 패키지를 지원하지 않으므로 두 라이브러리에 동일한 이름의 클래스가 포함되어 있으면 컴파일러가 클래스 이름을 바꾸며, 이 이름 변경 알고리즘은 Kotlin 릴리스마다 달라질 수 있습니다.
결과적으로 한 라이브러리에 클래스를 추가하는 것만으로 다른 라이브러리 클래스의 Swift 이름이 변경될 수 있습니다.
[이름 변환(Name translation)](https://kotlinlang.org/docs/native-objc-interop.html#name-translation)을 참조하세요.

이를 방지하려면 각 라이브러리마다 접두사를 정하는 등 라이브러리 팀 간의 명명 규칙에 합의하거나, [`@ObjCName` 어노테이션](https://kotlinlang.org/docs/native-objc-interop.html#change-declaration-names)을 사용하여 안정적인 Swift 이름을 설정하세요.
또한 [게시되지 않은 라이브러리 변경 사항을 대상으로 개발하기](#develop-against-unpublished-library-changes)에 설명된 대로 새 라이브러리 버전을 릴리스하기 전에 iOS 앱에서 테스트해 보는 것도 도움이 됩니다.

현재 베타 버전인 Swift export는 각 Kotlin 모듈을 별도의 Swift 모듈로 노출하여 이러한 평탄화(flattening) 문제를 방지하도록 설계되었습니다. 자세한 내용은 [Swift export를 사용한 Swift와의 상호 운용성](https://kotlinlang.org/docs/native-swift-export.html)을 참조하세요.

### 한 번에 하나의 라이브러리 업데이트 {id="update-one-library-at-a-time"}

iOS 저장소의 라이브러리 버전 업데이트는 별도의 변경 단위로 진행하세요.
이렇게 하면 각 변경 사항의 규모를 작게 유지할 수 있고, 어떤 라이브러리가 문제를 유발했는지 명확하게 파악할 수 있으며, 단일 업데이트만 되돌릴 수도 있습니다.
Gradle 버전 카탈로그를 지원하는 의존성 업데이트 도구는 새 라이브러리 버전이 게시될 때 이러한 변경 사항을 자동으로 제안할 수 있습니다.

또한 엄브렐러 모듈은 라이브러리들이 공유하는 각 의존성에 대해 단일 버전을 확인하며, 모든 라이브러리를 읽을 수 있는 Kotlin 버전으로 빌드되어야 합니다. 이러한 버전 간 호환성을 유지하는 방법은 [사용 중인 라이브러리의 버전 추적하기](multiplatform-project-code-sharing-workflow.md#keeping-track-of-versions-of-consumed-libraries)를 참조하세요.

## 서로 다른 라이브러리 세트를 사용하는 여러 iOS 앱 {id="multiple-ios-apps-with-different-sets-of-libraries"}

여러 iOS 앱이 Kotlin Multiplatform 라이브러리를 사용할 때, 각 앱 저장소에는 자체 엄브렐러 모듈이 포함됩니다.
각 엄브렐러 모듈은 해당 앱에 필요한 라이브러리만 선언하고 다른 앱과는 독립적으로 버전을 고정합니다.

<!-- TODO: diagram of several iOS app repositories with their own umbrella modules, see the KEDOC-337 report -->

* 앱은 사용하지 않는 라이브러리의 코드를 포함하지 않습니다.
* 각 앱은 자체 일정에 따라 새 라이브러리 버전을 채택합니다.
* 라이브러리 팀은 새 버전을 게시하기 위해 어떤 앱이 자사의 라이브러리를 사용하는지 알 필요가 없습니다.

하나의 앱에 여러 엄브렐러 프레임워크를 추가하지 마세요. 앱이 Kotlin 코드를 사용하는 여러 Swift 모듈이나 패키지로 구성되어 있다면, 단일 엄브렐러 프레임워크를 앱에 연결하고 이 프레임워크를 해당 모듈들에서 사용할 수 있도록 설정해야 합니다.
로컬 Swift 패키지의 경우 [로컬 Swift 패키지에서 Kotlin 사용하기](multiplatform-spm-local-integration.md)를 참조하세요.

## 팀 간 조율을 돕는 워크플로 {id="workflows-that-help-coordination-between-teams"}

엄브렐러 모듈이 iOS 앱 저장소에 위치하는 경우 일반적인 업데이트 워크플로는 다음과 같습니다.

1. 라이브러리 팀이 코드를 변경하고 라이브러리 버전을 올린 뒤 새 버전을 게시합니다.
2. 라이브러리 팀 또는 자동화 도구가 버전 카탈로그의 라이브러리 버전을 업데이트하는 풀 리퀘스트/변경 사항을 iOS 앱 저장소에 생성합니다.
3. iOS 팀은 변경 사항을 검토하고, API가 변경된 경우 Swift 코드를 수정한 후 팀 일정에 맞추어 병합합니다.

라이브러리 팀과 iOS 팀은 릴리스 일정을 맞출 필요가 없습니다. 각 라이브러리는 자체 일정에 따라 릴리스되고, 각 iOS 앱은 자체 일정에 따라 이를 채택합니다.

### 게시되지 않은 라이브러리 변경 사항을 대상으로 개발하기 {id="develop-against-unpublished-library-changes"}

변경 사항이 라이브러리와 iOS 앱 전반에 걸쳐 있는 경우, 새 라이브러리 버전을 게시하지 않고도 iOS 앱에서 테스트할 수 있습니다.

* `publishToMavenLocal` 작업을 통해 로컬 Maven 저장소에 라이브러리를 게시하고, iOS 앱의 Gradle 프로젝트 저장소 목록에 `mavenLocal()`을 추가한 다음 버전 카탈로그에 로컬 버전을 설정합니다.
* 또는 `settings.gradle.kts` 파일에서 `includeBuild()`를 사용하여 라이브러리 프로젝트를 iOS 앱의 Gradle 프로젝트에 [컴포지트 빌드(composite build)](https://docs.gradle.org/current/userguide/composite_builds.html)로 포함합니다. 포함된 빌드의 프로젝트가 게시된 라이브러리와 동일한 그룹 및 이름을 가지고 있으면, Gradle은 게시된 아티팩트를 다운로드하는 대신 소스에서 라이브러리를 직접 빌드합니다. 이때 Gradle은 포함된 빌드 전체를 구성하므로, 라이브러리가 Android를 타깃으로 하는 경우 Android SDK처럼 해당 빌드에 필요한 모든 환경이 머신에 갖추어져 있어야 합니다.

이러한 조정을 매번 개별적으로 관리할 필요는 없습니다. Gradle [초기화 스크립트(init script)](https://docs.gradle.org/current/userguide/init_scripts.html)에 이러한 설정을 넣고, Xcode 빌드 단계에서 Debug 구성일 때만 `--init-script`로 전달하도록 설정하세요.
릴리스 빌드처럼 이 초기화 스크립트 없이 수행되는 빌드는 계속해서 게시된 버전을 사용하게 됩니다.

### 지속적 통합 (CI) {id="continuous-integration"}

엄브렐러 모듈이 각 앱의 저장소에 위치할 경우:

* 라이브러리 저장소의 CI는 iOS를 포함한 모든 타깃에 대해 라이브러리를 빌드 및 테스트하고 새 버전을 게시합니다.
* iOS 앱 저장소의 CI는 평소처럼 앱을 빌드합니다. 엄브렐러 프레임워크는 Xcode 빌드의 일부로 빌드되므로 프레임워크를 빌드하거나 다운로드하기 위한 별도의 단계가 필요하지 않습니다.

## 다음 단계 {id="what-s-next"}

* [Apple 바이너리로의 의존성 export 구성하기](multiplatform-build-native-binaries.md#export-dependencies-to-binaries)
* [Xcode와의 직접 연동 설정하기](multiplatform-direct-integration.md)
* [기타 저장소 구성 알아보기](multiplatform-project-repository-configurations.md)