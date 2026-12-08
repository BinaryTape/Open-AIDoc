<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: コルーチンガイド)

Kotlinは、他のライブラリがコルーチンを活用できるようにするために、標準ライブラリでは最小限の低レベルAPIのみを提供しています。同様の機能を持つ他の多くの言語とは異なり、Kotlinでは `async` や `await` はキーワードではなく、標準ライブラリの一部ですらありません。さらに、Kotlinの「_サスペンド関数_（suspending function）」という概念は、FutureやPromiseに比べて、非同期操作に対するより安全でエラーの起きにくい抽象化を提供します。

`kotlinx.coroutines` は、JetBrainsによって開発されたコルーチン用の高機能なライブラリです。このガイドで説明する `.launch()` や `.async()` などをはじめとする、コルーチンを活用した高レベルのプリミティブが数多く含まれています。

本書は、トピックごとに分かれた一連の例を通じて `kotlinx.coroutines` のコア機能について解説するガイドです。
動画での学習を好む場合は、[Kotlin Coroutines: Full 4-Hour Course from Sebastian Aigner](https://www.youtube.com/watch?v=2kkvXR-J45E) をご覧ください。構造化並行性（structured concurrency）、キャンセル処理、例外処理、Flowに関する実践的な例と演習を交えながら、コルーチンの基礎を網羅しています。

コルーチンを使用するには、`kotlinx-coroutines-core` モジュールへの[依存関係を追加](coroutines-basics.md#add-the-kotlinx-coroutines-library-to-your-project)してください。

## 目次 {id="table-of-contents"}

* [コルーチンの基本](coroutines-basics.md)
* [チュートリアル: コルーチンとFlowの紹介](coroutines-and-flows-tutorial.md)
* [キャンセルとタイムアウト](coroutines-cancellation.md)
* [Flow](coroutines-flow.md)
* [サスペンド関数の合成](composing-suspending-functions.md)
* [コルーチンコンテキストとディスパッチャ](coroutine-context-and-dispatchers.md)
* [コルーチンのデバッグ](coroutines-debugging.md)
* [チャネル](channels.md)
* [コルーチンの例外処理](exception-handling.md)
* [共有可変状態と並行性](shared-mutable-state-and-concurrency.md)
* [Select式（実験的）](select-expression.md)
* [チュートリアル: IntelliJ IDEAを使用したコルーチンのデバッグ](debug-coroutines-with-idea.md)
* [チュートリアル: IntelliJ IDEAを使用したKotlin Flowのデバッグ](debug-flow-with-idea.md)

## その他の参考資料 {id="additional-references"}

* [コルーチンを使用したUIプログラミングガイド](https://github.com/Kotlin/kotlinx.coroutines/blob/master/ui/coroutines-guide-ui.md)
* [コルーチン設計ドキュメント (KEEP)](https://github.com/Kotlin/KEEP/blob/master/proposals/coroutines.md)
* [完全なkotlinx.coroutines APIリファレンス](https://kotlinlang.org/api/kotlinx.coroutines/)
* [Androidにおけるコルーチンのベストプラクティス](https://developer.android.com/kotlin/coroutines/coroutines-best-practices)
* [KotlinコルーチンとFlowに関する追加のAndroidリソース](https://developer.android.com/kotlin/coroutines/additional-resources)