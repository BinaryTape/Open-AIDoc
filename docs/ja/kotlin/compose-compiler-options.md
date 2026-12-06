[//]: # (title: Compose コンパイラオプション DSL)

Compose コンパイラ Gradle プラグインは、さまざまなコンパイラオプションを設定するための DSL を提供しています。
プラグインを適用しているモジュールの `build.gradle.kts` ファイル内の `composeCompiler {}` ブロックで、これを使用してコンパイラを設定できます。

指定できるオプションには次の 2 種類があります。

* 一般的なコンパイラ設定：任意のプロジェクトにおいて必要に応じて有効化または無効化できます。
* フィーチャーフラグ：新規および実験的な機能を有効化または無効化します。これらは最終的にベースラインの一部となる予定です。

Compose コンパイラ Gradle プラグイン API リファレンスにある[利用可能な一般設定の一覧](https://kotlinlang.org/api/kotlin-gradle-plugin/compose-compiler-gradle-plugin/org.jetbrains.kotlin.compose.compiler.gradle/-compose-compiler-gradle-plugin-extension/)および[サポートされているフィーチャーフラグの一覧](https://kotlinlang.org/api/kotlin-gradle-plugin/compose-compiler-gradle-plugin/org.jetbrains.kotlin.compose.compiler.gradle/-compose-feature-flag/-companion/)を参照してください。

設定例を以下に示します。

```kotlin
composeCompiler {
    includeSourceInformation = true

    featureFlags = setOf(
        ComposeFeatureFlag.PausableComposition.disabled(),
        ComposeFeatureFlag.OptimizeNonSkippingGroups
    )
}
```

> Gradle プラグインは、Kotlin 2.0 より前は手動でのみ指定されていたいくつかの Compose コンパイラオプションに対してデフォルト値を提供します。
> たとえば、それらのいずれかを `freeCompilerArgs` で設定している場合、Gradle はオプションの重複エラー（duplicate options error）を報告します。
>
{style="warning"}

## フィーチャーフラグの目的と使用法 {id="purpose-and-use-of-feature-flags"}

新しいフラグが継続的にロールアウトおよび非推奨化される中で、トップレベルプロパティへの変更を最小限に抑えるため、フィーチャーフラグは個別のオプションセットとして整理されています。

デフォルトで無効になっているフィーチャーフラグを有効にするには、セット内でそれを指定します。例：

```kotlin
featureFlags = setOf(ComposeFeatureFlag.OptimizeNonSkippingGroups)
```

デフォルトで有効になっているフィーチャーフラグを無効にするには、それに対して `disabled()` 関数を呼び出します。例：

```kotlin
featureFlags = setOf(ComposeFeatureFlag.PausableComposition.disabled())
```

Compose コンパイラを直接設定している場合は、次の構文を使用してフィーチャーフラグを渡します。

```none
-P plugin:androidx.compose.compiler.plugins.kotlin:featureFlag=<flag name>
```

Compose コンパイラ Gradle プラグイン API リファレンスの[サポートされているフィーチャーフラグの一覧](https://kotlinlang.org/api/kotlin-gradle-plugin/compose-compiler-gradle-plugin/org.jetbrains.kotlin.compose.compiler.gradle/-compose-feature-flag/-companion/)を参照してください。