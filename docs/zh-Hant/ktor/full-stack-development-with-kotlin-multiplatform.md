<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd"
       title="使用 Kotlin Multiplatform 建置全端應用程式" id="full-stack-development-with-kotlin-multiplatform">
<show-structure for="chapter, procedure" depth="2"/>
<web-summary>
    學習如何使用 Kotlin 和 Ktor 開發跨平台全端應用程式。在本教學中，你將
    探索如何使用 Kotlin Multiplatform 針對 Android、iOS 和桌面平台進行建構，並使用 Ktor
    毫不費力地處理資料。
</web-summary>
<link-summary>
    學習如何使用 Kotlin 和 Ktor 開發跨平台全端應用程式。
</link-summary>
<card-summary>
    學習如何使用 Kotlin 和 Ktor 開發跨平台全端應用程式。
</card-summary>
<tldr>
    <var name="example_name" value="full-stack-task-manager"/>
    <p>
        <b>程式碼範例</b>:
        <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
            %example_name%
        </a>
    </p>
    <p>
        <b>使用的外掛程式</b>: <Links href="server-routing.md" summary="Routing is a core plugin for handling incoming requests in a server application.">Routing</Links>,
        <a href="https://kotlinlang.org/api/kotlinx.serialization/">kotlinx.serialization</a>,
        <Links href="server-serialization.md" summary="The ContentNegotiation plugin serves two primary purposes: negotiating media types between the client and server and serializing/deserializing the content in a specific format.">Content Negotiation</Links>,
        <a href="https://www.jetbrains.com/lp/compose-multiplatform/">Compose Multiplatform</a>,
        <a href="https://www.jetbrains.com/help/kotlin-multiplatform-dev/get-started.html">Kotlin Multiplatform</a>
    </p>
</tldr>
<p>
    在本文中，你將學習如何使用 Kotlin 開發一款可在 Android、iOS、
    Web 和桌面平台上執行的全端應用程式，同時運用 Ktor 實現流暢無縫的資料處理。
</p>
<p>完成本教學後，你將學會如何進行以下操作：</p>
<list>
    <li>使用 <a
            href="https://www.jetbrains.com/help/kotlin-multiplatform-dev/get-started.html">
        Kotlin Multiplatform</a> 建立全端應用程式。
    </li>
    <li>理解透過 IntelliJ IDEA 產生的專案結構。</li>
    <li>建立呼叫 Ktor 服務的 <a href="https://www.jetbrains.com/lp/compose-multiplatform/">Compose Multiplatform</a> 用戶端。
    </li>
    <li>在設計的不同層級之間重複使用共用型別。</li>
    <li>正確引入並配置多平台程式庫。</li>
</list>
<p>
    在先前的教學中，我們使用了「任務管理器」範例來
    <Links href="server-requests-and-responses.topic" summary="Learn the basics of routing, handling requests, and parameters in Kotlin with Ktor by
    building a task manager application.">處理請求</Links>、
    <Links href="server-create-restful-apis.topic" summary="Learn how to build a backend service using Kotlin and Ktor, featuring an example of a
    RESTful API that generates JSON files.">建立 RESTful API</Links>，以及
    <Links href="server-integrate-database.md" summary="Learn the process of connecting Ktor services to database repositories with the Exposed SQL Library.">使用 Exposed 整合資料庫</Links>。
    當時用戶端應用程式盡可能保持精簡，以便你能專注於學習
    Ktor 的基礎知識。
</p>
<p>
    你將建立一個以 Android、iOS、Web 和桌面平台為目標的用戶端，並使用 Ktor 服務來
    獲取要顯示的資料。只要可行，你將在用戶端與伺服器之間共用資料型別，
    從而加快開發速度並減少出錯的潛在可能。
</p>
<chapter title="先決條件" id="prerequisites">
    <p>
        如同先前的文章，你將使用 IntelliJ IDEA 作為 IDE。若要安裝並配置你的
        環境，請參閱
        <a href="https://www.jetbrains.com/help/kotlin-multiplatform-dev/quickstart.html">
            Kotlin Multiplatform 快速入門
        </a>
        。
    </p>
    <p>
        如果這是你第一次使用 Compose Multiplatform，建議你在開始本教學之前，先完成
        <a href="https://www.jetbrains.com/help/kotlin-multiplatform-dev/compose-multiplatform-getting-started.html">
            Compose Multiplatform 入門
        </a>
        教學。為了降低
        任務的複雜度，你可以先專注於單一用戶端平台。例如，如果你從未接觸過 iOS，
        那麼專注於桌面或 Android 開發可能是明智的選擇。
    </p>
</chapter>
<chapter title="建立新專案" id="create-project">
    <p>
        這次不使用 Ktor 專案產生器，而是使用 IntelliJ IDEA 中的 Kotlin Multiplatform 專案精靈。
        它將建立一個基礎的多平台專案，你可以藉由加入
        用戶端與服務來加以擴充。用戶端可以使用原生 UI 程式庫（例如 SwiftUI），但在本教學中，
        你將使用 <a href="https://www.jetbrains.com/lp/compose-multiplatform/">Compose Multiplatform</a>
        為所有平台建立共用 UI。
    </p>
    <procedure id="generate-project">
        <step>
            啟動 IntelliJ IDEA。
        </step>
        <step>
            在 IntelliJ IDEA 中，選取
            <ui-path>File | New | Project</ui-path>
            。
        </step>
        <step>
            在左側面板中，選取
            <ui-path>Kotlin Multiplatform</ui-path>
            。
        </step>
        <step>
            在
            <ui-path>New Project</ui-path>
            視窗中指定以下欄位：
            <list>
                <li>
                    <ui-path>Name</ui-path>
                    : full-stack-task-manager
                </li>
                <li>
                    <ui-path>Project ID</ui-path>
                    : com.example.ktor
                </li>
            </list>
        </step>
        <step>
            <p>
                選取
                <ui-path>Android</ui-path>
                、
                <ui-path>Desktop</ui-path>
                、
                <ui-path>Web</ui-path>
                與
                <ui-path>Server</ui-path>
                作為目標平台。
            </p>
        </step>
        <step>
            <p>
                如果你使用的是 Mac，也請選取
                <ui-path>iOS</ui-path>
                。請確保已勾選
                <ui-path>Share UI</ui-path>
                選項。
                <img style="block" src="full_stack_development_tutorial_create_project.png"
                     alt="Kotlin Multiplatform wizard settings" width="706" border-effect="rounded"/>
            </p>
        </step>
        <step>
            <p>
                點擊
                <control>Create</control>
                按鈕，等待 IDE 產生並匯入專案。
            </p>
        </step>
    </procedure>
</chapter>
<chapter title="執行服務" id="run-service">
    <procedure id="run-service-procedure">
        <step>
            在 IntelliJ IDEA 中，選取
            <Path>ApplicationKt</Path>
            執行組態。
            <img src="full_stack_development_tutorial_server_run_configuration.png"
                 alt="Run &amp; Debug window" width="300"
                 border-effect="line" style="block"/>
        </step>
        <step>
            點擊
            <ui-path>Run</ui-path>
            按鈕
            （<img src="intellij_idea_run_icon.svg"
                  style="inline" height="16" width="16"
                  alt="IntelliJ IDEA run icon"/>）
            以執行該組態。
            <p>
                <ui-path>Run</ui-path>
                工具視窗中將會開啟一個新分頁。
            </p>
        </step>
        <step>
            <p>
                前往 <a href="http://0.0.0.0:8080/">http://0.0.0.0:8080/</a> 以開啟應用程式。
                你應該會在瀏覽器中看到 Ktor 顯示的訊息。
                <img src="full_stack_development_tutorial_run.png"
                     alt="A Ktor server browser response" width="706"
                     border-effect="rounded" style="block"/>
            </p>
        </step>
    </procedure>
</chapter>
<chapter title="檢視專案" id="examine-project">
    <p>
        <Path>server</Path>
        資料夾是專案中三個 Kotlin 模組之一。另外兩個是
        <Path>core</Path>
        和
        <Path>app</Path>
        。
    </p>
    <p>
        <Path>server</Path>
        模組的結構與 <a href="https://start.ktor.io/">Ktor Project
        Generator</a> 產生的結構非常相似。
        你有一個專門的建置檔案來
        宣告外掛程式與相依性，以及一個包含建置與啟動 Ktor
        服務程式碼的原始碼集（source set）：
    </p>
    <img src="full_stack_development_tutorial_server_folder.png"
         alt="Contents of the server folder in a Kotlin Multiplatform project" width="300"
         border-effect="line"/>
    <p>
        如果你查看
        <Path>Application.kt</Path>
        檔案中的路由指令，將會看到對 <code>sayHello()</code> 函式的呼叫：
    </p>
    <code-block lang="kotlin" code="            fun Application.module() {&#10;                routing {&#10;                    get(&quot;/&quot;) {&#10;                        call.respondText(sayHello(&quot;Ktor&quot;))&#10;                    }&#10;                }&#10;            }"/>
    <p>
        <code>sayHello()</code> 函式定義在
        <Path>core</Path>
        模組中。這裡是你放置要在伺服器與所有不同用戶端平台之間共用的通用程式碼的地方。
    </p>
    <p>
       開啟 <Path>app/shared/src/commonMain</Path> 模組內的 <Path>Greeting.kt</Path> 檔案，可以看到
        <code>sayHello()</code> 函式在那裡也被使用了：
    </p>
    <code-block lang="kotlin" code="            class Greeting {&#10;                private val platform = getPlatform()&#10;&#10;                fun greet(): String {&#10;                    return sayHello(platform.name)&#10;                }&#10;            }"/>
    <p>
        <Path>app</Path> 模組包含以下子模組：
    </p>
    <list>
        <li>
            <Path>androidApp</Path>、<Path>desktopApp</Path>、<Path>iosApp</Path> 和 <Path>webApp</Path> 子模組
            分別包含 Android、桌面、iOS 和 Web 用戶端應用程式的平台特定程式碼。目前這些用戶端應用程式
            均未與 Ktor 服務連結。
        </li>
        <li>
            <p>
                <Path>shared</Path>
                子模組為你想要提供用戶端的每個平台都包含一個原始碼集。這是因為在
                <Path>commonMain</Path>
                中宣告的型別
                需要因目標平台而異的功能。
            </p>
            <p>
                例如，在 <code>Greeting</code> 型別中，目前平台的名稱是透過平台特定 API，經由 <a
                    href="https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-connect-to-apis.html">expected
                與 actual 宣告</a>取得的。
            </p>
            <p>
                在
                <Path>shared</Path>
                子模組的
                <Path>commonMain</Path>
                原始碼集中，<code>getPlatform()</code> 函式使用 <code>expect</code> 關鍵字宣告：
            </p>
            <tabs>
                <tab title="commonMain/Platform.kt" id="commonMain">
            <code-block lang="kotlin" code="package com.example.ktor&#10;&#10;interface Platform {&#10;    val name: String&#10;}&#10;&#10;expect fun getPlatform(): Platform"/>
                </tab>
            </tabs>
            <p>
                接著，每個目標平台提供 <code>getPlatform()</code> 函式的
                <code>actual</code> 宣告，如下所示：
            </p>
            <tabs>
                <tab title="Platform.ios.kt" id="iosMain">
            <code-block lang="kotlin" code="package com.example.ktor&#10;&#10;import platform.UIKit.UIDevice&#10;&#10;class IOSPlatform : Platform {&#10;    override val name: String = UIDevice.currentDevice.systemName() + &quot; &quot; + UIDevice.currentDevice.systemVersion&#10;}&#10;&#10;actual fun getPlatform(): Platform = IOSPlatform()"/>
                </tab>
                <tab title="Platform.android.kt" id="androidMain">
            <code-block lang="kotlin" code="package com.example.ktor&#10;&#10;import android.os.Build&#10;&#10;class AndroidPlatform : Platform {&#10;    override val name: String = &quot;Android ${Build.VERSION.SDK_INT}&quot;&#10;}&#10;&#10;actual fun getPlatform(): Platform = AndroidPlatform()"/>
                </tab>
                <tab title="Platform.jvm.kt" id="jvmMain">
            <code-block lang="kotlin" code="package com.example.ktor&#10;&#10;class JVMPlatform : Platform {&#10;    override val name: String = &quot;Java ${System.getProperty(&quot;java.version&quot;)}&quot;&#10;}&#10;&#10;actual fun getPlatform(): Platform = JVMPlatform()"/>
                </tab>
                <tab title="Platform.wasmJs.kt" id="wasmJsMain">
            <code-block lang="kotlin" code="package com.example.ktor&#10;&#10;class WasmPlatform : Platform {&#10;    override val name: String = &quot;Web with Kotlin/Wasm&quot;&#10;}&#10;&#10;actual fun getPlatform(): Platform = WasmPlatform()"/>
                </tab>
            </tabs>
        </li>
    </list>
</chapter>
<chapter title="執行用戶端應用程式" id="run-client-app">
    <p>
        你可以透過執行該目標的執行組態來執行用戶端應用程式。若要在
        iOS 模擬器（Simulator）上執行應用程式，請依照以下步驟操作：
    </p>
    <procedure id="run-ios-app-procedure">
        <step>
            在 IntelliJ IDEA 中，選取
            <Path>iosApp</Path>
            執行組態和一個模擬裝置。
            <img src="full_stack_development_tutorial_run_configurations.png"
                 alt="Run &amp; Debug window" width="400"
                 border-effect="line" style="block"/>
        </step>
        <step>
            點擊
            <ui-path>Run</ui-path>
            按鈕
            （<img src="intellij_idea_run_icon.svg"
                  style="inline" height="16" width="16"
                  alt="IntelliJ IDEA run icon"/>）
            以執行該組態。
        </step>
        <step>
            <p>
                當你執行 iOS 應用程式時，它會在底層使用 Xcode 進行建置，並在 iOS 模擬器中啟動。
                該應用程式會顯示一個按鈕，點擊時可切換圖片顯示。
                <img style="block" src="full_stack_development_tutorial_run_ios.gif"
                     alt="Running the app in the iOS Simulator" width="300" border-effect="rounded"/>
            </p>
            <p>
                首次按下按鈕時，目前平台的詳細資訊會新增至
                按鈕文字中。實現此功能的程式碼位於
                <Path>app/shared/src/commonMain/kotlin/com/example/ktor/App.kt</Path>
                ：
            </p>
            <code-block lang="kotlin" code="                @Composable&#10;                @Preview&#10;                fun App() {&#10;                    MaterialTheme {&#10;                        var showContent by remember { mutableStateOf(false) }&#10;                        Column(&#10;                            modifier = Modifier&#10;                                .background(MaterialTheme.colorScheme.primaryContainer)&#10;                                .safeContentPadding()&#10;                                .fillMaxSize(),&#10;                            horizontalAlignment = Alignment.CenterHorizontally,&#10;                        ) {&#10;                            Button(onClick = { showContent = !showContent }) {&#10;                                Text(&quot;Click me!&quot;)&#10;                            }&#10;                            AnimatedVisibility(showContent) {&#10;                                val greeting = remember { Greeting().greet() }&#10;                                Column(&#10;                                    modifier = Modifier.fillMaxWidth(),&#10;                                    horizontalAlignment = Alignment.CenterHorizontally,&#10;                                ) {&#10;                                    Image(painterResource(Res.drawable.compose_multiplatform), null)&#10;                                    Text(&quot;Compose: $greeting&quot;)&#10;                                }&#10;                            }&#10;                        }&#10;                    }&#10;                }"/>
            <p>
                這是一個 Composable 函式，稍後會在本文中對其進行修改。目前
                重要的是它能顯示 UI 並使用共用的 <code>Greeting</code> 型別，而該型別又進一步
                使用實作共用 <code>Platform</code> 介面的平台特定類別。
            </p>
        </step>
    </procedure>
    <p>
        現在你已經理解所產生專案的結構，可以逐步新增任務
        管理器的功能了。
    </p>
</chapter>
<chapter title="新增模型型別" id="add-model-types">
    <p>
        首先，新增模型型別並確保用戶端與伺服器
        都能存取它們。
    </p>
    <procedure id="add-model-types-procedure">
        <step>
            前往
            <Path>gradle/libs.versions.toml</Path>
            並定義以下 <code>kotlinx.serialization</code> 相依項：
            <code-block lang="toml" code="[versions]&#10;kotlinx-serialization-json = &quot;1.11.0&quot;&#10;&#10;[libraries]&#10;kotlinx-serialization-json = { module = &quot;org.jetbrains.kotlinx:kotlinx-serialization-json&quot;, version.ref = &quot;kotlinx-serialization-json&quot; }&#10;&#10;[plugins]&#10;kotlinSerialization = { id = &quot;org.jetbrains.kotlin.plugin.serialization&quot;, version.ref = &quot;kotlin&quot; }"/>
        </step>
        <step>
            <p>
                前往
                <Path>core/build.gradle.kts</Path>
                並新增序列化外掛程式：
            </p>
            <code-block lang="kotlin" code="plugins {&#10;    //...&#10;    alias(libs.plugins.kotlinSerialization)&#10;}"/>
        </step>
        <step>
            <p>
                在同一個檔案中，為
                <Path>commonMain</Path>
                原始碼集新增一個相依項：
            </p>
            <code-block lang="kotlin" code="    sourceSets {&#10;        commonMain.dependencies {&#10;            // put your Multiplatform dependencies here&#10;            implementation(libs.kotlinx.serialization.json)&#10;        }&#10;        //...&#10;    }"/>
        </step>
        <step>
            在 IntelliJ IDEA 中，選取
            <ui-path>Build | Sync Project with Gradle Files</ui-path>
            以套用更新。Gradle 匯入完成後，你應該會發現
            <Path>Task.kt</Path>
            檔案能夠成功編譯。
        </step>
        <step>
            前往
            <Path>core/src/commonMain/kotlin/com/example/ktor</Path>
            並建立名為
            <Path>model</Path>
            的新套件。
        </step>
        <step>
            在新套件內建立名為
            <Path>Task.kt</Path>
            的新檔案。
        </step>
        <step>
            <p>
                新增一個列舉來表示優先級，以及一個類別來表示任務。
                <code>Task</code>
                類別使用來自
                <code>kotlinx.serialization</code>
                程式庫的 <code>Serializable</code> 型別進行標註：
            </p>
            <code-block lang="kotlin" code="package com.example.ktor.model&#10;&#10;import kotlinx.serialization.Serializable&#10;&#10;enum class Priority {&#10;    Low, Medium, High, Vital&#10;}&#10;&#10;@Serializable&#10;data class Task(&#10;    val name: String,&#10;    val description: String,&#10;    val priority: Priority&#10;)"/>
        </step>
    </procedure>
</chapter>
<chapter title="建立伺服器" id="create-server">
    <p>
        下一個階段是為任務管理器建立伺服器實作。
    </p>
    <procedure id="create-server-procedure">
        <step>
            前往
            <Path>server/src/main/kotlin/com/example/ktor</Path>
            資料夾並建立一個名為
            <Path>model</Path>
            的子套件。
        </step>
        <step>
            <p>
                在此套件內，建立一個新的
                <Path>TaskRepository.kt</Path>
                檔案，並為存放庫（repository）新增以下介面：
            </p>
            <code-block lang="kotlin" code="package com.example.ktor.model&#10;&#10;interface TaskRepository {&#10;    fun allTasks(): List&lt;Task&gt;&#10;    fun tasksByPriority(priority: Priority): List&lt;Task&gt;&#10;    fun taskByName(name: String): Task?&#10;    fun addOrUpdateTask(task: Task)&#10;    fun removeTask(name: String): Boolean&#10;}"/>
        </step>
        <step>
            <p>
                在同一個套件中，建立一個名為
                <Path>InMemoryTaskRepository.kt</Path>
                的新檔案，其中包含以下類別：
            </p>
            <code-block lang="kotlin" code="package com.example.ktor.model&#10;&#10;class InMemoryTaskRepository : TaskRepository {&#10;    private var tasks = listOf(&#10;        Task(&quot;Cleaning&quot;, &quot;Clean the house&quot;, Priority.Low),&#10;        Task(&quot;Gardening&quot;, &quot;Mow the lawn&quot;, Priority.Medium),&#10;        Task(&quot;Shopping&quot;, &quot;Buy the groceries&quot;, Priority.High),&#10;        Task(&quot;Painting&quot;, &quot;Paint the fence&quot;, Priority.Low),&#10;        Task(&quot;Cooking&quot;, &quot;Cook the dinner&quot;, Priority.Medium),&#10;        Task(&quot;Relaxing&quot;, &quot;Take a walk&quot;, Priority.High),&#10;        Task(&quot;Exercising&quot;, &quot;Go to the gym&quot;, Priority.Low),&#10;        Task(&quot;Learning&quot;, &quot;Read a book&quot;, Priority.Medium),&#10;        Task(&quot;Snoozing&quot;, &quot;Go for a nap&quot;, Priority.High),&#10;        Task(&quot;Socializing&quot;, &quot;Go to a party&quot;, Priority.High)&#10;    )&#10;&#10;    override fun allTasks(): List&lt;Task&gt; = tasks&#10;&#10;    override fun tasksByPriority(priority: Priority) = tasks.filter {&#10;        it.priority == priority&#10;    }&#10;&#10;    override fun taskByName(name: String) = tasks.find {&#10;        it.name.equals(name, ignoreCase = true)&#10;    }&#10;&#10;    override fun addOrUpdateTask(task: Task) {&#10;        var notFound = true&#10;&#10;        tasks = tasks.map {&#10;            if (it.name == task.name) {&#10;                notFound = false&#10;                task&#10;            } else {&#10;                it&#10;            }&#10;        }&#10;        if (notFound) {&#10;            tasks = tasks.plus(task)&#10;        }&#10;    }&#10;&#10;    override fun removeTask(name: String): Boolean {&#10;        val oldTasks = tasks&#10;        tasks = tasks.filterNot { it.name == name }&#10;        return oldTasks.size &gt; tasks.size&#10;    }&#10;}"/>
        </step>
        <step>
            <p>
                前往
                <Path>server/src/main/kotlin/.../Application.kt</Path>
                並將現有程式碼取代為以下實作：
            </p>
            <code-block lang="kotlin" code="package com.example.ktor&#10;&#10;import com.example.ktor.model.InMemoryTaskRepository&#10;import com.example.ktor.model.Priority&#10;import com.example.ktor.model.Task&#10;import io.ktor.http.*&#10;import io.ktor.serialization.*&#10;import io.ktor.serialization.kotlinx.json.*&#10;import io.ktor.server.application.*&#10;import io.ktor.server.engine.*&#10;import io.ktor.server.netty.*&#10;import io.ktor.server.plugins.contentnegotiation.*&#10;import io.ktor.server.plugins.cors.routing.*&#10;import io.ktor.server.request.*&#10;import io.ktor.server.response.*&#10;import io.ktor.server.routing.*&#10;&#10;fun main() {&#10;    embeddedServer(Netty, port = 8080, host = &quot;0.0.0.0&quot;, module = Application::module)&#10;        .start(wait = true)&#10;}&#10;&#10;fun Application.module() {&#10;    install(ContentNegotiation) {&#10;        json()&#10;    }&#10;    install(CORS) {&#10;        allowHeader(HttpHeaders.ContentType)&#10;        allowMethod(HttpMethod.Delete)&#10;        // For ease of demonstration we allow any connections.&#10;        // Don't do this in production.&#10;        anyHost()&#10;    }&#10;    val repository = InMemoryTaskRepository()&#10;&#10;    routing {&#10;        route(&quot;/tasks&quot;) {&#10;            get {&#10;                val tasks = repository.allTasks()&#10;                call.respond(tasks)&#10;            }&#10;            get(&quot;/byName/{taskName}&quot;) {&#10;                val name = call.parameters[&quot;taskName&quot;]&#10;                if (name == null) {&#10;                    call.respond(HttpStatusCode.BadRequest)&#10;                    return@get&#10;                }&#10;                val task = repository.taskByName(name)&#10;                if (task == null) {&#10;                    call.respond(HttpStatusCode.NotFound)&#10;                    return@get&#10;                }&#10;                call.respond(task)&#10;            }&#10;            get(&quot;/byPriority/{priority}&quot;) {&#10;                val priorityAsText = call.parameters[&quot;priority&quot;]&#10;                if (priorityAsText == null) {&#10;                    call.respond(HttpStatusCode.BadRequest)&#10;                    return@get&#10;                }&#10;                try {&#10;                    val priority = Priority.valueOf(priorityAsText)&#10;                    val tasks = repository.tasksByPriority(priority)&#10;&#10;&#10;                    if (tasks.isEmpty()) {&#10;                        call.respond(HttpStatusCode.NotFound)&#10;                        return@get&#10;                    }&#10;                    call.respond(tasks)&#10;                } catch (ex: IllegalArgumentException) {&#10;                    call.respond(HttpStatusCode.BadRequest)&#10;                }&#10;            }&#10;            post {&#10;                try {&#10;                    val task = call.receive&lt;Task&gt;()&#10;                    repository.addOrUpdateTask(task)&#10;                    call.respond(HttpStatusCode.NoContent)&#10;                } catch (ex: IllegalStateException) {&#10;                    call.respond(HttpStatusCode.BadRequest)&#10;                } catch (ex: JsonConvertException) {&#10;                    call.respond(HttpStatusCode.BadRequest)&#10;                }&#10;            }&#10;            delete(&quot;/{taskName}&quot;) {&#10;                val name = call.parameters[&quot;taskName&quot;]&#10;                if (name == null) {&#10;                    call.respond(HttpStatusCode.BadRequest)&#10;                    return@delete&#10;                }&#10;                if (repository.removeTask(name)) {&#10;                    call.respond(HttpStatusCode.NoContent)&#10;                } else {&#10;                    call.respond(HttpStatusCode.NotFound)&#10;                }&#10;            }&#10;        }&#10;    }&#10;}"/>
            <p>
                此實作與先前教學中的內容非常相似，唯一的差別在於為了簡潔起見，
                你現在將所有路由程式碼都放置在 <code>Application.module()</code> 函式中。
            </p>
            <p>
                輸入此程式碼並新增匯入後，你會發現多個編譯器錯誤，
                因為程式碼使用了多個需要作為相依項引入的 Ktor 外掛程式，
                包括用於與 Web 用戶端互動的 <Links href="server-cors.md" summary="Required dependencies: io.ktor:%artifact_name% Code example: %example_name% Native server support: ✅">CORS</Links> 外掛程式。
            </p>
        </step>
        <step>
            開啟 <Path>settings.gradle.kts</Path> 並匯入 Ktor 版本目錄（version catalog）：
            <code-block lang="kotlin" code="dependencyResolutionManagement {&#10;    versionCatalogs {&#10;        create(&quot;ktorLibs&quot;).from(&quot;io.ktor:ktor-version-catalog:3.6.3&quot;)&#10;    }&#10;}"/>
        </step>
        <step>
            <p>
                開啟伺服器模組建置檔案（
                <Path>server/build.gradle.kts</Path>
                ）並新增以下相依項：
            </p>
            <code-block lang="kotlin" code="dependencies {&#10;    //...&#10;    implementation(ktorLibs.serialization.kotlinx.json)&#10;    implementation(ktorLibs.server.contentNegotiation)&#10;    implementation(ktorLibs.server.cors)&#10;}"/>
        </step>
        <step>
            再次在主選單中選取 <ui-path>Build | Sync Project with Gradle Files</ui-path>。
            匯入完成後，你應該會發現 <code>ContentNegotiation</code> 型別
            與 <code>json()</code> 函式的匯入均可正常運作。
        </step>
        <step>
            重新執行伺服器。你應該會發現這些路由可以從瀏覽器存取。
        </step>
        <step>
            <p>
                前往 <a href="http://0.0.0.0:8080/tasks"></a>
                與 <a href="http://0.0.0.0:8080/tasks/byPriority/Medium"></a>
                以查看伺服器以 JSON 格式回應的任務。
                <img style="block" src="full_stack_development_tutorial_run_server.gif"
                     width="707" border-effect="rounded" alt="Server response in browser"/>
            </p>
        </step>
    </procedure>
</chapter>
<chapter title="建立用戶端" id="create-client">
    <p>
        為了讓你的用戶端能夠存取伺服器，你需要引入 Ktor Client。這涉及三種型別的
        相依項：
    </p>
    <list>
        <li>Ktor Client 的核心功能。</li>
        <li>處理網路連線的平台特定引擎。</li>
        <li>內容協商（content negotiation）與序列化的支援。</li>
    </list>
    <procedure id="create-client-procedure">
        <step>
            前往
            <Path>app/shared/build.gradle.kts</Path>
            並新增以下相依項：
            <code-block lang="kotlin" code="kotlin {&#10;    //...&#10;    sourceSets {&#10;        androidMain.dependencies {&#10;            //...&#10;            implementation(ktorLibs.client.android)&#10;        }&#10;        commonMain.dependencies {&#10;            //...&#10;            implementation(ktorLibs.client.core)&#10;            implementation(ktorLibs.client.contentNegotiation)&#10;            implementation(ktorLibs.serialization.kotlinx.json)&#10;        }&#10;        jvmMain.dependencies {&#10;            implementation(ktorLibs.client.cio)&#10;        }&#10;        iosMain.dependencies {&#10;            implementation(ktorLibs.client.darwin)&#10;        }&#10;        wasmJsMain.dependencies {&#10;            implementation(ktorLibs.client.js)&#10;        }&#10;    }&#10;}"/>
            <p>
                完成後，你可以為用戶端新增一個 <code>TaskApi</code> 型別，作為
                Ktor Client 的輕量包裝函式。
            </p>
        </step>
        <step>
            在主選單中選取
            <ui-path>Build | Sync Project with Gradle Files</ui-path>
            以匯入建置檔案中的變更。
        </step>
        <step>
            前往
            <Path>app/shared/src/commonMain/kotlin/com/example/ktor</Path>
            並建立名為
            <Path>network</Path>
            的新套件。
        </step>
        <step>
            <p>
                在新套件內，建立一個新的
                <Path>HttpClientManager.kt</Path>
                檔案以進行用戶端配置：
            </p>
            <code-block lang="kotlin" code="package com.example.ktor.network&#10;&#10;import io.ktor.client.HttpClient&#10;import io.ktor.client.plugins.contentnegotiation.ContentNegotiation&#10;import io.ktor.client.plugins.defaultRequest&#10;import io.ktor.serialization.kotlinx.json.json&#10;import kotlinx.serialization.json.Json&#10;&#10;fun createHttpClient() = HttpClient {&#10;    install(ContentNegotiation) {&#10;        json(Json {&#10;            encodeDefaults = true&#10;            isLenient = true&#10;            coerceInputValues = true&#10;            ignoreUnknownKeys = true&#10;        })&#10;    }&#10;    defaultRequest {&#10;        host = &quot;1.2.3.4&quot; // Replace with the IP address of your current machine.&#10;        port = 8080&#10;    }&#10;}"/>
            <p>
                將 <code>1.2.3.4</code> 取代為你目前電腦的 IP 位址。在 Android 虛擬裝置或
                iOS 模擬器上執行的程式碼，將
                無法呼叫 <code>0.0.0.0</code> 或 <code>localhost</code>。
            </p>
            <tip>
                <p><b>尋找你的 IP 位址：</b></p>
                <p>
                    由於行動模擬器無法連線至 <code>localhost</code>，你需要電腦的實際 IP 位址。
                    若要尋找你的 IP 位址，請執行下列指令之一：
                </p>
                <list>
                    <li><b>macOS:</b> <code>ifconfig | grep "inet " | grep -v 127.0.0.1</code></li>
                    <li><b>Linux:</b> <code>hostname -I | awk '{print $1}'</code></li>
                    <li><b>Windows:</b> <code>ipconfig</code> 並尋找「IPv4 位址」</li>
                </list>
            </tip>
        </step>
        <step>
            <p>
                在同一個
                <Path>app/shared/.../network</Path>
                套件中，建立一個具有以下實作的新
                <Path>TaskApi.kt</Path>
                檔案：
            </p>
            <code-block lang="kotlin" code="package com.example.ktor.network&#10;&#10;import com.example.ktor.model.Task&#10;import io.ktor.client.HttpClient&#10;import io.ktor.client.call.body&#10;import io.ktor.client.request.delete&#10;import io.ktor.client.request.get&#10;import io.ktor.client.request.post&#10;import io.ktor.client.request.setBody&#10;import io.ktor.http.ContentType&#10;import io.ktor.http.contentType&#10;&#10;class TaskApi(private val httpClient: HttpClient) {&#10;&#10;    suspend fun getAllTasks(): List&lt;Task&gt; {&#10;        return httpClient.get(&quot;tasks&quot;).body()&#10;    }&#10;&#10;    suspend fun removeTask(task: Task) {&#10;        httpClient.delete(&quot;tasks/${task.name}&quot;)&#10;    }&#10;&#10;    suspend fun updateTask(task: Task) {&#10;        httpClient.post(&quot;tasks&quot;) {&#10;            contentType(ContentType.Application.Json)&#10;            setBody(task)&#10;        }&#10;    }&#10;}"/>
        </step>
        <step>
            <p>
                前往
                <Path>app/shared/.../App.kt</Path>
                並將程式碼取代為以下實作。
                這將使用 <code>TaskApi</code> 型別從伺服器擷取任務清單，然後
                在欄（Column）中顯示每個任務的名稱：
            </p>
            <code-block lang="kotlin" code="package com.example.ktor&#10;&#10;import com.example.ktor.network.TaskApi&#10;import com.example.ktor.network.createHttpClient&#10;import com.example.ktor.model.Task&#10;import androidx.compose.foundation.layout.Column&#10;import androidx.compose.foundation.layout.fillMaxSize&#10;import androidx.compose.foundation.layout.safeContentPadding&#10;import androidx.compose.material3.Button&#10;import androidx.compose.material3.MaterialTheme&#10;import androidx.compose.material3.Text&#10;import androidx.compose.runtime.*&#10;import androidx.compose.ui.Alignment&#10;import androidx.compose.ui.Modifier&#10;import kotlinx.coroutines.launch&#10;&#10;@Composable&#10;fun App() {&#10;    MaterialTheme {&#10;        val httpClient = createHttpClient()&#10;        val taskApi = remember { TaskApi(httpClient) }&#10;        val tasks = remember { mutableStateOf(emptyList&lt;Task&gt;()) }&#10;        val scope = rememberCoroutineScope()&#10;&#10;        Column(&#10;            modifier = Modifier&#10;                .safeContentPadding()&#10;                .fillMaxSize(),&#10;            horizontalAlignment = Alignment.CenterHorizontally,&#10;        ) {&#10;            Button(onClick = {&#10;                scope.launch {&#10;                    tasks.value = taskApi.getAllTasks()&#10;                }&#10;            }) {&#10;                Text(&quot;Fetch Tasks&quot;)&#10;            }&#10;            for (task in tasks.value) {&#10;                Text(task.name)&#10;            }&#10;        }&#10;    }&#10;}"/>
        </step>
        <step>
            <p>
                在伺服器執行的同時，透過執行 <ui-path>iosApp</ui-path> 執行組態來測試 iOS 應用程式。
            </p>
        </step>
        <step>
            <p>
                點擊
                <control>Fetch Tasks</control>
                按鈕以顯示任務清單：
                <img style="block" src="full_stack_development_tutorial_run_iOS.png"
                     alt="App running on iOS" width="363" border-effect="rounded"/>
            </p>
            <note>
                在此示範中，為了簡化說明而簡化了流程。在實際應用中，
                務必避免透過網路傳送未加密的資料。
            </note>
        </step>
        <step>
            <p>
                在 Android 平台上，你需要明確授予應用程式網路權限，
                並允許其以明文傳送與接收資料。若要啟用這些權限，請開啟
                <Path>app/androidApp/src/main/AndroidManifest.xml</Path>
                並新增以下設定：
            </p>
            <code-block lang="xml" code="                    &lt;manifest&gt;&#10;                        ...&#10;                        &lt;application&#10;                                android:usesCleartextTraffic=&quot;true&quot;&gt;&#10;                        ...&#10;                        ...&#10;                        &lt;/application&gt;&#10;                        &lt;uses-permission android:name=&quot;android.permission.INTERNET&quot;/&gt;&#10;                    &lt;/manifest&gt;"/>
        </step>
        <step>
            <p>
                使用 <ui-path>app.androidApp</ui-path> 執行組態來執行 Android 應用程式。
                現在你應該會發現 Android 用戶端也能順利執行：
                <img style="block" src="full_stack_development_tutorial_run_android.png"
                     alt="App running on Android" width="350" />
            </p>
        </step>
        <step>
            <p>
                對於桌面用戶端，你需要為包含的視窗
                指定尺寸與標題。
                開啟檔案
                <Path>app/desktopApp/src/.../main.kt</Path>
                並透過修改 <code>title</code> 與設定 <code>state</code> 屬性來調整程式碼：
            </p>
            <code-block lang="kotlin" code="package com.example.ktor&#10;&#10;import androidx.compose.ui.unit.DpSize&#10;import androidx.compose.ui.unit.dp&#10;import androidx.compose.ui.window.Window&#10;import androidx.compose.ui.window.WindowPosition&#10;import androidx.compose.ui.window.WindowState&#10;import androidx.compose.ui.window.application&#10;&#10;fun main() = application {&#10;    val state = WindowState(&#10;        size = DpSize(400.dp, 600.dp),&#10;        position = WindowPosition(200.dp, 100.dp)&#10;    )&#10;    Window(&#10;        title = &quot;Task Manager (Desktop)&quot;,&#10;        state = state,&#10;        onCloseRequest = ::exitApplication,&#10;    ) {&#10;        App()&#10;    }&#10;}"/>
        </step>
        <step>
            <p>
                使用 <ui-path>app [hot] 🔥</ui-path> 執行組態來執行桌面應用程式：
                <img style="block" src="full_stack_development_tutorial_run_desktop_resized.png"
                     alt="App running on desktop" width="400" border-effect="rounded"/>
            </p>
        </step>
        <step>
            <p>
                使用下列執行組態之一來執行 Web 用戶端：
            </p>
            <list>
                <li>
                    <ui-path>app [js]</ui-path>: 執行你的 Kotlin/JS 應用程式。
                </li>
                <li>
                    <ui-path>app [wasmJs]</ui-path>: 執行你的 Kotlin/Wasm 應用程式。
                </li>
            </list>
            <img style="block" src="full_stack_development_tutorial_run_web.png"
                 alt="App running on web" width="400" border-effect="rounded"/>
        </step>
    </procedure>
</chapter>
<chapter title="改善 UI" id="improve-ui">
    <p>
        用戶端現在已經可以與伺服器通訊，但介面外觀仍有待改善。
    </p>
    <procedure id="improve-ui-procedure">
        <step>
            <p>
                開啟位於
                <Path>app/shared/src/commonMain/.../ktor</Path>
                的
                <Path>App.kt</Path>
                檔案，並將現有的 <code>App</code> 取代為下方的 <code>App</code> 與 <code>TaskCard</code>
                Composable：
            </p>
            <code-block lang="kotlin" collapsed-title-line-number="31" collapsible="true" code="package com.example.ktor&#10;&#10;import com.example.ktor.network.TaskApi&#10;import com.example.ktor.model.Priority&#10;import com.example.ktor.model.Task&#10;import androidx.compose.foundation.layout.Column&#10;import androidx.compose.foundation.layout.Row&#10;import androidx.compose.foundation.layout.Spacer&#10;import androidx.compose.foundation.layout.fillMaxSize&#10;import androidx.compose.foundation.layout.fillMaxWidth&#10;import androidx.compose.foundation.layout.padding&#10;import androidx.compose.foundation.layout.safeContentPadding&#10;import androidx.compose.foundation.layout.width&#10;import androidx.compose.foundation.lazy.LazyColumn&#10;import androidx.compose.foundation.lazy.items&#10;import androidx.compose.foundation.shape.CornerSize&#10;import androidx.compose.foundation.shape.RoundedCornerShape&#10;import androidx.compose.material3.Card&#10;import androidx.compose.material3.MaterialTheme&#10;import androidx.compose.material3.OutlinedButton&#10;import androidx.compose.material3.Text&#10;import androidx.compose.runtime.*&#10;import androidx.compose.ui.Modifier&#10;import androidx.compose.ui.text.font.FontWeight&#10;import androidx.compose.ui.unit.dp&#10;import androidx.compose.ui.unit.sp&#10;import com.example.ktor.network.createHttpClient&#10;import kotlinx.coroutines.launch&#10;&#10;@Composable&#10;fun App() {&#10;    MaterialTheme {&#10;        val httpClient = createHttpClient()&#10;        val taskApi = remember { TaskApi(httpClient) }&#10;        var tasks by remember { mutableStateOf(emptyList&lt;Task&gt;()) }&#10;        val scope = rememberCoroutineScope()&#10;&#10;        LaunchedEffect(Unit) {&#10;            tasks = taskApi.getAllTasks()&#10;        }&#10;&#10;        LazyColumn(&#10;            modifier = Modifier&#10;                .safeContentPadding()&#10;                .fillMaxSize()&#10;        ) {&#10;            items(tasks) { task -&gt;&#10;                TaskCard(&#10;                    task,&#10;                    onDelete = {&#10;                        scope.launch {&#10;                            taskApi.removeTask(it)&#10;                            tasks = taskApi.getAllTasks()&#10;                        }&#10;                    },&#10;                    onUpdate = {&#10;                    }&#10;                )&#10;            }&#10;        }&#10;    }&#10;}&#10;&#10;@Composable&#10;fun TaskCard(&#10;    task: Task,&#10;    onDelete: (Task) -&gt; Unit,&#10;    onUpdate: (Task) -&gt; Unit&#10;) {&#10;    fun pickWeight(priority: Priority) = when (priority) {&#10;        Priority.Low -&gt; FontWeight.SemiBold&#10;        Priority.Medium -&gt; FontWeight.Bold&#10;        Priority.High, Priority.Vital -&gt; FontWeight.ExtraBold&#10;    }&#10;&#10;    Card(&#10;        modifier = Modifier.fillMaxWidth().padding(4.dp),&#10;        shape = RoundedCornerShape(CornerSize(4.dp))&#10;    ) {&#10;        Column(modifier = Modifier.padding(10.dp)) {&#10;            Text(&#10;                &quot;${task.name}: ${task.description}&quot;,&#10;                fontSize = 20.sp,&#10;                fontWeight = pickWeight(task.priority)&#10;            )&#10;&#10;            Row {&#10;                OutlinedButton(onClick = { onDelete(task) }) {&#10;                    Text(&quot;Delete&quot;)&#10;                }&#10;                Spacer(Modifier.width(8.dp))&#10;                OutlinedButton(onClick = { onUpdate(task) }) {&#10;                    Text(&quot;Update&quot;)&#10;                }&#10;            }&#10;        }&#10;    }&#10;}"/>
            <p>
                透過此實作，你的用戶端現在擁有了一些基本功能。
            </p>
            <p>
                透過使用 <code>LaunchedEffect</code> 型別，所有任務都會在啟動時載入，而 <code>LazyColumn</code>
                Composable 則允許使用者捲動瀏覽任務。
            </p>
            <p>
                最後，建立了獨立的 <code>TaskCard</code> Composable，它使用
                <code>Card</code> 來顯示每個 <code>Task</code> 的詳細資訊。同時新增了用於
                刪除和更新任務的按鈕。
            </p>
        </step>
        <step>
            <p>
                重新執行用戶端應用程式 — 例如 Android 應用程式。
                你現在可以捲動瀏覽任務、檢視其詳細資訊並刪除它們：
                <img style="block" src="full_stack_development_tutorial_improved_ui.gif"
                     alt="App running on Android with improved UI" width="350" border-effect="rounded"/>
            </p>
        </step>
    </procedure>
</chapter>
<chapter title="新增更新功能" id="add-update-functionality">
    <p>
        為了完善用戶端，請整合允許更新任務詳細資訊的功能。
    </p>
    <procedure id="add-update-func-procedure">
        <step>
            前往
            <Path>app/shared/src/commonMain/.../ktor</Path>
            中的
            <Path>App.kt</Path>
            檔案。
        </step>
        <step>
            <p>
                新增 <code>UpdateTaskDialog</code> Composable 以及所需的匯入，如下所示：
            </p>
            <code-block lang="kotlin" code="import androidx.compose.material3.TextField&#10;import androidx.compose.material3.TextFieldDefaults&#10;import androidx.compose.ui.graphics.Color&#10;import androidx.compose.ui.window.Dialog&#10;&#10;@Composable&#10;fun UpdateTaskDialog(&#10;    task: Task,&#10;    onConfirm: (Task) -&gt; Unit&#10;) {&#10;    var description by remember { mutableStateOf(task.description) }&#10;    var priorityText by remember { mutableStateOf(task.priority.toString()) }&#10;    val colors = TextFieldDefaults.colors(&#10;        focusedTextColor = Color.Blue,&#10;        focusedContainerColor = Color.White,&#10;    )&#10;&#10;    Dialog(onDismissRequest = {}) {&#10;        Card(&#10;            modifier = Modifier.fillMaxWidth().padding(4.dp),&#10;            shape = RoundedCornerShape(CornerSize(4.dp))&#10;        ) {&#10;            Column(modifier = Modifier.padding(10.dp)) {&#10;                Text(&quot;Update ${task.name}&quot;, fontSize = 20.sp)&#10;                TextField(&#10;                    value = description,&#10;                    onValueChange = { description = it },&#10;                    label = { Text(&quot;Description&quot;) },&#10;                    colors = colors&#10;                )&#10;                TextField(&#10;                    value = priorityText,&#10;                    onValueChange = { priorityText = it },&#10;                    label = { Text(&quot;Priority&quot;) },&#10;                    colors = colors&#10;                )&#10;                OutlinedButton(onClick = {&#10;                    val newTask = Task(&#10;                        task.name,&#10;                        description,&#10;                        try {&#10;                            Priority.valueOf(priorityText)&#10;                        } catch (e: IllegalArgumentException) {&#10;                            Priority.Low&#10;                        }&#10;                    )&#10;                    onConfirm(newTask)&#10;                }) {&#10;                    Text(&quot;Update&quot;)&#10;                }&#10;            }&#10;        }&#10;    }&#10;}"/>
            <p>
                這是一個使用對話方塊顯示 <code>Task</code> 詳細資訊的 Composable。<code>description</code>
                與 <code>priority</code> 被放置在 <code>TextField</code> Composable 中，因此可以進行
                更新。當使用者按下更新按鈕時，將會觸發 <code>onConfirm()</code> 回呼。
            </p>
        </step>
        <step>
            <p>
                在同一個檔案中更新 <code>App</code> Composable：
            </p>
            <code-block lang="kotlin" code="@Composable&#10;fun App() {&#10;    MaterialTheme {&#10;        val httpClient = createHttpClient()&#10;        val taskApi = remember { TaskApi(httpClient) }&#10;        var tasks by remember { mutableStateOf(emptyList&lt;Task&gt;()) }&#10;        val scope = rememberCoroutineScope()&#10;        var currentTask by remember { mutableStateOf&lt;Task?&gt;(null) }&#10;&#10;        LaunchedEffect(Unit) {&#10;            tasks = taskApi.getAllTasks()&#10;        }&#10;&#10;        if (currentTask != null) {&#10;            UpdateTaskDialog(&#10;                currentTask!!,&#10;                onConfirm = {&#10;                    scope.launch {&#10;                        taskApi.updateTask(it)&#10;                        tasks = taskApi.getAllTasks()&#10;                    }&#10;                    currentTask = null&#10;                }&#10;            )&#10;        }&#10;&#10;        LazyColumn(modifier = Modifier&#10;            .safeContentPadding()&#10;            .fillMaxSize()&#10;        ) {&#10;            items(tasks) { task -&gt;&#10;                TaskCard(&#10;                    task,&#10;                    onDelete = {&#10;                        scope.launch {&#10;                            taskApi.removeTask(it)&#10;                            tasks = taskApi.getAllTasks()&#10;                        }&#10;                    },&#10;                    onUpdate = {&#10;                        currentTask = task&#10;                    }&#10;                )&#10;            }&#10;        }&#10;    }&#10;}"/>
            <p>
                你儲存了一個額外的狀態，即目前選取的任務。如果此值
                不為 null，我們就會叫用 <code>UpdateTaskDialog</code> Composable，並將
                <code>onConfirm()</code> 回呼設定為使用
                <code>TaskApi</code> 向伺服器發送 POST 請求。
            </p>
            <p>
                最後，在建立 <code>TaskCard</code> Composable 時，使用
                <code>onUpdate()</code> 回呼來設定 <code>currentTask</code> 狀態變數。
            </p>
        </step>
        <step>
            重新執行用戶端應用程式。現在你應該能夠使用
            按鈕來更新每個任務的詳細資訊了。
            <img style="block" src="full_stack_development_tutorial_update_task.gif"
                 alt="Deleting tasks on Android" width="350" border-effect="rounded"/>
        </step>
    </procedure>
</chapter>
<chapter title="後續步驟" id="next-steps">
    <p>
        在本文中，你在 Kotlin Multiplatform 應用程式的環境中使用了 Ktor。現在你可以
        建立一個包含多個服務與用戶端的專案，並鎖定多種不同的目標平台。
    </p>
    <p>
        如你所見，我們可以在沒有任何程式碼重複或冗餘的情況下建置各項功能。專案各層級所需的
        型別都可以放置在
        <Path>core</Path>
        多平台模組中。僅
        服務所需的功能放入
        <Path>server</Path>
        模組，而僅用戶端
        所需的功能則放入
        <Path>app</Path>
        模組。
    </p>
    <p>
        這種開發模式不可避免地需要同時具備用戶端與伺服器技術的知識。但你可以
        使用 <a href="https://www.jetbrains.com/help/kotlin-multiplatform-dev/get-started.html">Kotlin
        Multiplatform</a> 程式庫與 <a href="https://www.jetbrains.com/lp/compose-multiplatform/">
        Compose Multiplatform</a> 來盡可能減少需要學習的新知識。即使你最初
        只專注於單一平台，隨著對應用程式的需求增長，你也可以輕鬆新增其他平台。
    </p>
</chapter>
</topic>