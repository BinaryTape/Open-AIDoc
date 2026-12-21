[//]: # (title: 응답 전송하기)

<show-structure for="chapter" depth="2"/>

<link-summary>다양한 유형의 응답을 전송하는 방법을 알아봅니다.</link-summary>

Ktor를 사용하면 수신되는 [요청](server-requests.md)을 처리하고 [라우트 핸들러](server-routing.md#define_route) 내부에서 응답을 전송할 수 있습니다. 일반 텍스트, HTML 문서 및 템플릿, 직렬화된 데이터 객체 등 다양한 유형의 응답을 전송할 수 있습니다. 또한 콘텐츠 타입(content type), 헤더, 쿠키, 상태 코드와 같은 다양한 [응답 파라미터](#parameters)를 구성할 수도 있습니다.

라우트 핸들러 내부에서는 응답 작업을 위해 다음과 같은 API를 사용할 수 있습니다:
* [`call.respondText()`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/respond-text.html) 및 [`call.respondHtml()`](https://api.ktor.io/ktor-server-html-builder/io.ktor.server.html/respond-html.html)과 같이 [특정 콘텐츠 타입을 전송](#payload)하기 위한 일련의 함수.
* [`call.respondTextWriter()`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/respond-text-writer.html), [`call.respondOutputStream()`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/respond-output-stream.html), [`call.respondBytesWriter()`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/respond-bytes-writer.html)와 같이 [텍스트 스트리밍](#streaming-text) 및 [바이너리 스트리밍](#streaming-binary) 응답을 위한 함수.
* 응답 내에서 [모든 데이터 타입을 전송](#payload)할 수 있는 [`call.respond()`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/respond.html) 함수. [ContentNegotiation](server-serialization.md) 플러그인이 설치되어 있으면 특정 형식으로 직렬화된 데이터 객체를 전송할 수 있습니다.
* 상태 코드 설정, 헤더 추가 및 쿠키 구성을 위한 [응답 파라미터](#parameters) 접근을 제공하는 [`ApplicationResponse`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/-application-response/index.html) 객체를 반환하는 [`call.response()`](https://api.ktor.io/ktor-server-core/io.ktor.server.application/-application-call/response.html) 프로퍼티.
* 리다이렉트 응답을 전송하기 위한 [`call.respondRedirect()`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/respond-redirect.html) 함수.

## 응답 페이로드 설정 {id="payload"}

### 일반 텍스트 {id="plain-text"}

일반 텍스트를 전송하려면 [`call.respondText()`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/respond-text.html) 함수를 사용합니다:
```kotlin
get("/") {
    call.respondText("Hello, world!")
}
```

### 스트리밍 텍스트 {id="streaming-text"}

JVM에서 텍스트를 점진적으로 스트리밍하려면 [`call.respondTextWriter()`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/respond-text-writer.html) 함수를 사용합니다.
Ktor는 [`Writer`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/io/Writer.html)를 제공하며 블록이 완료되면 자동으로 닫습니다.

버퍼링된 출력을 기본 응답 채널에서 사용할 수 있도록 하려면 `flush()` 함수를 호출합니다:

```kotlin
get("/stream") {
    call.respondTextWriter(ContentType.Text.Plain) {
        for (i in 1..5) {
            appendLine("line-$i")
            flush()
        }
    }
}
```

### 스트리밍 바이너리 {id="streaming-binary"}

JVM에서 바이너리 데이터를 스트리밍하려면 [`call.respondOutputStream()`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/respond-output-stream.html) 함수를 사용합니다.
Ktor는 [`OutputStream`](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/io/OutputStream.html)을 제공하며 블록이 완료되면 자동으로 닫습니다:

```kotlin
get("/stream-bytes") {
    call.respondOutputStream(ContentType.Application.OctetStream) {
        for (i in 1..5) {
            write("jvm chunk-$i\n".toByteArray())
            flush()
        }
    }
}
```

멀티플랫폼 애플리케이션의 경우 [`call.respondBytesWriter()`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/respond-bytes-writer.html) 함수를 사용합니다.
이 함수는 [`ByteWriteChannel`](https://api.ktor.io/ktor-io/io.ktor.utils.io/-byte-write-channel/index.html)을 제공하며, Ktor는 블록이 완료되면 이를 자동으로 닫습니다:

```kotlin
get("/stream-channel") {
    call.respondBytesWriter(ContentType.Application.OctetStream) {
        for (i in 1..5) {
            writeStringUtf8("kmp chunk-$i\n")
            flush()
        }
    }
}
```

### HTML {id="html"}

Ktor는 HTML 응답을 생성하기 위한 두 가지 주요 메커니즘을 제공합니다:
* Kotlin HTML DSL을 사용한 HTML 빌드.
* [FreeMarker](https://freemarker.apache.org/) 또는 [Velocity](https://velocity.apache.org/engine/)와 같은 JVM 템플릿 엔진을 사용한 템플릿 렌더링.

#### 전체 HTML 문서 {id="full-html-documents"}

Kotlin DSL로 빌드된 전체 HTML 문서를 전송하려면 [`call.respondHtml()`](https://api.ktor.io/ktor-server-html-builder/io.ktor.server.html/respond-html.html) 함수를 사용합니다:

```kotlin
get("/") {
    val name = "Ktor"
    call.respondHtml(HttpStatusCode.OK) {
        head {
            title {
                +name
            }
        }
        body {
            h1 {
                +"Hello from $name!"
            }
        }
    }
}
```

#### 부분 HTML 프래그먼트 {id="partial-html-fragments"}

`<html>`, `<head>`, `<body>`로 감싸지 않고 HTML의 일부분만 반환해야 하는 경우, `call.respondHtmlPartial()`을 사용할 수 있습니다:

```kotlin
get("/fragment") {
    call.respondHtmlPartial(HttpStatusCode.Created) {
        div("fragment") {
            span { +"Created!" }
        }
    }
}
```

#### 템플릿 {id="templates"}

응답으로 템플릿을 전송하려면 특정 콘텐츠와 함께 [`call.respond()`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/respond.html) 함수를 사용합니다:
```kotlin
get("/index") {
    val sampleUser = User(1, "John")
    call.respond(FreeMarkerContent("index.ftl", mapOf("user" to sampleUser)))
}
```

[`call.respondTemplate()`](https://api.ktor.io/ktor-server-freemarker/io.ktor.server.freemarker/respond-template.html) 함수를 사용할 수도 있습니다:
```kotlin
get("/index") {
    val sampleUser = User(1, "John")
    call.respondTemplate("index.ftl", mapOf("user" to sampleUser))
}
```
자세한 내용은 [템플릿(Templating)](server-templating.md) 도움말 섹션에서 확인할 수 있습니다.

### 객체 {id="object"}

Ktor에서 데이터 객체의 직렬화를 활성화하려면 [ContentNegotiation](server-serialization.md) 플러그인을 설치하고 필요한 변환기(예: JSON)를 등록해야 합니다. 그런 다음 [`call.respond()`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/respond.html) 함수를 사용하여 응답으로 데이터 객체를 전달할 수 있습니다:

```kotlin
routing {
    get("/customer/{id}") {
        val id: Int by call.parameters
        val customer: Customer = customerStorage.find { it.id == id }!!
        call.respond(customer)
```

전체 예제는 [json-kotlinx](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/json-kotlinx)를 참조하세요.

[//]: # (TODO: Check link for LocalPathFile)

### 파일 {id="file"}

클라이언트에 파일 내용으로 응답하는 데는 두 가지 방법이 있습니다:

- `File` 객체로 표현되는 파일의 경우 [`call.respondFile()`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/respond-file.html) 함수를 사용합니다.
- 주어진 `Path` 객체가 가리키는 파일의 경우 [`LocalPathContent`](https://api.ktor.io/ktor-server-core/io.ktor.server.http.content/-local-path-content/index.html) 클래스와 함께 `call.respond()` 함수를 사용합니다.

아래 예제는 파일을 전송하고 `Content-Disposition` [헤더](#headers)를 추가하여 다운로드 가능하게 만드는 방법을 보여줍니다:

```kotlin
import io.ktor.http.*
import io.ktor.server.application.*
import io.ktor.server.http.content.*
import io.ktor.server.plugins.autohead.*
import io.ktor.server.plugins.partialcontent.*
import io.ktor.server.response.*
import io.ktor.server.routing.*
import java.io.File
import java.nio.file.Path

fun Application.main() {
    install(PartialContent)
    install(AutoHeadResponse)
    routing {
        get("/download") {
            val file = File("files/ktor_logo.png")
            call.response.header(
                HttpHeaders.ContentDisposition,
                ContentDisposition.Attachment.withParameter(ContentDisposition.Parameters.FileName, "ktor_logo.png")
                    .toString()
            )
            call.respondFile(file)
        }
        get("/downloadFromPath") {
            val filePath = Path.of("files/file.txt")
            call.response.header(
                HttpHeaders.ContentDisposition,
                ContentDisposition.Attachment.withParameter(ContentDisposition.Parameters.FileName, "file.txt")
                    .toString()
            )
            call.respond(LocalPathContent(filePath))
        }
    }
```

이 샘플에서는 두 가지 플러그인을 사용합니다:
- [`PartialContent`](server-partial-content.md): 서버가 `Range` 헤더를 포함한 요청에 응답하고 콘텐츠의 일부만 전송할 수 있도록 합니다.
- [`AutoHeadResponse`](server-autoheadresponse.md): `GET`이 정의된 모든 라우트에 대해 `HEAD` 요청에 자동으로 응답하는 기능을 제공합니다. 이를 통해 클라이언트 애플리케이션은 `Content-Length` 헤더 값을 읽어 파일 크기를 확인할 수 있습니다.

전체 코드 샘플은 [download-file](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/download-file)을 참조하세요.

### 리소스 {id="resource"}

[`call.respondResource()`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/respond-resource.html) 메서드를 사용하여 <tooltip term="classpath">classpath</tooltip>의 단일 리소스를 제공할 수 있습니다.
이 메서드는 리소스 경로를 인수로 받아 다음과 같은 방식으로 구성된 응답을 전송합니다:
리소스 스트림에서 응답 본문을 읽고 파일 확장자로부터 `Content-Type` 헤더를 도출합니다.

다음 예제는 라우트 핸들러에서 이 메서드를 호출하는 방법을 보여줍니다:

```kotlin
routing {
    get("/resource") {
        call.respondResource("public/index.html")
    }
}
```

위의 예제에서는 리소스 확장자가 `.html`이므로 응답에 `Content-Type: text/html` 헤더가 포함됩니다.
편의를 위해 상대 경로와 패키지라는 리소스 위치 구성 요소를 첫 번째와 두 번째 파라미터로 나누어 전달할 수 있습니다.
다음 예제는 요청된 경로를 기반으로 `assets` 패키지 아래의 리소스를 확인(resolve)합니다:

```kotlin
get("/assets/{rest-path...}") {
    var path = call.parameters["rest-path"]
    if (path.isNullOrEmpty()) {
        path = "index.html"
    }

    try {
        call.respondResource(path, "assets") {
            application.log.info(this.contentType.toString())
        }
    } catch (_: IllegalArgumentException) {
        call.respond(HttpStatusCode.NotFound)
    }
}
```

`/assets` 접두사 뒤의 요청 경로가 비어 있거나 `/`인 경우, 핸들러는 기본 `index.html` 리소스를 사용하여 응답합니다. 지정된 경로에서 리소스를 찾을 수 없으면 `IllegalArgumentException`이 발생합니다.
이전 코드 스니펫은 패키지에서 리소스를 제공하는 보다 일반적인 솔루션인 [`staticResources()`](server-static-content.md#resources) 메서드의 동작을 흉내 낸 것입니다.

### 원시 페이로드 {id="raw"}

원시 본문 페이로드를 전송하려면 [`call.respondBytes()`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/respond-bytes.html) 함수를 사용합니다.

## 응답 파라미터 설정 {id="parameters"}

### 상태 코드 {id="status"}

응답의 상태 코드를 설정하려면 미리 정의된 상태 코드 값과 함께 [`ApplicationResponse.status()`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/-application-response/status.html) 함수를 호출합니다:

```kotlin
get("/") {
    call.response.status(HttpStatusCode.OK)
}
```

커스텀 상태 값을 지정할 수도 있습니다:

```kotlin
get("/") {
    call.response.status(HttpStatusCode(418, "I'm a tea pot"))
}
```

> 모든 페이로드 전송 함수는 상태 코드를 인수로 받는 오버로드도 제공합니다.
> 
{style="note"}

### 콘텐츠 타입 {id="content-type"}

[ContentNegotiation](server-serialization.md) 플러그인이 설치되어 있으면 Ktor가 콘텐츠 타입을 자동으로 선택합니다. 필요한 경우 해당 파라미터를 전달하여 콘텐츠 타입을 수동으로 지정할 수 있습니다.

아래 예제에서 `call.respondText()` 함수는 `ContentType.Text.Plain`을 파라미터로 받습니다:

```kotlin
get("/") {
    call.respondText("Hello, world!", ContentType.Text.Plain, HttpStatusCode.OK)
}
```

### 헤더 {id="headers"}

여러 가지 방법으로 응답에 헤더를 추가할 수 있습니다:
* [`ApplicationResponse.headers`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/-application-response/headers.html) 컬렉션 수정:
   ```kotlin
    get("/") {
        call.response.headers.append(HttpHeaders.ETag, "7c876b7e")
        
        // 동일한 헤더에 여러 값이 있는 경우 
        call.response.headers.appendAll("X-Custom-Header" to listOf("value1", "value2"))
    }
   ```
  
* [`ApplicationResponse.header()`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/header.html) 함수 사용:
   ```kotlin
   get("/") {
       call.response.header(HttpHeaders.ETag, "7c876b7e")
   }
   ```
  
* `ApplicationResponse.etag`, `ApplicationResponse.link` 등 특정 헤더를 위한 편의 함수 사용.
   ```kotlin
   get("/") {
       call.response.etag("7c876b7e")
   }
   ```
  
* 원시 문자열 이름을 전달하여 커스텀 헤더 추가:
   ```kotlin
   get("/") {
       call.response.header("Custom-Header", "Some value")
   }
   ```

> 표준 `Server` 및 `Date` 헤더를 자동으로 포함하려면 [DefaultHeaders](server-default-headers.md) 플러그인을 설치하세요.
>
{type="tip"}

### 쿠키 {id="cookies"}

응답으로 전송되는 쿠키를 구성하려면 [`ApplicationResponse.cookies`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/-application-response/cookies.html) 프로퍼티를 사용합니다:
```kotlin
get("/") {
    call.response.cookies.append("yummy_cookie", "choco")
}
```

> Ktor는 쿠키를 사용하여 세션을 처리하는 기능도 제공합니다. 자세한 내용은 [세션(Sessions)](server-sessions.md)을 참조하세요.

## 리다이렉트 {id="redirect"}

리다이렉트 응답을 생성하려면 [`call.respondRedirect()`](https://api.ktor.io/ktor-server-core/io.ktor.server.response/respond-redirect.html) 함수를 사용합니다:

```kotlin
get("/") {
    call.respondRedirect("/moved", permanent = true)
}

get("/moved") {
    call.respondText("Moved content")
}
```