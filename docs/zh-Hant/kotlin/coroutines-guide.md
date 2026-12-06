<contribute-url>https://github.com/Kotlin/kotlinx.coroutines/edit/master/docs/topics/</contribute-url>

[//]: # (title: 協同程式指南)

Kotlin 僅在其標準函式庫中提供最少量的低階 API，以便其他程式庫能夠利用協同程式。與許多具有類似功能的其他語言不同，`async` 和 `await` 在 Kotlin 中不是關鍵字，甚至不是其標準函式庫的一部分。此外，Kotlin 的 _暫停函式 (suspending function)_ 概念為非同步操作提供了比 future 和 promise 更安全、更不易出錯的抽象。  

`kotlinx.coroutines` 是由 JetBrains 開發、功能豐富的協同程式庫。它包含許多本指南所涵蓋的高階協同程式原語，包括 `.launch()`、`.async()` 等。 

這是一份關於 `kotlinx.coroutines` 核心功能的指南，透過一系列範例劃分為不同的主題。
如果您偏好透過影片學習，可以觀看 [Sebastian Aigner 的 Kotlin 協同程式：完整 4 小時課程](https://www.youtube.com/watch?v=2kkvXR-J45E)。
它涵蓋協同程式基礎知識，並包含結構化並行、取消、例外處理和 Flow 的實用範例與練習。

若要使用協同程式，請[新增對 `kotlinx-coroutines-core` 模組的相依性](coroutines-basics.md#add-the-kotlinx-coroutines-library-to-your-project)。

## 目錄 {id="table-of-contents"}

* [協同程式基礎](coroutines-basics.md)
* [教學：協同程式與 Flow 簡介](coroutines-and-flows-tutorial.md)
* [取消與逾時](coroutines-cancellation.md)
* [Flow](coroutines-flow.md)
* [組合暫停函式](composing-suspending-functions.md)
* [協同程式上下文與分派器](coroutine-context-and-dispatchers.md)
* [偵錯協同程式](coroutines-debugging.md)
* [Channel](channels.md)
* [協同程式例外處理](exception-handling.md)
* [共用可變狀態與並行](shared-mutable-state-and-concurrency.md)
* [Select 運算式（實驗性）](select-expression.md)
* [教學：使用 IntelliJ IDEA 偵錯協同程式](debug-coroutines-with-idea.md)
* [教學：使用 IntelliJ IDEA 偵錯 Kotlin Flow](debug-flow-with-idea.md)

## 其他參考資料 {id="additional-references"}

* [使用協同程式進行 UI 程式設計指南](https://github.com/Kotlin/kotlinx.coroutines/blob/master/ui/coroutines-guide-ui.md)
* [協同程式設計文件 (KEEP)](https://github.com/Kotlin/KEEP/blob/master/proposals/coroutines.md)
* [完整的 kotlinx.coroutines API 參考](https://kotlinlang.org/api/kotlinx.coroutines/)
* [Android 中的協同程式最佳實務](https://developer.android.com/kotlin/coroutines/coroutines-best-practices)
* [Kotlin 協同程式與 Flow 的其他 Android 資源](https://developer.android.com/kotlin/coroutines/additional-resources)