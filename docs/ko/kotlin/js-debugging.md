[//]: # (title: Kotlin/JS 코드 디버깅)

JavaScript 소스 맵(source map)은 번들러나 축소 도구(minifier)가 생성한 축소된 코드와 개발자가 직접 작성하는 실제 소스 코드 간의 매핑 정보를 제공합니다. 이를 통해 코드가 실행되는 동안 디버깅할 수 있도록 지원합니다.

Kotlin Multiplatform Gradle 플러그인은 프로젝트 빌드 시 소스 맵을 자동으로 생성하므로, 추가 설정 없이 바로 사용할 수 있습니다.

## 브라우저에서 디버깅 {id="debug-in-browser"}

대부분의 최신 브라우저는 페이지 콘텐츠를 검사하고 그 위에서 실행되는 코드를 디버깅할 수 있는 도구를 제공합니다. 자세한 내용은 사용 중인 브라우저의 문서를 참고하세요.

브라우저에서 Kotlin/JS를 디버깅하는 방법:

1. 사용 가능한 _run_ Gradle 태스크 중 하나(예: `jsBrowserDevelopmentRun`)를 호출하여 프로젝트를 실행합니다.
   [Kotlin/JS 실행](running-kotlin-js.md#run-the-browser-target)에 대해 자세히 알아보세요.
2. 브라우저에서 해당 페이지로 이동한 다음 개발자 도구를 실행합니다(예: 마우스 오른쪽 버튼을 클릭하고 **검사(Inspect)** 선택). 주요 브라우저에서 [개발자 도구를 찾는 방법](https://balsamiq.com/support/faqs/browserconsole/)을 확인해 보세요.
3. 프로그램이 콘솔에 정보를 로깅하고 있다면, **Console** 탭으로 이동하여 출력 결과를 확인할 수 있습니다.
   브라우저에 따라 이러한 로그가 시작된 Kotlin 소스 파일과 해당 라인 번호가 표시됩니다:

    ![Chrome DevTools console](devtools-console.png){width="600"}

4. 오른쪽에 있는 파일 참조 링크를 클릭하여 해당 코드 라인으로 이동합니다.
   또는 **Sources** 탭으로 직접 전환하여 파일 트리에서 필요한 파일을 찾을 수도 있습니다. Kotlin 파일로 이동하면 (축소된 JavaScript가 아닌) 일반적인 Kotlin 코드가 표시됩니다:

![Chrome DevTools에서 디버깅](devtools-sources.png){width="600"}

이제 프로그램 디버깅을 시작할 수 있습니다. 라인 번호 중 하나를 클릭하여 중단점(breakpoint)을 설정하세요.
개발자 도구는 한 문장(statement) 내에서 중단점을 설정하는 것도 지원합니다. 일반적인 JavaScript 코드와 마찬가지로 설정된 모든 중단점은 페이지를 새로고침해도 유지됩니다. 덕분에 스크립트가 처음 로드될 때 실행되는 Kotlin의 `main()` 메서드도 디버깅할 수 있습니다.

## IDE에서 디버깅 {id="debug-in-the-ide"}

Ultimate 구독이 포함된 [IntelliJ IDEA](https://www.jetbrains.com/idea/)는 개발 중에 코드를 디버깅할 수 있는 강력한 도구 세트를 제공합니다.

IntelliJ IDEA에서 Kotlin/JS를 디버깅하려면 **JavaScript Debug** 구성이 필요합니다. 디버그 구성을 추가하려면:

1. **Run | Edit Configurations**로 이동합니다.
2. **+**를 클릭하고 **JavaScript Debug**를 선택합니다.
3. 구성 이름(**Name**)을 지정하고 프로젝트가 실행되는 **URL**(기본값은 `http://localhost:8080`)을 입력합니다.

    ![JavaScript 디버그 구성](debug-config.png){width=700}

4. 구성을 저장합니다.

[JavaScript 디버그 구성 설정](https://www.jetbrains.com/help/idea/configuring-javascript-debugger.html)에 대해 자세히 알아보세요.

이제 프로젝트를 디버깅할 준비가 되었습니다!

1. 사용 가능한 _run_ Gradle 태스크 중 하나(예: `jsBrowserDevelopmentRun`)를 호출하여 프로젝트를 실행합니다.
   [Kotlin/JS 실행](running-kotlin-js.md#run-the-browser-target)에 대해 자세히 알아보세요.
2. 이전에 생성한 JavaScript 디버그 구성을 실행하여 디버깅 세션을 시작합니다:

    ![JavaScript 디버그 구성 실행](debug-config-run.png){width=700}

3. IntelliJ IDEA의 **Debug** 창에서 프로그램의 콘솔 출력을 확인할 수 있습니다. 출력 항목에는 해당 로그가 발생한 Kotlin 소스 파일과 라인이 표시됩니다:

    ![IDE에서의 JavaScript 디버그 출력](ide-console-output.png){width=700}

4. 오른쪽에 있는 파일 참조 링크를 클릭하여 해당 코드 라인으로 이동합니다.

이제 중단점(breakpoint), 단계별 실행(stepping), 표현식 평가(expression evaluation) 등 IDE가 제공하는 모든 도구를 활용하여 프로그램을 디버깅할 수 있습니다. [IntelliJ IDEA에서 디버깅하기](https://www.jetbrains.com/help/idea/debugging-javascript-in-chrome.html)에 대해 자세히 알아보세요.

> 현재 IntelliJ IDEA의 JavaScript 디버거 한계로 인해 중단점에서 실행이 멈추도록 하려면 JavaScript 디버그를 다시 실행해야 할 수도 있습니다.
>
{style="note"}

## Node.js에서 디버깅 {id="debug-in-node-js"}

프로젝트가 Node.js를 대상으로 하는 경우, 해당 런타임에서 디버깅할 수 있습니다.

Node.js를 대상으로 하는 Kotlin/JS 애플리케이션을 디버깅하려면:

1. `build` Gradle 태스크를 실행하여 프로젝트를 빌드합니다.
2. 프로젝트 디렉터리 내의 `build/js/packages/your-module/kotlin/` 경로에서 생성된 Node.js용 `.js` 파일을 찾습니다.
3. [Node.js 디버깅 가이드](https://nodejs.org/en/learn/getting-started/debugging/#jetbrains-webstorm-2017-1-and-other-jetbrains-ides)의 설명에 따라 Node.js에서 디버깅을 진행합니다.

## 다음 단계 {id="what-s-next"}

Kotlin/JS 프로젝트에서 디버깅 세션을 시작하는 방법을 익혔다면, 이제 디버깅 도구를 효율적으로 활용하는 방법을 알아보세요:

* [Google Chrome에서 JavaScript 디버깅하는 방법](https://developer.chrome.com/docs/devtools/javascript/) 알아보기
* [IntelliJ IDEA JavaScript 디버거](https://www.jetbrains.com/help/idea/debugging-javascript-in-chrome.html) 살펴보기
* [Node.js에서 디버깅하는 방법](https://nodejs.org/en/learn/getting-started/debugging/) 알아보기

## 문제가 발생한 경우 {id="if-you-run-into-any-problems"}

Kotlin/JS 디버깅 중 문제가 발생하면 JetBrains의 이슈 트래커인 [YouTrack](https://kotl.in/issue)에 보고해 주세요.