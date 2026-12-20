[//]: # (title: OpenID Connect 리소스 서버)

<show-structure for="chapter" depth="2"/>
<primary-label ref="experimental"/>

<var name="artifact_name" value="ktor-server-auth-oidc"/>

<tldr>
<p>
<b>필수 종속성</b>: <code>io.ktor:%artifact_name%</code>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor supports Kotlin/Native and allows you to run a server without an additional runtime or virtual machine.">네이티브 서버</Links> 지원</b>: ✖️
</p>

</tldr>

<link-summary>
OpenID Connect 제공자가 발급한 액세스 토큰을 로컬에서 JWT로 검증하거나 토큰 인트로스펙션(token introspection)을 통해 검증합니다.
</link-summary>

리소스 서버는 다른 주체가 발급한 토큰을 수락하는 API입니다. 로그인 페이지를 제공하거나 브라우저 세션을 사용하지 않습니다. 클라이언트가 액세스 토큰을 전송하면, 서버는 보호된 리소스에 대한 접근을 허용하기 전에 해당 토큰을 검증합니다.

> 브라우저 로그인에 대해서는 [OpenID Connect 브라우저 로그인](server-oidc-browser-login.md)을 참조하세요.
> 
> 디스커버리(discovery), 토큰 유형 및 플러그인 설정에 대해서는 [OpenID Connect](server-oidc.md)를 참조하세요.
> 
{style="tip"}

<note>
    <p>
        OpenID Connect 플러그인은 실험적 기능이며, JVM에서만 사용할 수 있고 <code>@OptIn(ExperimentalKtorApi::class)</code>가 필요합니다. 이 플러그인은 Kotlin 컨텍스트 파라미터가 필요한 <Links href="server-typed-auth.md" summary="The type-safe authentication scheme API binds the principal type to the route, so you can read a non-null principal without
casts or null checks.">타입 세이프 인증 API</Links>를 사용합니다.
    </p>
</note>

## JWT 액세스 토큰 검증 {id="jwt-bearer"}

많은 제공자가 액세스 토큰을 서명된 JSON Web Token(JWT)으로 발급합니다. API가 기대하는 오디언스(audience)를 구성한 후, `provider.jwtBearer`를 사용하여 라우트를 보호하세요.

```kotlin
suspend fun Application.module() {
    val oidc = install(Oidc)

    val auth0 = oidc.identityProvider("auth0") {
        issuer = "https://my-tenant.auth0.com"
        bearer {
            audience = setOf("https://api.example.com")
        }
    }

    routing {
        authenticateWith(auth0.jwtBearer) {
            get("/orders") {
                val subject = call.principal.claims.subject
                call.respondText("Hello $subject")
            }
        }
    }
}
```

`audience` 프로퍼티는 필수이며 비어 있어서는 안 됩니다. 이 프로퍼티는 제공자 측에서 API를 식별하며, 일반적으로 OAuth 클라이언트 ID와는 다릅니다.

플러그인은 `Authorization: Bearer` 헤더에서 토큰을 읽고, 제공자의 JWKS 엔드포인트에서 서명 키를 가져온 뒤 서명, 발급자(issuer), 대상(audience) 및 만료 여부를 확인합니다.

## 불투명 토큰 검증 {id="introspection"}

모든 제공자가 JWT를 발급하는 것은 아닙니다. 불투명 토큰(_opaque_ token)은 판독 가능한 내용이 없는 무작위 문자열이므로 서버가 로컬에서 검증할 수 없습니다. 이는 의도된 트레이드오프(trade-off)입니다. 불투명 토큰은 도청되더라도 아무 정보도 노출하지 않으며, 사용할 때마다 제공자에게 확인하므로 즉시 철회(revoke)되어 작동을 멈추게 할 수 있습니다. 반면 JWT는 만료될 때까지 유효합니다.

불투명 토큰을 검증하기 위해 서버는 [RFC 7662](https://www.rfc-editor.org/rfc/rfc7662)에 정의된 _토큰 인트로스펙션(token introspection)_을 사용합니다. 서버는 인트로스펙션 엔드포인트로 토큰을 전송하고, 자체 인증을 거친 후, 토큰의 활성 여부와 주체(subject), 스코프(scope), 클라이언트, 만료 시간과 같은 관련 메타데이터가 포함된 응답을 받습니다.

`introspection { }` 블록을 추가하고 `provider.introspectionBearer`를 사용하세요.

```kotlin
val auth0Issuer = "https://my-tenant.auth0.com"

val auth0 = oidc.identityProvider("auth0") {
    issuer = auth0Issuer
    bearer {
        audience = setOf("https://api.example.com")
        introspection {
            endpoint = "$auth0Issuer/oauth/introspect"
            clientId = "api-client"
            clientSecret = System.getenv("INTROSPECTION_SECRET")
        }
    }
}

routing {
    authenticateWith(auth0.introspectionBearer) {
        get("/orders") {
            val result = call.principal.introspection
            call.respondText("Hello ${result.username}")
        }
    }
}
```

인트로스펙션 엔드포인트는 OpenID Connect 디스커버리 문서에 포함되어 있지 않으므로 제공자의 설명서에 따라 명시적으로 구성해야 합니다. 위의 예제에서는 외부의 `issuer` 프로퍼티를 `introspection { }` 블록 내부에서 사용할 수 없으므로 발급자 URL을 로컬 변수에 저장했습니다.

`clientId` 및 `clientSecret` 프로퍼티는 사용자가 아닌 제공자에게 API 자체를 식별하기 위한 것입니다. 인트로스펙션은 권한이 필요한 작업이므로 대부분의 제공자는 이를 수행할 수 있는 권한을 가진 별도의 클라이언트를 요구합니다.

기본적으로 플러그인은 HTTP Basic 인증을 사용합니다. 폼 본문(form body)에 자격 증명을 전송하려면 `authMethod = ClientAuthenticationMethod.ClientSecretPost`로 설정하세요.

토큰은 응답에 `active: true`가 포함되어 있고, 응답의 오디언스가 구성된 `audience`와 겹치며, 반환된 모든 `iss`, `exp`, `nbf` 값이 유효한 경우에만 승인됩니다.

인트로스펙션은 매 인증 시도마다 네트워크 요청이 필요하며 제공자의 가용성에 의존합니다. 제공자가 JWT를 발급하는 경우에는 [JWT 검증](#jwt-bearer)을 우선적으로 사용하고, 그렇지 않거나 지연 시간보다 즉각적인 철회가 더 중요한 경우에 인트로스펙션을 사용하세요.

## 다른 위치에서 토큰 읽기 {id="token-extractor"}

기본적으로 플러그인은 `Authorization` 헤더에서 토큰을 읽습니다. 다른 위치에서 토큰을 읽으려면 커스텀 추출기(extractor)를 구성하세요.

```kotlin
bearer {
    audience = setOf("https://api.example.com")
    tokenExtractor = { call.request.cookies["access_token"] }
}
```

사용 가능한 토큰이 없을 때는 `null`을 반환합니다. 그러면 요청은 인증되지 않은 것으로 처리되어 실패합니다.

## 보호된 리소스 메타데이터 게시 {id="protected-resource"}

[RFC 9728](https://www.rfc-editor.org/rfc/rfc9728)을 사용하면 클라이언트가 사전에 인가 서버를 설정해 두는 대신, API가 신뢰하는 인가 서버를 직접 검색(discover)할 수 있습니다. 이는 머신 간(machine-to-machine) 통신 클라이언트 및 MCP 서버에 유용할 수 있습니다.

플러그인을 설치할 때 보호된 리소스 메타데이터를 구성하세요.

```kotlin
val oidc = install(Oidc) {
    protectedResource("https://api.example.com") {
        resourceName = "Orders API"
    }
}
```

이렇게 하면 `/.well-known/oauth-protected-resource` 경로로 문서를 제공합니다. 플러그인은 등록된 제공자로부터 다음과 같은 값을 도출합니다.

* `authorizationServers` — `bearer { }` 블록이 있는 모든 제공자의 발급자(issuer).
* `scopesSupported` — 해당 제공자들이 요청하는 스코프.
* `bearerMethodsSupported` — 제공자가 표준 인가 헤더를 읽을 때 `header`.

도출된 값을 재정의하려면 이러한 프로퍼티를 명시적으로 설정하세요.

보호된 리소스를 구성하면 챌린지도 변경됩니다. 거부된 요청에는 `WWW-Authenticate: Bearer` 헤더 대신 메타데이터 문서를 가리키는 포인터가 포함됩니다.

```http
WWW-Authenticate: Bearer resource_metadata="https://api.example.com/.well-known/oauth-protected-resource"
```

## 인증 오류 처리 {id="errors"}

### 인증 오류 응답 {id="errors-response"}

거부된 토큰은 `WWW-Authenticate: Bearer` 헤더와 함께 `401 Unauthorized`를 생성합니다.

챌린지에는 `error`, `error_description`, `realm` 파라미터가 포함되지 않습니다. 따라서 클라이언트는 토큰 누락과 토큰 만료, 또는 잘못된 서명과 잘못된 대상을 구분할 수 없습니다. 거부된 토큰을 진단하는 방법에 대한 자세한 내용은 [토큰이 거부된 이유 확인하기](#errors-logging)를 참조하세요.

다음과 같은 조건에서 `401 Unauthorized`가 발생합니다.

| 원인                                              | 참고 사항                                              |
|----------------------------------------------------|----------------------------------------------------|
| 토큰이 없거나 잘못된 형식의 `Authorization` 헤더    |                                                    |
| 잘못된 서명                                      |                                                    |
| 잘못된 발급자 또는 잘못된 오디언스                     |                                                    |
| 만료된 토큰                                      | `clockSkew` 허용 오차를 벗어난 후                   |
| `none`, `HS256`, `HS384`, `HS512` 알고리즘        | 항상 거부됨                                        |
| `allowedAlgorithms`에 포함되지 않은 알고리즘        |                                                    |
| 알 수 없는 `kid`                                  | 가져온 JWKS 문서에 키가 없음                       |
| 인트로스펙션에서 `active: false` 반환             |                                                    |
| 인트로스펙션에서 잘못되었거나 만료된 오디언스 반환 |                                                    |

알 수 없는 `kid`는 가져온 JWKS 문서에 해당 토큰이 참조하는 키가 없음을 나타내며, 따라서 `401 Unauthorized`가 발생합니다.

### 서버 측 검증 실패 처리 {id="errors-500"}

일부 오류는 플러그인이 토큰 자체의 유효성을 확인하지 못한 채 검증 과정을 중단하게 만듭니다. 이러한 오류는 `500 Internal Server Error`를 발생시킵니다.

| 오류                                                                    | 예외                                                      |
|----------------------------------------------------------------------------|----------------------------------------------------------------|
| JWKS 엔드포인트에 연결할 수 없음                                           | `OidcSigningKeyUnavailableException`                           |
| JWKS 문서를 파싱할 수 없음                                         | `OidcSigningKeyUnavailableException`                           |
| JWKS 요청 속도 제한(rate limit) 초과                                   | `OidcSigningKeyUnavailableException`                           |
| 인트로스펙션 엔드포인트에 연결할 수 없거나 2xx가 아닌 상태 코드로 응답함 | `ResponseException`, `IOException` 또는 역직렬화 오류 |
| `fetchUserInfo` 요청이 전송(transport) 수준에서 실패함                     | 위와 동일                                                       |
| 세션 토큰 갱신이 전송 수준에서 실패함                       | 위와 동일. [로그인 오류 처리](server-oidc-browser-login.md#errors) 참조          |

따라서 아이덴티티 제공자 장애로 인해 인증된 요청이 `500 Internal Server Error`로 실패할 수 있습니다.

JWK 요청 속도 제한은 기본적으로 활성화되어 있으며, 이로 인해 서명 키 조회 오류가 발생할 수도 있습니다. 키 조회는 분당 10개 요청으로 제한되며, 캐시에 존재하지 않는 kid에 대한 조회가 제한 횟수에 포함됩니다. 키 교체(key rotation) 중과 같이 이전에 본 적 없는 키로 서명된 토큰이 한꺼번에 유입되면 제한이 소진될 수 있습니다.

제한을 늘리려면 `jwkRateLimit`을 구성하세요.

```kotlin
jwt { 
    jwkRateLimit(bucketSize = 60)
}
```

더 적절한 응답을 반환하려면 [`StatusPages`](server-status-pages.md) 플러그인을 설치하세요.

```kotlin
install(StatusPages) {
    exception<OidcSigningKeyUnavailableException> { call, cause ->
        val log = call.application.log
        log.error("Signing key unavailable", cause)
        call.respond(HttpStatusCode.ServiceUnavailable)
    }
}
```

`503 Service Unavailable`은 아이덴티티 제공자가 복구된 후 요청이 성공할 수 있음을 나타냅니다.

전용 예외 유형을 가지는 것은 서명 키 실패뿐이며, 이와 같이 전역적으로 포착할 가치가 있는 유일한 예외입니다. 나머지는 다른 [HTTP 클라이언트](client-create-and-configure.md) 작업에서도 사용되는 `ResponseException` 또는 `IOException`으로 발생합니다. 이러한 예외 유형을 전역적으로 처리하면 무관한 오류가 제공자 장애로 보고될 수 있으므로 전역 처리를 피하세요. 예외를 일으킬 수 있는 작업과 가까운 곳에서 처리하거나, `500 Internal Server Error`가 발생하도록 두는 것이 좋습니다.

### 토큰이 거부된 이유 확인하기 {id="errors-logging"}

토큰 거부 세부 정보는 `TRACE` 레벨로 기록됩니다. 이를 활성화하려면 플러그인 패키지에 대한 로깅을 구성하세요. Logback을 사용하는 경우, 일반적으로 <Path>src/main/resources/logback.xml</Path>에 위치한 <Path>logback.xml</Path>에 다음을 추가합니다.

```xml

<configuration>
    <logger name="io.ktor.server.auth.oidc" level="TRACE"/>
</configuration>
```

각 제공자는 `io.ktor.server.auth.oidc.OidcProvider[<name>]` 아래에 로그를 남기므로, 다른 제공자의 불필요한 로그 없이 단일 제공자에 대해서만 레벨을 올릴 수 있습니다.

로그 메시지는 실패한 검증 항목을 식별합니다. 예:
`JWT algorithm HS256 is not accepted` 또는 `JWT kid abc123 does not match any JWK`.

### 401 응답 커스터마이징 {id="errors-custom"}

`bearer {}` 구성은 인증 실패 핸들러를 제공하지 않습니다. 응답을 커스터마이징하려면 보호된 라우트에 `onUnauthorized` 핸들러를 설정하세요.

```kotlin
routing {
    authenticateWith(
        auth0.jwtBearer,
        onUnauthorized = { cause ->
            call.respond(
                HttpStatusCode.Unauthorized,
                mapOf("error" to "invalid_token")
            )
        }
    ) {
        get("/orders") {
            call.respondText("ok")
        }
    }
}
```

라우트 수준의 핸들러는 `WWW-Authenticate` 헤더를 포함하여 기본 응답을 완전히 대체합니다. [보호된 리소스 메타데이터](#protected-resource)를 구성한 경우, `resource_metadata` 파라미터도 제거됩니다. 클라이언트가 이 헤더에 의존하는 경우 명시적으로 추가하세요.

여러 인증 방식을 허용하는 라우트의 경우 `authenticateWithAnyOf(..., onUnauthorized = ...)`를 사용하세요.

### 클라이언트 ID를 오디언스로 재사용하지 마세요 {id="audience-overlap"}

`bearer { audience }`에 `oauth { }` 블록의 `clientId`가 포함되어 있으면, 제공자가 `token_use` 또는 `typ` 클레임으로 표시하지 않는 한 로그인용으로 발급된 ID 토큰이 API용 액세스 토큰으로 통과할 수 있습니다. 모든 제공자가 이를 표시하는 것은 아닙니다.

API에 고유한 리소스 식별자를 할당하세요.

```kotlin
oidc.identityProvider("auth0") {
    issuer = "https://my-tenant.auth0.com"
    bearer {
        // 로그인 클라이언트 ID가 아닌 리소스 식별자
        audience = setOf("https://api.example.com")
    }
    oauth {
        clientId = "web-client"
        clientSecret = System.getenv("WEB_CLIENT_SECRET")
    }
}
```

플러그인은 시작 시 API 오디언스와 OAuth 클라이언트 ID 간의 중복을 감지하면 경고를 기록합니다.

> 디스커버리, 토큰 검증 설정 및 테스트에 대해 알아보려면 [OpenID Connect](server-oidc.md)를 참조하세요.
> 
> 동일한 제공자를 통한 브라우저 로그인에 대해서는 [OpenID Connect 브라우저 로그인](server-oidc-browser-login.md)을 참조하세요.
> 
{style="tip"}