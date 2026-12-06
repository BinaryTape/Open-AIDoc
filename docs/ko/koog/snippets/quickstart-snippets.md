---
search:
exclude: true
---

# --8<-- [start:prerequisites]
환경과 프로젝트가 다음 요구 사항을 충족하는지 확인하세요:

- JDK 17 이상
- Kotlin: JVM 환경의 경우 2.3.10 이상, JS, WasmJS 및 iOS 환경의 경우 2.4 이상
- Gradle 8.0 이상 또는 Maven 3.8 이상
# --8<-- [end:prerequisites]

# --8<-- [start:dependencies]
[Koog 패키지](https://central.sonatype.com/artifact/ai.koog/koog-agents/)를 의존성으로 추가하세요:

=== "Gradle (Kotlin)"

    ``` kotlin title="build.gradle.kts"
    dependencies {
        // 안정 버전 (Stable)
        implementation("ai.koog:koog-agents:1.4.0")

        // 베타 버전 (Beta)
        implementation("ai.koog:koog-agents-additions:1.4.0-beta")
    }
    ```

=== "Gradle (Groovy)"

    ``` groovy title="build.gradle"
    dependencies {
        // 안정 버전 (Stable)
        implementation 'ai.koog:koog-agents:1.4.0'

        // 베타 버전 (Beta)
        implementation 'ai.koog:koog-agents-additions:1.4.0-beta'
    }
    ```

=== "Maven"

    ```xml title="pom.xml"
    <dependency>
        <!-- 안정 버전 (Stable) -->
        <dependency>
            <groupId>ai.koog</groupId>
            <artifactId>koog-agents-jvm</artifactId>
            <version>1.4.0</version>
        </dependency>

        <!-- 베타 버전 (Beta) -->
        <dependency>
            <groupId>ai.koog</groupId>
            <artifactId>koog-agents-additions-jvm</artifactId>
            <version>1.4.0-beta</version>
        </dependency>
    </dependency>
    ```
# --8<-- [end:dependencies]

# --8<-- [start:api-key]
LLM 제공자로부터 API 키를 발급받거나 Ollama를 통해 로컬 LLM을 실행하세요.
자세한 내용은 [빠른 시작(Quickstart)](../quickstart.md)을 참조하세요.
# --8<-- [end:api-key]