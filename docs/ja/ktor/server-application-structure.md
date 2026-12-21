[//]: # (title: アプリケーション構造)

<link-summary>
保守性、モジュール性、依存性注入のためにKtorアプリケーションを整理・構成する方法を学びます。
</link-summary>

<show-structure for="chapter" depth="2"/>

Ktorアプリケーションは、プロジェクトの規模、ドメインの複雑さ、デプロイ環境に応じて、いくつかの方法で構成できます。Ktorは意図的に特定の設計方針を強制しない（unopinionatedな）設計になっていますが、アプリケーションをモジュール化し、テスト可能で、拡張しやすい状態に保つための一般的なパターンやベストプラクティスが存在します。

このトピックでは、Ktorプロジェクトで使用される一般的な構造について説明し、適切な構造を選択して適用するための実践的な推奨事項を提供します。

> このページでは、アプリケーションレベルの構造に焦点を当てています。ルートの構造化の詳細については、[Routing organization](server-routing-organization.md)を参照してください。
>

## デフォルトのプロジェクト構造 {id="default-project-structure"}

[Ktorプロジェクトジェネレーター](https://start.ktor.io/)を使用してKtorプロジェクトを生成すると、生成されたプロジェクトは単一モジュール構造を使用します。このレイアウトは最小限であり、動作するKtorアプリケーションを迅速に立ち上げて実行することを目的としています。

```text
project/
└─ src/
   ├─ main/
   │  ├─ kotlin/
   │  │  └─ Application.kt   // アプリケーションのエントリーポイント
   │  └─ resources/
   │     └─ application.conf  // アプリケーション設定
   └─ test/
      └─ kotlin/             // 単体テストおよび統合テスト
├─ build.gradle.kts       // Gradleビルドファイル
└─ settings.gradle.kts    // Gradle設定ファイル
```

小規模なアプリケーションには適していますが、この構造はプロジェクトが成長するにつれてスケールしにくくなります。より大規模なプロジェクトの場合は、以降のセクションで説明するように、機能を論理的なパッケージやモジュールに整理することをお勧めします。

## アプリケーション構造の選択 {id="choosing_structure"}

適切な構造の選択は、サービスの特性によって異なります。

- 小規模なサービスは、多くの場合、わずかな[モジュール](#modular_architecture)とシンプルな依存性注入だけでうまく機能します。
- 中規模のアプリケーションは通常、関連するルート、サービス、データモデルをまとめる一貫した[機能ベースの構造](#feature_modules)の恩恵を受けます。
- 大規模またはドメインが複雑なシステムでは、境界をより明確にし、ドメインの概念を中心にビジネスロジックを整理する[ドメイン駆動アプローチ](#ddd)を採用できます。
- [マイクロサービスアーキテクチャ](#microservice-oriented-structure)は通常、各サービスがドメインスライスを表し、内部的にモジュール化されているハイブリッドスタイルを使用します。

これらの構造は排他的ではない点に注意してください。複数のアプローチを組み合わせることも可能です。例えば、ドメイン駆動アーキテクチャ内で機能ベースの編成を使用したり、マイクロサービス指向のシステムでモジュール性を適用したりできます。

## レイヤード構造 {id="layered_structure"}

レイヤードアーキテクチャ（階層化アーキテクチャ）は、アプリケーションを明確な責務に分割します：設定、プラグイン、ルート、ビジネスロジック、永続化、ドメインモデル、およびデータ転送オブジェクト（DTO）。このアプローチはエンタープライズアプリケーションで一般的であり、保守性の高いコードを作成するための明確な出発点となります。

```text
src/main/kotlin/com/example/app/
├─ config/            // アプリケーション設定と環境のセットアップ
├─ plugins/           // Ktorプラグイン（認証、シリアライズ、モニタリング）
├─ controller/        // ルートまたはAPIエンドポイント
├─ service/           // ビジネスロジック
├─ repository/        // データアクセスまたは永続化
├─ domain/            // ドメインモデルおよび集約
└─ dto/               // データ転送オブジェクト
```

## モジュラーアーキテクチャ {id="modular_architecture"}

Ktorは、複数のアプリケーションモジュールを定義できるようにすることで、モジュラー設計を促進します。モジュールとは、アプリケーションの一部を設定する`Application`の拡張関数です。

```kotlin
fun Application.customerModule() {
    //…
}
```

各モジュールは、プラグインのインストール、ルートの設定、サービスの登録、またはインフラストラクチャコンポーネントの統合を行うことができます。モジュール同士は互いに依存することも、完全に独立した状態を維持することもできるため、この構造はモノリスとマイクロサービスの両方に対して柔軟です。

依存関係は通常、モジュールの境界で注入されます。

```kotlin
fun Application.customerModule(customerService: CustomerService) {
    routing {
        customerRoutes(customerService)
    }
}
```

モジュラー構造には以下のような利点があります。

- 関心の分離と機能ロジックの分離
- 必要な場所でのみ設定やプラグインのインストールを有効化
- モジュールを単独でインスタンス化することによるテスト容易性の向上
- マイクロサービスやプラグインに適したコード構成のサポート
- モジュール境界での依存性注入の導入

典型的なマルチモジュール構造は次のようになります。

```text
db/
├─ core/        // データベース抽象化（インターフェース、ファクトリ）
├─ postgres/    // Postgres実装（JDBC、Exposed）
└─ mongo/       // MongoDB実装

server/
├─ core/        // 共有サーバーユーティリティと共通モジュール
├─ admin/       // 管理者向けドメインおよびルート
└─ banking/     // バンキングドメインおよびルート
```

以下は、`server/banking`モジュールの<Path>build.gradle.kts</Path>ファイルの例です。

```kotlin
plugins {
    id("io.ktor.plugin") version "%ktor_version%"
}

dependencies {
    implementation(project(":server:core"))
    implementation(project(":db:core"))

    // ストレージ実装は実行時にロードされる
    runtimeOnly(project(":db:postgres"))
    runtimeOnly(project(":db:mongo"))
}
```

この構造では、バンキングモジュールはいかなるデータベース実装に対してもコンパイルされません。`db/core`にのみ依存するため、ドメインをインフラストラクチャの詳細から分離しておくことができます。

> モジュラーかつレイヤードなKtorサーバーアプリケーションの完全な例については、[Ktor Chat](https://github.com/ktorio/ktor-chat)サンプルプロジェクトを参照してください。ドメイン、アプリケーション、インフラストラクチャの各層の分離、ならびに依存性注入とルーティングの編成を備えたモジュラーアーキテクチャの実例が示されています。

## 機能ベースのモジュール {id="feature_modules"}

機能ベースの編成では、機能または垂直スライス（バーティカルスライス）ごとにコードをグループ化します。各機能は自己完結型のモジュールとなり、そのルート、サービス、データ転送オブジェクト（DTO）、およびドメインロジックを含みます。

```text
app/
├─ customer/
│  ├─ CustomerRoutes.kt     // 顧客エンドポイントのルーティング
│  ├─ CustomerService.kt    // 顧客機能のビジネスロジック
│  └─ CustomerDto.kt        // 顧客機能のデータ転送オブジェクト
└─ order/
   ├─ OrderRoutes.kt        // 注文エンドポイントのルーティング
   ├─ OrderService.kt       // 注文機能のビジネスロジック
   └─ OrderDto.kt           // 注文機能のデータ転送オブジェクト
```

この構造は、中規模から大規模のモノリスや、後から個々の機能をマイクロサービスに分割する場合に適しています。各機能は個別に移行またはバージョン管理できます。典型的な機能モジュールは次のようになります。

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

上記の例では、モジュールは`CustomerService`がどのように作成されるかを認識していません。単に受け取るだけであるため、依存関係が明示的に保たれます。

## ドメイン駆動設計（DDD）アプローチ {id="ddd"}

ドメイン駆動構造は、アプリケーションが表現するコアビジネス機能を中心に整理します。複雑なビジネスルールを持つ大規模なプロジェクトでは、ドメインロジックをトランスポート、永続化、インフラストラクチャの関心事から分離することが役立ちます。

```text
domain/
├─ customer/
│  ├─ Customer.kt           // ドメインエンティティ
│  ├─ CustomerService.kt    // ドメインサービス
│  ├─ CustomerRepository.kt // ドメインリポジトリインターフェース
├─ order/
│  ├─ Order.kt
│  ├─ OrderService.kt
│  └─ OrderRepository.kt

server/                               // Ktorサーバーアプリケーション（ドメインとインフラストラクチャに依存）
├─ Authentication.kt                  // 独立したサーバーモジュールとしての横断的関心事
├─ Customers.kt                       // 顧客HTTPルート
└─ Orders.kt                          // 注文HTTPルート
```
### ドメイン層 {id="domain-layer"}

ドメイン層はKtorから独立した状態を維持します。以下の要素を通じてビジネスルールを定義します。

- _エンティティ（Entities）_ は、識別可能なドメインオブジェクトを表します。
```kotlin
data class Customer(
    val id: CustomerId,
    val contacts: List<Contact>
)
```
- _値オブジェクト（Value objects）_ は、識別子や検証済みフィールドなどの不変の概念を表現します。
```kotlin
@JvmInline
value class CustomerId(val value: Long)
```
- _集約（Aggregates）_ は、関連するエンティティを単一の整合性境界の下にグループ化します。
```kotlin
class CustomerAggregate(private val customer: Customer) {

    fun addContact(contact: Contact): Customer =
        customer.copy(contacts = customer.contacts + contact)
}
```

- _リポジトリ（Repositories）_ は永続化を抽象化し、集約を取得または保存するための操作を公開します。その実装はインフラストラクチャ層に配置されますが、インターフェースはドメインに属します。
```kotlin
interface CustomerRepository {
    suspend fun find(id: CustomerId): Customer?
    suspend fun save(customer: Customer)
}
```
- _ドメインサービス（Domain services）_ は、複数の集約にまたがるビジネスロジックや、本質的に単一のエンティティには属さないビジネスロジックを調整します。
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
- _ドメインイベント（Domain events）_ は、ビジネス上の意味のある変化を表します。これにより、システムの他の部分が、イベントを生成したサービスと直接結合することなく、それらのイベントに対応できるようになります。
```kotlin
interface DomainEvent

data class CustomerContactAdded(
    val id: CustomerId,
    val contact: Contact
) : DomainEvent
```
これらの要素が連携して、インフラストラクチャの詳細を分離したまま、リッチなドメインモデルをサポートします。

### アプリケーションおよびルーティング層 {id="application-and-routing-layer"}

ロジックと状態の両方を管理するサービスを注入し、専用のルートファイルまたはモジュール関数を通じて各ドメインを公開します。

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

> ドメイン駆動アプリケーションの完全なコード例については、[Ktor DDD example](https://github.com/antonarhipov/ktor-ddd-example/tree/main)を参照してください。

## マイクロサービス指向の構造 {id="microservice-oriented-structure"}

Ktorアプリケーションはマイクロサービスとして構成でき、各サービスは個別にデプロイ可能な自己完結型モジュールとなります。

マイクロサービスのリポジトリでは、モジュラーアーキテクチャ、ドメイン分離のためのDDD、インフラストラクチャ分離のためのGradleマルチモジュールビルドのハイブリッドがよく使用されます。

```text
service-customer/
├─ domain/        // ドメインモデルおよび集約
├─ repository/    // 顧客サービスの永続化層
├─ service/       // ビジネスロジック
├─ dto/           // データ転送オブジェクト
├─ controller/    // ルートまたはAPIエンドポイント
├─ plugins/       // このサービス用のKtorプラグインインストール
└─ Application.kt // サービスのエントリーポイント

service-order/
├─ domain/        // ドメインモデルおよび集約
├─ repository/    // 注文サービスの永続化層
├─ service/       // ビジネスロジック
├─ dto/           // データ転送オブジェクト
├─ controller/    // ルートまたはAPIエンドポイント
├─ plugins/       // このサービス用のKtorプラグインインストール
└─ Application.kt // サービスのエントリーポイント
```

この構造では、各サービスが分離されたドメインスライスを所有し、内部的にモジュール性を保ちながら、サービスディスカバリ、メトリクス、外部設定と統合されます。

### エントリーポイント {id="entry-points"}

Ktorは、次のようなエンジン定義済みのエントリーポイントを提供しています。

```kotlin
io.ktor.server.cio.EngineMain
```

用意されたエンジンの`main`関数を使用する場合、カスタムの`main()`メソッドや専用の`Application.kt`エントリーポイントファイルを定義する必要はありません。

アプリケーションモジュールは任意のソースファイルで定義でき、[設定](server-configuration-file.topic)に基づいてエンジンによってロードされます。

### モジュリス（Modulith）デプロイ {id="modulith-deployment"}

完全に独立したマイクロサービスの代わりに、サービスを表す複数のGradleモジュールを個別にパッケージ化しつつ、単一のKtorアプリケーションとしてまとめてデプロイすることもできます。このアプローチは一般にモジュリス（Modulith）と呼ばれます。

各Gradleモジュールは内部的に分離された状態を維持し、設定を通じてロード可能なアプリケーションモジュールを公開します。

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