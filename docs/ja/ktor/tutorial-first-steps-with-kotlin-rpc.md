[//]: # (title: Kotlin RPC 入門)

<show-structure for="chapter" depth="2"/>

<web-summary>
RPC の基礎を理解し、この包括的なガイドで RPC と REST の詳細な比較を探索しましょう。Kotlin RPC を使用して最初のアプリケーションを作成する方法を学びます。
</web-summary>

<link-summary>
Kotlin RPC と Ktor を使用して最初のアプリケーションを作成する方法を学びます。
</link-summary>

<card-summary>
Kotlin RPC と Ktor を使用して最初のアプリケーションを作成する方法を学びます。
</card-summary>

<tldr>
<var name="example_name" value="tutorial-kotlin-rpc-app"/>

<p>
    <b>コード例</b>:
    <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
        %example_name%
    </a>
</p>

<p>
<b>使用プラグイン</b>: <Links href="server-routing.md" summary="ルーティングは、サーバーアプリケーションで受信リクエストを処理するためのコアプラグインです。">Routing</Links>、
<a href="https://kotlinlang.org/api/kotlinx.serialization/">kotlinx.serialization</a>、
<a href="https://kotlin.github.io/kotlinx-rpc/get-started.html">kotlinx.rpc</a>
</p>
</tldr>

Kotlin RPC (Remote Procedure Call: リモートプロシージャコール) は、確立された基盤の上に構築されており、[`kotlinx.rpc`](https://kotlin.github.io/kotlinx-rpc/get-started.html) ライブラリ上で動作します。

`kotlinx.rpc` ライブラリを使用すると、通常の Kotlin 言語の構文を使ってネットワーク境界を越えたプロシージャコールを実行できます。そのため、REST と Google RPC (gRPC) の両方に対する代替手段を提供します。

この記事では、Kotlin RPC のコアコンセプトを学び、シンプルなアプリケーションを構築します。その後、自身のプロジェクトでライブラリの評価を行うことができます。

## 前提条件 {id="prerequisites"}

このチュートリアルでは、Kotlin プログラミングの基本的な理解があることを前提としています。Kotlin が初めての場合は、[入門資料](https://kotlinlang.org/docs/getting-started.html) を確認することをお勧めします。

最適な体験のために、統合開発環境 (IDE) として [IntelliJ IDEA Ultimate](https://www.jetbrains.com/idea/download) を使用することをお勧めします。包括的なサポートと生産性を向上させるツールが提供されています。

## RPC とは？ {id="what-is-rpc"}

### ローカルプロシージャコールとリモートプロシージャコール {id="local-vs-remote"}

プロシージャコールは、あらゆるプログラミング言語における基本的な概念です。技術的には、常に同一プログラム内で実行されるため、これらはローカルプロシージャコールです。

リモートプロシージャコールとは、関数呼び出しとパラメータが何らかの方法でネットワーク経由で転送され、別個の仮想マシンや実行ファイル内で実装が実行される仕組みです。戻り値は逆の経路をたどって、呼び出しが行われたマシンへと戻ります。

最も分かりやすい考え方は、呼び出しが行われたマシンをクライアント、実装が存在するマシンをサーバーとみなすことです。ただし、必ずしもこの構成である必要はありません。ピアアーキテクチャの一部として、RPC 呼び出しは双方向で行われることもあります。このチュートリアルでは話をシンプルにするため、クライアント/サーバー構成を前提とします。

### RPC フレームワークの基礎 {id="rpc-framework-fundamentals"}

あらゆる RPC フレームワークは、特定の基本機能を提供する必要があります。これらは従来の IT インフラストラクチャ内でリモートプロシージャコールを実装する際に不可欠な要素です。用語が異なったり、責務の分割方法が異なったりすることはありますが、すべての RPC フレームワークは以下を提供しなければなりません。

1. リモートで呼び出されるプロシージャを宣言する方法。オブジェクト指向プログラミングでは、インターフェースが論理的な選択肢となります。これは、使用中の言語が提供するインターフェース構文である場合もあれば、[W3C で使用されている Web IDL](https://webidl.spec.whatwg.org/) などの言語ニュートラルな標準規格である場合もあります。
2. パラメータや戻り値に使用される型を指定する手段。これも言語ニュートラルな標準規格を使用できます。ただし、使用中の言語における標準的なデータ型宣言にアノテーションを付与する方がシンプルな場合もあります。
3. プロシージャ呼び出しをネットワーク経由で送信可能な形式に変換し、結果として得られた戻り値をアンパックするために使用される _クライアントスタブ (client stub)_ と呼ばれるヘルパークラス。これらのスタブは、コンパイル処理中に作成されるか、実行時に動的に作成されます。
4. ヘルパークラスを管理し、リモートプロシージャコールのライフサイクルを監督する基盤となる _RPC ランタイム (RPC Runtime)_。サーバー側では、継続的にリクエストを処理できるよう、このランタイムを何らかのサーバーに組み込む必要があります。
5. 呼び出されるプロシージャの表現、送信されるデータのシリアライズ、ネットワークを介した情報の変換を行うためのプロトコルの選定（または定義）。過去には、新しいプロトコルを一から定義した技術（CORBA の IIOP）もあれば、既存プロトコルの再利用に焦点を当てた技術（SOAP の HTTP POST）もありました。

### マーシャリングとシリアライゼーション {id="marshaling-vs-serialization"}

RPC フレームワークでは、_マーシャリング (marshaling)_ と _アンマーシャリング (unmarshaling)_ という言葉が使われます。これは、ネットワーク経由で送信される情報をパックおよびアンパックするプロセスのことです。これはシリアライゼーションのスーパーセットと考えることができます。マーシャリングでは、オブジェクトをシリアライズするだけでなく、呼び出されるプロシージャに関する情報や、その呼び出しが行われたコンテキスト情報もパッケージ化する必要があります。

RPC のコアコンセプトを紹介したところで、サンプルアプリケーションを構築しながら `kotlinx.rpc` でこれらがどのように適用されるかを見ていきましょう。

## Hello, kotlinx.rpc {id="hello-kotlinx-rpc"}

ここでは、ネットワーク経由でピザを注文するアプリケーションを作成します。コードをできるだけシンプルに保つため、コンソールベースのクライアントを使用します。

### プロジェクトの作成 {id="create-project"}

まず、クライアントとサーバーの両方の実装を含むプロジェクトを作成します。

より複雑なアプリケーションでは、クライアントとサーバーで個別のモジュールを使用するのがベストプラクティスです。ただし、このチュートリアルでは簡潔にするため、両方に単一のモジュールを使用します。

<procedure id="create-project-procedure">

1. [IntelliJ IDEA](https://www.jetbrains.com/idea/download/) を起動します。
2. <p>
       ウェルカム画面で <control>New Project</control> をクリックします。
   </p>
   <p>
       または、メインメニューから <ui-path>File | New | Project</ui-path> を選択します。
   </p>
3. **Name** フィールドに、プロジェクト名として <Path>KotlinRpcPizzaApp</Path> を入力します。

   ![IntelliJ の新規 Kotlin プロジェクトウィンドウ](tutorial_kotlin_rpc_intellij_project.png){style="block" width="706" border-effect="rounded"}
4. 残りの設定はデフォルトのままにして、**Create** をクリックします。

</procedure>

通常は、すぐにプロジェクトのビルドファイルを設定しますが、それは技術の理解を深めるための本質的な部分ではない実装の詳細であるため、その手順には最後に戻ることにします。

### 共有型の追加 {id="shared-types"}

あらゆる RPC プロジェクトの要となるのは、リモートで呼び出されるプロシージャを定義するインターフェースと、それらのプロシージャの定義で使用される型です。

マルチモジュールプロジェクトではこれらの型を共有する必要がありますが、この例ではその手順は不要です。

<procedure id="shared-types-procedure">

1. <Path>src/main/kotlin</Path> フォルダに移動し、<Path>model</Path> という新しいサブパッケージを作成します。
2. <Path>model</Path> パッケージ内に、以下の実装を含む新しい <Path>PizzaShop.kt</Path> ファイルを作成します。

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

   このインターフェースには、`kotlinx.rpc` ライブラリの `@Rpc` アノテーションが必要です。

   ネットワークを介した情報の転送を支援するために [`kotlinx.serialization`](https://github.com/Kotlin/kotlinx.serialization) を使用しているため、パラメータで使用される型には `Serializable` アノテーションを付ける必要があります。

</procedure>

### クライアントの実装 {id="client-implementation"}

<procedure id="client-impl-procedure">

1. <Path>src/main/kotlin</Path> に移動し、新しい <Path>Client.kt</Path> ファイルを作成します。
2. <Path>Client.kt</Path> を開き、以下の実装を追加します。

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

上記のコードにより、RPC 呼び出しの準備と実行が行われました。

`kotlinx.rpc` ライブラリは、クライアント側でランタイムをホストするために [Ktor クライアント](client-create-new-application.topic) を使用します。ランタイムは Ktor に密結合しているわけではなく他の選択肢も可能ですが、Ktor を採用することで再利用性が高まり、既存の Kotlin Multiplatform アプリケーションへの `kotlinx.rpc` の統合が容易になります。

Ktor クライアントと Kotlin RPC はどちらもコルーチンを中心に構築されているため、`runBlocking {}` ブロックを使用して最初のコルーチンを作成し、その中でクライアントの残りの処理を実行します。

```kotlin
fun main() = runBlocking {
}
```

> `runBlocking {}` はプロダクションコード用ではなく、検証 (スパイク) やテスト用に設計されていることに注意してください。
>
{style="tip"}

次に、標準的な方法で Ktor クライアントのインスタンスを作成します。`kotlinx.rpc` は情報の転送に [WebSockets](client-websockets.topic) プラグインを使用します。`installKrpc()` 関数を使用して、このプラグインがロードされていることを確認します。

```kotlin
val ktorClient = HttpClient {
    installKrpc {
        serialization { json() }
    }
}
```

Ktor クライアントを作成したら、リモートプロシージャを呼び出すための `KtorRpcClient` オブジェクトを作成します。サーバーの場所と情報の転送に使用するメカニズムを設定します。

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

この時点で標準的なセットアップは完了し、問題のドメイン固有の機能を使用する準備が整いました。クライアントを使用して、`PizzaShop` インターフェースのメソッドを実装するクライアントプロキシオブジェクトを作成できます。

```kotlin
val pizzaShop: PizzaShop = client.withService<PizzaShop>()
```

これで、リモートプロシージャコールを実行して結果を使用できます。

```kotlin
val receipt = pizzaShop.orderPizza(Pizza("Pepperoni"))
println("Your pizza cost ${receipt.amount}")
```

この段階で、裏では多くの処理が行われています。呼び出しの詳細とすべてのパラメータがメッセージに変換され、ネットワーク経由で送信され、戻り値が受信されてデコードされます。

最後に、クライアントをクローズします。

```kotlin
ktorClient.close()
```

### サーバーの実装 {id="server-implementation"}

サーバー側の実装は2つの部分に分かれます。まず、インターフェースの実装を作成し、次にそれをサーバー内でホストします。

<procedure id="create-interface">

1. <Path>src/main/kotlin</Path> に移動し、新しい <Path>Server.kt</Path> ファイルを作成します。
2. <Path>Server.kt</Path> を開き、以下のインターフェース実装を追加します。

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

   これは完全に機能する実装ではありませんが、デモを起動して実行するにはこれで十分です。

   実装の2つ目の部分は Ktor をベースに構築します。
3. 同じファイルに以下のコードを追加します。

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

   内訳は以下のとおりです。

   まず、設定用として指定された拡張関数を使用して、Netty を使った Ktor サーバーのインスタンスを作成します。

   ```kotlin
   embeddedServer(Netty, port = 8080) {
       module()
       println("Server running")
   }.start(wait = true)
   ```

   次に、Ktor の `Application` 型を拡張するセットアップ関数を宣言します。これにより `kotlinx.rpc` プラグインがインストールされ、1つ以上のルートが宣言されます。

   ```kotlin
   fun Application.module() {
       install(Krpc)
   
       routing {
       }
   }
   ```

   ルーティングセクション内では、Ktor Routing DSL に対する `kotlinx.rpc` の拡張機能を使用してエンドポイントを宣言します。クライアント側と同様に URL を指定してシリアライゼーションを設定します。ただしこの場合、実装はその URL で受信リクエストをリッスンします。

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

   `registerService {}` を使用して、インターフェースの実装を RPC ランタイムに提供します。

</procedure>

### 依存関係の追加 {id="add-dependencies"}

これでアプリケーションを実行するために必要なすべてのコードが揃いましたが、現時点ではコンパイルすら通りません。

[`kotlinx.rpc`](https://kotlin.github.io/kotlinx-rpc/get-started.html) プラグインを備えた Ktor Project Generator を使用することもできますが、ビルドファイルを手動で設定することも可能です。

<procedure id="configure-build-files">

1. <Path>gradle/libs.versions.toml</Path> ファイルを開くか作成し、Kotlin、`kotlinx.rpc`、Logback のバージョン、ならびにライブラリとプラグインのエイリアスを定義します。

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

   Gradle は、ビルドファイル内の `libs` 経由でこれらのエイリアスを自動的に利用可能にします。
2. <Path>settings.gradle.kts</Path> ファイルを開き、Ktor バージョンカタログをインポートします。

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

   このカタログは、`ktorLibs` 経由で Ktor プラグインと依存関係のエイリアスを提供します。カタログ座標内のバージョンによって、これらのエイリアスで使用される Ktor のバージョンが決まります。
3. <Path>build.gradle.kts</Path> ファイルに、以下のプラグインを追加します。

   ```kotlin
   plugins {
       alias(libs.plugins.kotlin.jvm)
       alias(libs.plugins.kotlin.serialization)
       alias(ktorLibs.plugins.ktor)
       alias(libs.plugins.kotlinx.rpc)
   }
   ```

   * `kotlinx.serialization` プラグインは、Kotlin オブジェクトを JSON に変換するためのヘルパー型を生成するために必要です。`kotlinx.serialization` はリフレクションを使用しないことを覚えておいてください。
   * Ktor プラグインは、アプリをすべての依存関係とともにバンドルする fat JAR をビルドするために使用されます。
   * RPC プラグインは、クライアント側のスタブを生成するために必要です。
4. 以下の依存関係を追加します。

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

   これにより、Ktor のクライアントとサーバー、`kotlinx.rpc` ランタイムのクライアント部分とサーバー部分、そして `kotlinx.rpc` と `kotlinx-serialization` を統合するためのライブラリが追加されます。

   これでプロジェクトを実行し、RPC 呼び出しを開始できるようになりました。

</procedure>

### アプリケーションの実行 {id="run-application"}

アプリケーションを実行するには、以下の手順に従ってください。

<procedure id="run-app-procedure">

1. <Path>Server.kt</Path> ファイルに移動します。
2. IntelliJ IDEA で、`main()` 関数の横にある実行ボタン
   (![IntelliJ IDEA 実行アイコン](intellij_idea_gutter_icon.svg){style="inline" height="16" width="16"})
   をクリックしてアプリケーションを起動します。

   **Run** ツールパネルに出力が表示されるはずです。

   ![IntelliJ IDEA でのサーバー実行出力](tutorial_kotlin_rpc_run_server.png){style="block" width="706" border-effect="line"}
3. <Path>Client.kt</Path> ファイルに移動し、アプリケーションを実行します。コンソールに次のような出力が表示されます。

   ```shell
   Your pizza cost 7.89

   Process finished with exit code 0
   ```

</procedure>

## サンプルの拡張 {id="extend-the-example"}

最後に、今後の開発に向けた強固な基盤を確立するために、サンプルアプリケーションの複雑度を高めてみましょう。

<procedure id="extend-server">

1. <Path>PizzaShop.kt</Path> ファイルで、クライアントの ID を含めるように `orderPizza` メソッドを拡張し、指定されたクライアントの保留中の注文をすべて返す `viewOrders()` メソッドを追加します。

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

   `List` や `Set` ではなく `Flow` を返すことで、コルーチンライブラリの利点を活用できます。これにより、一度に1つのピザの注文ずつ、クライアントに情報をストリーミングできます。
2. <Path>Server.kt</Path> ファイルに移動し、現在の注文をリストのマップに格納することでこの機能を実装します。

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

   サーバーは接続されたクライアントごとに新しい `PizzaShopImpl` インスタンスを作成します。これにより、クライアントの状態が分離され、クライアント間の競合が回避されます。
   > この実装はスレッドセーフではありません。同じ `PizzaShopImpl` インスタンスが並行呼び出しを受信した場合、同時に `openOrders` が変更されてデータが破損する可能性があります。プロダクションコードでは、スレッドセーフな構造を使用してください。
   > 
   {style="warning"}
3. <Path>Client.kt</Path> ファイルで、2つの異なるクライアント ID を使用して複数の注文を送信します。

   ```kotlin
       val pizzaShop: PizzaShop = client.withService<PizzaShop>()
   
       pizzaShop.orderPizza("AB12", Pizza("Pepperoni"))
       pizzaShop.orderPizza("AB12", Pizza("Hawaiian"))
       pizzaShop.orderPizza("AB12", Pizza("Calzone"))
   
       pizzaShop.orderPizza("CD34", Pizza("Margherita"))
       pizzaShop.orderPizza("CD34", Pizza("Sicilian"))
       pizzaShop.orderPizza("CD34", Pizza("California"))
   ```

   次に、`Coroutines` ライブラリと `collect` メソッドを使用して、結果を反復処理します。

   ```kotlin
       pizzaShop.viewOrders("AB12").collect {
           println("AB12 ordered ${it.name}")
       }
   
       pizzaShop.viewOrders("CD34").collect {
           println("CD34 ordered ${it.name}")
       }
   ```
4. サーバーとクライアントを実行します。クライアントを実行すると、結果が順次表示されていくのが確認できます。

   ![結果を順次表示するクライアント出力](tutorial_kotlin_rpc_run_client.gif){style="block" width="706" border-effect="line"}

</procedure>

動作するサンプルが作成できたところで、すべてがどのように機能しているのかをさらに深く掘り下げてみましょう。特に、Kotlin RPC を2大代替手段である REST および gRPC と比較・対比してみます。

## RPC 対 REST {id="rpc-vs-rest"}

RPC のアイデアは REST よりもはるかに古く、[少なくとも1981年まで遡ります](https://en.wikipedia.org/wiki/Remote_procedure_call)。REST と比較すると、RPC ベースのアプローチは統一インターフェース（HTTP リクエストタイプなど）に制約されず、コード上での取り扱いがはるかにシンプルで、バイナリメッセージングのおかげでパフォーマンスが高くなる可能性があります。

しかし、REST には主に3つの大きな利点があります。

1. ブラウザ内の JavaScript クライアントから直接利用できるため、シングルページアプリケーションの一部として使用できます。RPC フレームワークは生成されたスタブとバイナリメッセージングに依存しているため、JavaScript エコシステムにはうまく適合しません。
2. REST では、機能がネットワークを介していることが明白になります。これにより、Martin Fowler 氏が指摘した [分散オブジェクトのアンチパターン (distributed objects antipattern)](https://martinfowler.com/articles/distributed-objects-microservices.html) を回避するのに役立ちます。これは、ローカルプロシージャコールをリモート化することによるパフォーマンスと信頼性への影響を考慮せずに、チームがオブジェクト指向設計を複数のピースに分割してしまった場合に発生します。
3. REST API は一連の規約に基づいて構築されているため、作成、文書化、監視、デバッグ、テストが比較的容易です。これをサポートする巨大なツールエコシステムが存在します。

これらのトレードオフを考慮すると、Kotlin RPC は主に2つのシナリオで使用するのが最適です。第1に、[Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/) を使用する KMP クライアントにおいて、第2に、クラウド内で連携するマイクロサービス間においてです。[Kotlin/Wasm](https://kotlinlang.org/docs/wasm-overview.html) の今後の進展により、`kotlinx.rpc` はブラウザベースのアプリケーションにもより適用しやすくなる可能性があります。

## Kotlin RPC 対 Google RPC {id="kotlin-rpc-vs-google-rpc"}

Google RPC は、現在ソフトウェア業界で支配的な RPC 技術です。言語ニュートラルなインターフェース定義言語 (IDL) を使用してデータ構造とメッセージペイロードを定義するために、Protocol Buffers (protobuf) と呼ばれる標準が使用されます。これらの IDL 定義は多種多様なプログラミング言語に変換可能であり、コンパクトで効率的なバイナリフォーマットを使用してシリアライズされます。Quarkus や Micronaut などのマイクロサービスフレームワークは、すでに gRPC をサポートしています。

Kotlin RPC が gRPC と競合することは困難であり、Kotlin コミュニティにとってもそれに利点はありません。幸いなことに、そのような計画はありません。むしろ意図されているのは、kotlinx.rpc が gRPC と互換性を持ち、相互運用できるようにすることです。kotlinx.rpc サービスがネットワークプロトコルとして gRPC を使用できるようにし、kotlinx.rpc クライアントが gRPC サービスを呼び出せるようにする予定です。`kotlinx.rpc` は（今回のサンプルのように）デフォルトの選択肢として [独自の kRPC プロトコル](https://kotlin.github.io/kotlinx-rpc/transport.html) を使用しますが、代わりに gRPC を選択することを妨げるものは何もありません。

## 次のステップ {id="next-steps"}

Kotlin RPC は Kotlin エコシステムを新たな方向へと拡張し、サービスの作成と利用において REST や GraphQL に代わる選択肢を提供します。Ktor、Coroutines、`kotlinx-serialization` などの実績あるライブラリやフレームワークの上に構築されています。Kotlin Multiplatform や Compose Multiplatform の活用を目指すチームにとって、分散メッセージングのためのシンプルで効率的な選択肢となるでしょう。

この入門記事で興味を持たれた場合は、ぜひ [公式の `kotlinx.rpc` ドキュメント](https://kotlin.github.io/kotlinx-rpc/get-started.html) と [サンプルコード](https://github.com/Kotlin/kotlinx-rpc/tree/main/samples) を確認してください。

`kotlinx.rpc` ライブラリはまだ初期段階にあるため、ぜひ試してみてフィードバックを共有してください。バグ報告や機能リクエストは [YouTrack](https://youtrack.jetbrains.com/issues/KRPC) で受け付けており、一般的な議論は [Slack](https://kotlinlang.slack.com/archives/C072YJ3Q91V) ([アクセス申請はこちら](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)) で行われています。