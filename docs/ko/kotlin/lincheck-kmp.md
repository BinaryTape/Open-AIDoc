[//]: # (title: Kotlin Multiplatform 프로젝트에서의 Lincheck)
[//]: # (description: 멀티플랫폼 프로젝트에서 Lincheck 테스트를 설정하는 방법을 알아봅니다.)

Lincheck은 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/quickstart.html)과 함께 사용하여 JVM을 타깃으로 하는 코드를 테스트할 수 있습니다. 이 글에서는 Kotlin Multiplatform 프로젝트에서 Lincheck 테스트를 설정하는 방법을 안내합니다.

다음 내용을 다룹니다:
* JVM을 사용하는 타깃에 대해 Lincheck 테스트를 실행하도록 프로젝트를 설정합니다.
* 모든 타깃 간에 공유되는 카운터 데이터 구조 클래스를 생성합니다.
* 모든 타깃 간에 공유되는 카운터 테스트와 JVM 전용 테스트를 작성합니다.
* 테스트를 실행합니다.

## 프로젝트 설정하기 {id="set-up-a-project"}

1. IntelliJ IDEA에서 [새 Kotlin Multiplatform 프로젝트](https://kotlinlang.org/docs/multiplatform/quickstart.html)를 생성합니다. 프로젝트를 생성할 때 다음 사항을 확인하세요:
   * **Include tests** 체크박스가 선택되어 있어야 합니다.
   * 프로젝트에 JVM 기반(서버, 데스크톱 또는 Android) 타깃이 포함되어 있어야 합니다. 코드가 JVM용으로 컴파일되는지 확인하려면 `shared/build.gradle.kts` 또는 `core/build.gradle.kts` 파일을 확인하세요:

     ```kotlin
     kotlin { 
         // ...
          
         jvm()
         
         // ...
         
         // Android 타깃이 있는 경우, JVM 사용 설정은
         // `androidLibrary` 섹션에서 구성됩니다.
         androidLibrary {
             // ...
             
             compilerOptions {
                 jvmTarget = JvmTarget.JVM_11
             }
         
         // ...
         
         }
     }
     ```
   
   > **서버/데스크톱 + Android** 및 **서버/데스크톱 + Android + iOS** 프로젝트
   > 
   > Kotlin은 현재 [JVM과 Android 타깃 간의 코드 공유](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#manual-configuration)를 지원하지 않습니다.
   > 따라서 플랫폼 간에 공유 테스트를 생성할 수는 없지만, [플랫폼별 테스트](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-platform-specific-tests)를 사용하여 Lincheck으로 코드를 테스트할 수는 있습니다.
   >
   > Lincheck의 일반적인 테스트 설정에 대한 자세한 내용은 [Lincheck 시작하기](lincheck-getting-started.md) 문서를 참고하세요. 
   {style="warning"}

2. 프로젝트의 타깃 플랫폼에 따라 테스트 폴더와 Lincheck 의존성을 설정합니다:
   * [**데스크톱/Android + iOS**](#server-or-desktop-or-android-ios)
   * [**서버 + iOS, 서버 + 데스크톱**, **서버 + 데스크톱 + iOS**](#server-desktop-android-ios)

### 데스크톱/Android + iOS {id="server-or-desktop-or-android-ios"}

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

### 서버 + iOS, 서버 + 데스크톱, 서버 + 데스크톱 + iOS {id="server-desktop-android-ios"}

1. `core/src/jvmTest/kotlin` 디렉터리를 생성합니다. Gradle은 JVM을 사용하는 모든 플랫폼에 대해 이 디렉터리에 있는 테스트를 실행합니다.

   데스크톱 타깃이 있는 프로젝트에는 대신 사용할 수 있는 `shared/src/jvmTest/kotlin` 디렉터리도 있습니다.
   하지만 서버와 데스크톱/iOS 타깃 모두에 관련된 코드는 `core` 디렉터리에 두는 것을 권장합니다.

   데스크톱 타깃이 있고 `core/src/jvmTest/kotlin` 디렉터리를 생성한 경우, `shared/src/jvmTest/kotlin` 디렉터리는 삭제하세요.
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
   class UnsafeCounter {
       private var value: Int = 0
   
       fun inc() = value++
   
       fun get(): Int = value
   }
   ```

2. 동일한 디렉터리에 `SafeCounter.kt` 파일을 생성합니다:

   ```kotlin
   import kotlin.concurrent.atomics.AtomicInt
   import kotlin.concurrent.atomics.ExperimentalAtomicApi
   
   @OptIn(ExperimentalAtomicApi::class)
   class SafeCounter {
       private var value = AtomicInt(0)
   
       fun inc() = value.addAndFetch(1)
   
       fun get(): Int = value.load()
   }
   ```

## 공유 테스트 작성하기 {id="write-shared-tests"}

[모든 타깃에 대해 실행되는](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-tests) 테스트를 작성합니다:

1. `core/src/commonTest` 또는 `shared/src/commonTest` 디렉터리에 `UnsafeCounterTest.kt` 파일을 생성합니다:
   
   ```kotlin
   import kotlin.test.Test
   import kotlin.test.assertEquals
   
   class UnsafeCounterTest {
       @Test
       fun testIncrement() {
           val counter = UnsafeCounter()
           assertEquals(0, counter.get(), "Initial value should be 0")
           counter.inc()
           assertEquals(1, counter.get(), "Value after one increment should be 1")
       }
   }
   ```

2. 동일한 디렉터리에 `SafeCounterTest.kt` 파일을 생성합니다:

   ```kotlin
   import kotlin.test.Test
   import kotlin.test.assertEquals
   
   class SafeCounterTest {
       @Test
       fun testIncrement() {
           val counter = SafeCounter()
           assertEquals(0, counter.get(), "Initial value should be 0")
           counter.inc()
           assertEquals(1, counter.get(), "Value after one increment should be 1")
       }
   }
   ```
   
## JVM 전용 테스트 작성하기 {id="write-jvm-specific-tests"}

[JVM을 타깃으로 하는 플랫폼에 대해서만 실행되는](https://kotlinlang.org/docs/multiplatform/multiplatform-run-tests.html#add-platform-specific-tests) 테스트를 작성합니다:

1. [JVM 전용 테스트를 위한 테스트 디렉터리](#set-up-a-project)에 `UnsafeCounterConcurrentTest.kt` 파일을 생성합니다:

   * Android + iOS – `shared/src/androidHostTest/kotlin`
   * Desktop + iOS – `shared/src/jvmTest/kotlin`
   * 서버 타깃이 포함된 모든 프로젝트 – `core/src/jvmTest/kotlin`

   ```kotlin
   import org.jetbrains.lincheck.Lincheck
   import org.jetbrains.lincheck.LincheckSettings
   import org.jetbrains.lincheck.datastructures.Operation
   import kotlin.test.Test
   
   class UnsafeCounterConcurrentTest {
       private val c = UnsafeCounter()
   
       @Operation
       fun inc() = c.inc()
   
       @Operation
       fun get() = c.get()
   
       @Test
       fun modelCheckingTest() {
           Lincheck.runConcurrentTest(LincheckSettings { modelChecking() }, this::class)
       }
   }
   ```

2. 동일한 디렉터리에 `SafeCounterConcurrentTest.kt` 파일을 생성합니다:

   ```kotlin
   import org.jetbrains.lincheck.Lincheck
   import org.jetbrains.lincheck.LincheckSettings
   import org.jetbrains.lincheck.datastructures.Operation
   import kotlin.test.Test
   
   class SafeCounterConcurrentTest {
       private val c = SafeCounter()
   
       @Operation
       fun inc() = c.inc()
   
       @Operation
       fun get() = c.get()
   
       @Test
       fun modelCheckingTest() {
           Lincheck.runConcurrentTest(LincheckSettings { modelChecking() }, this::class)
       }
   }
   ```

## 테스트 실행하기 {id="run-the-tests"}

이제 프로젝트에는 카운터 데이터 구조의 공유 구현, 공유 테스트, 그리고 카운터에 대한 JVM 전용 테스트가 구성되어 있어야 합니다. 프로젝트의 디렉터리 구조는 다음과 같아야 합니다:

<tabs>
<tab title="Android + iOS">
   <img src="android-ios-structure.png" 
        alt="Android 및 iOS 플랫폼에 대한 프로젝트 파일 구조 스크린샷."
        width="300"/>
</tab>
<tab title="Server + iOS">
   <img src="server-ios-structure.png" 
        alt="서버 및 iOS 플랫폼에 대한 프로젝트 파일 구조 스크린샷."
        width="300"/>
</tab>
<tab title="Desktop + iOS">
   <img src="desktop-ios-structure.png" 
        alt="데스크톱 및 iOS 플랫폼에 대한 프로젝트 파일 구조 스크린샷."
        width="300"/>
</tab>
<tab title="Server + Desktop + iOS">
   <img src="server-desktop-ios-structure.png" 
        alt="서버, 데스크톱 및 iOS 플랫폼에 대한 프로젝트 파일 구조 스크린샷."
        width="300"/>
</tab>
</tabs>

컨텍스트 메뉴에서 개별 테스트를 실행하거나, 단축키를 사용하거나, Gradle 태스크를 실행하여 테스트할 수 있습니다.
`allTests` Gradle 태스크를 실행하면 프로젝트의 모든 테스트가 해당하는 테스트 러너로 실행됩니다:

![Tasks | Verification | allTests 태스크가 강조 표시된 IntelliJ IDEA의 Gradle 플러그인 스크린샷.](gradle-all-tests.png){width=300}

예를 들어, JVM 전용 테스트는 JVM 테스트 러너로 실행됩니다:

![테스트 실행 리포트 스크린샷. Lincheck 테스트는 `jvm` 태그로 표시됩니다.](tests-executed-with-jvm.png){width=300}

## JVM 이외의 플랫폼 지원 {id="support-for-platforms-other-than-the-jvm"}

Lincheck이 향후 다른 플랫폼을 지원할 가능성은 낮습니다.

Lincheck은 [바이트코드 조작(bytecode manipulation)](lincheck-testing-strategies.md#model-checking)을 위해 JVM에 크게 의존하므로 다른 플랫폼에서 모델 검사(model checking)를 구현하기 어렵습니다. 또한 Lincheck은 결정론적인 샌드박스 환경에서 코드를 테스트하므로 플랫폼에 관계없이 테스트 결과가 동일하기 때문에, 여러 플랫폼에 대해 동시에 모델 검사를 적용하는 것은 실질적인 이점이 거의 없습니다.

## 참고 항목 {id="see-also"}

* [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html)에 대해 자세히 알아보기
* [Lincheck 문서](lincheck-getting-started.md) 둘러보기