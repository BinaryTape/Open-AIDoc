[//]: # (title: コルーチン)

アプリケーションは多くの場合、ユーザー入力への応答、データの読み込み、画面の更新など、複数のタスクを同時に実行する必要があります。
これをサポートするために並行処理（concurrency）が利用され、操作同士が互いをブロックすることなく独立して実行できるようになります。

タスクを並行して実行する最も一般的な方法はスレッドを使用することです。スレッドはオペレーティングシステムによって管理される独立した実行パスです。
しかし、スレッドは比較的重く、多数作成するとパフォーマンスの問題につながる可能性があります。

効率的な並行処理をサポートするために、Kotlinでは_コルーチン（coroutines）_を中心とした非同期プログラミングを採用しています。これにより、中断関数（suspending functions）を使用して自然でシーケンシャル（順次実行型）なスタイルで非同期コードを記述できます。
コルーチンはスレッドに代わる軽量な仕組みです。
システムリソースをブロックすることなく中断でき、リソース効率が良いため、きめ細かな並行処理により適しています。

ほとんどのコルーチン機能は [`kotlinx.coroutines`](https://github.com/Kotlin/kotlinx.coroutines) ライブラリによって提供されており、これにはコルーチンの起動、並行処理のハンドリング、非同期ストリームの操作などのツールが含まれています。

Kotlinのコルーチンに初めて触れる場合は、より複雑なトピックに進む前に [コルーチンの基本](coroutines-basics.md) ガイドから始めることをお勧めします。
このガイドでは、中断関数、コルーチンビルダー、構造化された並行性（structured concurrency）の主要な概念をシンプルな例を通して紹介しています：

<a href="coroutines-basics.md" as="button" mode="rock" icon="arrow-right" icon-position="right">Get started with coroutines</a>

> コルーチンが実際にどのように使用されているかを確認するためのサンプルプロジェクトとして、[KotlinConf アプリ](https://github.com/JetBrains/kotlinconf-app) をご覧ください。
> 
{style="tip"}

## コルーチンの概念 {id="coroutine-concepts"}

`kotlinx.coroutines` ライブラリは、タスクの並行実行、コルーチン実行の構造化、および共有状態の管理のための主要な構成要素を提供します。

### 中断関数とコルーチンビルダー {id="suspending-functions-and-coroutine-builders"}

Kotlinのコルーチンは中断関数を基盤として構築されており、スレッドをブロックすることなくコードを一時停止および再開できます。
`suspend` キーワードは、長時間実行される操作を非同期に実行できる関数を示します。

新しいコルーチンを起動するには、[`.launch()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/launch.html) や [`.async()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/async.html) などのコルーチンビルダーを使用します。
これらのビルダーは [`CoroutineScope`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-scope/) の拡張関数であり、コルーチンのライフサイクルを定義し、コルーチンコンテキストを提供します。

これらのビルダーについての詳細は、[コルーチンの基本](coroutines-basics.md) や [中断関数の構成](composing-suspending-functions.md) で学ぶことができます。

### コルーチンコンテキストと振る舞い {id="coroutine-context-and-behavior"}

`CoroutineScope` からコルーチンを起動すると、その実行を制御するコンテキストが作成されます。
`.launch()` や `.async()` などのビルダー関数は、コルーチンの動作を定義する一連の要素を自動的に作成します：

* [`Job`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/) インターフェースは、コルーチンのライフサイクルを追跡し、構造化された並行性を可能にします。
* [`CoroutineDispatcher`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-dispatcher/) は、バックグラウンドスレッドやUIアプリケーションのメインスレッドなど、コルーチンがどこで実行されるかを制御します。
* [`CoroutineExceptionHandler`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-exception-handler/) は、キャッチされなかった例外を処理します。

これらは他の可能な要素とともに[_コルーチンコンテキスト_](coroutine-context-and-dispatchers.md)を構成し、デフォルトで親コルーチンから継承されます。
このコンテキストは階層構造を形成して構造化された並行性を実現し、関連するコルーチンをまとめて[キャンセル](coroutines-cancellation.md)したり、グループとして[例外を処理](exception-handling.md)したりできるようにします。

### 非同期 Flow と共有ミュータブル状態 {id="asynchronous-flow-and-shared-mutable-state"}

Kotlinは、コルーチン間で通信するためのいくつかの方法を提供しています。
コルーチン間で値をどのように共有したいかに応じて、次のいずれかのオプションを使用します：

* [`Flow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-flow/) は、コルーチンがアクティブにコレクト（収集）している場合にのみ値を生成します。
* [`Channel`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-channel/) は、複数のコルーチンが値を送受信できるようにし、各値は厳密に1つのコルーチンに配信されます。
* [`SharedFlow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-shared-flow/) は、アクティブにコレクトしているすべてのコルーチンとすべての値を継続的に共有します。

複数のコルーチンが同じデータにアクセスまたは更新する必要がある場合、それらは_ミュータブル（可変）な状態を共有_します。
適切な調整がないと、競合状態（race conditions）が発生し、操作同士が予期しない形で干渉し合う可能性があります。
共有ミュータブル状態を安全に管理するには、[`StateFlow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-state-flow/#) を使用して共有データをラップします。
これにより、あるコルーチンからそれを更新し、他のコルーチンからその最新値をコレクトできます。
<!-- Learn more in [Shared mutable state and concurrency](shared-mutable-state-and-concurrency.md). -->

詳細については、[Flow](coroutines-flow.md)、[Channel](channels.md)、および [コルーチンと Flow のチュートリアル](coroutines-and-flows-tutorial.md) を参照してください。

## 次のステップ {id="what-s-next"}

* [コルーチンの基本ガイド](coroutines-basics.md) で、コルーチン、中断関数、ビルダーの基礎を学びます。
* [中断関数の構成](coroutine-context-and-dispatchers.md) で、中断関数を組み合わせてコルーチンパイプラインを構築する方法を確認します。
* IntelliJ IDEA の組み込みツールを使用して [コルーチンをデバッグする](debug-coroutines-with-idea.md) 方法を学びます。
* Flow に特化したデバッグについては、[IntelliJ IDEA を使用した Kotlin Flow のデバッグ](debug-flow-with-idea.md) チュートリアルを参照してください。
* [コルーチンを使用した UI プログラミングガイド](https://github.com/Kotlin/kotlinx.coroutines/blob/master/ui/coroutines-guide-ui.md) を読んで、コルーチンベースの UI 開発について学びます。
* [Android でコルーチンを使用するためのベストプラクティス](https://developer.android.com/kotlin/coroutines/coroutines-best-practices) を確認します。
* [`kotlinx.coroutines` API リファレンス](https://kotlinlang.org/api/kotlinx.coroutines/) を確認してください。