[//]: # (title: Gradle プラグインバリアントのサポート)

Gradle 7.0 では、Gradle プラグイン作成者向けの新機能である[バリアント付きプラグイン（plugins with variants）](https://docs.gradle.org/7.0/userguide/implementing_gradle_plugins.html#plugin-with-variants)が導入されました。
この機能により、古い Gradle バージョンとの互換性を維持しながら、最新の Gradle 機能へのサポートを追加することが容易になります。
詳細については、[Gradle でのバリアント選択（variant selection in Gradle）](https://docs.gradle.org/current/userguide/variant_model.html)を参照してください。

Gradle プラグインバリアントを使用することで、Kotlin チームは Gradle のバージョンごとに異なる Kotlin Gradle プラグイン（KGP）バリアントを提供できます。
その目的は、サポートされている最も古い Gradle バージョンに対応する `main` バリアントでベースとなる Kotlin コンパイルをサポートすることです。各バリアントには、対応するリリースの Gradle 機能向けの実装が含まれます。最新のバリアントは、最新の Gradle 機能セットをサポートします。このアプローチにより、機能制限付きで古い Gradle バージョンのサポートを延長することが可能になります。

現在、Kotlin Gradle プラグインには以下のバリアントが存在します。

| バリアント名 | 対応する Gradle バージョン |
|---|---|
| `main` | 8.14–9.5 |
| `gradle96` | 9.6–9.8 |

今後の Kotlin リリースでは、さらにバリアントが追加される予定です。

ビルドがどのバリアントを使用しているかを確認するには、[`--info` ログレベル](https://docs.gradle.org/current/userguide/logging.html#sec:choosing_a_log_level)を有効にし、出力から `Using Kotlin Gradle plugin` で始まる文字列（例: `Using Kotlin Gradle plugin main variant`）を探してください。

## トラブルシューティング {id="troubleshooting"}

> Gradle でのバリアント選択に関するいくつかの既知の問題に対する回避策は以下のとおりです。
> * [ResolutionStrategy in pluginManagement is not working for plugins with multivariants](https://github.com/gradle/gradle/issues/20545)
> * [Plugin variants are ignored when a plugin is added as the `buildSrc` common dependency](https://github.com/gradle/gradle/issues/20847)
>
{style="note"}

### Gradle がカスタム configuration で KGP バリアントを選択できない {id="gradle-can-t-select-a-kgp-variant-in-a-custom-configuration"}

カスタム configuration（構成）において Gradle が KGP バリアントを選択できないのは想定された動作です。
カスタム Gradle configuration を使用しており：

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

Kotlin Gradle プラグインへの依存関係を追加したい場合（例）：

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

`customConfiguration` に以下の属性（attributes）を追加する必要があります。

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
            // 特定の KGP バリアントに依存させたい場合:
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
            // 特定の KGP バリアントに依存させたい場合:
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

そうしない場合、以下のようなエラーが発生します。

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

## 次のステップ {id="what-s-next"}

[Gradle の基本と詳細（Gradle basics and specifics）](https://docs.gradle.org/current/userguide/userguide.html)について詳しく学びましょう。