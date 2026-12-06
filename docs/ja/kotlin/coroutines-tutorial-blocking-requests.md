<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>
<show-structure depth="2"/>

[//]: # (title: ブロッキング呼び出しをsuspend関数に置き換える – チュートリアル)

<web-summary>ブロッキング呼び出しとsuspend関数の違いを学ぶ、KotlinコルーチンとFlowのチュートリアルの第1部です。</web-summary>

このチュートリアルでは、記事とそのコメントを読み込むための2つの戦略を実装します。
まず、UIの更新やユーザー入力の処理を行うスレッド（_UIスレッド_ とも呼ばれます）から同期的にリクエストを送信します。

このスレッドをブロックすることがアプリケーションにどのように悪影響を与えるかを確認します。
その後、同じリクエストをsuspend関数を使って送信し、データを待っている間もアプリケーションの応答性が維持されるようにします。

## 記事読み込みタスクを確認する {id="explore-the-article-loading-task"}

`desktop-client/src/jvmMain/kotlin/org/example/articles/tasks/Task1BlockVsSuspend.kt` ファイルを開きます。
このファイルには、`TODO()` プレースホルダーが含まれる2つの `loadArticles()` 関数があります。

```kotlin
fun loadArticles(serviceBlocking: BlogServiceBlocking): List<Article> {
    TODO()
}

suspend fun loadArticles(service: BlogService): List<Article> {
    TODO()
}
```

アプリケーションは、選択された読み込みモードに基づいて対応する `loadArticles()` 関数を呼び出します。

* **BLOCKING**: `BlogServiceBlocking` パラメータを持つ関数を呼び出します。
* **SUSPENDING**: `BlogService` パラメータを持つsuspend関数を呼び出します。

> このファイルには `main0()` 関数と `main()` 関数も含まれていますが、アプリケーションを実行するためにこれらを使用する必要はありません。
> 代わりに[**Articles** アプリケーションを実行](coroutines-and-flows-tutorial.md#run-the-application)してください。
>
{style="note"}

`loadArticles()` 関数は、`Article` データクラスのインスタンスを作成して返します。
各インスタンスは、`ArticleInfo` オブジェクトと `Comment` データクラスのインスタンスのリストを組み合わせたものです。
これらのデータクラスは以下のファイルで宣言されています。

* `shared/src/main/kotlin/org/example/blog/ArticleInfo.kt` ファイル:
    * `ArticleInfo`: 記事のID、著者、タイトルを保持します。
    * `Comment`: コメントの投稿者と内容を保持します。
* `desktop-client/src/jvmMain/kotlin/org/example/articles/model/Article.kt` ファイル: `ArticleInfo` オブジェクトとそのコメントを組み合わせた `Article` データクラス（`Article(info: ArticleInfo, comments: List<Comment>)`）が含まれます。

## ブロッキングリクエスト {id="blocking-requests"}

アプリケーションは、他の作業を処理する前に操作が完了するのを待たなければならない場合、応答しなくなることがあります。

JVM上では、アプリケーションは作業の実行にスレッドを使用します。
ユーザー操作の処理を担当するスレッドが操作の完了を待たなければならない場合、その間は他の作業を行うことができません。
このようにスレッドを待機させる操作は、_ブロッキング操作（blocking operation）_ として知られています。

`network/BlogServiceBlocking.kt` ファイル内の `BlogServiceBlocking` クラスは、HTTPリクエストを実行するために [Retrofit](https://github.com/lysine-dev/retrofit) ライブラリのブロッキングAPIを使用しています。

ブロッキング実装では、以下の関数を使用します。

* `getArticleInfoList()`: 利用可能な記事のリストをリクエストします。
* `getComments(articleInfo: ArticleInfo)`: 指定された `ArticleInfo` のコメントをリクエストします。

例えば、`getArticleInfoList()` 関数には次のコードが含まれています。

```kotlin
fun getArticleInfoList(): List<ArticleInfo> {
    log("Started loading articles (blocking)")
    return retrofitService.getArticlesCall()
        .execute()
        .body()
        .orEmpty()
        .also {
            log("Loaded articles (blocking)")
        }
}
```

`getArticlesCall()` 関数はHTTPリクエストを準備します。
`execute()` 関数はリクエストを送信し、サーバーがレスポンスを返すまで現在のスレッドをブロックします。

### タスク – ブロッキング関数の実装 {id="task-implement-the-blocking-function"}

`Task1BlockVsSuspend.kt` ファイルで、次の `TODO()` プレースホルダー関数を見つけます。

```kotlin
fun loadArticles(serviceBlocking: BlogServiceBlocking): List<Article> {
    TODO()
}
```

> 関数を実装する前に、`desktop-client/src/jvmMain/.../articles/network/BlogServiceBlocking.kt` を開き、記事とコメントの読み込みに使用できる関数を確認してください。
> 
{style="tip"}

`TODO()` プレースホルダーを、以下の処理を行うコードに置き換えます。

* 利用可能な `ArticleInfo` オブジェクトを読み込む。
* 各記事のコメントを読み込む。
* 各 `ArticleInfo` オブジェクトをそのコメントと組み合わせる。
* 結果の `Article` オブジェクトを返す。

#### ブロッキング関数の解答例 {initial-collapse-state="collapsed" collapsible="true" id="blocking-function-solution"}

1. `getArticleInfoList()` 関数を呼び出し、返されたリストを保存します。
2. [`.map()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/map.html) 拡張関数を使用して各 `ArticleInfo` オブジェクトを処理します。
    * `getComments()` 関数を呼び出してそのコメントを読み込みます。
    * `ArticleInfo` オブジェクトとそのコメントを組み合わせて `Article` オブジェクトを作成します。
3. `.map()` によって生成されたリストを返します。

```kotlin
fun loadArticles(serviceBlocking: BlogServiceBlocking): List<Article> {
    val articleInfoList = serviceBlocking.getArticleInfoList()
    return articleInfoList.map { articleInfo: ArticleInfo ->
        Article(
            articleInfo,
            serviceBlocking.getComments(articleInfo)
        )
    }
}
```

### ブロッキング動作を観察する {id="observe-the-blocking-behavior"}

[アプリケーションを実行](coroutines-and-flows-tutorial.md#run-the-application)し、**Loading Mode** メニューから **BLOCKING** を選択して、**Load comments** をクリックします。

実際のネットワーク遅延をシミュレートするため、ローカルサーバーは各コメントリクエストに対するレスポンスを0.25〜2秒遅延させます。
ブロッキング実装では一度に1つの記事のコメントを読み込むため、これらの遅延が合算されて合計で約10秒かかることがあります。

アプリケーションはUIスレッド上でブロッキングの `loadArticles()` 関数を呼び出します。
記事とコメントを読み込むために、`BlogServiceBlocking` は各HTTPリクエストに対してRetrofitの `execute()` 関数を呼び出します。
UIスレッドは `loadArticles()` が完了して戻るまで、ウィンドウを更新したり入力を処理したりすることができません。
その結果、回転する絵文字が停止し、すべての記事とコメントが読み込まれるまでアプリケーションは応答しなくなります。
この動作を見れば、なぜブロッキング操作がUIスレッドに適していないのか、そしてなぜ実際のアプリケーションでデータを読み込む際に別のアプローチが必要なのかがはっきりと分かります。

![ブロッキング関数の実行結果](blocking-function.png){width="700"}

## suspend関数 {id="suspending-functions"}

別の選択肢として、Kotlinはスレッドをブロックすることなく _中断ポイント（suspension point）_ で一時停止し、後でそのポイントから再開できる [_suspend関数（suspending functions）_](coroutines-basics.md#suspending-functions) を提供しています。
suspend関数は、別のsuspend関数からしか呼び出すことができません。

suspend関数を宣言するには、`suspend` キーワードを使用します。

```kotlin
suspend fun suspendableComputation() { /* ... */ }
```

`network/BlogService.kt` ファイル内の `BlogService` インターフェースは、`getArticleInfoList()` と `getComments()` をsuspend関数として宣言しています。
プライベートな `BlogServiceImpl` クラスは、`getArticleInfoList()` 関数などでKtorを使用してこれらの関数を実装しています。

```kotlin
override suspend fun getArticleInfoList(): List<ArticleInfo> {
    log("Started loading articles")
    return client.get(articlesEndpoint)
        .body<List<ArticleInfo>>()
        .also {
            log("Loaded articles")
        }
}
```

Ktorのsuspend拡張関数 [`.get()`](https://api.ktor.io/ktor-client-core/io.ktor.client.request/get.html) がHTTPリクエストを送信します。
レスポンスを待つ間、`getArticleInfoList()` 関数はスレッドをブロックすることなく自身の実行を中断できます。
サーバーがレスポンスを返すと、関数は実行を再開します。

`suspend` キーワードを付与するだけでブロッキングコードが非ブロッキングになるわけではありません。
これは関数をsuspend関数として宣言し、その関数が他のsuspend関数を呼び出せるようにするためのものです。
`getArticleInfoList()` と `getComments()` がsuspend関数であるため、2つ目の `loadArticles()` 関数でも `suspend` キーワードを使用します。

### コルーチン {id="coroutines"}

[_コルーチン（coroutine）_](coroutines-overview.md) は、実行を一時停止および再開できる中断可能な計算（suspendable computation）です。
JVM上では、コルーチンはスレッド上で実行され、中断することができます。
コルーチンが中断されると、対応する処理は一時停止され、スレッドから解放されてメモリ内に保持されます。
その間、スレッドは他のタスクを自由に実行できます。

![コルーチンの中断](suspension-process.gif){width="700"}

新しいコルーチンは [`CoroutineScope`](coroutines-basics.md#coroutine-scope-and-structured-concurrency) 内で起動されます。
`CoroutineScope` は、そのコルーチンが実行されるコンテキストを定義し、ライフサイクルを管理します。

コルーチンを開始するには、[`.launch()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/launch.html) などの [_コルーチンビルダー関数_](coroutines-basics.md#coroutine-builder-functions) を使用します。
`.launch()` ビルダー関数は、新しいコルーチンのコードを含むsuspendラムダを受け取ります。
このラムダ内からsuspend関数を呼び出すことができます。

このプロジェクトでは、記事の読み込みに使用される `CoroutineScope` は `loadingScope` です。
**Load comments** をクリックするたびに、`desktop-client/src/jvmMain/.../articles/ui/ArticlesViewModel.kt` ファイル内の `ArticlesViewModel.loadComments()` 関数が `.launch()` コルーチンビルダー関数を呼び出し、その中で選択された読み込みモードを実行します。

```kotlin
loadingJob = loadingScope.launch(coroutineExceptionHandler) {
    when (loadingMode) {
        BLOCKING -> {
            val articleList = loadArticles(blockingService)
            // ...
        }

        SUSPENDING -> {
            val articleList = loadArticles(service)
            // ...
        }

        // ...
    }
}
```

`.launch()` はsuspendラムダを受け取るため、suspend関数である `loadArticles(service)` を呼び出すことができます。

### タスク — suspend関数の実装 {id="task-implement-the-suspending-function"}

`Task1BlockVsSuspend.kt` ファイルで、以下の関数の `TODO()` プレースホルダーを置き換えます。

```kotlin
suspend fun loadArticles(service: BlogService): List<Article> {
    TODO()
}
```

> 関数を実装する前に、`desktop-client/src/jvmMain/.../articles/network/BlogService.kt` ファイルを開き、記事とコメントの読み込みに使用できるsuspend関数を確認してください。
> 
{style="tip"}

ブロッキング実装と同じ読み込みプロセスを使用して、`TODO()` プレースホルダーを以下の処理を行うコードに置き換えます。

* 利用可能な `ArticleInfo` オブジェクトを読み込む。
* 各記事のコメントを読み込む。
* 各 `ArticleInfo` オブジェクトをそのコメントと組み合わせる。
* 結果の `Article` オブジェクトを返す。

#### suspend関数の解答例 {initial-collapse-state="collapsed" collapsible="true" id="suspending-function-solution"}

1. suspend関数の `getArticleInfoList()` を呼び出し、返されたリストを保存します。
2. `.map()` 拡張関数を使用して各 `ArticleInfo` オブジェクトを処理します。
   * suspend関数の `getComments()` を呼び出してそのコメントを読み込みます。
   * `ArticleInfo` オブジェクトとそのコメントを組み合わせて `Article` オブジェクトを作成します。
3. `.map()` によって生成されたリストを返します。

```kotlin
suspend fun loadArticles(service: BlogService): List<Article> {
    val articleInfoList = service.getArticleInfoList()
    return articleInfoList.map { articleInfo: ArticleInfo ->
        Article(
            articleInfo,
            service.getComments(articleInfo)
        )
    }
}
```

### 中断（サスペンド）動作を観察する {id="observe-the-suspending-behavior"}

アプリケーションを実行し、**Loading Mode** メニューから **SUSPENDING** を選択して、**Load comments** をクリックします。

suspend関数の `loadArticles()` はブロッキング版と同じ読み込みロジックに従いますが、レスポンスを待つ間もUIスレッドをブロックしません。
`getArticleInfoList()` や `getComments()` の呼び出しが中断できるため、アプリケーションは応答性を維持できます。
記事とコメントが読み込まれている間も絵文字が回転し続けていることから、この動作を確認できます。
アプリケーションは一度に1つの記事ずつ順次コメントをリクエストするため、読み込みには依然として約10秒かかります。

![SUSPENDING読み込みモードの観察](suspending-loading.png){width="700"}

## 実装をテストする {id="test-your-implementation"}

`desktop-client/src/jvmTest/.../articles/tasks/Task1BlockVsSuspendKtTest.kt` ファイル内のテストを実行します。

IntelliJ IDEAでは、テストクラス宣言の横にあるガターの **Run** アイコンをクリックします。

> 詳細については、[テストの実行](jvm-test-using-junit.md#run-tests)を参照してください。
>
{style="tip"}

テストでは、suspend関数の `loadArticles()` が期待される `Article` オブジェクトを返し、そのコメントを順次読み込むことを確認します。
テストには仮想時間（virtual time）が使用されるため、シミュレートされた遅延を実際に待つ必要はありません。

おめでとうございます！これでチュートリアルの第1部は完了です。

suspend関数に基づく実装に切り替えることで、読み込みロジックを変更することなく、UIスレッドを他の有意義な作業に解放することができました。

チュートリアルの次のパートでは、コメントリクエストを並行して送信し、合計読み込み時間を短縮します。

## 次のステップ {id="next-step"}

<list columns="2" id="tour-nav">
  <li>
    <a as="button" href="coroutines-and-flows-tutorial.md" mode="outline" icon="arrow-left" icon-position="left">前のステップ</a>
  </li>
  <li>
    <a as="button" href="coroutines-tutorial-concurrent-loading.md" mode="classic" icon="arrow-right" icon-position="right">次のステップ</a>
  </li>
</list>