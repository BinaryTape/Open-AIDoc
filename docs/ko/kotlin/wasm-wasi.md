[//]: # (title: Kotlin/Wasm 및 WASI 시작하기)

<web-summary>Node.js, Wasmtime, Deno, WasmEdge 예제를 통해 WebAssembly 시스템 인터페이스(WASI)를 사용하는 Kotlin/Wasm 애플리케이션을 빌드, 실행 및 테스트합니다.</web-summary>

이 튜토리얼에서는 다양한 WebAssembly 가상 머신에서 [WebAssembly System Interface (WASI)](https://wasi.dev/)를 사용하는 간단한 [Kotlin/Wasm](wasm-overview.md) 애플리케이션을 실행하는 방법을 살펴봅니다.

[Node.js](https://nodejs.org/en), [Wasmtime](https://docs.wasmtime.dev), [Deno](https://deno.com/), [WasmEdge](https://wasmedge.org/) 가상 머신에서 실행되는 애플리케이션 예제를 확인할 수 있습니다. 결과물은 표준 WASI API를 사용하는 간단한 애플리케이션입니다.

현재 Kotlin/Wasm은 Preview 1로도 알려진 WASI 0.1을 지원합니다. WASI 0.2 지원은 향후 릴리스에서 예정되어 있습니다.
[WASI 0.2 지원에 대한 업데이트는 이 YouTrack 이슈를 팔로우하세요](https://youtrack.jetbrains.com/issue/KT-64568). 

[`wasmWasi`](wasm-overview.md#kotlin-wasm-and-wasi) 타깃은 [기본적으로 새로운 예외 처리 제안(exception handling proposal)을 사용하므로](wasm-faq.md#how-do-i-choose-the-exception-handling-version), 최신 WebAssembly 런타임과의 향상된 호환성을 보장합니다.

## 시작하기 전에 {id="before-you-start"}

1. 최신 버전의 [IntelliJ IDEA](https://www.jetbrains.com/idea/)를 다운로드하여 설치합니다.

2. IntelliJ IDEA에서 **File | New | Project from Version Control**을 선택하여 [Kotlin/Wasm WASI 템플릿 저장소](https://github.com/Kotlin/kotlin-wasm-wasi-template)를 복제(clone)합니다.

   명령줄(CLI)에서 복제할 수도 있습니다:
   
   ```bash
   git clone git@github.com:Kotlin/kotlin-wasm-wasi-template.git
   ```

## 애플리케이션 실행하기 {id="run-the-application"}

1. **View** | **Tool Windows** | **Gradle**을 선택하여 **Gradle** 도구 창을 엽니다. 
   
   프로젝트가 로드되면 **Gradle** 도구 창의 **kotlin-wasm-wasi-example** 아래에서 Gradle 태스크를 찾을 수 있습니다.

   > 태스크가 정상적으로 로드되려면 Gradle JVM으로 최소 Java 17 이상이 필요합니다.
   >
   {style="note"}

2. **kotlin-wasm-wasi-example** | **Tasks** | **kotlin node**에서 다음 Gradle 태스크 중 하나를 선택하여 실행합니다:

   * **wasmWasiNodeDevelopmentRun**: Node.js에서 애플리케이션을 실행합니다.
   * **wasmWasiWasmtimeDevelopmentRun**: Wasmtime에서 애플리케이션을 실행합니다.
   * **wasmWasiDenoDevelopmentRun**: Deno에서 애플리케이션을 실행합니다.
   * **wasmWasiWasmEdgeDevelopmentRun**: WasmEdge에서 애플리케이션을 실행합니다.

     > Windows 플랫폼에서 Deno를 사용할 때는 `deno.exe`가 설치되어 있는지 확인하세요. 자세한 내용은
     > [Deno 설치 문서](https://docs.deno.com/runtime/manual/getting_started/installation)를 참조하세요.
     >
     {style="tip"}

   ![Kotlin/Wasm and WASI tasks](wasm-wasi-gradle-task.png){width=600}
   
또는 `kotlin-wasm-wasi-template` 루트 디렉터리의 터미널에서 
다음 명령 중 하나를 실행할 수도 있습니다:

* Node.js에서 애플리케이션 실행:

  ```bash
  ./gradlew wasmWasiNodeDevelopmentRun
  ```

* Wasmtime에서 애플리케이션 실행:

  ```bash
  ./gradlew wasmWasiWasmtimeDevelopmentRun
  ```

* Deno에서 애플리케이션 실행:

  ```bash
  ./gradlew wasmWasiDenoDevelopmentRun
  ```

* WasmEdge에서 애플리케이션 실행:

  ```bash
  ./gradlew wasmWasiWasmEdgeDevelopmentRun
  ```

애플리케이션이 성공적으로 빌드되면 터미널에 메시지가 표시됩니다:

![Kotlin/Wasm and WASI app](wasm-wasi-app-terminal.png){width=600}

## 애플리케이션 테스트하기 {id="test-the-application"}

Kotlin/Wasm 애플리케이션이 다양한 가상 머신에서 올바르게 작동하는지 테스트할 수도 있습니다.

Gradle 도구 창의 **kotlin-wasm-wasi-example** | **Tasks** | **verification**에서 다음 Gradle 태스크 중 하나를 실행합니다:

* **wasmWasiNodeTest**: Node.js에서 애플리케이션을 테스트합니다.
* **wasmWasiWasmtimeTest**: Wasmtime에서 애플리케이션을 테스트합니다.
* **wasmWasiDenoTest**: Deno에서 애플리케이션을 테스트합니다.
* **wasmWasiWasmEdgeTest**: WasmEdge에서 애플리케이션을 테스트합니다.

![Kotlin/Wasm and WASI test tasks](wasm-wasi-testing-task.png){width=600}

또는 `kotlin-wasm-wasi-template` 루트 디렉터리의 터미널에서
다음 명령 중 하나를 실행할 수도 있습니다:
    
* Node.js에서 애플리케이션 테스트:

  ```bash
  ./gradlew wasmWasiNodeTest
  ```

* Wasmtime에서 애플리케이션 테스트:

  ```bash
  ./gradlew wasmWasiWasmtimeTest
  ```
   
* Deno에서 애플리케이션 테스트:
   
  ```bash
  ./gradlew wasmWasiDenoTest
  ```

* WasmEdge에서 애플리케이션 테스트:

  ```bash
  ./gradlew wasmWasiWasmEdgeTest
  ```

## 다음 단계 {id="what-s-next"}

Kotlin Slack의 Kotlin/Wasm 커뮤니티에 참여해 보세요:

<a href="https://slack-chats.kotlinlang.org/c/webassembly" as="button" mode="rock" icon="arrow-right" icon-position="right">Kotlin/Wasm 커뮤니티 참여하기</a>

더 많은 Kotlin/Wasm 예제를 확인해 보세요:

* [Compose 이미지 뷰어](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer)
* [Node.js 예제](https://github.com/Kotlin/kotlin-wasm-nodejs-template)
* [Compose 예제](https://github.com/Kotlin/kotlin-wasm-compose-template)