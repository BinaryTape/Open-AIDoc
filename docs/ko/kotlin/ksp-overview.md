[//]: # (title: Kotlin Symbol Processing API)

<web-summary>Kotlin Symbol Processing(KSP)이 무엇인지, KSP가 컴파일 중에 코드를 생성하는 심볼 프로세서를 어떻게 실행하는지, 그리고 어떤 주요 라이브러리들이 KSP를 지원하는지 알아봅니다.</web-summary>

Kotlin Symbol Processing(KSP)은 Kotlin 소스 코드 생성을 위한 프레임워크입니다. KSP API를 사용하면 소스 코드의 정적 정보를 검사하고 이를 기반으로 새로운 코드를 생성하는 프로세서를 만들 수 있습니다. 가장 일반적인 사용 사례는 [어노테이션(annotation)](annotations.md)을 기반으로 코드를 생성하는 것입니다.

KSP는 경량 컴파일러 플러그인을 쉽게 만들 수 있도록 하는 것을 목표로 합니다. KSP로 빌드된 컴파일러 플러그인은 _심볼 프로세서(symbol processor)_, 또는 줄여서 _프로세서(processor)_라고 부릅니다. KSP의 잘 정의된 API는 컴파일러 내부의 변경 사항을 숨겨주므로, 프로세서를 유지 관리하는 데 많은 노력을 들이지 않아도 됩니다. 하지만 이러한 방식에는 트레이드오프가 있습니다. 예를 들어, KSP 기반 프로세서는 표현식(expression)이나 구문(statement)을 검사할 수 없으며, 기존 소스 코드를 수정할 수도 없습니다.

KSP 기반 프로세서의 대표적인 사용 사례는 다음과 같습니다:

* 의존성 주입(Dependency injection) ([Dagger](https://dagger.dev/dev-guide/ksp))
* 직렬화(Serialization) ([Moshi](https://github.com/square/moshi))
* 데이터베이스 관리(Database management) ([Room](https://developer.android.com/training/data-storage/room))

첫 번째 KSP 기반 프로세서를 만드는 방법을 알아보려면 [KSP 시작하기](ksp-quickstart.md)를 참조하세요.

## 요구 사항 {id="requirements"}

최신 KSP 버전인 %kspVersion%은 다음 의존성 버전을 지원합니다:

| 의존성                         | 지원 버전                                                                                                                          |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kotlin Gradle 플러그인 (KGP) | 2.3.20–2.4.x                                                                                                                                                      |
| Android Gradle 플러그인 (AGP) | 8.13.0 이상                                                                                                                                                   |
| Gradle                      | 8.13 이상. Android 프로젝트의 경우 [AGP 및 Gradle 호환성 표](https://developer.android.com/build/releases/about-agp#updating-gradle)도 확인하세요. |
| JDK                         | 17 이상                                                                                                                                                       |

## 컴파일 중 KSP 동작 방식 {id="how-ksp-works-during-compilation"}

KSP는 [Kotlin 문법(grammar)](https://kotlinlang.org/grammar/)을 기반으로 Kotlin 소스 코드를 심볼의 계층 구조로 표현합니다. 그런 다음 프로세서는 이러한 심볼을 사용하여 클래스, 함수, 프로퍼티, 타입 등의 선언을 검사합니다.

> KSP는 선언과 타입 정보를 모델링하지만, 프로세서가 표현식이나 함수 본문(body)에 접근하는 것은 허용하지 않습니다.
>
{style="note"}

KSP는 컴파일 과정에서 다음과 같이 동작합니다:

1. KSP가 프로세서를 로드하고 실행합니다.
2. 프로세서는 KSP를 사용하여 소스 코드와 해당 의존성을 분석합니다. 심볼과 타입을 검사하고 소스 파일, 리소스와 같은 새 파일을 생성합니다. 중요한 점은 기존 파일을 수정할 수는 없다는 것입니다.
3. Kotlin 컴파일러가 원본 소스 코드와 새로 생성된 코드를 함께 컴파일합니다.

KSP에 대해 자세히 알아보려면 다음 비디오를 시청하세요:

<video src="https://www.youtube.com/v/bv-VyGM3HCY" title="Kotlin Symbol Processing (KSP)"/>

## KSP가 프로세서를 실행하는 방법 {id="how-ksp-runs-a-processor"}

KSP는 `SymbolProcessorProvider` 구현체를 진입점으로 사용하여 `SymbolProcessor` 인스턴스를 생성합니다:

```kotlin
interface SymbolProcessorProvider {
    fun create(environment: SymbolProcessorEnvironment): SymbolProcessor
}
```

`SymbolProcessor` 인터페이스에는 처리 로직이 포함되어 있습니다. KSP는 `process()` 함수를 호출하면서 프로세서가 소스 코드의 심볼에 접근할 수 있도록 `Resolver`를 제공합니다:

```kotlin
interface SymbolProcessor {
    fun process(resolver: Resolver): List<KSAnnotated>
    fun finish() {}
    fun onError() {}
}
```

프로세서를 구현하고 등록하는 단계별 가이드는 [KSP 시작하기](ksp-quickstart.md)를 참조하세요.

## 지원 라이브러리 {id="supported-libraries"}

다음 표는 인기 있는 라이브러리와 이들의 KSP 지원 상태를 보여줍니다:

| 라이브러리        | 상태                                                                                                                       |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Room 2.x         | [공식 지원](https://developer.android.com/jetpack/androidx/releases/room#declaring_dependencies)                           |
| Room 3.x         | [공식 지원, KSP 필수](https://developer.android.com/jetpack/androidx/releases/room3#declaring_dependencies)                |
| Moshi            | [공식 지원](https://github.com/square/moshi#codegen)                                                                       |
| RxHttp           | [공식 지원](https://github.com/liujingxing/rxhttp#required)                                                                |
| Kotshi           | [공식 지원](https://github.com/ansman/kotshi#download)                                                                     |
| Lyricist         | [공식 지원](https://github.com/adrielcafe/lyricist#import-to-your-project)                                                 |
| Lich SavedState  | [공식 지원](https://github.com/line/lich/tree/master/savedstate#set-up)                                                    |
| gRPC Dekorator   | [공식 지원](https://github.com/mottljan/grpc-dekorator#installation)                                                       |
| EasyAdapter      | [공식 지원](https://github.com/AmrDeveloper/EasyAdapter/blob/master/docs/install.md)                                       |
| Glide            | [공식 지원](https://bumptech.github.io/glide/doc/download-setup.html#kotlin---ksp)                                         |
| Micronaut        | [공식 지원](https://docs.micronaut.io/5.2.x/core/#core-ksp)                                                                |
| Epoxy            | [공식 지원](https://github.com/airbnb/epoxy#kotlin-with-ksp-recommended)                                                   |
| Paris            | [공식 지원](https://github.com/airbnb/paris#installation)                                                                  |
| Auto Dagger      | [공식 지원](https://auto-dagger.ansman.se/latest/getting-started/#installation)                                            |
| SealedX          | [공식 지원](https://github.com/skydoves/sealedx#1-enable-ksp-in-your-module)                                               |
| Ktorfit          | [공식 지원](https://foso.github.io/Ktorfit/installation/#gradle-plugins)                                                   |
| Mockative        | [공식 지원](https://github.com/mockative/mockative#installation-for-multiplatform-projects)                                |
| Kotest           | [공식 지원](https://kotest.io/docs/framework/project-setup.html)                                                           |
| Dagger           | [공식 지원](https://dagger.dev/dev-guide/ksp)                                                                              |
| Hilt             | [공식 지원](https://dagger.dev/dev-guide/ksp)                                                                              |
| DeepLinkDispatch | [공식 지원](https://github.com/airbnb/DeepLinkDispatch#ksp)                                                                |
| Motif            | [알파](https://github.com/uber/motif/blob/main/CHANGELOG.md#040-alpha01)                                                   |
| Auto Factory     | [아직 지원되지 않음](https://github.com/google/auto/issues/982)                                                            |
| Koin Annotations | [Koin 컴파일러 플러그인을 권장하며 KSP 프로세서는 지원 중단됨(deprecated)](https://insert-koin.io/docs/setup/annotations-ksp/) |

## 함께 보기 {id="see-also"}

* [프로젝트에 프로세서를 추가하거나 직접 만드는 방법](ksp-quickstart.md)을 알아보세요.
* [KSP가 소스 코드를 심볼로 표현하는 방식과 타입을 언제 확인(resolve)해야 하는지](ksp-kotlin-model.md) 알아보세요.
* [Kotlin Multiplatform 프로젝트에서 KSP를 사용하는 방법](ksp-multiplatform.md)을 알아보세요.
* [Java 어노테이션 프로세싱 API에 해당하는 KSP API](ksp-reference.md)를 확인하세요.
* [어노테이션 프로세서를 kapt에서 KSP로 마이그레이션하는 방법](ksp-kapt-migration.md)을 알아보세요.
* KSP 리포지토리의 [예제 프로젝트](https://github.com/google/ksp/tree/main/examples)를 살펴보세요.