[//]: # (title: Gradle 플러그인 variant 지원)

Gradle 7.0에서는 Gradle 플러그인 작성자를 위한 새로운 기능인 [variant를 지원하는 플러그인(plugins with variants)](https://docs.gradle.org/7.0/userguide/implementing_gradle_plugins.html#plugin-with-variants)을 도입했습니다.
이 기능을 사용하면 이전 Gradle 버전과의 호환성을 유지하면서 최신 Gradle 기능에 대한 지원을 더 쉽게 추가할 수 있습니다. 
[Gradle에서의 variant 선택(variant selection)](https://docs.gradle.org/current/userguide/variant_model.html)에 대해 자세히 알아보세요.

Gradle 플러그인 variant를 통해 Kotlin 팀은 다양한 Gradle 버전에 맞춰 서로 다른 Kotlin Gradle 플러그인(KGP) variant를 제공할 수 있습니다. 
목표는 지원되는 가장 오래된 Gradle 버전에 해당하는 `main` variant에서 기본 Kotlin 컴파일을 지원하는 것입니다. 각 variant에는 해당 릴리스의 Gradle 기능을 위한 구현이 포함됩니다. 최신 variant는 최신 Gradle 기능 세트를 지원합니다. 이러한 접근 방식을 통해 제한된 기능으로 이전 Gradle 버전에 대한 지원을 확장할 수 있습니다.

현재 Kotlin Gradle 플러그인에는 다음과 같은 variant가 있습니다.

| Variant 이름   | 해당 Gradle 버전              |
|----------------|-------------------------------|
| `main`         | 8.14–9.5                      |
| `gradle96`     | 9.6–9.8                       |

향후 Kotlin 릴리스에서는 더 많은 variant가 추가될 예정입니다.

빌드에서 어떤 variant를 사용하는지 확인하려면 [`--info` 로그 레벨](https://docs.gradle.org/current/userguide/logging.html#sec:choosing_a_log_level)을 활성화하고 출력 결과에서 `Using Kotlin Gradle plugin`으로 시작하는 문자열(예: `Using Kotlin Gradle plugin main variant`)을 찾으세요.

## 문제 해결 {id="troubleshooting"}

> Gradle의 variant 선택과 관련된 몇 가지 알려진 문제에 대한 해결 방법(workaround)입니다:
> * [ResolutionStrategy in pluginManagement is not working for plugins with multivariants](https://github.com/gradle/gradle/issues/20545)
> * [Plugin variants are ignored when a plugin is added as the `buildSrc` common dependency](https://github.com/gradle/gradle/issues/20847)
>
{style="note"}

### Gradle이 커스텀 configuration에서 KGP variant를 선택할 수 없음 {id="gradle-can-t-select-a-kgp-variant-in-a-custom-configuration"}

Gradle이 커스텀 configuration에서 KGP variant를 선택하지 못하는 것은 정상적인 동작(예상된 상황)입니다.
만약 커스텀 Gradle configuration을 사용하고:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
configurations.register("customConfiguration") {
    // ...
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
configurations.register("customConfiguration") {
    // ...
}
```

</tab>
</tabs>

다음과 같이 Kotlin Gradle 플러그인에 대한 의존성을 추가하려는 경우:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
dependencies {
    customConfiguration("org.jetbrains.kotlin:kotlin-gradle-plugin:%kotlinVersion%")
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
dependencies {
    customConfiguration 'org.jetbrains.kotlin:kotlin-gradle-plugin:%kotlinVersion%'
}
```

</tab>
</tabs>

`customConfiguration`에 다음 속성(attribute)을 추가해야 합니다:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
configurations {
    customConfiguration {
        attributes {
            attribute(
                Usage.USAGE_ATTRIBUTE,
                project.objects.named(Usage.class, Usage.JAVA_RUNTIME)
            )
            attribute(
                Category.CATEGORY_ATTRIBUTE,
                project.objects.named(Category.class, Category.LIBRARY)
            )
            // 특정 KGP variant에 의존하려는 경우:
            attribute(
                GradlePluginApiVersion.GRADLE_PLUGIN_API_VERSION_ATTRIBUTE,
                project.objects.named("7.0")
            )
        }
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
configurations {
    customConfiguration {
        attributes {
            attribute(
                Usage.USAGE_ATTRIBUTE,
                project.objects.named(Usage, Usage.JAVA_RUNTIME)
            )
            attribute(
                Category.CATEGORY_ATTRIBUTE,
                project.objects.named(Category, Category.LIBRARY)
            )
            // 특정 KGP variant에 의존하려는 경우:
            attribute(
                GradlePluginApiVersion.GRADLE_PLUGIN_API_VERSION_ATTRIBUTE,
                project.objects.named('7.0')
            )
        }
    }
}
```

</tab>
</tabs>

그렇지 않으면 다음과 유사한 오류가 발생합니다:

```none
 > Could not resolve all files for configuration ':customConfiguration'.
      > Could not resolve org.jetbrains.kotlin:kotlin-gradle-plugin:1.7.0.
        Required by:
            project :
         > Cannot choose between the following variants of org.jetbrains.kotlin:kotlin-gradle-plugin:1.7.0:
             - gradle70RuntimeElements
             - runtimeElements
           All of them match the consumer attributes:
             - Variant 'gradle70RuntimeElements' capability org.jetbrains.kotlin:kotlin-gradle-plugin:1.7.0:
                 - Unmatched attributes:
```

## 다음 단계 {id="what-s-next"}

[Gradle 기본 사항 및 세부 정보](https://docs.gradle.org/current/userguide/userguide.html)에 대해 자세히 알아보세요.