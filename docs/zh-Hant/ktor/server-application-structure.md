[//]: # (title: 應用程式結構)

<link-summary>
了解如何組織您的 Ktor 應用程式，以實現可維護性、模組化和相依注入。
</link-summary>

<show-structure for="chapter" depth="2"/>

Ktor 應用程式可以根據專案規模、領域複雜度以及部署環境，採用多種方式進行組織。雖然 Ktor 本身刻意保持靈活且不預設立場，但仍有一些常見的模式與最佳實務，有助於保持您的應用程式模組化、易於測試且便於擴充。

本主題介紹了 Ktor 專案中使用的常見結構，並為選擇與套用合適的結構提供實用建議。

> 本頁重點在於應用程式層級的結構。如需有關組織路由的更多資訊，請參閱
> [路由組織](server-routing-organization.md)。
>

## 預設專案結構 {id="default-project-structure"}

當您使用 [Ktor 專案產生器](https://start.ktor.io/) 建立 Ktor 專案時，產生的專案會使用單模組結構。此版面配置非常簡潔，旨在讓您快速啟動並執行一個運作正常的 Ktor 應用程式。

```text
project/
└─ src/
   ├─ main/
   │  ├─ kotlin/
   │  │  └─ Application.kt   // 應用程式入口點
   │  └─ resources/
   │     └─ application.conf  // 應用程式設定
   └─ test/
      └─ kotlin/             // 單元測試與整合測試
├─ build.gradle.kts       // Gradle 建置檔案
└─ settings.gradle.kts    // Gradle 設定檔
```

儘管這種結構適合小型應用程式，但隨著專案規模增長，其擴展性並不理想。對於較大型的專案，建議將功能組織到邏輯套件和模組中，如下列章節所述。

## 選擇應用程式結構 {id="choosing_structure"}

選擇正確的結構取決於您服務的特性：

- 小型服務通常只需少數幾個[模組](#modular_architecture)與簡單的相依注入即可良好運作。
- 中型應用程式通常受益於一致的[以功能為基礎的結構](#feature_modules)，將相關的路由、服務和資料模型分組在一起。
- 大型或領域複雜的系統可以採用[領域驅動設計方法](#ddd)，它提供了更清晰的邊界，並圍繞領域概念組織業務邏輯。
- [微服務架構](#microservice-oriented-structure)通常使用混合風格，其中每個服務代表一個領域切片，且在內部具備模組化特性。

值得注意的是，這些結構並非相互排斥。您可以結合多種方法——例如，在領域驅動架構中使用以功能為基礎的組織方式，或者在導向微服務的系統中套用模組化。

## 分層結構 {id="layered_structure"}

分層架構將您的應用程式劃分為不同的職責：設定、外掛程式、路由、業務邏輯、持續性、領域模型和資料傳輸物件（DTO）。這種方法在企業級應用程式中很常見，為編寫可維護的程式碼提供了一個清晰的起點。

```text
src/main/kotlin/com/example/app/
├─ config/            // 應用程式設定與環境設定
├─ plugins/           // Ktor 外掛程式（身份驗證、序列化、監控）
├─ controller/        // 路由或 API 端點
├─ service/           // 業務邏輯
├─ repository/        // 資料存取或持續性
├─ domain/            // 領域模型與聚合
└─ dto/               // 資料傳輸物件
```

## 模組化架構 {id="modular_architecture"}

Ktor 透過允許您定義多個應用程式模組來鼓勵模組化設計。模組是一個擴充 `Application` 的函式，用來設定應用程式的一部分：

```kotlin
fun Application.customerModule() {
    //…
}
```

每個模組都可以安裝外掛程式、設定路由、註冊服務或整合基礎架構元件。模組之間可以相互依賴，也可以保持完全獨立，這使得此結構對於單體架構和微服務都非常靈活。

相依項通常在模組邊界處注入：

```kotlin
fun Application.customerModule(customerService: CustomerService) {
    routing {
        customerRoutes(customerService)
    }
}
```

模組化結構有助於您：

- 關注點分離並隔離功能邏輯
- 僅在需要的地方啟用設定或安裝外掛程式
- 透過單獨具現化模組來提高可測試性
- 支援對微服務友善或對外掛程式友善的程式碼組織方式
- 在模組邊界處引入相依注入

典型的多模組結構可能如下所示：

```text
db/
├─ core/        // 資料庫抽象（介面、工廠）
├─ postgres/    // Postgres 實作（JDBC, exposed）
└─ mongo/       // MongoDB 實作

server/
├─ core/        // 共用的伺服器公用程式與通用模組
├─ admin/       // 面向管理員的領域與路由
└─ banking/     // 銀行領域與路由
```

以下是 `server/banking` 模組的範例 <Path>build.gradle.kts</Path> 檔案：

```kotlin
plugins {
    id("io.ktor.plugin") version "%ktor_version%"
}

dependencies {
    implementation(project(":server:core"))
    implementation(project(":db:core"))

    // 儲存實作會在執行階段載入
    runtimeOnly(project(":db:postgres"))
    runtimeOnly(project(":db:mongo"))
}
```

在此結構中，banking 模組不會針對任何資料庫實作進行編譯。它僅依賴 `db/core`，從而將領域與基礎結構細節分開。

> 如需模組化、分層 Ktor 伺服器應用程式的完整範例，請參閱 [Ktor Chat](https://github.com/ktorio/ktor-chat) 範例專案。它展示了具有獨立領域層、應用程式層和基礎架構層的模組化架構，以及相依注入和路由組織。

## 以功能為基礎的模組 {id="feature_modules"}

以功能為基礎的組織方式按功能或垂直切片對程式碼進行分組。每個功能都成為一個獨立的模組，包含其路由、服務、資料傳輸物件（DTO）和領域邏輯。

```text
app/
├─ customer/
│  ├─ CustomerRoutes.kt     // 客戶端點的路由
│  ├─ CustomerService.kt    // 客戶功能的業務邏輯
│  └─ CustomerDto.kt        // 客戶功能的資料傳輸物件
└─ order/
   ├─ OrderRoutes.kt        // 訂單端點的路由
   ├─ OrderService.kt       // 訂單功能的業務邏輯
   └─ OrderDto.kt           // 訂單功能的資料傳輸物件
```

這種結構在中型到大型單體架構中具有良好的擴展性，也適合日後將個別功能拆分為微服務。每個功能都可以單獨遷移或設定版本。一個典型的功能模組可能如下所示：

```kotlin
fun Application.customerModule(service: CustomerService) {
    routing {
        route("/customer") {
            get("/{id}") { 
                call.respond(service.get(call.parameters["id"]!!)) 
            }
            post {
                val dto = call.receive<CustomerDto>()
                call.respond(service.create(dto))
            }
        }
    }
}
```

在上述範例中，該模組不知道 `CustomerService` 是如何建立的——它只是接收它，這使得相依性保持明確。

## 領域驅動設計 (DDD) 方法 {id="ddd"}

領域驅動結構圍繞其代表的核心業務能力來組織您的應用程式。對於具有複雜業務規則的大型專案，將領域邏輯與傳輸、持續性和基礎架構關注點分離會很有幫助：

```text
domain/
├─ customer/
│  ├─ Customer.kt           // 領域實體
│  ├─ CustomerService.kt    // 領域服務
│  ├─ CustomerRepository.kt // 領域儲存庫介面
├─ order/
│  ├─ Order.kt
│  ├─ OrderService.kt
│  └─ OrderRepository.kt

server/                               // Ktor 伺服器應用程式（依賴領域與基礎架構）
├─ Authentication.kt                  // 作為獨立伺服器模組的橫切關注點
├─ Customers.kt                       // 客戶 HTTP 路由
└─ Orders.kt                          // 訂單 HTTP 路由
```
### 領域層 {id="domain-layer"}

領域層保持獨立於 Ktor。它透過以下元素定義業務規則：

- _實體 (Entities)_ 代表具備唯一識別性的領域物件：
```kotlin
data class Customer(
    val id: CustomerId,
    val contacts: List<Contact>
)
```
- _值物件 (Value objects)_ 表示不可變的概念，例如識別碼或經驗證的欄位：
```kotlin
@JvmInline
value class CustomerId(val value: Long)
```
- _聚合 (Aggregates)_ 將相關實體歸納在單一一致性邊界下：
```kotlin
class CustomerAggregate(private val customer: Customer) {

    fun addContact(contact: Contact): Customer =
        customer.copy(contacts = customer.contacts + contact)
}
```

- _儲存庫 (Repositories)_ 抽象化持續性，並公開檢索或儲存聚合的操作。它們的實作位於基礎架構層，但介面屬於領域層。
```kotlin
interface CustomerRepository {
    suspend fun find(id: CustomerId): Customer?
    suspend fun save(customer: Customer)
}
```
- _領域服務 (Domain services)_ 協調跨越多個聚合或不自然屬於單一實體的業務邏輯。
```kotlin
class CustomerService(
    private val repository: CustomerRepository,
    private val events: EventPublisher
) {
    suspend fun addContact(id: CustomerId, contact: Contact): Customer? {
        val customer = repository.find(id) ?: return null
        val updated = CustomerAggregate(customer).addContact(contact)
        repository.save(updated)
        events.publish(CustomerContactAdded(id, contact))
        return updated
    }
}
```
- _領域事件 (Domain events)_ 代表有意義的業務變更。它們允許系統的其他部分對這些事件做出反應，而無需直接與產生事件的服務偶合。
```kotlin
interface DomainEvent

data class CustomerContactAdded(
    val id: CustomerId,
    val contact: Contact
) : DomainEvent
```
這些元素共同支援豐富的領域模型，同時將基礎架構細節分開。

### 應用程式與路由層 {id="application-and-routing-layer"}

您可以透過各自的路由檔案或模組函式公開每個領域，並注入管理邏輯與狀態的服務：

```kotlin
// server/CustomerRoutes.kt
fun Application.customerRoutes(service: CustomerService) {
    route("/customers") {
        post("/{id}/contacts") {
            val id = call.parameters["id"]!!.toLong()
            val contact = call.receive<Contact>()
            val updated = service.addContact(CustomerId(id), contact)
            call.respond(updated ?: HttpStatusCode.NotFound)
        }

        get("/{id}") {
            val id = call.parameters["id"]!!.toLong()
            val customer = service.findById(CustomerId(id))
            call.respond(customer ?: HttpStatusCode.NotFound)
        }
    }
}
```

```kotlin
// Application.kt
fun Application.module() {
    val customerRepository: CustomerRepository = ExposedCustomerRepository()
    val eventPublisher: EventPublisher = EventPublisherImpl()

    val customerService = CustomerService(customerRepository, eventPublisher)

    routing {
        customerRoutes(customerService)
    }
}
```

> 如需領域驅動應用程式的完整程式碼範例，請參閱 [Ktor DDD 範例](https://github.com/antonarhipov/ktor-ddd-example/tree/main)。

## 微服務導向結構 {id="microservice-oriented-structure"}

Ktor 應用程式可以組織為微服務，其中每個服務都是一個自包含的模組，可以獨立部署。

微服務儲存庫通常結合使用模組化架構、用於領域隔離的 DDD，以及用於基礎架構隔離的 Gradle 多模組建置。

```text
service-customer/
├─ domain/        // 領域模型與聚合
├─ repository/    // 客戶服務的持續性層
├─ service/       // 業務邏輯
├─ dto/           // 資料傳輸物件
├─ controller/    // 路由或 API 端點
├─ plugins/       // 此服務的 Ktor 外掛程式安裝
└─ Application.kt // 服務的入口點

service-order/
├─ domain/        // 領域模型與聚合
├─ repository/    // 訂單服務的持續性層
├─ service/       // 業務邏輯
├─ dto/           // 資料傳輸物件
├─ controller/    // 路由或 API 端點
├─ plugins/       // 此服務的 Ktor 外掛程式安裝
└─ Application.kt // 服務的入口點
```

在此結構中，每個服務都擁有隔離的領域切片並在內部保持模組化，與服務探索、指標和外部設定進行整合。

### 入口點 {id="entry-points"}

Ktor 提供了現成的引擎入口點，例如：

```kotlin
io.ktor.server.cio.EngineMain
```

使用預先封裝的引擎 `main` 函式時，您不需要定義自訂的 `main()` 方法或專門的 `Application.kt` 入口點檔案。

應用程式模組可以在任何原始碼檔案中定義，並由引擎根據[設定](server-configuration-file.topic)載入。

### 模組化單體架構 (Modulith) 部署 {id="modulith-deployment"}

代表服務的多個 Gradle 模組可以獨立封裝，但一起部署在單個 Ktor 應用程式中，而不是採用完全獨立的微服務。這種方法通常稱為模組化單體架構 (Modulith)。

每個 Gradle 模組在內部保持隔離，並公開一個可透過設定載入的應用程式模組：

```yaml
# application.yaml

ktor:
  deployment:
    port: 8080

  application:
    modules:
      - com.example.customer.customerModule
      - com.example.order.orderModule
```