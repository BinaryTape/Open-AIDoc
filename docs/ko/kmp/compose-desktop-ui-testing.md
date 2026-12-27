[//]: # (title: JUnit을 사용한 Compose Multiplatform UI 테스트)

데스크톱용 Compose Multiplatform은 JUnit 및 Jetpack Compose 테스팅 API를 기반으로 하는 테스팅 API를 제공합니다.
구현에 대한 자세한 내용은 Jetpack Compose 문서의 [Compose 레이아웃 테스트](https://developer.android.com/develop/ui/compose/testing) 가이드를 참조하세요.

> 지원되는 모든 플랫폼에서 사용할 수 있는 UI 테스팅 기능에 대해서는 [Compose Multiplatform UI 테스트](compose-test.md) 문서를 참조하세요.
>
{style="tip"}

이 페이지의 지침은 데스크톱 타깃이 포함된 프로젝트에 대해 [Kotlin Multiplatform 마법사](https://kmp.jetbrains.com/)가 생성한 프로젝트 구조를 따릅니다. 기존 프로젝트에 테스트를 추가하는 경우 경로와 명령어의 `shared`를 테스트하려는 모듈의 이름으로 바꾸세요.

JUnit 기반 테스트를 설정하고 실행하려면:

1. 데스크톱 테스트를 위한 디렉터리인 `shared/src/jvmTest/kotlin`을 생성합니다.
   마법사에서 **Include tests** 옵션을 선택했다면 해당 디렉터리는 이미 존재합니다.
2. `gradle/libs.versions.toml` 파일의 `[libraries]` 섹션에 JUnit 기반 UI 테스팅 라이브러리를 추가합니다:

   ```toml
   [libraries]
   compose-uiTestJunit4 = { module = "org.jetbrains.compose.ui:ui-test-junit4", version.ref = "composeMultiplatform" }
   ```

3. `shared/build.gradle.kts` 파일에서 `jvmTest` 소스 세트에 다음 의존성을 추가합니다:

   ```kotlin
   kotlin { 
       //...
       sourceSets { 
           //...
           jvmTest.dependencies {
               implementation(libs.compose.uiTestJunit4)
           }
       }
   }
   ```

4. `shared/src/jvmTest/kotlin` 디렉터리에 `ExampleTest.kt` 파일을 생성하고 다음 코드를 복사합니다:

    ```kotlin
    import androidx.compose.material3.Button
    import androidx.compose.material3.Text
    import androidx.compose.runtime.*
    import androidx.compose.ui.Modifier
    import androidx.compose.ui.test.*
    import androidx.compose.ui.platform.testTag
    import androidx.compose.ui.test.junit4.v2.createComposeRule
    import org.junit.Rule
    import org.junit.Test
    
    class ExampleTest {
        @get:Rule
        val rule = createComposeRule()
    
        @Test
        fun myTest(){
            // API 호출을 보여주기 위한 모의(mock) UI를 선언합니다
            //
            // 프로젝트의 코드를 테스트하려면 원하는 선언으로 교체하세요
            rule.setContent {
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
    
            // JUnit 기반 테스팅 API의 단언(assertion) 및 액션으로 선언된 UI를 테스트합니다
            rule.onNodeWithTag("text").assertTextEquals("Hello")
            rule.onNodeWithTag("button").performClick()
            rule.onNodeWithTag("text").assertTextEquals("Compose")
        }
    }
    ```

5. 테스트를 실행하려면 `myTest()` 함수 옆 거터(gutter)에 있는 실행 아이콘을 클릭하거나 터미널에서 다음 명령어를 실행합니다:

   ```shell
   ./gradlew :shared:jvmTest
   ```
   
## 다음 단계 {id="what-s-next"}

* [공통 테스팅 API](compose-test.md)를 사용하여 모든 플랫폼에서 실행되는 UI 테스트를 작성해 보세요.
* [멀티플랫폼 테스트를 생성하고 실행하는 방법](multiplatform-run-tests.md)을 살펴보세요.
* Kotlin 프로젝트의 JUnit 기반 테스팅에 대한 전반적인 개요는 [JVM에서 JUnit을 사용한 코드 테스트](https://kotlinlang.org/docs/jvm-test-using-junit.html) 튜토리얼을 참조하세요.