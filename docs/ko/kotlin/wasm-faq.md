[//]: # (title: Kotlin/Wasm FAQ)

<web-summary>Kotlin/Wasm의 브라우저 호환성, WebAssembly 기능, 컴파일러 설정 및 문제 해결에 대한 자주 묻는 질문의 답변을 확인하세요.</web-summary>

## 라이브러리에서 어떤 Kotlin/Wasm 타깃을 지원해야 하나요? {id="which-kotlin-wasm-targets-should-my-library-support"}

라이브러리의 기능과 종속성이 허용한다면 `wasmJs`와 `wasmWasi`를 모두 지원하는 것이 좋습니다. 
이렇게 하면 JavaScript 환경과 WASI 호환 런타임 모두에서 라이브러리를 사용할 수 있습니다.

Kotlin/Wasm 지원을 타깃별로 하나씩 추가하려면 다음 순서를 따르세요:

1. 더 성숙한 타깃이자 폭넓은 도구 지원을 제공하는 `wasmJs`를 추가합니다. 
2. JavaScript 환경 외부에서도 플랫폼 독립적인 기능을 사용할 수 있도록 `wasmWasi` 지원을 추가합니다.

사용 가능한 API와 런타임 환경이 다를 수 있으므로 지원하는 각 타깃에서 라이브러리를 테스트하세요.

## 어떤 브라우저가 Kotlin/Wasm을 지원하나요? {id="which-browsers-support-kotlin-wasm"}

WebAssembly에서 Kotlin의 언어 기능을 지원하기 위해 Kotlin/Wasm은 가비지 컬렉션(WasmGC) 및 예외 처리와 같은 [WebAssembly 기능](#which-webassembly-features-does-kotlin-wasm-use)에 의존합니다.

다음 버전 이상의 브라우저에서는 추가적인 브라우저 설정 없이 애플리케이션이 작동합니다:

| 브라우저          | 최소 지원 버전                  |
|----------------|---------------------------|
| Chrome         | 119                       |
| Chromium 기반   | 119                       |
| Firefox        | 120                       |
| Safari         | 18.2                      |

> 최상의 성능과 개발 경험을 위해 사용 가능한 최신 브라우저 버전을 사용하세요.
> 
{style="tip"}

## Kotlin/Wasm은 어떤 WebAssembly 기능을 사용하나요? {id="which-webassembly-features-does-kotlin-wasm-use"}

Kotlin/Wasm은 다음을 포함한 [WebAssembly 기능](https://webassembly.org/features/)에 의존합니다:

* WebAssembly의 관리형 객체(managed objects)를 지원하는 [가비지 컬렉션(WasmGC)](https://github.com/WebAssembly/gc).
* 예외 처리(Exception handling) - 툴체인은 [기존(레거시)](https://github.com/WebAssembly/exception-handling/blob/main/proposals/exception-handling/legacy/Exceptions.md) 버전과 [새로운](https://github.com/WebAssembly/exception-handling/blob/main/proposals/exception-handling/Exceptions.md) 버전 모두를 지원합니다.

> 최신 기능 지원을 활용하려면 최신 Kotlin 버전과 호환되는 브라우저 또는 런타임을 사용하세요.
>
{style="tip"}

## 예외 처리 버전은 어떻게 선택하나요? {id="how-do-i-choose-the-exception-handling-version"}

기본 예외 처리 버전은 타깃에 따라 다릅니다:

| 타깃         | 기본 버전                     |
|------------|---------------------------|
| `wasmJs`   | 기존(레거시) 예외 처리          |
| `wasmWasi` | 새로운 예외 처리               |

`wasmJs`에 새로운 예외 처리 버전을 활성화하려면 `build.gradle.kts` 파일에 다음을 추가하세요:

```kotlin
kotlin {
    wasmJs {
        compilerOptions {
            freeCompilerArgs.add("-Xwasm-use-new-exception-proposal")
        }
    }
}
```

`wasmWasi`의 경우 새로운 버전이 기본적으로 활성화되어 있습니다. 런타임에 레거시 제안(legacy proposal)이 필요한 경우 다음과 같이 구성하세요:

```kotlin
kotlin {
    wasmWasi {
        compilerOptions {
            freeCompilerArgs.add("-Xwasm-use-new-exception-proposal=false")
        }
    }
}
```

## 기본 JavaScript import(Default import)는 어떻게 사용하나요? {id="how-can-i-use-a-default-javascript-import"}

Kotlin/Wasm은 이름 붙은 export(named export)를 사용합니다. 기본 import(default import)를 사용하려면 이를 단일 객체로 다시 export하는 JavaScript 래퍼 모듈을 생성하세요:

1. 다음 내용으로 `.mjs` 파일을 생성합니다:

   ```javascript
   import * as moduleExports from "./wasm-test.mjs";

   export { moduleExports as default };
   ```
2. `wasm-test.mjs`를 생성된 모듈의 파일 이름으로 변경합니다. 

래퍼 파일을 소스 세트의 리소스(`resources`) 디렉터리에 배치하세요. 이렇게 하면 빌드 시 생성된 `.mjs` 파일 옆으로 복사됩니다.
래퍼를 다른 위치에 배치하는 경우 import 경로를 조정하거나 생성된 모듈 옆으로 래퍼를 복사하세요.

## Kotlin/Wasm은 점진적 컴파일을 지원하나요? {id="does-kotlin-wasm-support-incremental-compilation"}

네, 지원합니다. Kotlin/Wasm 타깃에서는 점진적 컴파일(Incremental compilation)이 기본적으로 활성화되어 있습니다. 변경 사항의 영향을 받는 파일만 다시 컴파일하여 컴파일 시간을 줄여줍니다.

이를 비활성화하려면 프로젝트의 `gradle.properties` 또는 `local.properties` 파일에 다음을 추가하세요:

```properties
kotlin.incremental.wasm=false
```

## 런타임에 완전한 클래스 이름(FQN)에 접근할 수 있나요? {id="can-i-access-fully-qualified-class-names-at-runtime"}

네, 가능합니다. Kotlin 2.3.0부터 Kotlin/Wasm 타깃에서 `KClass.qualifiedName`이 기본적으로 활성화되어 있습니다.

정규화된 이름(Fully qualified name)에는 패키지 이름이 포함됩니다. 이를 통해 런타임 오류 시 더 유용한 정보를 얻을 수 있으며, 이 정보에 의존하는 코드를 재사용하는 데 도움이 됩니다.

이전 Kotlin 버전의 경우 `build.gradle.kts` 파일에서 지원을 명시적으로 활성화하세요:

```kotlin
kotlin {
    wasmJs {
        compilerOptions {
            freeCompilerArgs.add("-Xwasm-kclass-fqn")
        }
    }
}
```

이전 Kotlin 버전에서 이 옵션을 활성화하면 애플리케이션 크기가 증가합니다.

## Kotlin/Wasm은 배열 범위를 벗어난 접근을 어떻게 처리하나요? {id="how-does-kotlin-wasm-handle-out-of-bounds-array-access"}

Kotlin/Wasm은 기본적으로 배열 범위 검사를 활성화합니다. 범위를 벗어난 인덱스로 배열에 접근하려고 하면 컴파일러가 `IndexOutOfBoundsException`을 발생시킵니다.

하지만 명시적인 범위 검사는 성능 오버헤드를 유발할 수 있습니다. 이를 비활성화하려면 `build.gradle.kts` 파일에 `-Xwasm-enable-array-range-checks=false` 옵션을 추가하세요. 

이렇게 하면 범위를 벗어난 접근 시 WebAssembly 트랩(trap)이 트리거됩니다. 트랩은 현재 실행 스택을 중단시킵니다. JavaScript 환경에서 이러한 트랩은 `WebAssembly.RuntimeError`로 표시되며 JavaScript 측에서 catch할 수 있습니다.

## Wasm 모듈 간에 함수를 직접 import하고 export하려면 어떻게 해야 하나요? {id="how-can-i-import-and-export-functions-directly-between-wasm-modules"}

실험적 WebAssembly 상호 운용성(interoperability) 어노테이션을 사용하세요:

* [`@WasmImport`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.wasm/-wasm-import/): 호스트 환경이나 다른 Wasm 모듈에서 함수를 가져옵니다(import).
* [`@WasmExport`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.wasm/-wasm-export/): Kotlin 함수를 호스트 환경이나 다른 Wasm 모듈로 내보냅니다(export).

이 어노테이션들은 JavaScript 타입 어댑터 없이 Wasm 모듈 경계에서 직접 작동합니다.

해당 어노테이션의 설계와 동작은 향후 Kotlin 버전에서 변경될 수 있습니다. 이를 사용하려면 명시적으로 [옵트인(opt-in)](opt-in-requirements.md)해야 합니다.

## 디버깅 중에 애플리케이션이 반복해서 새로고침되는 이유는 무엇인가요? {id="why-does-my-application-reload-repeatedly-during-debugging"}

개발용 Gradle 태스크(`*DevRun`)를 실행할 때, Kotlin은 디버깅을 위해 소스 파일을 브라우저에 자동으로 제공합니다.
이 파일들을 감시(watch)하면 컴파일과 번들링이 완료되기 전에 브라우저가 다시 로드될 수 있습니다.

이를 방지하려면 webpack이 Kotlin 소스 파일을 무시하고 제공되는 정적 파일 감시를 중단하도록 구성하세요. 프로젝트 루트의 `webpack.config.d` 디렉터리에 `.js` 파일을 생성합니다:

```javascript
config.watchOptions = config.watchOptions || {
    ignored: ["**/*.kt", "**/node_modules"]
};

if (config.devServer) {
    config.devServer.static = config.devServer.static.map(file => {
        if (typeof file === "string") {
            return {
                directory: file,
                watch: false,
            };
        } else {
            return file;
        }
    });
}
```

디버깅에 대한 자세한 내용은 [Kotlin/Wasm 코드 디버그](wasm-debugging.md)를 참조하세요.

## Kotlin/Wasm 설정 예제는 어디에서 찾을 수 있나요? {id="where-can-i-find-kotlin-wasm-configuration-examples"}

샘플 프로젝트, 의존성 설정 및 연동에 대해서는 [Kotlin/Wasm 예제](https://github.com/Kotlin/kotlin-wasm-examples)를 살펴보세요.