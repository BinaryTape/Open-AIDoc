[//]: # (title: React와 Kotlin/JS로 웹 애플리케이션 구축하기 — 튜토리얼)

<no-index/>

이 튜토리얼에서는 Kotlin/JS와 [React](https://reactjs.org/) 프레임워크를 사용하여 브라우저 애플리케이션을 구축하는 방법을 설명합니다. 이 튜토리얼을 통해 다음을 배울 수 있습니다.

* 전형적인 React 애플리케이션 구축과 관련된 일반적인 작업 완료하기.
* 가독성을 해치지 않으면서 개념을 간결하고 일관되게 표현하는 데 [Kotlin의 DSL](type-safe-builders.md)을 활용하여 온전한 애플리케이션을 Kotlin만으로 완전히 작성하는 방법 살펴보기.
* 기성 npm 컴포넌트 사용법, 외부 라이브러리 활용법, 최종 애플리케이션 게시 방법 익히기.

최종 결과물은 콘퍼런스 발표 링크가 포함된 [KotlinConf](https://kotlinconf.com/) 행사 전용 _KotlinConf Explorer_ 웹 앱이 됩니다. 사용자는 한 페이지에서 모든 발표를 시청하고 시청 여부를 표시할 수 있습니다.

이 튜토리얼은 Kotlin에 대한 사전 지식과 HTML 및 CSS에 대한 기본적인 지식이 있다고 가정합니다. React의 기본 개념을 이해하고 있다면 일부 예제 코드를 이해하는 데 도움이 될 수 있지만, 필수는 아닙니다.

> 완성된 애플리케이션은 [여기](https://github.com/kotlin-hands-on/web-app-react-kotlin-js-gradle/tree/finished)에서 확인할 수 있습니다.
>
{style="note"}

## 시작하기 전에 {id="before-you-start"}

1. 최신 버전의 [IntelliJ IDEA](https://www.jetbrains.com/idea/download/)를 다운로드하여 설치합니다.
2. [프로젝트 템플릿](https://github.com/kotlin-hands-on/web-app-react-kotlin-js-gradle)을 복제(clone)하고 IntelliJ IDEA에서 엽니다. 이 템플릿에는 필요한 모든 구성 및 의존성이 포함된 기본 Kotlin Multiplatform Gradle 프로젝트가 포함되어 있습니다.

   * `build.gradle.kts` 파일의 의존성 및 태스크:
   
   ```kotlin
   kotlin {
       sourceSets {
           jsMain.dependencies {
               // React, React DOM + Wrappers
               implementation(enforcedPlatform("org.jetbrains.kotlin-wrappers:kotlin-wrappers-bom:2026.11.5"))
               implementation("org.jetbrains.kotlin-wrappers:kotlin-react")
               implementation("org.jetbrains.kotlin-wrappers:kotlin-react-dom")
   
               // Kotlin React Emotion (CSS)
               implementation("org.jetbrains.kotlin-wrappers:kotlin-emotion")
   
               // Video Player
               npm("react-player", "^2.12.0")
   
               // Share Buttons
               npm("react-share", "^4.4.1")
   
               // Coroutines & serialization
               implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesEapVersion%")
               implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:%serializationVersion%")
           }
       }
   }
   ```

   * 이 튜토리얼에서 사용할 JavaScript 코드를 삽입하기 위한 `src/jsMain/resources/index.html`의 HTML 템플릿 페이지:

   ```html
   <!doctype html>
   <html lang="en">
   <head>
       <meta charset="UTF-8">
       <title>Hello, Kotlin/JS!</title>
   </head>
   <body>
       <div id="root"></div>
       <script src="confexplorer.js"></script>
   </body>
   </html>
   ```
   {validate="false"}

   Kotlin/JS 프로젝트를 빌드하면 모든 코드와 의존성이 프로젝트 이름과 동일한 단일 JavaScript 파일인 `confexplorer.js`로 자동 번들링됩니다. 일반적인 [JavaScript 규칙](https://faqs.skillcrush.com/article/176-where-should-js-script-tags-be-linked-in-html-documents)에 따라, 브라우저가 스크립트 실행 전에 모든 페이지 요소를 로드할 수 있도록 body의 내용(`root` div 포함)이 먼저 로드됩니다.

* `src/jsMain/kotlin/Main.kt`의 코드 스니펫:

   ```kotlin
   import kotlinx.browser.document
   
   fun main() {
       document.bgColor = "red"
   }
   ```

### 개발 서버 실행 {id="run-the-development-server"}

기본적으로 Kotlin Multiplatform Gradle 플러그인은 임베디드 `webpack-dev-server` 지원을 제공하므로, 수동으로 서버를 설정하지 않고도 IDE에서 애플리케이션을 실행할 수 있습니다.

프로그램이 브라우저에서 성공적으로 실행되는지 테스트하려면, IntelliJ IDEA 내의 Gradle 도구 창에서 `run` 또는 `browserDevelopmentRun` 태스크(`other` 또는 `kotlin browser` 디렉터리에 위치)를 실행하여 개발 서버를 시작합니다.

![Gradle 태스크 목록](browser-development-run.png){width=700}

터미널에서 프로그램을 실행하려면 `./gradlew run`을 사용합니다.

프로젝트가 컴파일되고 번들링되면 브라우저 창에 빈 빨간색 페이지가 나타납니다.

![빈 빨간색 페이지](red-page.png){width=700}

### 핫 리로드(Hot reload) / 연속 모드 활성화 {id="enable-hot-reload-continuous-mode"}

변경 사항이 생길 때마다 프로젝트를 수동으로 컴파일하고 실행할 필요가 없도록 _[연속 컴파일(continuous compilation)](dev-server-continuous-compilation.md)_ 모드를 설정합니다. 계속 진행하기 전에 실행 중인 개발 서버 인스턴스를 모두 중지해야 합니다.

1. Gradle `run` 태스크를 처음 실행한 후 IntelliJ IDEA가 자동으로 생성한 실행 구성을 편집합니다.

   ![실행 구성 편집](edit-configurations-continuous.png){width=700}

2. **Run/Debug Configurations** 대화 상자에서 실행 구성 인수에 `--continuous` 옵션을 추가합니다.

   ![연속 모드 활성화](continuous-mode.png){width=700}

   변경 사항을 적용한 후 IntelliJ IDEA 내부의 **Run** 버튼을 사용하여 개발 서버를 다시 시작할 수 있습니다. 터미널에서 연속 Gradle 빌드를 실행하려면 `./gradlew run --continuous`를 대신 사용합니다.

3. 이 기능을 테스트하려면 Gradle 태스크가 실행 중인 상태에서 `Main.kt` 파일의 페이지 색상을 파란색으로 변경합니다.

   ```kotlin
   document.bgColor = "blue"
   ```

   그러면 프로젝트가 다시 컴파일되고, 새로고침 후 브라우저 페이지가 새로운 색상으로 표시됩니다.

개발 프로세스 동안 개발 서버를 연속 모드로 계속 실행해 둘 수 있습니다. 변경 사항을 적용할 때마다 페이지가 자동으로 다시 빌드되고 새로고침됩니다.

> 이 상태의 프로젝트는 `master` 브랜치 [여기](https://github.com/kotlin-hands-on/web-app-react-kotlin-js-gradle/tree/master)에서 확인할 수 있습니다.
>
{style="note"}

## 웹 앱 초안 만들기 {id="create-a-web-app-draft"}

### React로 첫 정적 페이지 추가 {id="add-the-first-static-page-with-react"}

앱에 간단한 메시지를 표시하려면 `Main.kt` 파일의 코드를 다음으로 바꿉니다.

```kotlin
import kotlinx.browser.document
import react.*
import emotion.react.css
import csstype.Position
import csstype.px
import react.dom.html.ReactHTML.h1
import react.dom.html.ReactHTML.h3
import react.dom.html.ReactHTML.div
import react.dom.html.ReactHTML.p
import react.dom.html.ReactHTML.img
import react.dom.client.createRoot
import kotlinx.serialization.Serializable

fun main() {
    val container = document.getElementById("root") ?: error("Couldn't find root container!")
    createRoot(container).render(Fragment.create {
        h1 {
            +"Hello, React+Kotlin/JS!"
        }
    })
}
```
{validate="false"}

* `render()` 함수는 [kotlin-react-dom](https://github.com/JetBrains/kotlin-wrappers/tree/master/kotlin-react-dom)이 [프래그먼트(fragment)](https://reactjs.org/docs/fragments.html) 내부의 첫 번째 HTML 요소를 `root` 요소로 렌더링하도록 지시합니다. 이 요소는 템플릿에 포함되어 있던 `src/jsMain/resources/index.html`에 정의된 컨테이너입니다.
* 내용은 `<h1>` 헤더이며, 타입 안전(typesafe) DSL을 사용하여 HTML을 렌더링합니다.
* `h1`은 람다 파라미터를 받는 함수입니다. 문자열 리터럴 앞에 `+` 기호를 추가하면 실제로 [연산자 오버로딩(operator overloading)](operator-overloading.md)을 사용하여 `unaryPlus()` 함수가 호출됩니다. 이 함수는 둘러싼 HTML 요소에 문자열을 추가합니다.

프로젝트가 다시 컴파일되면 브라우저에 다음과 같은 HTML 페이지가 표시됩니다.

![HTML 페이지 예시](hello-react-js.png){width=700}

### HTML을 Kotlin의 타입 안전 HTML DSL로 변환 {id="convert-html-to-kotlin-s-typesafe-html-dsl"}

React용 Kotlin [래퍼(wrappers)](https://github.com/JetBrains/kotlin-wrappers/blob/master/kotlin-react/README.md)에는 순수 Kotlin 코드로 HTML을 작성할 수 있게 해주는 [도메인 특화 언어(DSL)](type-safe-builders.md)가 함께 제공됩니다. 이러한 방식은 JavaScript의 [JSX](https://reactjs.org/docs/introducing-jsx.html)와 유사합니다. 그러나 마크업이 Kotlin으로 작성되므로 자동 완성과 타입 검사 등 정적 타입 언어의 모든 이점을 누릴 수 있습니다.

향후 웹 앱을 위한 기본 HTML 코드와 Kotlin의 타입 안전 변형 코드를 비교해 보세요.

<tabs>
<tab title="HTML">

```html
<h1>KotlinConf Explorer</h1>
<div>
    <h3>Videos to watch</h3>
    <p>John Doe: Building and breaking things</p>
    <p>Jane Smith: The development process</p>
    <p>Matt Miller: The Web 7.0</p>
    <h3>Videos watched</h3>
    <p>Tom Jerry: Mouseless development</p>
</div>
<div>
    <h3>John Doe: Building and breaking things</h3>
    <img src="https://via.placeholder.com/640x360.png?text=Video+Player+Placeholder">
</div>
```

</tab>
<tab title="Kotlin">

```kotlin
h1 {
    +"KotlinConf Explorer"
}
div {
    h3 {
        +"Videos to watch"
    }
    p {
        + "John Doe: Building and breaking things"
    }
    p {
        +"Jane Smith: The development process"
    }
    p {
        +"Matt Miller: The Web 7.0"
    }
    h3 {
        +"Videos watched"
    }
    p {
        +"Tom Jerry: Mouseless development"
    }
}
div {
    h3 {
        +"John Doe: Building and breaking things"
    }
    img {
       src = "https://via.placeholder.com/640x360.png?text=Video+Player+Placeholder"
    }
}
```

</tab>
</tabs>

Kotlin 코드를 복사하고 `main()` 함수 내부의 `Fragment.create()` 함수 호출을 업데이트하여 이전의 `h1` 태그를 대체합니다.

브라우저가 새로고침될 때까지 기다립니다. 페이지는 이제 다음과 같이 보일 것입니다.

![웹 앱 초안](website-draft.png){width=700}

### 마크업에서 Kotlin 구성을 사용하여 비디오 추가 {id="add-videos-using-kotlin-constructs-in-markup"}

이 DSL을 사용하여 Kotlin으로 HTML을 작성하면 몇 가지 장점이 있습니다. 루프, 조건문, 컬렉션, 문자열 템플릿과 같은 일반적인 Kotlin 구성을 사용하여 앱을 제어할 수 있습니다.

이제 하드코딩된 비디오 목록을 Kotlin 객체 목록으로 바꿀 수 있습니다.

1. `Main.kt`에서 모든 비디오 속성을 한곳에 보관할 `Video` [데이터 클래스(data class)](data-classes.md)를 만듭니다.

   ```kotlin
   data class Video(
       val id: Int,
       val title: String,
       val speaker: String,
       val videoUrl: String
   )
   ```

2. 시청하지 않은 비디오와 시청한 비디오를 위한 두 개의 목록을 각각 채웁니다. `Main.kt`의 파일 수준에 다음 선언을 추가합니다.

   ```kotlin
   val unwatchedVideos = listOf(
       Video(1, "Opening Keynote", "Andrey Breslav", "https://youtu.be/PsaFVLr8t4E"),
       Video(2, "Dissecting the stdlib", "Huyen Tue Dao", "https://youtu.be/Fzt_9I733Yg"),
       Video(3, "Kotlin and Spring Boot", "Nicolas Frankel", "https://youtu.be/pSiZVAeReeg")
   )
   
   val watchedVideos = listOf(
       Video(4, "Creating Internal DSLs in Kotlin", "Venkat Subramaniam", "https://youtu.be/JzTeAM8N1-o")
   )
   ```

3. 페이지에서 이러한 비디오를 사용하려면 시청하지 않은 `Video` 객체 컬렉션을 반복하는 Kotlin `for` 루프를 작성합니다. "Videos to watch" 아래의 세 개의 `p` 태그를 다음 스니펫으로 바꿉니다.

   ```kotlin
   for (video in unwatchedVideos) {
       p {
           +"${video.speaker}: ${video.title}"
       }
   }
   ```
   
4. 동일한 과정을 적용하여 "Videos watched" 뒤에 오는 단일 태그의 코드도 수정합니다.

   ```kotlin
   for (video in watchedVideos) {
       p {
           +"${video.speaker}: ${video.title}"
       }
   }
   ```

브라우저가 새로고침될 때까지 기다립니다. 레이아웃은 이전과 동일하게 유지되어야 합니다. 목록에 비디오를 몇 개 더 추가하여 루프가 정상적으로 작동하는지 확인할 수 있습니다.

### 타입 안전 CSS로 스타일 추가 {id="add-styles-with-typesafe-css"}

[Emotion](https://emotion.sh/docs/introduction) 라이브러리용 [kotlin-emotion](https://github.com/JetBrains/kotlin-wrappers/blob/master/kotlin-emotion/) 래퍼를 사용하면 JavaScript와 함께 HTML 바로 옆에서 CSS 속성(동적 속성 포함)을 지정할 수 있습니다. 개념상 [CSS-in-JS](https://reactjs.org/docs/faq-styling.html#what-is-css-in-js)와 유사하지만, Kotlin을 위한 것입니다. DSL을 사용하면 Kotlin 코드 구성을 사용하여 서식 규칙을 표현할 수 있다는 장점이 있습니다.

이 튜토리얼의 템플릿 프로젝트에는 `kotlin-emotion`을 사용하는 데 필요한 의존성이 이미 포함되어 있습니다.

```kotlin
dependencies {
    // ...
    // Kotlin React Emotion (CSS) (chapter 3)
    implementation("org.jetbrains.kotlin-wrappers:kotlin-emotion")
    // ...
}
```

`kotlin-emotion`을 사용하면 HTML 요소인 `div`와 `h3` 내부에 `css` 블록을 지정하여 스타일을 정의할 수 있습니다.

비디오 플레이어를 페이지의 오른쪽 상단 모서리로 이동하려면 CSS를 사용하고 비디오 플레이어의 코드(스니펫의 마지막 `div`)를 조정합니다.

```kotlin
div {
    css {
        position = Position.absolute
        top = 10.px
        right = 10.px
    }
    h3 {
        +"John Doe: Building and breaking things"
    }
    img {
        src = "https://via.placeholder.com/640x360.png?text=Video+Player+Placeholder"
    }
}
```

다른 스타일도 자유롭게 시험해 보세요. 예를 들어 `fontFamily`를 변경하거나 UI에 `color`를 추가할 수 있습니다.

## 앱 컴포넌트 설계 {id="design-app-components"}

React의 기본 빌딩 블록은 _[컴포넌트(components)](https://reactjs.org/docs/components-and-props.html)_라고 부릅니다. 컴포넌트 자체는 다른 더 작은 컴포넌트로 구성될 수도 있습니다. 컴포넌트를 결합하여 애플리케이션을 구축합니다. 컴포넌트가 일반적이고 재사용 가능하도록 구조화하면 코드나 로직을 중복하지 않고도 앱의 여러 부분에서 사용할 수 있습니다.

`render()` 함수의 내용은 일반적으로 기본 컴포넌트를 설명합니다. 애플리케이션의 현재 레이아웃은 다음과 같습니다.

![현재 레이아웃](current-layout.png){width=700}

애플리케이션을 개별 컴포넌트로 분해하면 각 컴포넌트가 자신의 책임을 처리하는 보다 구조화된 레이아웃을 얻을 수 있습니다.

![컴포넌트로 구조화된 레이아웃](structured-layout.png){width=700}

컴포넌트는 특정 기능을 캡슐화합니다. 컴포넌트를 사용하면 소스 코드가 짧아지고 읽고 이해하기가 더 쉬워집니다.

### 메인 컴포넌트 추가 {id="add-the-main-component"}

애플리케이션 구조 생성을 시작하려면 먼저 `root` 요소로 렌더링할 메인 컴포넌트인 `App`을 명시적으로 지정합니다.

1. `src/jsMain/kotlin` 폴더에 새 `App.kt` 파일을 만듭니다.
2. 이 파일 내에 다음 스니펫을 추가하고 `Main.kt`의 타입 안전 HTML을 옮겨옵니다.

   ```kotlin
   import kotlinx.coroutines.async
   import react.*
   import react.dom.*
   import kotlinx.browser.window
   import kotlinx.coroutines.*
   import kotlinx.serialization.decodeFromString
   import kotlinx.serialization.json.Json
   import emotion.react.css
   import csstype.Position
   import csstype.px
   import react.dom.html.ReactHTML.h1
   import react.dom.html.ReactHTML.h3
   import react.dom.html.ReactHTML.div
   import react.dom.html.ReactHTML.p
   import react.dom.html.ReactHTML.img
   
   val App = FC<Props> {
       // 첫 번째 h1 태그부터 시작하는 타입 안전 HTML이 여기에 들어갑니다!
   }
   ```
   
   `FC` 함수는 [함수 컴포넌트(function component)](https://reactjs.org/docs/components-and-props.html#function-and-class-components)를 생성합니다.

3. `Main.kt` 파일에서 `main()` 함수를 다음과 같이 업데이트합니다.

   ```kotlin
   fun main() {
       val container = document.getElementById("root") ?: error("Couldn't find root container!")
       createRoot(container).render(App.create())
   }
   ```

   이제 프로그램이 `App` 컴포넌트의 인스턴스를 생성하고 지정된 컨테이너에 렌더링합니다.

React 개념에 대한 자세한 내용은 [문서 및 가이드](https://reactjs.org/docs/hello-world.html#how-to-read-this-guide)를 참조하세요.

### 리스트 컴포넌트 추출 {id="extract-a-list-component"}

`watchedVideos`와 `unwatchedVideos` 목록은 각각 비디오 목록을 포함하고 있으므로, 단일 재사용 가능 컴포넌트를 만들고 목록에 표시되는 내용만 조정하는 것이 합리적입니다.

`VideoList` 컴포넌트는 `App` 컴포넌트와 동일한 패턴을 따릅니다. `FC` 빌더 함수를 사용하며, `unwatchedVideos` 목록의 코드를 포함합니다.

1. `src/jsMain/kotlin` 폴더에 새 `VideoList.kt` 파일을 생성하고 다음 코드를 추가합니다.

   ```kotlin
   import kotlinx.browser.window
   import react.*
   import react.dom.*
   import react.dom.html.ReactHTML.p
   
   val VideoList = FC<Props> {
       for (video in unwatchedVideos) {
           p {
               +"${video.speaker}: ${video.title}"
           }
       }
   }
   ```

2. `App.kt`에서 파라미터 없이 호출하여 `VideoList` 컴포넌트를 사용합니다.

   ```kotlin
   // . . .

   div {
       h3 {
           +"Videos to watch"
       }
       VideoList()
   
       h3 {
           +"Videos watched"
       }
       VideoList()
   }

   // . . .
   ```

   현재로서는 `App` 컴포넌트가 `VideoList` 컴포넌트에 표시되는 내용을 제어하지 못합니다. 하드코딩되어 있으므로 동일한 목록이 두 번 표시됩니다.

### 컴포넌트 간 데이터 전달을 위한 props 추가 {id="add-props-to-pass-data-between-components"}

`VideoList` 컴포넌트를 재사용할 것이므로 다양한 콘텐츠로 채울 수 있어야 합니다. 컴포넌트에 아이템 목록을 속성으로 전달하는 기능을 추가할 수 있습니다. React에서는 이러한 속성을 _props_라고 부릅니다. React에서 컴포넌트의 props가 변경되면 프레임워크가 자동으로 해당 컴포넌트를 다시 렌더링합니다.

`VideoList`의 경우 표시할 비디오 목록을 포함하는 prop이 필요합니다. `VideoList` 컴포넌트에 전달할 수 있는 모든 props를 담는 인터페이스를 정의합니다.

1. `VideoList.kt` 파일에 다음 정의를 추가합니다.

   ```kotlin
   external interface VideoListProps : Props {
       var videos: List<Video>
   }
   ```
   [external](js-interop.md#external-modifier) 수정자는 인터페이스의 구현이 외부에 제공됨을 컴파일러에 알려주므로, 선언으로부터 JavaScript 코드를 생성하지 않도록 합니다.

2. `FC` 블록에 파라미터로 전달되는 props를 사용하도록 `VideoList`의 클래스 정의를 수정합니다.

   ```kotlin
   val VideoList = FC<VideoListProps> { props ->
       for (video in props.videos) {
           p {
               key = video.id.toString()
               +"${video.speaker}: ${video.title}"
           }
       }
   }
   ```

   `key` 속성은 `props.videos`의 값이 변경될 때 React 렌더러가 수행할 작업을 파악하는 데 도움을 줍니다. 리액트는 key를 사용하여 목록의 어느 부분이 새로고침되어야 하고 어느 부분이 동일하게 유지되는지 결정합니다. 목록과 키에 대한 자세한 내용은 [React 가이드](https://reactjs.org/docs/lists-and-keys.html)에서 확인할 수 있습니다.

3. `App` 컴포넌트에서 자식 컴포넌트가 올바른 속성으로 인스턴스화되었는지 확인합니다. `App.kt`에서 `h3` 요소 아래의 두 루프를 `unwatchedVideos` 및 `watchedVideos` 속성과 함께 `VideoList`를 호출하도록 변경합니다. Kotlin DSL에서는 `VideoList` 컴포넌트에 속한 블록 내부에서 이를 할당합니다.

   ```kotlin
   h3 {
       +"Videos to watch"
   }
   VideoList {
       videos = unwatchedVideos
   }
   h3 {
       +"Videos watched"
   }
   VideoList {
       videos = watchedVideos
   }
   ```

새로고침 후 브라우저를 확인하면 목록이 올바르게 렌더링되는 것을 볼 수 있습니다.

### 리스트 대화형(Interactive)으로 만들기 {id="make-the-list-interactive"}

먼저, 사용자가 목록 항목을 클릭할 때 팝업되는 알림 메시지를 추가합니다. `VideoList.kt`에서 현재 비디오 정보가 담긴 알림을 트리거하는 `onClick` 핸들러 함수를 추가합니다.

```kotlin
// . . .

p {
    key = video.id.toString()
    onClick = {
        window.alert("Clicked $video!")
    }
    +"${video.speaker}: ${video.title}"
}

// . . .
```

브라우저 창에서 목록 항목 중 하나를 클릭하면 다음과 같은 알림 창에 비디오 정보가 표시됩니다.

![브라우저 알림 창](alert-window.png){width=700}

> `onClick` 함수를 람다로 직접 정의하는 것은 간결하며 프로토타이핑에 매우 유용합니다. 그러나 Kotlin/JS에서 동등성(equality)이 [현재 작동하는 방식](https://youtrack.jetbrains.com/issue/KT-15101)으로 인해 성능 관점에서는 클릭 핸들러를 전달하는 가장 최적화된 방법이 아닙니다. 렌더링 성능을 최적화하려면 함수를 변수에 저장한 후 전달하는 것을 고려하세요.
>
{style="tip"}

### 값을 유지하기 위한 상태(State) 추가 {id="add-state-to-keep-values"}

단순히 사용자에게 알림을 표시하는 대신, 선택한 비디오를 ▶ 삼각형으로 강조 표시하는 기능을 추가할 수 있습니다. 이를 위해 이 컴포넌트에 한정된 _상태(state)_를 도입합니다.

상태는 React의 핵심 개념 중 하나입니다. 모던 React(소위 _Hooks API_를 사용함)에서는 [`useState` 훅](https://reactjs.org/docs/hooks-state.html)을 사용하여 상태를 표현합니다.

1. `VideoList` 선언 상단에 다음 코드를 추가합니다.

   ```kotlin
   val VideoList = FC<VideoListProps> { props ->
       var selectedVideo: Video? by useState(null)

   // . . .
   ```
   {validate="false"}

   * `VideoList` 함수형 컴포넌트는 상태(현재 함수 호출과 무관한 값)를 유지합니다. 상태는 널 허용(nullable)이며 `Video?` 타입을 갖습니다. 기본값은 `null`입니다.
   * React의 `useState()` 함수는 함수가 여러 번 호출되는 동안에도 프레임워크가 상태를 추적하도록 지시합니다. 예를 들어 기본값을 지정하더라도 React는 처음에만 기본값이 할당되도록 보장합니다. 상태가 변경되면 컴포넌트는 새 상태를 기반으로 다시 렌더링됩니다.
   * `by` 키워드는 `useState()`가 [위임된 프로퍼티(delegated property)](delegated-properties.md) 역할을 함을 나타냅니다. 다른 변수와 마찬가지로 값을 읽고 쓸 수 있습니다. `useState()` 이면의 구현체가 상태를 동작시키는 데 필요한 메커니즘을 처리합니다.

   State Hook에 대해 자세히 알아보려면 [React 공식 문서](https://reactjs.org/docs/hooks-state.html)를 확인하세요.

2. `VideoList` 컴포넌트의 `onClick` 핸들러와 텍스트를 다음과 같이 변경합니다.

   ```kotlin
   val VideoList = FC<VideoListProps> { props ->
       var selectedVideo: Video? by useState(null)
       for (video in props.videos) {
           p {
               key = video.id.toString()
               onClick = {
                   selectedVideo = video
               }
               if (video == selectedVideo) {
                   +"▶ "
               }
               +"${video.speaker}: ${video.title}"
           }
       }
   }
   ```

   * 사용자가 비디오를 클릭하면 해당 값이 `selectedVideo` 변수에 할당됩니다.
   * 선택된 목록 항목이 렌더링될 때 앞에 삼각형이 추가됩니다.

상태 관리에 대한 자세한 내용은 [React FAQ](https://reactjs.org/docs/faq-state.html)에서 확인할 수 있습니다.

브라우저를 확인하고 목록의 항목을 클릭하여 모든 것이 올바르게 작동하는지 확인하세요.

## 컴포넌트 합성 {id="compose-components"}

현재 두 개의 비디오 목록은 독립적으로 작동하므로, 각 목록이 선택된 비디오를 따로 추적합니다. 플레이어가 하나뿐임에도 불구하고 사용자는 시청하지 않은 목록과 시청한 목록에서 각각 비디오를 하나씩 총 두 개를 선택할 수 있습니다.

![두 목록에서 비디오가 동시에 선택됨](two-videos-select.png){width=700}

한 목록은 자기 자신 내부와 형제 목록 내부 모두에서 어떤 비디오가 선택되었는지 추적할 수 없습니다. 그 이유는 선택된 비디오가 _목록_ 상태가 아니라 _애플리케이션_ 상태의 일부이기 때문입니다. 즉, 개별 컴포넌트 밖으로 상태를 _끌어올려야(lift)_ 합니다.

### 상태 끌어올리기(Lifting state) {id="lift-state"}

React는 props가 부모 컴포넌트에서 자식 컴포넌트로만 전달될 수 있도록 보장합니다. 이를 통해 컴포넌트들이 서로 강하게 결합되는 것을 방지합니다.

컴포넌트가 형제 컴포넌트의 상태를 변경하려면 부모를 통해 변경해야 합니다. 그 시점에서 상태는 더 이상 자식 컴포넌트에 속하지 않고 전체를 아우르는 부모 컴포넌트에 속하게 됩니다.

컴포넌트에서 부모 컴포넌트로 상태를 이동하는 프로세스를 _상태 끌어올리기(lifting state)_라고 합니다. 앱의 경우 `App` 컴포넌트에 `currentVideo`를 상태로 추가합니다.

1. `App.kt`에서 `App` 컴포넌트 정의 상단에 다음 코드를 추가합니다.

   ```kotlin
   val App = FC<Props> {
       var currentVideo: Video? by useState(null)
   
       // . . .
   }
   ```

   `VideoList` 컴포넌트는 더 이상 상태를 추적할 필요가 없습니다. 대신 현재 비디오를 prop으로 받게 됩니다.

2. `VideoList.kt`에서 `useState()` 호출을 제거합니다.
3. `VideoList` 컴포넌트가 선택된 비디오를 prop으로 받을 수 있도록 준비합니다. 이를 위해 `selectedVideo`를 포함하도록 `VideoListProps` 인터페이스를 확장합니다.

   ```kotlin
   external interface VideoListProps : Props {
       var videos: List<Video>
       var selectedVideo: Video?
   }
   ```

4. 삼각형 표시 조건을 `state` 대신 `props`를 사용하도록 변경합니다.

   ```kotlin
   if (video == props.selectedVideo) {
       +"▶ "
   }
   ```

### 핸들러 전달 {id="pass-handlers"}

현재로서는 prop에 값을 직접 할당할 수 있는 방법이 없으므로, 지금 설정된 방식대로는 `onClick` 함수가 작동하지 않습니다. 부모 컴포넌트의 상태를 변경하려면 상태를 한 번 더 끌어올려야 합니다.

React에서 상태는 항상 부모에서 자식으로 흐릅니다. 따라서 자식 컴포넌트 중 하나에서 _애플리케이션_ 상태를 변경하려면 사용자 인터랙션을 처리하는 로직을 부모 컴포넌트로 옮긴 다음, 해당 로직을 prop으로 전달해야 합니다. Kotlin에서는 변수가 [함수 타입](lambdas.md#function-types)을 가질 수 있음을 기억하세요.

1. `Video`를 받아 `Unit`을 반환하는 함수인 `onSelectVideo` 변수를 포함하도록 `VideoListProps` 인터페이스를 다시 확장합니다.

   ```kotlin
   external interface VideoListProps : Props {
       // ...
       var onSelectVideo: (Video) -> Unit
   }
   ```

2. `VideoList` 컴포넌트의 `onClick` 핸들러에서 새로운 prop을 사용합니다.

   ```kotlin
   onClick = {
       props.onSelectVideo(video)
   }
   ```
   
   이제 `VideoList` 컴포넌트에서 `selectedVideo` 변수를 삭제할 수 있습니다.

3. `App` 컴포넌트로 돌아가서 두 비디오 목록 각각에 `selectedVideo`와 `onSelectVideo` 핸들러를 전달합니다.

   ```kotlin
   VideoList {
       videos = unwatchedVideos // 및 각각 watchedVideos
       selectedVideo = currentVideo
       onSelectVideo = { video ->
           currentVideo = video
       }
   }
   ```

4. 시청한 비디오 목록에 대해서도 이전 단계를 반복합니다.

브라우저로 돌아가 비디오를 선택할 때 중복 없이 두 목록 사이에서 선택 항목이 올바르게 전환되는지 확인합니다.

## 더 많은 컴포넌트 추가 {id="add-more-components"}

### 비디오 플레이어 컴포넌트 추출 {id="extract-the-video-player-component"}

이제 현재 플레이스홀더 이미지로 되어 있는 비디오 플레이어를 독립된 또 다른 컴포넌트로 만들 수 있습니다. 비디오 플레이어는 발표 제목, 발표자, 비디오 링크를 알아야 합니다. 이 정보는 이미 각 `Video` 객체에 포함되어 있으므로, 이를 prop으로 전달하여 해당 속성에 접근할 수 있습니다.

1. 새 `VideoPlayer.kt` 파일을 생성하고 `VideoPlayer` 컴포넌트에 대한 다음 구현을 추가합니다.

   ```kotlin
   import csstype.*
   import react.*
   import emotion.react.css
   import react.dom.html.ReactHTML.button
   import react.dom.html.ReactHTML.div
   import react.dom.html.ReactHTML.h3
   import react.dom.html.ReactHTML.img
   
   external interface VideoPlayerProps : Props {
       var video: Video
   }
   
   val VideoPlayer = FC<VideoPlayerProps> { props ->
       div {
           css {
               position = Position.absolute
               top = 10.px
               right = 10.px
           }
           h3 {
               +"${props.video.speaker}: ${props.video.title}"
           }
           img {
               src = "https://via.placeholder.com/640x360.png?text=Video+Player+Placeholder"              
           }
       }
   }
   ```

2. `VideoPlayerProps` 인터페이스가 `VideoPlayer` 컴포넌트에 널을 허용하지 않는 `Video`를 요구하므로, `App` 컴포넌트에서 이를 적절히 처리해야 합니다.

   `App.kt`에서 비디오 플레이어에 대한 이전 `div` 스니펫을 다음으로 바꿉니다.

   ```kotlin
   currentVideo?.let { curr ->
       VideoPlayer {
           video = curr
       }
   }
   ```

   [`let` 영역 함수(scope function)](scope-functions.md#let)를 사용하면 `state.currentVideo`가 null이 아닐 때만 `VideoPlayer` 컴포넌트가 추가되도록 보장할 수 있습니다.

이제 목록에서 항목을 클릭하면 비디오 플레이어가 나타나고 클릭한 항목의 정보가 채워집니다.

### 버튼 추가 및 연결 {id="add-a-button-and-wire-it"}

사용자가 비디오를 시청함 또는 시청하지 않음으로 표시하고 두 목록 사이를 이동할 수 있도록 `VideoPlayer` 컴포넌트에 버튼을 추가합니다.

이 버튼은 비디오를 서로 다른 두 목록 사이에서 이동시키므로, 상태 변경을 처리하는 로직을 `VideoPlayer` 밖으로 _끌어올려_ 부모로부터 prop으로 전달받아야 합니다. 버튼은 비디오가 시청되었는지 여부에 따라 다르게 보여야 합니다. 이 정보 역시 prop으로 전달해야 합니다.

1. `VideoPlayer.kt`의 `VideoPlayerProps` 인터페이스를 확장하여 두 경우에 대한 프로퍼티를 포함합니다.

   ```kotlin
   external interface VideoPlayerProps : Props {
       var video: Video
       var onWatchedButtonPressed: (Video) -> Unit
       var unwatchedVideo: Boolean
   }
   ```

2. 이제 실제 컴포넌트에 버튼을 추가할 수 있습니다. `VideoPlayer` 컴포넌트의 본문 내부, `h3`과 `img` 태그 사이에 다음 스니펫을 복사합니다.

   ```kotlin
   button {
       css {
           display = Display.block
           backgroundColor = if (props.unwatchedVideo) NamedColor.lightgreen else NamedColor.red
       }
       onClick = {
           props.onWatchedButtonPressed(props.video)
       }
       if (props.unwatchedVideo) {
           +"Mark as watched"
       } else {
           +"Mark as unwatched"
       }
   }
   ```

   스타일을 동적으로 변경할 수 있게 해주는 Kotlin CSS DSL을 활용하여 기본적인 Kotlin `if` 표현식으로 버튼의 색상을 변경할 수 있습니다.

### 비디오 목록을 애플리케이션 상태로 이동 {id="move-video-lists-to-the-application-state"}

이제 `App` 컴포넌트에서 `VideoPlayer`를 사용하는 부분을 수정할 차례입니다. 버튼을 클릭하면 비디오가 시청하지 않은 목록에서 시청한 목록으로 이동하거나 그 반대로 이동해야 합니다. 이제 이러한 목록이 실제로 변경될 수 있으므로 애플리케이션 상태로 이동합니다.

1. `App.kt`에서 `useState()`를 호출하는 다음 프로퍼티들을 `App` 컴포넌트의 상단에 추가합니다.

   ```kotlin
   val App = FC<Props> {
       var currentVideo: Video? by useState(null)
       var unwatchedVideos: List<Video> by useState(listOf(
           Video(1, "Opening Keynote", "Andrey Breslav", "https://youtu.be/PsaFVLr8t4E"),
           Video(2, "Dissecting the stdlib", "Huyen Tue Dao", "https://youtu.be/Fzt_9I733Yg"),
           Video(3, "Kotlin and Spring Boot", "Nicolas Frankel", "https://youtu.be/pSiZVAeReeg")
       ))
       var watchedVideos: List<Video> by useState(listOf(
           Video(4, "Creating Internal DSLs in Kotlin", "Venkat Subramaniam", "https://youtu.be/JzTeAM8N1-o")
       ))

       // . . .
   }
   ```

2. 모든 데모 데이터가 `watchedVideos`와 `unwatchedVideos`의 기본값에 직접 포함되었으므로 파일 수준의 선언은 더 이상 필요하지 않습니다. `Main.kt`에서 `watchedVideos` 및 `unwatchedVideos`에 대한 선언을 삭제합니다.
3. 비디오 플레이어에 해당하는 `App` 컴포넌트의 `VideoPlayer` 호출부를 다음과 같이 변경합니다.

   ```kotlin
   VideoPlayer {
       video = curr
       unwatchedVideo = curr in unwatchedVideos
       onWatchedButtonPressed = {
           if (video in unwatchedVideos) {
               unwatchedVideos = unwatchedVideos - video
               watchedVideos = watchedVideos + video
           } else {
               watchedVideos = watchedVideos - video
               unwatchedVideos = unwatchedVideos + video
           }
       }
   }
   ```

브라우저로 돌아가 비디오를 선택하고 버튼을 몇 번 눌러봅니다. 비디오가 두 목록 사이를 이동하게 됩니다.

## npm 패키지 사용 {id="use-packages-from-npm"}

앱을 실용적으로 만들려면 실제로 비디오를 재생하는 비디오 플레이어와 사람들이 콘텐츠를 공유할 수 있도록 돕는 버튼이 필요합니다.

React에는 이러한 기능을 직접 구축하는 대신 사용할 수 있는 풍부한 기성 컴포넌트 생태계가 있습니다.

### 비디오 플레이어 컴포넌트 추가 {id="add-the-video-player-component"}

플레이스홀더 비디오 컴포넌트를 실제 YouTube 플레이어로 대체하기 위해 npm의 `react-player` 패키지를 사용합니다. 이 패키지는 비디오를 재생할 수 있으며 플레이어의 외관을 제어할 수 있도록 해줍니다.

컴포넌트 문서 및 API 설명은 GitHub의 [README](https://www.npmjs.com/package/react-player)를 참조하세요.

1. `build.gradle.kts` 파일을 확인합니다. `react-player` 패키지가 이미 포함되어 있어야 합니다.

   ```kotlin
   kotlin {
       sourceSets {
           jsMain.dependencies {
               // ...
               // Video Player
               npm("react-player", "^2.12.0")
               // ...
           }
       }
   }
   ```

   보시다시피, 해당 소스 세트의 `dependencies` 블록에서 `npm()` 함수를 사용하여 Kotlin/JS 프로젝트에 npm 의존성을 추가할 수 있습니다. 그런 다음 Gradle 플러그인이 이러한 의존성을 다운로드하고 설치하는 작업을 알아서 처리합니다. 이를 위해 자체 번들된 [Yarn](https://yarnpkg.com/) 패키지 관리자 설치본을 사용합니다.

2. React 애플리케이션 내부에서 JavaScript 패키지를 사용하려면, [외부 선언(external declarations)](js-interop.md)을 제공하여 Kotlin 컴파일러에 무엇을 기대해야 하는지 알려주어야 합니다.

   새 `ReactYouTube.kt` 파일을 생성하고 다음 내용을 추가합니다.

   ```kotlin
   @file:JsModule("react-player")
   @file:JsNonModule
   
   import react.*
   
   @JsName("default")
   external val ReactPlayer: ComponentClass<dynamic>
   ```

   컴파일러가 `ReactPlayer`와 같은 외부 선언을 발견하면 해당 클래스의 구현이 의존성에 의해 제공된다고 가정하고 코드를 생성하지 않습니다.

   마지막 두 줄은 JavaScript의 `require("react-player").default;` import 구문과 동일합니다. 컴파일러에 컴포넌트가 런타임에 `ComponentClass<dynamic>`을 따를 것임을 확신한다고 알려줍니다.

하지만 이 구성에서는 `ReactPlayer`가 허용하는 props의 제네릭 타입이 `dynamic`으로 설정되어 있습니다. 즉, 런타임에 오류가 발생할 위험을 감수하고 컴파일러가 모든 코드를 허용한다는 의미입니다.

더 나은 대안은 이 외부 컴포넌트의 props에 속하는 프로퍼티의 종류를 명시하는 `external interface`를 생성하는 것입니다. 컴포넌트의 [README](https://www.npmjs.com/package/react-player)에서 props 인터페이스에 대해 알아볼 수 있습니다. 이 경우 `url` 및 `controls` props를 사용합니다.

1. `dynamic`을 external interface로 대체하여 `ReactYouTube.kt`의 내용을 수정합니다.

   ```kotlin
   @file:JsModule("react-player")
   @file:JsNonModule
   
   import react.*
   
   @JsName("default")
   external val ReactPlayer: ComponentClass<ReactPlayerProps>
   
   external interface ReactPlayerProps : Props {
       var url: String
       var controls: Boolean
   }
   ```

2. 이제 새로운 `ReactPlayer`를 사용하여 `VideoPlayer` 컴포넌트의 회색 플레이스홀더 직사각형을 대체할 수 있습니다. `VideoPlayer.kt`에서 `img` 태그를 다음 스니펫으로 바꿉니다.

   ```kotlin
   ReactPlayer {
       url = props.video.videoUrl
       controls = true
   }
   ```

### 소셜 공유 버튼 추가 {id="add-social-share-buttons"}

애플리케이션의 콘텐츠를 공유하는 쉬운 방법은 메신저와 이메일을 위한 소셜 공유 버튼을 두는 것입니다. 이를 위해 [react-share](https://github.com/nygardk/react-share/blob/master/README.md)와 같은 기성 React 컴포넌트를 사용할 수도 있습니다.

1. `build.gradle.kts` 파일을 확인합니다. 이 npm 라이브러리가 이미 포함되어 있어야 합니다.

   ```kotlin
   kotlin {
       sourceSets {
           jsMain.dependencies {
               // ...
               // Share Buttons
               npm("react-share", "^4.4.1")
               // ...
           }
       }
   }
   ```

2. Kotlin에서 `react-share`를 사용하려면 기본적인 외부 선언을 더 작성해야 합니다. [GitHub 예제](https://github.com/nygardk/react-share/blob/master/demo/Demo.tsx#L61)를 보면 공유 버튼이 예를 들어 `EmailShareButton`과 `EmailIcon`이라는 두 개의 React 컴포넌트로 구성되어 있음을 알 수 있습니다. 서로 다른 종류의 공유 버튼과 아이콘은 모두 동일한 종류의 인터페이스를 가집니다. 비디오 플레이어에서 했던 것과 같은 방식으로 각 컴포넌트에 대한 외부 선언을 생성합니다.

   새 `ReactShare.kt` 파일에 다음 코드를 추가합니다.

   ```kotlin
   @file:JsModule("react-share")
   @file:JsNonModule
   
   import react.ComponentClass
   import react.Props
   
   @JsName("EmailIcon")
   external val EmailIcon: ComponentClass<IconProps>
   
   @JsName("EmailShareButton")
   external val EmailShareButton: ComponentClass<ShareButtonProps>
   
   @JsName("TelegramIcon")
   external val TelegramIcon: ComponentClass<IconProps>
   
   @JsName("TelegramShareButton")
   external val TelegramShareButton: ComponentClass<ShareButtonProps>
   
   external interface ShareButtonProps : Props {
       var url: String
   }
   
   external interface IconProps : Props {
       var size: Int
       var round: Boolean
   }
   ```

3. 애플리케이션의 사용자 인터페이스에 새 컴포넌트를 추가합니다. `VideoPlayer.kt`에서 `ReactPlayer` 사용 바로 위에 있는 `div`에 두 개의 공유 버튼을 추가합니다.

   ```kotlin
   // . . .

   div {
       css {
            position = Position.absolute
            top = 10.px
            right = 10.px
        }
       EmailShareButton {
           url = props.video.videoUrl
           EmailIcon {
               size = 32
               round = true
           }
       }
       TelegramShareButton {
           url = props.video.videoUrl
           TelegramIcon {
               size = 32
               round = true
           }
       }
   }

   // . . .
   ```

이제 브라우저를 확인하여 버튼이 실제로 작동하는지 확인할 수 있습니다. 버튼을 클릭하면 비디오 URL이 포함된 _공유 창_이 나타나야 합니다. 버튼이 표시되지 않거나 작동하지 않는 경우 광고 및 소셜 미디어 차단 프로그램을 비활성화해야 할 수도 있습니다.

![공유 창](social-buttons.png){width=700}

[react-share](https://github.com/nygardk/react-share/blob/master/README.md#features)에서 제공하는 다른 소셜 네트워크용 공유 버튼으로 이 단계를 자유롭게 반복해 보세요.

## 외부 REST API 사용 {id="use-an-external-rest-api"}

이제 앱의 하드코딩된 데모 데이터를 REST API의 실제 데이터로 대체할 수 있습니다.

이 튜토리얼을 위해 [작은 API](https://my-json-server.typicode.com/kotlin-hands-on/kotlinconf-json/videos/1)가 준비되어 있습니다. 이 API는 단일 엔드포인트인 `videos`만 제공하며 목록의 요소에 접근하기 위해 숫자 파라미터를 받습니다. 브라우저로 API를 방문하면 API에서 반환된 객체가 `Video` 객체와 동일한 구조를 가지고 있음을 확인할 수 있습니다.

### Kotlin에서 JS 기능 사용 {id="use-js-functionality-from-kotlin"}

브라우저에는 이미 매우 다양한 [Web API](https://developer.mozilla.org/en-US/docs/Web/API)가 내장되어 있습니다. Kotlin/JS에는 이러한 API에 대한 래퍼가 기본 제공되므로 Kotlin/JS에서도 사용할 수 있습니다. 한 가지 예로 HTTP 요청을 수행하는 데 사용되는 [fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API)가 있습니다.

첫 번째 잠재적 문제는 `fetch()`와 같은 브라우저 API가 논블로킹(non-blocking) 작업을 수행하기 위해 [콜백(callbacks)](https://developer.mozilla.org/en-US/docs/Glossary/Callback_function)을 사용한다는 점입니다. 여러 콜백을 차례대로 실행해야 할 때는 콜백이 중첩되어야 합니다. 자연스럽게 코드는 점점 더 깊게 들여쓰기되고 여러 기능 조각이 서로 겹겹이 쌓여 가독성이 떨어집니다.

이를 해결하기 위해 이러한 기능에 훨씬 더 나은 접근 방식인 Kotlin의 코루틴을 사용할 수 있습니다.

두 번째 문제는 JavaScript의 동적 타입 특성에서 비롯됩니다. 외부 API에서 반환되는 데이터의 타입에 대한 보장이 없습니다. 이를 해결하기 위해 `kotlinx.serialization` 라이브러리를 사용할 수 있습니다.

`build.gradle.kts` 파일을 확인합니다. 관련 스니펫이 이미 존재해야 합니다.

```kotlin
dependencies {
    // . . .

    // Coroutines & serialization
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesEapVersion%")
}
```

### 직렬화(Serialization) 추가 {id="add-serialization"}

외부 API를 호출하면 Kotlin 객체로 변환해야 작업할 수 있는 JSON 형식의 텍스트를 받게 됩니다.

[`kotlinx.serialization`](https://github.com/Kotlin/kotlinx.serialization)은 JSON 문자열에서 Kotlin 객체로의 이러한 변환 작업을 작성할 수 있게 해주는 라이브러리입니다.

1. `build.gradle.kts` 파일을 확인합니다. 해당 스니펫이 이미 존재해야 합니다.

   ```kotlin
   plugins {
       // . . .
       kotlin("plugin.serialization") version "%kotlinVersion%"
   }
   
   dependencies {
       // . . .

       // Serialization
       implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:%serializationVersion%")
   }
   ```

2. 첫 번째 비디오를 가져오기 위한 준비 단계로, 직렬화 라이브러리에 `Video` 클래스에 대해 알려주어야 합니다. `Main.kt`에서 해당 정의에 `@Serializable` 어노테이션을 추가합니다.

   ```kotlin
   @Serializable
   data class Video(
       val id: Int,
       val title: String,
       val speaker: String,
       val videoUrl: String
   )
   ```

### 비디오 가져오기 {id="fetch-videos"}

API에서 비디오를 가져오려면 `App.kt`(또는 새 파일)에 다음 함수를 추가합니다.

```kotlin
suspend fun fetchVideo(id: Int): Video {
    val response = window
        .fetch("https://my-json-server.typicode.com/kotlin-hands-on/kotlinconf-json/videos/$id")
        .await()
        .text()
        .await()
    return Json.decodeFromString(response)
}
```

* _일시 중단 함수(Suspending function)_인 `fetch()`는 API에서 주어진 `id`를 가진 비디오를 가져옵니다. 이 응답은 시간이 다소 걸릴 수 있으므로 결과를 `await()`합니다. 다음으로 콜백을 사용하는 `text()`가 응답에서 본문을 읽습니다. 그런 다음 완료될 때까지 `await()`합니다.
* 함수의 값을 반환하기 전에 이를 `kotlinx.coroutines`의 함수인 `Json.decodeFromString`에 전달합니다. 이 함수는 요청으로부터 수신한 JSON 텍스트를 적절한 필드를 가진 Kotlin 객체로 변환합니다.
* `window.fetch` 함수 호출은 `Promise` 객체를 반환합니다. 일반적으로 `Promise`가 처리(resolve)되어 결과를 사용할 수 있을 때 호출되는 콜백 핸들러를 정의해야 합니다. 그러나 코루틴을 사용하면 이러한 프라미스를 `await()`할 수 있습니다. `await()`와 같은 함수가 호출될 때마다 메서드는 실행을 중단(일시 중단)합니다. `Promise`가 처리되면 실행이 다시 재개됩니다.

사용자에게 비디오 목록을 제공하기 위해 위와 동일한 API에서 25개의 비디오를 가져오는 `fetchVideos()` 함수를 정의합니다. 모든 요청을 동시에 실행하기 위해 Kotlin 코루틴에서 제공하는 [`async`](https://kotlin.github.io/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/async.html) 기능을 사용합니다.

1. `App.kt`에 다음 구현을 추가합니다.

   ```kotlin
   suspend fun fetchVideos(): List<Video> = coroutineScope {
       (1..25).map { id ->
           async {
               fetchVideo(id)
           }
       }.awaitAll()
   }
   ```

   [구조화된 동시성(structured concurrency)](https://kotlinlang.org/docs/coroutines-basics.html#structured-concurrency) 원칙에 따라 구현은 `coroutineScope`로 감싸집니다. 그런 다음 25개의 비동기 태스크(요청당 하나)를 시작하고 모든 태스크가 완료될 때까지 기다릴 수 있습니다.

2. 이제 애플리케이션에 데이터를 추가할 수 있습니다. `mainScope` 정의를 추가하고, `App` 컴포넌트가 다음 스니펫으로 시작하도록 수정합니다. 데모 값을 `emptyLists` 인스턴스로 바꾸는 것도 잊지 마세요.

   ```kotlin
   val mainScope = MainScope()
   
   val App = FC<Props> {
       var currentVideo: Video? by useState(null)
       var unwatchedVideos: List<Video> by useState(emptyList())
       var watchedVideos: List<Video> by useState(emptyList())
   
       useEffectOnce {
           mainScope.launch {
               unwatchedVideos = fetchVideos()
           }
       }

   // . . .
   ```
   {validate="false"}

   * [`MainScope()`](https://kotlin.github.io/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-main-scope.html)는 Kotlin의 구조화된 동시성 모델의 일부이며 비동기 작업이 실행될 스코프를 생성합니다.
   * `useEffectOnce`는 또 다른 React _훅_입니다(구체적으로는 [useEffect](https://reactjs.org/docs/hooks-effect.html) 훅의 단순화된 버전입니다). 이는 컴포넌트가 _부수 효과(side effect)_를 수행함을 나타냅니다. 단순히 자신을 렌더링하는 것뿐만 아니라 네트워크 통신도 수행합니다.

브라우저를 확인하세요. 애플리케이션에 실제 데이터가 표시되어야 합니다.

![API에서 가져온 데이터](website-api-data.png){width=700}

페이지를 로드할 때의 동작:

* `App` 컴포넌트의 코드가 호출됩니다. 그러면 `useEffectOnce` 블록의 코드가 시작됩니다.
* `App` 컴포넌트는 시청한 비디오와 시청하지 않은 비디오에 대해 빈 목록으로 렌더링됩니다.
* API 요청이 완료되면 `useEffectOnce` 블록이 이를 `App` 컴포넌트의 상태에 할당합니다. 이로 인해 다시 렌더링(re-render)이 트리거됩니다.
* `App` 컴포넌트의 코드가 다시 호출되지만, `useEffectOnce` 블록은 두 번째로 실행되지 _않습니다_.

코루틴의 작동 방식에 대해 깊이 있게 이해하고 싶다면 [코루틴 튜토리얼](coroutines-and-flows-tutorial.md)을 확인하세요.

## 프로덕션 및 클라우드에 배포 {id="deploy-to-production-and-the-cloud"}

이제 애플리케이션을 클라우드에 게시하여 다른 사용자가 접근할 수 있도록 할 때입니다.

### 프로덕션 빌드 패키징 {id="package-a-production-build"}

프로덕션 모드에서 모든 애셋을 패키징하려면 IntelliJ IDEA의 도구 창을 통하거나 `./gradlew build`를 실행하여 Gradle의 `build` 태스크를 실행합니다. 이렇게 하면 DCE(Dead Code Elimination, 미사용 코드 제거)와 같은 다양한 개선 사항이 적용된 최적화된 프로젝트 빌드가 생성됩니다.

빌드가 완료되면 배포에 필요한 모든 파일이 `/build/dist`에 생성됩니다. 여기에는 애플리케이션 실행에 필요한 JavaScript 파일, HTML 파일 및 기타 리소스가 포함됩니다. 이 파일들을 정적 HTTP 서버에 배치하거나, GitHub Pages를 사용하여 서비스하거나, 원하는 클라우드 제공업체에 호스팅할 수 있습니다.

### Heroku에 배포 {id="deploy-to-heroku"}

Heroku를 사용하면 자체 도메인으로 접근 가능한 애플리케이션을 매우 간단하게 띄울 수 있습니다. 개발 목적으로는 무료 티어(free tier)로도 충분합니다.

1. [계정을 생성합니다](https://signup.heroku.com/).
2. [CLI 클라이언트를 설치하고 인증합니다](https://devcenter.heroku.com/articles/heroku-cli).
3. 프로젝트 루트에서 터미널을 열고 다음 명령어를 실행하여 Git 저장소를 만들고 Heroku 앱을 연결합니다.

   ```bash
   git init
   heroku create
   git add .
   git commit -m "initial commit"
   ```

4. Heroku에서 실행되는 일반적인 JVM 애플리케이션(예: Ktor 또는 Spring Boot로 작성된 애플리케이션)과 달리, 여러분의 앱은 적절하게 서빙되어야 하는 정적 HTML 페이지와 JavaScript 파일을 생성합니다. 프로그램을 올바르게 서빙할 수 있도록 필요한 빌드팩(buildpacks)을 설정합니다.

   ```bash
   heroku buildpacks:set heroku/gradle
   heroku buildpacks:add https://github.com/heroku/heroku-buildpack-static.git
   ```

5. `heroku/gradle` 빌드팩이 제대로 실행되도록 하려면 `build.gradle.kts` 파일에 `stage` 태스크가 있어야 합니다. 이 태스크는 `build` 태스크와 동일하며, 해당 별칭(alias)은 이미 파일 하단에 포함되어 있습니다.

   ```kotlin
   // Heroku Deployment
   tasks.register("stage") {
       dependsOn("build")
   }
   ```

6. 프로젝트 루트에 새 `static.json` 파일을 추가하여 `buildpack-static`을 구성합니다.
7. 파일 내부에 `root` 프로퍼티를 추가합니다.

   ```xml
   {
       "root": "build/distributions"
   }
   ```
   {validate="false"}

8. 이제 예를 들어 다음 명령어를 실행하여 배포를 트리거할 수 있습니다.

   ```bash
   git add -A
   git commit -m "add stage task and static content root configuration"
   git push heroku master
   ```

> `main`이 아닌 브랜치에서 푸시하는 경우 `git push heroku feature-branch:main`과 같이 원격 저장소의 `main`으로 푸시하도록 명령어를 조정하세요.
>
{style="tip"}

배포가 성공하면 인터넷에서 사용자가 애플리케이션에 접근할 수 있는 URL이 표시됩니다.

![프로덕션으로의 웹 앱 배포](deployment-to-production.png){width=700}

> 이 상태의 프로젝트는 `finished` 브랜치 [여기](https://github.com/kotlin-hands-on/web-app-react-kotlin-js-gradle/tree/finished)에서 확인할 수 있습니다.
>
{style="note"}

## 다음 단계 {id="what-s-next"}

### 추가 기능 더해보기 {initial-collapse-state="collapsed" collapsible="true" id="add-more-features"}

완성된 앱을 발판 삼아 React, Kotlin/JS 등의 분야에서 더 고급 주제를 탐색해 보세요.

* **검색**: 제목이나 발표자 등으로 발표 목록을 필터링하는 검색 필드를 추가해 보세요. [React에서 HTML 폼 요소가 작동하는 방식](https://reactjs.org/docs/forms.html)에 대해 알아보세요.
* **영속성(Persistence)**: 현재 애플리케이션은 페이지가 다시 로드될 때마다 시청자의 관심 목록 정보를 잃어버립니다. Kotlin에서 사용할 수 있는 웹 프레임워크(예: [Ktor](https://ktor.io/)) 중 하나를 사용하여 자체 백엔드를 구축해 보세요. 또는 [클라이언트에 정보를 저장하는 방법](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)을 알아보세요.
* **복잡한 API**: 수많은 데이터셋과 API를 사용할 수 있습니다. 온갖 종류의 데이터를 애플리케이션에 가져와 보세요. 예를 들어 [고양이 사진 시각화 도구](https://thecatapi.com/)를 만들거나 [로열티 없는 스톡 사진 API](https://unsplash.com/developers)를 연동할 수 있습니다.

### 스타일 개선: 반응형 및 그리드 {initial-collapse-state="collapsed" collapsible="true" id="improve-the-style-responsiveness-and-grids"}

애플리케이션 디자인이 아직 매우 단순하여 모바일 기기나 좁은 창에서는 깔끔하게 보이지 않을 수 있습니다. 앱의 접근성과 사용성을 높이기 위해 CSS DSL을 더 탐구해 보세요.

### 커뮤니티 참여 및 도움 받기 {initial-collapse-state="collapsed" collapsible="true" id="join-the-community-and-get-help"}

문제를 보고하고 도움을 받는 가장 좋은 방법은 [kotlin-wrappers 이슈 트래커](https://github.com/JetBrains/kotlin-wrappers/issues)를 이용하는 것입니다. 문제에 대한 티켓을 찾을 수 없는 경우 언제든지 새 이슈를 등록하세요. 공식 [Kotlin Slack](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)에 참여할 수도 있습니다. `#javascript` 및 `#react` 채널이 개설되어 있습니다.

### 코루틴에 대해 더 알아보기 {initial-collapse-state="collapsed" collapsible="true" id="learn-more-about-coroutines"}

동시성 코드를 작성하는 방법에 대해 더 자세히 알고 싶다면 [코루틴 튜토리얼](coroutines-and-flows-tutorial.md)을 확인하세요.

### React에 대해 더 알아보기 {initial-collapse-state="collapsed" collapsible="true" id="learn-more-about-react"}

기본적인 React 개념과 이를 Kotlin으로 표현하는 방법을 알게 되었으므로, 이제 [React 공식 문서](https://react.dev/learn)에 설명된 다른 개념들도 Kotlin으로 변환해 볼 수 있습니다.