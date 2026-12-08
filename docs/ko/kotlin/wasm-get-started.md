[//]: # (title: Kotlin/Wasm 및 Compose Multiplatform 시작하기)

<web-summary>IntelliJ IDEA에서 Kotlin/Wasm 및 Compose Multiplatform을 사용하여 웹 앱을 생성 및 실행하고, 이를 빌드하여 웹사이트로 배포해 보세요.</web-summary>

이 튜토리얼에서는 IntelliJ IDEA에서 [](wasm-overview.md)과 함께 [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/) 앱을 실행하고, 웹사이트로 배포할 수 있는 아티팩트를 생성하는 방법을 살펴봅니다.

## 프로젝트 생성하기 {id="create-a-project"}

1. [Kotlin Multiplatform 개발 환경을 설정합니다](https://kotlinlang.org/docs/multiplatform/quickstart.html#set-up-the-environment).
2. IntelliJ IDEA에서 **File | New | Project**를 선택합니다.
3. 프로젝트 템플릿 목록에서 **Kotlin Multiplatform**을 선택합니다.

   > Kotlin Multiplatform IDE 플러그인을 사용하지 않는 경우, [KMP 웹 마법사](https://kmp.jetbrains.com/?web=true&webui=compose&includeTests=true)를 사용하여 동일한 프로젝트를 생성할 수 있습니다.
   >
   {style="tip"}

4. **New Project** 창에서 다음 필드를 지정합니다:

   * **Name:** WasmDemo
   * **Project ID:** wasm.project.demo

   > 이 튜토리얼에서는 일관성을 위해 Project ID로 `wasm.project.demo`를 사용합니다. 
   > 하지만 실제로는 `org.example`과 같이 평소 사용하는 그룹 ID를 유지하는 것을 권장합니다.
   > 여기에 입력한 값은 향후 프로젝트에서 기본값으로 제안됩니다.
   >
   {style="note"}

5. **Web** 타깃과 **Share UI** 탭을 선택합니다. 다른 옵션은 선택되지 않았는지 확인하세요.
6. **Create**를 클릭합니다.

   ![Kotlin Multiplatform 마법사](wasm-kmp-wizard.png){width=600}

## 애플리케이션 실행하기 {id="run-the-application"}

1. 프로젝트 로드가 완료되면 실행 구성 목록에서 **webApp [wasmJs]**를 선택하고 **Run**을 클릭합니다.

    ![웹에서 Compose Multiplatform 앱 실행](compose-run-web-light.png){width=300}
    
    웹 애플리케이션이 브라우저에서 자동으로 열립니다. 
    또는 빌드가 완료된 후 다음 URL을 직접 열 수도 있습니다:
    
    ```shell
       http://localhost:8080/
    ```
    
    `8080` 포트가 이미 사용 중인 경우 포트 번호가 다를 수 있습니다.
    실제 포트 번호는 Gradle 빌드 출력에서 확인할 수 있습니다.

2. **Click me!** 버튼을 클릭합니다. Compose Multiplatform 로고가 나타납니다:
    
    ![브라우저의 Compose 앱](wasm-composeapp-browser.png){width=600}

## 아티팩트 생성하기 {id="generate-artifacts"}

웹사이트에 배포할 프로젝트 아티팩트를 생성합니다:

1. **View** | **Tool Windows** | **Gradle**을 선택하여 **Gradle** 도구 창을 엽니다.
2. **WasmDemo** | **Tasks** | **kotlin browser**에서 **wasmJsBrowserDistribution** 태스크를 선택하고 실행합니다.

   > 태스크를 성공적으로 로드하려면 Gradle JVM으로 최소 Java 17 이상이 필요합니다.
   >
   {style="note"}

   ![Gradle 태스크 실행](wasm-gradle-task-window-compose.png){width=400}

   또는 `WasmDemo` 루트 디렉터리의 터미널에서 다음 명령을 실행할 수도 있습니다:

    ```bash
    ./gradlew wasmJsBrowserDistribution
    ```

태스크가 완료되면 `webApp/build/dist/wasmJs/productionExecutable` 디렉터리에서 생성된 아티팩트를 확인할 수 있습니다:

![아티팩트 디렉터리](wasm-composeapp-directory.png){width=400}

## 애플리케이션 배포하기 {id="publish-the-application"}

생성된 아티팩트를 사용하여 Kotlin/Wasm 애플리케이션을 배포하세요. 
선호하는 배포 방식을 선택하고 안내에 따르세요:

* [GitHub pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site#creating-your-site)
* [Cloudflare](https://developers.cloudflare.com/workers/)
* [Apache HTTP Server](https://httpd.apache.org/docs/2.4/getting-started.html)

사이트가 생성되면 브라우저를 열고 해당 플랫폼의 페이지 도메인으로 이동합니다. 예를 들어 GitHub Pages의 경우 다음과 같습니다:

   ![GitHub Pages로 이동](wasm-composeapp-github-clickme.png){width=600}

   축하합니다! 아티팩트 배포가 완료되었습니다.

## 다음 단계 {id="what-s-next"}

* [Compose Multiplatform을 사용하여 iOS와 Android 간에 UI를 공유하는 방법 알아보기](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html)
* 더 많은 Kotlin/Wasm 예제 살펴보기:

  * [KotlinConf 애플리케이션](https://github.com/JetBrains/kotlinconf-app)
  * [Compose 이미지 뷰어](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer)
  * [Node.js 예제](https://github.com/Kotlin/kotlin-wasm-nodejs-template)
  * [WASI 예제](https://github.com/Kotlin/kotlin-wasm-wasi-template)
  * [Compose 예제](https://github.com/Kotlin/kotlin-wasm-compose-template)

* Kotlin Slack의 Kotlin/Wasm 커뮤니티에 참여하기:

  <a href="https://slack-chats.kotlinlang.org/c/webassembly" as="button" mode="rock" icon="arrow-right" icon-position="right">Kotlin/Wasm 커뮤니티 참여하기</a>