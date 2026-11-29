[//]: # (title: 개요)

Kotlin은 Kotlin Multiplatform을 통해 웹 개발을 위한 두 가지 접근 방식을 제공합니다:

* [JavaScript 기반 (Kotlin/JS 컴파일러 사용)](#kotlin-js)
* [WebAssembly 기반 (Kotlin/Wasm 컴파일러 사용)](#kotlin-wasm)

두 방식 모두 웹 앱에서 코드를 공유할 수 있게 해주지만, 지원하는 사용 사례(use case)가 다릅니다. 
또한 대상 브라우저 지원과 같은 기술적인 측면에서도 차이가 있습니다.

## Kotlin/JS {id="kotlin-js"}

[Kotlin/JS](js-overview.md)는 코드, 표준 라이브러리 및 지원되는 모든 종속성을 JS로 트랜스파일(transpile)하여 JavaScript(JS) 환경에서 Kotlin 앱을 실행할 수 있도록 지원합니다.

Kotlin/JS로 개발할 때는 브라우저 또는 Node.js 환경에서 앱을 실행할 수 있습니다.

> Kotlin/JS 타깃 구성에 대한 자세한 내용은 [Gradle 프로젝트 구성](gradle-configure-project.md#targeting-javascript) 가이드를 참조하세요.
>
{style="tip"}

### Kotlin/JS 사용 사례 {id="kotlin-js-use-cases"}

Kotlin/JS는 다음과 같은 목표를 가질 때 적합합니다:

* [JavaScript/TypeScript 코드베이스와 비즈니스 로직 공유](#share-business-logic-with-a-javascript-typescript-codebase).
* [코드를 공유하지 않고 Kotlin으로 웹 앱 빌드](#build-web-apps-with-kotlin-without-sharing-the-code).

#### JavaScript/TypeScript 코드베이스와 비즈니스 로직 공유 {id="share-business-logic-with-a-javascript-typescript-codebase"}

Kotlin 코드(도메인 또는 데이터 로직 등)를 네이티브 JavaScript/TypeScript 앱과 공유해야 하는 경우, Kotlin/JS 타깃은 다음을 제공합니다:

* JavaScript/TypeScript와의 직접적인 상호 운용성(interoperability).
* 상호 운용 시 최소한의 오버헤드 (예: 불필요한 데이터 복사 방지). 
  이를 통해 공유 코드를 JS 기반 워크플로에 매끄럽게 통합할 수 있습니다.

#### 코드를 공유하지 않고 Kotlin으로 웹 앱 빌드 {id="build-web-apps-with-kotlin-without-sharing-the-code"}

웹 앱이 다른 플랫폼(iOS, Android 또는 Desktop)과 공유되지 않고 전적으로 Kotlin으로만 구현되는 프로젝트의 경우, HTML 기반 솔루션이 더 나은 제어력을 제공합니다.

HTML 기반 솔루션은 SEO 및 접근성을 향상합니다.
또한 페이지 내 검색이나 페이지 번역과 같은 브라우저 기능과의 더 나은 통합을 제공합니다.

HTML 기반 솔루션을 위해 Kotlin/JS는 여러 접근 방식을 지원합니다:

* [Kobweb](https://kobweb.varabyte.com/) 또는 [Kilua](https://kilua.dev/)와 같은 Compose HTML 기반 프레임워크를 사용하여 Compose 스타일 아키텍처로 UI를 빌드.
* Kotlin 래퍼가 포함된 React 기반 솔루션을 사용하여 [Kotlin으로 React 컴포넌트 구현](js-react.md).

## Kotlin/Wasm {id="kotlin-wasm"}
<primary-label ref="beta"/> 

[](wasm-overview.md)은 Kotlin 코드를 WebAssembly(Wasm)로 컴파일하여 Kotlin의 요구 사항을 충족하면서 Wasm을 지원하는 다양한 환경과 디바이스에서 앱을 실행할 수 있도록 합니다.

브라우저 내에서 Kotlin/Wasm을 사용하면 [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/)으로 웹 앱을 빌드할 수 있습니다.
브라우저 외부에서는 독립 실행형 Wasm 가상 머신에서 실행되며, [WebAssembly System Interface (WASI)](https://wasi.dev/)를 사용하여 플랫폼 API에 액세스합니다.

Kotlin/Wasm으로 개발할 때 다음을 타깃으로 지정할 수 있습니다:

* **`wasmJs`**: 브라우저 또는 Node.js에서 실행하기 위한 타깃.
* **`wasmWasi`**: Wasmtime, WasmEdge 등 WASI를 지원하는 Wasm 환경에서 실행하기 위한 타깃.

> Kotlin/Wasm 타깃 구성에 대한 자세한 내용은 [Gradle 프로젝트 구성](gradle-configure-project.md#targeting-webassembly) 가이드를 참조하세요.
>
{style="tip"}

### Kotlin/Wasm 사용 사례 {id="kotlin-wasm-use-cases"}

여러 플랫폼에 걸쳐 로직과 UI를 모두 공유하려는 경우 Kotlin/Wasm을 사용하세요.

#### Compose Multiplatform으로 크로스 플랫폼 앱 빌드 {id="build-cross-platform-apps-with-compose-multiplatform"}

웹을 포함한 여러 플랫폼에서 로직과 UI를 모두 공유하려는 경우, [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/)과 함께 사용하는 Kotlin/Wasm은 공유 UI 레이어를 제공합니다:

* 모든 플랫폼에서 일관된 UI 구현을 보장합니다.
* 반응형 애니메이션과 같이 더 부드러운 UI 업데이트 및 향상된 렌더링 성능을 위해 Wasm을 사용합니다.
* 최신 버전의 [WebAssembly Garbage Collection (WasmGC)](https://developer.chrome.com/blog/wasmgc) 제안을 지원하여, Kotlin/Wasm이 모든 최신 주요 브라우저에서 실행될 수 있도록 합니다.

## 웹 접근 방식 선택 {id="choose-your-web-approach"}

아래 표는 사용 사례에 따라 권장되는 타깃을 요약한 것입니다:

| 사용 사례 | 권장 타깃 | 설명 |
|---|---|---|
| 비즈니스 로직은 공유하지만 웹 네이티브 UI를 사용하는 경우 | Kotlin/JS | JS와의 직관적인 상호 운용성 및 최소한의 오버헤드를 제공합니다. |
| UI와 비즈니스 로직을 모두 공유하는 경우 | Kotlin/Wasm | [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/)을 사용한 렌더링에 더 나은 성능을 제공합니다. |
| 공유되지 않는 독립 UI인 경우 | Kotlin/JS | 기존 JS 생태계와 툴링을 활용하여 [Kobweb](https://kobweb.varabyte.com/), [Kilua](https://kilua.dev/) 또는 [React](js-react.md)와 같은 HTML 기반 프레임워크로 UI를 구축할 수 있습니다. |

> 적절한 타깃 선택에 대한 도움이 필요하다면 [Slack 커뮤니티](https://slack-chats.kotlinlang.org/c/multiplatform)에 참여해 보세요.
> 플랫폼 차이점, 성능 고려 사항 및 특정 사용 사례에 대한 권장 사항을 문의할 수 있습니다.
>
{style="note"}

## 웹 타깃을 위한 호환 모드 {id="compatibility-mode-for-web-targets"}

웹 앱이 모든 브라우저에서 기본적으로 작동하도록 호환 모드(compatibility mode)를 활성화할 수 있습니다.
이 모드에서는 최신 브라우저의 경우 Wasm으로 UI를 빌드하고, 구형 브라우저의 경우 JS로 대체(fallback)하여 작동합니다.

호환 모드는 `js` 및 `wasmJs` 타깃 모두에 대한 크로스 컴파일을 통해 구현됩니다.
[웹을 위한 호환 모드 및 활성화 방법에 대한 자세한 내용 확인하기](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html#compatibility-mode-for-web-targets).