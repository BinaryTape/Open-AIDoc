[//]: # (title: Kotlin Multiplatform 프로젝트에서의 Lincheck)
[//]: # (description: 멀티플랫폼 프로젝트에서 Lincheck 테스트를 설정하는 방법을 알아봅니다.)

Lincheck은 JVM을 타깃으로 하는 코드를 테스트하기 위해 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/quickstart.html)과 함께 사용할 수 있습니다. 이 문서에서는 Kotlin Multiplatform 프로젝트에서 Lincheck 테스트를 설정하는 과정을 안내합니다.

다음을 수행하게 됩니다:
* JVM을 사용하는 타깃을 대상으로 Lincheck 테스트를 실행하도록 프로젝트를 설정합니다.
* 모든 타깃 간에 공유되는 카운터 데이터 구조 클래스를 생성합니다.
* 모든 타깃 간에 공유되는 카운터 테스트와 JVM 전용 테스트를 작성합니다.
* 테스트를 실행합니다.

## 프로젝트 설정하기 {id="set-up-a-project"}

1. IntelliJ IDEA에서 [새 Kotlin Multiplatform 프로젝트](https://kotlinlang.org/docs/multiplatform/quickstart.html)를 생성합니다. 프로젝트를 생성할 때 다음 사항을 확인하세요:
   * **Include tests** 체크박스가 선택되어 있는지 확인합니다.
   * 프로젝트에 JVM 기반(서버, 데스크톱 또는 Android) 타깃이 포함되어 있는지 확인합니다. `shared/build.gradle.kts` 또는 `core/build.gradle.kts` 파일을 확인하여 코드가 JVM용으로 컴파일되는지 검증할 수 있습니다:

     ```kotlin
     kotlin { 
         // ...
          
         jvm()
         
         // ...
         
         // If you have an Android target, the use of JVM is
         // configured in the `androidLibrary` section
         androidLibrary {
             // ...
             
             compilerOptions {
                 jvmTarget = JvmTarget.JVM_11
             }
         
         // ...
         
         }
     }
     ```
   
   > **Server/Desktop + Android** 및 **Server/Desktop + Android + iOS** 프로젝트
   > 
   > 현재 Kotlin은 [JVM과 Android 타깃 간의 코드 공유](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#manual-configuration)를 지원하지 않습니다.
   > 플랫폼 간에 공유 테스트를 생성할 수는 없지만, [플랫폼별 테스트](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-platform-specific-tests)를 사용하여 Lincheck으로 코드를 테스트할 수 있습니다.
   >
   > Lincheck의 일반적인 테스트 설정에 대한 자세한 내용은 [Lincheck 시작하기](lincheck-getting-started.md) 문서를 참고하세요. 
   {style="warning"}

2. 프로젝트의 타깃 플랫폼에 따라 테스트 폴더와 Lincheck 의존성을 설정합니다:
   * [**Desktop/Android + iOS**](#server-or-desktop-or-android-ios)
   * [**Server + iOS, Server + Desktop**, **Server + Desktop + iOS**](#server-desktop-android-ios)

### Desktop/Android + iOS {id="server-or-desktop-or-android-ios"}

플랫폼별 테스트 디렉터리는 Kotlin Multiplatform 플러그인에 의해 자동으로 생성됩니다.
예를 들어, 데스크톱 타깃의 경우 `shared/src/jvmTest/kotlin`입니다.

플랫폼별 [테스트 소스 세트](https://kotlinlang.org/docs/multiplatform/multiplatform-add-dependencies.html#kotlinx-libraries)에 Lincheck 의존성을 추가하고, `commonTest` 소스 세트에 `kotlin.test` 의존성을 추가합니다:

<tabs>
<tab id="desktop" title="Desktop">
    <code-block lang="Kotlin">
    // shared/build.gradle.kts
    kotlin {
        sourceSets {
            commonTest.dependencies {
                implementation(libs.kotlin.test)
            }
            jvmTest {
                implementation("org.jetbrains.lincheck:lincheck:%lincheckVersion%")
            }
        }
    }
    </code-block>
</tab>
<tab id="android" title="Android">
    <code-block lang="Kotlin">
    // shared/build.gradle.kts
    kotlin {
        sourceSets {
            commonTest.dependencies {
                implementation(libs.kotlin.test)
            }
            getByName("androidHostTest").dependencies {
                implementation("org.jetbrains.lincheck:lincheck:%lincheckVersion%")
            }
        }
    }
    </code-block>
</tab>
</tabs>

### Server + iOS, Server + Desktop, Server + Desktop + iOS {id="server-desktop-android-ios"}

1. `core/src/jvmTest/kotlin` 디렉터리를 생성합니다. Gradle은 JVM을 사용하는 모든 플랫폼에 대해 이 디렉터리의 테스트를 실행합니다.

   데스크톱 타깃이 있는 프로젝트에는 대신 사용할 수 있는 `shared/src/jvmTest/kotlin` 디렉터리도 있습니다.
   하지만 서버 및 데스크톱/iOS 타깃 모두와 관련된 코드는 `core` 디렉터리에 배치하는 것이 권장됩니다. 

   데스크톱 타깃이 있고 `core/src/jvmTest/kotlin` 디렉터리를 생성했다면 `shared/src/jvmTest/kotlin` 디렉터리를 삭제하세요.
2. `jvmTest` 소스 세트에 Lincheck 의존성을 추가하고, `commonTest` 소스 세트에 `kotlin.test` 의존성을 추가합니다:

   ```kotlin
   // core/build.gradle.kts
   kotlin {
       // ...
       sourceSets {
           // ...
           commonTest.dependencies {
               implementation(libs.kotlin.test)
           }
           jvmTest.dependencies {
               implementation("org.jetbrains.lincheck:lincheck:%lincheckVersion%")
           }
       }
   }
   ```

## 공유 클래스 생성하기 {id="create-shared-classes"}

모든 타깃 간에 공유되는 카운터 데이터 구조를 구현하는 클래스를 생성합니다:

1. `core/src/commonMain` 또는 `shared/src/commonMain` 디렉터리에 `UnsafeCounter.kt` 파일을 생성합니다:

   ```kotlin
   ```
   { src="kotlinx-lincheck/UnsafeCounterTests.kt" include-symbol="UnsafeCounter" }

2. 같은 디렉터리에 `SafeCounter.kt` 파일을 생성합니다:

   ```kotlin
   ```
   { src="kotlinx-lincheck/SafeCounterTests.kt" include-lines="6-7,10-18" }

## 공유 테스트 작성하기 {id="write-shared-tests"}

[모든 타깃에 대해 실행되는](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-tests) 테스트를 작성합니다:

1. `core/src/commonTest` 또는 `shared/src/commonTest` 디렉터리에 `UnsafeCounterTest.kt` 파일을 생성합니다:
   
   ```kotlin
   ```
   { src="kotlinx-lincheck/UnsafeCounterTests.kt" include-lines="6-8,17-25" }

2. 같은 디렉터리에 `SafeCounterTest.kt` 파일을 생성합니다:

   ```kotlin
   ```
   { src="kotlinx-lincheck/SafeCounterTests.kt" include-lines="8-10,20-28" }
   
## JVM 전용 테스트 작성하기 {id="write-jvm-specific-tests"}

[JVM을 타깃으로 하는 플랫폼에 대해서만 실행되는](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-platform-specific-tests) 테스트를 작성합니다:

1. [JVM 전용 테스트를 위한 테스트 디렉터리](#set-up-a-project)에 `UnsafeCounterConcurrentTest.kt` 파일을 생성합니다:

   * Android + iOS – `shared/src/androidHostTest/kotlin`
   * Desktop + iOS – `shared/src/jvmTest/kotlin`
   * 서버 타깃이 있는 모든 프로젝트 – `core/src/jvmTest/kotlin`

   ```kotlin
   ```
   { src="kotlinx-lincheck/UnsafeCounterTests.kt" include-lines="3-6,26-40" }

2. 같은 디렉터리에 `SafeCounterConcurrentTest.kt` 파일을 생성합니다:

   ```kotlin
   ```
   { src="kotlinx-lincheck/SafeCounterTests.kt" include-lines="3-5,8,29-43" }

## 테스트 실행하기 {id="run-the-tests"}

이제 프로젝트에는 카운터 데이터 구조의 공유 구현, 공유 테스트, 그리고 카운터에 대한 JVM 전용 테스트가 구성되어 있어야 합니다. 프로젝트의 디렉터리 구조는 다음과 같아야 합니다:

<tabs>
<tab title="Android + iOS">
   <img src="android-ios-structure.png" 
        alt="Android 및 iOS 플랫폼을 위한 프로젝트 파일 구조의 스크린샷."
        width="300"/>
</tab>
<tab title="Server + iOS">
   <img src="server-ios-structure.png" 
        alt="서버 및 iOS 플랫폼을 위한 프로젝트 파일 구조의 스크린샷."
        width="300"/>
</tab>
<tab title="Desktop + iOS">
   <img src="desktop-ios-structure.png" 
        alt="데스크톱 및 iOS 플랫폼을 위한 프로젝트 파일 구조의 스크린샷."
        width="300"/>
</tab>
<tab title="Server + Desktop + iOS">
   <img src="server-desktop-ios-structure.png" 
        alt="서버, 데스크톱, iOS 플랫폼을 위한 프로젝트 파일 구조의 스크린샷."
        width="300"/>
</tab>
</tabs>

컨텍스트 메뉴나 단축키를 사용하거나, Gradle 태스크를 실행하여 개별 테스트를 실행할 수 있습니다. 
`allTests` Gradle 태스크를 실행하면 프로젝트의 모든 테스트가 해당 테스트 러너로 실행됩니다:

![IntelliJ IDEA에서 **Tasks | Verification | allTests** 태스크가 강조 표시된 Gradle 플러그인 스크린샷.](gradle-all-tests.png){width=300}

예를 들어, JVM 전용 테스트는 JVM 테스트 러너로 실행됩니다:

![테스트 실행 보고서 스크린샷. Lincheck 테스트는 `jvm` 태그로 표시됩니다.](tests-executed-with-jvm.png){width=300}

## JVM 이외의 플랫폼에 대한 지원 {id="support-for-platforms-other-than-the-jvm"}

Lincheck이 향후 다른 플랫폼을 지원할 가능성은 낮습니다.

Lincheck은 [바이트코드 조작(bytecode manipulation)](lincheck-testing-strategies.md#model-checking)을 위해 JVM에 크게 의존하므로, 다른 플랫폼에서 모델 검사(model checking)를 구현하기 어렵습니다. 게다가 Lincheck은 결정론적 샌드박스 환경에서 코드를 테스트하며 플랫폼에 관계없이 테스트 결과가 동일하므로, 여러 플랫폼에 대해 동시에 모델 검사를 사용하는 것은 실익이 적습니다.

## 관련 항목 {id="see-also"}

* [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html)에 대해 자세히 알아보기
* [Lincheck 문서](lincheck-getting-started.md) 살펴보기