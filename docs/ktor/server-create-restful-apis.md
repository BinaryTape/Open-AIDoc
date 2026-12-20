<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd"
       title="如何在 Kotlin 中使用 Ktor 创建 RESTful API" id="server-create-restful-apis"
       help-id="create-restful-apis">
<show-structure for="chapter" depth="2"/>
<tldr>
        <var name="example_name" value="tutorial-server-restful-api"/>
        <p>
            <b>代码示例</b>：
            <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
                %example_name%
            </a>
        </p>
        <p>
            <b>使用的插件</b>：<Links href="server-routing.md" summary="Routing 是用于在服务器应用程序中处理传入请求的核心插件。">Routing</Links>、<Links href="server-static-content.md" summary="了解如何提供静态内容，例如样式表、脚本、图像等。">Static Content</Links>、
            <Links href="server-serialization.md" summary="ContentNegotiation 插件有两个主要用途：在客户端与服务器之间协商媒体类型，以及以特定格式序列化/反序列化内容。">Content Negotiation</Links>、<a
                href="https://kotlinlang.org/api/kotlinx.serialization/">kotlinx.serialization</a>
        </p>
    </tldr>
    <card-summary>
        了解如何使用 Ktor 构建 RESTful API。本教程将通过一个实际示例介绍配置、路由和测试。
    </card-summary>
    <web-summary>
        学习使用 Ktor 构建 Kotlin RESTful API。本教程通过一个实际示例介绍配置、路由和测试。它是 Kotlin 后端开发者的理想入门教程。
    </web-summary>
    <link-summary>
        了解如何使用 Kotlin 和 Ktor 构建后端服务，其中包含一个生成 JSON 文件的 RESTful API 示例。
    </link-summary>
    <p>
        在本教程中，我们将介绍如何使用 Kotlin 和 Ktor 构建后端服务，其中包含一个生成 JSON 文件的 RESTful API 示例。
    </p>
    <p>
        在<Links href="server-requests-and-responses.topic" summary="通过构建任务管理器应用程序，学习在 Kotlin 中使用 Ktor 进行路由、处理请求和形参的基础知识。">上一篇教程</Links>中，我们介绍了验证、错误处理和单元测试的基础知识。本教程将在此基础上进一步扩展，通过创建一个用于管理任务的 RESTful 服务来进行讲解。
    </p>
    <p>
        你将学习如何执行以下操作：
    </p>
    <list>
        <li>创建使用 JSON 序列化的 RESTful 服务。</li>
        <li>理解 <Links href="server-serialization.md" summary="ContentNegotiation 插件有两个主要用途：在客户端与服务器之间协商媒体类型，以及以特定格式序列化/反序列化内容。">Content Negotiation</Links>（内容协商）的过程。</li>
        <li>在 Ktor 中定义 REST API 的路由。</li>
    </list>
    <chapter title="准备工作" id="prerequisites">
        <p>你可以单独学习本教程，但我们强烈建议你先完成前一篇教程，以了解如何<Links href="server-requests-and-responses.topic" summary="通过构建任务管理器应用程序，学习在 Kotlin 中使用 Ktor 进行路由、处理请求和形参的基础知识。">处理请求和生成响应</Links>。
        </p>
        <p>建议安装 <a href="https://www.jetbrains.com/help/idea/installation-guide.html">IntelliJ IDEA</a>，但也可以根据个人偏好选用其他 IDE。
        </p>
    </chapter>
    <chapter title="RESTful 任务管理器初探" id="hello-restful-task-manager">
        <p>在本教程中，你将把现有的任务管理器重写为 RESTful 服务。为此，你将使用几个 Ktor <Links href="server-plugins.md" summary="插件提供常用功能，例如序列化、内容编码、压缩等。">插件</Links>。</p>
        <p>
            虽然可以直接手动将其添加到现有项目中，但更简单的方法是生成一个新项目，然后逐步添加上一篇教程中的代码。我们会在后续步骤中重温所有相关代码，因此你手头无需保留先前的项目。
        </p>
        <procedure title="创建包含插件的新项目">
            <step>
                <p>
                    前往
                    <a href="https://start.ktor.io/">Ktor Project Generator</a>
                    。
                </p>
            </step>
            <step>
                <p>在
                    <control>Project artifact</control>
                    字段中，输入
                    <Path>com.example.ktor-rest-task-app</Path>
                    作为项目工件的名称。
                    <img src="tutorial_creating_restful_apis_project_artifact.png"
                         alt="在 Ktor Project Generator 中命名项目工件"
                         style="block"
                         border-effect="line"
                         width="706"/>
                </p>
            </step>
            <step>
                <p>
                    在插件部分中搜索以下插件，并通过点击
                    <control>Add</control>
                    按钮进行添加：
                </p>
                <list type="bullet">
                    <li>Content Negotiation</li>
                    <li>kotlinx.serialization</li>
                    <li>Static Content</li>
                </list>
                <p>
                    <img src="ktor_project_generator_add_plugins.gif" alt="在 Ktor Project Generator 中添加插件"
                         border-effect="line"
                         style="block"
                         width="706"/>
                    添加插件后，你将在项目设置下方看到列出的所有插件。
                    <img src="tutorial_creating_restful_apis_plugins_list.png"
                         alt="Ktor Project Generator 中的插件列表"
                         border-effect="line"
                         style="block"
                         width="706"/>
                </p>
            </step>
            <step>
                <p>
                    点击
                    <control>Download</control>
                    按钮生成并下载你的 Ktor 项目。
                </p>
            </step>
        </procedure>
        <procedure title="添加初始代码" id="add-starter-code">
            <step>
                <p>在 IntelliJ IDEA 中打开项目，具体步骤请参考<a href="server-create-a-new-project.topic#open-explore-run">创建、打开和运行 Ktor 项目</a>教程。</p>
            </step>
            <step>
                <p>
                    导航至
                    <Path>src/main/kotlin</Path>
                    并创建一个名为
                    <Path>model</Path>
                    的子包。
                </p>
            </step>
            <step>
                <p>
                    在
                    <Path>model</Path>
                    包内，创建一个新的
                    <Path>Task.kt</Path>
                    文件。
                </p>
            </step>
            <step>
                <p>
                    打开
                    <Path>Task.kt</Path>
                    文件，并添加一个用于表示优先级的 <code>enum</code> 以及一个用于表示任务的 <code>class</code>：
                </p>
                <code-block lang="kotlin" code="package com.example.model&#10;&#10;import kotlinx.serialization.Serializable&#10;&#10;enum class Priority {&#10;    Low, Medium, High, Vital&#10;}&#10;&#10;@Serializable&#10;data class Task(&#10;    val name: String,&#10;    val description: String,&#10;    val priority: Priority&#10;)"/>
                <p>
                    在上一篇教程中，你使用了扩展函数将 <code>Task</code> 转换为 HTML。而在本例中，<code>Task</code> 类被标记了来自 <code>kotlinx.serialization</code> 库的 <a
                        href="https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-core/kotlinx.serialization/-serializable/"><code>Serializable</code></a> 类型注解。
                </p>
            </step>
            <step>
                <p>
                    打开
                    <Path>Routing.kt</Path>
                    文件，并将现有代码替换为以下实现：
                </p>
                <code-block lang="kotlin" code="                    package com.example&#10;&#10;                    import com.example.model.*&#10;                    import io.ktor.server.application.*&#10;                    import io.ktor.server.http.content.*&#10;                    import io.ktor.server.response.*&#10;                    import io.ktor.server.routing.*&#10;&#10;                    fun Application.configureRouting() {&#10;                        routing {&#10;                            staticResources(&quot;static&quot;, &quot;static&quot;)&#10;&#10;                            get(&quot;/tasks&quot;) {&#10;                                call.respond(&#10;                                    listOf(&#10;                                        Task(&quot;cleaning&quot;, &quot;Clean the house&quot;, Priority.Low),&#10;                                        Task(&quot;gardening&quot;, &quot;Mow the lawn&quot;, Priority.Medium),&#10;                                        Task(&quot;shopping&quot;, &quot;Buy the groceries&quot;, Priority.High),&#10;                                        Task(&quot;painting&quot;, &quot;Paint the fence&quot;, Priority.Medium)&#10;                                    )&#10;                                )&#10;                            }&#10;                        }&#10;                    }"/>
                <p>
                    与上一篇教程类似，你为指向 URL <code>/tasks</code> 的 GET 请求创建了一条路由。不同之处在于，这次不需要手动转换任务列表，只需直接返回该列表即可。
                </p>
            </step>
            <step>
                <p>在 IntelliJ IDEA 中，点击运行按钮
                    （<img src="intellij_idea_gutter_icon.svg"
                          style="inline" height="16" width="16"
                          alt="IntelliJ IDEA 运行图标"/>）
                    以启动应用程序。</p>
            </step>
            <step>
                <p>
                    在浏览器中导航至 <a href="http://0.0.0.0:8080/tasks">http://0.0.0.0:8080/tasks</a>。你应该能看到 JSON 格式的任务列表，如下所示：
                </p>
            </step>
            <img src="tutorial_creating_restful_apis_starter_code_preview.png"
                 alt="浏览器屏幕中显示的 JSON 数据"
                 border-effect="rounded"
                 width="706"/>
            <p>显然，系统在后台为我们完成了大量工作。这背后究竟发生了什么？</p>
        </procedure>
    </chapter>
    <chapter title="理解 Content Negotiation" id="content-negotiation">
        <chapter title="通过浏览器进行内容协商" id="via-browser">
            <p>
                创建项目时，你添加了 <Links href="server-serialization.md" summary="ContentNegotiation 插件有两个主要用途：在客户端与服务器之间协商媒体类型，以及以特定格式序列化/反序列化内容。">Content Negotiation</Links> 插件。该插件会检查客户端能够渲染的内容类型，并将其与当前服务可以提供的内容类型进行匹配。因此，这一机制被称为<format style="italic">内容协商 (Content Negotiation)</format>。
            </p>
            <p>
                在 HTTP 中，客户端通过 <code>Accept</code> 请求头标明其能够渲染的内容类型。该请求头的值为一个或多个内容类型。在上述情况中，你可以使用浏览器内置的开发者工具来查看该标头的值。
            </p>
            <p>
                请看以下示例：
            </p>
            <code-block code="                text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7"/>
            <p>注意其中包含了 <code>&#42;/&#42;</code>。该请求头表明它接受 HTML、XML 或图像，但也接受任何其他内容类型。</p>
            <p>Content Negotiation 插件需要确定一种格式来将数据返回给浏览器。如果你查看项目中生成的代码，会在
                <Path>src/main/kotlin</Path>
                内找到一个名为
                <Path>Serialization.kt</Path>
                的文件，其中包含以下内容：
            </p>
            <code-block lang="kotlin" code="fun Application.configureSerialization() {&#10;    install(ContentNegotiation) {&#10;        json()&#10;    }&#10;}"/>
            <p>
                这段代码安装了 <code>ContentNegotiation</code> 插件，并配置了 <code>kotlinx.serialization</code> 插件。这样，当客户端发送请求时，服务器就可以将对象序列化为 JSON 并返回。
            </p>
            <p>
                针对来自浏览器的请求，<code>ContentNegotiation</code> 插件知道它只能返回 JSON，而浏览器会尝试显示接收到的任何内容。因此该请求成功完成。
            </p>
        </chapter>
        <procedure title="通过 JavaScript 进行内容协商" id="via-javascript">
            <p>
                在生产环境中，通常不会直接在浏览器中显示 JSON。取而代之的是，浏览器中运行的 JavaScript 代码发起请求，然后将返回的数据作为单页应用（SPA）的一部分呈现。通常，此类应用程序使用诸如 <a href="https://react.dev/">React</a>、<a href="https://angular.io/">Angular</a> 或 <a href="https://vuejs.org/">Vue.js</a> 等框架编写。
            </p>
            <step>
                <p>
                    为了模拟这种情况，请打开
                    <Path>src/main/resources/static</Path>
                    内的
                    <Path>index.html</Path>
                    页面，并将默认内容替换为以下代码：
                </p>
                <code-block lang="html" code="&lt;html&gt;&#10;&lt;head&gt;&#10;    &lt;title&gt;A Simple SPA For Tasks&lt;/title&gt;&#10;    &lt;script type=&quot;application/javascript&quot;&gt;&#10;        function fetchAndDisplayTasks() {&#10;            fetchTasks()&#10;                .then(tasks =&gt; displayTasks(tasks))&#10;        }&#10;&#10;        function fetchTasks() {&#10;            return fetch(&#10;                &quot;/tasks&quot;,&#10;                {&#10;                    headers: { 'Accept': 'application/json' }&#10;                }&#10;            ).then(resp =&gt; resp.json());&#10;        }&#10;&#10;        function displayTasks(tasks) {&#10;            const tasksTableBody = document.getElementById(&quot;tasksTableBody&quot;)&#10;            tasks.forEach(task =&gt; {&#10;                const newRow = taskRow(task);&#10;                tasksTableBody.appendChild(newRow);&#10;            });&#10;        }&#10;&#10;        function taskRow(task) {&#10;            return tr([&#10;                td(task.name),&#10;                td(task.description),&#10;                td(task.priority)&#10;            ]);&#10;        }&#10;&#10;        function tr(children) {&#10;            const node = document.createElement(&quot;tr&quot;);&#10;            children.forEach(child =&gt; node.appendChild(child));&#10;            return node;&#10;        }&#10;&#10;        function td(text) {&#10;            const node = document.createElement(&quot;td&quot;);&#10;            node.appendChild(document.createTextNode(text));&#10;            return node;&#10;        }&#10;    &lt;/script&gt;&#10;&lt;/head&gt;&#10;&lt;body&gt;&#10;&lt;h1&gt;Viewing Tasks Via JS&lt;/h1&gt;&#10;&lt;form action=&quot;javascript:fetchAndDisplayTasks()&quot;&gt;&#10;    &lt;input type=&quot;submit&quot; value=&quot;View The Tasks&quot;&gt;&#10;&lt;/form&gt;&#10;&lt;table&gt;&#10;    &lt;thead&gt;&#10;    &lt;tr&gt;&lt;th&gt;Name&lt;/th&gt;&lt;th&gt;Description&lt;/th&gt;&lt;th&gt;Priority&lt;/th&gt;&lt;/tr&gt;&#10;    &lt;/thead&gt;&#10;    &lt;tbody id=&quot;tasksTableBody&quot;&gt;&#10;    &lt;/tbody&gt;&#10;&lt;/table&gt;&#10;&lt;/body&gt;&#10;&lt;/html&gt;"/>
                <p>
                    该页面包含一个 HTML 表单和一个空表格。提交表单后，JavaScript 事件处理程序会向 <code>/tasks</code> 端点发送请求，并将 <code>Accept</code> 请求头设置为 <code>application/json</code>。然后，返回的数据会被反序列化并添加到 HTML 表格中。
                </p>
            </step>
            <step>
                <p>
                    在 IntelliJ IDEA 中，点击重新运行按钮（<img src="intellij_idea_rerun_icon.svg"
                                                                   style="inline" height="16" width="16"
                                                                   alt="IntelliJ IDEA 重新运行图标"/>）以重启应用程序。
                </p>
            </step>
            <step>
                <p>
                    导航至 URL <a href="http://0.0.0.0:8080/static/index.html">http://0.0.0.0:8080/static/index.html</a>。
                    点击
                    <control>View The Tasks</control>
                    按钮即可获取数据：
                </p>
                <img src="tutorial_creating_restful_apis_tasks_via_js.png"
                     alt="显示按钮以及以 HTML 表格呈现任务的浏览器窗口"
                     border-effect="line"
                     width="706"/>
            </step>
        </procedure>
    </chapter>
    <chapter title="添加 GET 路由" id="porting-get-routes">
        <p>
            现在你已经熟悉了内容协商的过程，接下来继续将<Links href="server-requests-and-responses.topic" summary="通过构建任务管理器应用程序，学习在 Kotlin 中使用 Ktor 进行路由、处理请求和形参的基础知识。">上一篇教程</Links>中的功能迁移至本教程中。
        </p>
        <chapter title="复用任务仓库" id="task-repository">
            <p>
                你可以直接复用任务仓库而无需任何修改，因此我们先来完成这一步。
            </p>
            <procedure>
                <step>
                    <p>
                        在
                        <Path>model</Path>
                        包内创建一个新的
                        <Path>TaskRepository.kt</Path>
                        文件。
                    </p>
                </step>
                <step>
                    <p>
                        打开
                        <Path>TaskRepository.kt</Path>
                        并添加以下代码：
                    </p>
                    <code-block lang="kotlin" code="package com.example.model&#10;&#10;object TaskRepository {&#10;    private val tasks = mutableListOf(&#10;        Task(&quot;cleaning&quot;, &quot;Clean the house&quot;, Priority.Low),&#10;        Task(&quot;gardening&quot;, &quot;Mow the lawn&quot;, Priority.Medium),&#10;        Task(&quot;shopping&quot;, &quot;Buy the groceries&quot;, Priority.High),&#10;        Task(&quot;painting&quot;, &quot;Paint the fence&quot;, Priority.Medium)&#10;    )&#10;&#10;    fun allTasks(): List&lt;Task&gt; = tasks&#10;&#10;    fun tasksByPriority(priority: Priority) = tasks.filter {&#10;        it.priority == priority&#10;    }&#10;&#10;    fun taskByName(name: String) = tasks.find {&#10;        it.name.equals(name, ignoreCase = true)&#10;    }&#10;&#10;    fun addTask(task: Task) {&#10;        if (taskByName(task.name) != null) {&#10;            throw IllegalStateException(&quot;Cannot duplicate task names!&quot;)&#10;        }&#10;        tasks.add(task)&#10;    }&#10;}"/>
                </step>
            </procedure>
        </chapter>
        <chapter title="复用针对 GET 请求的路由" id="get-requests">
            <p>
                创建好仓库后，即可实现 GET 请求的路由。由于不再需要考虑将任务转换为 HTML，以前的代码可以大幅简化：
            </p>
            <procedure>
                <step>
                    <p>
                        导航至
                        <Path>src/main/kotlin</Path>
                        中的
                        <Path>Routing.kt</Path>
                        文件。
                    </p>
                </step>
                <step>
                    <p>
                        在 <code>Application.configureRouting()</code> 函数内使用以下实现更新 <code>/tasks</code> 路由的代码：
                    </p>
                    <code-block lang="kotlin" code="                    package com.example&#10;&#10;                    import com.example.model.Priority&#10;                    import com.example.model.TaskRepository&#10;                    import io.ktor.http.*&#10;                    import io.ktor.server.application.*&#10;                    import io.ktor.server.http.content.*&#10;                    import io.ktor.server.response.*&#10;                    import io.ktor.server.routing.*&#10;&#10;                    fun Application.configureRouting() {&#10;                        routing {&#10;                            staticResources(&quot;static&quot;, &quot;static&quot;)&#10;&#10;                            //updated implementation&#10;                            route(&quot;/tasks&quot;) {&#10;                                get {&#10;                                    val tasks = TaskRepository.allTasks()&#10;                                    call.respond(tasks)&#10;                                }&#10;&#10;                                get(&quot;/byName/{taskName}&quot;) {&#10;                                    val name = call.parameters[&quot;taskName&quot;]&#10;                                    if (name == null) {&#10;                                        call.respond(HttpStatusCode.BadRequest)&#10;                                        return@get&#10;                                    }&#10;&#10;                                    val task = TaskRepository.taskByName(name)&#10;                                    if (task == null) {&#10;                                        call.respond(HttpStatusCode.NotFound)&#10;                                        return@get&#10;                                    }&#10;                                    call.respond(task)&#10;                                }&#10;                                get(&quot;/byPriority/{priority}&quot;) {&#10;                                    val priorityAsText = call.parameters[&quot;priority&quot;]&#10;                                    if (priorityAsText == null) {&#10;                                        call.respond(HttpStatusCode.BadRequest)&#10;                                        return@get&#10;                                    }&#10;                                    try {&#10;                                        val priority = Priority.valueOf(priorityAsText)&#10;                                        val tasks = TaskRepository.tasksByPriority(priority)&#10;&#10;                                        if (tasks.isEmpty()) {&#10;                                            call.respond(HttpStatusCode.NotFound)&#10;                                            return@get&#10;                                        }&#10;                                        call.respond(tasks)&#10;                                    } catch (ex: IllegalArgumentException) {&#10;                                        call.respond(HttpStatusCode.BadRequest)&#10;                                    }&#10;                                }&#10;                            }&#10;                        }&#10;                    }"/>
                    <p>
                        配置完成后，服务器即可响应以下 GET 请求：</p>
                    <list>
                        <li><code>/tasks</code> 返回仓库中的所有任务。</li>
                        <li><code>/tasks/byName/{taskName}</code> 返回按指定的 <code>taskName</code> 筛选出的任务。
                        </li>
                        <li><code>/tasks/byPriority/{priority}</code> 返回按指定的 <code>priority</code> 筛选出的任务。
                        </li>
                    </list>
                </step>
                <step>
                    <p>
                        在 IntelliJ IDEA 中，点击重新运行按钮（<img src="intellij_idea_rerun_icon.svg"
                                                                       style="inline" height="16" width="16"
                                                                       alt="IntelliJ IDEA 重新运行图标"/>）以重启应用程序。
                    </p>
                </step>
            </procedure>
        </chapter>
        <chapter title="测试功能" id="test-tasks-routes">
            <procedure title="使用浏览器">
                <p>你可以在浏览器中测试这些路由。例如，导航至 <a
                        href="http://0.0.0.0:8080/tasks/byPriority/Medium">http://0.0.0.0:8080/tasks/byPriority/Medium</a>，以查看以 JSON 格式显示的所有优先级为 <code>Medium</code> 的任务：</p>
                <img src="tutorial_creating_restful_apis_tasks_medium_priority.png"
                     alt="以 JSON 格式显示具有中等优先级的任务的浏览器窗口"
                     border-effect="rounded"
                     width="706"/>
                <p>
                    鉴于这类请求通常来自 JavaScript，更细粒度的测试会是更佳的选择。为此，可以使用专业的工具，例如 <a
                        href="https://learning.postman.com/docs/sending-requests/requests/">Postman</a>。
                </p>
            </procedure>
            <procedure title="使用 Postman">
                <step>
                    <p>在 Postman 中，创建一个新的 GET 请求，URL 设置为
                        <code>http://0.0.0.0:8080/tasks/byPriority/Medium</code>。</p>
                </step>
                <step>
                    <p>
                        在
                        <ui-path>Headers</ui-path>
                        面板中，将
                        <ui-path>Accept</ui-path>
                        请求头的值设置为 <code>application/json</code>。
                    </p>
                </step>
                <step>
                    <p>点击
                        <control>Send</control>
                        发送请求，并在响应查看器中查看响应内容。
                    </p>
                    <img src="tutorial_creating_restful_apis_tasks_medium_priority_postman.png"
                         alt="Postman 中的 GET 请求，以 JSON 格式显示中等优先级的任务"
                         border-effect="rounded"
                         width="706"/>
                </step>
            </procedure>
            <procedure title="使用 HTTP 请求文件">
                <p>在 IntelliJ IDEA Ultimate 中，你可以在 HTTP 请求文件中执行相同的步骤。</p>
                <step>
                    <p>
                        在项目根目录下创建一个新的
                        <Path>REST Task Manager.http</Path>
                        文件。
                    </p>
                </step>
                <step>
                    <p>
                        打开
                        <Path>REST Task Manager.http</Path>
                        文件并添加以下 GET 请求：
                    </p>
                    <code-block lang="http" code="GET http://0.0.0.0:8080/tasks/byPriority/Medium&#10;Accept: application/json"/>
                </step>
                <step>
                    <p>
                        要在 IntelliJ IDEA 中发送请求，请点击其旁边的装订区域图标（<img
                            alt="IntelliJ IDEA 装订区域图标"
                            src="intellij_idea_gutter_icon.svg"
                            width="16" height="26"/>）。
                    </p>
                </step>
                <step>
                    <p>请求将在
                        <Path>Services</Path>
                        工具窗口中打开并运行：
                    </p>
                    <img src="tutorial_creating_restful_apis_tasks_medium_priority_http_file.png"
                         alt="HTTP 文件中的 GET 请求，以 JSON 格式显示中等优先级的任务"
                         border-effect="rounded"
                         width="706"/>
                </step>
            </procedure>
            <note>
                另一种测试路由的方法是在 Kotlin Notebook 中使用 <a
                    href="https://khttp.readthedocs.io/en/latest/">khttp</a> 库。
            </note>
        </chapter>
    </chapter>
    <chapter title="添加 POST 请求路由" id="add-a-route-for-post-requests">
        <p>
            在上一篇教程中，任务是通过 HTML 表单创建的。但是，因为现在正在构建 RESTful 服务，所以不再需要那样做。相反，你将使用 <code>kotlinx.serialization</code> 框架，由它来承担大部分核心繁重工作。
        </p>
        <procedure>
            <step>
                <p>
                    打开
                    <Path>src/main/kotlin</Path>
                    内的
                    <Path>Routing.kt</Path>
                    文件。
                </p>
            </step>
            <step>
                <p>
                    在 <code>Application.configureRouting()</code> 函数中添加一条新的 POST 路由，代码如下：
                </p>
                <code-block lang="kotlin" code="                    //...&#10;&#10;                    fun Application.configureRouting() {&#10;                        routing {&#10;                            //...&#10;&#10;                            route(&quot;/tasks&quot;) {&#10;                                //...&#10;&#10;                                //add the following new route&#10;                                post {&#10;                                    try {&#10;                                        val task = call.receive&lt;Task&gt;()&#10;                                        TaskRepository.addTask(task)&#10;                                        call.respond(HttpStatusCode.Created)&#10;                                    } catch (ex: IllegalStateException) {&#10;                                        call.respond(HttpStatusCode.BadRequest)&#10;                                    } catch (ex: SerializationException) {&#10;                                        call.respond(HttpStatusCode.BadRequest)&#10;                                    }&#10;                                }&#10;                            }&#10;                        }&#10;                    }"/>
                <p>
                    添加以下新的导入：
                </p>
                <code-block lang="kotlin" code="                    //...&#10;                    import com.example.model.Task&#10;                    import io.ktor.server.request.receive&#10;                    import kotlinx.serialization.SerializationException"/>
                <p>
                    当向 <code>/tasks</code> 发送 POST 请求时，<code>kotlinx.serialization</code> 框架会将请求体转换为 <code>Task</code> 对象。如果转换成功，该任务将被添加到仓库中。如果反序列化过程失败，服务器会处理 <code>SerializationException</code>；如果任务名称重复，则会处理 <code>IllegalStateException</code>。
                </p>
            </step>
            <step>
                <p>
                    重启应用程序。
                </p>
            </step>
            <step>
                <p>
                    若要在 Postman 中测试此功能，请向 URL <code>http://0.0.0.0:8080/tasks</code> 创建一个新的 POST 请求。
                </p>
            </step>
            <step>
                <p>
                    在
                    <ui-path>Body</ui-path>
                    面板中添加以下表示新任务的 JSON 文档：
                </p>
                <code-block lang="json" code="{&#10;    &quot;name&quot;: &quot;cooking&quot;,&#10;    &quot;description&quot;: &quot;Cook the dinner&quot;,&#10;    &quot;priority&quot;: &quot;High&quot;&#10;}"/>
                <img src="tutorial_creating_restful_apis_add_task.png"
                     alt="Postman 中用于添加新任务的 POST 请求"
                     border-effect="line"
                     width="706"/>
            </step>
            <step>
                <p>点击
                    <control>Send</control>
                    发送请求。
                </p>
            </step>
            <step>
                <p>
                    你可以向 <a
                        href="http://0.0.0.0:8080/tasks">http://0.0.0.0:8080/tasks</a> 发送 GET 请求来验证任务是否已成功添加。
                </p>
            </step>
            <step>
                <p>
                    在 IntelliJ IDEA Ultimate 中，可以通过在 HTTP 请求文件中添加以下内容来执行相同步骤：
                </p>
                <code-block lang="http" code="###&#10;&#10;POST http://0.0.0.0:8080/tasks&#10;Content-Type: application/json&#10;&#10;{&#10;    &quot;name&quot;: &quot;cooking&quot;,&#10;    &quot;description&quot;: &quot;Cook the dinner&quot;,&#10;    &quot;priority&quot;: &quot;High&quot;&#10;}"/>
            </step>
        </procedure>
    </chapter>
    <chapter title="添加删除功能支持" id="remove-tasks">
        <p>
            至此，服务的常规基础操作已基本添加完毕。这些操作通常被概括为 CRUD（创建、读取、更新和删除）操作。现在我们来实现删除操作。
        </p>
        <procedure>
            <step>
                <p>
                    在
                    <Path>TaskRepository.kt</Path>
                    文件的 <code>TaskRepository</code> 对象内添加以下方法，用于根据名称移除任务：
                </p>
                <code-block lang="kotlin" code="    fun removeTask(name: String): Boolean {&#10;        return tasks.removeIf { it.name == name }&#10;    }"/>
            </step>
            <step>
                <p>
                    打开
                    <Path>Routing.kt</Path>
                    文件，并在 <code>routing()</code> 函数中添加一个端点来处理 DELETE 请求：
                </p>
                <code-block lang="kotlin" code="                    fun Application.configureRouting() {&#10;                        //...&#10;&#10;                        routing {&#10;                            route(&quot;/tasks&quot;) {&#10;                                //...&#10;                                //add the following function&#10;                                delete(&quot;/{taskName}&quot;) {&#10;                                    val name = call.parameters[&quot;taskName&quot;]&#10;                                    if (name == null) {&#10;                                        call.respond(HttpStatusCode.BadRequest)&#10;                                        return@delete&#10;                                    }&#10;&#10;                                    if (TaskRepository.removeTask(name)) {&#10;                                        call.respond(HttpStatusCode.NoContent)&#10;                                    } else {&#10;                                        call.respond(HttpStatusCode.NotFound)&#10;                                    }&#10;                                }&#10;                            }&#10;                        }&#10;                    }"/>
            </step>
            <step>
                <p>
                    重启应用程序。
                </p>
            </step>
            <step>
                <p>
                    在 HTTP 请求文件中添加以下 DELETE 请求：
                </p>
                <code-block lang="http" code="###&#10;&#10;DELETE http://0.0.0.0:8080/tasks/gardening"/>
            </step>
            <step>
                <p>
                    要在 IntelliJ IDEA 中发送 DELETE 请求，请点击其旁边的装订区域图标（<img
                        alt="IntelliJ IDEA 装订区域图标"
                        src="intellij_idea_gutter_icon.svg"
                        width="16" height="26"/>）。
                </p>
            </step>
            <step>
                <p>你将在
                    <Path>Services</Path>
                    工具窗口中看到响应：
                </p>
                <img src="tutorial_creating_restful_apis_delete_task.png"
                     alt="HTTP 请求文件中的 DELETE 请求"
                     border-effect="line"
                     width="706"/>
            </step>
        </procedure>
    </chapter>
    <chapter title="使用 Ktor Client 创建单元测试" id="create-unit-tests">
        <p>
            到目前为止，你一直在手动测试应用程序，但正如你所注意到的，这种方法非常耗时且无法扩展。相反，你可以实现 <Links href="server-testing.md" summary="了解如何使用专用测试引擎测试服务器应用程序。">JUnit 测试</Links>，利用内置的 <code>client</code> 对象来获取并反序列化 JSON。
        </p>
        <procedure>
            <step>
                <p>
                    打开
                    <Path>src/test/kotlin</Path>
                    中的
                    <Path>ServerTest.kt</Path>
                    文件。
                </p>
            </step>
            <step>
                <p>
                    将
                    <Path>ServerTest.kt</Path>
                    文件的内容替换为以下代码：
                </p>
                <code-block lang="kotlin" code="package com.example&#10;&#10;import com.example.model.Priority&#10;import com.example.model.Task&#10;import io.ktor.client.call.*&#10;import io.ktor.client.plugins.contentnegotiation.*&#10;import io.ktor.client.request.*&#10;import io.ktor.http.*&#10;import io.ktor.serialization.kotlinx.json.*&#10;import io.ktor.server.testing.*&#10;import kotlin.test.*&#10;&#10;class ApplicationTest {&#10;    @Test&#10;    fun tasksCanBeFoundByPriority() = testApplication {&#10;        configure()&#10;        val client = createClient {&#10;            install(ContentNegotiation) {&#10;                json()&#10;            }&#10;        }&#10;&#10;        val response = client.get(&quot;/tasks/byPriority/Medium&quot;)&#10;        val results = response.body&lt;List&lt;Task&gt;&gt;()&#10;&#10;        assertEquals(HttpStatusCode.OK, response.status)&#10;&#10;        val expectedTaskNames = listOf(&quot;gardening&quot;, &quot;painting&quot;)&#10;        val actualTaskNames = results.map(Task::name)&#10;        assertContentEquals(expectedTaskNames, actualTaskNames)&#10;    }&#10;&#10;    @Test&#10;    fun invalidPriorityProduces400() = testApplication {&#10;        configure()&#10;        val response = client.get(&quot;/tasks/byPriority/Invalid&quot;)&#10;        assertEquals(HttpStatusCode.BadRequest, response.status)&#10;    }&#10;&#10;&#10;    @Test&#10;    fun unusedPriorityProduces404() = testApplication {&#10;        configure()&#10;        val response = client.get(&quot;/tasks/byPriority/Vital&quot;)&#10;        assertEquals(HttpStatusCode.NotFound, response.status)&#10;    }&#10;&#10;    @Test&#10;    fun newTasksCanBeAdded() = testApplication {&#10;        configure()&#10;        val client = createClient {&#10;            install(ContentNegotiation) {&#10;                json()&#10;            }&#10;        }&#10;&#10;        val task = Task(&quot;swimming&quot;, &quot;Go to the beach&quot;, Priority.Low)&#10;        val response1 = client.post(&quot;/tasks&quot;) {&#10;            header(&#10;                HttpHeaders.ContentType,&#10;                ContentType.Application.Json&#10;            )&#10;&#10;            setBody(task)&#10;        }&#10;        assertEquals(HttpStatusCode.Created, response1.status)&#10;&#10;        val response2 = client.get(&quot;/tasks&quot;)&#10;        assertEquals(HttpStatusCode.OK, response2.status)&#10;&#10;        val taskNames = response2&#10;            .body&lt;List&lt;Task&gt;&gt;()&#10;            .map { it.name }&#10;&#10;        assertContains(taskNames, &quot;swimming&quot;)&#10;    }&#10;}"/>
                <p>
                    请注意，你需要以与服务器相同的方式在 <a href="client-create-and-configure.md#plugins">Ktor client</a> 中安装 <code>ContentNegotiation</code> 和 <code>kotlinx.serialization</code> 插件。
                </p>
            </step>
            <step>
                <p>
                    在
                    <Path>build.gradle.kts</Path>
                    文件中添加以下依赖项：
                </p>
                <code-block lang="kotlin" code="                    testImplementation(ktorLibs.client.contentNegotiation)"/>
            </step>
        </procedure>
    </chapter>
    <chapter title="使用 JsonPath 创建单元测试" id="unit-tests-via-jsonpath">
        <p>
            使用 Ktor client 或类似的库测试服务固然方便，但从质量保证（QA）的角度来看存在一定的弊端。由于服务器并不直接处理 JSON，因此无法确保其关于 JSON 结构的假设一定正确。
        </p>
        <p>
            例如，可能会存在以下假设偏差：
        </p>
        <list>
            <li>值本应存储在 <code>array</code> 中，但实际上却使用了 <code>object</code>。</li>
            <li>属性实际为 <code>string</code>，却被存储为了 <code>number</code>。</li>
            <li>成员并没有按照声明顺序进行序列化。</li>
        </list>
        <p>
            如果你的服务旨在供多个客户端使用，对 JSON 结构的确定性就至关重要。为此，可以使用 Ktor Client 从服务器检索文本，然后使用 <a href="https://mvnrepository.com/artifact/com.jayway.jsonpath/json-path">JSONPath</a> 库分析该内容。</p>
        <procedure>
            <step>
                <p>
                    打开 <Path>gradle/libs.versions.toml</Path> 文件，定义 JSONPath 的版本及其库别名：
                </p>
                <code-block lang="toml" code="[versions]&#10;json-path = &quot;2.9.0&quot;&#10;[libraries]&#10;json-path = { module = &quot;com.jayway.jsonpath:json-path&quot;, version.ref = &quot;json-path&quot; }"/>
            </step>
            <step>
                <p>在
                    <Path>build.gradle.kts</Path>
                    文件中，将 JSONPath 库添加到 <code>dependencies</code> 代码块：
                </p>
                <code-block lang="kotlin" code="    testImplementation(libs.json.path)"/>
            </step>
            <step>
                <p>
                    导航至
                    <Path>src/test/kotlin</Path>
                    文件夹并创建一个新的
                    <Path>ApplicationJsonPathTest.kt</Path>
                    文件。
                </p>
            </step>
            <step>
                <p>
                    打开
                    <Path>ApplicationJsonPathTest.kt</Path>
                    文件并向其中添加以下内容：
                </p>
                <code-block lang="kotlin" code="package com.example&#10;&#10;import com.jayway.jsonpath.DocumentContext&#10;import com.jayway.jsonpath.JsonPath&#10;import io.ktor.client.*&#10;import com.example.model.Priority&#10;import io.ktor.client.request.*&#10;import io.ktor.client.statement.*&#10;import io.ktor.http.*&#10;import io.ktor.server.testing.*&#10;import kotlin.test.*&#10;&#10;&#10;class ApplicationJsonPathTest {&#10;    @Test&#10;    fun tasksCanBeFound() = testApplication {&#10;        configure()&#10;        val jsonDoc = client.getAsJsonPath(&quot;/tasks&quot;)&#10;&#10;        val result: List&lt;String&gt; = jsonDoc.read(&quot;$[*].name&quot;)&#10;        assertEquals(&quot;cleaning&quot;, result[0])&#10;        assertEquals(&quot;gardening&quot;, result[1])&#10;        assertEquals(&quot;shopping&quot;, result[2])&#10;    }&#10;&#10;    @Test&#10;    fun tasksCanBeFoundByPriority() = testApplication {&#10;        configure()&#10;        val priority = Priority.Medium&#10;        val jsonDoc = client.getAsJsonPath(&quot;/tasks/byPriority/$priority&quot;)&#10;&#10;        val result: List&lt;String&gt; =&#10;            jsonDoc.read(&quot;$[?(@.priority == '$priority')].name&quot;)&#10;        assertEquals(2, result.size)&#10;&#10;        assertEquals(&quot;gardening&quot;, result[0])&#10;        assertEquals(&quot;painting&quot;, result[1])&#10;    }&#10;&#10;    suspend fun HttpClient.getAsJsonPath(url: String): DocumentContext {&#10;        val response = this.get(url) {&#10;            accept(ContentType.Application.Json)&#10;        }&#10;        return JsonPath.parse(response.bodyAsText())&#10;    }&#10;}"/>
                <p>
                    JsonPath 查询的工作原理如下：
                </p>
                <list>
                    <li>
                        <code>$[&#42;].name</code> 表示“将文档视为数组，并返回每个条目的 name 属性的值”。
                    </li>
                    <li>
                        <code>$[?(@.priority == '$priority')].name</code> 表示“返回数组中 priority 等于给定值的所有条目的 name 属性的值”。
                    </li>
                </list>
                <p>
                    你可以使用诸如此类的查询来核实对所返回 JSON 结构的理解。在进行代码重构和服务重新部署时，即使这些改动不会破坏当前框架下的反序列化，序列化中的任何变动也能被及时发现。这样你便可以放心地重新发布对外公开的 API。
                </p>
            </step>
        </procedure>
    </chapter>
    <chapter title="后续步骤" id="next-steps">
        <p>
            恭喜！你现在已成功为任务管理器应用程序构建了 RESTful API 服务，并掌握了使用 Ktor Client 与 JsonPath 进行单元测试的细节与要领。</p>
        <p>
            继续阅读<Links href="server-create-website.topic" summary="了解如何使用 Ktor 和 Thymeleaf 模板在 Kotlin 中构建网站。">下一篇教程</Links>，了解如何复用你的 API 服务来构建 Web 应用程序。
        </p>
    </chapter>
</topic>