[//]: # (title: 支援 Gradle 外掛程式變體)

Gradle 7.0 為 Gradle 外掛程式作者引入了一項新功能——[具有變體的外掛程式 (plugins with variants)](https://docs.gradle.org/7.0/userguide/implementing_gradle_plugins.html#plugin-with-variants)。此功能讓人在保持與舊版 Gradle 相容性的同時，更輕鬆地新增對最新 Gradle 功能的支援。進一步了解 [Gradle 中的變體選取](https://docs.gradle.org/current/userguide/variant_model.html)。

透過 Gradle 外掛程式變體，Kotlin 團隊可以針對不同的 Gradle 版本發佈不同的 Kotlin Gradle 外掛程式 (KGP) 變體。其目標是在 `main` 變體中支援基礎 Kotlin 編譯，該變體對應於支援的最舊 Gradle 版本。每個變體都將包含來自相應版本的 Gradle 功能實作。最新的變體將支援最新的 Gradle 功能集。藉由這種做法，可以在功能受限的情況下擴充對較舊 Gradle 版本的支援。

目前，Kotlin Gradle 外掛程式具有以下變體：

| 變體名稱 | 對應的 Gradle 版本 |
|----------------|-------------------------------|
| `main`         | 8.14–9.5                      |
| `gradle96`     | 9.6–9.8                       |

在未來的 Kotlin 版本中，將會加入更多變體。

若要檢查你的組建使用了哪個變體，請啟用 [`--info` 記錄層級](https://docs.gradle.org/current/userguide/logging.html#sec:choosing_a_log_level)，並在輸出中尋找以 `Using Kotlin Gradle plugin` 開頭的字串，例如 `Using Kotlin Gradle plugin main variant`。

## 疑難排解 {id="troubleshooting"}

> 以下是 Gradle 中變體選取部分已知問題的因應措施：
> * [pluginManagement 中的 ResolutionStrategy 無法用於具有多變體的外掛程式](https://github.com/gradle/gradle/issues/20545)
> * [當外掛程式作為 `buildSrc` 通用相依性新增時，外掛程式變體會被忽略](https://github.com/gradle/gradle/issues/20847)
>
{style="note"}

### Gradle 無法在自訂 configuration 中選取 KGP 變體 {id="gradle-can-t-select-a-kgp-variant-in-a-custom-configuration"}

Gradle 無法在自訂 configuration 中選取 KGP 變體是符合預期的情況。
如果你使用自訂 Gradle configuration：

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

並且想要新增對 Kotlin Gradle 外掛程式的相依性，例如：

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

你需要將下列屬性新增至你的 `customConfiguration` 中：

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
            // 如果你想相依於特定的 KGP 變體：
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
            // 如果你想相依於特定的 KGP 變體：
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

否則，你將會收到類似如下的錯誤：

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

## 後續步驟 {id="what-s-next"}

進一步了解 [Gradle 基礎知識與詳細資訊](https://docs.gradle.org/current/userguide/userguide.html)。