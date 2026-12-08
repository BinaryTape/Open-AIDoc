[//]: # (title: 協同程式)

應用程式通常需要同時執行多個任務，例如回應使用者輸入、載入資料或更新畫面。
為支援此需求，它們依賴並行（concurrency），讓各項操作能獨立執行而互不阻塞。

並行執行任務最常見的方式是使用執行緒，這是由作業系統管理的獨立執行路徑。
然而，執行緒相對繁重，建立過多執行緒可能會導致效能問題。

為了支援高效率的並行，Kotlin 採用圍繞 _協同程式 (coroutines)_ 構建的非同步程式設計，讓你能使用掛起函式以自然、循序的風格撰寫非同步程式碼。
協同程式是執行緒的輕量替代方案。
它們可以在不阻塞系統資源的情況下掛起，並且對資源相當友善，因此更適合細粒度的並行。

大多數協同程式功能均由 [`kotlinx.coroutines`](https://github.com/Kotlin/kotlinx.coroutines) 程式庫提供，
其中包含用於啟動協同程式、處理並行、操作非同步串流等工具。

如果你是初次接觸 Kotlin 中的協同程式，在深入探討更複雜的主題之前，請先從 [協同程式基本概念](coroutines-basics.md) 指南開始。
本指南透過簡單的範例介紹掛起函式、協同程式建構器與結構化並行的核心概念：

<a href="coroutines-basics.md" as="button" mode="rock" icon="arrow-right" icon-position="right">開始使用協同程式</a>

> 請查看範例專案 [KotlinConf app](https://github.com/JetBrains/kotlinconf-app)，了解協同程式在實際應用中的用法。
> 
{style="tip"}

## 協同程式概念 {id="coroutine-concepts"}

`kotlinx.coroutines` 程式庫提供了用於並行執行任務、組織協同程式執行架構以及管理共享狀態的核心建置區塊。

### 掛起函式與協同程式建構器 {id="suspending-functions-and-coroutine-builders"}

Kotlin 中的協同程式是以掛起函式為基礎構建的，允許程式碼暫停與恢復執行而不阻塞執行緒。
`suspend` 關鍵字用於標記能以非同步方式執行長時間耗時操作的函式。

若要啟動新的協同程式，請使用 [`.launch()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/launch.html) 與 [`.async()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/async.html) 等協同程式建構器。
這些建構器是 [`CoroutineScope`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-scope/) 上的擴充函式，用於定義協同程式的生命週期並提供協同程式上下文。

你可以在 [協同程式基本概念](coroutines-basics.md) 與 [組合掛起函式](composing-suspending-functions.md) 中深入了解這些建構器。

### 協同程式上下文與行為 {id="coroutine-context-and-behavior"}

從 `CoroutineScope` 啟動協同程式會建立一個管理其執行的上下文。
`.launch()` 與 `.async()` 等建構函式會自動建立一組元素，用於定義協同程式的行為：

* [`Job`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-job/) 介面負責追蹤協同程式的生命週期並實現結構化並行。
* [`CoroutineDispatcher`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-dispatcher/) 控制協同程式在何處執行，例如在背景執行緒或 UI 應用程式的主執行緒上。
* [`CoroutineExceptionHandler`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines/-coroutine-exception-handler/) 負責處理未捕獲的例外。

這些元素與其他可能的元素共同構成了 [_協同程式上下文_](coroutine-context-and-dispatchers.md)，預設會從協同程式的父級繼承。
此上下文形成階層結構以實現結構化並行，相關的協同程式可以一起被[取消](coroutines-cancellation.md)，或作為一個整體來[處理例外](exception-handling.md)。

### 非同步 Flow 與共享可變狀態 {id="asynchronous-flow-and-shared-mutable-state"}

Kotlin 提供了數種讓協同程式之間進行通訊的方式。
請根據你希望如何在協同程式之間共享值，選擇下列選項之一：

* [`Flow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-flow/) 僅在有協同程式主動收集時才會產生值。
* [`Channel`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.channels/-channel/) 允許多個協同程式發送與接收值，且每個值只會傳遞給恰好一個協同程式。
* [`SharedFlow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-shared-flow/) 會持續將每個值共享給所有處於作用中的收集協同程式。

當多個協同程式需要存取或更新相同資料時，它們便會 _共享可變狀態_。
若缺乏協調機制，這可能會導致競爭條件（race conditions），使得各項操作以無法預測的方式相互干擾。
若要安全地管理共享可變狀態，請使用 [`StateFlow`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/-state-flow/#) 包裝共享資料。
如此一來，你就可以從一個協同程式更新該資料，並從其他協同程式收集其最新值。
<!-- Learn more in [Shared mutable state and concurrency](shared-mutable-state-and-concurrency.md). -->

欲了解更多資訊，請參閱 [Flow](coroutines-flow.md)、[Channel](channels.md) 以及 [協同程式與 Flow 教學](coroutines-and-flows-tutorial.md)。

## 後續步驟 {id="what-s-next"}

* 在 [協同程式基本概念指南](coroutines-basics.md) 中學習協同程式、掛起函式與建構器的基本原理。
* 在 [組合掛起函式](coroutine-context-and-dispatchers.md) 中探索如何結合掛起函式並建構協同程式管線。
* 了解如何使用 IntelliJ IDEA 中的內建工具[對協同程式進行偵錯](debug-coroutines-with-idea.md)。
* 如需針對 Flow 的專屬偵錯說明，請參閱 [使用 IntelliJ IDEA 偵錯 Kotlin Flow](debug-flow-with-idea.md) 教學。
* 閱讀 [使用協同程式進行 UI 程式設計指南](https://github.com/Kotlin/kotlinx.coroutines/blob/master/ui/coroutines-guide-ui.md) 以了解基於協同程式的 UI 開發。
* 檢視 [在 Android 中使用協同程式的最佳實務](https://developer.android.com/kotlin/coroutines/coroutines-best-practices)。
* 查看 [`kotlinx.coroutines` API 參考](https://kotlinlang.org/api/kotlinx.coroutines/)。