[//]: # (title: 使用 Kotlin、Ktor 與 Exposed 整合資料庫)

<show-structure for="chapter" depth="2"/>

<tldr>
<var name="example_name" value="tutorial-server-db-integration"/>

<p>
    <b>程式碼範例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
<b>使用的外掛程式</b>：<Links href="server-static-content.md" summary="Learn how to serve static content, such as stylesheets, scripts, images, and so on.">Static Content</Links>、
<Links href="server-serialization.md" summary="The ContentNegotiation plugin serves two primary purposes: negotiating media types between the client and server and serializing/deserializing the content in a specific format.">Content Negotiation</Links>、<Links href="server-status-pages.md" summary="%plugin_name% allows Ktor applications to respond appropriately to any failure state based on a thrown exception or status code.">Status Pages</Links>、
<Links href="server-serialization.md" summary="The ContentNegotiation plugin serves two primary purposes: negotiating media types between the client and server and serializing/deserializing the content in a specific format.">kotlinx.serialization</Links>、
<Links href="server-dependency-injection.md" summary="Required dependencies: io.ktor:ktor-server-di Code example: %example_name%">Dependency Injection</Links>、
<a href="https://github.com/ktorio/ktor-plugin-registry/tree/main/repository/org.jetbrains/server-exposed">Exposed</a>、
<a href="https://github.com/ktorio/ktor-plugin-registry/tree/main/repository/org.jetbrains/server-postgres">PostgreSQL</a>
</p>
</tldr>

<card-summary>
了解如何使用 Exposed SQL 程式庫將 Ktor 服務連線至資料庫存儲庫。
</card-summary>

<link-summary>
了解如何使用 Exposed SQL 程式庫將 Ktor 服務連線至資料庫存儲庫。
</link-summary>

<web-summary>
了解如何使用 Kotlin 和 Ktor 建置單頁應用程式 (SPA)，並將 RESTful 服務連結至資料庫存儲庫。本教學使用 Exposed SQL 程式庫，並允許你建構虛擬存儲庫以進行測試。
</web-summary>

在本文中，你將學習如何使用 Kotlin 的 SQL 程式庫 [Exposed](https://www.jetbrains.com/exposed/)，將 Ktor 服務與關聯式資料庫整合。

完成本教學後，你將學會以下內容：

* 建立使用 JSON 序列化的 RESTful 服務。
* 將不同的存儲庫注入至這些服務中。
* 使用記憶體內存儲庫為你的服務建立單元測試。
* 使用 Exposed 與相依注入 (DI) 建置可運作的存儲庫。
* 部署存取外部資料庫的服務。

在先前的教學中，我們使用任務管理器範例介紹了基礎知識，例如[處理請求](server-requests-and-responses.topic)、[建立 RESTful API](server-create-restful-apis.topic)，或[使用 Thymeleaf 範本建置 Web 應用程式](server-create-website.topic)。

那些教學著重於使用簡單記憶體內 `TaskRepository` 的前端功能，而本指南則將重點轉移至展示 Ktor 服務如何透過 Exposed SQL 程式庫與關聯式資料庫進行互動。

儘管本指南篇幅較長且更為複雜，你仍能快速產生可運作的程式碼，並逐步引入新功能。

本指南包含兩個部分：

1. [使用記憶體內存儲庫建立應用程式。](#create-restful-service-and-repository)
2. [將記憶體內存儲庫替換為使用 PostgreSQL 的存儲庫。](#add-postgresql-repository)

## 先決條件 {id="prerequisites"}

你可以獨立完成本教學，但建議你先完成[建立 RESTful API](server-create-restful-apis.topic) 教學，以熟悉內容協商 (Content Negotiation) 與 REST。

我們建議安裝 [IntelliJ IDEA](https://www.jetbrains.com/help/idea/installation-guide.html)，但你也可以使用自選的其他 IDE。

## 建立 RESTful 服務與記憶體內存儲庫 {id="create-restful-service-and-repository"}

首先，你將重新建立任務管理器的 RESTful 服務。一開始會使用記憶體內存儲庫，但結構設計將便於後續以極少的心力進行替換。

這將分為六個階段進行：

1. [建立初始專案。](#create-project)
2. [新增入門程式碼。](#add-starter-code)
3. [新增 CRUD 路由。](#add-routes)
4. [新增單頁應用程式 (SPA)。](#add-client-page)
5. [手動測試應用程式。](#test-manually)
6. [新增自動化測試。](#add-automated-tests)

### 搭配外掛程式建立新專案 {id="create-project"}

若要使用 Ktor Project Generator 建立新專案，請遵循以下步驟：

<procedure id="create-project-procedure">

1. <p>
       造訪
       <a href="https://start.ktor.io/">Ktor Project Generator</a>
       。
   </p>
2. 在 **Project artifact** 欄位中，輸入 `com.example.ktor-exposed-task-app` 作為專案構件名稱。

   ![在 Ktor Project Generator 中命名專案構件](tutorial_server_db_integration_project_artifact.png){width="706" border-effect="line" style="block"}
3. 在外掛程式區段中，搜尋並點擊 **Add** 按鈕以新增以下外掛程式：
   * Content Negotiation
   * kotlinx.serialization
   * Static Content
   * Status Pages
   * Dependency Injection
   * Exposed
   * PostgreSQL

   ![在 Ktor Project Generator 中新增外掛程式](ktor_project_generator_add_plugins.gif){width="706" border-effect="line" style="block"}
4. 新增外掛程式後，點擊外掛程式區段右上角的 **7 plugins** 按鈕以檢視已新增的外掛程式。

   接著你將看到所有將新增到專案中的外掛程式清單：
   ![Ktor Project Generator 中的外掛程式下拉式清單](tutorial_server_db_integration_plugin_list.png){width="706" border-effect="line" style="block"}
5. <p>
       點擊
       <control>Download</control>
       按鈕以產生並下載你的 Ktor 專案。
   </p>
6. 在 [IntelliJ IDEA](https://www.jetbrains.com/help/idea/installation-guide.html) 或你自選的其他 IDE 中開啟產生的專案。
7. 前往 <Path>src/main/kotlin</Path> 並刪除 <Path>CitySchema.kt</Path>、<Path>UsersService.kt</Path>、<Path>GreetingService.kt</Path> 與 <Path>Postgres.kt</Path> 檔案。
8. 開啟 <Path>Exposed.kt</Path> 檔案並移除 `.configureExposed()` 函式中的內容：{id="delete-function"}

   ```kotlin
   suspend fun Application.configureExposed() {
   }
   ```

   移除此功能的原因在於 Ktor Project Generator 新增了範例程式碼，展示如何將使用者與城市的資料保存至 HSQLDB 或 PostgreSQL。本教學不需要該範例程式碼。
9. 開啟 <Path>gradle/libs.versions.toml</Path> 檔案，並確認指定了最新的 Exposed 版本：

   ```kotlin
   [versions]
   #...
   exposed = %exposed_version%
   ```

</procedure>

### 新增入門程式碼 {id="add-starter-code"}

<procedure id="add-starter-code-procedure">

1. 前往 <Path>src/main/kotlin</Path> 並建立名為 <Path>model</Path> 的子套件。
2. 在 <Path>model</Path> 套件內，建立一個新的 <Path>Task.kt</Path> 檔案。
3. 開啟 <Path>Task.kt</Path> 並新增表示優先順序的列舉以及表示任務的類別：

   ```kotlin
   package com.example.model
   
   import kotlinx.serialization.Serializable
   
   enum class Priority {
       Low, Medium, High, Vital
   }
   
   @Serializable
   data class Task(
       val name: String,
       val description: String,
       val priority: Priority
   )
   ```

   `Task` 類別以來自 [`kotlinx.serialization`](server-serialization.md) 程式庫的 `Serializable` 型別進行註解。

   與先前的教學一樣，你將建立一個記憶體內存儲庫。然而，這次存儲庫將實作一個介面，以便日後輕鬆替換。
4. 在 <Path>model</Path> 子套件中，建立一個新的 <Path>TaskRepository.kt</Path> 檔案。
5. 開啟 <Path>TaskRepository.kt</Path> 並新增以下介面：

   ```kotlin
   package com.example.model

   interface TaskRepository {
       fun allTasks(): List<Task>
       fun tasksByPriority(priority: Priority): List<Task>
       fun taskByName(name: String): Task?
       fun addTask(task: Task)
       fun removeTask(name: String): Boolean
   }
   ```
6. 在同一目錄下建立一個新的 <Path>FakeTaskRepository.kt</Path> 檔案。
7. 開啟 <Path>FakeTaskRepository.kt</Path> 並新增以下類別：

   ```kotlin
   package com.example.model

   class FakeTaskRepository : TaskRepository {
       private val tasks = mutableListOf(
           Task("cleaning", "Clean the house", Priority.Low),
           Task("gardening", "Mow the lawn", Priority.Medium),
           Task("shopping", "Buy the groceries", Priority.High),
           Task("painting", "Paint the fence", Priority.Medium)
       )

       override fun allTasks(): List<Task> = tasks

       override fun tasksByPriority(priority: Priority) = tasks.filter {
           it.priority == priority
       }

       override fun taskByName(name: String) = tasks.find {
           it.name.equals(name, ignoreCase = true)
       }

       override fun addTask(task: Task) {
           if (taskByName(task.name) != null) {
               throw IllegalStateException("Cannot duplicate task names!")
           }
           tasks.add(task)
       }

       override fun removeTask(name: String): Boolean {
           return tasks.removeIf { it.name == name }
       }
   }
   ```

</procedure>

### 新增路由 {id="add-routes"}

<procedure id="add-routes-procedure">

1. 開啟 <Path>src/main/kotlin</Path> 中的 <Path>Serialization.kt</Path> 檔案。
2. 將既有的 `Application.configureSerialization()` 函式替換為以下實作：

   ```kotlin
   package com.example
   
   import com.example.model.Priority
   import com.example.model.Task
   import com.example.model.TaskRepository
   import io.ktor.http.*
   import io.ktor.serialization.*
   import io.ktor.serialization.kotlinx.json.*
   import io.ktor.server.application.*
   import io.ktor.server.plugins.contentnegotiation.*
   import io.ktor.server.plugins.di.dependencies
   import io.ktor.server.request.*
   import io.ktor.server.response.*
   import io.ktor.server.routing.*
   
   suspend fun Application.configureSerialization() {
       val repository = dependencies.resolve<TaskRepository>()
   
       install(ContentNegotiation) {
           json()
       }
       routing {
           route("/tasks") {
               get {
                   val tasks = repository.allTasks()
                   call.respond(tasks)
               }
   
               get("/byName/{taskName}") {
                   val name = call.parameters["taskName"]
                   if (name == null) {
                       call.respond(HttpStatusCode.BadRequest)
                       return@get
                   }
                   val task = repository.taskByName(name)
                   if (task == null) {
                       call.respond(HttpStatusCode.NotFound)
                       return@get
                   }
                   call.respond(task)
               }
   
               get("/byPriority/{priority}") {
                   val priorityAsText = call.parameters["priority"]
                   if (priorityAsText == null) {
                       call.respond(HttpStatusCode.BadRequest)
                       return@get
                   }
                   try {
                       val priority = Priority.valueOf(priorityAsText)
                       val tasks = repository.tasksByPriority(priority)
   
   
                       if (tasks.isEmpty()) {
                           call.respond(HttpStatusCode.NotFound)
                           return@get
                       }
                       call.respond(tasks)
                   } catch (ex: IllegalArgumentException) {
                       call.respond(HttpStatusCode.BadRequest)
                   }
               }
   
               post {
                   try {
                       val task = call.receive<Task>()
                       repository.addTask(task)
                       call.respond(HttpStatusCode.NoContent)
                   } catch (ex: IllegalStateException) {
                       call.respond(HttpStatusCode.BadRequest)
                   } catch (ex: JsonConvertException) {
                       call.respond(HttpStatusCode.BadRequest)
                   }
               }
   
               delete("/{taskName}") {
                   val name = call.parameters["taskName"]
                   if (name == null) {
                       call.respond(HttpStatusCode.BadRequest)
                       return@delete
                   }
                   if (repository.removeTask(name)) {
                       call.respond(HttpStatusCode.NoContent)
                   } else {
                       call.respond(HttpStatusCode.NotFound)
                   }
               }
           }
       }
   }
   ```

   這與你在[建立 RESTful API](server-create-restful-apis.topic) 教學中實作的路由相同，不同之處在於現在是從 Ktor 的相依注入容器中解析存儲庫。因為相依項的型別是 `interface`，所以可以注入多種不同的實作。

   因為 `dependencies.resolve()` 是一個 suspend 函式，所以 `.configureSerialization()` 也必須宣告為 suspend。

   既然為 `.configureSerialization()` 新增了相依項，現有的呼叫將無法編譯。所幸該函式只被呼叫一次。
3. 開啟 <Path>src/main/kotlin</Path> 中的 <Path>DI.kt</Path> 檔案。
4. 將 `.configureDependencyInjection()` 函式的內容替換為以下實作：

   ```kotlin
   import com.example.model.FakeTaskRepository
   import com.example.model.TaskRepository
   // ...

   fun Application.configureDependencyInjection() {
       dependencies {
           provide<TaskRepository> {
               FakeTaskRepository()
           }
       }
   }
   ```

   現在你將 `FakeTaskRepository` 註冊為 `TaskRepository` 的實作。長遠目標是能夠將其替換為 `PostgresTaskRepository`。
5. 開啟位於 <Path>src/main/resources</Path> 資料夾中的 <Path>application.yaml</Path> 檔案，並確認 `.configureDependencyInjection()` 函式列在 `.configureSerialization()` 之前：

   ```yaml
   ktor:
       deployment:
           port: 8080
       application:
           modules:
               - com.example.DIKt.configureDependencyInjection
               - com.example.SerializationKt.configureSerialization
               - com.example.ExposedKt.configureExposed
               - com.example.StatusPagesKt.configureStatusPages
               - com.example.RoutingKt.configureRouting
   ```

</procedure>

### 新增用戶端頁面 {id="add-client-page"}

<procedure id="add-client-page-procedure">

1. 開啟 <Path>src/main/resources/static</Path> 中的 <Path>index.html</Path> 檔案。
2. 將目前的內容替換為以下實作：

   ```html
   <html>
   <head>
       <title>A Simple SPA For Tasks</title>
       <script type="application/javascript">
           function displayAllTasks() {
               clearTasksTable();
               fetchAllTasks().then(displayTasks)
           }
   
           function displayTasksWithPriority() {
               clearTasksTable();
               const priority = readTaskPriority();
               fetchTasksWithPriority(priority).then(displayTasks)
           }
   
           function displayTask(name) {
               fetchTaskWithName(name).then(t =>
                   taskDisplay().innerHTML
                       = `${t.priority} priority task ${t.name} with description "${t.description}"`
               )
           }
   
           function deleteTask(name) {
               deleteTaskWithName(name).then(() => {
                   clearTaskDisplay();
                   displayAllTasks();
               })
           }
   
           function deleteTaskWithName(name) {
               return sendDELETE(`/tasks/${name}`)
           }
   
           function addNewTask() {
               const task = buildTaskFromForm();
               sendPOST("/tasks", task).then(displayAllTasks);
           }
   
           function buildTaskFromForm() {
               return {
                   name: getTaskFormValue("newTaskName"),
                   description: getTaskFormValue("newTaskDescription"),
                   priority: getTaskFormValue("newTaskPriority")
               }
           }
   
           function getTaskFormValue(controlName) {
               return document.addTaskForm[controlName].value;
           }
   
           function taskDisplay() {
               return document.getElementById("currentTaskDisplay");
           }
   
           function readTaskPriority() {
               return document.priorityForm.priority.value
           }
   
           function fetchTasksWithPriority(priority) {
               return sendGET(`/tasks/byPriority/${priority}`);
           }
   
           function fetchTaskWithName(name) {
               return sendGET(`/tasks/byName/${name}`);
           }
   
           function fetchAllTasks() {
               return sendGET("/tasks")
           }
   
           function sendGET(url) {
               return fetch(
                   url,
                   {headers: {'Accept': 'application/json'}}
               ).then(response => {
                   if (response.ok) {
                       return response.json()
                   }
                   return [];
               });
           }
   
           function sendPOST(url, data) {
               return fetch(url, {
                   method: 'POST',
                   headers: {'Content-Type': 'application/json'},
                   body: JSON.stringify(data)
               });
           }
   
           function sendDELETE(url) {
               return fetch(url, {
                   method: "DELETE"
               });
           }
   
           function tasksTable() {
               return document.getElementById("tasksTableBody");
           }
   
           function clearTasksTable() {
               tasksTable().innerHTML = "";
           }
   
           function clearTaskDisplay() {
               taskDisplay().innerText = "None";
           }
   
           function displayTasks(tasks) {
               const tasksTableBody = tasksTable()
               tasks.forEach(task => {
                   const newRow = taskRow(task);
                   tasksTableBody.appendChild(newRow);
               });
           }
   
           function taskRow(task) {
               return tr([
                   td(task.name),
                   td(task.priority),
                   td(viewLink(task.name)),
                   td(deleteLink(task.name)),
               ]);
           }
   
           function tr(children) {
               const node = document.createElement("tr");
               children.forEach(child => node.appendChild(child));
               return node;
           }
   
           function td(content) {
               const node = document.createElement("td");
               if (content instanceof Element) {
                   node.appendChild(content)
               } else {
                   node.appendChild(document.createTextNode(content));
               }
               return node;
           }
   
           function viewLink(taskName) {
               const node = document.createElement("a");
               node.setAttribute(
                   "href", `javascript:displayTask("${taskName}")`
               )
               node.appendChild(document.createTextNode("view"));
               return node;
           }
   
           function deleteLink(taskName) {
               const node = document.createElement("a");
               node.setAttribute(
                   "href", `javascript:deleteTask("${taskName}")`
               )
               node.appendChild(document.createTextNode("delete"));
               return node;
           }
       </script>
   </head>
   <body onload="displayAllTasks()">
   <h1>Task Manager Client</h1>
   <form action="javascript:displayAllTasks()">
       <span>View all the tasks</span>
       <input type="submit" value="Go">
   </form>
   <form name="priorityForm" action="javascript:displayTasksWithPriority()">
       <span>View tasks with priority</span>
       <select name="priority">
           <option name="Low">Low</option>
           <option name="Medium">Medium</option>
           <option name="High">High</option>
           <option name="Vital">Vital</option>
       </select>
       <input type="submit" value="Go">
   </form>
   <form name="addTaskForm" action="javascript:addNewTask()">
       <span>Create new task with</span>
       <label for="newTaskName">name</label>
       <input type="text" id="newTaskName" name="newTaskName" size="10">
       <label for="newTaskDescription">description</label>
       <input type="text" id="newTaskDescription" name="newTaskDescription" size="20">
       <label for="newTaskPriority">priority</label>
       <select id="newTaskPriority" name="newTaskPriority">
           <option name="Low">Low</option>
           <option name="Medium">Medium</option>
           <option name="High">High</option>
           <option name="Vital">Vital</option>
       </select>
       <input type="submit" value="Go">
   </form>
   <hr>
   <div>
       Current task is <em id="currentTaskDisplay">None</em>
   </div>
   <hr>
   <table>
       <thead>
       <tr>
           <th>Name</th>
           <th>Priority</th>
           <th></th>
           <th></th>
       </tr>
       </thead>
       <tbody id="tasksTableBody">
       </tbody>
   </table>
   </body>
   </html>
   ```

   這是先前教學中使用的同一個 SPA。因為它是用 JavaScript 編寫，且僅使用瀏覽器內提供的程式庫，因此你不需要擔心用戶端的相依性問題。

</procedure>

### 手動測試應用程式 {id="test-manually"}

<procedure id="test-manually-procedure">

1. <p>在 IntelliJ IDEA 中，點擊執行按鈕
       (<img src="intellij_idea_gutter_icon.svg"
             style="inline" height="16" width="16"
             alt="intelliJ IDEA run icon"/>)
       以啟動應用程式。</p>
2. 在瀏覽器中前往 [http://0.0.0.0:8080/static/index.html](http://0.0.0.0:8080/static/index.html)。你應該會看到由三個表單和一個顯示篩選結果的表格所組成的用戶端頁面。

   ![顯示任務管理器用戶端的瀏覽器視窗](tutorial_server_db_integration_index_page.png){width="706" border-effect="rounded"}
3. 填寫表單並使用 **Go** 按鈕提交以測試應用程式。使用表格項目上的 **View** 和 **Delete** 按鈕。

   ![顯示任務管理器用戶端的瀏覽器視窗](tutorial_server_db_integration_manual_test.gif){width="706" border-effect="rounded"}

</procedure>

### 新增自動化單元測試 {id="add-automated-tests"}

<procedure id="add-automated-tests-procedure">

1. 開啟 <Path>src/test/kotlin</Path> 中的 <Path>ServerTest.kt</Path> 檔案並新增以下測試：

   ```kotlin
   package com.example
   
   import com.example.model.Priority
   import com.example.model.Task
   import com.example.model.TaskRepository
   import io.ktor.client.call.*
   import io.ktor.client.plugins.contentnegotiation.*
   import io.ktor.server.plugins.di.dependencies
   import io.ktor.client.request.*
   import io.ktor.http.*
   import io.ktor.serialization.kotlinx.json.*
   import io.ktor.server.application.*
   import io.ktor.server.testing.*
   import kotlin.test.*
   
   suspend fun Application.configureTestApp() {
       dependencies {
           provide<TaskRepository> {
               FakeTaskRepository()
           }
       }
       configureSerialization()
       configureStatusPages()
       configureRouting()
   }
   
   class ServerTest {
       @Test
       fun tasksCanBeFoundByPriority() = testApplication {
           application {
               configureTestApp()
           }
   
           val client = createClient {
               install(ContentNegotiation) {
                   json()
               }
           }
   
           val response = client.get("/tasks/byPriority/Medium")
           val results = response.body<List<Task>>()
   
           assertEquals(HttpStatusCode.OK, response.status)
   
           val expectedTaskNames = listOf("gardening", "painting")
           val actualTaskNames = results.map(Task::name)
           assertContentEquals(expectedTaskNames, actualTaskNames)
       }
   
       @Test
       fun invalidPriorityProduces400() = testApplication {
           application {
               configureTestApp()
           }
           val response = client.get("/tasks/byPriority/Invalid")
           assertEquals(HttpStatusCode.BadRequest, response.status)
       }
   
       @Test
       fun unusedPriorityProduces404() = testApplication {
           application {
               configureTestApp()
           }
   
           val response = client.get("/tasks/byPriority/Vital")
           assertEquals(HttpStatusCode.NotFound, response.status)
       }
   
       @Test
       fun newTasksCanBeAdded() = testApplication {
           application {
               configureTestApp()
           }
   
           val client = createClient {
               install(ContentNegotiation) {
                   json()
               }
           }
   
           val task = Task("swimming", "Go to the beach", Priority.Low)
           val response1 = client.post("/tasks") {
               header(
                   HttpHeaders.ContentType,
                   ContentType.Application.Json
               )
   
               setBody(task)
           }
           assertEquals(HttpStatusCode.NoContent, response1.status)
   
           val response2 = client.get("/tasks")
           assertEquals(HttpStatusCode.OK, response2.status)
   
           val taskNames = response2
               .body<List<Task>>()
               .map { it.name }
   
           assertContains(taskNames, "swimming")
       }
   }
   ```

   為了讓這些測試能夠編譯並執行，你需要為 Ktor Client 新增 [Content Negotiation](https://api.ktor.io/ktor-server-content-negotiation/io.ktor.server.plugins.contentnegotiation/-content-negotiation.html) 外掛程式的相依性。
2. 開啟 <Path>build.gradle.kts</Path> 檔案並新增以下相依性：

   ```kotlin
   dependencies {
       //...
       testImplementation(ktorLibs.client.contentNegotiation)
   }
   ```
3. <p>在 IntelliJ IDEA 中，點擊編輯器右側的通知 Gradle 圖示
       (<img alt="intelliJ IDEA gradle icon"
             src="intellij_idea_gradle_icon.svg" width="16" height="26"/>)
       以載入 Gradle 變更。</p>
4. <p>在 IntelliJ IDEA 中，點擊測試類別定義旁的執行按鈕
       (<img src="intellij_idea_gutter_icon.svg"
             style="inline" height="16" width="16"
             alt="intelliJ IDEA run icon"/>)
       以執行測試。</p>

   接著你應該會在 **Run** 窗格中看到測試成功執行：

   ![IntelliJ IDEA 的 Run 窗格中顯示成功的測試結果](tutorial_server_db_integration_test_results.png){width="706" border-effect="line"}

</procedure>

## 新增 PostgreSQL 存儲庫 {id="add-postgresql-repository"}

現在你已有一個使用記憶體內資料的運作中應用程式，下一步是將資料儲存外部化至 PostgreSQL 資料庫。

你將透過完成以下步驟來實現此目標：

1. [在 PostgreSQL 中建立資料庫架構。](#create-schema)
2. [調整 `TaskRepository` 以支援非同步存取。](#adapt-repo)
3. [在應用程式內設定資料庫連線。](#config-db-connection)
4. [將 `Task` 型別對應至關聯的資料庫資料表。](#create-mapping)
5. [根據對應關係建立新的存儲庫。](#create-new-repo)
6. [在啟動程式碼中切換至新的存儲庫。](#switch-repo)

### 建立資料庫架構 {id="create-schema"}

<procedure id="create-schema-procedure">

1. 使用你自選的資料庫管理工具，在 PostgreSQL 中建立一個新資料庫。名稱只要記得即可，沒有限制。在此範例中，我們將使用 `ktor_tutorial_db`。

   > 如需更多關於 PostgreSQL 的資訊，請參閱[官方文件](https://www.postgresql.org/docs/current/)。
   >
   > 在 IntelliJ IDEA 中，你可以利用 Database Tools [連線並管理你的 PostgreSQL 資料庫](https://www.jetbrains.com/help/idea/postgresql.html)。
   >
   {style="tip"}
2. 對你的資料庫執行以下 SQL 指令。這些指令將建立並填入資料庫架構：

   ```sql
   DROP TABLE IF EXISTS task;
   CREATE TABLE task(id SERIAL PRIMARY KEY, name VARCHAR(50), description VARCHAR(50), priority VARCHAR(50));

   INSERT INTO task (name, description, priority) VALUES ('cleaning', 'Clean the house', 'Low');
   INSERT INTO task (name, description, priority) VALUES ('gardening', 'Mow the lawn', 'Medium');
   INSERT INTO task (name, description, priority) VALUES ('shopping', 'Buy the groceries', 'High');
   INSERT INTO task (name, description, priority) VALUES ('painting', 'Paint the fence', 'Medium');
   INSERT INTO task (name, description, priority) VALUES ('exercising', 'Walk the dog', 'Medium');
   INSERT INTO task (name, description, priority) VALUES ('meditating', 'Contemplate the infinite', 'High');
   ```

   請注意以下幾點：
   * 你正在建立一個名為 `task` 的單一資料表，其中包含 `name`、`description` 和 `priority` 欄位。這些欄位需要對應至 `Task` 類別的屬性。
   * 若資料表已存在，你會將其重新建立，因此可以重複執行此指令碼。
   * 還有一個型別為 `SERIAL` 的額外欄位，名為 `id`。這是一個整數值，用作每一列的主鍵。這些值將由資料庫代表你自動指派。

</procedure>

### 調整現有存儲庫 {id="adapt-repo"}

對資料庫執行查詢時，最好以非同步方式執行，以避免阻塞處理 HTTP 請求的執行緒。在 Kotlin 中，這最適合透過[協同程式](https://kotlinlang.org/docs/coroutines-overview.html)進行管理。

<procedure id="adapt-repo-procedure">

1. 開啟 <Path>src/main/kotlin/model</Path> 中的 <Path>TaskRepository.kt</Path> 檔案。
2. 為所有介面方法新增 `suspend` 關鍵字：

   ```kotlin
   interface TaskRepository {
       suspend fun allTasks(): List<Task>
       suspend fun tasksByPriority(priority: Priority): List<Task>
       suspend fun taskByName(name: String): Task?
       suspend fun addTask(task: Task)
       suspend fun removeTask(name: String): Boolean
   }
   ```

   這將允許介面方法的實作在不同的協同程式發送器 (dispatcher) 上啟動工作任務。

   現在你需要相應調整 `FakeTaskRepository` 的方法，不過在該實作中不需要切換發送器。
3. 開啟 <Path>FakeTaskRepository.kt</Path> 檔案，並為所有方法新增 `suspend` 關鍵字：

   ```kotlin
   class FakeTaskRepository : TaskRepository {
       //...

       override suspend fun allTasks(): List<Task> = tasks

       override suspend fun tasksByPriority(priority: Priority) = tasks.filter {
           //...
       }

       override suspend fun taskByName(name: String) = tasks.find {
           //...
       }

       override suspend fun addTask(task: Task) {
           //...
       }

       override suspend fun removeTask(name: String): Boolean {
           //...
       }
   }
   ```

   到目前為止，你尚未引入任何新功能。相反地，你已經為建立能夠對資料庫非同步執行查詢的 `PostgresTaskRepository` 奠定了基礎。

</procedure>

### 設定資料庫連線 {id="config-db-connection"}

在[本教學的第一部分](#delete-function)中，你刪除了 <Path>Exposed.kt</Path> 內 `.configureExposed()` 函式中的範例程式碼。現在你已準備好加入自己的實作。

Ktor Project Generator 尚未加入對 DAO 型別的支援，因此你首先需要在 Gradle 組建檔案中新增相關相依性。

<procedure id="config-db-connection-procedure">

1. 在你的 <Path>gradle/libs.versions.toml</Path> 檔案中，新增 `exposed-jdbc` 和 `exposed-dao` 程式庫：

   ```toml
   [libraries]
   exposed-jdbc = { module = "org.jetbrains.exposed:exposed-jdbc", version.ref = "exposed" }
   exposed-dao = { module = "org.jetbrains.exposed:exposed-dao", version.ref = "exposed" }
   ```

   這將允許你使用 Exposed 資料存取物件 (DAO) 模式。
2. 在你的 <Path>build.gradle.kts</Path> 檔案中，新增以下相依性：

   ```kotlin
   dependencies {
       // ...
       implementation(libs.exposed.jdbc)
       implementation(libs.exposed.dao)
   }
   ```
   > 你只需要一個傳輸模組 – `exposed-jdbc` 或 `exposed-r2dbc`。如果 Ktor 專案產生器新增了 `exposed-r2dbc` 相依性，請在繼續之前將其移除。
   >
   {style="note"}
3. <p>在 IntelliJ IDEA 中，點擊編輯器右側的通知 Gradle 圖示
       (<img alt="intelliJ IDEA gradle icon"
             src="intellij_idea_gradle_icon.svg" width="16" height="26"/>)
       以載入 Gradle 變更。</p>
4. 開啟 <Path>src/main/kotlin</Path> 中的 <Path>Exposed.kt</Path> 檔案。
5. 使用 `Database.connect()` 函式連線至你的資料庫，並調整設定值以符合你的環境：

   ```kotlin
   suspend fun Application.configureExposed() {
       Database.connect(
           "jdbc:postgresql://localhost:5432/ktor_tutorial_db",
           user = "postgres",
           password = "password"
       )
   }
   ```

   請注意，`url` 包含以下組件：
   * `localhost:5432` 是 PostgreSQL 資料庫執行的主機與連接埠。
   * `ktor_tutorial_db` 是執行服務時建立的資料庫名稱。

   > 如需更多資訊，請參閱 [Working with Databases in Exposed](https://www.jetbrains.com/help/exposed/working-with-database.html)。
   >
   {style="tip"}

</procedure>

### 建立物件 / 關聯對應 (ORM) {id="create-mapping"}

<procedure id="create-mapping-procedure">

1. 前往 <Path>src/main/kotlin</Path> 並建立名為 <Path>db</Path> 的新套件。
2. 在 <Path>db</Path> 套件內，建立一個新的 <Path>mapping.kt</Path> 檔案。
3. 開啟 <Path>mapping.kt</Path> 並新增型別 `TaskTable` 與 `TaskDAO`：

   ```kotlin
   package com.example.db
   
   import org.jetbrains.exposed.v1.core.dao.id.EntityID
   import org.jetbrains.exposed.v1.core.dao.id.IntIdTable
   import org.jetbrains.exposed.v1.dao.IntEntity
   import org.jetbrains.exposed.v1.dao.IntEntityClass
   
   object TaskTable : IntIdTable("task") {
       val name = varchar("name", 50)
       val description = varchar("description", 50)
       val priority = varchar("priority", 50)
   }
   
   class TaskDAO(id: EntityID<Int>) : IntEntity(id) {
       companion object : IntEntityClass<TaskDAO>(TaskTable)
   
       var name by TaskTable.name
       var description by TaskTable.description
       var priority by TaskTable.priority
   }
   ```

   這些型別使用 Exposed 程式庫將 `Task` 型別中的屬性對應至資料庫中 `task` 資料表的欄位。`TaskTable` 型別定義了基本對應，而 `TaskDAO` 型別則新增了用於建立、尋找、更新與刪除任務的幫助程式方法。
4. 在同一個 <Path>mapping.kt</Path> 檔案中，新增以下幫助程式函式：

   ```kotlin
   suspend fun <T> withTransaction(block: suspend JdbcTransaction.() -> T): T = withContext(Dispatchers.IO) {
       inTopLevelSuspendTransaction { block() }
   }
   
   fun daoToModel(dao: TaskDAO) = Task(
       dao.name,
       dao.description,
       Priority.valueOf(dao.priority)
   )
   ```

   * `withTransaction()` 函式在新的頂層資料庫交易中執行一個暫停區塊 (suspending block)。協同程式上下文切換至 `Dispatchers.IO`，使阻塞式 JDBC 操作在針對 IO 任務最佳化的執行緒池上執行。
   * `daoToModel()` 函式將 `TaskDAO` 型別的執行個體轉換為 `Task` 物件。
5. 新增以下缺少的匯入：

   ```kotlin
   import com.example.model.Priority
   import com.example.model.Task
   import kotlinx.coroutines.Dispatchers
   import kotlinx.coroutines.withContext
   import org.jetbrains.exposed.v1.jdbc.JdbcTransaction
   import org.jetbrains.exposed.v1.jdbc.transactions.inTopLevelSuspendTransaction
   ```

</procedure>

### 編寫新的存儲庫 {id="create-new-repo"}

現在你已具備建立資料庫專用存儲庫所需的所有資源。

<procedure id="create-new-repo-procedure">

1. 前往 <Path>src/main/kotlin/model</Path> 並建立一個新的 <Path>PostgresTaskRepository.kt</Path> 檔案。
2. 開啟 <Path>PostgresTaskRepository.kt</Path> 檔案並建立一個具有以下實作的新型別：

   ```kotlin
   package com.example.model
   
   import com.example.db.TaskDAO
   import com.example.db.TaskTable
   import com.example.db.daoToModel
   import com.example.db.withTransaction
   import org.jetbrains.exposed.v1.core.eq
   import org.jetbrains.exposed.v1.jdbc.deleteWhere
   
   class PostgresTaskRepository : TaskRepository {
       override suspend fun allTasks(): List<Task> = withTransaction {
           TaskDAO.all().map(::daoToModel)
       }
   
       override suspend fun tasksByPriority(priority: Priority): List<Task> = withTransaction {
           TaskDAO
               .find { (TaskTable.priority eq priority.toString()) }
               .map(::daoToModel)
       }
   
       override suspend fun taskByName(name: String): Task? = withTransaction {
           TaskDAO
               .find { (TaskTable.name eq name) }
               .limit(1)
               .map(::daoToModel)
               .firstOrNull()
       }
   
       override suspend fun addTask(task: Task): Unit = withTransaction {
           TaskDAO.new {
               name = task.name
               description = task.description
               priority = task.priority.toString()
           }
       }
   
       override suspend fun removeTask(name: String): Boolean = withTransaction {
           val rowsDeleted = TaskTable.deleteWhere {
               TaskTable.name eq name
           }
           rowsDeleted == 1
       }
   }
   ```

   在此實作中，你使用 `TaskDAO` 和 `TaskTable` 型別的幫助程式方法與資料庫進行互動。建立此新存儲庫後，剩下的唯一任務就是在路由中切換使用它。

</procedure>

### 切換至新的存儲庫 {id="switch-repo"}

若要切換至外部資料庫，只需變更存儲庫型別即可。

<procedure id="switch-repo-procedure">

1. 開啟 <Path>src/main/kotlin</Path> 中的 <Path>DI.kt</Path> 檔案。
2. 在 `Application.configureDependencyInjection()` 函式中，將 `FakeTaskRepository` 替換為 `PostgresTaskRepository`：

   ```kotlin
   //...
   import com.example.model.PostgresTaskRepository

   //...

   fun Application.configureDependencyInjection() {
       dependencies {
           provide<TaskRepository> {
               PostgresTaskRepository()
           }
       }
   }
   ```

   因為你是透過介面注入相依項，所以實作的切換對管理路由的程式碼而言是完全透明的。
3. <p>
       在 IntelliJ IDEA 中，點擊重新執行按鈕 (<img src="intellij_idea_rerun_icon.svg"
                                                      style="inline" height="16" width="16"
                                                      alt="intelliJ IDEA rerun icon"/>) 以重新啟動應用程式。
   </p>
4. 前往 [http://0.0.0.0:8080/static/index.html](http://0.0.0.0:8080/static/index.html)。UI 維持不變，但現在會從資料庫中擷取資料。
5. 若要驗證此點，請使用表單新增一項新任務，並查詢 PostgreSQL 中 tasks 資料表保留的資料。

   > 在 IntelliJ IDEA 中，你可以使用[查詢主控台 (Query console)](https://www.jetbrains.com/help/idea/query-consoles.html#create_console) 與 `SELECT` SQL 陳述式來查詢表格資料：
   >
   > ```sql
   > SELECT * FROM task;
   > ```
   >
   > 查詢後，資料應會顯示在 **Service** 窗格中，包括新增的任務：
   >
   > ![IntelliJ IDEA 的 Service 窗格中顯示的任務資料表](tutorial_server_db_integration_task_table.png){width="706" border-effect="line"}
   >
   {style="tip"}

</procedure>

至此，你已成功完成將資料庫整合至應用程式的工作。

由於生產程式碼中已不再需要 `FakeTaskRepository` 型別，你可以將其移至 <Path>src/test</Path> 中的測試原始碼集 (source set)。

最終的專案結構應如下所示：

![IntelliJ IDEA 專案檢視中顯示的 src 資料夾](tutorial_server_db_integration_src_folder.png){width="400" border-effect="line"}

## 後續步驟 {id="next-steps"}

現在你有了一個與 Ktor RESTful 服務通訊的應用程式。該服務進而使用以 [Exposed](https://github.com/JetBrains/Exposed) 編寫的存儲庫來存取 [PostgreSQL](https://www.postgresql.org/docs/)。你還擁有一組[測試套件](#add-automated-tests)，無需 Web 伺服器或資料庫即可驗證核心功能。

此結構可以根據需要進行擴充以支援任意功能，不過你可能需要先考慮設計的非功能性層面，例如容錯能力、安全性與擴充性。你可以從[將資料庫連線設定擷取](docker-compose.topic#extract-db-settings)至[組態檔案](server-configuration-file.topic)開始著手。