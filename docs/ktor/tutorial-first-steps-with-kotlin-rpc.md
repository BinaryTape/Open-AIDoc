[//]: # (title: Kotlin RPC 入门)

<show-structure for="chapter" depth="2"/>

<web-summary>
在这份详尽指南中探索 RPC 的基础知识，并深入了解 RPC 与 REST 之间的详细对比。学习如何使用 Kotlin RPC 创建你的第一个应用程序。
</web-summary>

<link-summary>
学习如何使用 Kotlin RPC 和 Ktor 创建你的第一个应用程序。
</link-summary>

<card-summary>
学习如何使用 Kotlin RPC 和 Ktor 创建你的第一个应用程序。
</card-summary>

<tldr>
<var name="example_name" value="tutorial-kotlin-rpc-app"/>

<p>
    <b>代码示例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
<b>所用插件</b>：<Links href="server-routing.md" summary="Routing is a core plugin for handling incoming requests in a server application.">Routing</Links>、
<a href="https://kotlinlang.org/api/kotlinx.serialization/">kotlinx.serialization</a>、
<a href="https://kotlin.github.io/kotlinx-rpc/get-started.html">kotlinx.rpc</a>
</p>
</tldr>

Kotlin RPC（远程过程调用）建立在坚实成熟的基础之上，并在 [`kotlinx.rpc`](https://kotlin.github.io/kotlinx-rpc/get-started.html) 库上运行。

`kotlinx.rpc` 库使你能够使用常规的 Kotlin 语言结构跨越网络边界进行过程调用。因此，它提供了 REST 和 Google RPC (gRPC) 之外的另一种选择。

在本文中，你将学习 Kotlin RPC 的核心概念并构建一个简单的应用程序。然后，你可以进一步在自己的项目中对其进行评估。

## 先决条件 {id="prerequisites"}

本教程假定你对 Kotlin 编程有基本的了解。如果你刚接触 Kotlin，可以考虑阅读一些[入门资料](https://kotlinlang.org/docs/getting-started.html)。

为了获得最佳体验，我们建议使用 [IntelliJ IDEA Ultimate](https://www.jetbrains.com/idea/download) 作为你的集成开发环境 (IDE)，因为它提供了全面的支持和工具来提升你的工作效率。

## 什么是 RPC？ {id="what-is-rpc"}

### 本地过程调用与远程过程调用 {id="local-vs-remote"}

过程调用是任何编程语言中的基本概念。从技术上讲，它们都是本地过程调用，因为它们始终在同一个程序内部发生。

远程过程调用是指函数调用和形参通过某种方式在网络上传输，以便在独立的虚拟机或可执行文件中执行实现。返回值则沿相反路径传回发起调用的计算机。

最简单的理解方式是将发起调用的计算机视为客户端，而将实现所在的计算机视为服务器。然而，实际情况并不一定如此。作为对等架构的一部分，RPC 调用可以在两个方向上发生。为使本教程简单明了，你可以假设采用客户端/服务器部署。

### RPC 框架基础 {id="rpc-framework-fundamentals"}

任何 RPC 框架都必须提供某些基础功能。在传统 IT 基础设施中实现远程过程调用时，这些都是不可或缺的。术语可能会有所不同，职责划分也可能不同，但每个 RPC 框架都必须提供：

1. 一种声明将要远程调用的过程的方法。在面向对象编程中，接口是自然的选择。这可以是当前语言提供的接口结构，也可以是某种与语言无关的标准，例如 [W3C 使用的 Web IDL](https://webidl.spec.whatwg.org/)。
2. 一种指定用于形参和返回值类型的方法。同样，你可以使用与语言无关的标准。但是，在当前语言中注解标准数据类型声明可能会更简单。
3. 辅助类（称为_客户端存根_，client stubs），用于将过程调用转换为可以通过网络发送的格式，并解包返回的结果值。这些存根可以在编译过程中创建，也可以在运行时动态创建。
4. 底层的 _RPC 运行时_（RPC Runtime），用于管理辅助类并监管远程过程调用的生命周期。在服务器端，该运行时需要嵌入在某种服务器中，以便持续处理请求。
5. 需要选择（或定义）协议来表示被调用的过程、序列化要发送的数据，并在网络上传输这些信息。在过去，一些技术从头定义了新协议（如 CORBA 中的 IIOP），而另一些技术则专注于重用（如 SOAP 中的 HTTP POST）。

### 编组与序列化 {id="marshaling-vs-serialization"}

在 RPC 框架中，我们会谈到_编组_（marshaling）和_解组_（unmarshaling）。这是对要在网络上发送的信息进行打包和解包的过程。它可以被视为序列化的超集。在编组中，你不仅在序列化对象，还需要打包有关被调用过程以及发起该调用所在上下文的信息。

介绍了 RPC 的核心概念后，让我们通过构建一个示例应用程序，看看它们如何在 `kotlinx.rpc` 中应用。

## 你好，kotlinx.rpc {id="hello-kotlinx-rpc"}

现在，你将创建一个用于通过网络订购披萨的应用程序。为了使代码尽可能简单，你将使用基于控制台的客户端。

### 创建项目 {id="create-project"}

首先，你将创建一个包含客户端和服务器实现的项目。

在更复杂的应用程序中，最佳做法是为客户端和服务器使用单独的模块。不过，为了本教程的简单起见，你将为两者使用单个模块。

<procedure id="create-project-procedure">

1. 启动 [IntelliJ IDEA](https://www.jetbrains.com/idea/download/)。
2. <p>
       在欢迎界面上，点击 <control>New Project</control>。
   </p>
   <p>
       或者，从主菜单中选择 <ui-path>File | New | Project</ui-path>。
   </p>
3. 在 **Name** 字段中，输入 <Path>KotlinRpcPizzaApp</Path> 作为项目名称。

   ![IntelliJ 新建 Kotlin 项目窗口](tutorial_kotlin_rpc_intellij_project.png){style="block" width="706" border-effect="rounded"}
4. 保留其余默认设置，然后点击 **Create**。

</procedure>

通常情况下，你会立即配置项目构建文件。但是，这属于实现细节，并不会增进你对这项技术的理解，因此我们将在最后回到该步骤。

### 添加共享类型 {id="shared-types"}

任何 RPC 项目的核心都是定义远程调用过程的接口，以及在这些过程定义中使用的类型。

在多模块项目中，这些类型需要共享。但是在此示例中，不需要此步骤。

<procedure id="shared-types-procedure">

1. 导航到 <Path>src/main/kotlin</Path> 文件夹并创建一个名为 <Path>model</Path> 的新子包。
2. 在 <Path>model</Path> 包内，创建一个包含以下实现的新 <Path>PizzaShop.kt</Path> 文件：

   ```kotlin
   package com.example.model
   
   import kotlinx.coroutines.flow.Flow
   import kotlinx.serialization.Serializable
   import kotlinx.rpc.annotations.Rpc
   
   @Rpc
   interface PizzaShop {
       suspend fun orderPizza(pizza: Pizza): Receipt
   }
   
   @Serializable
   class Pizza(val name: String)
   
   @Serializable
   class Receipt(val amount: Double)
   ```

   该接口需要具有来自 `kotlinx.rpc` 库的 `@Rpc` 注解。

   由于你使用 [`kotlinx.serialization`](https://github.com/Kotlin/kotlinx.serialization) 来协助在网络上传输信息，因此形参中使用的类型必须使用 `Serializable` 注解进行标记。

</procedure>

### 实现客户端 {id="client-implementation"}

<procedure id="client-impl-procedure">

1. 导航到 <Path>src/main/kotlin</Path> 并创建一个新的 <Path>Client.kt</Path> 文件。
2. 打开 <Path>Client.kt</Path> 并添加以下实现：

   ```kotlin
   package com.example
   
   import com.example.model.Pizza
   import com.example.model.PizzaShop
   import io.ktor.client.*
   import io.ktor.http.*
   import kotlinx.coroutines.runBlocking
   import kotlinx.rpc.withService
   import kotlinx.rpc.krpc.serialization.json.json
   import kotlinx.rpc.krpc.ktor.client.KtorRpcClient
   import kotlinx.rpc.krpc.ktor.client.installKrpc
   import kotlinx.rpc.krpc.ktor.client.rpc
   import kotlinx.rpc.krpc.ktor.client.rpcConfig
   import kotlinx.rpc.krpc.serialization.json.json
   
   fun main() = runBlocking {
       val ktorClient = HttpClient {
           installKrpc {
               serialization { json() }
           }
       }
   
       val client: KtorRpcClient = ktorClient.rpc {
           url {
               host = "localhost"
               port = 8080
               encodedPath = "pizza"
           }
   
           rpcConfig {
               serialization {
                   json()
               }
           }
       }
   
       val pizzaShop: PizzaShop = client.withService<PizzaShop>()
   
       val receipt = pizzaShop.orderPizza(Pizza("Pepperoni"))
       println("Your pizza cost ${receipt.amount}")
       ktorClient.close()
   }
   ```

</procedure>

通过上述代码，你准备并执行了一个 RPC 调用。

`kotlinx.rpc` 库使用 [Ktor 客户端](client-create-new-application.topic)在客户端托管其运行时。该运行时并不与 Ktor 耦合，也可以选择其他方案，但这促进了复用，并使 `kotlinx.rpc` 易于集成到现有的 Kotlin Multiplatform 应用程序中。

Ktor 客户端与 Kotlin RPC 均围绕协程构建，因此你可以使用 `runBlocking {}` 代码块创建初始协程，并在其中执行客户端的其余代码：

```kotlin
fun main() = runBlocking {
}
```

> 请注意，`runBlocking {}` 专为原型探究和测试设计，而非生产代码。
>
{style="tip"}

接下来，以标准方式创建 Ktor 客户端的实例。`kotlinx.rpc` 使用 [WebSockets](client-websockets.topic) 插件传输信息。通过使用 `installKrpc()` 函数确保已加载该插件：

```kotlin
val ktorClient = HttpClient {
    installKrpc {
        serialization { json() }
    }
}
```

创建 Ktor 客户端后，接下来创建一个用于调用远程过程的 `KtorRpcClient` 对象。配置服务器的位置以及用于传输信息的机制：

```kotlin
    val client: KtorRpcClient = ktorClient.rpc {
        url {
            host = "localhost"
            port = 8080
            encodedPath = "pizza"
        }

        rpcConfig {
            serialization {
                json()
            }
        }
    }
```

此时，标准设置已完成，可以开始使用特定于问题领域的功能了。可以使用该客户端创建一个实现 `PizzaShop` 接口方法的客户端代理对象：

```kotlin
val pizzaShop: PizzaShop = client.withService<PizzaShop>()
```

然后，你可以发起远程过程调用并使用其结果：

```kotlin
val receipt = pizzaShop.orderPizza(Pizza("Pepperoni"))
println("Your pizza cost ${receipt.amount}")
```

此时，后台完成了大量工作。调用的详细信息和所有形参均被转换为消息并通过网络发送，随后接收并解码返回值。

最后，关闭客户端：

```kotlin
ktorClient.close()
```

### 实现服务器 {id="server-implementation"}

服务器端的实现分为两部分。首先，创建接口的实现，然后将其托管在服务器中。

<procedure id="create-interface">

1. 导航到 <Path>src/main/kotlin</Path> 并创建一个新的 <Path>Server.kt</Path> 文件。
2. 打开 <Path>Server.kt</Path> 并添加以下接口实现：

   ```kotlin
   package com.example
   
   import com.example.model.*
   import io.ktor.server.application.*
   
   class PizzaShopImpl : PizzaShop {
       override suspend fun orderPizza(pizza: Pizza): Receipt {
           return Receipt(7.89)
       }
   }
   ```

   尽管这不是一个功能完备的实现，但足以启动并运行我们的演示。

   实现的第二部分建立在 Ktor 之上。
3. 将以下代码添加到同一文件中：

   ```kotlin
   fun main() {
       embeddedServer(Netty, port = 8080) {
           module()
           println("Server running")
       }.start(wait = true)
   }
   
   fun Application.module() {
       install(Krpc)
   
       routing {
           rpc("/pizza") {
               rpcConfig {
                   serialization {
                       json()
                   }
               }
   
               registerService<PizzaShop> { PizzaShopImpl() }
           }
       }
   }
   ```

   详细分解如下：

   首先，使用 Netty 创建一个 Ktor 服务器实例，并使用指定的扩展函数进行配置：

   ```kotlin
   embeddedServer(Netty, port = 8080) {
       module()
       println("Server running")
   }.start(wait = true)
   ```

   然后，声明一个扩展 Ktor `Application` 类型的设置函数。这会安装 `kotlinx.rpc` 插件并声明一个或多个路由：

   ```kotlin
   fun Application.module() {
       install(Krpc)
   
       routing {
       }
   }
   ```

   在 routing 部分内部，使用 Ktor Routing DSL 的 `kotlinx.rpc` 扩展声明一个端点。与在客户端上一样，指定 URL 并配置序列化。但在这种情况下，我们的实现将侦听该 URL 以获取传入的请求：

   ```kotlin
           rpc("/pizza") {
               rpcConfig {
                   serialization {
                       json()
                   }
               }
   
               registerService<PizzaShop> { PizzaShopImpl() }
           }
   ```

   使用 `registerService {}` 向 RPC 运行时提供接口的实现。

</procedure>

### 添加依赖项 {id="add-dependencies"}

现在你已经拥有了运行该应用程序所需的全部代码，但目前它甚至无法编译。

虽然可以使用带有 [`kotlinx.rpc`](https://kotlin.github.io/kotlinx-rpc/get-started.html) 插件的 Ktor Project Generator，但你也可以手动配置构建文件：

<procedure id="configure-build-files">

1. 打开或创建 <Path>gradle/libs.versions.toml</Path> 文件，定义 Kotlin、`kotlinx.rpc` 和 Logback 的版本，以及库和插件别名：

   ```toml
   [versions]
   kotlin = "2.4.20"
   kotlinx-rpc = "0.10.4"
   logback = "1.6.3"
   
   [libraries]
   kotlin-test = { module = "org.jetbrains.kotlin:kotlin-test", version.ref = "kotlin" }
   kotlinx-rpc-krpc-client = { module = "org.jetbrains.kotlinx:kotlinx-rpc-krpc-client", version.ref = "kotlinx-rpc" }
   kotlinx-rpc-krpc-ktor-client = { module = "org.jetbrains.kotlinx:kotlinx-rpc-krpc-ktor-client", version.ref = "kotlinx-rpc" }
   kotlinx-rpc-krpc-ktor-server = { module = "org.jetbrains.kotlinx:kotlinx-rpc-krpc-ktor-server", version.ref = "kotlinx-rpc" }
   kotlinx-rpc-krpc-serialization-json = { module = "org.jetbrains.kotlinx:kotlinx-rpc-krpc-serialization-json", version.ref = "kotlinx-rpc" }
   kotlinx-rpc-krpc-server = { module = "org.jetbrains.kotlinx:kotlinx-rpc-krpc-server", version.ref = "kotlinx-rpc" }
   logback-classic = { module = "ch.qos.logback:logback-classic", version.ref = "logback" }
   
   [plugins]
   kotlin-jvm = { id = "org.jetbrains.kotlin.jvm", version.ref = "kotlin" }
   kotlin-serialization = { id = "org.jetbrains.kotlin.plugin.serialization", version.ref = "kotlin" }
   kotlinx-rpc = { id = "org.jetbrains.kotlinx.rpc.plugin", version.ref = "kotlinx-rpc" }
   
   ```

   Gradle 会自动通过构建文件中的 `libs` 提供这些别名。
2. 打开 <Path>settings.gradle.kts</Path> 文件并导入 Ktor 版本目录：

   ```kotlin
   dependencyResolutionManagement {
       repositories {
           mavenCentral()
       }
       versionCatalogs {
           create("ktorLibs").from("io.ktor:ktor-version-catalog:3.6.2")
       }
   }
   ```

   该目录通过 `ktorLibs` 提供 Ktor 插件和依赖项别名。目录坐标中的版本决定了这些别名所使用的 Ktor 版本。
3. 在 <Path>build.gradle.kts</Path> 文件中，添加以下插件：

   ```kotlin
   plugins {
       alias(libs.plugins.kotlin.jvm)
       alias(libs.plugins.kotlin.serialization)
       alias(ktorLibs.plugins.ktor)
       alias(libs.plugins.kotlinx.rpc)
   }
   ```

   * 需要 `kotlinx.serialization` 插件来生成用于将 Kotlin 对象转换为 JSON 的辅助类型。请记住，`kotlinx.serialization` 完全不使用反射。
   * Ktor 插件用于构建将应用及其所有依赖项捆绑在一起的 Fat JAR。
   * 需要 RPC 插件来为客户端生成存根。
4. 添加以下依赖项：

   ```kotlin
   dependencies {
       implementation(ktorLibs.client.cio)
       implementation(libs.kotlinx.rpc.krpc.client)
       implementation(libs.kotlinx.rpc.krpc.ktor.client)
       implementation(ktorLibs.server.netty)
       implementation(libs.kotlinx.rpc.krpc.server)
       implementation(libs.kotlinx.rpc.krpc.ktor.server)
       implementation(libs.kotlinx.rpc.krpc.serialization.json)
       implementation(libs.logback.classic)
       testImplementation(libs.kotlin.test)
   }
   ```

   这添加了 Ktor 客户端和服务器、`kotlinx.rpc` 运行时的客户端和服务器部分，以及用于集成 `kotlinx.rpc` 和 `kotlinx-serialization` 的库。

   有了这些，你现在就可以运行项目并开始进行 RPC 调用了。

</procedure>

### 运行应用程序 {id="run-application"}

要运行该应用程序，请按照以下步骤操作：

<procedure id="run-app-procedure">

1. 导航到 <Path>Server.kt</Path> 文件。
2. 在 IntelliJ IDEA 中，点击 `main()` 函数旁边的运行按钮
   (![intelliJ IDEA run icon](intellij_idea_gutter_icon.svg){style="inline" height="16" width="16"})
   以启动应用程序。

   你应该会在 **Run** 工具面板中看到输出：

   ![Run server output in intelliJ IDEA](tutorial_kotlin_rpc_run_server.png){style="block" width="706" border-effect="line"}
3. 导航到 <Path>Client.kt</Path> 文件并运行应用程序。你应该会在控制台中看到以下输出：

   ```shell
   Your pizza cost 7.89

   Process finished with exit code 0
   ```

</procedure>

## 扩展示例 {id="extend-the-example"}

最后，你可以增加示例应用程序的复杂度，为未来的开发打下坚实的基础。

<procedure id="extend-server">

1. 在 <Path>PizzaShop.kt</Path> 文件中，通过包含客户端 ID 来扩展 `orderPizza` 方法，并添加一个返回指定客户端所有未决订单的 `viewOrders()` 方法：

   ```kotlin
   package com.example.model
   
   import kotlinx.coroutines.flow.Flow
   import kotlinx.serialization.Serializable
   import kotlinx.rpc.annotations.Rpc
   
   @Rpc
   interface PizzaShop {
       suspend fun orderPizza(clientID: String, pizza: Pizza): Receipt
       fun viewOrders(clientID: String): Flow<Pizza>
   }
   ```

   你可以利用协程库的优势，返回 `Flow` 而不是 `List` 或 `Set`。这将允许你一次一条披萨订单地将信息流式传输给客户端。
2. 导航到 <Path>Server.kt</Path> 文件，并通过将当前订单存储在列表映射中来实现此功能：

   ```kotlin
   class PizzaShopImpl : PizzaShop {
       private val openOrders = mutableMapOf<String, MutableList<Pizza>>()
   
       override suspend fun orderPizza(clientID: String, pizza: Pizza): Receipt {
           if(openOrders.containsKey(clientID)) {
               openOrders[clientID]?.add(pizza)
           } else {
               openOrders[clientID] = mutableListOf(pizza)
           }
           return Receipt(3.45)
       }
   
       override fun viewOrders(clientID: String): Flow<Pizza> {
           val orders = openOrders[clientID]
           if (orders != null) {
               return flow {
                   for (order in orders) {
                       emit(order)
                       delay(1000)
                   }
               }
           }
           return flow {}
       }
   }
   ```

   服务器会为每个连接的客户端创建一个新的 `PizzaShopImpl` 实例。这通过隔离它们的状态来避免客户端之间的冲突。
   > 此实现不是线程安全的。如果同一个 `PizzaShopImpl` 实例接收到并发调用，它们可能会同时修改 `openOrders` 并损坏数据。在生产代码中，请使用线程安全结构。
   > 
   {style="warning"}
3. 在 <Path>Client.kt</Path> 文件中，使用两个不同的客户端 ID 提交多个订单：

   ```kotlin
       val pizzaShop: PizzaShop = client.withService<PizzaShop>()
   
       pizzaShop.orderPizza("AB12", Pizza("Pepperoni"))
       pizzaShop.orderPizza("AB12", Pizza("Hawaiian"))
       pizzaShop.orderPizza("AB12", Pizza("Calzone"))
   
       pizzaShop.orderPizza("CD34", Pizza("Margherita"))
       pizzaShop.orderPizza("CD34", Pizza("Sicilian"))
       pizzaShop.orderPizza("CD34", Pizza("California"))
   ```

   然后，使用 `Coroutines` 库和 `collect` 方法遍历结果：

   ```kotlin
       pizzaShop.viewOrders("AB12").collect {
           println("AB12 ordered ${it.name}")
       }
   
       pizzaShop.viewOrders("CD34").collect {
           println("CD34 ordered ${it.name}")
       }
   ```
4. 运行服务器和客户端。运行客户端时，你将看到结果以增量方式显示：

   ![Client output incrementally displaying results](tutorial_kotlin_rpc_run_client.gif){style="block" width="706" border-effect="line"}

</procedure>

创建了一个工作示例之后，现在让我们深入探讨一切是如何运作的。特别是，让我们将 Kotlin RPC 与两个主要替代方案——REST 和 gRPC 进行对比。

## RPC 与 REST {id="rpc-vs-rest"}

RPC 的概念比 REST 要早得多，[至少可以追溯到 1981 年](https://en.wikipedia.org/wiki/Remote_procedure_call)。与 REST 相比，基于 RPC 的方法不受统一接口（如 HTTP 请求类型）的约束，在代码中处理起来要简单得多，并且借助二进制消息传递可以实现更高的性能。

然而，REST 具有三大主要优势：

1. 它可以由浏览器中的 JavaScript 客户端直接使用，因此可作为单页应用程序的一部分。由于 RPC 框架依赖生成的存根和二进制消息传递，它们不太契合 JavaScript 生态系统。
2. REST 使功能何时涉及网络通信一目了然。这有助于避免 Martin Fowler 指出的[分布式对象反模式](https://martinfowler.com/articles/distributed-objects-microservices.html)。当团队在没有考虑将本地过程调用转变为远程过程调用所带来的性能和可靠性影响的情况下，将其面向对象设计拆分为两个或多个部分时，就会出现这种反模式。
3. REST API 建立在一系列约定之上，使得它们相对容易创建、记录、监控、调试和测试。有庞大的工具生态系统支持这一点。

这些权衡意味着 Kotlin RPC 最适合用于两种场景：首先是使用 [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/) 的 KMP 客户端，其次是云中协同工作的微服务之间。未来 [Kotlin/Wasm](https://kotlinlang.org/docs/wasm-overview.html) 的发展可能会使 `kotlinx.rpc` 更适用于基于浏览器的应用程序。

## Kotlin RPC 与 Google RPC {id="kotlin-rpc-vs-google-rpc"}

Google RPC 是目前软件行业中占主导地位的 RPC 技术。一种名为 Protocol Buffers (protobuf) 的标准用于通过与语言无关的接口定义语言 (IDL) 定义数据结构和消息有效负载。这些 IDL 定义可以转换为各种编程语言，并使用紧凑高效的二进制格式进行序列化。像 Quarkus 和 Micronaut 这样的微服务框架已经支持 gRPC。

Kotlin RPC 很难与 gRPC 竞争，而且这对 Kotlin 社区也没有好处。值得庆幸的是，目前没有这样做的计划。相反，其目标是让 kotlinx.rpc 与 gRPC 兼容并互操作。kotlinx.rpc 服务将能够使用 gRPC 作为其网络协议，并且 kotlinx.rpc 客户端也可以调用 gRPC 服务。`kotlinx.rpc` 将使用[其自有的 kRPC 协议](https://kotlin.github.io/kotlinx-rpc/transport.html)作为默认选项（就像我们当前的示例一样），但没有什么能阻止你选择 gRPC。

## 后续步骤 {id="next-steps"}

Kotlin RPC 将 Kotlin 生态系统扩展到了一个新方向，为创建和使用服务提供了 REST 和 GraphQL 之外的替代方案。它构建在经过验证的库和框架之上，例如 Ktor、Coroutines 和 `kotlinx-serialization`。对于寻求利用 Kotlin Multiplatform 和 Compose Multiplatform 的团队，它将为分布式消息传递提供简单高效的选择。

如果这篇介绍激发了你的兴趣，请务必查看[官方 `kotlinx.rpc` 文档](https://kotlin.github.io/kotlinx-rpc/get-started.html)和[示例](https://github.com/Kotlin/kotlinx-rpc/tree/main/samples)。

`kotlinx.rpc` 库尚处于早期阶段，因此我们鼓励你探索并分享你的反馈。可以在 [YouTrack](https://youtrack.jetbrains.com/issues/KRPC) 上提交错误和功能请求，而一般讨论则在 [Slack](https://kotlinlang.slack.com/archives/C072YJ3Q91V)（[申请访问权限](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)）中进行。