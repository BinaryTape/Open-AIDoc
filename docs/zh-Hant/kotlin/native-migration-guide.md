[//]: # (title: 遷移至新的記憶體管理器)

> Kotlin 1.9.20 已完全移除對舊版記憶體管理器的支援。請將您的專案遷移至
> 自 Kotlin 1.7.20 起預設啟用的目前記憶體模型。
>
{style="note"}

本指南將新的 [Kotlin/Native 記憶體管理器](native-memory-manager.md) 與舊版進行比較，並說明如何遷移您的專案。

新記憶體管理器最顯著的變更是解除了物件共享的限制。您不再需要凍結（freeze）物件即可在執行緒之間共享，具體而言：

* 頂層屬性可由任何執行緒存取和修改，而無需使用 `@SharedImmutable`。
* 透過互通傳遞的物件可由任何執行緒存取和修改，而無需凍結。
* `Worker.executeAfter` 不再要求操作必須被凍結。
* `Worker.execute` 不再要求生產者回傳隔離的物件子圖（isolated object subgraph）。
* 包含 `AtomicReference` 與 `FreezableAtomicReference` 的循環參照不會導致記憶體洩漏。

除了更輕鬆的物件共享之外，新記憶體管理器還帶來了其他重大變更：

* 全域屬性改為在首次存取定義該屬性的檔案時才延遲初始化。先前，全域屬性是在程式啟動時進行初始化。作為因應措施，您可以使用 `@EagerInitialization` 註解來標記必須在程式啟動時初始化的屬性。在使用之前，請查閱其[文件](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native/-eager-initialization/)。
* `by lazy {}` 屬性支援執行緒安全模式，且不處理未受限的遞迴（unbounded recursion）。
* 從 `Worker.executeAfter` 的 `operation` 中逃逸的例外，會如同在執行階段其他部分一樣進行處理：嘗試執行使用者定義的未處理例外攔截常式（unhandled exception hook），若未找到該攔截常式或其本身因例外而失敗，則終止程式。
* 凍結已被棄用且一律停用。

請遵循以下指導方針，將您的專案從舊版記憶體管理器遷移：

## 更新 Kotlin {id="update-kotlin"}

新的 Kotlin/Native 記憶體管理器自 Kotlin 1.7.20 起已預設啟用。請檢查 Kotlin 版本，必要時[更新至最新版本](releases.md#update-to-a-new-kotlin-version)。

## 更新相依性 {id="update-dependencies"}

<deflist type="medium">
    <def title="kotlinx.coroutines">
        <p>更新至 1.6.0 或更高版本。請勿使用帶有 <code>native-mt</code> 後綴的版本。</p>
        <p>對於新的記憶體管理器，您還應牢記一些特性：</p>
        <list>
            <li>由於不需要凍結，所有常見基元（通道、Flow、協同程式）都能跨越 Worker 邊界運作。</li>
            <li>在 Linux 和 Windows 上，<code>Dispatchers.Default</code> 背後由 Worker 集區支援，在 Apple 目標上則由全域佇列支援。</li>
            <li>使用 <code>newSingleThreadContext</code> 建立由 Worker 支援的協同程式分發器（coroutine dispatcher）。</li>
            <li>使用 <code>newFixedThreadPoolContext</code> 建立由 <code>N</code> 個 Worker 組成的集區支援的協同程式分發器。</li>
            <li><code>Dispatchers.Main</code> 在 Darwin 上由主佇列支援，在其他平台上則由獨立的 Worker 支援。</li>
        </list>
    </def>
    <def title="Ktor">
        更新至 2.0 或更高版本。
    </def>
    <def title="其他相依性">
        <p>大多數程式庫應該無需任何變更即可正常運作，但可能存在例外情況。</p>
        <p>請確保將相依性更新至最新版本，且舊版與新版記憶體管理器的程式庫版本之間沒有差異。</p>
    </def>
</deflist>

## 更新您的程式碼 {id="update-your-code"}

若要支援新的記憶體管理器，請移除受影響 API 的使用：

| 舊 API                                                                                                                                          | 處理方式                                                                                                                           |
|-------------------------------------------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------|
| [`@SharedImmutable`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native.concurrent/-shared-immutable/)                                  | 您可以移除所有用法，儘管在新記憶體管理器中使用此 API 並不會產生警告。                                                             |
| [`FreezableAtomicReference` 類別](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native.concurrent/-freezable-atomic-reference/)            | 請改用 [`AtomicReference`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native.concurrent/-atomic-reference/)。               |
| [`FreezingException` 類別](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native.concurrent/-freezing-exception/)                         | 移除所有用法。                                                                                                                    |
| [`InvalidMutabilityException` 類別](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native.concurrent/-invalid-mutability-exception/)      | 移除所有用法。                                                                                                                    |
| [`IncorrectDereferenceException` 類別](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native/-incorrect-dereference-exception/)           | 移除所有用法。                                                                                                                    |
| [`freeze()` 函式](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native.concurrent/freeze.html)                                            | 移除所有用法。                                                                                                                    |
| [`isFrozen` 屬性](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native.concurrent/is-frozen.html)                                         | 您可以移除所有用法。由於凍結已被棄用，此屬性一律回傳 `false`。                                                                     |                                                                                                                  
| [`ensureNeverFrozen()` 函式](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native.concurrent/ensure-never-frozen.html)                    | 移除所有用法。                                                                                                                    |
| [`atomicLazy()` 函式](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native.concurrent/atomic-lazy.html)                                   | 請改用 [`lazy()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/lazy.html)。                                                |
| [`MutableData` 類別](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native.concurrent/-mutable-data/)                                       | 請改用任何常規集合。                                                                                                               |
| [`WorkerBoundReference<out T : Any>` 類別](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native.concurrent/-worker-bound-reference/)     | 直接使用 `T`。                                                                                                                    |
| [`DetachedObjectGraph<T>` 類別](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.native.concurrent/-detached-object-graph/)                 | 直接使用 `T`。若要透過 C 互通傳遞該值，請使用 [StableRef 類別](https://kotlinlang.org/api/latest/jvm/stdlib/kotlinx.cinterop/-stable-ref/)。 |

## 後續步驟 {id="what-s-next"}

* [進一步了解新的記憶體管理器](native-memory-manager.md)
* [查看與 Swift/Objective-C ARC 整合的具體細節](native-arc-integration.md)
* [了解如何安全地從不同協同程式參照物件](native-faq.md#how-do-i-reference-objects-safely-from-different-coroutines)