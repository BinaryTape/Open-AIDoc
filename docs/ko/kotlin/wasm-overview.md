[//]: # (title: Kotlin/Wasm)

<web-summary>Kotlin/Wasm이 어떻게 Kotlin을 브라우저와 WASI 런타임으로 확장하는지 알아보세요. 웹 UI 프레임워크, 브라우저 API 및 성능 벤치마크를 살펴봅니다.</web-summary>

Kotlin/Wasm을 사용하면 Kotlin 코드를 [WebAssembly (Wasm)](https://webassembly.org/) 형식으로 컴파일할 수 있습니다. 
Kotlin/Wasm을 통해 Wasm을 지원하고 Kotlin의 요구 사항을 충족하는 다양한 환경 및 기기에서 실행되는 애플리케이션을 제작할 수 있습니다.

Wasm은 스택 기반 가상 머신을 위한 바이너리 명령어 형식입니다. 자체 가상 머신에서 실행되기 때문에 이 형식은 플랫폼 독립적입니다. Wasm은 Kotlin을 비롯한 여러 언어에 컴파일 타깃을 제공합니다. 

Kotlin/Wasm은 다양한 환경을 위해 두 가지 타깃을 지원합니다.

* `wasmJs`는 브라우저와 Node.js에서 실행됩니다. [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/)으로 구축된 웹 애플리케이션을 개발할 때 사용합니다.
* `wasmWasi`는 독립 실행형 Wasm 가상 머신에서 브라우저 외부 환경으로 실행되며, [WebAssembly System Interface (WASI)](https://wasi.dev/)를 통해 플랫폼 API에 접근합니다.

두 타깃은 서로 다른 환경을 지원할 뿐만 아니라, QA 커버리지 및 툴링 지원 수준에서도 차이가 있습니다. 현재 `wasmJs` 타깃이 `wasmWasi`보다 더 광범위한 지원을 받고 있습니다.

* QA 커버리지: `wasmJs`는 Kotlin Gradle 플러그인 통합 테스트 및 IntelliJ IDEA 테스트를 포함하여 광범위한 QA 커버리지를 제공합니다. `wasmWasi`는 상대적으로 QA 및 Kotlin Gradle 플러그인 테스트 커버리지가 좁으며 전용 IntelliJ IDEA 테스트가 없습니다.
* 빌드 도구 지원: `wasmWasi`의 경우, Kotlin Gradle 플러그인에서 WASI 전용 기능을 사용하려면 옵트인(opt-in)해야 합니다.
* IDE 지원: `wasmJs`만 IDE에서의 디버깅과 에디터 거터(gutter)에서의 코드 실행을 지원합니다.

> 브라우저에서 Kotlin/Wasm으로 빌드된 애플리케이션을 실행하려면 사용자의 [브라우저 버전](wasm-faq.md#which-browsers-support-kotlin-wasm)이 WebAssembly의 가비지 컬렉션(GC) 및 레거시 예외 처리 제안(legacy exception handling proposals)을 지원해야 합니다. 브라우저 지원 상태를 확인하려면 [WebAssembly 로드맵](https://webassembly.org/roadmap/)을 참조하세요.
>
{style="tip"}

[//]: # (TODO KT-85415: For Kotlin/Wasm-compatible standalone runtimes, see Standalone runtimes).

## Kotlin/Wasm을 위한 UI 프레임워크 {id="ui-frameworks-for-kotlin-wasm"}

Kotlin/Wasm을 사용하면 Compose Multiplatform과 같은 다양한 UI 프레임워크를 통해 애플리케이션을 구축하고, 모바일 및 데스크톱 사용자 인터페이스(UI)를 웹 프로젝트에서 재사용할 수 있습니다. 

UI 요구 사항, 선호하는 렌더링 방식, 다른 플랫폼과 UI를 공유해야 하는지 여부에 따라 프레임워크를 선택하세요.

### Compose Multiplatform {id="compose-multiplatform"}

[Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/)은 Kotlin 및 [Jetpack Compose](https://developer.android.com/jetpack/compose) 기반의 선언형 프레임워크로, UI를 한 번만 구현하면 타깃으로 하는 모든 플랫폼에서 공유할 수 있도록 해줍니다. 

웹 플랫폼의 경우, Compose Multiplatform은 Kotlin/Wasm을 컴파일 타깃으로 사용합니다. Kotlin/Wasm 및 Compose Multiplatform으로 빌드된 애플리케이션은 `wasmJs` 타깃을 사용하여 브라우저에서 실행됩니다.

또한, 가장 널리 쓰이는 대부분의 Kotlin 라이브러리를 Kotlin/Wasm에서 별도의 설정 없이 바로 사용할 수 있습니다. 다른 Kotlin 및 Multiplatform 프로젝트와 마찬가지로 빌드 스크립트에 의존성 선언을 포함할 수 있습니다. 자세한 내용은 [멀티플랫폼 라이브러리에 의존성 추가하기](https://kotlinlang.org/docs/multiplatform/multiplatform-add-dependencies.html)를 참조하세요.

직접 사용해 보시겠습니까?

<a href="wasm-get-started.md" as="button" mode="rock" icon="arrow-right" icon-position="right">Kotlin/Wasm 시작하기</a>

### Doodle {id="doodle"}

[Doodle](https://nacular.github.io/doodle/)은 웹과 데스크톱 간에 애플리케이션을 공유하기 위한 UI 프레임워크입니다. 웹에서는 Kotlin/Wasm과 Kotlin/JS를 지원하며, 데스크톱에서는 JVM을 지원합니다.

Doodle은 벡터 기반 렌더링을 사용하여 커스텀 UI 컴포넌트, 도형, 그라디언트 및 시각화 요소를 세밀하게 제어할 수 있습니다.

### Kilua {id="kilua"}

[Kilua](https://kilua.dev/)는 [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) 런타임을 기반으로 하는 웹 프레임워크입니다. 표준 HTML 요소를 사용하여 UI를 렌더링합니다.

Kilua는 선언형 컴포넌트, 반응형 상태 관리, 라우팅뿐만 아니라 Bootstrap, Tailwind CSS와 같은 CSS 프레임워크와의 연동을 제공합니다. 또한 서버 사이드 렌더링(SSR)도 지원합니다.

### Summon {id="summon"}

[Summon](https://github.com/codeyousef/summon)은 Kotlin/Wasm, Kotlin/JS, JVM을 지원하는 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) 프론트엔드 프레임워크입니다. 재사용 가능한 UI 컴포넌트, 반응형 상태 관리 및 타입 안전한(type-safe) 스타일링을 위한 선언형 API를 제공합니다.

Summon은 서버 사이드 렌더링을 지원하며, [Ktor](https://ktor.io/docs/welcome.html) 및 [Spring Boot](https://spring.io/projects/spring-boot)를 포함한 JVM 백엔드 프레임워크와의 연동을 지원합니다.

## Kotlin/Wasm 및 WASI {id="kotlin-wasm-and-wasi"}

Kotlin/Wasm은 백엔드 애플리케이션을 위해 [WebAssembly System Interface (WASI)](https://wasi.dev/)를 사용합니다.
Kotlin/Wasm 및 WASI로 빌드된 애플리케이션은 Wasm-WASI 타깃을 사용하여 WASI API를 호출하고 브라우저 외부 환경에서 애플리케이션을 실행할 수 있습니다.

Kotlin/Wasm은 WASI를 활용하여 플랫폼별 세부 사항을 추상화하므로, 동일한 Kotlin 코드를 다양한 플랫폼에서 실행할 수 있습니다. 이를 통해 각 런타임마다 개별적인 처리를 구현할 필요 없이 Kotlin/Wasm의 활용 범위를 웹 애플리케이션 너머로 확장할 수 있습니다.

WASI는 WebAssembly로 컴파일된 Kotlin 애플리케이션을 다양한 환경에서 실행할 수 있는 안전하고 표준화된 인터페이스를 제공합니다.

> Kotlin/Wasm과 WASI의 실제 작동 방식을 확인하려면 [Kotlin/Wasm 및 WASI 시작하기 튜토리얼](wasm-wasi.md)을 참조하세요.
>
{style="tip"}

### WebAssembly Component Model {id="webassembly-component-model"}
<primary-label ref="experimental-general"/>

WASI 0.2는 표준화된 인터페이스와 타입을 사용하여 Wasm 모듈로부터 컴포넌트를 빌드하는 방법을 정의하는 [WebAssembly Component Model](https://github.com/WebAssembly/component-model)을 기반으로 구축되었습니다. 이 모델을 사용하면 애플리케이션이나 라이브러리에서 언어에 구애받지 않는(language-agnostic) 컴포넌트를 정의할 수 있습니다.
또한 Wasm 모듈과 기존 컴포넌트를 결합하여 새로운 컴포넌트를 구성할 수도 있습니다.

WebAssembly Component Model과 Kotlin/Wasm으로 구현할 수 있는 기능을 살펴보려면 [`wasi:http`로 구축된 간단한 서버 데모](https://github.com/Kotlin/sample-wasi-http-kotlin/)를 확인해 보세요.

<img src="kotlin-wasm-wasi-http.gif" alt="Kotlin/Wasm with WebAssembly Component Model" width="600"/>

## Kotlin/Wasm 성능 {id="kotlin-wasm-performance"}

Kotlin/Wasm은 Kotlin/JS에 비해 실행 성능을 향상시킬 수 있습니다. 실제 결과는 워크로드, 프레임워크, 브라우저 또는 런타임에 따라 달라집니다.

예를 들어, Compose Multiplatform 벤치마크에 따르면 Kotlin/Wasm은 측정된 워크로드에서 Kotlin/JS보다 우수한 성능을 보이며 JVM 성능에 근접하는 것으로 나타났습니다.

![Kotlin/Wasm performance](wasm-performance-compose.png){width=700}

JetBrains에서는 정기적으로 Kotlin/Wasm 벤치마크를 실행하며, 위 결과는 최근 버전의 Google Chrome에서 테스트한 결과입니다.

더 많은 프레임워크의 결과를 확인하려면 Summon의 [성능 비교](https://github.com/codeyousef/summon#performance-comparison)를 참조하세요.

## 브라우저 API 지원 {id="browser-api-support"}

Kotlin/Wasm 표준 라이브러리는 DOM API를 포함한 브라우저 API 선언을 제공합니다.
이러한 선언을 통해 별도의 선언을 처음부터 작성하지 않고도 Kotlin API를 직접 사용하여 다양한 브라우저 기능에 접근하고 활용할 수 있습니다.
예를 들어 Kotlin/Wasm 애플리케이션에서는 DOM 요소를 조작하거나 fetch API를 직접 사용할 수 있습니다. 자세한 내용은 [Kotlin/Wasm 브라우저 예제](https://github.com/Kotlin/kotlin-wasm-browser-template)를 참조하세요.

브라우저 API 지원을 위한 선언은 JavaScript [상호 운용성 기능](wasm-js-interop.md)을 사용하여 정의됩니다.
동일한 기능을 사용하여 자체 선언을 정의할 수도 있습니다. 또한 Kotlin/Wasm과 JavaScript 간의 상호 운용성을 통해 JavaScript에서 Kotlin 코드를 사용하는 것도 가능합니다. 자세한 내용은 [JavaScript에서 Kotlin 코드 사용하기](wasm-js-interop.md#use-kotlin-code-in-javascript)를 참조하세요.

## 피드백 남기기 {id="leave-feedback"}

### Kotlin/Wasm 피드백 {id="kotlin-wasm-feedback"}

* ![Slack](slack.svg){width=25}{type="joined"} Slack: [Slack 초대받기](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up) 링크를 통해 참가한 후, [#webassembly](https://kotlinlang.slack.com/archives/CDFP59223) 채널에서 개발자에게 직접 피드백을 전달해 주세요.
* 이슈가 발생하면 [YouTrack](https://youtrack.jetbrains.com/issue/KT-56492)에 보고해 주세요.

### Compose Multiplatform 피드백 {id="compose-multiplatform-feedback"}

* ![Slack](slack.svg){width=25}{type="joined"} Slack: [#compose-web](https://slack-chats.kotlinlang.org/c/compose-web) 공개 채널에서 피드백을 전달해 주세요.
* [GitHub에 이슈 보고하기](https://github.com/JetBrains/compose-multiplatform/issues).

## 자세히 알아보기 {id="learn-more"}

* 이 [YouTube 재생목록](https://kotl.in/wasm-pl)에서 Kotlin/Wasm에 대해 자세히 알아보세요.
* GitHub 저장소에서 [Kotlin/Wasm 예제 코드](https://github.com/Kotlin/kotlin-wasm-examples)를 살펴보세요.