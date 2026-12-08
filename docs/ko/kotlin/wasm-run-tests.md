[//]: # (title: Kotlin/Wasm에서 테스트 실행하기)

<web-summary>브라우저를 구성하고, Kotlin/Wasm 테스트를 작성 및 실행하며, 테스트 결과를 확인하는 방법을 알아보세요.</web-summary>

브라우저에서 Kotlin/Wasm 테스트를 실행하여 애플리케이션이 실행되는 환경에서 코드가 어떻게 동작하는지 확인할 수 있습니다.

이 페이지에서는 `wasmJs` 타깃을 위한 브라우저 구성, 테스트 작성, 테스트 결과 확인 방법을 설명합니다.
`wasmWasi` 타깃에 대한 테스트를 실행하려면 [Kotlin/Wasm 및 WASI 시작하기](wasm-wasi.md#test-the-application)를 참조하세요.

브라우저 테스트를 위해 다음 옵션 중 하나를 선택할 수 있습니다.

* [Karma](https://karma-runner.github.io/) 테스트 러너가 기본값입니다. 그러나 Karma 프로젝트는 사용 중단(deprecated)되었으며, 새로운 기능이나 버그 수정이 예정되어 있지 않습니다.
* 브라우저 테스트용 실험적 DSL은 Karma의 대안입니다. 다음 도구들을 사용합니다:

    * 지정한 브라우저 엔진을 기반으로 브라우저를 자동으로 다운로드하고 제어하는 [Playwright](https://playwright.dev/)
    * 브라우저 내부에서 테스트를 실행하는 [Mocha](https://mochajs.org/)

> 브라우저 테스트용 DSL은 [실험적(Experimental)](components-stability.md#stability-levels-explained) 기능이며 Kotlin 2.5.0부터 제공됩니다.
> 언제든지 제거되거나 변경될 수 있습니다. 이를 사용하려면 `@OptIn(ExperimentalJsTestDsl::class)` 애너테이션을 사용하세요.
>
{style="warning"}

## 테스트 의존성 추가하기 {id="add-test-dependencies"}

테스트를 작성하고 실행하려면 `commonTest`에 `kotlin-test` 의존성을 추가하세요. 이렇게 하면 `commonTest` 및 여기에 의존하는 `wasmJsTest`와 같은 소스 세트에서 테스트 애너테이션과 단언(assertion) 함수를 사용할 수 있게 됩니다.

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
// build.gradle.kts
kotlin {
    sourceSets {
        commonTest.dependencies {
            // Kotlin/Wasm 테스트를 위한 테스트 애너테이션 및 단언 함수 활성화
            implementation(kotlin("test"))
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
// build.gradle
kotlin {
    sourceSets {
        commonTest {
            dependencies {
                // Kotlin/Wasm 테스트를 위한 테스트 애너테이션 및 단언 함수 활성화
                implementation kotlin("test")
            }
        }
    }
}
```

</tab>
</tabs>

## 브라우저 구성하기 {id="configure-browsers"}

[Kotlin/Wasm 요구 사항](wasm-faq.md#which-browsers-support-kotlin-wasm)을 충족하는 특정 브라우저에서 Kotlin/Wasm 테스트를 실행할 수 있습니다.
기본적으로 Karma는 [Headless Chromium](https://chromium.googlesource.com/chromium/src/+/lkgr/headless/README.md)을 사용하며, 실험적 DSL은 Chromium을 사용합니다.
특정 브라우저를 구성하려면 Karma의 경우 `testTask {}` 블록을, 브라우저 테스트용 실험적 DSL의 경우 `test {}` 블록을 사용하세요:

<tabs group="wasm-test-configure">
<tab title="Karma" group-key="karma">

```kotlin
kotlin {
    wasmJs {
        browser {
            testTask {
                useKarma {
                    useSafari()
                    useFirefox()
                    useChrome()
                }
            }
        }
    }
}
```

Karma를 사용하는 경우, 로컬 머신이나 CI 러너와 같이 테스트가 실행되는 머신에 구성된 각 브라우저를 설치해야 합니다.

</tab>
<tab title="DSL for browser testing" group-key="browser-test-dsl">

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalJsTestDsl

kotlin {
    wasmJs {
        browser {
            @OptIn(ExperimentalJsTestDsl::class)
            test {
                chromium()
                firefox()
                webkit() // Safari에서 사용하는 엔진
            }
        }
    }
}
```

`chromium()` 함수는 브라우저 러너를 활성화합니다. `test {}` 블록을 추가했지만 브라우저 러너를 활성화하지 않은 경우, Gradle은 경고를 표시하고 Chromium을 사용합니다.

</tab>
</tabs>

IntelliJ IDEA를 사용하는 경우, **Sync Gradle Changes**를 클릭하여 업데이트된 구성을 로드하세요.

### 브라우저 러너 구성하기 {id="configure-browser-runners"}
<primary-label ref="experimental-opt-in"/>

> 이 섹션은 브라우저 테스트용 실험적 DSL에만 적용됩니다.
>
{style="note"}

브라우저 테스트용 DSL을 사용하면 브라우저 러너에 사용자 지정 옵션을 적용할 수 있습니다:

* 모든 브라우저 러너에 옵션을 적용하려면 `test {}` 블록에서 설정합니다.
* 특정 러너의 옵션을 재정의(override)하려면 해당 러너의 구성 블록에서 설정합니다. 

다음 예제에서는 Chromium 및 Firefox의 타임아웃을 10초로, WebKit의 타임아웃을 35초로 설정합니다:

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalJsTestDsl
import kotlin.time.Duration.Companion.seconds

kotlin {
    wasmJs {
        browser {
            @OptIn(ExperimentalJsTestDsl::class)
            test {
                // 모든 브라우저 러너의 기본 타임아웃 설정
                timeout = 10.seconds

                // CI에서만 헤드리스(headless) 모드 활성화
                headless = providers
                    .environmentVariable("CI")
                    .map { it.toBoolean() }
                    .orElse(false)

                chromium()
                firefox()

                // WebKit 러너를 활성화하고 기본 타임아웃을 재정의
                webkit("safari") {
                    timeout = 35.seconds
                }
            }
        }
    }
}
```

## 테스트 추가하기 {id="add-tests"}

공통 API만 사용하는 테스트는 `commonTest` 소스 세트에 배치하세요. 이렇게 하면 모듈의 모든 타깃에서 테스트를 실행할 수 있습니다.
`wasmJsBrowserTest` 작업(task)은 이러한 테스트를 WebAssembly로 컴파일하고 브라우저에서 실행합니다.

다음 예제는 하나의 테스트가 의도적으로 실패하도록 작성된 테스트 클래스를 보여줍니다:

```kotlin
import kotlin.test.Test
import kotlin.test.assertEquals

class NumbersTest {
    @Test
    // 가장 큰 JavaScript 안전 정수에 2를 더함
    fun longKeepsPrecision() {
        val maxSafeJsInteger = 9_007_199_254_740_991L

        assertEquals(9_007_199_254_740_993L, maxSafeJsInteger + 2)
    }

    @Test
    fun intOverflows() {
        val sum = Int.MAX_VALUE + 1
        assertEquals(2_147_483_648L, sum.toLong())
    }
}
```

합계가 `Long`에 맞기 때문에 `longKeepsPrecision()` 함수는 성공합니다. 반면 `intOverflows()` 함수는 `Int.MAX_VALUE`에 `1`을 더할 때 `toLong()`으로 변환되기 전에 결과가 `Int.MIN_VALUE`(`-2_147_483_648`)로 래핑(오버플로)되기 때문에 실패합니다.

## 테스트 실행하기 {id="run-tests"}

IntelliJ IDEA 또는 터미널에서 Kotlin/Wasm 브라우저 테스트를 실행할 수 있습니다:

* IntelliJ IDEA에서는 테스트 클래스 또는 함수 옆의 거터(gutter)에 있는 녹색 **Run** 아이콘을 클릭하고 **wasmJs** 옵션을 선택합니다. 
* 터미널에서는 프로젝트 루트 디렉터리에서 `wasmJsBrowserTest` Gradle 작업을 실행합니다:

      ```bash
      ./gradlew wasmJsBrowserTest
      ```

실험적 DSL을 사용하면 테스트를 처음 실행할 때 Playwright가 구성된 브라우저를 다운로드합니다.
동일한 브라우저 버전을 사용하는 다른 프로젝트에서의 실행을 포함하여 캐시된 다운로드를 재사용하므로 후속 실행 속도가 더 빨라질 수 있습니다.

테스트 결과도 확인할 수 있습니다:

* IntelliJ IDEA에서는 **Run** 도구 창을 사용합니다. 실패한 테스트를 클릭하면 스택 추적을 볼 수 있고, 더블 클릭하면 구현 코드로 이동할 수 있습니다. 테스트 이름의 대괄호는 타깃, 환경 및 브라우저 러너를 나타냅니다.

  ![Wasm failing tests](wasm-failing-tests.png){width=800}

* Gradle 테스트 보고서의 경우, 브라우저에서 `/reports/tests/wasmJsBrowserTest/index.html`을 엽니다. 보고서의 링크를 클릭하여 개별 테스트 케이스에 대한 세부 정보를 확인하세요.

  ![Gradle report for Wasm failing tests](wasm-test-report.png){width=500}

[위의 예제](#add-tests)에서는 `intOverflows()`가 실패하여 성공률이 50%가 됩니다. 테스트를 통과하게 만들려면 표현식을 `Int.MAX_VALUE.toLong() + 1`로 변경하여 `1`을 더하기 전에 `Int.MAX_VALUE`를 `Long`으로 변환하세요.
이렇게 변경한 후 예제를 다시 실행하면 두 테스트가 모두 통과합니다.

## 피드백 남기기 {id="leave-feedback"}

Kotlin/Wasm 테스트 경험에 대한 피드백을 공유해 주세요:

* ![Slack](slack.svg){width=25}{type="joined"} Slack: [Slack 초대받기](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)를 통해 JetBrains 개발자들에게 [#webassembly](https://kotlinlang.slack.com/archives/CDFP59223) 채널에서 직접 피드백을 전달할 수 있습니다.
* [YouTrack](https://kotl.in/issue)에 피드백을 남겨주세요.