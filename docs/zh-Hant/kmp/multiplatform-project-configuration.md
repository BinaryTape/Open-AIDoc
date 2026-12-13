[//]: # (title: 選擇 Kotlin Multiplatform 專案的配置)

<web-summary>了解如何為 Kotlin Multiplatform 專案選擇模組、存儲庫、相依性以及 iOS 整合配置。</web-summary>

當您將 Kotlin Multiplatform 新增至現有專案或開始一個新專案時，組織程式碼的方式有許多種。通常，您會建立一個或多個 Kotlin Multiplatform 共用模組，並在 Android 與 iOS 應用程式中使用它們。

若要針對您的具體情況選擇最佳方法，請考量以下問題：

* [您如何從 iOS 應用程式取用由 Kotlin Multiplatform 模組產生的 iOS 架構？](#connect-a-kotlin-multiplatform-module-to-an-ios-app)
  您是直接整合、透過 CocoaPods 整合，還是使用 Swift Package Manager (SwiftPM) 整合？
* [您擁有一個還是多個 Kotlin Multiplatform 共用模組？](#module-configurations)
  多個共用模組的 umbrella 模組應該是什麼？
* [您是將所有程式碼儲存在 Monorepo 中，還是分開存放在不同的存儲庫中？](#repository-configurations)
* [您是將 Kotlin Multiplatform 模組架構作為本機相依性還是遠端相依性取用？](#code-sharing-workflow)
* [如果有多個團隊共同處理由 iOS 應用程式取用的共用程式碼，umbrella 模組應該放在何處？](#umbrella-module-placement)

回答這些問題將有助於您為專案挑選最佳配置。

## 將 Kotlin Multiplatform 模組連接至 iOS 應用程式 {id="connect-a-kotlin-multiplatform-module-to-an-ios-app"}

若要在 iOS 應用程式中使用 Kotlin Multiplatform 共用模組，您首先需要從此共用模組產生 [iOS 架構](https://developer.apple.com/library/archive/documentation/MacOSX/Conceptual/BPFrameworks/Concepts/WhatAreFrameworks.html)。接著，您應當將其作為相依性新增至 iOS 專案中。

一般來說，有兩種具有不同實作方式的選項：

* 本機相依性。Kotlin 組建會直接與 iOS 組建進行互動。
* 遠端相依性。Kotlin 組建會產生一個 iOS 架構，然後您再使用封裝管理員將其連接至 iOS 專案。

若要查看所有可用於 iOS 整合的選項，請參閱 [iOS 整合方法](multiplatform-ios-integration-overview.md)。

## 模組配置 {id="module-configurations"}

您可以將所有共用程式碼保留在單一 Kotlin Multiplatform 模組中，也可以將其拆分為數個功能模組。

單一模組是最簡單的設計，非常適合作為起點。隨著共用程式碼的增加，您可以透過將其拆分為功能模組，使專案設定更清晰且更具擴充性。

當有多個模組時，iOS 應用程式仍然取用單一架構：您可以建立一個相依於所有功能模組的 _umbrella 模組_，並從中產生一個 _umbrella 架構_。在一個 iOS 應用程式中包含多個 Kotlin 架構是低效的，因為這會重複 Kotlin 執行階段以及架構之間共用的相依性。

若要了解各個選項的優缺點以及 umbrella 架構的詳細資訊，請參閱[模組配置](multiplatform-project-module-configurations.md)。

## 存儲庫配置 {id="repository-configurations"}

您可以將應用程式與共用程式碼儲存在單一存儲庫中，或分散到多個存儲庫中：

* **Monorepo**。Android 應用程式、iOS 應用程式和共用模組都位於同一個存儲庫中。
* **兩個存儲庫**。Android 應用程式和共用模組位於一個存儲庫中，iOS 應用程式則位於另一個存儲庫中。
* **三個存儲庫**。Android 應用程式、iOS 應用程式和共用模組各自擁有獨立的存儲庫。
* **多個存儲庫**。共用程式碼被拆分為多個獨立進行版本控制的程式庫存儲庫，並由應用程式取用。

若要了解每種配置的詳細資訊，請參閱[存儲庫配置](multiplatform-project-repository-configurations.md)。

## 程式碼共用工作流程 {id="code-sharing-workflow"}

應用程式可以將 Kotlin Multiplatform 共用模組的程式碼作為_本機_相依性取用（作為應用程式組建的一部分從原始碼建置），也可以作為_遠端_相依性取用（如同其他第三方套件一樣進行發佈與取用）。

本機發行讓整個團隊能更輕鬆地處理共用程式碼。遠端發行則能維持應用程式團隊的工作流程不變，但會使共用程式碼的變更較慢傳遞至應用程式。許多團隊會將兩者結合：預設取用遠端相依性，並在開發時切換至本機相依性。

若要了解每種工作流程的優缺點以及如何結合它們，請參閱[程式碼共用工作流程](multiplatform-project-code-sharing-workflow.md)。

## Umbrella 模組放置位置 {id="umbrella-module-placement"}

當共用程式碼被拆分為由多個團隊維護且獨立進行版本控制的庫時，umbrella 模組放置的位置將決定您需要投入多少心力來協調每次更新。

例如，從單獨的存儲庫發佈預先建置的 umbrella 架構會強制所有庫更新都必須透過單一構件進行。對於多團隊的設定，更好的做法是將 umbrella 模組改放在每個 iOS 應用程式的存儲庫中：庫更新分別傳遞給各個應用程式，且每個應用程式都可以選擇自己的庫組合與版本。

若要比較各個選項並查看建議的設定，請參閱 [iOS 應用程式的 Umbrella 模組放置位置](multiplatform-ios-umbrella-module-placement.md)。