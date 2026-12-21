<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd"
       id="client-server-sent-events" title="Ktor ClientにおけるServer-Sent Events" help-id="sse_client">
<show-structure for="chapter" depth="2"/>
<primary-label ref="client-plugin"/>
<tldr>
    <var name="example_name" value="client-sse"/>
    <p>
        <b>コード例</b>:
        <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
            %example_name%
        </a>
    </p>
</tldr>
<link-summary>
    SSEプラグインを使用すると、クライアントはHTTP接続を介してサーバーからイベントベースの更新を受信できるようになります。
</link-summary>
<p>
    Server-Sent Events（SSE）は、サーバーがHTTP接続を介してクライアントにイベントを継続的にプッシュできるようにする技術です。クライアントがサーバーに対して繰り返しポーリングを行う必要なく、サーバー側からイベントベースの更新を送信する必要がある場合に特に有用です。
</p>
<p>
    KtorがサポートするSSEプラグインは、サーバーとクライアント間に単方向の接続を作成するためのわかりやすい手段を提供します。
</p>
<tip>
    <p>サーバー側のサポートに対応するSSEプラグインの詳細については、
        <Links href="server-server-sent-events.topic" summary="SSEプラグインを使用すると、サーバーはHTTP接続を介してクライアントにイベントベースの更新を送信できるようになります。">SSEサーバープラグイン</Links>
        を参照してください。
    </p>
</tip>
<chapter title="依存関係の追加" id="add_dependencies">
    <p>
        <code>SSE</code> は <Links href="client-dependencies.md" summary="既存のプロジェクトにクライアントの依存関係を追加する方法を学びます。">ktor-client-core</Links> アーティファクトのみを必要とし、特定の依存関係を追加する必要はありません。
    </p>
</chapter>
<chapter title="SSEのインストール" id="install_plugin">
    <p>
        <code>SSE</code> プラグインをインストールするには、<a href="client-create-and-configure.md#configure-client">クライアント設定ブロック</a>内で <code>install</code> 関数に渡します。
    </p>
    <code-block lang="kotlin" code="            import io.ktor.client.*&#10;            import io.ktor.client.engine.cio.*&#10;            import io.ktor.client.plugins.sse.*&#10;&#10;            //...&#10;            val client = HttpClient(CIO) {&#10;                install(SSE)&#10;            }"/>
</chapter>
<chapter title="SSEプラグインの設定" id="configure">
    <p>
        <code>install</code> ブロック内で <a href="https://api.ktor.io/ktor-client-core/io.ktor.client.plugins.sse/-s-s-e-config/index.html">SSEConfig</a> クラスのサポートされているプロパティを設定することで、必要に応じてSSEプラグインを設定できます。
    </p>
    <chapter title="SSEの再接続" id="sse-reconnect">
        <p>
            自動再接続を有効にするには、<code>maxReconnectionAttempts</code> に <code>0</code> より大きい値を設定します。また、<code>reconnectionTime</code> を使用して試行の間隔（遅延時間）を設定することもできます。
        </p>
        <code-block lang="kotlin" code="                install(SSE) {&#10;                    maxReconnectionAttempts = 4&#10;                    reconnectionTime = 2.seconds&#10;                }"/>
        <p>
            サーバーとの接続が切断された場合、クライアントは指定された <code>reconnectionTime</code> だけ待機してから再接続を試行します。接続を再確立するために、指定された <code>maxReconnectionAttempts</code> 回まで再試行を行います。
        </p>
    </chapter>
    <chapter title="イベントのフィルタリング" id="filter-events">
        <p>
            以下の例では、SSEプラグインがHTTPクライアントにインストールされ、コメントのみを含むイベントや、<code>retry</code> フィールドのみを含むイベントも受信フローに含めるように設定されています。
        </p>
        <code-block lang="kotlin" code="        install(SSE) {&#10;            showCommentEvents()&#10;            showRetryEvents()&#10;        }"/>
    </chapter>
    <chapter title="レスポンスのバッファリング" id="response-buffering">
        <p>
            SSEレスポンスは本質的にストリーミングであるため、ボディ全体をキャプチャすることは現実的ではありません。診断用バッファを有効にすることで、SSEストリームで障害が発生した際にレスポンスボディを安全に取得できます。このバッファには既に処理されたデータのみが含まれ（ネットワークからの再読み込みは行われません）、障害発生時のロギングやエラー解析を目的としています。
        </p>
        <code-block lang="kotlin" code="                install(SSE) {&#10;                    bufferPolicy = SSEBufferPolicy.LastEvents(10)&#10;                }"/>
        <p>
            呼び出しごとにバッファを設定することもできます。
        </p>
        <code-block lang="kotlin" code="                client.sse(url, {&#10;                    bufferPolicy(SSEBufferPolicy.All)&#10;                }) {&#10;                    // ...&#10;                }"/>
        <chapter title="バッファポリシー" id="buffer-policies">
            <p>
                <code>SSEBufferPolicy</code> 型は、処理されたSSEデータを保存するためのいくつかの戦略を提供します。これらのポリシーにより、ストリームのどの程度の量がメモリに保持され、エラー発生時に利用可能になるかが制御されます。
            </p>
            <deflist>
                <def id="buffer-off">
                    <title><code>Off</code>（デフォルト）</title>
                    バッファリングを行いません。
                </def>
                <def id="buffer-lastlines">
                    <title><code>LastLines(n)</code></title>
                    最後の n 行を保持します。
                </def>
                <def id="buffer-lastevent">
                    <title><code>LastEvent</code></title>
                    最後に完了したSSEイベントを保持します。
                </def>
                <def id="buffer-lastevents">
                    <title><code>LastEvents(n)</code></title>
                    最後に完了した n 個のSSEイベントを保持します。
                </def>
                <def id="buffer-all">
                    <title><code>All</code></title>
                    これまでに処理されたすべてのイベントを保持します。
                    <note>存続期間が長いストリームでは注意して使用してください。</note>
                </def>
            </deflist>
            <p>
                障害発生時には、ネットワークから再読み込みすることなく <code>response?.bodyAsText()</code> を使用してバッファにアクセスできます。
            </p>
        </chapter>
    </chapter>
</chapter>
<chapter title="SSEセッションの処理" id="handle-sse-sessions">
    <p>
        クライアントのSSEセッションは、<a href="https://api.ktor.io/ktor-client-core/io.ktor.client.plugins.sse/-client-s-s-e-session/index.html"><code>ClientSSESession</code></a> インターフェースによって表されます。このインターフェースは、サーバーからServer-Sent Eventsを受信するためのAPIを公開しています。
    </p>
    <chapter title="SSEセッションへのアクセス" id="access-sse-session">
        <p><code>HttpClient</code> では、次のいずれかの方法でSSEセッションにアクセスできます。</p>
        <list>
            <li><a href="https://api.ktor.io/ktor-client-core/io.ktor.client.plugins.sse/sse.html"><code>sse()</code></a> 関数はSSEセッションを作成し、それに対する操作を行えるようにします。</li>
            <li><a href="https://api.ktor.io/ktor-client-core/io.ktor.client.plugins.sse/sse-session.html"><code>sseSession()</code></a> 関数を使用すると、SSEセッションを開くことができます。</li>
        </list>
        <p>URLエンドポイントを指定するには、次の2つのオプションから選択できます。</p>
        <list>
            <li><code>urlString</code> パラメータを使用して、URL全体を文字列として指定します。</li>
            <li><code>schema</code>、<code>host</code>、<code>port</code>、<code>path</code> パラメータを使用して、それぞれプロトコルスキーム、ドメイン名、ポート番号、パス名を指定します。</li>
        </list>
        <code-block lang="kotlin" code="                runBlocking {&#10;                    client.sse(host = &quot;127.0.0.1&quot;, port = 8080, path = &quot;/events&quot;) {&#10;                        // this: ClientSSESession&#10;                    }&#10;                }"/>
        <note>
            <code>ClientSSESession</code> および <code>ClientSSESessionWithDeserialization</code> のインスタンスは、セッションの継続期間中のみ有効です。それらのスコープは、<code>serverSentEvents { ... }</code> ブロックが完了するか、接続が閉じられると自動的にキャンセルされます。
        </note>
        <p>必要に応じて、接続を設定するために以下のパラメータを使用できます。</p>
        <deflist>
            <def id="reconnectionTime-param">
                <title><code>reconnectionTime</code></title>
                再接続の遅延時間を設定します。
            </def>
            <def id="showCommentEvents-param">
                <title><code>showCommentEvents</code></title>
                コメントのみを含むイベントを受信フローに含めるかどうかを指定します。
            </def>
            <def id="showRetryEvents-param">
                <title><code>showRetryEvents</code></title>
                <code>retry</code> フィールドのみを含むイベントを受信フローに含めるかどうかを指定します。
            </def>
            <def id="deserialize-param">
                <title><code>deserialize</code></title>
                <code>TypedServerSentEvent</code> の <code>data</code> フィールドをオブジェクトに変換するためのデシリアライザ関数です。詳細については、<a href="#deserialization">デシリアライズ</a>を参照してください。
            </def>
        </deflist>
    </chapter>
    <chapter title="SSEセッションブロック" id="sse-session-block">
        <p>
            ラムダ引数の内部では、<a href="https://api.ktor.io/ktor-client-core/io.ktor.client.plugins.sse/-client-s-s-e-session/index.html"><code>ClientSSESession</code></a> コンテキストにアクセスできます。ブロック内では以下のプロパティが利用可能です。
        </p>
        <deflist>
            <def id="call">
                <title><code>call</code></title>
                セッションの起点となった、関連付けられている <code>HttpClientCall</code>。
            </def>
            <def id="incoming">
                <title><code>incoming</code></title>
                受信するServer-Sent Eventsのフロー。
            </def>
        </deflist>
        <p>
            以下の例では、<code>events</code> エンドポイントで新しいSSEセッションを作成し、<code>incoming</code> プロパティを通じてイベントを読み取り、受信した <a href="https://api.ktor.io/ktor-sse/io.ktor.sse/-server-sent-event/index.html"><code>ServerSentEvent</code></a> を出力します。
        </p>
        <code-block lang="kotlin" code="fun main() {&#10;    val client = HttpClient {&#10;        install(SSE) {&#10;            showCommentEvents()&#10;            showRetryEvents()&#10;        }&#10;    }&#10;    runBlocking {&#10;        client.sse(host = &quot;0.0.0.0&quot;, port = 8080, path = &quot;/events&quot;) {&#10;            while (true) {&#10;                incoming.collect { event -&gt;&#10;                    println(&quot;Event from server:&quot;)&#10;                    println(event)&#10;                }&#10;            }&#10;        }&#10;    }&#10;}"/>
        <p>完全な例については、<a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-sse">client-sse</a> を参照してください。
        </p>
    </chapter>
    <chapter title="デシリアライズ" id="deserialization">
        <p>
            SSEプラグインは、Server-Sent Eventsを型安全なKotlinオブジェクトへデシリアライズすることをサポートしています。この機能は、サーバーからの構造化データを処理する際に特に便利です。
        </p>
        <p>
            デシリアライズを有効にするには、SSEアクセス関数で <code>deserialize</code> パラメータを使用してカスタムデシリアライズ関数を提供し、<a href="https://api.ktor.io/ktor-client-core/io.ktor.client.plugins.sse/-client-s-s-e-session-with-deserialization/index.html"><code>ClientSSESessionWithDeserialization</code></a> クラスを使用してデシリアライズされたイベントを処理します。
        </p>
        <p>
            以下は、<code>kotlinx.serialization</code> を使用してJSONデータをデシリアライズする例です。
        </p>
        <code-block lang="Kotlin" code="        client.sse({&#10;            url(&quot;http://localhost:8080/serverSentEvents&quot;)&#10;        }, deserialize = {&#10;                typeInfo, jsonString -&gt;&#10;            val serializer = Json.serializersModule.serializer(typeInfo.kotlinType!!)&#10;            Json.decodeFromString(serializer, jsonString)!!&#10;        }) { // `this` is `ClientSSESessionWithDeserialization`&#10;            incoming.collect { event: TypedServerSentEvent&lt;String&gt; -&gt;&#10;                when (event.event) {&#10;                    &quot;customer&quot; -&gt; {&#10;                        val customer: Customer? = deserialize&lt;Customer&gt;(event.data)&#10;                    }&#10;                    &quot;product&quot; -&gt; {&#10;                        val product: Product? = deserialize&lt;Product&gt;(event.data)&#10;                    }&#10;                }&#10;            }&#10;        }"/>
        <p>完全な例については、<a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/client-sse">client-sse</a> を参照してください。
        </p>
    </chapter>
</chapter>
</topic>