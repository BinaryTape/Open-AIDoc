<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 코루틴과 플로우 – 튜토리얼)

<web-summary>단계별 튜토리얼을 통해 Kotlin 코루틴과 플로우의 사용법을 배워보세요.</web-summary>

IntelliJ IDEA에서 진행하는 이 실습 튜토리얼을 통해 Kotlin 코루틴과 플로우(Flow)의 사용법을 배워보세요.

> 코루틴에 대한 사전 지식은 필요하지 않지만, 기본적인 Kotlin 문법에는 익숙해야 합니다.
>
> Kotlin이 처음이라면, 언어의 기초를 익힐 수 있는 [Kotlin 둘러보기](kotlin-tour-welcome.md)를 먼저 확인해 보세요.
>
{style="tip"}

이 튜토리얼을 진행하는 동안 로컬 서버에서 아티클과 댓글을 불러오는 애플리케이션을 개발하게 됩니다.
단계를 진행하면서 서로 다른 로딩 전략을 구현하고, 각 전략을 통해 Kotlin 코루틴과 플로우의 새로운 측면을 탐구하게 됩니다.
완료할 때쯤이면 애플리케이션은 동시적으로 데이터를 로드하고, 진행률을 표시하며, 취소를 지원하고, UI 응답성을 유지하면서 오류를 처리할 수 있게 됩니다.

이러한 로딩 전략을 구현하기 위해 다음 단계들을 순서대로 진행합니다.

<p>
   <img src="icon-1.svg" width="20" alt="첫 번째 단계"/> <a href="coroutines-tutorial-blocking-requests.md">블로킹 호출을 일시 중단 함수로 대체하기</a><br/>
   <img src="icon-2.svg" width="20" alt="두 번째 단계"/> <a href="coroutines-tutorial-concurrent-loading.md">아티클을 동시적으로 로드하기</a><br/>
   <img src="icon-3.svg" width="20" alt="세 번째 단계"/> <a href="coroutines-tutorial-cancel-coroutines.md">구조화된 동시성을 사용하여 동시 로딩 취소하기</a><br/>
   <img src="icon-4.svg" width="20" alt="네 번째 단계"/> <a href="coroutines-tutorial-loading-progress-with-flow.md">플로우로 로딩 진행률 표시하기</a><br/>
   <img src="icon-5.svg" width="20" alt="다섯 번째 단계"/> <a href="coroutines-tutorial-channelflow.md"><code>channelFlow()</code>로 값 동시 방출하기</a><br/>
   <img src="icon-6.svg" width="20" alt="여섯 번째 단계"/> <a href="coroutines-tutorial-exceptions.md">아티클 로드 중 발생하는 예외 처리하기</a><br/>
</p>

> 초보자에게 친숙한 비디오 강의를 찾고 있다면 Sebastian Aigner의 [Kotlin Coroutines: Full 4-Hour Course](https://www.youtube.com/watch?v=2kkvXR-J45E)를 시청해 보세요.
> 이 튜토리얼과 동일한 주제를 많이 다루며 동일한 예제 프로젝트를 사용합니다.
> 
{style="tip"}

## 시작하기 전에 {id="before-you-start"}

튜토리얼을 시작하기 전에 다음 사항들을 완료하세요.

1. [JetBrains Toolbox App](https://www.jetbrains.com/toolbox-app/)을 사용하여 최신 버전의 IntelliJ IDEA를 설치합니다. 또는 [독립 실행형 설치 프로그램](https://www.jetbrains.com/idea/download/)을 다운로드합니다.
2. [JDK 17 이상](https://www.oracle.com/java/technologies/downloads/)이 설치되어 있고 [Gradle용으로 구성](https://www.jetbrains.com/help/idea/gradle-jvm-selection.html)되어 있는지 확인합니다.
3. IntelliJ IDEA에서 **File | New | Get from Version Control**을 선택하여 다음 URL로 [프로젝트 템플릿](https://github.com/kotlin-hands-on/intro-coroutines-flows)을 클론합니다.

   ```text
   https://github.com/kotlin-hands-on/intro-coroutines-flows
   ```
  
4. 미완성 과제들이 포함된 `main` 브랜치를 체크아웃합니다.

### 프로젝트 살펴보기 {id="explore-the-project"}

`desktop-client/src/jvmMain/kotlin/org/example/articles/tasks` 디렉터리에는 튜토리얼 전반에 걸쳐 작업하게 될 과제 파일들이 포함되어 있습니다.
이 파일들 안에서 완료해야 할 `TODO()` 플레이스홀더를 확인할 수 있습니다.

![코루틴 및 플로우 튜토리얼 프로젝트 구조](coroutines-tutorial-project-structure.png){width="700"}

플로우 테스트 작성을 연습하고 싶다면 `desktop-client/src/jvmTest/kotlin/org/example/articles/exercises` 디렉터리에 있는 선택 과제를 확인해 보세요.

과제가 애플리케이션과 어떻게 연결되는지 이해하기 위해 다음 디렉터리와 모듈을 살펴볼 수 있으며, 튜토리얼 후반부에서 이 파일들 중 일부를 수정하게 됩니다.

`desktop-client` 모듈의 구성 요소:

* `src/jvmMain/kotlin/org/example/articles/ui`: 과제 함수들을 호출하는 **Compose UI 및 뷰 모델**
* `src/jvmMain/kotlin/org/example/articles/network`: 아티클과 댓글을 로드하기 위한 **블로킹 및 일시 중단 네트워크 클라이언트**
* `src/jvmTest/kotlin/org/example/articles/tasks`: 각 과제 이후에 참조되는 **튜토리얼 테스트**
* `src/jvmTest/kotlin/org/example/articles/data`: 테스트에서 사용되는 모의(mock) 서비스 및 예상 결과를 포함하는 **테스트 데이터**

프로젝트에는 다음 모듈도 포함되어 있습니다.

* `server` 모듈: 응답 지연 및 비정상 HTTP 응답을 시뮬레이션하는 **로컬 Ktor 서버**
* `shared` 모듈: 클라이언트와 서버가 공유하는 **아티클 데이터 및 로컬 서버 설정**

모든 과제의 완성된 코드는 [프로젝트 저장소](https://github.com/kotlin-hands-on/intro-coroutines-flows/tree/solutions)의 `solutions` 브랜치에서 확인할 수 있습니다.

### 애플리케이션 실행하기 {id="run-the-application"}

애플리케이션을 실행하기 전에 로컬 서버를 위해 `9020` 포트를 사용할 수 있는지 확인하세요.

1. IntelliJ IDEA에서 **Articles** 실행 구성을 선택하고 **Run** ![Run 아이콘](run-icon.png){width=20}{type="joined"}을 클릭합니다.

   ![`articles` 실행 구성을 선택하고 실행 클릭](run-articles-app.png){width="600"}

   또는 명령줄에서 다음 명령을 실행하여 애플리케이션을 시작할 수도 있습니다.

    ```bash
    ./gradlew :desktop-client:run
    ```

2. 로컬 서버가 시작될 때까지 기다립니다. 준비가 완료되면 아티클 로더 애플리케이션이 별도의 창으로 시작됩니다.

각 과제를 완료할 때마다 **Loading Mode** 메뉴에서 해당하는 옵션을 선택하여 구현한 기능이 어떻게 동작하는지 확인해 보세요.

![Loading Mode 메뉴가 있는 Articles 애플리케이션](articles-app.png){width="700"}

튜토리얼의 첫 번째 파트에서는 블로킹 네트워크 호출에 대해 알아보고, UI의 응답성을 유지하기 위해 이를 일시 중단 함수로 대체하는 방법을 배웁니다.

## 다음 단계 {id="next-step"}

<list id="tour-nav">
  <li>
    <a as="button" href="coroutines-tutorial-blocking-requests.md" mode="classic" icon="arrow-right" icon-position="right">시작하기</a>
  </li>
</list>