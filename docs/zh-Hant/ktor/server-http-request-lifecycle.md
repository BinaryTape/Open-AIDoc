[//]: # (title: HTTP 請求生命週期)

<primary-label ref="server-plugin"/>

<var name="plugin_name" value="HttpRequestLifecycle"/>
<var name="example_name" value="server-http-request-lifecycle"/>

<tldr>
<p>
<b>必要的相依性</b>：<code>io.ktor:ktor-server-core</code>
</p>

<p>
    <b>程式碼範例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
<b>支援的引擎</b>：<code>Netty</code>、<code>CIO</code>
</p>

<p>
    <b><Links href="server-native.md" summary="Ktor 支援 Kotlin/Native，並允許您在沒有額外執行階段或虛擬機的情況下執行伺服器。">原生伺服器</Links>支援</b>：✖️
</p>

</tldr>

預設情況下，即使用戶端斷開連線，Ktor 仍會繼續處理請求。[`%plugin_name%`](https://api.ktor.io/ktor-http/io.ktor.http/-http-request-lifecycle.html) 外掛程式可讓您在用戶端中斷連線時立即取消請求處理。

這對於長時間執行或消耗大量資源的請求非常有用，當用戶端不再等待回應時，這些請求應該停止執行。

## 安裝並設定 %plugin_name% {id="install_plugin"}

若要啟用 `HttpRequestLifecycle` 外掛程式，請在應用程式模組中使用 `install` 函式進行安裝，並設定 `cancelCallOnClose` 屬性：

```kotlin
import io.ktor.server.application.*
import io.ktor.server.http.HttpRequestLifecycle

fun Application.module() {
    install(HttpRequestLifecycle) {
        cancelCallOnClose = true
    }
}
```

當啟用 `cancelCallOnClose` 屬性時，`%plugin_name%` 外掛程式會為每個請求安裝一個取消處理常式。當用戶端中斷連線時，僅會取消處理該特定路由的協同程式。

取消作業會透過結構化並行傳播，因此從該請求協同程式啟動的任何子協同程式（例如使用 `launch` 或 `async`）也都會被取消。在下一個暫停點會擲出 `CancellationException`。

## 處理取消作業 {id="handle_cancellation"}

您可以攔截 `CancellationException` 來執行清理操作，例如釋放資源或停止背景工作：

```kotlin
fun Application.module() {
    install(HttpRequestLifecycle) {
        cancelCallOnClose = true
    }

    routing {
        get("/long-process") {
            try {
                while (isActive) {
                    delay(10_000)
                    log.info("Very important work.")
                }
                call.respond("Completed")
            } catch (e: CancellationException) {
                log.info("Cleaning up resources.")
            }
        }
    }
}
```

> 協同程式的取消是協作式的。阻塞式或受限於 CPU 的程式碼不會自動被中斷。
> 如果請求處理執行了長時間運行的工作，請呼叫
> `call.coroutineContext.ensureActive()` 來回應取消作業。
>
> 若要了解更多，請參閱
> [協同程式取消](https://kotlinlang.org/docs/cancellation-and-timeouts.html)。
{style="note"}

> 如需完整範例，請參閱 [%example_name%](https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%)。

## 限制 {id="limitations"}

此外掛程式僅在 `CIO` 和 `Netty` 引擎上獲得完整支援。基於 Servlet 的引擎（或其他不支援的引擎）無法可靠地偵測用戶端斷開連線。只有在伺服器嘗試寫入回應時，才能偵測到取消。