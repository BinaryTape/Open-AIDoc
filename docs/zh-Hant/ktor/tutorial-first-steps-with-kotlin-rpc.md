[//]: # (title: 開始使用 Kotlin RPC)

<show-structure for="chapter" depth="2"/>

<web-summary>
在這份完整的指南中探索 RPC 的基礎概念，並深入比較 RPC 與 REST 的差異。學習如何使用 Kotlin RPC 建立你的第一個應用程式。
</web-summary>

<link-summary>
學習如何使用 Kotlin RPC 與 Ktor 建立你的第一個應用程式。
</link-summary>

<card-summary>
學習如何使用 Kotlin RPC 與 Ktor 建立你的第一個應用程式。
</card-summary>

<tldr>
<var name="example_name" value="tutorial-kotlin-rpc-app"/>

<p>
    <b>程式碼範例</b>：
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
<b>使用的外掛程式</b>：<Links href="server-routing.md" summary="Routing 是在伺服器應用程式中處理傳入請求的核心外掛程式。">Routing</Links>、
<a href="https://kotlinlang.org/api/kotlinx.serialization/">kotlinx.serialization</a>、
<a href="https://kotlin.github.io/kotlinx-rpc/get-started.html">kotlinx.rpc</a>
</p>
</tldr>

Kotlin RPC（遠端程序呼叫）建構在成熟穩固的基礎之上，並執行於 [`kotlinx.rpc`](https://kotlin.github.io/kotlinx-rpc/get-started.html) 程式庫。

`kotlinx.rpc` 程式庫可讓您使用常規的 Kotlin 語言結構跨越網路邊界進行程序呼叫。因此，它提供了 REST 和 Google RPC (gRPC) 之外的另一種選擇。

在本文中，您將學習 Kotlin RPC 的核心概念並建置一個簡單的應用程式。之後，您就可以在自己的專案中評估並使用該程式庫。

## 先決條件 {id="prerequisites"}

本教學假設您對 Kotlin 程式設計已有基本了解。如果您剛接觸 Kotlin，建議先閱讀一些[入門資料](https://kotlinlang.org/docs/getting-started.html)。

為了獲得最佳體驗，我們建議使用 [IntelliJ IDEA Ultimate](https://www.jetbrains.com/idea/download) 作為您的整合開發環境 (IDE)，因為它提供了全面的支援與工具來提升您的生產力。

## 什麼是 RPC？ {id="what-is-rpc"}

### 本機程序呼叫 vs. 遠端程序呼叫 {id="local-vs-remote"}

程序呼叫是任何程式語言中的基本概念。嚴格來說，它們屬於本機程序呼叫，因為它們一律發生在同一個程式內部。

遠端程序呼叫是指將函式呼叫與參數以某種方式透過網路傳輸，使實作能在獨立的虛擬機或可執行檔中執行。傳回值則循相反路徑回到發起呼叫的電腦。

最直覺的理解方式是將發起呼叫的電腦視為用戶端，將包含實作的電腦視為伺服器。然而情況並不一定如此。RPC 呼叫可以在對等式架構（peer architecture）中雙向進行。為了讓本教學保持簡單，您可以假設採用的是用戶端／伺服器部署方式。

### RPC 架構基礎 {id="rpc-framework-fundamentals"}

任何 RPC 架構都必須提供特定的基本要素。在傳統 IT 基礎結構中實作遠端程序呼叫時，這些是不可或缺的。雖然術語可能有所不同、職責劃分的方式也可能不一樣，但每個 RPC 架構都必須提供：

1. 宣告將被遠端叫用的程序的方法。在物件導向程式設計中，介面是合理的選擇。這可以是目前語言所提供的介面結構，也可以是某種語言中立的標準，例如 [W3C 所使用的 Web IDL](https://webidl.spec.whatwg.org/)。
2. 指定參數與傳回型別所使用之型別的方法。同樣地，您可以使用語言中立的標準；然而，在目前語言中直接標註標準資料型別宣告可能會更簡單。
3. 被稱為*用戶端虛設常式（client stubs）*的幫助程式類別，用於將程序叫用轉換為可透過網路傳送的格式，並解包傳回的結果值。這些虛設常式可以在編譯過程中建立，也可以在執行階段動態產生。
4. 一個底層的 *RPC Runtime*，用於管理幫助程式類別並監控遠端程序呼叫的生命週期。在伺服器端，該執行階段需要內嵌在某種伺服器中，以便持續處理傳入的請求。
5. 需要選擇（或定義）協定來表示被呼叫的程序、序列化傳送的資料，並在網路中傳輸資訊。過去有些技術從頭定義了新協定（如 CORBA 中的 IIOP），而另一些技術則側重於重複使用現有協定（如 SOAP 中的 HTTP POST）。

### 封集 (Marshaling) vs. 序列化 (Serialization) {id="marshaling-vs-serialization"}

在 RPC 架構中，我們常提到*封集 (marshaling)* 與*解封集 (unmarshaling)*。這是將要透過網路傳送的資訊進行打包與解包的過程。它可以被視為序列化的超集。在封集過程中，您不僅要序列化物件，還需要打包有關被呼叫程序以及該呼叫發生之上下文的資訊。

在介紹了 RPC 的核心概念之後，讓我們透過建置一個範例應用程式，來看看這些概念如何應用於 `kotlinx.rpc`。

## 哈囉，kotlinx.rpc {id="hello-kotlinx-rpc"}

您現在將建立一個透過網路訂購披薩的應用程式。為了讓程式碼盡可能保持簡單，您將使用基於主控台的用戶端。

### 建立專案 {id="create-project"}

首先，您將建立一個同時包含用戶端與伺服器端實作的專案。

在較複雜的應用程式中，最佳實務是為用戶端與伺服器使用各自獨立的模組。然而在本教學中，為了求簡潔，您將對兩者使用單一模組。

<procedure id="create-project-procedure">

1. 啟動 [IntelliJ IDEA](https://www.jetbrains.com/idea/download/)。
2. <p>
       在歡迎畫面上，點擊 <control>New Project</control>。
   </p>
   <p>
       或者，從主選單中選取 <ui-path>File | New | Project</ui-path>。
   </p>
3. 在 **Name** 欄位中，輸入 <Path>KotlinRpcPizzaApp</Path> 作為專案名稱。

   ![IntelliJ New Kotlin Project 視窗](tutorial_kotlin_rpc_intellij_project.png){style="block" width="706" border-effect="rounded"}
4. 保留其餘預設設定，然後點擊 **Create**。

</procedure>

通常情況下，您會立即設定專案的組建檔案。不過，這屬於實作細節，並不會增進您對該技術的理解，因此我們將在最後再回到這個步驟。

### 新增共享型別 {id="shared-types"}

任何 RPC 專案的核心都是定義遠端呼叫程序的介面，以及在這些程序定義中使用的型別。

在多模組專案中，這些型別需要被共享。然而在這個範例中，並不需要額外進行共享設定的步驟。

<procedure id="shared-types-procedure">

1. 導覽至 <Path>src/main/kotlin</Path> 資料夾，並建立名為 <Path>model</Path> 的新子套件。
2. 在 <Path>model</Path> 套件內，建立一個新的 <Path>PizzaShop.kt</Path> 檔案，並填入以下實作：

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

   該介面需要帶有來自 `kotlinx.rpc` 程式庫的 `@Rpc` 註解。

   由於您使用 [`kotlinx.serialization`](https://github.com/Kotlin/kotlinx.serialization) 來協助透過網路傳輸資訊，因此參數中使用的型別必須標記為 `Serializable` 註解。

</procedure>

### 實作用戶端 {id="client-implementation"}

<procedure id="client-impl-procedure">

1. 導覽至 <Path>src/main/kotlin</Path> 並建立新的 <Path>Client.kt</Path> 檔案。
2. 開啟 <Path>Client.kt</Path> 並加入以下實作：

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

透過上述程式碼，您已準備並執行了一次 RPC 呼叫。

`kotlinx.rpc` 程式庫使用 [Ktor 用戶端](client-create-new-application.topic) 在用戶端裝載其執行階段。該執行階段並未與 Ktor 強耦合，也可以選擇其他方案，但這有助於重複使用，並讓 `kotlinx.rpc` 能夠輕鬆整合至現有的 Kotlin Multiplatform 應用程式中。

Ktor 用戶端與 Kotlin RPC 都是圍繞著協同程式建構的，因此您使用 `runBlocking {}` 區塊來建立初始協同程式，並在其中執行用戶端的其餘部分：

```kotlin
fun main() = runBlocking {
}
```

> 請注意，`runBlocking {}` 是專為探針程式（spikes）和測試設計的，不建議在正式環境程式碼中使用。
>
{style="tip"}

接著，您以標準方式建立 Ktor 用戶端的執行個體。`kotlinx.rpc` 使用 [WebSockets](client-websockets.topic) 外掛程式來傳輸資訊。您可以透過呼叫 `installKrpc()` 函式來確保該外掛程式已載入：

```kotlin
val ktorClient = HttpClient {
    installKrpc {
        serialization { json() }
    }
}
```

建立 Ktor 用戶端後，您接著建立一個 `KtorRpcClient` 物件來叫用遠端程序。您可以設定伺服器的位置以及用於傳輸資訊的機制：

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

此時，標準設定已完成，您可以開始使用特定於問題領域的功能。您可以使用該用戶端建立實作 `PizzaShop` 介面方法的用戶端代理物件：

```kotlin
val pizzaShop: PizzaShop = client.withService<PizzaShop>()
```

接著，您就可以進行遠端程序呼叫並使用結果：

```kotlin
val receipt = pizzaShop.orderPizza(Pizza("Pepperoni"))
println("Your pizza cost ${receipt.amount}")
```

在這個步驟中，底層處理了大量工作。呼叫的詳細資訊及所有參數都被轉換為訊息，透過網路發送，隨後接收傳回值並進行解碼。

最後，關閉用戶端：

```kotlin
ktorClient.close()
```

### 實作伺服器 {id="server-implementation"}

伺服器端的實作分為兩部分。首先，建立介面的實作，然後將其裝載在伺服器中。

<procedure id="create-interface">

1. 導覽至 <Path>src/main/kotlin</Path> 並建立新的 <Path>Server.kt</Path> 檔案。
2. 開啟 <Path>Server.kt</Path> 並加入以下介面實作：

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

   雖然這不是一個功能完備的實作，但足以讓我們的展示範例順利運作。

   實作的第二部分建置在 Ktor 之上。
3. 將以下程式碼新增至同一個檔案中：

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

   具體細節分解如下：

   首先，您使用 Netty 建立 Ktor 伺服器執行個體，並指定用於設定的擴充方法：

   ```kotlin
   embeddedServer(Netty, port = 8080) {
       module()
       println("Server running")
   }.start(wait = true)
   ```

   然後，您宣告一個擴充 Ktor `Application` 型別的設定函式。這會安裝 `kotlinx.rpc` 外掛程式並宣告一或多個路由：

   ```kotlin
   fun Application.module() {
       install(Krpc)
   
       routing {
       }
   }
   ```

   在 routing 區塊內部，您使用 Ktor Routing DSL 的 `kotlinx.rpc` 擴充套件來宣告端點。如同在用戶端一樣，您指定了 URL 並設定序列化。但在這個案例中，我們的實作將在該 URL 監聽傳入的請求：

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

   您使用 `registerService {}` 將介面的實作提供給 RPC 執行階段。

</procedure>

### 新增相依性 {id="add-dependencies"}

現在您已經擁有了執行應用程式所需的所有程式碼，但目前它甚至無法編譯。

雖然您可以搭配 [`kotlinx.rpc`](https://kotlin.github.io/kotlinx-rpc/get-started.html) 外掛程式使用 Ktor 專案產生器，但您也可以手動設定組建檔案：

<procedure id="configure-build-files">

1. 開啟或建立 <Path>gradle/libs.versions.toml</Path> 檔案，並定義 Kotlin、`kotlinx.rpc` 和 Logback 的版本，以及程式庫與外掛程式的別名：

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

   Gradle 會自動在您的組建檔案中透過 `libs` 提供這些別名。
2. 開啟 <Path>settings.gradle.kts</Path> 檔案並匯入 Ktor 版本目錄：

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

   該目錄透過 `ktorLibs` 提供 Ktor 外掛程式與相依性別名。目錄座標中的版本決定了這些別名所使用的 Ktor 版本。
3. 在 <Path>build.gradle.kts</Path> 檔案中，新增以下外掛程式：

   ```kotlin
   plugins {
       alias(libs.plugins.kotlin.jvm)
       alias(libs.plugins.kotlin.serialization)
       alias(ktorLibs.plugins.ktor)
       alias(libs.plugins.kotlinx.rpc)
   }
   ```

   * `kotlinx.serialization` 外掛程式是用於產生將 Kotlin 物件轉換為 JSON 的幫助程式型別所必需的。請記住，`kotlinx.serialization` 完全不使用反射。
   * Ktor 外掛程式用於建置 fat JAR，將應用程式與其所有相依性打包在一起。
   * 需要 RPC 外掛程式來為用戶端產生虛設常式。
4. 新增以下相依性：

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

   這會新增 Ktor 用戶端與伺服器、`kotlinx.rpc` 執行階段的用戶端與伺服器部分，以及用於整合 `kotlinx.rpc` 和 `kotlinx-serialization` 的程式庫。

   至此，您現在可以執行專案並開始發起 RPC 呼叫。

</procedure>

### 執行應用程式 {id="run-application"}

若要執行應用程式，請依照以下步驟操作：

<procedure id="run-app-procedure">

1. 導覽至 <Path>Server.kt</Path> 檔案。
2. 在 IntelliJ IDEA 中，點擊 `main()` 函式旁邊的執行按鈕
   (![IntelliJ IDEA 執行圖示](intellij_idea_gutter_icon.svg){style="inline" height="16" width="16"})
   以啟動應用程式。

   您應該會在 **Run** 工具面板中看到輸出：

   ![在 IntelliJ IDEA 中執行伺服器的輸出](tutorial_kotlin_rpc_run_server.png){style="block" width="706" border-effect="line"}
3. 導覽至 <Path>Client.kt</Path> 檔案並執行應用程式。您應該會在主控台中看到以下輸出：

   ```shell
   Your pizza cost 7.89

   Process finished with exit code 0
   ```

</procedure>

## 擴充範例 {id="extend-the-example"}

最後，您可以提高範例應用程式的複雜度，為未來的開發打下堅實的基礎。

<procedure id="extend-server">

1. 在 <Path>PizzaShop.kt</Path> 檔案中，透過包含用戶端 ID 來擴充 `orderPizza` 方法，並新增一個 `viewOrders()` 方法來傳回指定用戶端的所有待處理訂單：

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

   您可以藉由傳回 `Flow` 而非 `List` 或 `Set` 來利用協同程式庫的優勢。這將允許您以一次一筆披薩訂單的方式將資訊串流傳輸至用戶端。
2. 導覽至 <Path>Server.kt</Path> 檔案，並透過將目前訂單儲存在清單映射（map of lists）中來實作此功能：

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

   伺服器會為每個連線的用戶端建立一個新的 `PizzaShopImpl` 執行個體。透過隔離各自的狀態，可避免用戶端之間的衝突。
   > 此實作並非執行緒安全（thread-safe）。如果同一個 `PizzaShopImpl` 執行個體接收到並行呼叫，它們可能會同時修改 `openOrders` 並造成資料損毀。在正式環境的程式碼中，請使用安全執行緒結構。
   > 
   {style="warning"}
3. 在 <Path>Client.kt</Path> 檔案中，使用兩個不同的用戶端 ID 提交多筆訂單：

   ```kotlin
       val pizzaShop: PizzaShop = client.withService<PizzaShop>()
   
       pizzaShop.orderPizza("AB12", Pizza("Pepperoni"))
       pizzaShop.orderPizza("AB12", Pizza("Hawaiian"))
       pizzaShop.orderPizza("AB12", Pizza("Calzone"))
   
       pizzaShop.orderPizza("CD34", Pizza("Margherita"))
       pizzaShop.orderPizza("CD34", Pizza("Sicilian"))
       pizzaShop.orderPizza("CD34", Pizza("California"))
   ```

   接著，使用 `Coroutines` 程式庫和 `collect` 方法對結果進行反覆運算：

   ```kotlin
       pizzaShop.viewOrders("AB12").collect {
           println("AB12 ordered ${it.name}")
       }
   
       pizzaShop.viewOrders("CD34").collect {
           println("CD34 ordered ${it.name}")
       }
   ```
4. 執行伺服器與用戶端。當您執行用戶端時，將會看到結果逐步顯示：

   ![用戶端輸出逐步顯示結果](tutorial_kotlin_rpc_run_client.gif){style="block" width="706" border-effect="line"}

</procedure>

建立好可運作的範例之後，現在讓我們更深入探討所有機制的運作方式。特別是讓我們將 Kotlin RPC 與兩大主流替代方案——REST 和 gRPC 進行比較與對比。

## RPC vs. REST {id="rpc-vs-rest"}

RPC 的概念比 REST 早得多，[至少可以追溯至 1981 年](https://en.wikipedia.org/wiki/Remote_procedure_call)。與 REST 相比，基於 RPC 的方法不受限於統一介面（例如 HTTP 請求類型），在程式碼中使用起來簡單許多，且得益於二進制傳訊，效能通常更佳。

然而，REST 具備三大主要優勢：

1. 它可直接被瀏覽器中的 JavaScript 用戶端使用，因此能作為單頁應用程式的一部分。由於 RPC 架構依賴產生的虛設常式和二進制傳訊，因此不太容易融入 JavaScript 生態系統。
2. REST 讓一個功能何時涉及網路傳輸變得一目了然。這有助於避免 Martin Fowler 所指出的[分散式物件反模式 (distributed objects antipattern)](https://martinfowler.com/articles/distributed-objects-microservices.html)。當團隊將其物件導向設計拆分為兩個或多個部分，卻未考慮將本機程序呼叫轉變為遠端呼叫對效能與可靠性造成的影響時，就會發生此情況。
3. REST API 建構在一系列慣例之上，這使得它們相對容易建立、編寫文件、監控、偵錯和測試。並且有龐大的工具生態系統來支援這一切。

這些取捨意味著 Kotlin RPC 最適合用於兩種情境：第一，在採用 [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/) 的 KMP 用戶端中；第二，在雲端中協作的微服務之間。未來在 [Kotlin/Wasm](https://kotlinlang.org/docs/wasm-overview.html) 上的發展，可能會使 `kotlinx.rpc` 更適用於基於瀏覽器的應用程式。

## Kotlin RPC vs. Google RPC {id="kotlin-rpc-vs-google-rpc"}

Google RPC 是目前軟體產業中最主流的 RPC 技術。它使用名為 Protocol Buffers (protobuf) 的標準，透過語言中立的介面定義語言 (IDL) 來定義資料結構與訊息承載（payloads）。這些 IDL 定義可以轉換成多種程式語言，並使用緊湊且高效的二進制格式進行序列化。諸如 Quarkus 和 Micronaut 等微服務架構已經支援 gRPC。

對 Kotlin RPC 來說，要與 gRPC 競爭是困難的，而且這對 Kotlin 社群也沒有任何好處。慶幸的是，團隊並沒有這個打算。相反地，其目標是讓 kotlinx.rpc 與 gRPC 相容並具備互通性。未來將可實現讓 kotlinx.rpc 服務使用 gRPC 作為其網路通訊協定，以及讓 kotlinx.rpc 用戶端呼叫 gRPC 服務。`kotlinx.rpc` 將使用[其自有的 kRPC 協定](https://kotlin.github.io/kotlinx-rpc/transport.html)作為預設選項（正如我們目前範例中的情況），但完全不排除您改為選擇 gRPC。

## 後續步驟 {id="next-steps"}

Kotlin RPC 將 Kotlin 生態系統拓展到新的方向，為建立與取用服務提供了 REST 和 GraphQL 之外的替代方案。它建置在經過驗證的程式庫與架構之上，例如 Ktor、Coroutines 以及 `kotlinx-serialization`。對於尋求利用 Kotlin Multiplatform 和 Compose Multiplatform 的團隊來說，它將為分散式傳訊提供一個簡單且高效的選項。

如果這個簡介激起了您的興趣，請務必查看 [官方 `kotlinx.rpc` 文件](https://kotlin.github.io/kotlinx-rpc/get-started.html) 與 [範例](https://github.com/Kotlin/kotlinx-rpc/tree/main/samples)。

`kotlinx.rpc` 程式庫目前處於初期階段，因此我們鼓勵您探索它並分享您的回饋。錯誤與功能請求可以在 [YouTrack](https://youtrack.jetbrains.com/issues/KRPC) 上提出，一般討論則在 [Slack](https://kotlinlang.slack.com/archives/C072YJ3Q91V) 上進行（[申請存取權限](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)）。