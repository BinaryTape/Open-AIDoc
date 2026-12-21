[//]: # (title: 应用程序结构)

<link-summary>
了解如何组织 Ktor 应用程序，以实现可维护性、模块化和依赖注入。
</link-summary>

<show-structure for="chapter" depth="2"/>

根据项目规模、领域复杂度和部署环境，Ktor 应用程序可以通过多种方式进行组织。尽管 Ktor 有意保持无主见（unopinionated），但仍有一些通用的模式和最佳做法有助于保持应用程序的模块化、可测试性和易扩展性。

本主题介绍了 Ktor 项目中常用的结构，并为选择和应用适合的结构提供了实用建议。

> 本文主要关注应用程序级结构。有关路由组织的更多信息，请参阅
> [路由组织](server-routing-organization.md)。
>

## 默认项目结构 {id="default-project-structure"}

当你使用 [Ktor 项目生成器](https://start.ktor.io/) 生成 Ktor 项目时，生成的项目会采用单模块结构。这种布局非常精简，旨在帮助你快速启动并运行一个可工作的 Ktor 应用程序。

```text
project/
└─ src/
   ├─ main/
   │  ├─ kotlin/
   │  │  └─ Application.kt   // 应用程序入口点
   │  └─ resources/
   │     └─ application.conf  // 应用程序配置
   └─ test/
      └─ kotlin/             // 单元测试与集成测试
├─ build.gradle.kts       // Gradle 构建文件
└─ settings.gradle.kts    // Gradle 设置文件
```

尽管该结构适合小型应用程序，但随着项目增长，它的可扩展性并不好。对于较大型的项目，建议将功能组织到逻辑软件包和模块中，如下文各节所述。

## 选择应用程序结构 {id="choosing_structure"}

选择合适的结构取决于你的服务特性：

- 小型服务通常只需几个[模块](#modular_architecture)和简单的依赖注入即可良好运作。
- 中型应用程序通常能从一致的[基于功能的结构](#feature_modules)中受益，该结构将相关的路由、服务和数据模型组合在一起。 
- 大型或重领域的系统可以采用[领域驱动方法](#ddd)，它能提供更清晰的边界，并围绕领域概念组织业务逻辑。
- [微服务架构](#microservice-oriented-structure)通常采用混合风格，其中每个服务代表一个领域切片，且内部高度模块化。

值得注意的是，这些结构并不是相互排斥的。你可以结合多种方法——例如，在领域驱动架构中使用基于功能的组织方式，或者在面向微服务的系统中应用模块化。

## 分层结构 {id="layered_structure"}

分层架构将应用程序拆分为不同的职责：配置、插件、路由、业务逻辑、持久化、领域模型和数据传输对象（DTO）。这种方法在企业级应用程序中很常见，为编写可维护的代码提供了清晰的起点。

```text
src/main/kotlin/com/example/app/
├─ config/            // 应用程序配置与环境设置
├─ plugins/           // Ktor 插件（身份验证、序列化、监控）
├─ controller/        // 路由或 API 端点
├─ service/           // 业务逻辑
├─ repository/        // 数据访问或持久化
├─ domain/            // 领域模型与聚合
└─ dto/               // 数据传输对象
```

## 模块化架构 {id="modular_architecture"}

Ktor 通过允许你定义多个应用程序模块来鼓励模块化设计。模块是一个扩展了 `Application` 的函数，用于配置应用程序的一部分：

```kotlin
fun Application.customerModule() {
    //…
}
```

每个模块都可以安装插件、配置路由、注册服务或集成基础架构组件。模块之间可以相互依赖，也可以保持完全独立，这使得该结构对于单体应用和微服务都极具灵活性。

依赖项通常在模块边界处注入：

```kotlin
fun Application.customerModule(customerService: CustomerService) {
    routing {
        customerRoutes(customerService)
    }
}
```

模块化结构有助于：

- 分离关注点并隔离功能逻辑
- 仅在需要的地方启用配置或安装插件
- 通过隔离实例化模块来提高可测试性
- 支持对微服务或插件友好的代码组织方式
- 在模块边界处引入依赖注入

一个典型的多模块结构可能如下所示：

```text
db/
├─ core/        // 数据库抽象（接口、工厂）
├─ postgres/    // Postgres 实现（JDBC、Exposed）
└─ mongo/       // MongoDB 实现

server/
├─ core/        // 共享服务器实用工具与通用模块
├─ admin/       // 面向管理员的领域与路由
└─ banking/     // 银行业务领域与路由
```

以下是 `server/banking` 模块的 <Path>build.gradle.kts</Path> 文件示例：

```kotlin
plugins {
    id("io.ktor.plugin") version "%ktor_version%"
}

dependencies {
    implementation(project(":server:core"))
    implementation(project(":db:core"))

    // 存储实现在运行时加载
    runtimeOnly(project(":db:postgres"))
    runtimeOnly(project(":db:mongo"))
}
```

在这种结构中，banking 模块不会针对任何数据库实现进行编译。它仅依赖于 `db/core`，从而将领域与基础架构细节隔离开来。

> 有关模块化分层 Ktor 服务器应用程序的完整示例，请参阅 [Ktor Chat](https://github.com/ktorio/ktor-chat) 示例项目。它演示了具有独立的领域层、应用层和基础架构层的模块化架构，以及依赖注入和路由组织方式。

## 基于功能的模块 {id="feature_modules"}

基于功能的组织方式按功能或垂直切片（vertical slice）对代码进行分组。每个功能都成为一个自包含模块，包含其路由、服务、数据传输对象（DTO）以及领域逻辑。

```text
app/
├─ customer/
│  ├─ CustomerRoutes.kt     // customer 端点的路由
│  ├─ CustomerService.kt    // customer 功能的业务逻辑
│  └─ CustomerDto.kt        // customer 功能的数据传输对象
└─ order/
   ├─ OrderRoutes.kt        // order 端点的路由
   ├─ OrderService.kt       // order 功能的业务逻辑
   └─ OrderDto.kt           // order 功能的数据传输对象
```

这种结构在中大型单体应用中具有良好的扩展性，或者在日后将各个独立功能拆分为微服务时非常方便。每个功能都可以独立迁移或进行版本控制。一个典型的功能模块可能如下所示：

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

在上述示例中，该模块并不知道 `CustomerService` 是如何创建的——它只负责接收它，从而保持了依赖关系的显式性。

## 领域驱动设计 (DDD) 方法 {id="ddd"}

领域驱动结构围绕应用程序所代表的核心业务能力来组织代码。对于具有复杂业务规则的大型项目，将领域逻辑与传输层、持久化和基础架构关注点分离开来会很有帮助：

```text
domain/
├─ customer/
│  ├─ Customer.kt           // 领域实体
│  ├─ CustomerService.kt    // 领域服务
│  ├─ CustomerRepository.kt // 领域仓库接口
├─ order/
│  ├─ Order.kt
│  ├─ OrderService.kt
│  └─ OrderRepository.kt

server/                               // Ktor 服务器应用程序（依赖于领域和基础架构）
├─ Authentication.kt                  // 作为独立服务器模块的横切关注点
├─ Customers.kt                       // Customer HTTP 路由
└─ Orders.kt                          // Order HTTP 路由
```
### 领域层 {id="domain-layer"}

领域层保持独立于 Ktor。它通过以下元素定义业务规则：

- _实体 (Entities)_ 代表可标识的领域对象：
```kotlin
data class Customer(
    val id: CustomerId,
    val contacts: List<Contact>
)
```
- _值对象 (Value objects)_ 表示不可变的概念，例如标识符或经过验证的字段：
```kotlin
@JvmInline
value class CustomerId(val value: Long)
```
- _聚合 (Aggregates)_ 将相关的实体归入同一个一致性边界内：
```kotlin
class CustomerAggregate(private val customer: Customer) {

    fun addContact(contact: Contact): Customer =
        customer.copy(contacts = customer.contacts + contact)
}
```

- _仓库 (Repositories)_ 抽象了持久化操作，并公开了用于检索或保存聚合的操作。它们的实现位于基础架构层，但接口属于领域层。
```kotlin
interface CustomerRepository {
    suspend fun find(id: CustomerId): Customer?
    suspend fun save(customer: Customer)
}
```
- _领域服务 (Domain services)_ 用于协调跨多个聚合或不自然归属于单个实体的业务逻辑。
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
- _领域事件 (Domain events)_ 代表有意义的业务变更。它们允许系统的其他部分对这些事件作出反应，而无需直接与生成它们的模块耦合。
```kotlin
interface DomainEvent

data class CustomerContactAdded(
    val id: CustomerId,
    val contact: Contact
) : DomainEvent
```
这些元素共同支持了一个充实的领域模型，同时保持与基础架构细节的分离。

### 应用与路由层 {id="application-and-routing-layer"}

你可以通过各自的路由文件或模块函数公开每个领域，并注入用于管理逻辑和状态的服务：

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

> 有关领域驱动应用程序的完整代码示例，请参阅 [Ktor DDD 示例](https://github.com/antonarhipov/ktor-ddd-example/tree/main)。

## 面向微服务的结构 {id="microservice-oriented-structure"}

Ktor 应用程序可以组织为微服务，其中每个服务都是一个可以独立部署的自包含模块。

微服务仓库通常混合采用模块化架构、用于领域隔离的 DDD 以及用于基础架构隔离的 Gradle 多模块构建。

```text
service-customer/
├─ domain/        // 领域模型与聚合
├─ repository/    // customer 服务的持久化层
├─ service/       // 业务逻辑
├─ dto/           // 数据传输对象
├─ controller/    // 路由或 API 端点
├─ plugins/       // 该服务的 Ktor 插件安装
└─ Application.kt // 服务的入口点

service-order/
├─ domain/        // 领域模型与聚合
├─ repository/    // order 服务的持久化层
├─ service/       // 业务逻辑
├─ dto/           // 数据传输对象
├─ controller/    // 路由或 API 端点
├─ plugins/       // 该服务的 Ktor 插件安装
└─ Application.kt // 服务的入口点
```

在这种结构中，每个服务都拥有一个独立的领域切片，且内部保持模块化，并与服务发现、指标监控和外部配置进行集成。

### 入口点 {id="entry-points"}

Ktor 提供了开箱即用的引擎入口点，例如：

```kotlin
io.ktor.server.cio.EngineMain
```

当使用预置的引擎 `main` 函数时，你无需定义自定义的 `main()` 方法或专门的 `Application.kt` 入口点文件。

应用程序模块可以在任何源文件中定义，并由引擎根据[配置](server-configuration-file.topic)加载。

### Modulith（模块化单体）部署 {id="modulith-deployment"}

除了完全独立的微服务之外，代表各个服务的多个 Gradle 模块也可以单独打包，但作为一个整体部署在单个 Ktor 应用程序中。这种方法通常被称为 modulith。

每个 Gradle 模块在内部保持隔离，并公开一个可通过配置加载的应用程序模块：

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