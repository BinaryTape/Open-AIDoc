[//]: # (title: Compose UI 미리보기)

에뮬레이터를 실행하지 않고도 IDE(IntelliJ IDEA 및 Android Studio)에서 UI가 렌더링된 모습을 확인하기 위해 컴포저블에 `@Preview`를 추가할 수 있습니다:

![IDE에서 컴포저블 미리보기](compose-preview-split.png){width=700 style="block"}

[핵심 Jetpack Compose `@Preview` 어노테이션](https://developer.android.com/develop/ui/compose/tooling/previews)을 사용하면 다양한 구성에서 테스트 데이터로 개별 컴포넌트를 시각화할 수 있습니다.
또한 [Compose Hot Reload](compose-hot-reload.md)를 사용하여 데스크톱 JVM 타깃에서 실행 중인 라이브 애플리케이션에 코드 변경 사항이 즉각 반영되는 것을 확인할 수 있습니다.

> Kotlin Multiplatform 프로젝트의 공통 코드에서 Compose 미리보기를 활성화하려면 Android 타깃이 필요합니다. 미리보기가 Android 라이브러리에 의존하기 때문입니다.
> 
{style="note"}

Compose Multiplatform 1.10.0부터 기존의 AndroidX `@Preview` 어노테이션이 멀티플랫폼을 지원합니다.
이는 이전 버전의 [제한적인 구현](#deprecated-annotation)을 대체합니다.

이 페이지에서는 다음 내용을 다룹니다:

* 다양한 프로젝트 구성에 따라 공통 코드에서 [미리보기를 활성화하는 방법](#preview-setup)
* 추가 매개변수를 사용하여 [미리보기를 사용하고 커스터마이즈하는 방법](#use-previews)
* Compose Multiplatform, AGP 및 어노테이션의 [지원되는 조합에 대한 개요](#alternative-configurations)

## 미리보기 설정 {id="preview-setup"}

### 새 프로젝트 {id="new-project"}

처음부터 시작하는 경우, 미리보기 지원이 사전 구성되어 제공되는 IDE 마법사를 사용하여 새 프로젝트를 생성하세요:

1. IntelliJ IDEA와 Android Studio 모두에서 사용할 수 있는 [Kotlin Multiplatform IDE 플러그인](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)을 설치합니다.
2. Kotlin Multiplatform 빠른 시작 가이드의 [프로젝트 생성 섹션](quickstart.md#create-a-project)을 따릅니다.

마법사로 생성된 새 프로젝트에는 `@Preview`가 지정된 `App()` 함수가 포함되어 있습니다:

![IDE에서 컴포저블 미리보기](compose-preview-split-wizard.png){width=700 style="block"}

### 기존 프로젝트 {id="existing-project"}

기존 프로젝트에서 미리보기 지원을 활성화하려면 다음과 같이 진행합니다:

> 이 설정은 프로젝트가 다음과 같이 구성되어 있다고 가정합니다:
> * Compose Multiplatform 1.10 이상.
> * Android가 AGP 9.0 이상으로 구성됨.
> 
> 대체 구성에 대해서는 [해당 섹션](#alternative-configurations)에서 설명합니다.
>
{style="quote"}

1. 공유 UI가 포함된 KMP 모듈의 `build.gradle.kts` 파일에 필요한 의존성을 추가합니다:
   * `commonMain` 소스 세트를 위한 어노테이션 의존성:

     ```kotlin
     kotlin {
         sourceSets {
             commonMain.dependencies {
                 implementation("org.jetbrains.compose.ui:ui-tooling-preview:%org.jetbrains.compose%")
             }
         }
     }
     ```

   * Android 런타임 클래스패치의 tooling 의존성. 최상위 `dependencies {}` 블록에 의존성을 선언합니다:

     ```kotlin
     dependencies {
         androidRuntimeClasspath("org.jetbrains.compose.ui:ui-tooling:%org.jetbrains.compose%")
     }
     ```

2. 컴포저블에 `@Preview` 어노테이션을 추가합니다:

   ```kotlin
   import androidx.compose.foundation.layout.Box
   import androidx.compose.material3.Text
   import androidx.compose.runtime.Composable
   import androidx.compose.ui.tooling.preview.Preview
   
   @Preview(widthDp = 50, heightDp = 50)
   @Composable
   fun SquareComposablePreview() {
       Box {
           Text("Hello World")
       }
   }
   ```

미리보기를 보려면 에디터를 **Split** 또는 **Design** 모드로 전환하세요:

![IDE에서 컴포저블 미리보기](compose-preview-split-existing-project.png){width=700 style="block"}

미리보기가 비어 있는 경우 프로젝트를 빌드하거나 Gradle 파일과 동기화(sync)하세요.

## 미리보기 사용 {id="use-previews"}

Compose Multiplatform은 Android tooling에서 제공하는 모든 미리보기 기능을 지원합니다.
미리보기를 대화형(interactive)으로 동작하게 만들거나, 미리보기를 이미지로 복사하거나, 서로 다른 매개변수를 가진 동일한 `@Preview` 컴포저블의 여러 버전을 표시할 수 있습니다.

사용 가능한 기능에 대한 자세한 내용은 [미리보기에 대한 Android 가이드](https://developer.android.com/develop/ui/compose/tooling/previews)를 확인하세요.

<video src="compose_preview_interactive_mode.mp4" alt="Interactive mode" width="350" preview-src="compose_preview_interactive_mode.png"/>

추가 매개변수를 구성하여 디자인 타임 미리보기에서 `@Composable` 함수가 렌더링되는 방식을 제어할 수 있습니다.
`androidx.compose.ui.tooling.preview.Preview` 어노테이션은 Android에서와 마찬가지로 공통 코드에서도 동일한 매개변수를 지원합니다. 예를 들면 다음과 같습니다:

* `name`: 미리보기의 표시 이름입니다.
* `group`: 미리보기의 그룹 이름으로, 관련된 미리보기를 논리적으로 구성하고 선택적으로 표시할 수 있습니다.
* `widthDp`: 최대 너비([dp](https://developer.android.com/reference/kotlin/androidx/compose/ui/unit/Dp) 단위)입니다.
* `heightDp`: 최대 높이(dp 단위)입니다.
* `locale`: 애플리케이션의 현재 로케일입니다.
* `fontScale`: 기본 밀도 스케일링을 기준으로 한 글꼴 배율입니다.
* `showBackground`: 미리보기에 기본 배경색을 적용할지 여부를 결정하는 플래그입니다.

> 사용 가능한 매개변수의 전체 목록은 [Android 문서](https://developer.android.com/develop/ui/compose/tooling/previews#preview-parameters)에 설명되어 있습니다.
> 
{style="tip"}

`androidx.compose.ui.tooling.preview` 패키지는 공통 코드에서 다른 미리보기 도구도 제공합니다:
* 멀티미리보기(Multipreview) 어노테이션: `@PreviewLightDark`, `@PreviewScreenSizes`, `@PreviewFontScale`.
* 미리보기에 샘플 데이터를 전달하기 위한 `PreviewParameterProvider`와 함께 사용하는 `@PreviewParameter` 어노테이션.

## 대체 구성 {id="alternative-configurations"}

이전 버전의 Compose Multiplatform 및 Android Gradle Plugin에서도 미리보기를 활성화할 수 있습니다:

* Compose Multiplatform 1.10 이상에서 [지원 중단된 `@Preview` 어노테이션](#deprecated-annotation)을 사용하고 Android가 AGP 9.0 이상으로 구성된 경우.
* Compose Multiplatform 1.10 이상에서 새 어노테이션 또는 [지원 중단된 `@Preview` 어노테이션](#deprecated-annotation)을 사용하고 Android가 AGP 8.x로 구성된 경우.
* Compose Multiplatform 1.9에서 [지원 중단된 `@Preview` 어노테이션](#deprecated-annotation)을 사용하고 Android가 AGP 8.x로 구성된 경우.

AGP 8.x를 사용하는 경우 `androidRuntimeClasspath` 대신 `debugImplementation`을 사용하여 [tooling 의존성을 선언](#existing-project)하세요.

### 지원 중단된 어노테이션 (Compose Multiplatform 1.10.0 미만 버전용) {id="deprecated-annotation"}

`org.jetbrains.compose.ui.tooling.preview.Preview`는 Android 전용 환경을 에뮬레이트한 최초의 멀티플랫폼 `@Preview` 어노테이션 구현입니다.
제한된 수의 매개변수를 지원하지만 기본적인 미리보기 기능을 제공합니다.
공유 코드에서 이를 사용하려면 [`commonMain` 소스 세트에 런타임 의존성을 추가](#existing-project)하세요:

```kotlin
kotlin {
    sourceSets {
        commonMain.dependencies {
            implementation("org.jetbrains.compose.components:components-ui-tooling-preview:<your-CMP-version>")
        }
    }
}
```

이 어노테이션은 Compose Multiplatform 1.10부터 지원 중단되었습니다(deprecated). 컴파일러는 이를 사용할 때마다 경고를 출력합니다.

## 다음 단계 {id="what-s-next"}

* [Compose Hot Reload](compose-hot-reload.md)를 사용하여 실행 중인 데스크톱 앱에서 코드 변경 사항을 확인해 보세요.
* [Compose Multiplatform UI를 테스트하는 방법](compose-test.md)을 알아보세요.
* [Compose Multiplatform과 Jetpack Compose의 관계](compose-multiplatform-and-jetpack-compose.md)에 대해 알아보세요.
* [프로젝트를 AGP 9.0으로 마이그레이션하는 방법](multiplatform-project-agp-9-migration.md)을 알아보세요.
* [미리보기에 대한 Android 가이드](https://developer.android.com/develop/ui/compose/tooling/previews)를 살펴보세요.