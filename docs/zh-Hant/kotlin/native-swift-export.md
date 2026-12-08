[//]: # (title: 透過 Swift export 實現與 Swift 的互通性)

<primary-label ref="beta"/>

Kotlin 透過目前處於 Beta 階段的 Swift export 提供與 Swift 的互通性。Swift export 讓您可以直接匯出 Kotlin 原始碼，並以符合 Swift 慣用語法的方式呼叫 Kotlin 程式碼，不再需要 Objective-C 標頭檔。

Swift export 簡化了 Apple 目標平台的多平台開發。例如，若您的 Gradle 專案中包含頂層函式、密封階層結構或 `kotlinx.coroutines` flow，Swift export 會產生符合語言慣例的 Swift API，並具備整潔、專案專屬的匯入，擺脫令人困惑的 Objective-C 底線與重組名稱。

以下是 Swift export 的主要特性：

* **多模組支援**。每個 Gradle 專案都會匯出為獨立的 Swift 模組，進而簡化函式呼叫。
* **密封階層結構**。Swift export 會為每個密封型別產生一個 `sealedType()` 函式，以在 Swift 中實現窮舉的 `switch` 陳述式。
* **軟件包支援**。Kotlin 軟件包在匯出過程中會被明確保留，避免在產生的 Swift 程式碼中發生命名衝突。
* **SwiftPM 支援**。Swift export 可以產生供 iOS 專案使用的 Swift 軟件包。
* **型別別名**。Kotlin 型別別名會匯出並保留在 Swift 中，從而提高可讀性。
* **針對基本型別增強的可 null 性**。與 Objective-C 互通性需要將 `Int?` 等型別裝箱到 `KotlinInt` 等包裝類別中以保留可 null 性不同，Swift export 直接轉換可 null 性資訊。
* **多載**。您可以在 Swift 中毫無歧義地呼叫 Kotlin 的多載函式。
* **收合規則**。您可以透過 `rootPackage` 屬性從產生的 Swift 程式碼中移除通用的軟件包前綴。
* **模組名稱自訂**。您可以在 Kotlin 專案的 Gradle 配置中自訂產生的 Swift 模組名稱。
* **並行支援**。您可以順暢地從 Swift 呼叫暫停（suspending）Kotlin 程式碼，並且開箱即用地將 `kotlinx.coroutines` flow 匯出為 Swift 的 `AsyncSequence`。
* **[跨語言繼承](native-swift-export-mappings.md#cross-language-inheritance)**。您可以從 Swift 實作 Kotlin 介面並為 Kotlin 類別建立子類別，這實現了[反向匯入](native-lib-import-stability.md#swift-library-import)模式。

## 在 Swift export 與 Objective-C 互通性之間做出選擇 {id="choose-between-swift-export-and-objective-c-interop"}

Swift export 會編譯您的 Kotlin 程式碼，並為匯出的模組產生 Swift API。它會解析匯出圖，為該模組及其相依項產生 Swift 宣告，並產生供 Xcode 使用的 Swift 軟件包或靜態程式庫。每個匯出的 Gradle 模組都會成為一個 Swift 模組。與 Objective-C 互通性不同，Swift export 不會透過 Objective-C 架構公開 Kotlin。產生的 API 會直接將 Kotlin 宣告對應至 Swift，而不是透過 Objective-C 標頭檔進行路由傳送。

在以下情況下選擇 Swift export：

* 您希望每個匯出的 Gradle 模組都有獨立的 Swift 模組。
* 您想要原生的 Swift API，而不是 Objective-C 架構。
* 您需要直接支援現代 Swift 並行、`AsyncSequence` 和跨語言繼承。
* 您可以滿足最低需求，包括 Kotlin 2.5.0 或更新版本、Xcode 16 或更新版本，以及 Apple 部署目標（iOS 和 tvOS 18.0 或更新版本、macOS 15.0 或更新版本，以及 watchOS 11.0 或更新版本）。

在以下情況下保留 Objective-C 互通性：

* 您的專案仍依賴 CocoaPods 或現有的 Objective-C 架構。
* 您的應用程式必須支援低於 iOS 18.0、macOS 15.0、tvOS 18.0 或 watchOS 11.0 的 Apple 部署目標。
* 您有呼叫 Kotlin/Native 的 Objective-C 程式碼。使用 Objective-C 互通性時，產生的 Objective-C 標頭檔可以同時從 Objective-C 和 Swift 呼叫，而 Swift export 只能從 Swift 呼叫。
* 您尚未準備好重寫遷移所需的所有 Swift 呼叫點。

Swift export 和 Objective-C 互通性可以並存於同一個 Gradle 模組中，但請勿將兩者連結到同一個 Xcode 目標，因為這會嵌入兩個 Kotlin 執行階段。如果您的專案有多個 Apple 目標，請一次遷移一個。

<p></p> <!-- workaround for MRK057: Paragraph can only contain inline elements -->
<panels columns="2">
    <panel>
        <title>設定</title>
        <p>在您的多平台專案中設定 Swift export。</p>
        <a href="native-swift-export-setup.md" as="button" icon="arrow-right" icon-position="right">設定</a>
    </panel>
    <panel>
        <title>遷移</title>
        <p>從 Objective-C 互通性遷移至 Swift export。</p>
        <a href="native-swift-export-migration-guide.md" as="button" icon="arrow-right" icon-position="right">遷移</a>
    </panel>
</panels>

若要進一步了解 Kotlin 概念如何對應至 Swift，請參閱 [Kotlin 與 Swift 之間的對應](native-swift-export-mappings.md)。查看 [`swift-export-sample`](https://github.com/Kotlin/swift-export-sample) 專案，作為 Swift export 配置與 Kotlin 到 Swift 對應的可執行範例。

## 提供回饋 {id="leave-feedback"}

我們計劃在未來的 Kotlin 版本中擴充並穩定 Swift export，以改善 Kotlin 與 Swift 之間的互通性。您可以留下您的回饋：

* 在 Kotlin Slack 中 – [獲取邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)並加入 [#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9) 頻道。
* 在 [YouTrack](https://kotl.in/issue) 中回報問題。

## 後續步驟 {id="what-s-next"}

* [為您的專案設定 Swift export](native-swift-export-setup.md)
* [查看 Kotlin 宣告如何對應至 Swift](native-swift-export-mappings.md)
* [從 Objective-C 互通性遷移至 Swift export](native-swift-export-migration-guide.md)