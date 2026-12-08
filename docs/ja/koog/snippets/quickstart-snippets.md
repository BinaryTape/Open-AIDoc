---
search:
exclude: true
---

# --8<-- [start:prerequisites]
環境およびプロジェクトが以下の要件を満たしていることを確認してください。

- JDK 17 以上
- JVM では Kotlin 2.3.10 以上、JS、WasmJS、iOS では 2.4 以上
- Gradle 8.0 以上、または Maven 3.8 以上
# --8<-- [end:prerequisites]

# --8<-- [start:dependencies]
[Koog パッケージ](https://central.sonatype.com/artifact/ai.koog/koog-agents/)を依存関係として追加します。

=== "Gradle (Kotlin)"

    ``` kotlin title="build.gradle.kts"
    dependencies {
        // Stable
        implementation("ai.koog:koog-agents:1.4.0")

        // Beta
        implementation("ai.koog:koog-agents-additions:1.4.0-beta")
    }
    ```

=== "Gradle (Groovy)"

    ``` groovy title="build.gradle"
    dependencies {
        // Stable
        implementation 'ai.koog:koog-agents:1.4.0'

        // Beta
        implementation 'ai.koog:koog-agents-additions:1.4.0-beta'
    }
    ```

=== "Maven"

    ```xml title="pom.xml"
    <dependency>
        <!-- Stable -->
        <dependency>
            <groupId>ai.koog</groupId>
            <artifactId>koog-agents-jvm</artifactId>
            <version>1.4.0</version>
        </dependency>

        <!-- Beta -->
        <dependency>
            <groupId>ai.koog</groupId>
            <artifactId>koog-agents-additions-jvm</artifactId>
            <version>1.4.0-beta</version>
        </dependency>
    </dependency>
    ```
# --8<-- [end:dependencies]

# --8<-- [start:api-key]
LLM プロバイダーから API キーを取得するか、Ollama を使用してローカル LLM を実行します。
詳細については、[クイックスタート](../quickstart.md)を参照してください。
# --8<-- [end:api-key]