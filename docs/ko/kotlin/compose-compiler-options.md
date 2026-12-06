[//]: # (title: Compose 컴파일러 옵션 DSL)

Compose 컴파일러 Gradle 플러그인은 다양한 컴파일러 옵션을 설정할 수 있는 DSL을 제공합니다.
플러그인을 적용하는 모듈의 `build.gradle.kts` 파일에 있는 `composeCompiler {}` 블록에서 컴파일러를 구성하는 데 사용할 수 있습니다.

지정할 수 있는 옵션에는 두 가지 종류가 있습니다.

* 일반 컴파일러 설정: 특정 프로젝트에서 필요에 따라 활성화하거나 비활성화할 수 있습니다.
* 피처 플래그(Feature flags): 신규 및 실험적 기능을 활성화하거나 비활성화하며, 향후 표준 기본(baseline) 기능으로 편입될 예정입니다.

Compose 컴파일러 Gradle 플러그인 API 레퍼런스에서 [사용 가능한 일반 설정 목록](https://kotlinlang.org/api/kotlin-gradle-plugin/compose-compiler-gradle-plugin/org.jetbrains.kotlin.compose.compiler.gradle/-compose-compiler-gradle-plugin-extension/)과 [지원되는 피처 플래그 목록](https://kotlinlang.org/api/kotlin-gradle-plugin/compose-compiler-gradle-plugin/org.jetbrains.kotlin.compose.compiler.gradle/-compose-feature-flag/-companion/)을 확인할 수 있습니다.

다음은 구성 예시입니다.

```kotlin
composeCompiler {
    includeSourceInformation = true

    featureFlags = setOf(
        ComposeFeatureFlag.PausableComposition.disabled(),
        ComposeFeatureFlag.OptimizeNonSkippingGroups
    )
}
```

> Gradle 플러그인은 Kotlin 2.0 이전에는 수동으로만 지정할 수 있었던 여러 Compose 컴파일러 옵션의 기본값을 제공합니다.
> 예를 들어 이러한 옵션이 `freeCompilerArgs`로 설정되어 있는 경우, Gradle에서 중복 옵션 오류를 보고합니다.
>
{style="warning"}

## 피처 플래그의 목적과 사용법 {id="purpose-and-use-of-feature-flags"}

새로운 플래그가 지속적으로 추가되고 사용 중단(deprecated)됨에 따라 최상위 프로퍼티의 변경을 최소화하기 위해 피처 플래그는 별도의 옵션 세트로 관리됩니다.

기본적으로 비활성화되어 있는 피처 플래그를 활성화하려면 다음과 같이 세트에 지정합니다.

```kotlin
featureFlags = setOf(ComposeFeatureFlag.OptimizeNonSkippingGroups)
```

기본적으로 활성화되어 있는 피처 플래그를 비활성화하려면 플래그에 `disabled()` 함수를 호출합니다. 예를 들면 다음과 같습니다.

```kotlin
featureFlags = setOf(ComposeFeatureFlag.PausableComposition.disabled())
```

Compose 컴파일러를 직접 구성하는 경우 다음 구문을 사용하여 컴파일러에 피처 플래그를 전달합니다.

```none
-P plugin:androidx.compose.compiler.plugins.kotlin:featureFlag=<flag name>
```

Compose 컴파일러 Gradle 플러그인 API 레퍼런스에서 [지원되는 피처 플래그 목록](https://kotlinlang.org/api/kotlin-gradle-plugin/compose-compiler-gradle-plugin/org.jetbrains.kotlin.compose.compiler.gradle/-compose-feature-flag/-companion/)을 확인하세요.