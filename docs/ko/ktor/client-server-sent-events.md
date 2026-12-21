<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd"
       id="client-server-sent-events" title="Ktor Client의 Server-Sent Events" help-id="sse_client">
    <show-structure for="chapter" depth="2"/>
    <primary-label ref="client-plugin"/>
    <tldr>
        <var name="example_name" value="client-sse"/>
        <p>
            <b>코드 예제</b>:
            <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
                %example_name%
            </a>
        </p>
    </tldr>
    <link-summary>
        SSE 플러그인을 사용하면 클라이언트가 HTTP 연결을 통해 서버로부터 이벤트 기반 업데이트를 수신할 수 있습니다.
    </link-summary>
    <p>
        Server-Sent Events(SSE)는 서버가 HTTP 연결을 통해 클라이언트로 이벤트를 지속적으로 푸시할 수 있도록 지원하는 기술입니다.
        클라이언트가 서버를 반복적으로 폴링(polling)할 필요 없이 서버에서 이벤트 기반 업데이트를 전송해야 하는 경우에 특히 유용합니다.
    </p>
    <p>
        Ktor에서 지원하는 SSE 플러그인은 서버와 클라이언트 간의 단방향 연결을 생성하는 직관적인 방법을 제공합니다.
    </p>
    <tip>
        <p>서버 측 지원을 위한 SSE 플러그인에 대해 자세히 알아보려면
            <Links href="server-server-sent-events.topic" summary="SSE 플러그인을 사용하면 서버가 HTTP 연결을 통해 클라이언트로 이벤트 기반 업데이트를 전송할 수 있습니다.">SSE 서버 플러그인</Links>
            을 참조하세요.
        </p>
    </tip>
    <chapter title="의존성 추가" id="add_dependencies">
        <p>
            <code>SSE</code>는 <Links href="client-dependencies.md" summary="기존 프로젝트에 클라이언트 의존성을 추가하는 방법을 알아봅니다.">ktor-client-core</Links> 아티팩트만 필요로 하며,
            별도의 특정 의존성은 필요하지 않습니다.
        </p>
    </chapter>
    <chapter title="SSE 설치" id="install_plugin">
        <p>
            <code>SSE</code> 플러그인을 설치하려면, <a href="client-create-and-configure.md#configure-client">클라이언트 구성 블록</a> 내의 <code>install</code> 함수에 플러그인을 전달합니다.
        </p>
        <code-block lang="kotlin" code="            import io.ktor.client.*&#10;            import io.ktor.client.engine.cio.*&#10;            import io.ktor.client.plugins.sse.*&#10;&#10;            //...&#10;            val client = HttpClient(CIO) {&#10;                install(SSE)&#10;            }"/>
    </chapter>
    <chapter title="SSE 플러그인 구성" id="configure">
        <p>
            선택적으로 <code>install</code> 블록 내에서
            <a href="https://api.ktor.io/ktor-client-core/io.ktor.client.plugins.sse/-s-s-e-config/index.html">SSEConfig</a>
            클래스가 지원하는 프로퍼티를 설정하여 SSE 플러그인을 구성할 수 있습니다.
        </p>
        <chapter title="SSE 재연결" id="sse-reconnect">
            <p>
                자동 재연결을 활성화하려면 <code>maxReconnectionAttempts</code>를 <code>0</code>보다 큰 값으로 설정하세요.
                또한 <code>reconnectionTime</code>을 사용하여 시도 간의 지연 시간을 구성할 수도 있습니다.
            </p>
            <code-block lang="kotlin" code="                install(SSE) {&#10;                    maxReconnectionAttempts = 4&#10;                    reconnectionTime = 2.seconds&#10;                }"/>
            <p>
                서버와의 연결이 끊어지면 클라이언트는 지정된 <code>reconnectionTime</code> 동안 대기한 후 재연결을 시도합니다.
                연결을 재설정하기 위해 지정된 <code>maxReconnectionAttempts</code> 횟수까지 시도합니다.
            </p>
        </chapter>
        <chapter title="이벤트 필터링" id="filter-events">
            <p>
                다음 예제에서는 SSE 플러그인이 HTTP 클라이언트에 설치되어 주석만 포함된 이벤트와 <code>retry</code> 필드만 포함된 이벤트를 수신 플로우(incoming flow)에 포함하도록 구성됩니다.
            </p>
            <code-block lang="kotlin" code="        install(SSE) {&#10;            showCommentEvents()&#10;            showRetryEvents()&#10;        }"/>
        </chapter>
        <chapter title="응답 버퍼링" id="response-buffering">
            <p>
                SSE 응답은 본질적으로 스트리밍 방식이므로 전체 본문을 캡처하기 어렵습니다.
                진단용 버퍼를 활성화하면 SSE 스트림이 실패했을 때 응답 본문을 안전하게 가져올 수 있습니다.
                이 버퍼에는 이미 처리된 데이터만 포함되며(네트워크에서 다시 읽지 않음), 장애 발생 시 로깅 및 오류 분석을 위해 사용됩니다.
            </p>
            <code-block lang="kotlin" code="                install(SSE) {&#10;                    bufferPolicy = SSEBufferPolicy.LastEvents(10)&#10;                }"/>
            <p>
                호출별로 버퍼를 구성할 수도 있습니다.
            </p>
            <code-block lang="kotlin" code="                client.sse(url, {&#10;                    bufferPolicy(SSEBufferPolicy.All)&#10;                }) {&#10;                    // ...&#10;                }"/>
            <chapter title="버퍼 정책" id="buffer-policies">
                <p>
                    <code>SSEBufferPolicy</code> 타입은 처리된 SSE 데이터를 저장하기 위한 여러 전략을 제공합니다.
                    이러한 정책은 스트림 데이터가 메모리에 유지되는 양과 오류 발생 시 제공되는 범위를 제어합니다.
                </p>
                <deflist>
                    <def id="buffer-off">
                        <title><code>Off</code> (기본값)</title>
                        버퍼링을 사용하지 않습니다.
                    </def>
                    <def id="buffer-lastlines">
                        <title><code>LastLines(n)</code></title>
                        마지막 n개 라인을 유지합니다.
                    </def>
                    <def id="buffer-lastevent">
                        <title><code>LastEvent</code></title>
                        완료된 마지막 SSE 이벤트를 유지합니다.
                    </def>
                    <def id="buffer-lastevents">
                        <title><code>LastEvents(n)</code></title>
                        완료된 마지막 n개의 SSE 이벤트를 유지합니다.
                    </def>
                    <def id="buffer-all">
                        <title><code>All</code></title>
                        지금까지 처리된 모든 이벤트를 유지합니다.
                        <note>오래 지속되는 스트림의 경우 주의해서 사용하세요.</note>
                    </def>
                </deflist>
                <p>
                    장애가 발생했을 때 네트워크에서 다시 읽어오지 않고 <code>response?.bodyAsText()</code>를 사용하여 버퍼에 접근할 수 있습니다.
                </p>
            </chapter>
        </chapter>
    </chapter>
    <chapter title="SSE 세션 처리" id="handle-sse-sessions">
        <p>
            클라이언트의 SSE 세션은
            <a href="https://api.ktor.io/ktor-client-core/io.ktor.client.plugins.sse/-client-s-s-e-session/index.html">
                <code>ClientSSESession</code>
            </a>
            인터페이스로 표현됩니다. 이 인터페이스는 서버로부터 Server-Sent Events를 수신할 수 있는 API를 노출합니다.
        </p>
        <chapter title="SSE 세션 접근" id="access-sse-session">
            <p><code>HttpClient</code>에서는 다음 방법 중 하나로 SSE 세션에 접근할 수 있습니다.</p>
            <list>
                <li>
                    <a href="https://api.ktor.io/ktor-client-core/io.ktor.client.plugins.sse/sse.html">
                        <code>sse()</code>
                    </a>
                    함수는 SSE 세션을 생성하고 해당 세션 내에서 작업을 수행할 수 있도록 합니다.
                </li>
                <li>
                    <a href="https://api.ktor.io/ktor-client-core/io.ktor.client.plugins.sse/sse-session.html">
                        <code>sseSession()</code>
                    </a>
                    함수를 사용하면 SSE 세션을 열 수 있습니다.
                </li>
            </list>
            <p>URL 엔드포인트를 지정하기 위해 두 가지 옵션 중 하나를 선택할 수 있습니다.</p>
            <list>
                <li><code>urlString</code> 매개변수를 사용하여 전체 URL을 문자열로 지정합니다.</li>
                <li><code>schema</code>, <code>host</code>, <code>port</code>, <code>path</code> 매개변수를 각각 사용하여 프로토콜 스키마, 도메인 이름, 포트 번호, 경로 이름을 지정합니다.</li>
            </list>
            <code-block lang="kotlin" code="                runBlocking {&#10;                    client.sse(host = &quot;127.0.0.1&quot;, port = 8080, path = &quot;/events&quot;) {&#10;                        // this: ClientSSESession&#10;                    }&#10;                }"/>
            <note>
                <code>ClientSSESession</code> 및 <code>ClientSSESessionWithDeserialization</code> 인스턴스는 세션 지속 시간 동안에만 유효합니다.
                <code>serverSentEvents { ... }</code> 블록이 완료되거나 연결이 닫히면 해당 스코프가 자동으로 취소됩니다.
            </note>
            <p>선택적으로 연결을 구성하기 위해 다음과 같은 매개변수를 사용할 수 있습니다.</p>
            <deflist>
                <def id="reconnectionTime-param">
                    <title><code>reconnectionTime</code></title>
                    재연결 지연 시간을 설정합니다.
                </def>
                <def id="showCommentEvents-param">
                    <title><code>showCommentEvents</code></title>
                    주석만 포함된 이벤트를 수신 플로우에 표시할지 여부를 지정합니다.
                </def>
                <def id="showRetryEvents-param">
                    <title><code>showRetryEvents</code></title>
                    <code>retry</code> 필드만 포함된 이벤트를 수신 플로우에 표시할지 여부를 지정합니다.
                </def>
                <def id="deserialize-param">
                    <title><code>deserialize</code></title>
                    <code>TypedServerSentEvent</code>의 <code>data</code> 필드를 객체로 변환하는 역직렬화 함수입니다. 자세한 내용은 <a href="#deserialization">역직렬화</a>를 참조하세요.
                </def>
            </deflist>
        </chapter>
        <chapter title="SSE 세션 블록" id="sse-session-block">
            <p>
                람다 인수 내에서는
                <a href="https://api.ktor.io/ktor-client-core/io.ktor.client.plugins.sse/-client-s-s-e-session/index.html"><code>ClientSSESession</code></a>
                컨텍스트에 접근할 수 있습니다. 블록 내에서 다음 프로퍼티를 사용할 수 있습니다.
            </p>
            <deflist>
                <def id="call">
                    <title><code>call</code></title>
                    세션을 시작한 관련 <code>HttpClientCall</code>입니다.
                </def>
                <def id="incoming">
                    <title><code>incoming</code></title>
                    수신되는 Server-Sent Events 플로우입니다.
                </def>
            </deflist>
            <p>
                아래 예제는 <code>events</code> 엔드포인트와 함께 새 SSE 세션을 생성하고, <code>incoming</code> 프로퍼티를 통해 이벤트를 읽은 다음 수신된
                <a href="https://api.ktor.io/ktor-sse/io.ktor.sse/-server-sent-event/index.html"><code>ServerSentEvent</code></a>
                를 출력합니다.
            </p>
            <code-block lang="kotlin" code="fun main() {&#10;    val client = HttpClient {&#10;        install(SSE) {&#10;            showCommentEvents()&#10;            showRetryEvents()&#10;        }&#10;    }&#10;    runBlocking {&#10;        client.sse(host = &quot;0.0.0.0&quot;, port = 8080, path = &quot;/events&quot;) {&#10;            while (true) {&#10;                incoming.collect { event -&gt;&#10;                    println(&quot;Event from server:&quot;)&#10;                    println(event)&#10;                }&#10;            }&#10;        }&#10;    }&#10;}"/>
            <p>전체 예제는
                <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-sse">client-sse</a>를 참조하세요.
            </p>
        </chapter>
        <chapter title="역직렬화" id="deserialization">
            <p>
                SSE 플러그인은 Server-Sent Events를 타입 안전(type-safe)한 Kotlin 객체로 역직렬화하는 것을 지원합니다. 이 기능은 서버의 구조화된 데이터를 처리할 때 특히 유용합니다.
            </p>
            <p>
                역직렬화를 활성화하려면 SSE 접근 함수의 <code>deserialize</code> 매개변수를 사용하여 커스텀 역직렬화 함수를 제공하고, 역직렬화된 이벤트를 처리하기 위해
                <a href="https://api.ktor.io/ktor-client-core/io.ktor.client.plugins.sse/-client-s-s-e-session-with-deserialization/index.html">
                    <code>ClientSSESessionWithDeserialization</code>
                </a>
                클래스를 사용합니다.
            </p>
            <p>
                다음은 JSON 데이터를 역직렬화하기 위해 <code>kotlinx.serialization</code>을 사용하는 예제입니다.
            </p>
            <code-block lang="Kotlin" code="        client.sse({&#10;            url(&quot;http://localhost:8080/serverSentEvents&quot;)&#10;        }, deserialize = {&#10;                typeInfo, jsonString -&gt;&#10;            val serializer = Json.serializersModule.serializer(typeInfo.kotlinType!!)&#10;            Json.decodeFromString(serializer, jsonString)!!&#10;        }) { // `this` is `ClientSSESessionWithDeserialization`&#10;            incoming.collect { event: TypedServerSentEvent&lt;String&gt; -&gt;&#10;                when (event.event) {&#10;                    &quot;customer&quot; -&gt; {&#10;                        val customer: Customer? = deserialize&lt;Customer&gt;(event.data)&#10;                    }&#10;                    &quot;product&quot; -&gt; {&#10;                        val product: Product? = deserialize&lt;Product&gt;(event.data)&#10;                    }&#10;                }&#10;            }&#10;        }"/>
            <p>전체 예제는
                <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-sse">client-sse</a>를 참조하세요.
            </p>
        </chapter>
    </chapter>
</topic>