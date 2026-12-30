[//]: # (title: Compose Multiplatform UI 테스트)

Compose Multiplatform의 UI 테스트는 Jetpack Compose 테스트 API와 동일한 파인더(finder), 어설션(assertion), 액션(action), 매처(matcher)를 사용합니다.
해당 개념이 익숙하지 않다면 Jetpack Compose 가이드의 [Compose 레이아웃 테스트](https://developer.android.com/jetpack/compose/testing) 문서를 읽어보세요.

UI 테스트는 공통(common) 테스트에 해당합니다. 즉, `commonTest` 소스 세트와 `kotlin.test` 어노테이션을 사용합니다.
멀티플랫폼 프로젝트에서 공통 테스트 및 플랫폼별 테스트를 작성하고 실행하는 방법에 대해 알아보려면 [멀티플랫폼 앱 테스트](multiplatform-run-tests.md) 튜토리얼을 참고하세요.

> 이 API는 [실험적(Experimental)](supported-platforms.md#compose-multiplatform-ui-framework-stability-levels) 단계입니다.
> 향후 변경될 수 있습니다.
>
{style="warning"}

## Compose Multiplatform 테스트와 Jetpack Compose의 차이점 {id="how-compose-multiplatform-testing-is-different-from-jetpack-compose"}

Compose Multiplatform의 공통 테스트 API는 JUnit의 `TestRule` 클래스에 의존하지 않습니다.
대신 `androidx.compose.ui.test.v2` 패키지의 `runComposeUiTest()` 함수를 호출하고 `ComposeUiTest` 수신 객체(receiver)에서 테스트 함수를 실행합니다.

하지만 [데스크톱 타깃](compose-desktop-ui-testing.md)에서는 JUnit 기반 API를 계속 사용할 수 있습니다.

> `androidx.compose.ui.test.v2` 패키지에는 `runComposeUiTest()`와 같이 테스트 환경을 설정하는 함수의 새로운 버전이 포함되어 있습니다.
> `androidx.compose.ui.test` 패키지에 있던 이전 버전들은 지원 중단(deprecated)되었습니다.
> 
> 파인더, 어설션, 액션 및 기타 테스트 API의 경우 기존의 일반적인 `androidx.compose.ui.test` 패키지를 그대로 사용하세요.
> 
> 기존 테스트를 마이그레이션하려면 [Compose UI 테스트 v2로 마이그레이션](#migrate-to-compose-ui-tests-v2)을 참고하세요.
>
{style="note"}

## Compose Multiplatform으로 테스트 작성 및 실행 {id="write-and-run-tests-with-compose-multiplatform"}

먼저 모듈에 테스트용 소스 세트와 필요한 종속성을 추가합니다.
그런 다음 예제 테스트를 작성하고 실행해 봅니다.

### 테스트 소스 세트 생성 {id="create-the-test-source-set"}

구체적인 예시를 제공하기 위해, 이 페이지의 지침은 공유 코드가 `shared` 모듈에 있고 모든 플랫폼에서 Compose Multiplatform UI를 사용하는 [Kotlin Multiplatform wizard](https://kmp.jetbrains.com/) 생성 프로젝트 구조를 따릅니다.
프로젝트의 일부 플랫폼에서 네이티브 UI를 사용하는 경우, 마법사는 공유 Compose 코드를 `sharedUI` 모듈에 배치합니다.

마법사에서 **Include tests** 옵션을 선택하면 샘플 테스트가 포함된 `*Test` 소스 세트가 자동으로 생성됩니다.
`*Test` 소스 세트가 없다면 `shared/src/commonTest/kotlin` 디렉터리를 직접 생성하세요.

### 테스트 라이브러리 종속성 추가 {id="add-the-testing-library-to-dependencies"}

> 모듈 이름이 다른 경우(예: `sharedUI`), 경로와 명령어에 있는 `shared`를 해당 모듈 이름으로 변경하세요.
>
{style="note"}

모듈에 필요한 종속성을 추가합니다.

1. `gradle/libs.versions.toml` 파일의 `[libraries]` 섹션에 라이브러리를 추가합니다.

   ```toml
   [libraries]
   compose-uiTest = { module = "org.jetbrains.compose.ui:ui-test", version.ref = "composeMultiplatform" }
   ```

2. `shared/build.gradle.kts` 파일에서 `commonTest` 소스 세트의 종속성에 라이브러리를 추가합니다.

   ```kotlin
   kotlin {
       // ...
       sourceSets {
           commonTest.dependencies {
               // ...
               implementation(libs.compose.uiTest)
           }
       }
   }
   ```

Android 에뮬레이터나 실제 기기에서 계측 테스트(instrumented test)를 실행하려면 다음과 같이 변경합니다.

1. `shared/build.gradle.kts` 파일에서 `kotlin.android {}` 블록이 다음을 수행하는지 확인합니다.
   * 계측 테스트 소스 세트가 공통 테스트 소스 세트에 종속되도록 구성
   * Android 테스트 계측 러너(instrumentation runner) 설정
   
   Kotlin Multiplatform 마법사는 기본적으로 다음 구성을 생성합니다.

   ```kotlin
   kotlin {
       // ...
       android {
           // ...
           withDeviceTestBuilder {
               sourceSetTreeName = "test"
           }.configure {
               instrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
           }
       }
   }
   ```

2. `gradle/libs.versions.toml` 파일에 테스트에서 UI를 표시하는 데 사용할 액티비티를 선언하는 라이브러리를 추가합니다.

   ```toml
   [versions]
   androidx-compose = "%androidx.compose%"

   [libraries]
   androidx-compose-uiTestManifest = { module = "androidx.compose.ui:ui-test-manifest", version.ref = "androidx-compose" }
   ```

3. `shared/build.gradle.kts` 파일에서 `androidDeviceTest` 소스 세트의 종속성을 추가합니다.
   Kotlin Multiplatform 마법사는 기본적으로 버전 카탈로그 및 해당 소스 세트에 `androidx-testRunner` 라이브러리를 추가합니다.

   ```kotlin
   kotlin {
       // ...
       sourceSets {
           getByName("androidDeviceTest").dependencies {
               // 기기에서 테스트 실행
               implementation(libs.androidx.testRunner)
               // 테스트가 UI 표시에 사용하는 액티비티 선언
               implementation(libs.androidx.compose.uiTestManifest)
           }
       }
   }
   ```

빌드 파일을 수정한 후 기본 메뉴에서 **Build | Sync Project with Gradle Files**를 선택하거나 빌드 스크립트 에디터에서 Gradle 새로고침 버튼을 클릭합니다.

이제 Compose Multiplatform UI를 위한 공통 테스트를 작성하고 실행할 준비가 되었습니다.

### 공통 UI 테스트 작성 및 실행 {id="write-and-run-common-ui-tests"}

`shared/src/commonTest/kotlin/<package>` 디렉터리에 `ExampleTest.kt`라는 파일을 생성하고 다음 코드를 붙여넣습니다.

```kotlin
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.test.assertTextEquals
import androidx.compose.ui.test.onNodeWithTag
import androidx.compose.ui.test.performClick
import androidx.compose.ui.test.v2.runComposeUiTest
import kotlin.test.Test

class ExampleTest {

    @Test
    fun myTest() = runComposeUiTest {
        // API 호출을 시연하기 위한 샘플 UI 선언
        //
        // 프로젝트 코드를 테스트하려면 본인의 선언으로 대체하세요
        setContent {
            var text by remember { mutableStateOf("Hello") }
            Text(
                text = text,
                modifier = Modifier.testTag("text")
            )
            Button(
                onClick = { text = "Compose" },
                modifier = Modifier.testTag("button")
            ) {
                Text("Click me")
            }
        }

        // Compose Multiplatform 테스트 API의 어설션과 액션으로 선언된 UI를 테스트
        onNodeWithTag("text").assertTextEquals("Hello")
        onNodeWithTag("button").performClick()
        onNodeWithTag("text").assertTextEquals("Compose")
    }
}
```

테스트를 실행하려면 다음을 따르세요.

<Tabs>
<TabItem title="iOS Simulator">

다음 옵션 중 하나를 사용합니다.
* IntelliJ IDEA에서 `myTest()` 함수 옆 거터(gutter)의 녹색 실행 아이콘을 클릭하고 **Run | ExampleTest.myTest**를 선택한 다음 팝업에서 테스트할 iOS 타깃을 선택합니다.
* 터미널에서 다음 명령어를 실행합니다.

   ```shell
   ./gradlew :shared:iosSimulatorArm64Test
   ```

</TabItem>
<TabItem title="Android Emulator">

터미널에서 다음 명령어를 실행합니다.

```shell
./gradlew :shared:connectedAndroidTest
```

거터 실행 아이콘의 **android (local)** 옵션은 Android 로컬 테스트를 실행합니다. 이를 사용하려면 [Robolectric을 설정](#run-common-ui-tests-as-android-local-tests)하세요.

</TabItem>
<TabItem title="Desktop">

다음 옵션 중 하나를 사용합니다.
* IntelliJ IDEA에서 `myTest()` 함수 옆 거터의 녹색 실행 아이콘을 클릭하고 **Run | ExampleTest.myTest**를 선택한 다음 팝업에서 JVM 타깃을 선택합니다.
* 터미널에서 다음 명령어를 실행합니다.

   ```shell
   ./gradlew :shared:jvmTest
   ```

</TabItem>
<TabItem title="Web (headless browser)">

터미널에서 다음 명령어 중 하나를 실행합니다.

* Wasm 타깃의 경우:

   ```shell
   ./gradlew :shared:wasmJsTest
   ```

* JS 타깃의 경우:

   ```shell
   ./gradlew :shared:jsTest
   ```

</TabItem>
</Tabs>

> 물리적 특성(physics)은 플랫폼마다 다릅니다. 예를 들어 스크롤 관성 및 마찰력은 플랫폼과 디바이스에 따라 다르므로 동일한 스크롤 속도라도 최종 스크롤 위치가 달라질 수 있습니다.
> 예상대로 동작하는지 확인하려면 각 타깃 플랫폼에서 UI 테스트를 직접 실행하세요.
>
{style="tip"}

### Android 로컬 테스트로 공통 UI 테스트 실행 {id="run-common-ui-tests-as-android-local-tests"}

Android 로컬 테스트는 JVM에서 실행되므로 Android 프레임워크를 제공하기 위해 [Robolectric](https://robolectric.org/)이 필요합니다.

Robolectric에는 `@RunWith(RobolectricTestRunner::class)` 어노테이션이 필요하지만, 이 어노테이션은 공통 코드에서 사용할 수 없습니다.
Android에만 적용하려면 플랫폼별 구현을 포함하는 테스트용 기본(base) 클래스를 선언해야 합니다.

1. `gradle/libs.versions.toml` 파일에 Robolectric을 추가합니다.

   ```toml
   [versions]
   robolectric = "4.18.1"

   [libraries]
   robolectric = { module = "org.robolectric:robolectric", version.ref = "robolectric" }
   ```

   계측 테스트를 아직 설정하지 않았다면 [해당 종속성도 추가](#add-the-testing-library-to-dependencies)하세요.

2. `shared/build.gradle.kts` 파일에서 `androidHostTest` 소스 세트의 종속성을 추가합니다.

   ```kotlin
   kotlin {
       // ...
       sourceSets {
           getByName("androidHostTest").dependencies {
               implementation(libs.robolectric)
               // 테스트가 UI 표시에 사용하는 액티비티 선언
               implementation(libs.androidx.compose.uiTestManifest)
           }
       }
   }
   ```

   `kotlin.android {}` 블록에 `withHostTest { isIncludeAndroidResources = true }`가 포함되어 있는지 확인합니다.
   Kotlin Multiplatform 마법사는 기본적으로 이 구성을 생성합니다.

3. `shared/src/commonTest/kotlin/<package>` 디렉터리에 [expected 선언](multiplatform-expect-actual.md)을 포함하는 `PlatformUiTest.kt` 파일을 생성합니다.

   ```kotlin
   expect abstract class PlatformUiTest()
   ```

   expected 및 actual 클래스는 [베타(Beta)](https://kotlinlang.org/docs/components-stability.html#stability-levels-explained) 상태이므로 컴파일러가 각 선언에 대해 경고를 출력합니다.
   이 경고를 억제하려면 `shared/build.gradle.kts` 파일에 `-Xexpect-actual-classes` 컴파일러 옵션을 추가하세요.

   ```kotlin
   kotlin {
       compilerOptions {
           freeCompilerArgs.add("-Xexpect-actual-classes")
       }
       // ...
   }
   ```

4. `shared/src/androidHostTest/kotlin/<package>` 디렉터리에 Robolectric 테스트 러너를 사용하는 Android 구현을 담은 `PlatformUiTest.android.kt` 파일을 생성합니다.

   ```kotlin
   import org.junit.runner.RunWith
   import org.robolectric.RobolectricTestRunner

   @RunWith(RobolectricTestRunner::class)
   actual abstract class PlatformUiTest actual constructor()
   ```

5. 다른 각 테스트 소스 세트의 `<package>` 디렉터리에 비어 있는 구현을 가진 파일을 생성합니다(예: `shared/src/iosTest/kotlin/<package>/PlatformUiTest.ios.kt`).
   마법사로 생성된 프로젝트의 경우 `iosTest`, `jvmTest`, `webTest` 소스 세트가 여기에 해당합니다.
   [계측 테스트를 실행](#add-the-testing-library-to-dependencies)하는 경우 `androidDeviceTest` 소스 세트에도 추가하세요.

   ```kotlin
   actual abstract class PlatformUiTest actual constructor()
   ```

6. 테스트 클래스가 `PlatformUiTest`를 상속하도록 업데이트합니다.

   ```kotlin
   class ExampleTest : PlatformUiTest() {
       // ...
   }
   ```

7. 다음 옵션 중 하나를 사용하여 테스트를 실행합니다.

   * Android Studio 또는 IntelliJ IDEA에서 `myTest()` 함수 옆 거터의 녹색 실행 아이콘을 클릭하고 **Run | ExampleTest.myTest**를 선택한 후 팝업에서 **android (local)**을 선택합니다.
   * 터미널에서 다음 명령어를 실행합니다.

      ```shell
      ./gradlew :shared:testAndroidHostTest
      ```

## Compose UI 테스트 v2로 마이그레이션 {id="migrate-to-compose-ui-tests-v2"}

Jetpack Compose는 `runComposeUiTest()`와 같이 테스트 환경을 설정하는 [v2 버전의 테스트 API](https://developer.android.com/develop/ui/compose/testing/migrate-v2)를 도입했습니다.
1.11.0부터 Compose Multiplatform은 `androidx.compose.ui.test.v2` 패키지에서 모든 플랫폼에 걸쳐 동일한 v2 API를 지원합니다.

v2 함수는 이제 지원 중단된 `androidx.compose.ui.test` 패키지의 함수(예: `runComposeUiTest()`, `runSkikoComposeUiTest()`, `runDesktopComposeUiTest()`)를 대체합니다.
파인더, 어설션, 액션과 같은 다른 테스트 API는 영향을 받지 않으며 여전히 `androidx.compose.ui.test` 패키지에 유지됩니다.

> v2 함수는 코루틴의 실행 시점을 변경합니다.
> 그 결과 마이그레이션된 테스트가 여전히 통과하더라도 원래 의도했던 동작을 더 이상 검증하지 못할 수 있습니다.
> 테스트를 마이그레이션하는 경우, 대상 동작에 문제가 생겼을 때 테스트가 정상적으로 실패하는지 반드시 확인하세요.
>
> 기존 테스트는 주의를 기울여 마이그레이션하거나, 기존 테스트는 지원 중단된 함수로 유지하고 신규 테스트에만 v2를 사용하는 것을 고려하세요.
>
{style="warning"}

테스트를 마이그레이션하려면 지원 중단된 함수의 import 문을 v2 버전으로 교체합니다. 예를 들면 다음과 같습니다.

<compare type="top-bottom">
    <code-block lang="kotlin" code="        import androidx.compose.ui.test.runComposeUiTest"/>
    <code-block lang="kotlin" code="        import androidx.compose.ui.test.v2.runComposeUiTest"/>
</compare>

v2 함수는 기본 테스트 디스패처로 `UnconfinedTestDispatcher` 대신 `StandardTestDispatcher`를 사용합니다.
실행된 코루틴은 즉시 실행되지 않고 큐에 대기한 후 순서대로 실행됩니다.
이를 통해 테스트가 프로덕션 코드와 더 유사하게 동작하며, 즉시 실행으로 인해 숨겨질 수 있는 타이밍 문제를 발견할 수 있습니다.

`waitForIdle()`과 같은 표준 동기화 API가 대기 중인 코루틴을 실행하므로 대부분의 테스트는 다른 수정 없이도 정상 동작합니다.
코루틴을 시작한 직후 그 결과를 검증하는 테스트의 경우, 어설션을 실행하기 전에 `waitForIdle()` 또는 `mainClock.advanceTimeBy()`를 호출하여 대기 중인 작업을 먼저 실행하세요.

```kotlin
import androidx.compose.material3.Text
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.test.v2.runComposeUiTest
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch
import kotlin.test.Test
import kotlin.test.assertTrue

class SaveTest {

    @Test
    fun saveTest() = runComposeUiTest {
        var saved = false
        lateinit var scope: CoroutineScope
        setContent {
            scope = rememberCoroutineScope()
            Text("Profile")
        }

        // 코루틴을 큐에 넣지만 즉시 실행하지는 않음
        scope.launch { saved = true }

        // 대기 중인 코루틴을 실행
        // 이 호출이 없으면 어설션이 실패함
        waitForIdle()
        assertTrue(saved)
    }
}
```

커스텀 코루틴 컨텍스트에서 컴포지션(composition)을 실행하려면 `runComposeUiTest()` 함수에 `effectContext` 파라미터가 설정된 `ComposeUiTestConfig` 객체를 전달하세요.

```kotlin
import androidx.compose.ui.test.ComposeUiTestConfig
import androidx.compose.ui.test.ExperimentalTestApi
import androidx.compose.ui.test.v2.runComposeUiTest
import kotlinx.coroutines.CoroutineName
import kotlin.test.Test

class CustomContextTest {

    @OptIn(ExperimentalTestApi::class)
    @Test
    fun customContextTest() = runComposeUiTest(
        ComposeUiTestConfig(effectContext = CoroutineName("composition"))
    ) {
        setContent {
            // 테스트할 UI
        }
    }
}
```

자주 발생하는 실패 사례와 해결 방법에 대한 더 많은 예시는 [Jetpack Compose 테스트 마이그레이션 가이드](https://developer.android.com/develop/ui/compose/testing/migrate-v2)를 참고하세요.

## 다음 단계 {id="what-s-next"}

* Kotlin Multiplatform 프로젝트의 테스트 전반에 대한 개요는 [기본 프로젝트 구조 이해](multiplatform-discover-project.md#integration-with-tests) 및 [멀티플랫폼 앱 테스트](multiplatform-run-tests.md) 튜토리얼을 참고하세요.
* 데스크톱 타깃을 위한 JUnit 기반 테스트 설정 및 실행에 대한 자세한 내용은 [JUnit을 사용한 Compose Multiplatform UI 테스트](compose-desktop-ui-testing.md)를 참고하세요.
* 현지화(localization) 테스트는 [여러 플랫폼에서 로케일 테스트](compose-localization-tests.md#testing-locales-on-different-platforms)를 참고하세요.
* 자동화를 비롯한 Android Studio에서의 고급 테스트에 대한 정보는 Android Studio 문서의 [앱 테스트](https://developer.android.com/studio/test) 문서를 참고하세요.