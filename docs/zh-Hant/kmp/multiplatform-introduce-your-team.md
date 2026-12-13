[//]: # (title: 如何向你的團隊介紹多平台行動開發)

<web-summary>透過這六項建議了解如何向你的團隊介紹多平台行動應用程式開發，以實現順暢且高效的採用。</web-summary>

在組織中導入新技術和工具總是伴隨著挑戰。你該如何幫助團隊採用[多平台行動應用程式開發方法](cross-platform-mobile-development.topic)來最佳化並簡化工作流程？以下提供一些建議和最佳實務，幫助你有效地向團隊介紹 [Kotlin Multiplatform (KMP)](https://www.jetbrains.com/kotlin-multiplatform/)。這是一項由 JetBrains 打造的開源技術，可讓開發人員在[跨平台共享程式碼](https://kotlinlang.org/docs/multiplatform/multiplatform-share-on-platforms.html)的同時，保留原生程式設計的優勢。

* [以同理心出發](#start-with-empathy)
* [解釋 Kotlin Multiplatform 的運作原理](#explain-how-kotlin-multiplatform-works)
* [使用案例研究展示多平台開發的價值](#use-case-studies-to-demonstrate-the-value-of-multiplatform-development)
* [藉由建立範例專案提供具體證明](#offer-proof-by-creating-a-sample-project)
* [為團隊提出關於多平台開發的問題做好準備](#prepare-for-questions-about-multiplatform-development-from-your-team)
* [在適應期內為團隊提供支援](#support-your-team-during-the-adaptation-period)

## 以同理心出發 {id="start-with-empathy"}

軟體開發是一項團隊運動，每個關鍵決策都需要所有團隊成員的認可。整合任何跨平台技術都會對行動應用程式的開發流程產生顯著影響。因此，在開始將 Kotlin Multiplatform 整合至專案之前，你需要先向團隊介紹這項技術，並循序漸進引導他們了解其採用的價值。

了解專案中的團隊成員是成功整合的第一步。你的主管負責在最短時間內交付最高品質的功能。對他們而言，任何新技術都是一種風險。而你的同事也有不同的考量視角。他們擁有使用「原生」技術堆疊建置應用程式的經驗。他們知道如何編寫 UI 與商業邏輯、處理相依性、測試以及在 IDE 中偵錯程式碼，並且已經對所使用的語言駕輕就熟。切換到不同的生態系統總是令人感到不便，因為這意味著要離開舒適圈。

有鑑於此，在提倡轉向 Kotlin Multiplatform 時，請做好面對許多偏見並回答大量問題的準備。在溝通時，永遠不要忽視團隊的需求。以下的一些建議可能有助於準備你的說詞。

**重點提示：** 成功採用 Kotlin Multiplatform 的第一步，是在改變既有工作流程之前，先了解 Android 開發者、iOS 開發者、技術主管以及產品專案關係人的疑慮。

## 解釋 Kotlin Multiplatform 的運作原理 {id="explain-how-kotlin-multiplatform-works"}

在這個階段，你需要展示使用 Kotlin Multiplatform 能為專案帶來哪些價值，並消除團隊對跨平台行動應用程式可能存在的偏見與疑慮。

KMP 自從 Alpha 版本發布以來，就已廣泛應用於生產環境。因此，JetBrains 收集了廣泛的回饋，並在[穩定版本](https://blog.jetbrains.com/kotlin/2023/11/kotlin-multiplatform-stable/)中提供了更出色的開發體驗。

* **能夠使用所有 iOS 和 Android 功能** – 每當無法在共享程式碼中完成任務，或想要使用特定的原生功能時，都可以使用 [expect/actual](multiplatform-expect-actual.md) 模式無縫編寫平台專用程式碼。
* **無縫的效能** – 以 Kotlin 編寫的共享程式碼會針對不同的目標編譯成不同的輸出格式：Android 為 Java 位元組碼，iOS 則為[原生二進位檔](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)。因此，在平台上執行這段程式碼時不會產生額外的執行時開銷，且效能可與[原生應用程式](native-and-cross-platform.topic)相媲美。
* **與舊版程式碼相容** – 無論專案規模多大，既有程式碼都不會阻礙你整合 Kotlin Multiplatform。你可以隨時開始編寫跨平台程式碼，並將其作為常規相依項連接至 iOS 和 Android 應用程式；或者也可以直接使用現有程式碼，將其修改為與 iOS 相容。

Kotlin Multiplatform 還能改善各平台團隊之間的協作。根據 [KMP 2024 年第二季度調查](https://kotlinlang.org/docs/multiplatform/kmp-overview.html)，55% 的使用者表示在採用 Kotlin Multiplatform 後協作有所改善，而 65% 的使用者表示效能與品質有所提升。

能夠解釋技術**如何**運作至關重要，因為沒有人喜歡看似憑空變出魔法的論據。如果有任何不清楚的地方，大家往往會往壞處想，因此切記不要犯下「以為某件事太顯而易見而不必解釋」的錯誤。相反地，在進入下一階段之前，請盡可能清楚解釋所有基本概念。這份關於[多平台程式設計](get-started.topic)的文件可協助你系統化知識，為此過程做好準備。

**重點提示：** Kotlin Multiplatform 讓團隊能逐步推行程式碼共享，同時保留直接存取平台 API、原生效能以及現有的 Android 和 iOS 程式碼庫。

## 使用案例研究展示多平台開發的價值 {id="use-case-studies-to-demonstrate-the-value-of-multiplatform-development"}

理解多平台技術的運作方式是必要的，但光是這樣還不夠。你的團隊需要看到採用它的好處，而且展示這些好處的方式應該要與你的產品切身相關。

在此階段，你需要說明在產品中使用 Kotlin Multiplatform 的主要益處。其中一種方法是分享其他已經從跨平台行動開發中獲益的企業故事。這些團隊（尤其是具有相似產品目標的團隊）的成功經驗，可能會成為最終決策的關鍵因素。

引用已在生產環境中使用 Kotlin Multiplatform 的各家公司案例研究，能大幅增強說服力：

* **Booking.com**。藉由將 Kotlin Multiplatform 應用於其實驗程式庫，Booking.com 在減少重複實作工作的同時，保持了實驗行為在 Android 與 iOS 之間的一致性。  
  [深入了解案例研究](https://kotlinlang.org/case-studies/#booking)

* **Duolingo**。Kotlin Multiplatform 協助 Duolingo 加速開發進度，並在 Android 和 iOS 上一致地推出功能。  
  [深入了解案例研究](https://kotlinlang.org/case-studies/#duolingo)

* **Sony**。Sony 從原本各自獨立的原生開發計劃，轉向採用結合 Compose Multiplatform 的 Kotlin Multiplatform，以打造共享的配套應用程式。  
  [深入了解案例研究](https://kotlinlang.org/case-studies/#sony)

* **McDonald's**。麥當勞在其 Global Mobile App 中運用 Kotlin Multiplatform 打造了可在跨平台共享的程式碼庫，消除了對冗餘程式碼庫的需求。  
  [深入了解案例研究](https://kotlinlang.org/case-studies/#mcdonalds-umain)

* **Netflix**。在 Kotlin Multiplatform 的協助下，Netflix 最佳化了產品可靠度與交付速度，這對於滿足客戶需求至關重要。  
  [深入了解案例研究](https://netflixtechblog.com/netflix-android-and-ios-studio-apps-kotlin-multiplatform-d6d4d8d25d23)

* **Forbes**。透過在 iOS 與 Android 之間共享超過 80% 的邏輯，富比士現在能同時在兩個平台發布新功能，同時仍保有依平台進行自訂的靈活性。  
  [深入了解案例研究](https://www.forbes.com/sites/forbes-engineering/2023/11/13/forbes-mobile-app-shifts-to-kotlin-multiplatform/)

* **9GAG**。在嘗試了 Flutter 與 React Native 之後，9GAG 逐步採用了 Kotlin Multiplatform，如今它幫助團隊更快交付功能，並為使用者提供一致的體驗。  
  [深入了解案例研究](https://raymondctc.medium.com/adopting-kotlin-multiplatform-mobile-kmm-on-9gag-app-dfe526d9ce04)

[![從 Kotlin Multiplatform 成功案例中汲取經驗](kmp-success-stories.svg){width="700"}](https://www.jetbrains.com/help/kotlin-multiplatform-dev/case-studies.html)

**重點提示：** 來自 Booking.com、Duolingo、Sony 和 9GAG 的生產環境實例，能幫助團隊依據真實數據而非純粹的理論優勢來評估 Kotlin Multiplatform。

## 藉由建立範例專案提供具體證明 {id="offer-proof-by-creating-a-sample-project"}

理論固然很好，但落實於實務終究是最重要的。為了讓你的論點更具說服力並展示多平台行動應用開發的潛力，你可以撥出一些時間[使用 Kotlin Multiplatform 建立專案](https://kotlinlang.org/docs/mpp-get-started.html)，並將成果帶給團隊進行討論。你的原型可以是一個從頭開始撰寫的測試專案，用於展示應用程式所需的功能。
[使用 Ktor 和 SQLDelight 建立多平台應用程式 – 教學](multiplatform-ktor-sqldelight.md)為此流程提供了良好的引導。

透過在現有專案中進行實驗，你可能會產生更具相關性的範例。
你可以挑選一個以 Kotlin 實作的現有功能並將其轉換為跨平台，
或者在現有專案中建立一個新的 Multiplatform 模組，
從待辦清單底部挑選一個非優先功能，並在共享模組中進行實作。
[讓你的 Android 應用程式在 iOS 上運作 – 教學](multiplatform-integrate-in-existing-app.md)提供了基於範例專案的逐步指南。

## 為團隊提出關於多平台開發的問題做好準備 {id="prepare-for-questions-about-multiplatform-development-from-your-team"}

無論你的說辭多麼詳盡，團隊都會提出許多問題。請仔細傾聽並耐心回答所有問題。你可能會發現大部分問題來自團隊中的 iOS 開發者，因為他們平時在日常開發中並不習慣看到 Kotlin。以下列出的常見問題清單可以為你提供協助：

### Q: 我聽說基於跨平台技術的應用程式可能會被 App Store 拒絕上架。承擔這個風險值得嗎？ {id="q-i-heard-applications-based-on-cross-platform-technologies-can-be-rejected-from-the-app-store-is-taking-this-risk-worth-it"}

A: Apple Store 對於發布應用程式有嚴格的審查指南。其中一項限制是應用程式不得下載、安裝或執行任何引入或變更應用程式特性或功能性的程式碼（[App Store 審查指南 2.5.2](https://developer.apple.com/app-store/review/guidelines/#software-requirements)）。這與某些跨平台技術相關，但對 Kotlin Multiplatform 並不適用。共享的 Kotlin 程式碼會透過 [Kotlin/Native](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html) 編譯為原生二進位檔，並將常規的 iOS 框架打包進應用程式中，不具備動態執行程式碼的能力。

### Q: 多平台專案是使用 Gradle 建置的，而 Gradle 的學習曲線非常陡峭。這是否意味著我現在需要花費大量時間來設定專案？ {id="gradle-time-spent"}

A: 其實不需要。圍繞建置 Kotlin 行動應用程式的工作流程有許多組織方式。首先，可以僅由 Android 開發者負責建置，在此情況下，iOS 團隊只需編寫程式碼，甚至只需使用產生的建置產物。在處理需要使用 Gradle 的任務時，你也可以舉辦工作坊或實踐配對程式設計，以提升團隊的 Gradle 技能。你可以探索[多平台專案組織團隊合作的各種方式](https://kotlinlang.org/docs/multiplatform/multiplatform-project-configuration.html)，並選擇最適合你團隊的方式。

當只有 Android 團隊成員處理共享程式碼時，iOS 開發者甚至不需要學習 Kotlin。而當你準備好讓團隊進入下一階段——由每個人都為共享程式碼做出貢獻時，這個過渡也不會花費太多時間。Swift 和 Kotlin 在語法與功能性上的相似之處，大幅減少了學習閱讀和編寫共享 Kotlin 程式碼所需的工作量。[親自嘗試 Kotlin Koans](https://play.kotlinlang.org/koans/overview)，這是一系列練習，可讓你熟悉 Kotlin 語法與常用慣用法。

JetBrains 正在開發 [Kotlin Toolchain](https://kotlinlang.org/docs/multiplatform/kotlin-toolchain.html)，它是 Amper 的官方演進版，也是 Kotlin 專案的統一入口點。它提供單一 `kotlin` 指令來建立、建置、執行、測試與發布專案。Kotlin Toolchain 目前處於 Alpha 階段且正在積極開發中，因此 Gradle 仍然是設定生產環境 Kotlin Multiplatform 專案的成熟方案。

### Q: Kotlin Multiplatform 可以用於生產環境了嗎？ {id="q-is-kotlin-multiplatform-production-ready"}

A: 可以。Kotlin Multiplatform 自 2023 年 11 月起就已[穩定發布](https://blog.jetbrains.com/kotlin/2023/11/kotlin-multiplatform-stable/)，並已廣泛用於從新創公司到跨國企業的生產環境中。[Kotlin Multiplatform 案例研究](https://kotlinlang.org/case-studies/)中介紹了包括 Google、Duolingo、McDonald's、Booking.com、Philips、Sony、Cash App 和 Bolt 等公司。

團隊可以透過共享特定商業邏輯來[逐步採用 Kotlin Multiplatform](https://blog.jetbrains.com/kotlin/2026/04/helping-decision-makers-say-yes-to-kmp/)，或者更廣泛地使用它，包括透過 Compose Multiplatform 共享 UI。深入了解更多[真實世界中的 Kotlin 與 Compose Multiplatform 使用案例](https://kotlinlang.org/docs/multiplatform/use-cases-examples.html)。

### Q: iOS 開發者是否需要學習 Kotlin 才能為 Kotlin Multiplatform 專案做出貢獻？ {id="q-do-ios-developers-need-to-learn-kotlin-to-contribute-to-a-kotlin-multiplatform-project"}

A: 不一定。你的團隊可以設定專案，讓 Android 或 Kotlin 開發者維護共享程式碼，而 iOS 開發者則將產生的共享模組當作標準的 iOS 框架來使用。如果團隊稍後決定讓 iOS 開發者直接為共享程式碼做出貢獻，他們可以循序漸進地學習 Kotlin。Kotlin 與 Swift 共享許多語言概念和語法模式，這讓過渡變得更容易。

### Q: iOS 開發者可以繼續在 Kotlin Multiplatform 中使用 SwiftUI 或 UIKit 嗎？ {id="q-can-ios-developers-continue-using-swiftui-or-uikit-with-kotlin-multiplatform"}

A: 可以。[Kotlin Multiplatform 不要求團隊替換原生 iOS UI 框架](kmp-for-ios.topic#myth-adopting-kotlin-multiplatform-means-no-more-swift)。你可以使用 Kotlin 共享商業與資料邏輯，同時繼續完全使用 SwiftUI 或 UIKit 建立 iOS 介面。希望共享 UI 的團隊也可以選擇使用 Compose Multiplatform。

### Q: iOS 開發者該如何偵錯共享 Kotlin 程式碼中的問題？ {id="q-how-do-ios-developers-debug-problems-in-shared-kotlin-code"}

A: [Kotlin Multiplatform 工具支援偵錯 iOS 應用程式中使用的共享 Kotlin 程式碼](kmp-for-ios.topic)。團隊還應該決定如何分配共享模組的責任。有些團隊讓所有行動開發者都為共享程式碼做出貢獻，而有些團隊則最初將責任指派給具有 Kotlin 經驗的開發者，並逐漸擴大貢獻者群體。

### Q: 採用 Kotlin Multiplatform 是否意味著要合併 Android 和 iOS 團隊？ {id="q-does-adopting-kotlin-multiplatform-mean-combining-the-android-and-ios-teams"}

A: 不一定。Kotlin Multiplatform 支援多種協作模型。各平台團隊可以保持獨立，同時共享選定的模組；或者開發者可以逐步走向共同維護通用程式碼的方式。適合的模型取決於既有的團隊結構以及專案預計共享的程式碼量。

### Q: 實作應用程式商業邏輯的多平台程式庫不夠多，尋找原生替代方案容易得多。為什麼我應該選擇 Kotlin Multiplatform？ {id="not-enough-libraries"}

A: Kotlin Multiplatform 生態系統正在蓬勃發展，並受到全球許多 Kotlin 開發者的積極培育。只要看看這些年來 KMP 程式庫數量的增長速度就知道了。

![歷年 Kotlin Multiplatform 程式庫數量](kmp-libraries-over-years.png){width=700}

你也可以瀏覽 [Kotlin Multiplatform 程式庫](https://klibs.io/)，尋找支援你的目標平台且符合你的使用案例的程式庫。

對於身處 Kotlin Multiplatform 開源社群的 iOS 開發者來說，現在也是一個絕佳的時機，因為社群對 iOS 經驗需求若渴，並且有大量機會能為 iOS 專屬貢獻贏得認可。

團隊對多平台行動開發鑽研得越深，他們的問題就會越有趣且越複雜。如果你不知道答案，別擔心——Kotlin Multiplatform 在 Kotlin Slack 中擁有龐大且熱心支援的社群，並設有專門的 [#multiplatform](https://slack-chats.kotlinlang.org/c/multiplatform) 頻道，許多已在使用它的開發者都可以在那裡為你提供協助。如果你能[與我們分享](mailto:kotlin.multiplatform.feedback@kotlinlang.org)團隊提出最普遍的問題，我們將不勝感激。這些資訊將幫助我們了解文件中需要涵蓋哪些主題。

**重點提示：** 及早解決有關 iOS 開發、Gradle、工具、程式庫以及生產就緒性的疑慮，能消除採用 Kotlin Multiplatform 的常見阻礙。

## 在適應期內為團隊提供支援 {id="support-your-team-during-the-adaptation-period"}

在決定採用 Kotlin Multiplatform 之後，團隊在嘗試新技術時將會有一段適應期。而你的任務還沒有結束！透過為團隊成員提供持續的支援，你可以減少團隊深入探索該技術並取得初步成果所需的時間。

以下是一些關於如何在此階段為團隊提供支援的訣竅：

* 在「Kotlin Multiplatform：常見問題」Wiki 頁面上整理在前一階段被問到的問題，並與團隊共享。
* 建立一個 _#kotlin-multiplatform-support_ Slack 頻道，並成為該頻道中最活躍的使用者。
* 舉辦一場帶有爆米花和披薩的非正式團隊建立活動，一起觀看關於 Kotlin Multiplatform 的教學或具啟發性的影片。以下是幾個不錯的影片選擇：
   * [Getting Started With KMP: Build Apps for iOS and Android With Shared Logic and Native UIs](https://www.youtube.com/live/zE2LIAUisRI?si=V1cn1Pr-0Sjmjzeu) 
   * [Build Apps for iOS, Android, and Desktop With Compose Multiplatform](https://www.youtube.com/live/IGuVIRZzVTk?si=WFI3GelN7UDjfP97) 
   * [iOS Development With Kotlin Multiplatform: Tips and Tricks](https://www.youtube.com/watch?v=eFzy1BRtHps) 
   * [Kotlin Multiplatform for Teams by Kevin Galligan](https://www.youtube.com/watch?v=-tJvCOfJesk)

現實情況是，你可能無法在一天甚至一週內改變人們的想法與信念。但耐心以及對同事需求的重視，無疑會帶來成效。

JetBrains 團隊期待聆聽[你使用 Kotlin Multiplatform 的經驗故事](mailto:kotlin.multiplatform.feedback@kotlinlang.org)。

_特別感謝 [Touchlab 團隊](https://touchlab.co) 協助撰寫本文。_

## 後續步驟 {id="next-steps"}

一旦你的團隊準備好評估 Kotlin Multiplatform，請選擇最符合專案需求的途徑。

### 嘗試 Kotlin Toolchain {id="try-kotlin-toolchain"}

請依照 [Kotlin Toolchain 入門指南](kotlin-toolchain.md)來設定、建置並執行你的第一個 Kotlin Multiplatform 專案。

### 嘗試 Kotlin Multiplatform {id="try-kotlin-multiplatform"}

請參閱[開始使用 Kotlin Multiplatform](get-started.topic)，了解建立和執行第一個多平台應用程式的方法。

### 將 Kotlin Multiplatform 新增至現有專案 {id="add-kotlin-multiplatform-to-an-existing-project"}

從將適合的功能或商業邏輯的一部分移至共享程式碼開始循序漸進。依照[遷移與整合指南](https://kotlinlang.org/docs/multiplatform/multiplatform-integrate-in-existing-app.html)了解如何在不重寫現有應用程式的情況下引入 Kotlin Multiplatform。

### 同時共享邏輯與 UI {id="share-both-logic-and-ui"}

如果你的團隊希望共享使用者介面程式碼以及應用程式邏輯，請瀏覽 [Compose Multiplatform](https://kotlinlang.org/docs/multiplatform/compose-multiplatform.html)。

### 評估 Kotlin Multiplatform 是否適合你的團隊 {id="evaluate-whether-kotlin-multiplatform-is-right-for-your-team"}

如果你的團隊仍在考慮是否採用，請探索以下資源：

* [什麼是 Kotlin Multiplatform？](https://kotlinlang.org/docs/multiplatform/kmp-overview.html)
* [採用 Kotlin Multiplatform 並為你的專案注入強大動力的十大理由](https://kotlinlang.org/docs/multiplatform/multiplatform-reasons-to-try.html)
* [生產環境中的 Kotlin 與 Compose Multiplatform：真實世界使用案例](https://kotlinlang.org/docs/multiplatform/use-cases-examples.html)
* [Kotlin Multiplatform 案例研究](https://kotlinlang.org/case-studies/)

## 常見問題 {id="frequently-asked-questions"}

### Q: 我該如何向我的開發團隊介紹 Kotlin Multiplatform？ {id="q-how-do-i-introduce-kotlin-multiplatform-to-my-development-team"}

**A:** 首先確定 Kotlin Multiplatform 可以為你的專案解決哪些問題。解釋程式碼共享的運作方式、提供類似公司的範例，並在提出更廣泛的採用建議之前，透過小型的概念驗證（Proof of Concept）來驗證此方法。

### Q: 團隊應該如何開始採用 Kotlin Multiplatform？ {id="q-how-should-a-team-start-adopting-kotlin-multiplatform"}

**A:** 從現有專案中規模較小且定義明確的部分開始，例如網路連線、資料處理、驗證或跨平台共享的其他商業邏輯。Kotlin Multiplatform 支援循序漸進的採用，因此團隊不需要重寫應用程式，也不需要從一開始就共享所有程式碼。

### Q: 哪些公司在生產環境中使用 Kotlin Multiplatform？ {id="q-which-companies-use-kotlin-multiplatform-in-production"}

**A:** 在生產環境中使用 Kotlin Multiplatform 的公司包括 Google、Duolingo、McDonald's、Booking.com、Sony、Philips、Cash App、Bolt、9GAG 以及跨越多種產業和專案架構的許多其他公司。請至 [Kotlin Multiplatform 案例研究](https://kotlinlang.org/case-studies/?type=multiplatform)頁面探索更多範例。

### Q: 在團隊決定嘗試 Kotlin Multiplatform 之後，我應該從何處著手？ {id="q-where-should-i-start-after-my-team-decides-to-try-kotlin-multiplatform"}

**A:** 從 [Kotlin Multiplatform 快速入門](quickstart.md)開始，或建置一個小型的概念驗證應用程式。針對現有的 Android 專案，請依照[遷移教學](https://kotlinlang.org/docs/multiplatform/multiplatform-integrate-in-existing-app.html)，逐步將合適的邏輯移至共享模組中。