<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd"
       title="Kotlin Multiplatform でフルスタックアプリケーションを構築する" id="full-stack-development-with-kotlin-multiplatform">
<show-structure for="chapter, procedure" depth="2"/>
<web-summary>
    Kotlin と Ktor でクロスプラットフォームのフルスタックアプリケーションを開発する方法を学びます。このチュートリアルでは、Kotlin Multiplatform を使用して Android、iOS、デスクトップ向けにビルドし、Ktor を使用してデータをシームレスに処理する方法を説明します。
</web-summary>
<link-summary>
    Kotlin と Ktor でクロスプラットフォームのフルスタックアプリケーションを開発する方法を学びます。
</link-summary>
<card-summary>
    Kotlin と Ktor でクロスプラットフォームのフルスタックアプリケーションを開発する方法を学びます。
</card-summary>
<tldr>
    <var name="example_name" value="full-stack-task-manager"/>
    <p>
        <b>コード例</b>:
        <a href="https://github.com/ktorio/ktor-documentation/tree/main/codeSnippets/snippets/%example_name%">
            %example_name%
        </a>
    </p>
    <p>
        <b>使用するプラグイン</b>: <Links href="server-routing.md" summary="ルーティングは、サーバーアプリケーションで受信リクエストを処理するためのコアプラグインです。">Routing</Links>、
        <a href="https://kotlinlang.org/api/kotlinx.serialization/">kotlinx.serialization</a>、
        <Links href="server-serialization.md" summary="ContentNegotiation プラグインには、クライアントとサーバー間のメディアタイプのネゴシエーションと、特定の形式でのコンテンツのシリアライズ/デシリアライズという2つの主な目的があります。">Content Negotiation</Links>、
        <a href="https://www.jetbrains.com/lp/compose-multiplatform/">Compose Multiplatform</a>、
        <a href="https://www.jetbrains.com/help/kotlin-multiplatform-dev/get-started.html">Kotlin Multiplatform</a>
    </p>
</tldr>
<p>
    この記事では、Android、iOS、Web、デスクトッププラットフォームで動作するフルスタックアプリケーションを Kotlin で開発し、Ktor を活用してシームレスなデータ処理を行う方法を学びます。
</p>
<p>このチュートリアルを終えると、以下のことができるようになります:</p>
<list>
    <li><a
            href="https://www.jetbrains.com/help/kotlin-multiplatform-dev/get-started.html">
        Kotlin Multiplatform</a> を使用してフルスタックアプリケーションを作成する。
    </li>
    <li>IntelliJ IDEA で生成されたプロジェクトを理解する。</li>
    <li>Ktor サービスを呼び出す <a href="https://www.jetbrains.com/lp/compose-multiplatform/">Compose Multiplatform</a> クライアントを作成する。
    </li>
    <li>設計の異なるレイヤー間で共有タイプを再利用する。</li>
    <li>マルチプラットフォームライブラリを正しくインクルードして設定する。</li>
</list>
<p>
    これまでのチュートリアルでは、タスクマネージャーの例を使用して
    <Links href="server-requests-and-responses.topic" summary="タスクマネージャーアプリケーションの構築を通じて、Kotlin と Ktor でのルーティング、リクエストの処理、およびパラメータの基礎を学びます。">リクエストの処理</Links>、
    <Links href="server-create-restful-apis.topic" summary="JSONファイルを生成するRESTful APIの例を取り上げ、Kotlin と Ktor を使用してバックエンドサービスを構築する方法を学びます。">RESTful API の作成</Links>、および
    <Links href="server-integrate-database.md" summary="Exposed SQL ライブラリを使用して Ktor サービスをデータベースリポジトリに接続するプロセスを学びます。">Exposed によるデータベースの統合</Links>を行いました。
    クライアントアプリケーションはできる限り最小限に抑えられており、Ktor の基礎を学ぶことに集中できるようになっていました。
</p>
<p>
    今回は、Android、iOS、Web、デスクトッププラットフォームを対象としたクライアントを作成し、Ktor サービスを使用して表示するデータを取得します。可能な限りクライアントとサーバー間でデータ型を共有し、開発をスピードアップしてエラーの可能性を減らします。
</p>
<chapter title="前提条件" id="prerequisites">
    <p>
        前回の記事と同様に、IDE として IntelliJ IDEA を使用します。環境をインストールして設定するには、
        <a href="https://www.jetbrains.com/help/kotlin-multiplatform-dev/quickstart.html">
            Kotlin Multiplatform クイックスタート
        </a>
        を参照してください。
    </p>
    <p>
        初めて Compose Multiplatform を使用する場合は、このチュートリアルを始める前に
        <a href="https://www.jetbrains.com/help/kotlin-multiplatform-dev/compose-multiplatform-getting-started.html">
            Compose Multiplatform の入門
        </a>
        チュートリアルを完了することをお勧めします。タスクの複雑さを軽減するために、単一のクライアントプラットフォームに集中することもできます。例えば、iOS を使用したことがない場合は、デスクトップまたは Android の開発に集中するのが賢明かもしれません。
    </p>
</chapter>
<chapter title="新規プロジェクトを作成する" id="create-project">
    <p>
        Ktor プロジェクトジェネレーターの代わりに、IntelliJ IDEA の Kotlin Multiplatform プロジェクトウィザードを使用します。
        これにより、クライアントとサービスで拡張できる基本的なマルチプラットフォームプロジェクトが作成されます。クライアントは SwiftUI などのネイティブ UI ライブラリを使用することもできますが、このチュートリアルでは <a href="https://www.jetbrains.com/lp/compose-multiplatform/">Compose Multiplatform</a> を使用して、すべてのプラットフォームで共有される UI を作成します。
    </p>
    <procedure id="generate-project">
        <step>
            IntelliJ IDEA を起動します。
        </step>
        <step>
            IntelliJ IDEA で、
            <ui-path>File | New | Project</ui-path>
            を選択します。
        </step>
        <step>
            左側のパネルで、
            <ui-path>Kotlin Multiplatform</ui-path>
            を選択します。
        </step>
        <step>
            <ui-path>New Project</ui-path>
            ウィンドウで以下のフィールドを指定します:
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
                対象プラットフォームとして
                <ui-path>Android</ui-path>
                、
                <ui-path>Desktop</ui-path>
                、
                <ui-path>Web</ui-path>
                、および
                <ui-path>Server</ui-path>
                を選択します。
            </p>
        </step>
        <step>
            <p>
                Mac を使用している場合は、
                <ui-path>iOS</ui-path>
                も選択します。
                <ui-path>Share UI</ui-path>
                オプションが選択されていることを確認してください。
                <img style="block" src="full_stack_development_tutorial_create_project.png"
                     alt="Kotlin Multiplatform ウィザードの設定" width="706" border-effect="rounded"/>
            </p>
        </step>
        <step>
            <p>
                <control>Create</control>
                ボタンをクリックし、IDE がプロジェクトを生成してインポートするのを待ちます。
            </p>
        </step>
    </procedure>
</chapter>
<chapter title="サービスを実行する" id="run-service">
    <procedure id="run-service-procedure">
        <step>
            IntelliJ IDEA で、
            <Path>ApplicationKt</Path>
            実行構成を選択します。
            <img src="full_stack_development_tutorial_server_run_configuration.png"
                 alt="実行/デバッグウィンドウ" width="300"
                 border-effect="line" style="block"/>
        </step>
        <step>
            <ui-path>Run</ui-path>
            ボタン
            (<img src="intellij_idea_run_icon.svg"
                  style="inline" height="16" width="16"
                  alt="IntelliJ IDEA 実行アイコン"/>)
            をクリックして構成を実行します。
            <p>
                <ui-path>Run</ui-path>
                ツールウィンドウに新しいタブが開きます。
            </p>
        </step>
        <step>
            <p>
                <a href="http://0.0.0.0:8080/">http://0.0.0.0:8080/</a> にアクセスしてアプリケーションを開きます。
                ブラウザに Ktor からのメッセージが表示されるはずです。
                <img src="full_stack_development_tutorial_run.png"
                     alt="Ktor サーバーのブラウザレスポンス" width="706"
                     border-effect="rounded" style="block"/>
            </p>
        </step>
    </procedure>
</chapter>
<chapter title="プロジェクトを確認する" id="examine-project">
    <p>
        <Path>server</Path>
        フォルダは、プロジェクト内にある3つの Kotlin モジュールのうちの1つです。他の2つは
        <Path>core</Path>
        と
        <Path>app</Path>
        です。
    </p>
    <p>
        <Path>server</Path>
        モジュールの構造は、<a href="https://start.ktor.io/">Ktor Project Generator</a> で生成されるものと非常によく似ています。
        プラグインと依存関係を宣言するための専用のビルドファイルと、Ktor サービスをビルドして起動するためのコードを含むソースセットがあります:
    </p>
    <img src="full_stack_development_tutorial_server_folder.png"
         alt="Kotlin Multiplatform プロジェクト内の server フォルダの内容" width="300"
         border-effect="line"/>
    <p>
        <Path>Application.kt</Path>
        ファイル内のルーティングの記述を見ると、<code>sayHello()</code> 関数の呼び出しがあることがわかります:
    </p>
    <code-block lang="kotlin" code="            fun Application.module() {&#10;                routing {&#10;                    get(&quot;/&quot;) {&#10;                        call.respondText(sayHello(&quot;Ktor&quot;))&#10;                    }&#10;                }&#10;            }"/>
    <p>
        <code>sayHello()</code> 関数は
        <Path>core</Path>
        モジュールで定義されています。ここは、サーバーとすべての異なるクライアントプラットフォーム間で共有される共通コードを配置する場所です。
    </p>
    <p>
        <Path>app/shared/src/commonMain</Path> モジュール内の <Path>Greeting.kt</Path> ファイルを開くと、そこでも <code>sayHello()</code> 関数が使用されていることが確認できます:
    </p>
    <code-block lang="kotlin" code="            class Greeting {&#10;                private val platform = getPlatform()&#10;&#10;                fun greet(): String {&#10;                    return sayHello(platform.name)&#10;                }&#10;            }"/>
    <p>
        <Path>app</Path> モジュールには、以下のサブモジュールが含まれています:
    </p>
    <list>
        <li>
            <Path>androidApp</Path>、<Path>desktopApp</Path>、<Path>iosApp</Path>、および <Path>webApp</Path> サブモジュールには、それぞれ Android、デスクトップ、iOS、および Web クライアントアプリ用のプラットフォーム固有のコードが含まれています。現時点では、これらのクライアントアプリはいずれも Ktor サービスにリンクされていません。
        </li>
        <li>
            <p>
                <Path>shared</Path>
                サブモジュールには、クライアントを提供したい各プラットフォーム用のソースセットが含まれています。これは、
                <Path>commonMain</Path>
                内で宣言された型が、ターゲットプラットフォームによって異なる機能を必要とするためです。
            </p>
            <p>
                例えば、<code>Greeting</code> 型では、<a
                    href="https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-connect-to-apis.html">expect/actual 宣言</a>を通じて、プラットフォーム固有の API を使用して現在のプラットフォーム名を取得しています。
            </p>
            <p>
                <Path>shared</Path>
                サブモジュールの
                <Path>commonMain</Path>
                ソースセットでは、<code>getPlatform()</code> 関数が <code>expect</code> キーワード付きで宣言されています:
            </p>
            <tabs>
                <tab title="commonMain/Platform.kt" id="commonMain">
            <code-block lang="kotlin" code="package com.example.ktor&#10;&#10;interface Platform {&#10;    val name: String&#10;}&#10;&#10;expect fun getPlatform(): Platform"/>
                </tab>
            </tabs>
            <p>
                そして、以下に示すように、各ターゲットプラットフォームが <code>getPlatform()</code> 関数の <code>actual</code> 宣言を提供します:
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
<chapter title="クライアントアプリケーションを実行する" id="run-client-app">
    <p>
        ターゲット用の実行構成を実行することで、クライアントアプリケーションを実行できます。iOS シミュレータでアプリケーションを実行するには、以下の手順に従ってください:
    </p>
    <procedure id="run-ios-app-procedure">
        <step>
            IntelliJ IDEA で、
            <Path>iosApp</Path>
            実行構成とシミュレートされたデバイスを選択します。
            <img src="full_stack_development_tutorial_run_configurations.png"
                 alt="実行/デバッグウィンドウ" width="400"
                 border-effect="line" style="block"/>
        </step>
        <step>
            <ui-path>Run</ui-path>
            ボタン
            (<img src="intellij_idea_run_icon.svg"
                  style="inline" height="16" width="16"
                  alt="IntelliJ IDEA 実行アイコン"/>)
            をクリックして構成を実行します。
        </step>
        <step>
            <p>
                iOS アプリを実行すると、バックグラウンドで Xcode によってビルドされ、iOS シミュレータで起動されます。
                アプリには、クリックすると画像の表示/非表示を切り替えるボタンが表示されます。
                <img style="block" src="full_stack_development_tutorial_run_ios.gif"
                     alt="iOS シミュレータでのアプリの実行" width="300" border-effect="rounded"/>
            </p>
            <p>
                ボタンが初めて押されると、そのテキストに現在のプラットフォームの詳細が追加されます。これを実現するコードは
                <Path>app/shared/src/commonMain/kotlin/com/example/ktor/App.kt</Path>
                にあります:
            </p>
            <code-block lang="kotlin" code="                @Composable&#10;                @Preview&#10;                fun App() {&#10;                    MaterialTheme {&#10;                        var showContent by remember { mutableStateOf(false) }&#10;                        Column(&#10;                            modifier = Modifier&#10;                                .background(MaterialTheme.colorScheme.primaryContainer)&#10;                                .safeContentPadding()&#10;                                .fillMaxSize(),&#10;                            horizontalAlignment = Alignment.CenterHorizontally,&#10;                        ) {&#10;                            Button(onClick = { showContent = !showContent }) {&#10;                                Text(&quot;Click me!&quot;)&#10;                            }&#10;                            AnimatedVisibility(showContent) {&#10;                                val greeting = remember { Greeting().greet() }&#10;                                Column(&#10;                                    modifier = Modifier.fillMaxWidth(),&#10;                                    horizontalAlignment = Alignment.CenterHorizontally,&#10;                                ) {&#10;                                    Image(painterResource(Res.drawable.compose_multiplatform), null)&#10;                                    Text(&quot;Compose: $greeting&quot;)&#10;                                }&#10;                            }&#10;                        }&#10;                    }&#10;                }"/>
            <p>
                これはコンポーザブル関数であり、この記事の後半で変更します。現時点では、UI が表示され、共通の <code>Platform</code> インターフェースを実装するプラットフォーム固有のクラスを使用する共有の <code>Greeting</code> 型が利用されていることだけを理解していれば十分です。
            </p>
        </step>
    </procedure>
    <p>
        これで生成されたプロジェクトの構造が理解できたので、タスクマネージャーの機能を段階的に追加していくことができます。
    </p>
</chapter>
<chapter title="モデルの型を追加する" id="add-model-types">
    <p>
        まず、モデルの型を追加し、クライアントとサーバーの両方からアクセスできるようにします。
    </p>
    <procedure id="add-model-types-procedure">
        <step>
            <Path>gradle/libs.versions.toml</Path>
            に移動し、以下の <code>kotlinx.serialization</code> 依存関係を定義します:
            <code-block lang="toml" code="[versions]&#10;kotlinx-serialization-json = &quot;1.11.0&quot;&#10;&#10;[libraries]&#10;kotlinx-serialization-json = { module = &quot;org.jetbrains.kotlinx:kotlinx-serialization-json&quot;, version.ref = &quot;kotlinx-serialization-json&quot; }&#10;&#10;[plugins]&#10;kotlinSerialization = { id = &quot;org.jetbrains.kotlin.plugin.serialization&quot;, version.ref = &quot;kotlin&quot; }"/>
        </step>
        <step>
            <p>
                <Path>core/build.gradle.kts</Path>
                に移動し、シリアライズプラグインを追加します:
            </p>
            <code-block lang="kotlin" code="plugins {&#10;    //...&#10;    alias(libs.plugins.kotlinSerialization)&#10;}"/>
        </step>
        <step>
            <p>
                同じファイルで、
                <Path>commonMain</Path>
                ソースセットに新しい依存関係を追加します:
            </p>
            <code-block lang="kotlin" code="    sourceSets {&#10;        commonMain.dependencies {&#10;            // put your Multiplatform dependencies here&#10;            implementation(libs.kotlinx.serialization.json)&#10;        }&#10;        //...&#10;    }"/>
        </step>
        <step>
            IntelliJ IDEA で、
            <ui-path>Build | Sync Project with Gradle Files</ui-path>
            を選択して更新を適用します。Gradle のインポートが完了すると、
            <Path>Task.kt</Path>
            ファイルが正常にコンパイルできるようになるはずです。
        </step>
        <step>
            <Path>core/src/commonMain/kotlin/com/example/ktor</Path>
            に移動し、
            <Path>model</Path>
            という名前の新しいパッケージを作成します。
        </step>
        <step>
            新しいパッケージ内に、
            <Path>Task.kt</Path>
            という名前の新しいファイルを作成します。
        </step>
        <step>
            <p>
                優先度を表す enum とタスクを表すクラスを追加します。
                <code>Task</code>
                クラスには、
                <code>kotlinx.serialization</code>
                ライブラリの <code>Serializable</code> アノテーションが付加されています:
            </p>
            <code-block lang="kotlin" code="package com.example.ktor.model&#10;&#10;import kotlinx.serialization.Serializable&#10;&#10;enum class Priority {&#10;    Low, Medium, High, Vital&#10;}&#10;&#10;@Serializable&#10;data class Task(&#10;    val name: String,&#10;    val description: String,&#10;    val priority: Priority&#10;)"/>
        </step>
    </procedure>
</chapter>
<chapter title="サーバーを作成する" id="create-server">
    <p>
        次の段階は、タスクマネージャーのサーバー実装を作成することです。
    </p>
    <procedure id="create-server-procedure">
        <step>
            <Path>server/src/main/kotlin/com/example/ktor</Path>
            フォルダに移動し、
            <Path>model</Path>
            というサブパッケージを作成します。
        </step>
        <step>
            <p>
                このパッケージ内に、新しい
                <Path>TaskRepository.kt</Path>
                ファイルを作成し、リポジトリ用の次のインターフェースを追加します:
            </p>
            <code-block lang="kotlin" code="package com.example.ktor.model&#10;&#10;interface TaskRepository {&#10;    fun allTasks(): List&lt;Task&gt;&#10;    fun tasksByPriority(priority: Priority): List&lt;Task&gt;&#10;    fun taskByName(name: String): Task?&#10;    fun addOrUpdateTask(task: Task)&#10;    fun removeTask(name: String): Boolean&#10;}"/>
        </step>
        <step>
            <p>
                同じパッケージ内に、次のクラスを含む
                <Path>InMemoryTaskRepository.kt</Path>
                という名前の新しいファイルを作成します:
            </p>
            <code-block lang="kotlin" code="package com.example.ktor.model&#10;&#10;class InMemoryTaskRepository : TaskRepository {&#10;    private var tasks = listOf(&#10;        Task(&quot;Cleaning&quot;, &quot;Clean the house&quot;, Priority.Low),&#10;        Task(&quot;Gardening&quot;, &quot;Mow the lawn&quot;, Priority.Medium),&#10;        Task(&quot;Shopping&quot;, &quot;Buy the groceries&quot;, Priority.High),&#10;        Task(&quot;Painting&quot;, &quot;Paint the fence&quot;, Priority.Low),&#10;        Task(&quot;Cooking&quot;, &quot;Cook the dinner&quot;, Priority.Medium),&#10;        Task(&quot;Relaxing&quot;, &quot;Take a walk&quot;, Priority.High),&#10;        Task(&quot;Exercising&quot;, &quot;Go to the gym&quot;, Priority.Low),&#10;        Task(&quot;Learning&quot;, &quot;Read a book&quot;, Priority.Medium),&#10;        Task(&quot;Snoozing&quot;, &quot;Go for a nap&quot;, Priority.High),&#10;        Task(&quot;Socializing&quot;, &quot;Go to a party&quot;, Priority.High)&#10;    )&#10;&#10;    override fun allTasks(): List&lt;Task&gt; = tasks&#10;&#10;    override fun tasksByPriority(priority: Priority) = tasks.filter {&#10;        it.priority == priority&#10;    }&#10;&#10;    override fun taskByName(name: String) = tasks.find {&#10;        it.name.equals(name, ignoreCase = true)&#10;    }&#10;&#10;    override fun addOrUpdateTask(task: Task) {&#10;        var notFound = true&#10;&#10;        tasks = tasks.map {&#10;            if (it.name == task.name) {&#10;                notFound = false&#10;                task&#10;            } else {&#10;                it&#10;            }&#10;        }&#10;        if (notFound) {&#10;            tasks = tasks.plus(task)&#10;        }&#10;    }&#10;&#10;    override fun removeTask(name: String): Boolean {&#10;        val oldTasks = tasks&#10;        tasks = tasks.filterNot { it.name == name }&#10;        return oldTasks.size &gt; tasks.size&#10;    }&#10;}"/>
        </step>
        <step>
            <p>
                <Path>server/src/main/kotlin/.../Application.kt</Path>
                に移動し、既存のコードを以下の実装に置き換えます:
            </p>
            <code-block lang="kotlin" code="package com.example.ktor&#10;&#10;import com.example.ktor.model.InMemoryTaskRepository&#10;import com.example.ktor.model.Priority&#10;import com.example.ktor.model.Task&#10;import io.ktor.http.*&#10;import io.ktor.serialization.*&#10;import io.ktor.serialization.kotlinx.json.*&#10;import io.ktor.server.application.*&#10;import io.ktor.server.engine.*&#10;import io.ktor.server.netty.*&#10;import io.ktor.server.plugins.contentnegotiation.*&#10;import io.ktor.server.plugins.cors.routing.*&#10;import io.ktor.server.request.*&#10;import io.ktor.server.response.*&#10;import io.ktor.server.routing.*&#10;&#10;fun main() {&#10;    embeddedServer(Netty, port = 8080, host = &quot;0.0.0.0&quot;, module = Application::module)&#10;        .start(wait = true)&#10;}&#10;&#10;fun Application.module() {&#10;    install(ContentNegotiation) {&#10;        json()&#10;    }&#10;    install(CORS) {&#10;        allowHeader(HttpHeaders.ContentType)&#10;        allowMethod(HttpMethod.Delete)&#10;        // For ease of demonstration we allow any connections.&#10;        // Don't do this in production.&#10;        anyHost()&#10;    }&#10;    val repository = InMemoryTaskRepository()&#10;&#10;    routing {&#10;        route(&quot;/tasks&quot;) {&#10;            get {&#10;                val tasks = repository.allTasks()&#10;                call.respond(tasks)&#10;            }&#10;            get(&quot;/byName/{taskName}&quot;) {&#10;                val name = call.parameters[&quot;taskName&quot;]&#10;                if (name == null) {&#10;                    call.respond(HttpStatusCode.BadRequest)&#10;                    return@get&#10;                }&#10;                val task = repository.taskByName(name)&#10;                if (task == null) {&#10;                    call.respond(HttpStatusCode.NotFound)&#10;                    return@get&#10;                }&#10;                call.respond(task)&#10;            }&#10;            get(&quot;/byPriority/{priority}&quot;) {&#10;                val priorityAsText = call.parameters[&quot;priority&quot;]&#10;                if (priorityAsText == null) {&#10;                    call.respond(HttpStatusCode.BadRequest)&#10;                    return@get&#10;                }&#10;                try {&#10;                    val priority = Priority.valueOf(priorityAsText)&#10;                    val tasks = repository.tasksByPriority(priority)&#10;&#10;&#10;                    if (tasks.isEmpty()) {&#10;                        call.respond(HttpStatusCode.NotFound)&#10;                        return@get&#10;                    }&#10;                    call.respond(tasks)&#10;                } catch (ex: IllegalArgumentException) {&#10;                    call.respond(HttpStatusCode.BadRequest)&#10;                }&#10;            }&#10;            post {&#10;                try {&#10;                    val task = call.receive&lt;Task&gt;()&#10;                    repository.addOrUpdateTask(task)&#10;                    call.respond(HttpStatusCode.NoContent)&#10;                } catch (ex: IllegalStateException) {&#10;                    call.respond(HttpStatusCode.BadRequest)&#10;                } catch (ex: JsonConvertException) {&#10;                    call.respond(HttpStatusCode.BadRequest)&#10;                }&#10;            }&#10;            delete(&quot;/{taskName}&quot;) {&#10;                val name = call.parameters[&quot;taskName&quot;]&#10;                if (name == null) {&#10;                    call.respond(HttpStatusCode.BadRequest)&#10;                    return@delete&#10;                }&#10;                if (repository.removeTask(name)) {&#10;                    call.respond(HttpStatusCode.NoContent)&#10;                } else {&#10;                    call.respond(HttpStatusCode.NotFound)&#10;                }&#10;            }&#10;        }&#10;    }&#10;}"/>
            <p>
                この実装は以前のチュートリアルのものと非常に似ていますが、簡単にするためにすべてのルーティングコードを <code>Application.module()</code> 関数内に配置している点が異なります。
            </p>
            <p>
                このコードを入力してインポートを追加すると、複数のコンパイラエラーが発生することがわかります。これは、コードが依存関係としてインクルードする必要がある複数の Ktor プラグイン（Web クライアントと対話するための <Links href="server-cors.md" summary="必要な依存関係: io.ktor:%artifact_name% コード例: %example_name% ネイティブサーバーのサポート: ✅">CORS</Links> プラグインを含む）を使用しているためです。
            </p>
        </step>
        <step>
            <Path>settings.gradle.kts</Path> を開き、Ktor バージョンカタログをインポートします:
            <code-block lang="kotlin" code="dependencyResolutionManagement {&#10;    versionCatalogs {&#10;        create(&quot;ktorLibs&quot;).from(&quot;io.ktor:ktor-version-catalog:3.6.3&quot;)&#10;    }&#10;}"/>
        </step>
        <step>
            <p>
                サーバーモジュールのビルドファイル（
                <Path>server/build.gradle.kts</Path>
                ）を開き、次の依存関係を追加します:
            </p>
            <code-block lang="kotlin" code="dependencies {&#10;    //...&#10;    implementation(ktorLibs.serialization.kotlinx.json)&#10;    implementation(ktorLibs.server.contentNegotiation)&#10;    implementation(ktorLibs.server.cors)&#10;}"/>
        </step>
        <step>
            もう一度、メインメニューで <ui-path>Build | Sync Project with Gradle Files</ui-path> を選択します。
            インポートが完了すると、<code>ContentNegotiation</code> 型と <code>json()</code> 関数のインポートが正しく動作するようになるはずです。
        </step>
        <step>
            サーバーを再実行します。ブラウザからルートにアクセスできるようになっているはずです。
        </step>
        <step>
            <p>
                <a href="http://0.0.0.0:8080/tasks"></a>
                および <a href="http://0.0.0.0:8080/tasks/byPriority/Medium"></a>
                にアクセスして、JSON 形式のタスクを含むサーバーのレスポンスを確認します。
                <img style="block" src="full_stack_development_tutorial_run_server.gif"
                     width="707" border-effect="rounded" alt="ブラウザでのサーバーレスポンス"/>
            </p>
        </step>
    </procedure>
</chapter>
<chapter title="クライアントを作成する" id="create-client">
    <p>
        クライアントがサーバーにアクセスできるようにするには、Ktor Client をインクルードする必要があります。これには3種類の依存関係が含まれます:
    </p>
    <list>
        <li>Ktor Client のコア機能。</li>
        <li>ネットワークを処理するためのプラットフォーム固有のエンジン。</li>
        <li>コンテンツネゴシエーションとシリアライゼーションのサポート。</li>
    </list>
    <procedure id="create-client-procedure">
        <step>
            <Path>app/shared/build.gradle.kts</Path>
            に移動し、以下の依存関係を追加します:
            <code-block lang="kotlin" code="kotlin {&#10;    //...&#10;    sourceSets {&#10;        androidMain.dependencies {&#10;            //...&#10;            implementation(ktorLibs.client.android)&#10;        }&#10;        commonMain.dependencies {&#10;            //...&#10;            implementation(ktorLibs.client.core)&#10;            implementation(ktorLibs.client.contentNegotiation)&#10;            implementation(ktorLibs.serialization.kotlinx.json)&#10;        }&#10;        jvmMain.dependencies {&#10;            implementation(ktorLibs.client.cio)&#10;        }&#10;        iosMain.dependencies {&#10;            implementation(ktorLibs.client.darwin)&#10;        }&#10;        wasmJsMain.dependencies {&#10;            implementation(ktorLibs.client.js)&#10;        }&#10;    }&#10;}"/>
            <p>
                これが完了したら、Ktor Client の薄いラッパーとして機能する <code>TaskApi</code> 型をクライアント用に追加できます。
            </p>
        </step>
        <step>
            メインメニューで
            <ui-path>Build | Sync Project with Gradle Files</ui-path>
            を選択し、ビルドファイルの変更をインポートします。
        </step>
        <step>
            <Path>app/shared/src/commonMain/kotlin/com/example/ktor</Path>
            に移動し、
            <Path>network</Path>
            という名前の新しいパッケージを作成します。
        </step>
        <step>
            <p>
                新しいパッケージ内に、クライアント設定用の新しい
                <Path>HttpClientManager.kt</Path>
                ファイルを作成します:
            </p>
            <code-block lang="kotlin" code="package com.example.ktor.network&#10;&#10;import io.ktor.client.HttpClient&#10;import io.ktor.client.plugins.contentnegotiation.ContentNegotiation&#10;import io.ktor.client.plugins.defaultRequest&#10;import io.ktor.serialization.kotlinx.json.json&#10;import kotlinx.serialization.json.Json&#10;&#10;fun createHttpClient() = HttpClient {&#10;    install(ContentNegotiation) {&#10;        json(Json {&#10;            encodeDefaults = true&#10;            isLenient = true&#10;            coerceInputValues = true&#10;            ignoreUnknownKeys = true&#10;        })&#10;    }&#10;    defaultRequest {&#10;        host = &quot;1.2.3.4&quot; // Replace with the IP address of your current machine.&#10;        port = 8080&#10;    }&#10;}"/>
            <p>
                <code>1.2.3.4</code> を現在のマシンの IP アドレスに置き換えます。Android Virtual Device や iOS シミュレータで実行されているコードからは、<code>0.0.0.0</code> や <code>localhost</code> への呼び出しを行うことができません。
            </p>
            <tip>
                <p><b>IP アドレスの確認方法:</b></p>
                <p>
                    モバイルシミュレータは <code>localhost</code> にアクセスできないため、マシンの実際の IP アドレスが必要です。IP アドレスを確認するには、次のいずれかのコマンドを実行します:
                </p>
                <list>
                    <li><b>macOS:</b> <code>ifconfig | grep "inet " | grep -v 127.0.0.1</code></li>
                    <li><b>Linux:</b> <code>hostname -I | awk '{print $1}'</code></li>
                    <li><b>Windows:</b> <code>ipconfig</code> を実行し、「IPv4 アドレス」を探します</li>
                </list>
            </tip>
        </step>
        <step>
            <p>
                同じ
                <Path>app/shared/.../network</Path>
                パッケージ内に、次の実装を含む新しい
                <Path>TaskApi.kt</Path>
                ファイルを作成します:
            </p>
            <code-block lang="kotlin" code="package com.example.ktor.network&#10;&#10;import com.example.ktor.model.Task&#10;import io.ktor.client.HttpClient&#10;import io.ktor.client.call.body&#10;import io.ktor.client.request.delete&#10;import io.ktor.client.request.get&#10;import io.ktor.client.request.post&#10;import io.ktor.client.request.setBody&#10;import io.ktor.http.ContentType&#10;import io.ktor.http.contentType&#10;&#10;class TaskApi(private val httpClient: HttpClient) {&#10;&#10;    suspend fun getAllTasks(): List&lt;Task&gt; {&#10;        return httpClient.get(&quot;tasks&quot;).body()&#10;    }&#10;&#10;    suspend fun removeTask(task: Task) {&#10;        httpClient.delete(&quot;tasks/${task.name}&quot;)&#10;    }&#10;&#10;    suspend fun updateTask(task: Task) {&#10;        httpClient.post(&quot;tasks&quot;) {&#10;            contentType(ContentType.Application.Json)&#10;            setBody(task)&#10;        }&#10;    }&#10;}"/>
        </step>
        <step>
            <p>
                <Path>app/shared/.../App.kt</Path>
                に移動し、コードを以下の実装に置き換えます。
                これにより、<code>TaskApi</code> 型を使用してサーバーからタスクのリストを取得し、各タスクの名前を列（Column）に表示します:
            </p>
            <code-block lang="kotlin" code="package com.example.ktor&#10;&#10;import com.example.ktor.network.TaskApi&#10;import com.example.ktor.network.createHttpClient&#10;import com.example.ktor.model.Task&#10;import androidx.compose.foundation.layout.Column&#10;import androidx.compose.foundation.layout.fillMaxSize&#10;import androidx.compose.foundation.layout.safeContentPadding&#10;import androidx.compose.material3.Button&#10;import androidx.compose.material3.MaterialTheme&#10;import androidx.compose.material3.Text&#10;import androidx.compose.runtime.*&#10;import androidx.compose.ui.Alignment&#10;import androidx.compose.ui.Modifier&#10;import kotlinx.coroutines.launch&#10;&#10;@Composable&#10;fun App() {&#10;    MaterialTheme {&#10;        val httpClient = createHttpClient()&#10;        val taskApi = remember { TaskApi(httpClient) }&#10;        val tasks = remember { mutableStateOf(emptyList&lt;Task&gt;()) }&#10;        val scope = rememberCoroutineScope()&#10;&#10;        Column(&#10;            modifier = Modifier&#10;                .safeContentPadding()&#10;                .fillMaxSize(),&#10;            horizontalAlignment = Alignment.CenterHorizontally,&#10;        ) {&#10;            Button(onClick = {&#10;                scope.launch {&#10;                    tasks.value = taskApi.getAllTasks()&#10;                }&#10;            }) {&#10;                Text(&quot;Fetch Tasks&quot;)&#10;            }&#10;            for (task in tasks.value) {&#10;                Text(task.name)&#10;            }&#10;        }&#10;    }&#10;}"/>
        </step>
        <step>
            <p>
                サーバーが実行されている状態で、<ui-path>iosApp</ui-path> 実行構成を実行して iOS アプリケーションをテストします。
            </p>
        </step>
        <step>
            <p>
                <control>Fetch Tasks</control>
                ボタンをクリックして、タスクのリストを表示します:
                <img style="block" src="full_stack_development_tutorial_run_iOS.png"
                     alt="iOS で実行中のアプリ" width="363" border-effect="rounded"/>
            </p>
            <note>
                このデモでは、わかりやすさのために手順を簡略化しています。実際のアプリケーションでは、暗号化されていないデータをネットワーク経由で送信しないようにすることが極めて重要です。
            </note>
        </step>
        <step>
            <p>
                Android プラットフォームでは、アプリケーションにネットワーク権限を明示的に付与し、クリアテキストでのデータ送受信を許可する必要があります。これらの権限を有効にするには、
                <Path>app/androidApp/src/main/AndroidManifest.xml</Path>
                を開き、次の設定を追加します:
            </p>
            <code-block lang="xml" code="                    &lt;manifest&gt;&#10;                        ...&#10;                        &lt;application&#10;                                android:usesCleartextTraffic=&quot;true&quot;&gt;&#10;                        ...&#10;                        ...&#10;                        &lt;/application&gt;&#10;                        &lt;uses-permission android:name=&quot;android.permission.INTERNET&quot;/&gt;&#10;                    &lt;/manifest&gt;"/>
        </step>
        <step>
            <p>
                <ui-path>app.androidApp</ui-path> 実行構成を使用して Android アプリケーションを実行します。
                これで Android クライアントも同様に動作することが確認できるはずです:
                <img style="block" src="full_stack_development_tutorial_run_android.png"
                     alt="Android で実行中のアプリ" width="350" />
            </p>
        </step>
        <step>
            <p>
                デスクトップクライアントでは、それを含むウィンドウにサイズとタイトルを割り当てます。
                <Path>app/desktopApp/src/.../main.kt</Path>
                ファイルを開き、<code>title</code> を変更して <code>state</code> プロパティを設定することでコードを変更します:
            </p>
            <code-block lang="kotlin" code="package com.example.ktor&#10;&#10;import androidx.compose.ui.unit.DpSize&#10;import androidx.compose.ui.unit.dp&#10;import androidx.compose.ui.window.Window&#10;import androidx.compose.ui.window.WindowPosition&#10;import androidx.compose.ui.window.WindowState&#10;import androidx.compose.ui.window.application&#10;&#10;fun main() = application {&#10;    val state = WindowState(&#10;        size = DpSize(400.dp, 600.dp),&#10;        position = WindowPosition(200.dp, 100.dp)&#10;    )&#10;    Window(&#10;        title = &quot;Task Manager (Desktop)&quot;,&#10;        state = state,&#10;        onCloseRequest = ::exitApplication,&#10;    ) {&#10;        App()&#10;    }&#10;}"/>
        </step>
        <step>
            <p>
                <ui-path>app [hot] 🔥</ui-path> 実行構成を使用してデスクトップアプリケーションを実行します:
                <img style="block" src="full_stack_development_tutorial_run_desktop_resized.png"
                     alt="デスクトップで実行中のアプリ" width="400" border-effect="rounded"/>
            </p>
        </step>
        <step>
            <p>
                次のいずれかの実行構成を使用して Web クライアントを実行します:
            </p>
            <list>
                <li>
                    <ui-path>app [js]</ui-path>: Kotlin/JS アプリケーションを実行する場合。
                </li>
                <li>
                    <ui-path>app [wasmJs]</ui-path>: Kotlin/Wasm アプリケーションを実行する場合。
                </li>
            </list>
            <img style="block" src="full_stack_development_tutorial_run_web.png"
                 alt="Web で実行中のアプリ" width="400" border-effect="rounded"/>
        </step>
    </procedure>
</chapter>
<chapter title="UI を改善する" id="improve-ui">
    <p>
        これでクライアントはサーバーと通信できるようになりましたが、まだ魅力的な UI とは言えません。
    </p>
    <procedure id="improve-ui-procedure">
        <step>
            <p>
                <Path>app/shared/src/commonMain/.../ktor</Path>
                にある
                <Path>App.kt</Path>
                ファイルを開き、既存の <code>App</code> を以下の <code>App</code> および <code>TaskCard</code> コンポーザブルに置き換えます:
            </p>
            <code-block lang="kotlin" collapsed-title-line-number="31" collapsible="true" code="package com.example.ktor&#10;&#10;import com.example.ktor.network.TaskApi&#10;import com.example.ktor.model.Priority&#10;import com.example.ktor.model.Task&#10;import androidx.compose.foundation.layout.Column&#10;import androidx.compose.foundation.layout.Row&#10;import androidx.compose.foundation.layout.Spacer&#10;import androidx.compose.foundation.layout.fillMaxSize&#10;import androidx.compose.foundation.layout.fillMaxWidth&#10;import androidx.compose.foundation.layout.padding&#10;import androidx.compose.foundation.layout.safeContentPadding&#10;import androidx.compose.foundation.layout.width&#10;import androidx.compose.foundation.lazy.LazyColumn&#10;import androidx.compose.foundation.lazy.items&#10;import androidx.compose.foundation.shape.CornerSize&#10;import androidx.compose.foundation.shape.RoundedCornerShape&#10;import androidx.compose.material3.Card&#10;import androidx.compose.material3.MaterialTheme&#10;import androidx.compose.material3.OutlinedButton&#10;import androidx.compose.material3.Text&#10;import androidx.compose.runtime.*&#10;import androidx.compose.ui.Modifier&#10;import androidx.compose.ui.text.font.FontWeight&#10;import androidx.compose.ui.unit.dp&#10;import androidx.compose.ui.unit.sp&#10;import com.example.ktor.network.createHttpClient&#10;import kotlinx.coroutines.launch&#10;&#10;@Composable&#10;fun App() {&#10;    MaterialTheme {&#10;        val httpClient = createHttpClient()&#10;        val taskApi = remember { TaskApi(httpClient) }&#10;        var tasks by remember { mutableStateOf(emptyList&lt;Task&gt;()) }&#10;        val scope = rememberCoroutineScope()&#10;&#10;        LaunchedEffect(Unit) {&#10;            tasks = taskApi.getAllTasks()&#10;        }&#10;&#10;        LazyColumn(&#10;            modifier = Modifier&#10;                .safeContentPadding()&#10;                .fillMaxSize()&#10;        ) {&#10;            items(tasks) { task -&gt;&#10;                TaskCard(&#10;                    task,&#10;                    onDelete = {&#10;                        scope.launch {&#10;                            taskApi.removeTask(it)&#10;                            tasks = taskApi.getAllTasks()&#10;                        }&#10;                    },&#10;                    onUpdate = {&#10;                    }&#10;                )&#10;            }&#10;        }&#10;    }&#10;}&#10;&#10;@Composable&#10;fun TaskCard(&#10;    task: Task,&#10;    onDelete: (Task) -&gt; Unit,&#10;    onUpdate: (Task) -&gt; Unit&#10;) {&#10;    fun pickWeight(priority: Priority) = when (priority) {&#10;        Priority.Low -&gt; FontWeight.SemiBold&#10;        Priority.Medium -&gt; FontWeight.Bold&#10;        Priority.High, Priority.Vital -&gt; FontWeight.ExtraBold&#10;    }&#10;&#10;    Card(&#10;        modifier = Modifier.fillMaxWidth().padding(4.dp),&#10;        shape = RoundedCornerShape(CornerSize(4.dp))&#10;    ) {&#10;        Column(modifier = Modifier.padding(10.dp)) {&#10;            Text(&#10;                &quot;${task.name}: ${task.description}&quot;,&#10;                fontSize = 20.sp,&#10;                fontWeight = pickWeight(task.priority)&#10;            )&#10;&#10;            Row {&#10;                OutlinedButton(onClick = { onDelete(task) }) {&#10;                    Text(&quot;Delete&quot;)&#10;                }&#10;                Spacer(Modifier.width(8.dp))&#10;                OutlinedButton(onClick = { onUpdate(task) }) {&#10;                    Text(&quot;Update&quot;)&#10;                }&#10;            }&#10;        }&#10;    }&#10;}"/>
            <p>
                この実装により、クライアントにいくつかの基本的な機能が追加されました。
            </p>
            <p>
                <code>LaunchedEffect</code> 型を使用することで起動時にすべてのタスクが読み込まれ、<code>LazyColumn</code> コンポーザブルによってユーザーがタスクをスクロールできるようになります。
            </p>
            <p>
                最後に、独立した <code>TaskCard</code> コンポーザブルが作成され、<code>Card</code> を使用して各 <code>Task</code> の詳細が表示されます。タスクを削除および更新するためのボタンも追加されています。
            </p>
        </step>
        <step>
            <p>
                クライアントアプリケーション（Android アプリなど）を再実行します。
                これで、タスクをスクロールし、詳細を表示して、削除できるようになります:
                <img style="block" src="full_stack_development_tutorial_improved_ui.gif"
                     alt="改善された UI で Android 上で実行中のアプリ" width="350" border-effect="rounded"/>
            </p>
        </step>
    </procedure>
</chapter>
<chapter title="更新機能を追加する" id="add-update-functionality">
    <p>
        クライアントを完成させるために、タスクの詳細を更新できるようにする機能を組み込みます。
    </p>
    <procedure id="add-update-func-procedure">
        <step>
            <Path>app/shared/src/commonMain/.../ktor</Path>
            の
            <Path>App.kt</Path>
            ファイルに移動します。
        </step>
        <step>
            <p>
                以下のように <code>UpdateTaskDialog</code> コンポーザブルと必要なインポートを追加します:
            </p>
            <code-block lang="kotlin" code="import androidx.compose.material3.TextField&#10;import androidx.compose.material3.TextFieldDefaults&#10;import androidx.compose.ui.graphics.Color&#10;import androidx.compose.ui.window.Dialog&#10;&#10;@Composable&#10;fun UpdateTaskDialog(&#10;    task: Task,&#10;    onConfirm: (Task) -&gt; Unit&#10;) {&#10;    var description by remember { mutableStateOf(task.description) }&#10;    var priorityText by remember { mutableStateOf(task.priority.toString()) }&#10;    val colors = TextFieldDefaults.colors(&#10;        focusedTextColor = Color.Blue,&#10;        focusedContainerColor = Color.White,&#10;    )&#10;&#10;    Dialog(onDismissRequest = {}) {&#10;        Card(&#10;            modifier = Modifier.fillMaxWidth().padding(4.dp),&#10;            shape = RoundedCornerShape(CornerSize(4.dp))&#10;        ) {&#10;            Column(modifier = Modifier.padding(10.dp)) {&#10;                Text(&quot;Update ${task.name}&quot;, fontSize = 20.sp)&#10;                TextField(&#10;                    value = description,&#10;                    onValueChange = { description = it },&#10;                    label = { Text(&quot;Description&quot;) },&#10;                    colors = colors&#10;                )&#10;                TextField(&#10;                    value = priorityText,&#10;                    onValueChange = { priorityText = it },&#10;                    label = { Text(&quot;Priority&quot;) },&#10;                    colors = colors&#10;                )&#10;                OutlinedButton(onClick = {&#10;                    val newTask = Task(&#10;                        task.name,&#10;                        description,&#10;                        try {&#10;                            Priority.valueOf(priorityText)&#10;                        } catch (e: IllegalArgumentException) {&#10;                            Priority.Low&#10;                        }&#10;                    )&#10;                    onConfirm(newTask)&#10;                }) {&#10;                    Text(&quot;Update&quot;)&#10;                }&#10;            }&#10;        }&#10;    }&#10;}"/>
            <p>
                これは、ダイアログボックスで <code>Task</code> の詳細を表示するコンポーザブルです。<code>description</code> と <code>priority</code> は <code>TextField</code> コンポーザブル内に配置されているため、更新が可能です。ユーザーが更新ボタンを押すと、<code>onConfirm()</code> コールバックがトリガーされます。
            </p>
        </step>
        <step>
            <p>
                同じファイル内の <code>App</code> コンポーザブルを更新します:
            </p>
            <code-block lang="kotlin" code="@Composable&#10;fun App() {&#10;    MaterialTheme {&#10;        val httpClient = createHttpClient()&#10;        val taskApi = remember { TaskApi(httpClient) }&#10;        var tasks by remember { mutableStateOf(emptyList&lt;Task&gt;()) }&#10;        val scope = rememberCoroutineScope()&#10;        var currentTask by remember { mutableStateOf&lt;Task?&gt;(null) }&#10;&#10;        LaunchedEffect(Unit) {&#10;            tasks = taskApi.getAllTasks()&#10;        }&#10;&#10;        if (currentTask != null) {&#10;            UpdateTaskDialog(&#10;                currentTask!!,&#10;                onConfirm = {&#10;                    scope.launch {&#10;                        taskApi.updateTask(it)&#10;                        tasks = taskApi.getAllTasks()&#10;                    }&#10;                    currentTask = null&#10;                }&#10;            )&#10;        }&#10;&#10;        LazyColumn(modifier = Modifier&#10;            .safeContentPadding()&#10;            .fillMaxSize()&#10;        ) {&#10;            items(tasks) { task -&gt;&#10;                TaskCard(&#10;                    task,&#10;                    onDelete = {&#10;                        scope.launch {&#10;                            taskApi.removeTask(it)&#10;                            tasks = taskApi.getAllTasks()&#10;                        }&#10;                    },&#10;                    onUpdate = {&#10;                        currentTask = task&#10;                    }&#10;                )&#10;            }&#10;        }&#10;    }&#10;}"/>
            <p>
                ここでは追加の状態として、現在選択されているタスクを保持しています。この値が null でない場合、<code>UpdateTaskDialog</code> コンポーザブルを呼び出し、<code>onConfirm()</code> コールバックを設定して <code>TaskApi</code> を使用してサーバーに POST リクエストを送信します。
            </p>
            <p>
                最後に、<code>TaskCard</code> コンポーザブルを作成する際に、<code>onUpdate()</code> コールバックを使用して <code>currentTask</code> 状態変数を設定します。
            </p>
        </step>
        <step>
            クライアントアプリケーションを再実行します。これで、ボタンを使用して各タスクの詳細を更新できるようになっているはずです。
            <img style="block" src="full_stack_development_tutorial_update_task.gif"
                 alt="Android でのタスクの削除" width="350" border-effect="rounded"/>
        </step>
    </procedure>
</chapter>
<chapter title="次のステップ" id="next-steps">
    <p>
        この記事では、Kotlin Multiplatform アプリケーションのコンテキスト内で Ktor を使用しました。これで、さまざまなプラットフォームを対象とした、複数のサービスとクライアントを含むプロジェクトを作成できるようになりました。
    </p>
    <p>
        ご覧いただいたように、コードの重複や冗長性なしに機能を構築することが可能です。プロジェクトのすべてのレイヤーで必要な型は
        <Path>core</Path>
        マルチプラットフォームモジュール内に配置できます。サービスでのみ必要な機能は
        <Path>server</Path>
        モジュールに配置され、クライアントでのみ必要な機能は
        <Path>app</Path>
        モジュールに配置されます。
    </p>
    <p>
        このような開発には、クライアントとサーバーの両方のテクノロジーに関する知識が必然的に必要となります。しかし、<a href="https://www.jetbrains.com/help/kotlin-multiplatform-dev/get-started.html">Kotlin Multiplatform</a> ライブラリと <a href="https://www.jetbrains.com/lp/compose-multiplatform/">Compose Multiplatform</a> を使用することで、新しく学習しなければならない内容の量を最小限に抑えることができます。最初は単一のプラットフォームにのみ焦点を当てていたとしても、アプリケーションの需要が高まるにつれて、他のプラットフォームを簡単に追加できます。
    </p>
</chapter>
</topic>