---
search:
exclude: true
---

# --8<-- [start:prerequisites]
請確保您的環境與專案符合以下需求：

- JDK 17+
- JVM 上需使用 Kotlin 2.3.10+，JS、WasmJS 與 iOS 則需使用 2.4+
- Gradle 8.0+ 或 Maven 3.8+
# --8<-- [end:prerequisites]

# --8<-- [start:dependencies]
將 [Koog 軟件包](https://central.sonatype.com/artifact/ai.koog/koog-agents/) 新增為相依性：

=== "Gradle (Kotlin)"

    ``` kotlin title="build.gradle.kts"
    dependencies {
        // 穩定版
        implementation("ai.koog:koog-agents:1.5.0")

        // Beta
        implementation("ai.koog:koog-agents-additions:1.5.0-beta")
    }
    ```

=== "Gradle (Groovy)"

    ``` groovy title="build.gradle"
    dependencies {
        // 穩定版
        implementation 'ai.koog:koog-agents:1.5.0'

        // Beta
        implementation 'ai.koog:koog-agents-additions:1.5.0-beta'
    }
    ```

=== "Maven"

    ```xml title="pom.xml"
    <dependency>
        <!-- 穩定版 -->
        <dependency>
            <groupId>ai.koog</groupId>
            <artifactId>koog-agents-jvm</artifactId>
            <version>1.5.0</version>
        </dependency>

        <!-- Beta -->
        <dependency>
            <groupId>ai.koog</groupId>
            <artifactId>koog-agents-additions-jvm</artifactId>
            <version>1.5.0-beta</version>
        </dependency>
    </dependency>
    ```
# --8<-- [end:dependencies]

# --8<-- [start:api-key]
從 LLM 提供者取得 API 金鑰，或透過 Ollama 執行本機 LLM。
若要了解更多資訊，請參閱[快速入門](../quickstart.md)。
# --8<-- [end:api-key]