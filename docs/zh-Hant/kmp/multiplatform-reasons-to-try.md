[//]: # (title: 採用 Kotlin Multiplatform 並為專案增強動力的十個理由)

<web-summary>探索為何應該在專案中使用 Kotlin Multiplatform 的十個理由。查看來自各家公司的真實案例，並開始在你的多平台開發中使用這項技術。</web-summary>

在當今多元的技術環境中，
開發人員面臨著建置能夠在各平台間順暢運作， 
同時最佳化開發時間並提高使用者生產力的應用程式挑戰。 
Kotlin Multiplatform (KMP) 提供了解決方案，讓你能為多個平台建立應用程式， 
促進跨平台程式碼重複使用，同時保留原生程式設計的優勢。

在本文中，我們將探討開發人員應該考慮在既有或新專案中使用 
Kotlin Multiplatform 的十個理由，以及為何 KMP 會持續獲得廣大關注。

**採用率持續穩定上升：** 根據最近兩次的[開發者生態系統調查](https://devecosystem-2025.jetbrains.com/)，Kotlin Multiplatform 的使用率在短短一年內成長了一倍以上——從 2024 年的 7% 增加至 2025 年的 18%。這種快速成長凸顯了該技術日益增長的動能，以及開發人員對它的信任。

![在最近兩次開發者生態系統調查的受訪者中，KMP 使用率從 2024 年的 7% 增長至 2025 年的 18%](kmp-growth-deveco.svg){width=700}

## 為何你應該在專案中嘗試 Kotlin Multiplatform {id="why-you-should-try-kotlin-multiplatform-in-your-projects"}

無論你是希望提高開發效率，還是想探索新技術，
這篇文章都將對你有所幫助。
本文說明了 Kotlin Multiplatform 的一些實際優勢， 
例如簡化開發流程、支援多個平台，以及提供強大的工具生態系統。
你還能從中了解來自真實公司的個案研究。

1. [Kotlin Multiplatform 協助你避免程式碼重複](#1-kotlin-multiplatform-helps-you-avoid-code-duplication)
2. [Kotlin Multiplatform 支援廣泛的平台清單](#2-kotlin-multiplatform-supports-an-extensive-list-of-platforms)
3. [Kotlin 提供簡化的程式碼共享機制](#3-kotlin-provides-simplified-code-sharing-mechanisms)
4. [Kotlin Multiplatform 實現了靈活的多平台開發](#4-kotlin-multiplatform-allows-for-flexible-multiplatform-development)
5. [借助 Kotlin Multiplatform 解決方案，你可以共享 UI 程式碼](#5-with-the-kotlin-multiplatform-solution-you-can-share-ui-code)
6. [你可以在既有與新專案中使用 Kotlin Multiplatform](#6-you-can-use-kotlin-multiplatform-in-existing-and-new-projects)
7. [借助 Kotlin Multiplatform，你可以逐步開始共享程式碼](#7-with-kotlin-multiplatform-you-can-start-sharing-your-code-gradually)
8. [Kotlin Multiplatform 提供強大的工具支援](#9-kotlin-multiplatform-provides-powerful-tooling-support)
9.  [Kotlin Multiplatform 擁有龐大且熱心支援的社群](#10-kotlin-multiplatform-boasts-a-large-and-supportive-community)
10. [Kotlin Multiplatform 提供強大的工具支援](#9-kotlin-multiplatform-provides-powerful-tooling-support)

### 1. Kotlin Multiplatform 協助你避免程式碼重複 {id="1-kotlin-multiplatform-helps-you-avoid-code-duplication"}

[百度 (Baidu)](https://kotlinlang.org/case-studies/baidu/)，這家最大的中文搜尋引擎，推出了針對年輕受眾的應用程式 _Wonder App_。 
以下是他們在傳統應用程式開發中面臨的一些問題：

* 應用程式體驗不一致：Android 應用程式的運作方式與 iOS 應用程式不同。
* 驗證業務邏輯的成本高昂：iOS 與 Android 開發人員使用相同業務邏輯的工作成果需要分開獨立查核，導致成本高昂。
* 升級與維護成本高：重複編寫業務邏輯既複雜又耗時， 
  進而增加了應用程式的升級和維護成本。

百度團隊決定嘗試 Kotlin Multiplatform，從統一資料層開始： 
資料模型、RESTful API 請求、JSON 資料剖析以及快取邏輯。

隨後，他們決定採用 Model-View-Intent (MVI) 使用者介面模式， 
該模式允許你使用 Kotlin Multiplatform 統一介面邏輯。 
他們還共享了底層資料、處理邏輯以及 UI 處理邏輯。 

這項實驗非常成功，取得了以下成果：

* 在 Android 和 iOS 應用程式之間實現了一致的體驗。
* 降低了維護和測試成本。
* 顯著提升了團隊內部的生產力。

Booking.com [也面臨了類似的挑戰](https://kotlinlang.org/case-studies/#booking)，並決定使用 KMP 將其 Android 和 iOS 的 A/B 測試邏輯統一至單一共享程式碼庫中。
正如首席 Android 開發人員 Diego Gómez Olvera 所言：「KMP 在 iOS 上的表現非常出色，證明了它是我們團隊可行且長期的解決方案。」

[![探索真實世界中的 Kotlin Multiplatform 使用案例](kmp-use-cases-1.svg){width="500"}](https://kotlinlang.org/case-studies/)

### 2. Kotlin Multiplatform 支援廣泛的平台清單 {id="2-kotlin-multiplatform-supports-an-extensive-list-of-platforms"}

Kotlin Multiplatform 的關鍵優勢之一是其對各種平台的廣泛支援， 
使其成為開發人員的多功能選擇。
這些平台包括 Android、iOS、桌面、Web（JavaScript 與 WebAssembly）以及伺服器（Java 虛擬機）。

_Quizlet_ 是一個透過測驗輔助學習與練習的熱門教育平台， 
它作為[另一個個案研究](https://kotlinlang.org/case-studies/#quizlet)，突顯了 Kotlin Multiplatform 的優勢。
該平台每月約有 5000 萬活躍使用者，其中 1000 萬位於 Android 平台上。 
該應用程式在 Apple App Store 的教育類別中排名前 10 名。

Quizlet 團隊曾嘗試過 JavaScript、React Native、C++、Rust 和 Go 等技術， 
但在效能、穩定性以及跨平台實作差異方面遇到了各種挑戰。 
最終，他們為 Android、iOS 和 Web 選擇了 Kotlin Multiplatform。 
以下是使用 KMP 為 Quizlet 團隊帶來的益處：

* 在封集成 (marshaling) 物件時獲得更具型別安全性的 API。
* 與 JavaScript 相比，iOS 上的評分演算法速度提升了 25%。
* Android 應用程式大小從 18 MB 縮小至 10 MB。
* 提升了開發者體驗。
* 提高了包含 Android、iOS、後端和 Web 開發人員在內的團隊成員編寫共享程式碼的興趣。

[![開始使用 Kotlin Multiplatform](get-started-with-kmp.svg){width="500"}](get-started.topic)

### 3. Kotlin 提供簡化的程式碼共享機制 {id="3-kotlin-provides-simplified-code-sharing-mechanisms"}

在程式語言的世界中，Kotlin 以其實用導向的方法脫穎而出， 
這意味著它優先考慮以下特性：

* **可讀性重於簡短度**。雖然簡潔的程式碼很有吸引力，但 Kotlin 深知清晰度才是最重要的。 
  目標不僅僅是縮短程式碼，而是消除不必要的樣板程式碼，從而提高可讀性與可維護性。

* **程式碼重複使用重於單純的表現力**。這不僅僅是為了解決許多問題，更是為了識別模式並建立可重複使用的庫。透過利用現有解決方案並擷取共通性， 
  Kotlin 讓開發人員能夠將其程式碼效率發揮到極致。

* **互通性重於原創性**。Kotlin 沒有重新發明輪子， 
  而是擁抱與 Java 等成熟語言的相容性。 
  這種[互通性](https://kotlinlang.org/docs/java-interop.html)不僅能與龐大的 Java 生態系統無縫整合，還有助於採用已獲驗證的實務經驗與過去累積的教訓。

* **安全性和工具重於理論完備性**。Kotlin 讓開發人員能夠儘早捕捉錯誤， 
  確保你的程式不會陷入無效狀態。 
  透過在編譯期間或在 IDE 中編寫程式碼時偵測問題， 
  Kotlin 增強了軟體可靠性，最大限度地減少了執行時期錯誤的風險。

關鍵要點是，Kotlin 對可讀性、重複使用、互通性和安全性的重視， 
讓該語言成為開發人員極具吸引力的選擇，並提升了他們的生產力。

### 4. Kotlin Multiplatform 實現了靈活的多平台開發 {id="4-kotlin-multiplatform-allows-for-flexible-multiplatform-development"}

借助 Kotlin Multiplatform，開發人員不再需要在原生與跨平台開發之間做出艱難抉擇。 
他們可以自由選擇要共享哪些部分，以及哪些部分以原生方式編寫。

在 Kotlin Multiplatform 出現之前，開發人員必須以原生方式編寫所有內容。

![在 Kotlin Multiplatform 之前：以原生方式編寫所有程式碼](kmp-before-new.svg){width=700}

Kotlin Multiplatform 允許你選擇適合專案的程式碼共享程度。

1) [同時共享邏輯與 UI](compose-multiplatform-new-project.md)：為了實現最大程度的重複使用與更快速的交付，你可以將 Kotlin Multiplatform 與 [Compose Multiplatform](https://www.jetbrains.com/compose-multiplatform/) 結合，不僅能共享商業與呈現邏輯，還能共享使用者介面程式碼。這使得在 Android、iOS、桌面和 Web 之間維護統一程式碼庫成為可能，同時仍可在需要時與特定平台的 API 整合。這種方法有助於精簡開發流程，並確保跨平台行為的一致性。

2) [共享邏輯同時保留原生 UI](multiplatform-upgrade-app.md)：如果特定平台的視覺行為或 UX 保真度是首要考量，你可以選擇僅共享資料與商業邏輯。在此架構下，每個平台都保留其原生 UI 層，同時受益於通用、一致的邏輯實作。這種方法非常適合希望在不改變既有 UI 工作流程的情況下減少重複工作的團隊。

3) [共享一小部分邏輯](multiplatform-ktor-sqldelight.md)：Kotlin Multiplatform 也可以透過共享重點邏輯子集逐步導入，例如驗證、領域計算或驗證流程。當你希望在不進行重大架構調整的情況下改善跨平台的一致性與穩定性時，這個選項非常有效。

![借助 Kotlin Multiplatform 與 Compose Multiplatform：開發人員可以共享商業邏輯、呈現邏輯甚至是 UI 邏輯](kmp-after-new.svg){width=700}

現在，除了平台特定程式碼之外，你幾乎可以共享任何內容。

### 5. 借助 Kotlin Multiplatform 解決方案，你可以共享 UI 程式碼 {id="5-with-the-kotlin-multiplatform-solution-you-can-share-ui-code"}

JetBrains 提供了 [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/)，這是一個基於 Kotlin 和 Jetpack Compose、用於跨多個平台共享使用者介面的宣告式架構， 
支援的平台包括 Android（透過 Jetpack Compose）、iOS、桌面和 Web (Beta)。
Compose Multiplatform for iOS 已於 2025 年 5 月達到穩定 (Stable) 狀態，這意味著所有主要 API 都已正式可用於實際生產環境。

Sony [使用了 Compose Multiplatform](https://kotlinlang.org/case-studies/#sony) 來跨 Android 和 iOS 共享其 LinkBuds 配套應用程式 Sony Sound Connect 的 UI。在從 React Native 遷移後， 
94% 的程式碼庫都已遷移至 Kotlin，
由六名工程師負責管理跨兩個平台的持續發佈。該應用程式向全球數百萬使用者推出，並於 [2026 年榮獲 iF 設計獎](https://ifdesign.com/en/winner-ranking/project/sony-sound-connect/758473)。

Compose Multiplatform 有一個官方範例稱為 [ImageViewer App](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer)，
它可在 Android、iOS、桌面和 Web 上執行，並與地圖和相機等原生組件進行了整合。
此外還有一個社群範例，即 [紐約時報應用程式 (New York Times App)](https://github.com/xxfast/NYTimes-KMP) 複製版， 
它甚至可以在智慧手錶作業系統 Wear OS 上執行。 
請查看這份 [Kotlin Multiplatform 與 Compose Multiplatform 範例清單](multiplatform-samples.md)以了解更多範例。

[![探索 Compose Multiplatform](explore-compose.svg){width="500"}](https://www.jetbrains.com/compose-multiplatform/)

### 6. 你可以在既有與新專案中使用 Kotlin Multiplatform {id="6-you-can-use-kotlin-multiplatform-in-existing-and-new-projects"}

讓我們來看看以下兩種情境：

* **在既有專案中使用 KMP**

  同樣以百度的 Wonder App 為例。 
  該團隊已經擁有了 Android 和 iOS 應用程式，他們只是將邏輯進行了統一。 
  他們開始逐步統一更多庫和更多邏輯，最終實現了跨平台共享的統一程式碼庫。

* **在新專案中使用 KMP**

  線上平台與社群媒體網站 _9GAG_ 嘗試了 Flutter 和 React Native 等不同技術，
  但最終[選擇了 Kotlin Multiplatform](https://kotlinlang.org/case-studies/#9gag)，這讓他們得以讓應用程式在兩個平台上的行為保持一致。
  他們首先建立了 Android 應用程式。接著，在 iOS 上將 Kotlin Multiplatform 專案作為相依性引入使用。

### 7. 借助 Kotlin Multiplatform，你可以逐步開始共享程式碼 {id="7-with-kotlin-multiplatform-you-can-start-sharing-your-code-gradually"}

你可以採取漸進式的方式，從常數等簡單元素開始，逐步遷移電子郵件驗證等通用公用程式。
你還可以編寫或遷移商業邏輯，例如交易處理或使用者驗證等。

> 我們與 Google 團隊合作，以 Jetcaster 為例建立了一份實用的遷移指南，其中包含一個每個提交都代表一個可運作狀態的存儲庫。 
> [了解如何逐步從 Android 遷移到 Kotlin Multiplatform](migrate-from-android.md)。
{style="note"}

### 8. Kotlin Multiplatform 已被全球企業廣泛採用 {id="8-kotlin-multiplatform-is-already-used-by-global-companies"}

全球已有許多大型企業正在使用 KMP， 
包括 Duolingo、Booking.com、Sony、Google、Forbes、Philips、Cash App、Bilibili、Meetup 等等。 
你可以在[案例研究頁面](https://kotlinlang.org/case-studies/?type=multiplatform)閱讀所有他們的故事。

2023 年 11 月，JetBrains 宣布 Kotlin Multiplatform 正式進入穩定 (Stable) 狀態，
吸引了更多公司和團隊對該技術的關注。在 Google I/O 2024 上，Google 宣布[正式支援使用 Kotlin Multiplatform](https://android-developers.googleblog.com/2024/05/android-support-for-kotlin-multiplatform-to-share-business-logic-across-mobile-web-server-desktop.html) 在 Android 和 iOS 之間共享商業邏輯。

### 9. Kotlin Multiplatform 提供強大的工具支援 {id="9-kotlin-multiplatform-provides-powerful-tooling-support"}

在開發 Kotlin Multiplatform 專案時，強大的工具觸手可及。

* **IntelliJ IDEA**。你可以安裝 [Kotlin Multiplatform IDE 外掛程式](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)，它為 iOS 應用程式提供基本的啟動與偵錯功能、執行前環境檢查以及其他實用的 KMP 功能。
* **Android Studio**。Android Studio 是 Kotlin Multiplatform 開發的另一個穩定解決方案。你可以安裝相同的 Kotlin Multiplatform IDE 外掛程式，以獲得基本的 iOS 啟動與偵錯支援、執行前環境檢查以及其他多平台工具。
* **Compose Hot Reload**：[Compose Hot Reload](compose-hot-reload.md) 讓你在進行 Compose Multiplatform 專案開發時，能夠快速迭代並試驗 UI 變更。它目前適用於包含桌面目標且與 Java 21 或更早版本相容的專案。

![Compose Hot Reload](compose-hot-reload.animated.gif){width=500 preview-src="compose-hot-reload.png"}

* **Xcode**。Apple 的 IDE 可用於建立 Kotlin Multiplatform 應用程式的 iOS 部分。
  Xcode 是 iOS 應用程式開發的標準工具，為編碼、偵錯和配置提供了大量工具。
  然而，Xcode 僅支援 Mac。

### 10. Kotlin Multiplatform 擁有龐大且熱心支援的社群 {id="10-kotlin-multiplatform-boasts-a-large-and-supportive-community"}

Kotlin 和 Kotlin Multiplatform 擁有一個非常熱心支援的社群。以下是幾個可以為你答疑解惑的地方。

* [Kotlinlang Slack 工作區](https://slack-chats.kotlinlang.org/)。
  該工作區擁有約 60,000 名成員，並設有幾個專門討論跨平台開發的相關頻道，
  例如 [#multiplatform](https://slack-chats.kotlinlang.org/c/multiplatform)、
  [#compose](https://slack-chats.kotlinlang.org/c/compose)
  以及 [#compose-ios](https://slack-chats.kotlinlang.org/c/compose-ios)。
* [Kotlin X](https://twitter.com/kotlin)。在這裡，你可以找到專家的敏銳見解與最新消息，包括無數的多平台技巧。
* [Kotlin YouTube](https://www.youtube.com/channel/UCP7uiEZIqci43m22KDl0sNw)。
  我們的 YouTube 頻道為偏好視覺學習的人士提供實用教學、專家直播以及其他優質教學內容。
* [Kodee's Kotlin Roundup](https://lp.jetbrains.com/subscribe-to-kotlin-news/)。 
  如果你想隨時掌握充滿活力的 Kotlin 與 Kotlin Multiplatform 生態系統的最新動態，
  歡迎訂閱我們的定期電子通訊！

Kotlin Multiplatform 生態系統正在蓬勃發展。它受到全球眾多 Kotlin 開發人員的熱情培育。
為了幫助社群在這個不斷擴展的領域中探索，[klibs.io](http://klibs.io) 提供了精選的 Kotlin Multiplatform 程式庫目錄，讓尋找常見使用案例的可靠解決方案變得更加容易。

下圖顯示了每年建立的 Kotlin Multiplatform 庫數量：

![每年建立的 Kotlin Multiplatform 庫數量](kmp-libs-over-years.png){width=700}

正如你所見，2021 年出現了明顯的增長，從那時起庫的數量就一直在持續成長。

## 為什麼選擇 Kotlin Multiplatform 而非其他跨平台技術？ {id="why-choose-kotlin-multiplatform-over-other-cross-platform-technologies"}

在[不同的跨平台解決方案](cross-platform-frameworks.topic)之間做出選擇時， 
權衡其各自的優缺點至關重要。你還可以瀏覽 Kotlin Multiplatform 與其他技術的對比，包括 [React Native](kotlin-multiplatform-react-native.topic) 和 [Flutter](kotlin-multiplatform-flutter.md)。

以下是為什麼 Kotlin Multiplatform 可能是你的理想選擇的關鍵原因分析：

* **出色的工具，易於使用**。Kotlin Multiplatform 充分利用了 Kotlin 的特性，為開發人員提供了卓越的工具支援和易用性。
* **原生程式設計**。以原生方式編寫程式碼非常簡單。
  得益於[預期宣告與實際宣告 (expected and actual declarations)](multiplatform-expect-actual.md)，
  你可以讓多平台應用程式存取特定平台的 API。
* **出色的跨平台效能**。使用 Kotlin 編寫的共享程式碼會針對不同目標編譯成不同的輸出格式：
  針對 Android 編譯為 Java 位元組碼，針對 iOS 編譯為原生二進制檔，確保在所有平台上都能獲得良好效能。
* **AI 賦能的程式碼產生**。你可以藉助 [Junie](https://www.jetbrains.com/junie/) 賦能的程式碼產生來加速多平台開發，這是 JetBrains 的編程代理 (coding agent)，支援在共享程式碼與特定平台程式碼之間建立更高效的工作流程。

如果你已經決定嘗試 KMP，最快的入門方式是使用 [Kotlin Multiplatform 精靈 (Wizard)](https://kmp.jetbrains.com)。它可以幫助你在幾分鐘內根據所選的平台和目標建立新專案。以下是指導你邁出第一步的一些建議：

* **從小處著手**。從小型共享組件或常數開始，讓團隊熟悉 Kotlin Multiplatform 的工作流程與優勢。
* **制定計畫**。制定明確的實驗計畫，對預期成果以及實作和分析方法進行假設。
  定義對共享程式碼進行貢獻的角色，並建立有效發佈變更的工作流程。
* **評估並召開回顧會議**。與你的團隊召開回顧會議，評估實驗的成功情況， 
  並識別任何挑戰或需要改進的領域。
  如果這對你有成效，你可以擴大範圍並共享更多程式碼。
  如果沒有，則需要了解該實驗未成功的原因。

[![查看 Kotlin Multiplatform 的實際成效！立即開始使用](see-kmp-in-action.svg){width="500"}](https://www.jetbrains.com/help/kotlin-multiplatform-dev/get-started.html)

## 後續步驟 {id="where-to-go-next"}

根據你想要共享的程式碼量，Kotlin Multiplatform 支援兩種主要方法——每種方法都有專屬的教學來協助你入門：

- [共享邏輯與 UI](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html) — 使用 Compose Multiplatform 建置具有共享商業邏輯和 UI 的應用程式。
- [共享邏輯並保留原生 UI](https://kotlinlang.org/docs/multiplatform/multiplatform-create-first-app.html) — 在各個平台上保留原生 UI 的同時，建置具有共享商業邏輯的應用程式。

如果你正在進行既有專案，請了解如何逐步[從 Android 遷移到 Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/migrate-from-android.html)，或閱讀詳細的[向團隊推介 Kotlin Multiplatform 指南](https://kotlinlang.org/docs/multiplatform/multiplatform-introduce-your-team.html)。
正如你所見，Kotlin Multiplatform 已經被許多大型企業成功用於建置具有原生外觀 UI 的高效能跨平台應用程式，在各平台間有效重複使用程式碼的同時，保留了原生程式設計的優勢。

## 常見問題 {id="frequently-asked-questions"}

### Kotlin Multiplatform 與 Compose Multiplatform 有何不同？ {id="what-s-the-difference-between-kotlin-multiplatform-and-compose-multiplatform"}

Kotlin Multiplatform 是一項底層技術，讓你能跨 Android、iOS、桌面、Web 和伺服器端平台共享商業邏輯、網路連線和資料模型等程式碼。Compose Multiplatform 則是建置在 Kotlin Multiplatform 之上的獨立、可選用 UI 架構，讓你能使用與 Jetpack Compose 相同的宣告式 API 來共享 UI 程式碼。

你可以在不使用 Compose Multiplatform 的情況下使用 Kotlin Multiplatform，並在各個平台上保留完全原生的 UI。

### 與完全原生開發相比，共享程式碼會影響效能嗎？ {id="does-sharing-code-hurt-performance-compared-to-fully-native-development"}

不會。共享的 Kotlin 程式碼會被編譯為平台原生格式：針對 Android 編譯為 Java 位元組碼，針對 iOS 編譯為原生二進制檔。由於沒有執行時期橋接器或直譯器，因此效能足以媲美針對各平台以原生方式編寫的程式碼。

### 要使用 Kotlin Multiplatform，我需要懂 Swift 或 Objective-C 嗎？ {id="do-i-need-to-know-swift-or-objective-c-to-work-with-kotlin-multiplatform"}

在共享程式碼層不需要。共享模組完全使用 Kotlin 編寫，因此 Android 開發人員無需學習 Swift 即可參與貢獻。iOS 開發人員則將共享模組作為常規架構引入，並像往常一樣繼續使用 Swift 編寫原生 UI。

但是，團隊中需要有人熟悉 iOS，以便進行平台特定整合以及專案的 Xcode 部分。有關分工的實用建議，請參閱[團隊推介指南](https://kotlinlang.org/docs/multiplatform/multiplatform-introduce-your-team.html)。

### Kotlin Multiplatform 足夠成熟，可以用於實際專案嗎？ {id="is-kotlin-multiplatform-mature-enough-to-use-in-real-projects"}

是的。Kotlin Multiplatform 於 2023 年 11 月達到穩定 (Stable) 狀態，Compose Multiplatform for iOS 也於 2025 年 5 月進入穩定狀態。開發人員的使用率在短短一年內成長了一倍以上——從 2024 年的 7% 躍升至 2025 年的 18%——包括 Duolingo、Booking.com、Sony、Bilibili、Philips、Cash App、百度和 Quizlet 在內的多家公司已在生產環境中使用 Kotlin Multiplatform 多年。