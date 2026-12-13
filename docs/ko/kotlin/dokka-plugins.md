[//]: # (title: Dokka 플러그인)

> 이 가이드는 Dokka Gradle 플러그인(DGP) v2 모드에 적용됩니다. DGP v1 모드는 더 이상 지원되지 않습니다.
> v1에서 v2 모드로 업그레이드하려면 [마이그레이션 가이드](dokka-migration.md)를 참고하세요.
>
{style="note"}

Dokka는 처음부터 쉽게 확장하고 고도로 커스터마이징할 수 있도록 설계되었으므로, 커뮤니티에서 기본으로 제공되지 않는 부족한 기능이나 매우 구체적인 요구사항을 위한 플러그인을 직접 구현할 수 있습니다.

Dokka 플러그인은 다른 프로그래밍 언어 소스 지원부터 독특한 출력 형식 지원에 이르기까지 그 범위가 매우 넓습니다. 고유한 KDoc 태그나 애너테이션에 대한 지원을 추가하고, KDoc 설명에 있는 다양한 DSL을 렌더링하는 방법을 Dokka에 지정하거나, 회사의 웹사이트에 자연스럽게 녹아들도록 Dokka 페이지의 디자인을 시각적으로 개편하고, 다른 도구와 연동하는 등 수많은 작업이 가능합니다.

Dokka 플러그인을 제작하는 방법을 알아보려면 [개발자 가이드](https://kotlin.github.io/dokka/%dokkaVersion%/developer_guide/introduction/)를 참조하세요.

## Dokka 플러그인 적용하기 {id="apply-dokka-plugins"}

Dokka 플러그인은 별도의 아티팩트로 배포되므로, Dokka 플러그인을 적용하려면 의존성으로 추가하기만 하면 됩니다. 그 후에는 플러그인이 자체적으로 Dokka를 확장하므로 추가 작업이 필요하지 않습니다.

> 동일한 확장 포인트(extension points)를 사용하거나 유사한 방식으로 작동하는 플러그인은 서로 간섭을 일으킬 수 있습니다.
> 이로 인해 시각적인 버그, 일반적인 정의되지 않은 동작(undefined behavior), 심지어 빌드 실패가 발생할 수 있습니다. 하지만 Dokka는 변경 가능한 데이터 구조나 객체를 노출하지 않으므로 동시성 문제로 이어지지는 않습니다.
>
> 이러한 문제가 발생하면 어떤 플러그인이 적용되어 있고 각 플러그인이 어떤 작업을 수행하는지 확인하는 것이 좋습니다.
> 
{style="note"}

프로젝트에 [mathjax 플러그인](https://github.com/Kotlin/dokka/tree/%dokkaVersion%/dokka-subprojects/plugin-mathjax)을 적용하는 방법을 살펴보겠습니다.

<tabs group="build-script">
<tab title="Gradle Kotlin DSL" group-key="kotlin">

```kotlin
plugins {
    id("org.jetbrains.dokka") version "%dokkaVersion%"
}

dependencies {
    dokkaPlugin("org.jetbrains.dokka:mathjax-plugin")
}
```

> * 내장 플러그인(HTML 및 Javadoc 등)은 항상 자동으로 적용됩니다. 해당 플러그인은 설정만 하면 되며, 의존성을 따로 선언할 필요가 없습니다.
>
> * 멀티모듈 프로젝트(멀티프로젝트 빌드)를 문서화할 때는 [서브프로젝트 간에 Dokka 설정 및 플러그인을 공유](dokka-gradle.md#multi-project-configuration)해야 합니다.
> 
{style="note"}

</tab>
<tab title="Gradle Groovy DSL" group-key="groovy">

```groovy
plugins {
    id 'org.jetbrains.dokka' version '%dokkaVersion%'
}

dependencies {
    dokkaPlugin 'org.jetbrains.dokka:mathjax-plugin'
}
```

> [멀티프로젝트](dokka-gradle.md#multi-project-configuration) 빌드를 문서화할 때는 [서브프로젝트 간에 Dokka 설정 및 플러그인을 공유](dokka-gradle.md#multi-project-configuration)해야 합니다.
>
{style="note"}

</tab>
<tab title="Maven" group-key="mvn">

```xml
<plugin>
    <groupId>org.jetbrains.dokka</groupId>
    <artifactId>dokka-maven-plugin</artifactId>
    ...
    <configuration>
        <dokkaPlugins>
            <plugin>
                <groupId>org.jetbrains.dokka</groupId>
                <artifactId>mathjax-plugin</artifactId>
                <version>%dokkaVersion%</version>
            </plugin>
        </dokkaPlugins>
    </configuration>
</plugin>
```

</tab>
<tab title="CLI" group-key="cli">

[CLI](dokka-cli.md) 러너를 [명령줄 옵션](dokka-cli.md#run-with-command-line-options)과 함께 사용하는 경우, Dokka 플러그인은 `-pluginsClasspath`에 `.jar` 파일로 전달되어야 합니다.

```Shell
java -jar dokka-cli-%dokkaVersion%.jar \
     -pluginsClasspath "./dokka-base-%dokkaVersion%.jar;...;./mathjax-plugin-%dokkaVersion%.jar" \
     ...
```

[JSON 설정](dokka-cli.md#run-with-json-configuration)을 사용하는 경우, Dokka 플러그인은 `pluginsClasspath` 아래에 지정되어야 합니다.

```json
{
  ...
  "pluginsClasspath": [
    "./dokka-base-%dokkaVersion%.jar",
    "...",
    "./mathjax-plugin-%dokkaVersion%.jar"
  ],
  ...
}
```

</tab>
</tabs>

## Dokka 플러그인 설정하기 {id="configure-dokka-plugins"}

Dokka 플러그인은 자체 설정 옵션을 가질 수도 있습니다. 어떤 옵션을 사용할 수 있는지 확인하려면 사용 중인 플러그인의 문서를 참조하세요.

에셋에 커스텀 이미지 추가(`customAssets` 옵션), 커스텀 스타일시트 추가(`customStyleSheets` 옵션), 수정된 푸터 메시지 추가(`footerMessage` 옵션)를 통해 기본 제공되는 HTML 플러그인을 설정하는 방법을 살펴보겠습니다.

<tabs group="build-script">
<tab title="Gradle Kotlin DSL" group-key="kotlin">

타입 안전(type-safe)한 방식으로 Dokka 플러그인을 설정하려면 `dokka.pluginsConfiguration {}` 블록을 사용합니다.

```kotlin
dokka {
    pluginsConfiguration.html {
        customAssets.from("logo.png")
        customStyleSheets.from("styles.css")
        footerMessage.set("(c) Your Company")
    }
}
```

Dokka 플러그인 설정의 예는 [Dokka 버전 관리 플러그인 예제](https://github.com/Kotlin/dokka/tree/master/examples/gradle-v2/versioning-multimodule-example)를 참조하세요.

Dokka에서는 [커스텀 플러그인 설정](https://github.com/Kotlin/dokka/blob/v2.3.1/examples/gradle-v2/custom-dokka-plugin-example/demo-library/build.gradle.kts)을 통해 기능을 확장하고 문서 생성 프로세스를 수정할 수 있습니다.

</tab>
<tab title="Gradle Groovy DSL" group-key="groovy">

```groovy
dokka {
    pluginsConfiguration {
        html {
            customAssets.from("logo.png")
            customStyleSheets.from("styles.css")
            footerMessage.set("(c) Your Company")
        }
    }
}
```

</tab>
<tab title="Maven" group-key="mvn">

```xml
<plugin>
    <groupId>org.jetbrains.dokka</groupId>
    <artifactId>dokka-maven-plugin</artifactId>
    ...
    <configuration>
        <pluginsConfiguration>
            <!-- 플러그인의 정규화된 이름(FQCN) -->
            <org.jetbrains.dokka.base.DokkaBase>
                <!-- 이름별 옵션 -->
                <customAssets>
                    <asset>${project.basedir}/my-image.png</asset>
                </customAssets>
                <customStyleSheets>
                    <stylesheet>${project.basedir}/my-styles.css</stylesheet>
                </customStyleSheets>
                <footerMessage>(c) MyOrg 2022 Maven</footerMessage>
            </org.jetbrains.dokka.base.DokkaBase>
        </pluginsConfiguration>
    </configuration>
</plugin>
```

</tab>
<tab title="CLI" group-key="cli">

[CLI](dokka-cli.md) 러너를 [명령줄 옵션](dokka-cli.md#run-with-command-line-options)과 함께 사용하는 경우, `fullyQualifiedPluginName=json` 형태의 JSON 구성을 받는 `-pluginsConfiguration` 옵션을 사용합니다.

여러 플러그인을 설정해야 하는 경우 `^^`로 구분하여 여러 값을 전달할 수 있습니다.

```Bash
java -jar dokka-cli-%dokkaVersion%.jar \
     ...
     -pluginsConfiguration "org.jetbrains.dokka.base.DokkaBase={\"customAssets\": [\"my-image.png\"], \"customStyleSheets\": [\"my-styles.css\"], \"footerMessage\": \"(c) 2022 MyOrg CLI\"}"
```

[JSON 설정](dokka-cli.md#run-with-json-configuration)을 사용하는 경우, `values`에 JSON 구성을 받는 유사한 `pluginsConfiguration` 배열이 존재합니다.

```json
{
  "moduleName": "Dokka Example",
  "pluginsConfiguration": [
    {
      "fqPluginName": "org.jetbrains.dokka.base.DokkaBase",
      "serializationFormat": "JSON",
      "values": "{\"customAssets\": [\"my-image.png\"], \"customStyleSheets\": [\"my-styles.css\"], \"footerMessage\": \"(c) 2022 MyOrg\"}"
    }
  ]
}
```

</tab>
</tabs>

## 주요 플러그인 {id="notable-plugins"}

다음은 유용하게 활용할 수 있는 몇 가지 주요 Dokka 플러그인입니다.

| **이름**                                                                                                                           | **설명**                                                                                              |
|------------------------------------------------------------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------------------|
| [Android documentation plugin](https://github.com/Kotlin/dokka/tree/%dokkaVersion%/dokka-subprojects/plugin-android-documentation) | Android에서의 문서화 환경을 개선합니다.                                                             |
| [Versioning plugin](https://github.com/Kotlin/dokka/tree/%dokkaVersion%/dokka-subprojects/plugin-versioning)                       | 버전 선택기를 추가하고 애플리케이션/라이브러리의 다양한 버전에 맞춰 문서를 구성하도록 돕습니다. |
| [MermaidJS HTML plugin](https://github.com/glureau/dokka-mermaid)                                                                  | KDoc에 작성된 [MermaidJS](https://mermaid-js.github.io/mermaid/#/) 다이어그램 및 시각화 요소를 렌더링합니다.      |
| [Mathjax HTML plugin](https://github.com/Kotlin/dokka/tree/%dokkaVersion%/dokka-subprojects/plugin-mathjax)                        | KDoc에 작성된 수학 공식을 보기 좋게 서식화(pretty print)합니다.                                                                     |
| [Kotlin as Java plugin](https://github.com/Kotlin/dokka/tree/%dokkaVersion%/dokka-subprojects/plugin-kotlin-as-java)               | Java 관점에서 본 Kotlin 시그니처를 렌더링합니다.                                                    |
| [GFM plugin](https://github.com/Kotlin/dokka/tree/master/dokka-subprojects/plugin-gfm)                                                                                                                     | GitHub Flavoured Markdown 형식으로 문서를 생성하는 기능을 추가합니다.                               |
| [Jekyll plugin](https://github.com/Kotlin/dokka/tree/master/dokka-subprojects/plugin-jekyll)                                                                                                                                                                                                           | Jekyll Flavoured Markdown 형식으로 문서를 생성하는 기능을 추가합니다.                               |

Dokka 플러그인 제작자로서 이 목록에 플러그인을 추가하고 싶다면 [Slack](dokka-introduction.md#community) 또는 [GitHub](https://github.com/Kotlin/dokka/)를 통해 메인테이너에게 문의하세요.