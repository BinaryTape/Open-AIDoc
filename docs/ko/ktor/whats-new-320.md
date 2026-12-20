[//]: # (title: Ktor 3.2.0의 새로운 기능)

<show-structure for="chapter,procedure" depth="2"/>

_[릴리스 날짜: 2025년 6월 12일](releases.md#release-details)_

이번 기능 릴리스의 주요 하이라이트는 다음과 같습니다.

* [버전 카탈로그(Version Catalog)](#published-version-catalog)
* [의존성 주입(Dependency Injection)](#dependency-injection)
* [일급(First-class) HTMX 지원](#htmx-integration)
* [중단 가능한(Suspendable) 모듈 함수](#suspendable-module-functions)

## Ktor Server {id="ktor-server"}

### 중단 가능한 모듈 함수 {id="suspendable-module-functions"}

Ktor 3.2.0부터 [애플리케이션 모듈](server-modules.md)에서 중단 가능한(suspendable) 함수를 지원합니다.

> 중단 모듈(suspend module) 지원이 도입됨에 따라, 개발 모드에서의 자동 리로드(auto-reload)가 블로킹 함수 참조와 함께 더 이상 동작하지 않습니다. 자세한 내용은 [개발 모드 자동 리로드 회귀](#regression)를 참고하세요.
>
{style="warning"}

이전에는 Ktor 모듈 내에 비동기 함수를 추가하려면 `runBlocking` 블록이 필요했으며, 이로 인해 서버 생성 시 데드락이 발생할 수 있었습니다.

```kotlin
fun Application.installEvents() {
    val kubernetesConnection = runBlocking {
        connect(property<KubernetesConfig>("app.events"))
    }
}
```

이제 `suspend` 키워드를 사용하여 애플리케이션 시작 시 비동기 코드를 실행할 수 있습니다.

```kotlin
suspend fun Application.installEvents() {
    val kubernetesConnection = connect(property<KubernetesConfig>("app.events"))
}
```

#### 동시 모듈 로딩 {id="concurrent-module-loading"}

`ktor.application.startup = concurrent` Gradle 프로퍼티를 추가하여 동시 모듈 로딩을 선택 적용(opt-in)할 수도 있습니다.
이 설정은 모든 애플리케이션 모듈을 독립적으로 실행하므로, 하나의 모듈이 일시 중단(suspend)되더라도 다른 모듈이 차단되지 않습니다.
이를 통해 의존성 주입을 순차적이지 않게 로딩할 수 있으며, 경우에 따라 로딩 속도가 향상됩니다.

자세한 내용은 [동시 모듈(Concurrent modules)](server-modules.md#concurrent-modules)을 참고하세요.

### 설정 파일 역직렬화 {id="configuration-file-deserialization"}

Ktor 3.2.0에서는 `Application` 클래스에 새로운 `.property()` 확장 함수를 도입하여 타입 세이프한 설정 로딩을 지원합니다. 이제 구조화된 설정 섹션을 Kotlin 데이터 클래스로 직접 역직렬화할 수 있습니다.

이 기능을 통해 설정값에 접근하는 방식이 단순화되고, 중첩되거나 그룹화된 설정을 다룰 때 발생하는 보일러플레이트 코드가 크게 줄어듭니다.

다음과 같은 **application.yaml** 파일이 있다고 가정해 보겠습니다.

```yaml
database:
   url: "$DATABASE_URL:jdbc:postgresql://localhost:5432/postgres"
   username: "$DATABASE_USER:ktor_admin"
   password: "$DATABASE_PASSWORD:ktor123!"
```

이전에는 각 설정값을 개별적으로 가져와야 했습니다. 새로운 `.property()` 확장 함수를 사용하면 전체 설정 섹션을 한 번에 로드할 수 있습니다.

<compare>
<code-block lang="kotlin" code="data class DatabaseConfig(&#10;    val url: String,&#10;    val username: String,&#10;    val password: String? = null,&#10;)&#10;&#10;fun Application.module() {&#10;  val databaseConfig = DatabaseConfig(&#10;    url = environment.config.property(&quot;database.url&quot;).getString(),&#10;    username = environment.config.property(&quot;database.username&quot;).getString(),&#10;    password = environment.config.property(&quot;database.password&quot;).getString(),&#10;  )&#10;  // use configuration&#10;}"/>
<code-block lang="kotlin" code="@Serializable &#10;data class DatabaseConfig(&#10;    val url: String,&#10;    val username: String,&#10;    val password: String? = null,&#10;)&#10;&#10;fun Application.module() {&#10;  val databaseConfig: DatabaseConfig = property(&quot;database&quot;)&#10;  // use configuration&#10;}"/>
</compare>

이 기능은 HOCON과 YAML 설정 형식을 모두 지원하며, 역직렬화에는 `kotlinx.serialization`을 사용합니다.

### `ApplicationTestBuilder`에 구성 가능한 `client` 추가 {id="applicationtestbuilder-has-a-configurable-client"}

Ktor 3.2.0부터 `ApplicationTestBuilder` 클래스의 `client` 프로퍼티가 가변(mutable) 프로퍼티로 변경되었습니다. 이전에는 읽기 전용이었습니다.
이 변경을 통해 고유한 테스트 클라이언트를 구성하고, `ApplicationTestBuilder` 클래스를 사용할 수 있는 곳이라면 어디서든 재사용할 수 있습니다. 예를 들어, 확장 함수 내에서 해당 클라이언트에 접근할 수 있습니다.

```kotlin
@Test
fun testRouteAfterAuthorization() = testApplication {
    // Pre-configure the client
    client = createClient {
        install(ContentNegotiation) {
            json()
        }
            
        defaultRequest { 
            contentType(ContentType.Application.Json)
        }
    }

    // Reusable test step extracted into an extension-function
    auth(token = AuthToken("swordfish"))

    val response = client.get("/route")
    assertEquals(OK, response.status)
}

private fun ApplicationTestBuilder.auth(token: AuthToken) {
    val response = client.post("/auth") {
        setBody(token)
    }
    assertEquals(OK, response.status)
}
```

### 의존성 주입(Dependency Injection) {id="dependency-injection"}

Ktor 3.2.0에서는 의존성 주입(DI) 지원이 도입되어, 설정 파일과 애플리케이션 코드에서 의존성을 직접 관리하고 연결하는 작업이 더욱 쉬워졌습니다. 새로운 DI 플러그인은 의존성 확인(resolution)을 간소화하고, 비동기 로딩을 지원하며, 자동 리소스 정리를 제공하고, 테스트와도 매끄럽게 통합됩니다.

<var name="artifact_name" value="ktor-server-di" />
<var name="ktor_version_catalog_name" value="ktorLibs.server.di"/>

DI를 사용하려면 빌드 스크립트에 `%artifact_name%` 아티팩트를 포함하세요.

<Tabs group="languages">
    <TabItem title="Gradle (Kotlin)" group-key="kotlin">
        <code-block lang="Kotlin" code="            implementation(%ktor_version_catalog_name%)"/>
        <note>
            위 코드 스니펫은 Ktor 의존성을 지정하기 위해 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 버전 카탈로그</a>를 사용합니다.
        </note>
    </TabItem>
    <TabItem title="Gradle (Groovy)" group-key="groovy">
        <code-block lang="Groovy" code="            implementation %ktor_version_catalog_name%"/>
        <note>
            위 코드 스니펫은 Ktor 의존성을 지정하기 위해 <a href="server-dependencies.topic#using-version-catalog">
            Ktor 버전 카탈로그</a>를 사용합니다.
        </note>
    </TabItem>
    <TabItem title="Maven" group-key="maven">
        <code-block lang="XML" code="            &lt;dependency&gt;&#10;                &lt;groupId&gt;io.ktor&lt;/groupId&gt;&#10;                &lt;artifactId&gt;%artifact_name%-jvm&lt;/artifactId&gt;&#10;                &lt;version&gt;${ktor_version}&lt;/version&gt;&#10;            &lt;/dependency&gt;"/>
    </TabItem>
</Tabs>

#### 기본 의존성 등록 {id="basic-dependency-registration"}

람다, 함수 참조 또는 생성자 참조를 사용하여 의존성을 등록할 수 있습니다.

```kotlin
dependencies {
  // Lambda-based
  provide<GreetingService> { GreetingServiceImpl() }

  // Function references
  provide<GreetingService>(::GreetingServiceImpl)
  provide(BankServiceImpl::class)
  provide(::createBankTeller)

  // Registering a lambda as a dependency
  provide<() -> GreetingService> { { GreetingServiceImpl() } }
}
```

#### 설정 기반 의존성 등록 {id="configuration-based-dependency-registration"}

설정 파일의 클래스패스 참조를 사용하여 선언적으로 의존성을 구성할 수 있습니다. 함수 참조와 클래스 참조가 모두 지원됩니다.

```yaml
# application.yaml
ktor:
  application:
    dependencies:
      - com.example.RepositoriesKt.provideDatabase
      - com.example.UserRepository
database:
  connectionUrl: postgres://localhost:3037/admin
```

```kotlin
// Repositories.kt
fun provideDatabase(@Property("database.connectionUrl") connectionUrl: String): Database =
  PostgresDatabase(connectionUrl)

class UserRepository(val db: Database) {
  // implementation 
}
```

인자는 `@Property` 및 `@Named`와 같은 어노테이션을 통해 자동으로 확인(resolve)됩니다.

#### 의존성 확인 및 주입 {id="dependency-resolution-and-injection"}

##### 의존성 확인(Resolving dependencies) {id="resolving-dependencies"}

의존성을 확인하려면 프로퍼티 위임(property delegation) 또는 직접 확인 방식을 사용할 수 있습니다.

```kotlin
// Using property delegation
val service: GreetingService by dependencies

// Direct resolution
val service = dependencies.resolve<GreetingService>()
```

##### 비동기 의존성 확인 {id="asynchronous-dependency-resolution"}

비동기 로딩을 지원하기 위해 중단(suspending) 함수를 사용할 수 있습니다.

```kotlin
suspend fun Application.installEvents() {
  val kubernetesConnection = dependencies.resolve() // suspends until provided
}

suspend fun Application.loadEventsConnection() {
  dependencies.provide {
    connect(property<KubernetesConfig>("app.events"))
  }
}
```

DI 플러그인은 모든 의존성이 준비될 때까지 `resolve()` 호출을 자동으로 일시 중단합니다.

##### 애플리케이션 모듈에 주입 {id="injecting-into-application-modules"}

모듈 파라미터를 지정하여 애플리케이션 모듈에 직접 의존성을 주입할 수 있습니다. Ktor가 DI 컨테이너에서 이를 확인하여 주입합니다.

```yaml
ktor:
  application:
    dependencies:
      - com.example.PrintStreamProviderKt
    modules:
      - com.example.LoggingKt.logging
```

```kotlin
fun Application.logging(printStreamProvider: () -> PrintStream) {
    dependencies {
        provide<Logger> { SimpleLogger(printStreamProvider()) }
    }
}
```

특정 키가 지정된 의존성을 주입하려면 `@Named`를 사용합니다.

```kotlin
fun Application.userRepository(@Named("mongo") database: Database) {
    // Uses the dependency named "mongo"
}
```

##### 프로퍼티 및 설정 주입 {id="property-and-configuration-injection"}

설정값을 직접 주입하려면 `@Property`를 사용합니다.

```yaml
connection:
  domain: api.example.com
  path: /v1
  protocol: https
```

```kotlin
val connection: Connection = application.property("connection")
```

이를 통해 구조화된 설정을 간편하게 다룰 수 있으며 원시 타입(primitive types)의 자동 파싱이 지원됩니다.

자세한 내용과 고급 사용법은 [의존성 주입(Dependency injection)](server-dependency-injection.md)을 참고하세요.

### `testApplication`에서 애플리케이션 인스턴스 접근 {id="access-the-application-instance-in-testapplication"}

이제 `ApplicationTestBuilder.application` 프로퍼티를 사용하여 `testApplication {}` 블록에서 실행 중인 `Application` 인스턴스에 직접 접근할 수 있습니다.

이전에는 `Application` 인스턴스를 중첩된 `application {}` 설정 블록 내에서만 접근할 수 있어, 테스트 후반부에 애플리케이션을 참조하기 어려웠습니다. 새로운 `application` 프로퍼티를 사용하면 구성 및 시작이 완료된 후 동일한 인스턴스를 외부에 노출합니다.

다음 예제에서는 `application` 프로퍼티를 사용하여 플러그인이 설치되었는지 단언(assert)합니다.

```kotlin
@Test
fun testAccessApplicationInstance() = testApplication {
    // Configures the application
    application {
        install(CORS)
    }

    // Ensures the application is started
    startApplication()

    // Accesses the same Application instance from the test
    val app: Application = application

    assertTrue(app.pluginOrNull(CORS) != null)
}
```

### 개발 모드 자동 리로드 회귀 {id="regression"}

중단 함수(suspending functions) 지원의 부작용으로, 캐스팅 중에 블로킹 함수 참조(`Application::myModule`)가 익명 내부 클래스로 래핑됩니다. 이로 인해 함수 이름이 안정적인 참조로 유지되지 않아 자동 리로드가 중단됩니다.

따라서 `development` 모드에서의 자동 리로드는 중단 함수 모듈 및 설정 참조에서만 동작합니다.

```kotlin
// Suspend function reference
embeddedServer(Netty, port = 8080, module = Application::mySuspendModule)

// Configuration reference
ktor {
    application {
        modules = [ com.example.ApplicationKt.mySuspendModule ]
    }
}
```

## Ktor Client {id="ktor-client"}

### `SaveBodyPlugin` 및 `HttpRequestBuilder.skipSavingBody()` 지원 중단 {id="savebodyplugin-and-httprequestbuilder-skipsavingbody-are-deprecated"}

Ktor 3.2.0 이전에는 `SaveBodyPlugin`이 기본적으로 설치되었습니다. 이 플러그인은 전체 응답 본문을 메모리에 캐시하여 여러 번 접근할 수 있게 해 주었습니다. 응답 본문 저장을 방지하려면 플러그인을 명시적으로 비활성화해야 했습니다.

Ktor 3.2.0부터는 `SaveBodyPlugin`이 지원 중단(deprecated)되었으며, 비스트리밍(non-streaming) 요청 전체에 대해 응답 본문을 자동으로 저장하는 새로운 내부 플러그인으로 대체되었습니다. 이를 통해 리소스 관리가 개선되고 HTTP 응답 수명 주기가 단순화됩니다.

`HttpRequestBuilder.skipSavingBody()` 역시 지원 중단되었습니다. 본문을 캐시하지 않고 응답을 처리해야 하는 경우 스트리밍 방식을 대신 사용하세요.

<compare first-title="이전" second-title="이후">

```kotlin
val file = client.get("/some-file") {
    skipSavingBody()
}.bodyAsChannel()
saveFile(file)
```
```kotlin
client.prepareGet("/some-file").execute { response ->
    saveFile(response.bodyAsChannel())
}
```

</compare>

이 방식은 응답을 직접 스트리밍하여 본문이 메모리에 저장되는 것을 방지합니다.

### `.wrapWithContent()` 및 `.wrap()` 확장 함수 지원 중단 {id="the-wrapwithcontent-and-wrap-extension-functions-are-deprecated"}

Ktor 3.2.0에서는 새로운 `.replaceResponse()` 함수가 도입되면서 [`.wrapWithContent()`](https://api.ktor.io/ktor-client-core/io.ktor.client.plugins.observer/wrap-with-content.html) 및 [`.wrap()`](https://api.ktor.io/ktor-client-core/io.ktor.client.plugins.observer/wrap.html) 확장 함수가 지원 중단되었습니다.

`.wrapWithContent()` 및 `.wrap()` 함수는 원래의 응답 본문을 한 번만 읽을 수 있는 `ByteReadChannel`로 대체합니다.
새로운 채널을 반환하는 함수 대신 동일한 채널 인스턴스를 직접 전달하면 본문을 여러 번 읽을 때 오류가 발생합니다.
응답 본문을 먼저 읽은 플러그인이 본문을 소비해 버리기 때문에, 응답 본문에 접근하는 서로 다른 플러그인 간의 호환성이 깨질 수 있습니다.

```kotlin
// Replaces the body with a channel decoded once from rawContent
val decodedBody = decode(response.rawContent)
val decodedResponse = call.wrapWithContent(decodedBody).response

// The first call returns the body
decodedResponse.bodyAsText()

// Subsequent calls return an empty string
decodedResponse.bodyAsText() 
```

이 문제를 방지하려면 `.replaceResponse()` 함수를 대신 사용하세요.
이 함수는 접근할 때마다 새 채널을 반환하는 람다를 전달받아 다른 플러그인과의 안전한 통합을 보장합니다.

```kotlin
// Replaces the body with a new decoded channel on each access
call.replaceResponse {
    decode(response.rawContent)
}
```

### 확인된 IP 주소 접근 {id="access-resolved-ip-address"}

이제 `io.ktor.network.sockets.InetSocketAddress` 인스턴스에서 새로운 `.resolveAddress()` 함수를 사용할 수 있습니다.
이 함수를 통해 연결된 호스트의 원시 확인(resolved) IP 주소를 가져올 수 있습니다.

```kotlin
val address = InetSocketAddress("sample-proxy-server", 1080)
val rawAddress = address.resolveAddress()
```

확인된 IP 주소를 `ByteArray`로 반환하며, 주소를 확인할 수 없는 경우 `null`을 반환합니다.
반환되는 `ByteArray`의 크기는 IP 버전에 따라 다릅니다. IPv4 주소의 경우 4바이트, IPv6 주소의 경우 16바이트가 포함됩니다.
JS 및 Wasm 플랫폼에서 `.resolveAddress()`는 항상 `null`을 반환합니다.

### HTTP 캐시 삭제 {id="http-cache-clearing"}

이제 필요할 때 캐시된 HTTP 응답을 지울 수 있도록 [`CacheStorage`](https://api.ktor.io/ktor-client-core/io.ktor.client.plugins.cache.storage/-cache-storage/index.html)에 새로운 메서드가 제공됩니다.

- `.removeAll(url)`은 지정된 URL과 일치하는 모든 캐시 항목을 삭제합니다.
- `.remove(url, varyKeys)`는 지정된 URL 및 `Vary` 키와 일치하는 특정 캐시 항목을 삭제합니다.

이러한 메서드를 통해 캐시 무효화 및 만료되었거나 특정한 캐시 응답을 관리하는 데 있어 더 많은 제어 권한을 얻을 수 있습니다.

## 공통(Shared) {id="shared"}

### HTMX 통합 {id="htmx-integration"}

Ktor 3.2.0에서는 `hx-get`이나 `hx-swap`과 같은 HTML 속성을 통해 동적 상호작용을 지원하는 모던 JavaScript 라이브러리인 [HTMX](https://htmx.org/)에 대한 실험적(experimental) 지원을 도입합니다. Ktor의 HTMX 통합은 다음을 제공합니다.

- 헤더 기반으로 HTMX 요청을 처리하기 위한 HTMX 인식 라우팅
- Kotlin에서 HTMX 속성을 생성하기 위한 HTML DSL 확장
- 문자열 리터럴을 제거하기 위한 HTMX 헤더 상수 및 값

Ktor의 HTMX 지원은 세 가지 실험적 모듈을 통해 제공됩니다.

| 모듈 | 설명 |
|--------------------|--------------------------------------------|
| `ktor-htmx` | 핵심 정의 및 헤더 상수 |
| `ktor-htmx-html` | Kotlin HTML DSL과의 통합 |
| `ktor-server-htmx` | HTMX 전용 요청을 위한 라우팅 지원 |

모든 API에는 `@ExperimentalKtorApi`가 지정되어 있으며 `@OptIn(ExperimentalKtorApi::class)`를 통한 동의(opt-in)가 필요합니다.
자세한 내용은 [HTMX 통합](htmx-integration.md)을 참고하세요.

### 유닉스 도메인 소켓(Unix domain sockets) {id="unix-domain-sockets"}

3.2.0부터 Ktor 클라이언트가 유닉스 도메인 소켓에 연결하도록 설정하고, Ktor 서버가 이러한 소켓을 수신 대기하도록 설정할 수 있습니다.
현재 유닉스 도메인 소켓은 CIO 엔진에서만 지원됩니다.

서버 구성 예시:

```kotlin
val server = embeddedServer(CIO, configure = {
    unixConnector("/tmp/test-unix-socket-ktor.sock")
}) {
    routing {
        get("/") {
            call.respondText("Hello, Unix socket world!")
        }
    }
}
```

Ktor 클라이언트를 사용하여 해당 소켓에 연결하기:

```kotlin
val client = HttpClient(CIO)

val response: HttpResponse = client.get("/") {
    unixSocket("/tmp/test-unix-socket-ktor.sock")
}
```

[기본 요청(default request)](client-default-request.md#unix-domain-sockets)에서도 유닉스 도메인 소켓을 사용할 수 있습니다.

### 헤더 및 파라미터 구성을 위한 새로운 `.appendAll()` 오버로드 {id="new-appendall-overloads-for-building-headers-and-parameters"}

[`StringValuesBuilder.appendAll()`](https://api.ktor.io/ktor-utils/io.ktor.util/append-all.html) 함수에 `Map` 또는 `vararg Pair`를 허용하는 새로운 오버로드가 추가되었습니다. 이를 통해 단일 호출로 여러 값을 추가할 수 있어 헤더, URL 파라미터 및 기타 `StringValues` 기반 컬렉션을 구성하는 작업이 간소화됩니다.

다음 예제는 이러한 새로운 오버로드를 사용하는 방법을 보여줍니다.

```kotlin
val headers = buildHeaders {
    // Using Map
    appendAll(mapOf("foo" to "bar", "baz" to "qux"))
    appendAll(mapOf("test" to listOf("1", "2", "3")))

    // Using vararg Pair
    appendAll("foo" to "bar", "baz" to "qux")
    appendAll("test" to listOf("1", "2", "3"))
}
```

## 인프라 {id="infrastructure"}

### 게시된 버전 카탈로그(Version catalog) {id="published-version-catalog"}

이번 릴리스부터 공식 [게시된 버전 카탈로그](server-dependencies.topic#using-version-catalog)를 사용하여 단일 소스에서 모든 Ktor 의존성을 관리할 수 있습니다. 이를 통해 의존성에 Ktor 버전을 수동으로 선언할 필요가 없어집니다.

프로젝트에 카탈로그를 추가하려면 **settings.gradle.kts**에서 Gradle의 버전 카탈로그를 구성한 다음, 모듈의 **build.gradle.kts** 파일에서 이를 참조하세요.

<Tabs>
<TabItem title="settings.gradle.kts">

```kotlin
dependencyResolutionManagement {
    versionCatalogs {
        create("ktorLibs") {
            from("io.ktor:ktor-version-catalog:%ktor_version%")
        }
    }
}
```

</TabItem>
<TabItem title="build.gradle.kts">

```kotlin
dependencies {
    implementation(ktorLibs.client.core)
    implementation(ktorLibs.client.cio)
    // ...
}
```

</TabItem>
</Tabs>

## Gradle 플러그인 {id="gradle-plugin"}

### 개발 모드 활성화 {id="enabling-development-mode"}

Ktor 3.2.0에서는 개발 모드를 활성화하는 방법이 간소화되었습니다. 이전에는 개발 모드를 활성화하려면 `application` 블록에서 명시적인 구성이 필요했습니다. 이제 `ktor.development` 프로퍼티를 사용하여 동적으로 또는 명시적으로 활성화할 수 있습니다.

* 프로젝트 프로퍼티를 기반으로 개발 모드를 동적으로 활성화합니다.
  ```kotlin
    ktor {
        development = project.ext.has("development")
    }
  ```
* 개발 모드를 명시적으로 true로 설정합니다.

    ```kotlin
    ktor {
        development = true
    }
    ```

기본적으로 `ktor.development` 값은 Gradle 프로젝트 프로퍼티 또는 시스템 프로퍼티 `io.ktor.development`가 정의되어 있는 경우 해당 값에서 자동으로 확인됩니다. 이를 통해 Gradle CLI 플래그를 사용하여 개발 모드를 직접 활성화할 수 있습니다.

```bash
./gradlew run -Pio.ktor.development=true
```