[//]: # (title: 멀티플랫폼 리소스 설정 및 구성)
<web-summary>Compose Multiplatform 리소스를 사용할 수 있도록 Compose Multiplatform 프로젝트를 설정하는 방법을 알아보세요.</web-summary>

<show-structure depth="3"/>

멀티플랫폼 리소스를 사용할 수 있도록 프로젝트를 올바르게 구성하려면 다음 단계를 따르세요.

1. 라이브러리 의존성을 추가합니다.
2. 각 리소스 종류에 필요한 디렉터리를 생성합니다.
3. 한정자(qualified)가 적용된 리소스를 위한 추가 디렉터리를 생성합니다(예: 다크 UI 테마용 이미지 또는 현지화된 문자열).

## 빌드 스크립트 및 디렉터리 설정 {id="build-script-and-directory-setup"}

멀티플랫폼 프로젝트에서 리소스에 접근하려면 라이브러리 의존성을 추가하고 프로젝트 디렉터리 내에 파일을 정리해야 합니다.

1. 리소스를 배치할 모듈(예: `shared`)의 `build.gradle.kts` 파일에서 `commonMain` 소스 세트에 의존성을 추가합니다.

   ```kotlin
   kotlin {
       //...
       sourceSets {
           commonMain.dependencies {
               implementation("org.jetbrains.compose.components:components-resources:%org.jetbrains.compose%")
           }
       }
   }
   ```

2. 리소스를 추가할 소스 세트 디렉터리(이 예제에서는 `commonMain`)에 `composeResources`라는 새 디렉터리를 생성합니다.

   ![Compose 리소스 프로젝트 구조](compose-resources-structure.png){width=250}

3. 다음 규칙에 따라 `composeResources` 디렉터리 구조를 구성합니다.

   * 이미지는 `drawable` 디렉터리에 있어야 합니다.
     Compose Multiplatform은 래스터 이미지(JPEG, PNG, BMP, WebP), 벡터 Android XML 이미지(Android 리소스에 대한 참조가 없는 형태), 그리고 Android를 제외한 모든 플랫폼에서 SVG 이미지를 지원합니다.
     
     SVG 이미지는 Android용으로 컴파일되지 않는 소스 세트의 `drawable` 디렉터리에 넣으세요.
     SVG 이미지가 `commonMain`에 배치되면 프로젝트 빌드는 성공하지만, Android에서 런타임에 앱 오류가 발생합니다.
   * 폰트는 `font` 디렉터리에 있어야 합니다.
   * 문자열은 `values` 디렉터리에 있어야 합니다.
   * 기타 파일은 `files` 디렉터리에 적절한 폴더 계층 구조로 배치할 수 있습니다.

### 커스텀 리소스 디렉터리 {id="custom-resource-directories"}

`build.gradle.kts` 파일의 `compose.resources {}` 블록에서 각 소스 세트별로 커스텀 리소스 디렉터리를 지정할 수 있습니다.
커스텀 디렉터리는 해당 소스 세트의 기본 `composeResources` 디렉터리를 대체합니다.

커스텀 디렉터리도 기본 `composeResources`와 동일한 파일 구조를 따라야 합니다. 즉, 이미지를 위한 `drawable` 하위 디렉터리, 폰트를 위한 `font` 하위 디렉터리 등을 갖추어야 합니다.

커스텀 리소스 디렉터리를 지정하려면 특정 프로젝트 폴더를 지정하세요.

```kotlin
compose.resources {
    customDirectory(
        sourceSetName = "jvmMain",
        directoryProvider = provider { layout.projectDirectory.dir("desktopResources") }
    )
}
```

예를 들어 다운로드한 파일과 같이 Gradle 작업(Task)에 의해 생성되는 폴더를 설정할 수도 있습니다.
이 작업은 소스 세트의 리소스가 처리되기 전에 자동으로 실행됩니다.

```kotlin
abstract class DownloadRemoteFiles : DefaultTask() {

    @get:OutputDirectory
    abstract val outputDir: DirectoryProperty

    @TaskAction
    fun run() { /* outputDir로 파일을 다운로드하는 코드 */ }
}

compose.resources {
    customDirectory(
        sourceSetName = "iosMain",
        directoryProvider = tasks.register<DownloadRemoteFiles>("downloadedRemoteFiles") {
            outputDir.set(layout.buildDirectory.dir("downloadedRemoteFiles"))
        }.flatMap { it.outputDir }
    )
}
```
{initial-collapse-state="collapsed" collapsible="true"  collapsed-title="directoryProvider = tasks.register<DownloadRemoteFiles>"}

리소스 접근 커스터마이징에 대한 자세한 내용은 [접근 및 사용](compose-multiplatform-resources-usage.md#customizing-accessor-class-generation)을 참고하세요.

### Android 라이브러리 타깃의 리소스 {id="resources-in-an-android-library-target"}

Android 라이브러리 타깃에 멀티플랫폼 리소스를 포함하려면 `kotlin.android {}` 블록에서 Android 리소스를 활성화하세요.

```kotlin
kotlin {
    android {
        androidResources.enable = true
    }
}
```

`Res` 클래스와 리소스 접근자(accessor)는 이 설정과 관계없이 생성되며, 이 설정 없이도 프로젝트는 컴파일됩니다.
하지만 이 옵션이 비활성화되어 있으면 리소스가 Android 아티팩트에 패키징되지 않아 런타임에 리소스에 접근할 때 `MissingResourceException`이 발생합니다.

## 커스텀 웹 리소스 경로 {id="custom-web-resource-paths"}

`configureWebResources()` 함수를 사용하여 웹 리소스의 커스텀 경로를 설정할 수 있습니다.
이 함수는 `org.jetbrains.compose.resources` 패키지에 속한 런타임 Kotlin 함수입니다.
웹 애플리케이션의 `main()` 함수에서 첫 번째 컴포지션(composition)이 일어나기 전에 호출하세요.

```kotlin
// 리소스를 애플리케이션 전용 경로에 매핑
configureWebResources {
    resourcePathMapping { path -> "/myApp/resources/$path" }
}

// 리소스를 외부 CDN에 매핑
configureWebResources {
    resourcePathMapping { path -> "https://mycdn.com/myApp/res/$path" }
}
```

`resourcePathMapping` 람다는 리소스의 전체 내부 경로(예: `composeResources/<Res 클래스의 패키지>/files/myDir/someFile.bin`)를 전달받아 리소스를 로드할 경로 또는 URL을 반환합니다.
기본 매핑은 `path -> "./$path"`입니다.

브라우저는 HTML의 링크를 따라가는 것과 동일한 방식으로 반환된 경로에서 리소스를 로드합니다.

* `/`로 시작하는 경로는 도메인 루트를 기준으로 확인(resolve)됩니다.
* 절대 URL(`http://` 또는 `https://`로 시작)은 그대로 사용됩니다.
  외부 도메인이나 CDN에서 호스팅되는 리소스에 사용하세요.
* 그 외의 모든 값(예: `./my-resources/`)은 현재 페이지의 디렉터리를 기준으로 상대적으로 확인됩니다.

> `configureWebResources()`는 모든 모듈의 리소스에 매핑을 적용하며, 호출할 때마다 이전 매핑을 덮어씁니다.
> 기본 동작으로 되돌리려면 명시적으로 설정하세요: `configureWebResources { resourcePathMapping { path -> "./$path" } }`.
> 
{style="note"}

## 한정자 (Qualifiers) {id="qualifiers"}

때로는 로케일(locale), 화면 밀도, 인터페이스 테마와 같은 환경에 따라 동일한 리소스를 다르게 표시해야 할 수 있습니다.
이를 위해 라이브러리에서는 특수한 한정자(qualifiers)를 제공합니다.

> 리소스 관련 설정을 처리하는 방법은 [로컬 리소스 환경 관리](compose-resource-environment.md) 튜토리얼을 참고하세요.
>
{style="tip"}

`files` 디렉터리에 있는 원시(raw) 파일을 제외한 모든 리소스 유형은 한정자를 지원합니다.
하이픈을 사용하여 디렉터리 이름에 한정자를 추가하세요.

![멀티플랫폼 리소스의 한정자](compose-resources-qualifiers.png){width=250}

라이브러리는 우선순위에 따라 [언어](#language-and-regional-qualifiers)(지역 및 스크립트 포함), [테마](#theme-qualifier), [밀도](#density-qualifier) 순으로 한정자를 지원합니다.

서로 다른 유형의 한정자를 함께 적용할 수 있습니다.
예를 들어 `drawable-en-rUS-mdpi-dark`는 미국 지역의 영어용 이미지이며, 다크 테마의 160 DPI 화면에 적합합니다.

코드에서 요청된 한정자와 일치하는 리소스를 찾을 때 Compose Multiplatform은 다음 규칙을 사용합니다.
* 요청된 언어나 테마와 일치하는 리소스가 없는 경우, 기본 리소스(한정자가 없는 리소스)가 대신 사용됩니다.
  여러 문자 체계를 사용하는 언어의 경우는 [다양한 스크립트를 사용하는 언어의 대체 방식](#fallback-for-languages-with-multiple-scripts)을 참고하세요.
* 요청된 밀도와 일치하는 리소스가 없는 경우, Compose Multiplatform은 [가장 가까운 밀도 값을 가진 리소스](#density-qualifier)를 찾습니다.
  지정된 밀도의 리소스가 전혀 없으면 기본 리소스를 사용합니다.
* 한정자의 우선순위에 따라 리소스가 필터링되며, 오직 하나의 리소스만 남을 때까지 걸러냅니다.

  예를 들어 요청된 언어와 일치하는 리소스가 하나만 있는 경우, 테마나 밀도 한정자가 일치하지 않더라도 해당 리소스가 사용됩니다.
  프로젝트에 `drawable`과 `drawable-en-rUS-mdpi-dark` 디렉터리만 있는 경우, 미국 영어 로케일과 라이트 테마를 사용하는 기기는 `drawable-en-rUS-mdpi-dark`의 이미지를 가져옵니다.

### 언어 및 지역 한정자 {id="language-and-regional-qualifiers"}

언어와 지역 한정자를 조합할 수 있습니다.

* 언어는 2글자(ISO 639-1) 또는 3글자(ISO 639-2) [언어 코드](https://www.loc.gov/standards/iso639-2/php/code_list.php)로 정의됩니다.
* 언어 코드에 2글자 [ISO 3166-1-alpha-2](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2) 지역 코드를 추가할 수 있습니다.
  지역 코드는 소문자 `r` 접두사를 붙여야 합니다(예: `drawable-es-rMX`).
* 한정자는 플랫폼이 보고하는 언어 코드와 일치해야 하며, 플랫폼은 일반적으로 2글자 코드를 보고합니다.
  동일한 언어에 대한 2글자 코드와 3글자 코드는 서로 연결되지 않습니다. 예를 들어 멕시코 스페인어로 설정된 기기는 `es-MX`를 보고하므로 해당 기기에서는 `drawable-spa-rMX`의 리소스가 선택되지 않습니다.
* 언어 및 지역 코드는 대소문자를 구분합니다.

스크립트(script, 문자 체계) 또는 기타 [BCP 47](https://www.rfc-editor.org/info/bcp47) 하위 태그를 지정하려면 `b+` 접두사를 사용하고 이후의 모든 하위 태그 하이픈(`-`)을 `+` 기호로 대체하세요(예: `values-b+zh+Hans` 및 `values-b+zh+Hant`).

라틴 아메리카 스페인어를 위한 `values-b+es+419`와 같이 세 자리 숫자 지역 코드에도 동일한 구문을 사용합니다.
`values-es-r419`와 같은 `r` 접두사 형식은 올바르게 인식되지 않습니다.

> 지역별 형식 작업에 대한 자세한 내용은 [현지화(Localization)](compose-regional-format.md)를 참고하세요.
>
{style="tip"}

#### 다양한 스크립트를 사용하는 언어의 대체 방식 {id="fallback-for-languages-with-multiple-scripts"}

플랫폼은 종종 스크립트(문자 체계) 없이 로케일을 보고합니다. 예를 들어 `zh-Hans`나 `zh-Hant` 대신 `zh` 또는 `zh-CN`을 보고합니다.
이는 Android, 데스크톱 및 웹에서 발생합니다.
특히 브라우저는 대개 중국어 로케일을 `zh-CN` 또는 `zh-TW`로 보고합니다.

`values-b+zh+Hans`와 같이 스크립트 한정자가 있는 디렉터리는 동일한 언어에 대한 스크립트 없는 요청과 일치합니다.
결과는 해당 언어에 스크립트 전용 디렉터리가 몇 개 있는지에 따라 달라집니다.

* 하나만 있는 경우(예: `values-b+zh+Hans`), `zh`와 같은 스크립트 없는 요청에 해당 디렉터리가 사용됩니다.
* 여러 개가 있는 경우(예: `values-b+zh+Hans` 및 `values-b+zh+Hant`), 둘 다 `zh`와 일치하므로 라이브러리가 하나를 선택할 수 없습니다.
  이 경우 기본 리소스(한정자가 없는 리소스)도 사용되지 않습니다.
  대신 앱에서 `Resource with ID='...' has more than one file` 메시지와 함께 `IllegalStateException`이 발생합니다.

이러한 예외를 방지하려면 여러 스크립트 전용 디렉터리가 있는 모든 언어에 스크립트 없는 디렉터리를 추가하세요.
그러면 `zh`나 `zh-CN`과 같은 스크립트 없는 요청은 이 디렉터리를 사용하고, `zh-Hans`와 같이 스크립트가 포함된 요청은 스크립트 전용 디렉터리를 사용하게 됩니다.

```
commonMain/composeResources/
├── values/                 # 기본 리소스
├── values-zh/              # 스크립트가 없는 `zh`용 리소스
├── values-b+zh+Hans/
└── values-b+zh+Hant/
```

### 테마 한정자 {id="theme-qualifier"}

`light` 또는 `dark` 한정자를 추가할 수 있습니다.
그러면 Compose Multiplatform이 현재 시스템 테마에 따라 필요한 리소스를 선택합니다.

### 밀도 한정자 {id="density-qualifier"}

다음과 같은 밀도 한정자를 사용할 수 있습니다.

* `ldpi` – 120 DPI, 0.75배 밀도
* `mdpi` – 160 DPI, 1배 밀도
* `hdpi` – 240 DPI, 1.5배 밀도
* `xhdpi` – 320 DPI, 2배 밀도
* `xxhdpi` – 480 DPI, 3배 밀도
* `xxxhdpi` – 640 DPI, 4배 밀도

리소스는 시스템에 정의된 화면 밀도에 따라 선택됩니다.

특정 밀도에 해당하는 리소스가 없는 경우, 라이브러리는 먼저 가장 가까운 더 높은 밀도를 찾은 다음, 가장 가까운 더 낮은 밀도를 찾고, 그래도 없으면 기본 리소스(한정자가 없는 리소스)를 사용합니다.
예를 들어 `drawable`, `drawable-mdpi`, `drawable-xxhdpi` 디렉터리만 있는 1.5배 화면에서 Compose는 `drawable-xxhdpi` 디렉터리의 이미지를 사용합니다.

## 배포 (Publication) {id="publication"}

Compose Multiplatform 1.6.10부터 배포되는 Maven 아티팩트에 필요한 모든 리소스가 포함됩니다.

이 기능을 사용하려면 프로젝트에서 Kotlin 2.0.0 이상 및 Gradle 7.6 이상을 사용해야 합니다.

## 다음 단계 {id="what-s-next"}

* [앱에서 멀티플랫폼 리소스 사용하기](compose-multiplatform-resources-usage.md) 페이지에서 설정한 리소스에 접근하는 방법과 기본 생성되는 접근자를 커스터마이징하는 방법을 알아보세요.
* iOS, Android 및 데스크톱을 타깃으로 하는 Compose Multiplatform 프로젝트에서 리소스를 다루는 방법을 보여주는 공식 [데모 프로젝트](https://github.com/JetBrains/compose-multiplatform/tree/master/components/resources/demo)를 확인해 보세요.