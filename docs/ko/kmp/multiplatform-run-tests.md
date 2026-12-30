[//]: # (title: 멀티플랫폼 앱 테스트하기 – 튜토리얼)

<secondary-label ref="IntelliJ IDEA"/>
<secondary-label ref="Android Studio"/>

<tldr>
<p>이 튜토리얼은 IntelliJ IDEA를 사용하지만, Android Studio에서도 동일하게 진행할 수 있습니다. 두 IDE 모두 동일한 핵심 기능과 Kotlin Multiplatform 지원을 공유합니다.</p>
</tldr>

이 튜토리얼에서는 Kotlin Multiplatform 프로젝트에서 테스트를 생성, 구성 및 실행하는 방법을 알아봅니다.

멀티플랫폼 프로젝트의 테스트는 크게 두 가지 범주로 나뉩니다.

* **공통 코드(Common code) 테스트:** [`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) 라이브러리를 사용하여 한 번만 작성하면 플랫폼별 테스트 러너를 통해 모든 타깃에서 실행됩니다.
* **플랫폼별 코드(Platform-specific code) 테스트:** 플랫폼 고유의 로직을 테스트하며, Android의 JUnit과 같은 해당 플랫폼 테스팅 프레임워크의 API를 사용할 수 있습니다.

이 문서에서는 먼저 간단한 프로젝트를 통해 공통 코드에 대한 단위 테스트(Unit test)를 설정하고 생성하여 실행해 봅니다.
그런 다음 Android 및 iOS를 위한 플랫폼별 코드와 테스트를 추가해 봅니다.

> 이 튜토리얼은 독자가 다음 사항에 익숙하다고 가정합니다.
>
> * Kotlin Multiplatform 프로젝트의 구조. 익숙하지 않다면 [Android 애플리케이션이 iOS에서 동작하도록 만들기](multiplatform-upgrade-app.md) 튜토리얼을 먼저 완료하세요.
> * [JUnit](https://junit.org/)과 같은 단위 테스트 프레임워크의 기초.
>
{style="tip"}

## 간단한 멀티플랫폼 프로젝트 테스트하기 {id="test-a-simple-multiplatform-project"}

### 프로젝트 생성 {id="create-a-project"}

1. [빠른 시작(quickstart)](quickstart.md)에서 [Kotlin Multiplatform 개발 환경 설정](quickstart.md#set-up-the-environment) 안내를 완료합니다.
2. IntelliJ IDEA에서 **File** | **New** | **Project**를 선택합니다.
3. 왼쪽 패널에서 **Kotlin Multiplatform**을 선택합니다.
4. **New Project** 창에서 다음 필드를 입력합니다.

    * **Name**: KMP testing
    * **Project ID**: kmp.project.testing

5. **Android** 타깃을 선택합니다.
   macOS에서 개발 중이라면 **iOS**도 선택하고 **Share UI** 옵션을 선택합니다.
6. **Include tests** 선택을 해제하고 **Create**를 클릭합니다.

   ![간단한 멀티플랫폼 프로젝트 생성](create-test-multiplatform-project.png){width=800}

마법사는 Compose Multiplatform UI를 포함한 공유 코드를 `shared` 모듈에 배치합니다.
이 튜토리얼의 모든 코드와 테스트는 이 모듈에 추가하게 됩니다.

### 코드 작성 {id="write-code"}

1. `shared/src/commonMain/kotlin` 디렉터리에 `common.example.search` 패키지를 새로 만듭니다.
2. 이 패키지에 다음 함수가 포함된 `Grep.kt` 파일을 생성합니다.

    ```kotlin
    fun grep(lines: List<String>, pattern: String, action: (String) -> Unit) {
        val regex = pattern.toRegex()
        lines.filter(regex::containsMatchIn)
            .forEach(action)
    }
    ```

이 함수는 [UNIX `grep` 명령어](https://en.wikipedia.org/wiki/Grep)와 유사합니다. 
텍스트 라인 목록, 정규식으로 사용될 패턴, 그리고 패턴과 일치하는 각 라인마다 호출될 함수를 인자로 받습니다.

### 테스트 추가 {id="add-tests"}

공통 코드를 테스트하려면 `commonTest` 소스 세트(source set)에 [`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) 라이브러리가 의존성으로 추가되어 있어야 합니다.

1. `shared/build.gradle.kts` 파일에서 `commonTest` 소스 세트에 `kotlin.test` 의존성이 있는지 확인합니다.

    ```kotlin
    kotlin {
        //...
        sourceSets {
            //...
            commonTest.dependencies {
                implementation(libs.kotlin.test)
            }
        }
    }
    ```

   마법사는 **Include tests** 옵션을 선택 해제하더라도 이 의존성을 기본으로 추가합니다.

2. `commonTest` 소스 세트를 위한 디렉터리를 생성합니다.

    1. `shared/src` 디렉터리를 마우스 오른쪽 버튼으로 클릭하고 **New | Directory**를 선택합니다. IDE에 옵션 목록이 표시됩니다.
    2. 선택 범위를 좁히기 위해 `commonTest/kotlin` 경로를 입력하기 시작한 다음, 목록에서 해당 항목을 선택합니다.

       ![공통 테스트 디렉터리 생성](create-common-test-dir.png){width=350}

3. `commonTest/kotlin` 디렉터리에 `common.example.search` 패키지를 새로 만듭니다.
4. 이 패키지에 다음 단위 테스트가 포함된 `GrepTest.kt` 파일을 생성합니다.

    ```kotlin
    import kotlin.test.Test
    import kotlin.test.assertContains
    import kotlin.test.assertEquals
    
    class GrepTest {
        companion object {
            val sampleData = listOf(
                "123 abc",
                "abc 123",
                "123 ABC",
                "ABC 123"
            )
        }
    
        @Test
        fun shouldFindMatches() {
            val results = mutableListOf<String>()
            grep(sampleData, "[a-z]+") {
                results.add(it)
            }
    
            assertEquals(2, results.size)
            for (result in results) {
                assertContains(result, "abc")
            }
        }
    }
    ```

    임포트된 어노테이션과 단언문(assertion)은 특정 플랫폼이나 프레임워크에 종속되지 않습니다.
    테스트를 실행하면 각 플랫폼별 프레임워크가 호환 가능한 테스트 러너를 제공합니다.

#### `kotlin.test` API 살펴보기 {initial-collapse-state="collapsed" collapsible="true" id="explore-the-kotlin-test-api"}

[`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/) 라이브러리는 테스트를 위한 플랫폼 독립적인 어노테이션과 단언문을 제공합니다.
`Test`와 같은 어노테이션은 선택된 프레임워크의 어노테이션 또는 그에 가장 상응하는 어노테이션으로 매핑됩니다.

단언문은 [`Asserter` 인터페이스](https://kotlinlang.org/api/latest/kotlin.test/kotlin.test/-asserter/)의 구현체를 통해 실행됩니다.
이 인터페이스는 테스트에서 일반적으로 수행되는 검증들을 정의합니다.
API 자체에 기본 구현체가 있지만, 일반적으로는 프레임워크별 구현체가 사용됩니다.

예를 들어 JVM에서는 JUnit 4, JUnit 5, TestNG 프레임워크가 지원됩니다.
Android 로컬 테스트에서 `assertEquals()`를 호출하면 `asserter.assertEquals()`가 호출되며, 이때 `asserter` 객체는 `JUnit4Asserter`의 인스턴스입니다.
iOS 테스트에서는 Kotlin/Native 테스트 러너와 함께 `Asserter` 타입의 기본 구현체가 사용됩니다.

### 테스트 실행 {id="run-tests"}

IDE에서 테스트를 실행하려면 다음 옵션 중 하나를 사용합니다.

* `shouldFindMatches()` 함수 또는 `GrepTest` 클래스 옆의 거터(gutter)에 있는 **Run** 아이콘을 클릭합니다.
* `GrepTest.kt` 파일을 마우스 오른쪽 버튼으로 클릭하고 **Run**을 선택합니다.
* 테스트 코드에 캐럿을 두고 <shortcut>⌃ ⇧ F10</shortcut>/<shortcut>Ctrl+Shift+F10</shortcut>을 누릅니다.

IDE에서 테스트를 실행할 타깃을 선택하라는 메시지가 표시됩니다.

![테스트 작업 실행](run-test-tasks.png){width=300}

* **android (local)**의 경우, 컴퓨터의 JVM 상에서 JUnit 4 러너를 사용하여 Android 로컬 테스트로 실행됩니다.
* **iosSimulatorArm64**의 경우, Kotlin 컴파일러가 테스트 어노테이션을 감지하여 _테스트 바이너리(test binary)_를 생성합니다.
  Kotlin/Native 테스트 러너가 iOS 시뮬레이터에서 이 바이너리를 실행합니다.

다음은 성공적인 테스트 실행 결과의 예입니다.

![테스트 결과 출력](run-test-results.png){width=700}

Gradle을 사용하여 단일 타깃에 대한 테스트를 실행할 수도 있습니다.

```shell
# Android 로컬 테스트
./gradlew :shared:testAndroidHostTest
# iOS 시뮬레이터 테스트
./gradlew :shared:iosSimulatorArm64Test
```

일부 테스트만 실행하려면 `--tests` 옵션과 함께 테스트 클래스 또는 패턴을 지정하세요. 
예: `--tests "common.example.search.GrepTest"`.

## 플랫폼별 코드 및 테스트 추가 {id="add-platform-specific-code-and-tests"}

### 공통 코드용 테스트 작성 {id="write-tests-for-common-code"}

이 섹션에서는 코드가 실행되는 플랫폼의 세부 정보를 보관하는 `CurrentRuntime` 클래스를 만들고 테스트합니다.
예를 들어 JVM에서 실행되는 Android 로컬 테스트의 경우 이름으로 `OpenJDK`, 버전으로 `21.0`을 갖게 됩니다.

1. `shared/src/commonMain/kotlin` 디렉터리에 `org.kmp.testing` 패키지를 새로 만듭니다.
2. 이 패키지에 다음 구현이 포함된 `CurrentRuntime.kt` 파일을 생성합니다.

    ```kotlin
    class CurrentRuntime(val name: String, rawVersion: String?) {
        companion object {
            val versionRegex = Regex("^[0-9]+(\\.[0-9]+)?")
        }
    
        val version = parseVersion(rawVersion)
    
        override fun toString() = "$name version $version"
        
        // `CurrentRuntime`은 버전 문자열의 시작 부분에 있는 숫자만 유지합니다. 
        // 숫자가 없으면 버전은 `unknown`이 됩니다.
        private fun parseVersion(rawVersion: String?): String {
            val result = rawVersion?.let { versionRegex.find(it) }
            return result?.value ?: "unknown"
        }
    }
    ```

3. `shared/src/commonTest/kotlin` 디렉터리에 `org.kmp.testing` 패키지를 새로 만듭니다.
4. 이 패키지에 플랫폼 및 프레임워크에 구애받지 않는 다음 테스트가 포함된 `CurrentRuntimeTest.kt` 파일을 생성합니다.

    ```kotlin
    import kotlin.test.Test
    import kotlin.test.assertEquals

    class CurrentRuntimeTest {
        @Test
        fun shouldDisplayDetails() {
            val runtime = CurrentRuntime("MyRuntime", "1.1")
            assertEquals("MyRuntime version 1.1", runtime.toString())
        }
    
        @Test
        fun shouldHandleNullVersion() {
            val runtime = CurrentRuntime("MyRuntime", null)
            assertEquals("MyRuntime version unknown", runtime.toString())
        }
    
        @Test
        fun shouldParseNumberFromVersionString() {
            val runtime = CurrentRuntime("MyRuntime", "1.2 Alpha Experimental")
            assertEquals("MyRuntime version 1.2", runtime.toString())
        }
    
        @Test
        fun shouldHandleMissingVersion() {
            val runtime = CurrentRuntime("MyRuntime", "Alpha Experimental")
            assertEquals("MyRuntime version unknown", runtime.toString())
        }
    }
    ```

이 테스트들을 실행하려면 [앞서 설명한 옵션](#run-tests) 중 하나를 사용하세요.

### 플랫폼별 테스트 추가 {id="add-platform-specific-tests"}

> 이 튜토리얼에서는 간결성을 위해 [expect 및 actual 선언](multiplatform-connect-to-apis.md)을 사용합니다.
> 더 복잡한 코드에서는 인터페이스와 팩토리 함수를 대신 사용하는 것이 좋습니다.
>
{style="note"}

각 플랫폼에서 `CurrentRuntime` 인스턴스를 생성하기 위해, 공통 `CurrentRuntime.kt` 파일에 다음 선언을 추가합니다.

```kotlin
expect fun determineCurrentRuntime(): CurrentRuntime
```

각 타깃에는 이 함수의 `actual` 구현이 필요합니다.
그렇지 않으면 빌드에 실패합니다.
다음 단계에서는 Android 및 iOS용 구현과 해당 테스트를 추가합니다.

#### Android의 경우 {id="for-android"}

1. `shared/build.gradle.kts` 파일에서 `kotlin.android {}` 블록이 `withHostTest {}`를 통해 로컬 테스트를 활성화하는지 확인합니다.

   ```kotlin
   kotlin {
       android {
           //...
           withHostTest {
               isIncludeAndroidResources = true
           }
       }
   }
   ```

   Kotlin Multiplatform 마법사는 이 설정을 기본으로 추가합니다. 
    
2. `shared/src/androidMain/kotlin` 디렉터리에 `org.kmp.testing` 패키지를 새로 만듭니다.
3. 이 패키지에 `determineCurrentRuntime()` 함수의 실제(actual) 구현이 포함된 `AndroidRuntime.kt` 파일을 생성합니다.

    ```kotlin
    actual fun determineCurrentRuntime(): CurrentRuntime {
        val name = System.getProperty("java.vm.name") ?: "Android"
    
        val version = System.getProperty("java.version")
    
        return CurrentRuntime(name, version)
    }
    ```

4. `androidHostTest` 소스 세트를 위한 디렉터리를 생성합니다.
 
   1. `shared/src` 디렉터리를 마우스 오른쪽 버튼으로 클릭하고 **New | Directory**를 선택합니다. IDE에 옵션 목록이 표시됩니다.
   2. 선택 범위를 좁히기 위해 `androidHostTest/kotlin` 경로를 입력하기 시작한 다음, 목록에서 해당 항목을 선택합니다.

      ![Android 테스트 디렉터리 생성](create-android-test-dir.png){width=350}

5. `androidHostTest/kotlin` 디렉터리에 `org.kmp.testing` 패키지를 새로 만듭니다.
6. 이 패키지에 다음 Android 테스트가 포함된 `AndroidRuntimeTest.kt` 파일을 생성합니다.

    ```kotlin
    import kotlin.test.Test
    import kotlin.test.assertContains
    import kotlin.test.assertEquals
    
    class AndroidRuntimeTest {
        @Test
        fun shouldDetectAndroid() {
            val runtime = determineCurrentRuntime()
            assertContains(runtime.name, "OpenJDK")
            assertEquals("21.0", runtime.version)
        }
    }
    ```

   이 테스트는 Gradle을 실행하는 JVM을 기대합니다. 마법사는 `gradle/gradle-daemon-jvm.properties` 파일에서 Gradle용 JDK를 21로 설정합니다.
   다른 JDK를 사용하는 경우 테스트가 실패합니다. 기댓값을 사용 중인 JVM의 이름과 버전으로 변경하거나, 테스트를 먼저 실행하여 실패한 테스트가 어떻게 보고되는지 확인해 보세요.

`androidHostTest` 소스 세트의 Android 테스트는 _로컬 테스트(local tests)_로, Android 기기가 아닌 사용자의 컴퓨터 JVM에서 실행됩니다.
그렇기 때문에 테스트에서 Android가 아닌 OpenJDK를 감지하는 것입니다.
기기나 에뮬레이터에서 실행되는 테스트는 _계측 테스트(instrumented tests)_라고 하며 `androidDeviceTest` 소스 세트를 사용합니다.
설정 방법은 [Compose Multiplatform UI 테스트](compose-test.md#add-the-testing-library-to-dependencies)의 예제 및 [Android 공식 문서](https://developer.android.com/studio/test/test-in-android-studio)를 참조하세요.

#### iOS의 경우 {id="for-ios"}

> iOS 테스트를 실행하려면 Xcode가 설치된 macOS 기기가 필요합니다.
>
{style="note"}

1. `shared/src/iosMain/kotlin` 디렉터리에 `org.kmp.testing` 패키지를 새로 만듭니다.
2. 이 패키지에 `determineCurrentRuntime()` 함수의 실제(actual) 구현이 포함된 `IOSRuntime.kt` 파일을 생성합니다.

    ```kotlin
    import kotlin.experimental.ExperimentalNativeApi
    import kotlin.native.Platform
    
    @OptIn(ExperimentalNativeApi::class)
    actual fun determineCurrentRuntime(): CurrentRuntime {
        val name = Platform.osFamily.name.lowercase()
        return CurrentRuntime(name, null)
    }
    ```

3. `iosTest` 소스 세트를 위한 디렉터리를 생성합니다.
   
   1. `shared/src` 디렉터리를 마우스 오른쪽 버튼으로 클릭하고 **New | Directory**를 선택합니다. IDE에 옵션 목록이 표시됩니다.
   2. 선택 범위를 좁히기 위해 `iosTest/kotlin` 경로를 입력하기 시작한 다음, 목록에서 해당 항목을 선택합니다.

4. `iosTest/kotlin` 디렉터리에 `org.kmp.testing` 패키지를 새로 만듭니다.
5. 이 패키지에 다음 iOS 테스트가 포함된 `IOSRuntimeTest.kt` 파일을 생성합니다.

    ```kotlin 
    import kotlin.test.Test
    import kotlin.test.assertEquals
    
    class IOSRuntimeTest {
        @Test
        fun shouldDetectOS() {
            val runtime = determineCurrentRuntime()
            assertEquals("ios", runtime.name)
            assertEquals("unknown", runtime.version)
        }
    }
    ```

### 여러 테스트 실행 및 리포트 분석 {id="run-multiple-tests-and-analyze-reports"}

이제 프로젝트에는 테스트가 포함된 공통 코드, Android 코드, iOS 코드가 포함되어 있습니다.
`shared` 모듈의 구조는 다음과 같습니다.

![전체 프로젝트 구조](code-and-test-structure.png){width=300}

해당 테스트 러너를 사용하여 프로젝트의 모든 테스트를 실행하려면 `allTests` Gradle 작업을 실행하세요. IDE의 Gradle 도구 창에서 **KMPtesting | Tasks | verification | allTests**를 더블 클릭합니다.

![Gradle 테스트 작업](gradle-alltests.png){width=700}

터미널에서 `allTests` 작업을 실행할 수도 있습니다.

```shell
./gradlew allTests
```

Gradle은 `shared/build/reports/tests` 디렉터리에 HTML 테스트 리포트를 생성합니다.

![멀티플랫폼 테스트용 HTML 리포트](shared-tests-folder-reports.png){width=300}

* `allTests/index.html`은 Android 로컬 테스트와 iOS 시뮬레이터 테스트의 결과를 통합하여 보여줍니다.
* `testAndroidHostTest` 및 `iosSimulatorArm64Test`에는 각 타깃별 리포트가 포함되어 있습니다.

공통 테스트는 각 타깃에서 모두 실행되므로, 통합 리포트에서는 각 타깃의 탭 아래에 공통 테스트가 나열됩니다.

![멀티플랫폼 테스트 HTML 리포트](multiplatform-test-report.png){width=700}

## 멀티플랫폼 프로젝트 테스팅 권장 사항 {id="recommendations-for-testing-multiplatform-projects"}

멀티플랫폼 프로젝트에서 테스트를 다룰 때는 다음 권장 사항을 따르세요.

* 공통 테스트에서는 [`kotlin.test`](https://kotlinlang.org/api/latest/kotlin.test/)와 같은 멀티플랫폼 라이브러리만 사용하세요.
  해당 의존성은 `commonTest` 소스 세트에 추가합니다.
* `kotlin.test` API의 `Asserter` 타입은 단언 함수를 통해서만 간접적으로 사용하세요.
  `Asserter` 인스턴스에 접근할 수는 있지만, 테스트에서 직접 사용하도록 설계되지 않았습니다.
* 테스팅 라이브러리 API 범위를 유지하세요.
  컴파일러와 IDE는 공통 테스트에서 프레임워크 전용 기능을 사용하지 못하도록 방지합니다.
* 공통 테스트를 실행하는 프레임워크는 대상 타깃에 따라 달라집니다.
  환경이 올바르게 설정되었는지 확인하려면 지원하는 각 타깃에서 공통 테스트를 실행해 보세요.
* 플랫폼별 테스트에서는 어노테이션이나 확장 기능과 같은 플랫폼 프레임워크의 기능을 활용할 수 있습니다.
* IDE 및 Gradle 작업을 통해 테스트를 실행할 수 있습니다. Gradle은 HTML 테스트 리포트를 자동으로 생성합니다.

## 다음 단계 {id="what-s-next"}

* [Compose Multiplatform UI 테스팅 API](compose-test.md)를 사용하여 공유 UI를 테스트해 보세요.
  `commonTest`의 UI 테스트는 Android 로컬 테스트로도 실행되며, 이때 [Robolectric](compose-test.md#run-common-ui-tests-as-android-local-tests)이 필요합니다.
  JUnit 룰을 사용하여 데스크톱 환경에서 UI를 테스트하는 방법은 [JUnit으로 Compose Multiplatform UI 테스트하기](compose-desktop-ui-testing.md)를 참조하세요.
* 프로젝트의 [현지화(Localization) 테스트 방법](compose-localization-tests.md)에 대해 알아보세요.
* [멀티플랫폼 프로젝트 구조 이해하기](multiplatform-discover-project.md#integration-with-tests)에서 멀티플랫폼 프로젝트의 레이아웃을 살펴보세요.
* 다른 멀티플랫폼 테스팅 프레임워크도 사용해 보세요.
  * [TestBalloon](https://infix-de.github.io/testBalloon/latest/): 모든 Kotlin Multiplatform 타깃, [Kotlin Power Assert](https://kotlinlang.org/docs/power-assert.html), 기타 단언 라이브러리를 지원합니다.
  * [Kotest](https://kotest.io/): 다양한 스타일로 테스트를 작성할 수 있도록 지원하며, [데이터 주도(data-driven)](https://kotest.io/docs/framework/datatesting/data-driven-testing.html) 및 [속성 기반(property-based)](https://kotest.io/docs/proptest/property-based-testing.html) 테스팅을 지원합니다.