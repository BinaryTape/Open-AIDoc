[//]: # (title: HTMX 集成)

<show-structure for="chapter" depth="2"/>
<primary-label ref="experimental"/>

<tldr>
<p>
<b>所需依赖项</b>：<code>io.ktor:ktor-htmx</code>、<code>io.ktor:ktor-htmx-html</code>、
<code>io.ktor:ktor-server-htmx</code>
</p>
<var name="example_name" value="htmx-integration"/>

<p>
    <b>代码示例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

</tldr>

[HTMX](https://htmx.org/) 是一个轻量级 JavaScript 库，它能够利用 HTML 属性实现动态的客户端行为。无需编写 JavaScript 代码，即可支持 AJAX、CSS 过渡效果、WebSocket 以及服务器发送事件（Server-Sent Events）等功能。

Ktor 通过一组共享模块为 HTMX 提供实验性的一等公民支持，简化了服务器端和客户端上下文中的集成。这些模块提供了处理 HTMX 标头、使用 Kotlin DSL 定义 HTML 属性以及在服务器上处理特定于 HTMX 的路由逻辑的工具。

## 模块概览 {id="modules-overview"}

Ktor 对 HTMX 的支持分布在三个实验性模块中：

| 模块 | 描述 |
|--------------------|--------------------------------------------|
| `ktor-htmx`        | 核心定义与标头常量 |
| `ktor-htmx-html`   | 与 Kotlin HTML DSL 的集成 |
| `ktor-server-htmx` | 针对特定于 HTMX 请求的路由支持 |

所有 API 均标记有 `@ExperimentalKtorApi`，并需要通过 `@OptIn(ExperimentalKtorApi::class)` 显式选择启用。

## HTMX 标头 {id="htmx-headers"}

您可以使用核心 `ktor-htmx` 模块中预定义的常量，以类型安全的方式访问或设置 HTMX 标头。在检测触发器、历史记录恢复或内容交换等 HTMX 行为时，这些常量可帮助您避免使用魔术字符串（magic strings）。

### 请求标头 {id="request-headers"}

使用 `HxRequestHeaders` 对象在应用程序中读取或匹配 HTMX 请求标头：

<deflist type="wide">
<def title="HxRequestHeaders.Request">对于 HTMX 请求始终为 <code>true</code></def>
<def title="HxRequestHeaders.Target">目标元素的 ID</def>
<def title="HxRequestHeaders.Trigger">触发元素的 ID</def>
<def title="HxRequestHeaders.TriggerName">触发元素的名称</def>
<def title="HxRequestHeaders.Boosted">指示是否通过 hx-boost 发起请求</def>
<def title="HxRequestHeaders.CurrentUrl">当前浏览器 URL</def>
<def title="HxRequestHeaders.HistoryRestoreRequest">用于历史记录恢复</def>
<def title="HxRequestHeaders.Prompt">用户对 hx-prompt 的响应</def>
</deflist>

### 响应标头 {id="response-headers"}

您可以使用 `HxResponseHeaders` 对象来访问 HTMX 响应标头的常量：

<deflist type="wide">
<def title="HxResponseHeaders.Location">客户端重定向，无需重新加载页面</def>
<def title="HxResponseHeaders.PushUrl">将 URL 推入历史堆栈</def>
<def title="HxResponseHeaders.Redirect">客户端重定向</def>
<def title="HxResponseHeaders.Refresh">强制整页刷新</def>
<def title="HxResponseHeaders.ReplaceUrl">替换当前 URL</def>
<def title="HxResponseHeaders.Reswap">控制响应内容的交换方式</def>
<def title="HxResponseHeaders.Retarget">更新内容更新的目标</def>
<def title="HxResponseHeaders.Reselect">选择要交换的响应部分</def>
<def title="HxResponseHeaders.Trigger">触发客户端事件</def>
<def title="HxResponseHeaders.TriggerAfterSettle">在稳定（settle）后触发事件</def>
<def title="HxResponseHeaders.TriggerAfterSwap">在交换（swap）后触发事件</def>
</deflist>

## 交换模式 {id="swap-modes"}

您可以使用核心 `ktor-htmx` 模块中的 `HxSwap` 对象来访问不同 HTMX 交换模式的常量。

<deflist type="medium">
<def title="HxSwap.innerHtml">替换内部 HTML（默认）</def>
<def title="HxSwap.outerHtml ">替换整个元素</def>
<def title="HxSwap.textContent">仅替换文本内容</def>
<def title="HxSwap.beforeBegin">插入到目标元素之前</def>
<def title="HxSwap.afterBegin">作为第一个子元素插入</def>
<def title="HxSwap.beforeEnd">作为最后一个子元素插入</def>
<def title="HxSwap.afterEnd">插入到目标元素之后</def>
<def title="HxSwap.delete">删除目标元素</def>
<def title="HxSwap.none">不追加内容</def>
</deflist>

## HTML DSL 扩展 {id="html-dsl-extensions"}

`ktor-htmx-html` 模块为 Kotlin 的 HTML DSL 添加了扩展方法，允许您直接向 HTML 元素添加 HTMX 属性：

```kotlin
@OptIn(ExperimentalKtorApi::class)
html {
    body {
        button {
            attributes.hx {
                get = "/data"
                target = "#result"
                swap = HxSwap.outerHtml
                trigger = "click"
            }
            +"Load Data"
        }
    }
}
```

上述示例会生成包含 HTMX 属性的 HTML：

```html
<button hx-get="/api/data" hx-target="#result-div" hx-swap="outerHTML" hx-trigger="click">Load Data</button>
```

## 服务器端路由 {id="server-side-routing"}

`ktor-server-htmx` 模块通过 `hx` DSL 代码块提供了感知 HTMX 的路由功能：

```kotlin
@OptIn(ExperimentalKtorApi::class)
routing {
    route("api") {
        // 常规路由（同时匹配 HTMX 和非 HTMX 请求）
        get {
            call.respondText("Regular response")
        }
        
        // 仅匹配 HTMX 请求（存在 HX-Request 标头）
        hx.get {
            call.respondText("HTMX response")
        }
        
        // 匹配具有特定目标的 HTMX 请求
        hx {
            target("#result-div") {
                get {
                    call.respondText("Response for #result-div")
                }
            }
            
            // 匹配具有特定触发器的 HTMX 请求
            trigger("#load-button") {
                get {
                    call.respondText("Response for #load-button clicks")
                }
            }
        }
    }
}
```

这些功能允许您的应用程序根据客户端发送的 HTMX 标头做出不同的响应。