[//]: # (title: Ktor Client의 로깅)

<show-structure for="chapter" depth="2"/>
<primary-label ref="client-plugin"/>

<tldr>
<p>
<b>필수 의존성</b>: <code>io.ktor:ktor-client-logging</code>
</p>
<p>
    <b>코드 예제</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging">client-logging</a>,
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging-body-filter">client-logging-body-filter</a>
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging-kermit">client-logging-kermit</a>
</p>
</tldr>

로깅은 중요한 이벤트, 에러 또는 정보성 메시지를 기록하여 프로그램의 동작을 추적하고 문제를 진단하는 방법입니다.

Ktor는 [Logging](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-logging)
플러그인을 사용하여 HTTP 호출을 로깅하는 기능을 제공합니다. 이 플러그인은 출력을 [로거(logger)](#choose_logger)에 기록하며, 대상 플랫폼에 따라 로거를 선택하거나 자체 구현으로 대체할 수 있습니다.

> 서버 환경에서 Ktor는 애플리케이션 로깅을 위한 [Logging](server-logging.md) 플러그인과
> 클라이언트 요청 로깅을 위한 [CallLogging](server-call-logging.md) 플러그인을 제공합니다.

## 의존성 추가 {id="add_dependencies"}

`Logging` 플러그인을 사용하려면 빌드 스크립트에 다음 아티팩트를 포함하세요.

  <var name="artifact_name" value="ktor-client-logging"/>
  <var name="ktor_version_catalog_name" value="ktorLibs.client.logging"/>
  <Tabs group="languages">
      <TabItem title="Gradle (Kotlin)" group-key="kotlin">
          <code-block lang="Kotlin" code="              implementation(%ktor_version_catalog_name%)"/>
          <note>
              위 코드 스니펫은 Ktor 의존성을 지정하기 위해 <a href="server-dependencies.topic#using-version-catalog">
              Ktor 버전 카탈로그</a>를 사용합니다.
          </note>
      </TabItem>
      <TabItem title="Gradle (Groovy)" group-key="groovy">
          <code-block lang="Groovy" code="              implementation %ktor_version_catalog_name%"/>
          <note>
              위 코드 스니펫은 Ktor 의존성을 지정하기 위해 <a href="server-dependencies.topic#using-version-catalog">
              Ktor 버전 카탈로그</a>를 사용합니다.
          </note>
      </TabItem>
      <TabItem title="Maven" group-key="maven">
          <code-block lang="XML" code="              &lt;dependency&gt;&#10;                  &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                  &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                  &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;              &lt;/dependency&gt;"/>
      </TabItem>
  </Tabs>
  <tip>
      Ktor 클라이언트에 필요한 아티팩트에 대해 자세히 알아보려면 <Links href="client-dependencies.md" summary="기존 프로젝트에 클라이언트 의존성을 추가하는 방법을 알아봅니다.">클라이언트 의존성 추가</Links>를 참고하세요.
  </tip>

대상 플랫폼과 사용하는 [로거](#choose_logger)에 따라 아래 설명과 같이 로깅 구현체가 추가로 필요할 수 있습니다.

### JVM {id="jvm"}

<snippet id="jvm-logging">
  <p>
    <a href="client-engines.md#jvm">JVM</a>에서 Ktor는 로깅 추상화 계층으로 Simple Logging Facade for Java
    (<a href="https://www.slf4j.org/">SLF4J</a>)를 사용합니다. SLF4J는 로깅 API를 기본 로깅 구현체와 분리하여
    애플리케이션의 요구사항에 가장 적합한 로깅 프레임워크를 통합할 수 있도록 해줍니다.
    일반적으로 <a href="https://logback.qos.ch/">Logback</a>이나
    <a href="https://logging.apache.org/log4j">Log4j</a>를 많이 사용합니다. 별도의 프레임워크가 제공되지 않으면 SLF4J는 기본적으로 로깅을 사실상 비활성화하는 NOP(no-operation) 구현체를 사용합니다.
  </p>

  <p>
    기본 로거를 사용하는 경우 로그 출력을 확인하려면 <a href="https://logback.qos.ch/">Logback</a>과 같은
    SLF4J 구현체 아티팩트를 포함해야 합니다.
  </p>
  <var name="group_id" value="ch.qos.logback"/>
  <var name="artifact_name" value="logback-classic"/>
  <var name="version" value="logback_version"/>
  <Tabs group="languages">
      <TabItem title="Gradle (Kotlin)" group-key="kotlin">
          <code-block lang="Kotlin" code="              implementation(&quot;%group_id%:%artifact_name%:$%version%&quot;)"/>
      </TabItem>
      <TabItem title="Gradle (Groovy)" group-key="groovy">
          <code-block lang="Groovy" code="              implementation &quot;%group_id%:%artifact_name%:$%version%&quot;"/>
      </TabItem>
      <TabItem title="Maven" group-key="maven">
          <code-block lang="XML" code="              &lt;dependency&gt;&#10;                  &lt;groupId&gt;%group_id%&lt;/groupId&gt;&#10;                  &lt;artifactId&gt;%artifact_name%&lt;/artifactId&gt;&#10;                  &lt;version&gt;${%version%}&lt;/version&gt;&#10;              &lt;/dependency&gt;"/>
      </TabItem>
  </Tabs>
</snippet>

### Android, Native, JavaScript, Wasm {id="other_platforms"}

추가 의존성이 필요하지 않습니다. Android에서는 [`Logger.ANDROID`](#choose_logger) 로거를 사용하여 Logcat에 메시지를 출력합니다. Native, JavaScript, Wasm 타깃의 경우 기본 로거가 표준 출력(standard output)으로 메시지를 출력합니다.

## Logging 설치 {id="install_plugin"}

`Logging`을 설치하려면 [클라이언트 구성 블록](client-create-and-configure.md#configure-client) 내부의 `install` 함수에 전달하세요.

```kotlin
import io.ktor.client.*
import io.ktor.client.engine.cio.*
import io.ktor.client.plugins.logging.*
//...
val client = HttpClient(CIO) {
    install(Logging)
}
```

## Logging 구성 {id="configure_plugin"}

`Logging` 플러그인 구성은 [`LoggingConfig`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-logging-config) 클래스를 통해 제공되며, 다음 프로퍼티와 함수를 포함합니다.

`logger`
: 로그 메시지를 수신할 [`Logger`](#choose_logger) 인스턴스를 지정합니다. 기본값은 `Logger.DEFAULT`입니다.

`level`
: 로깅할 정보의 양을 지정합니다. 기본값은 `LogLevel.HEADERS`입니다. 사용 가능한 레벨은 다음과 같습니다:
  * `LogLevel.NONE`은 로깅을 비활성화합니다.
  * `LogLevel.INFO`는 요청 메서드, URL, 응답 상태를 로깅합니다.
  * `LogLevel.HEADERS`는 `INFO` 데이터와 요청 및 응답 헤더를 로깅합니다.
  * `LogLevel.BODY`는 `INFO` 데이터와 요청 및 응답 본문(body)을 로깅합니다.
  * `LogLevel.ALL`은 위의 모든 항목을 로깅합니다.

`format`
: 출력 형식을 지정합니다. `LoggingFormat.Default`는 Ktor 형식을 사용하며, `LoggingFormat.OkHttp`는 OkHttp에서 마이그레이션하는 경우 더 익숙할 수 있는 [OkHttp 로깅 인터셉터](https://github.com/square/okhttp/tree/master/okhttp-logging-interceptor)의 형식을 사용합니다. `bodyFilter`가 적용되려면 OkHttp 형식이 필요합니다.

`filter()`
: 지정된 조건(predicate)과 일치하는 요청만 로깅합니다. 아래 예제에서는 `ktor.io`로 보낸 요청만 로그에 기록됩니다.

`sanitizeHeader()`
: 민감한 헤더의 값을 플레이스홀더로 대체하여 로그에 노출되지 않도록 합니다. 기본 플레이스홀더는 `***`입니다. 아래 예제에서는 `Authorization` 헤더 값이 마스킹(sanitize)됩니다.

`bodyFilter`
: 본문 로깅이 활성화되었을 때 요청 및 응답 본문이 로그에 표시되는 방식을 결정하는 [`LogBodyFilter`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-log-body-filter/)를 지정합니다. 예를 들어 대용량 본문을 잘라내거나 민감한 데이터를 숨기는 데 사용할 수 있습니다. 이 필터는 `format`이 `LoggingFormat.OkHttp`로 설정된 경우에만 적용됩니다. 자세한 내용은 [로깅되는 본문 필터링](#body_filter)을 참고하세요.

다음은 구성 예제입니다:

```kotlin
package com.example

import io.ktor.client.*
import io.ktor.client.engine.cio.*
import io.ktor.client.plugins.logging.*
import io.ktor.client.request.*
import io.ktor.client.statement.*
import io.ktor.http.*
import kotlinx.coroutines.runBlocking

fun main() {
    runBlocking {
        val client = HttpClient(CIO) {
            install(Logging) {
                logger = Logger.DEFAULT
                level = LogLevel.HEADERS
                filter { request ->
                    request.url.host.contains("ktor.io")
                }
                sanitizeHeader { header -> header == HttpHeaders.Authorization }
            }
        }

        val response1: HttpResponse = client.get("https://ktor.io/")
        val response2: HttpResponse = client.get("https://jetbrains.com/")
    }
}
```

> 전체 예제는
> [client-logging](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging)을 참고하세요.
>
{style="tip"}

### 로거 선택 {id="choose_logger"}

Ktor는 다음과 같은 기본 내장 로거를 제공합니다:

| 로거 | 설명 |
|------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `Logger.DEFAULT` | 기본 로거입니다. JVM에서는 [SLF4J](#jvm)에 위임하여 `INFO` 레벨로 메시지를 로깅합니다. 다른 플랫폼에서는 `Logger.SIMPLE`과 동일하게 동작합니다. |
| `Logger.SIMPLE`  | `println()`을 사용하여 표준 출력으로 메시지를 출력합니다. |
| `Logger.ANDROID` | JVM에서 사용할 수 있습니다. Android에서는 SLF4J 구현체를 찾을 수 없는 경우 Logcat에 메시지를 출력하고, 찾은 경우에는 SLF4J에 기록합니다. 또한 Android의 최대 로그 항목 길이를 초과하는 메시지를 분할합니다. |
| `Logger.EMPTY`   | 모든 메시지를 버립니다. 테스트 시 유용합니다. |

예를 들어 Android에서 HTTP 호출을 Logcat에 로깅하려면 다음과 같이 `logger` 프로퍼티를 설정합니다:

```kotlin
install(Logging) {
    logger = Logger.ANDROID
}
```

### 커스텀 로거 사용 {id="custom_logger"}

Ktor의 로그 메시지를 다른 로깅 라이브러리로 전달하려면 `Logger` 인스턴스를 생성하고 `log()` 함수를 오버라이드합니다. 이는 모든 타깃에서 단일 멀티플랫폼 로깅 라이브러리를 사용할 수 있는 [멀티플랫폼 프로젝트](client-create-multiplatform-application.md)에서 유용합니다.

아래 예제는 [Kermit](https://github.com/touchlab/Kermit) 멀티플랫폼 로깅 라이브러리를 사용하여 HTTP 호출을 로깅하는 방법을 보여줍니다. Ktor와 Kermit 모두 `Logger` 타입을 정의하고 있으므로 Kermit 로거를 별칭(alias)으로 임포트합니다:

```kotlin
import co.touchlab.kermit.Logger as KermitLogger

fun main() {
    runBlocking {
        val kermit = KermitLogger.withTag("HTTP Client")
        val client = HttpClient(CIO) {
            install(Logging) {
                logger = object : Logger {
                    override fun log(message: String) {
                        kermit.v { message }
                    }
                }
                level = LogLevel.HEADERS
            }
        }

        val response: HttpResponse = client.get("https://ktor.io/")
    }
}
```

> 전체 예제는
> [client-logging-kermit](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging-kermit)을 참고하세요.
>
{style="tip"}

### 로깅되는 본문 필터링 {id="body_filter"}

본문 로깅이 활성화되었을 때 커스텀 `bodyFilter`를 제공하여 로깅할 요청 및 응답 본문과 이들이 로그에 표시되는 방식을 제어할 수 있습니다. 예를 들어 바이너리 콘텐츠를 제외하거나 대용량 페이로드를 잘라내고, 민감한 데이터를 가릴 때 유용합니다.

> `bodyFilter` 프로퍼티는 `format`이 `LoggingFormat.OkHttp`로 설정된 경우에만 적용됩니다. 기본 형식인 `LoggingFormat.Default`에서는 필터가 무시되며 바이너리 콘텐츠를 포함한 본문이 필터링 없이 텍스트로 로깅됩니다.
>
{style="note"}

필터를 생성하려면 다음 인터페이스 중 하나를 구현하세요:

* [`LogBodyFilter`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-log-body-filter/): `filterRequest()` 및 `filterResponse()` 함수에서 요청 본문과 응답 본문을 각각 개별적으로 처리합니다. 두 함수 모두 요청 URL도 함께 전달받습니다.
* [`CommonLogBodyFilter`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-common-log-body-filter/): 요청과 응답 모두에 동일한 로직을 적용합니다. 이는 함수형 인터페이스이므로 콘텐츠 길이(content length), 콘텐츠 타입(content type), 헤더, 그리고 본문을 `ByteReadChannel`로 전달받는 람다를 사용해 생성할 수 있습니다.

이 필터는 로그에 기록될 내용을 정의하는 [`BodyFilterResult`](https://api.ktor.io/ktor-client-logging/io.ktor.client.plugins.logging/-body-filter-result/)를 반환합니다:

`BodyFilterResult.BufferContent`
: 지정된 문자셋으로 디코딩하여 제공된 버퍼의 내용을 로깅합니다. 잘라내거나 민감한 정보를 수정한 본문 등 변형된 형태의 본문을 로깅하려면 수정된 콘텐츠가 포함된 버퍼를 전달하세요.

`BodyFilterResult.Skip`
: 로그에서 본문을 생략합니다. 선택적 사유와 바이트 크기가 로그 줄에 포함됩니다(예: `<-- END HTTP (68ms, unsupported body omitted)`).

`BodyFilterResult.Empty`
: 본문을 비어 있는 상태로 로깅합니다(예: `<-- END HTTP (68ms, 0-byte body)`).

아래 예제는 `text/*` 콘텐츠 타입인 본문만 로깅하고 그 외의 모든 본문은 생략합니다:

```kotlin
install(Logging) {
    logger = Logger.SIMPLE
    level = LogLevel.ALL
    format = LoggingFormat.OkHttp
    bodyFilter = CommonLogBodyFilter { _, contentType, _, body ->
        when (contentType?.contentType) {
            "text" -> BodyFilterResult.BufferContent(body.readBuffer(), Charsets.UTF_8)
            else -> BodyFilterResult.Skip("unsupported")
        }
    }
}
```

> 전체 예제는
> [client-logging-body-filter](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-logging-body-filter)를 참고하세요.
>
{style="tip"}