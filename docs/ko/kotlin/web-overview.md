[//]: # (title: 개요)

<web-summary>Kotlin/Wasm이 어떻게 Kotlin을 브라우저와 WASI 런타임으로 가져오는지 알아보세요. 웹 UI 프레임워크, 브라우저 API 및 성능 벤치마크를 살펴봅니다.</web-summary>

Kotlin은 Kotlin Multiplatform을 통해 웹 개발을 위한 두 가지 접근 방식을 제공합니다:

* [JavaScript 기반 (Kotlin/JS 컴파일러 사용)](#kotlin-js)
* [WebAssembly 기반 (Kotlin/Wasm 컴파일러 사용)](#kotlin-wasm)

두 방식 모두 웹 앱에서 코드를 공유할 수 있게 해주지만, 지원하는 사용 사례가 다릅니다. 
또한 대상 브라우저 지원과 같은 기술적인 측면에서도 차이가 있습니다.

## Kotlin/JS {id="kotlin-js"}

[Kotlin/JS](js-overview.md)는 코드, 표준 라이브러리 및 지원되는 모든 의존성을 JS로 트랜스파일(transpile)하여 JavaScript(JS) 환경에서 Kotlin 앱을 실행할 수 있도록 지원합니다.

Kotlin/JS로 개발할 때는 브라우저 또는 Node.js 환경에서 앱을 실행할 수 있습니다.

> Kotlin/JS 타깃 구성에 대한 자세한 내용은 [Gradle 프로젝트 구성](gradle-configure-project.md#targeting-javascript) 가이드를 참조하세요.
>
{style="tip"}

### Kotlin/JS 사용 사례 {id="kotlin-js-use-cases"}

Kotlin/JS는 다음과 같은 목표에 적합합니다:

* [JavaScript/TypeScript 코드베이스와 비즈니스 로직 공유](#share-business-logic-with-a-javascript-typescript-codebase).
* [Kotlin으로 공유되지 않는 독립 웹 앱 빌드](#build-web-apps-with-kotlin-without-sharing-the-code).

#### JavaScript/TypeScript 코드베이스와 비즈니스 로직 공유 {id="share-business-logic-with-a-javascript-typescript-codebase"}

네이티브 JavaScript/TypeScript 앱과 Kotlin 코드(예: 도메인 또는 데이터 로직)를 공유해야 하는 경우, Kotlin/JS 타깃은 다음을 제공합니다:

* JavaScript/TypeScript와의 직접적인 상호 운용성(interoperability).
* 상호 운용성 오버헤드 최소화(예: 불필요한 데이터 복사 방지). 
  이를 통해 공유 코드가 JS 기반 워크플로에 매끄럽게 통합될 수 있습니다.

#### 코드를 공유하지 않고 Kotlin으로 웹 앱 빌드 {id="build-web-apps-with-kotlin-without-sharing-the-code"}

다른 플랫폼(iOS, Android, Desktop)과 공유하지 않고 웹 앱 전체를 Kotlin으로만 구현하는 프로젝트의 경우, HTML 기반 솔루션이 더 뛰어난 제어력을 제공합니다.

HTML 기반 솔루션은 SEO와 접근성을 향상시킵니다.
또한 페이지 내 검색 및 페이지 번역과 같은 기능을 포함하여 브라우저와의 더 나은 통합을 제공합니다.

HTML 기반 솔루션의 경우 Kotlin/JS는 여러 가지 접근 방식을 지원합니다:

* [Kobweb](https://kobweb.varabyte.com/) 또는 [Kilua](https://kilua.dev/)와 같은 Compose HTML 기반 프레임워크를 사용하여 Compose 스타일 아키텍처로 UI 빌드.
* Kotlin 래퍼가 포함된 React 기반 솔루션을 사용하여 [Kotlin으로 React 컴포넌트 구현](js-react.md).

## Kotlin/Wasm {id="kotlin-wasm"}

[](wasm-overview.md)은 Kotlin 코드를 WebAssembly(Wasm)로 컴파일합니다. 이를 통해 웹 UI를 빌드하고 브라우저 외부의 호환 가능한 Wasm 런타임에서 애플리케이션을 실행할 수 있습니다.

Kotlin/Wasm은 두 가지 타깃을 지원합니다: 

* **`wasmJs`**: 브라우저 또는 Node.js에서 실행.
* **`wasmWasi`**: Wasmtime, WasmEdge 등 [WebAssembly System Interface (WASI)](https://wasi.dev/)를 지원하는 Wasm 환경에서 실행. WASI를 사용하여 파일 및 표준 입출력과 같은 시스템 리소스에 접근합니다.
  
  자세한 내용은 [](wasm-wasi.md)에서 확인하세요.

`wasmJs` 타깃은 `wasmWasi`보다 더 폭넓은 테스팅 및 도구 지원을 제공합니다. 자세한 내용은 [Kotlin/Wasm](wasm-overview.md)을 참조하세요.

> Kotlin/Wasm 타깃 구성 방법은 [Gradle 프로젝트 구성](gradle-configure-project.md#targeting-webassembly) 가이드에서 확인할 수 있습니다.
>
{style="tip"}

### Kotlin/Wasm 사용 사례 {id="kotlin-wasm-use-cases"}

Kotlin/Wasm을 사용하면 웹 UI를 구축하고, 플랫폼 간에 UI 및 애플리케이션 로직을 공유하거나, 브라우저 외부에서 Kotlin 코드를 실행할 수 있습니다. 다음 사용 사례를 통해 프로젝트에 적합한 접근 방식을 선택할 수 있습니다.

#### Compose Multiplatform으로 크로스 플랫폼 앱 빌드 {id="build-cross-platform-apps-with-compose-multiplatform"}

웹을 포함한 여러 플랫폼에서 로직과 UI를 모두 공유하려는 경우, [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/)과 함께 Kotlin/Wasm을 사용하면 공유 UI 레이어를 제공합니다:

* 모든 플랫폼에서 일관된 UI 구현 보장.
* Wasm을 사용하여 렌더링 성능을 개선하고 반응형 애니메이션과 같은 UI 업데이트를 더욱 부드럽게 구현.
* [WebAssembly Garbage Collection (WasmGC)](https://developer.chrome.com/blog/wasmgc) 제안의 최신 버전을 지원하여 모든 주요 최신 브라우저에서 Kotlin/Wasm 실행 가능.

#### 웹 UI 빌드 {id="build-web-uis"}

Kotlin/Wasm으로 웹 UI를 구축하려는 경우 여러 UI 프레임워크 중에서 선택할 수 있습니다:

* [Doodle](https://nacular.github.io/doodle/)을 사용하면 웹 애플리케이션과 데스크톱 애플리케이션 간에 UI를 공유할 수 있습니다. 벡터 기반 렌더링을 통해 커스텀 컴포넌트, 도형 및 시각화를 직접 제어할 수 있습니다.
* [Kilua](https://kilua.dev/)는 [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/) 런타임을 사용하여 표준 HTML 요소로 반응형 웹 UI를 빌드합니다. 즉시 사용 가능한 컴포넌트와 서버 사이드 렌더링을 제공합니다.
* [Summon](https://github.com/codeyousef/summon)은 Kotlin/Wasm, Kotlin/JS, JVM 전반에서 UI를 빌드하기 위한 컴포넌트 기반 API를 제공합니다. HTML 스트리밍을 통한 서버 사이드 렌더링과 한정자(modifier)를 통한 CSS 스타일링을 지원합니다.

## 웹 접근 방식 선택하기 {id="choose-your-web-approach"}

아래 표는 사용 사례에 따른 권장 타깃을 요약한 것입니다:

| 사용 사례                                        | 권장 타깃 | 설명                                                                                                                                                                                 |
|-------------------------------------------------|--------------------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 비즈니스 로직은 공유하되, 웹 네이티브 UI 사용 | Kotlin/JS          | JS와의 직관적인 상호 운용성 및 최소한의 오버헤드 제공.                                                                                                                                |
| UI와 비즈니스 로직 모두 공유              | Kotlin/Wasm        | [Compose Multiplatform](https://kotlinlang.org/compose-multiplatform/)을 통한 향상된 렌더링 성능 제공.                                                                      |
| 단독(비공유) UI 빌드                                | Kotlin/JS          | 기존 JS 생태계와 도구를 활용하여 [Kobweb](https://kobweb.varabyte.com/), [Kilua](https://kilua.dev/) 또는 [React](js-react.md)와 같은 HTML 기반 프레임워크로 UI 빌드 가능. |

> 적절한 타깃 선택에 대한 도움이 필요하면 [Slack 커뮤니티](https://slack-chats.kotlinlang.org/c/multiplatform)에 참여해 보세요.
> 플랫폼 간의 차이점, 성능 고려 사항, 특정 사용 사례에 대한 권장 사항을 질문할 수 있습니다.
>
{style="note"}

## 웹 타깃을 위한 호환 모드 {id="compatibility-mode-for-web-targets"}

웹 앱이 모든 브라우저에서 별도의 설정 없이 바로 작동하도록 호환 모드(compatibility mode)를 활성화할 수 있습니다. 
이 모드에서는 최신 브라우저를 위해 Wasm으로 UI를 빌드하면서, 
구형 브라우저에서는 JS로 폴백(fallback)되도록 할 수 있습니다. 

호환 모드는 `js` 및 `wasmJs` 타깃 모두에 대한 크로스 컴파일을 통해 구현됩니다.
[웹 호환 모드 및 활성화 방법에 대한 자세한 내용 보기](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html#compatibility-mode-for-web-targets).