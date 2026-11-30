[//]: # (title: 生產環境中的 Kotlin 與 Compose Multiplatform：真實世界的使用案例)

<web-summary>了解 Kotlin Multiplatform 搭配 Compose Multiplatform 如何在真實專案的生產環境中得到應用。探索包含實際範例的實用使用案例。</web-summary>

> 隨著全球各大企業與新創公司紛紛採用 Kotlin Multiplatform (KMP) 搭配 Compose Multiplatform，這項技術已成為建置與擴展現代跨平台應用程式值得信賴的解決方案。
> 
{style="note"}

## 誰在使用 Kotlin Multiplatform？ {id="who-uses-kotlin-multiplatform"}

Cash App、麥當勞 (McDonald's)、Duolingo、Booking.com、飛利浦 (Philips) 以及索尼 (Sony) 等公司都在生產環境中採用了 Kotlin Multiplatform。各團隊利用它來共用商業邏輯、建構跨平台 SDK，或同時共用邏輯與 UI，並依據自身需求靈活選擇要共用多少程式碼。歡迎探索 [Kotlin Multiplatform 案例研究](https://kotlinlang.org/case-studies/)，了解各家企業如何在真實專案中應用這項技術。
從整合至現有應用程式、共用應用程式邏輯，到打造全新的跨平台應用程式，[Kotlin Multiplatform](https://www.jetbrains.com/kotlin-multiplatform/) 已成為許多企業的首選技術。這些團隊正充分利用 KMP 所帶來的優勢，以更快的速度推出產品並降低開發成本。

越來越多的企業也開始採用 [Compose Multiplatform](https://www.jetbrains.com/compose-multiplatform/)，這是一個由 Kotlin Multiplatform 和 Google 的 Jetpack Compose 提供技術支援的宣告式 UI 架構。隨著 [iOS 穩定版本發布](https://blog.jetbrains.com/kotlin/2025/05/compose-multiplatform-1-8-0-released-compose-multiplatform-for-ios-is-stable-and-production-ready/)，Compose Multiplatform 補齊了最後一塊拼圖，使 KMP 成為跨平台行動開發的完整解決方案。

隨著採用率不斷攀升，本文將深入探討 Kotlin Multiplatform 在不同產業與團隊結構的生產環境中是如何被廣泛運用的。

## 依企業與團隊類型劃分的 Kotlin Multiplatform 使用案例 {id="kotlin-multiplatform-use-cases-by-the-type-of-business-and-team"}

以下是不同團隊應用 Kotlin Multiplatform 來滿足各類專案需求的幾種方式：

### 啟動全新綠地專案（Greenfield Project）的新創公司 {id="startups-starting-a-new-greenfield-project"}

為什麼新創公司在啟動下一個全新專案時應考慮 Kotlin Multiplatform？

新創公司通常在資源有限且時程緊迫的情況下面臨挑戰。為了最大化開發效率與成本效益，透過單一共享程式碼庫面向多個平台開發能讓他們獲益良多——尤其是在產品早期階段或開發 MVP 時，縮短產品上市時間（time-to-market）至關重要。

對於希望同時共用邏輯與 UI 的企業而言，Kotlin Multiplatform 搭配 Compose Multiplatform 提供了解方。你可以從共用 UI 開始快速製作原型，甚至能夠將原生 UI 與共用 UI 混合搭配使用。這使得 KMP 搭配 Compose Multiplatform 成為全新專案的理想選擇，協助新創公司在開發速度、靈活性以及高品質的原生體驗之間取得絕佳平衡。

**案例研究：**

* [Instabee](https://www.youtube.com/watch?v=YsQ-2lQYQ8M) 將其 Android 應用程式的邏輯與 UI 遷移至 Kotlin Multiplatform 與 Compose Multiplatform。透過有效運用既有的 Android 程式碼庫，該公司在短時間內便推出了 iOS 應用程式。
* [Respawn Pro](https://youtu.be/LB5a2FRrT94?si=vgcJI-XoCrWree3u) 開發了一款習慣追蹤與生產力應用程式。其 iOS 應用程式採用 Compose Multiplatform 建置，與 Android 共用了高達 96% 的程式碼。

> 如果你正在 [Kotlin Multiplatform 與 Flutter](https://www.jetbrains.com/help/kotlin-multiplatform-dev/kotlin-multiplatform-flutter.html) 之間做抉擇，請千萬不要錯過我們對這兩種技術的全面剖析。
> 
{style="tip"}

### 中小型企業 {id="small-and-medium-sized-businesses"}

Kotlin Multiplatform 如何協助小型行動端團隊維護成熟產品？

中小型企業通常團隊編制精簡，卻需要維護功能豐富的成熟產品。Kotlin Multiplatform 允許他們在共用核心邏輯的同時，完整保留使用者所期望的原生外觀與操作質感。透過善用既有的程式碼庫，這些團隊能夠在不犧牲使用者體驗的前提下加速開發步調。

KMP 同時支援靈活漸進地導入跨平台功能。這對於正在改進現有應用程式或推出新功能的團隊特別有效，有助於縮短開發時間、降低開銷，並在需要時保留特定於平台的客製化調整。

**案例研究：**

* [Down Dog](https://kotlinlang.org/lp/multiplatform/case-studies/down-dog/?_gl=1*xdrptd*_gcl_au*ODIxNDk5NDA4LjE3MjEwNDg0OTY.*_ga*MTY1Nzk3NDc4MC4xNzA1NDc1NDcw*_ga_9J976DJZ68*MTcyNzg1MTIzNS4yMzcuMS4xNzI3ODUxNDM0LjU2LjAuMA..) 為其應用程式採用了「最大化共用 Kotlin」策略，將如臨瑜伽教室的體驗帶到行動裝置上。該公司利用 Kotlin Multiplatform 在用戶端與伺服器之間共用各種幫助程式，並共用了絕大部分的用戶端程式碼。該團隊透過僅保留原生檢視的方式，顯著提升了應用程式的開發速度。
* [Doist](https://www.youtube.com/watch?v=z-o9MqN86eE) 在其屢獲殊榮的待辦事項應用程式 Todoist 中採用了 Kotlin Multiplatform。團隊在 Android 與 iOS 之間共用關鍵邏輯，以確保行為一致並簡化開發流程。他們從內部程式庫開始，循序漸進地導入 KMP。

### 需要在各裝置間保持應用程式行為一致的企業 {id="enterprises-that-need-consistent-behavior-across-devices-for-their-applications"}

大型企業能否在不重寫龐大既有應用程式的情況下採用 Kotlin Multiplatform？

大型應用程式通常擁有龐大的程式碼庫，持續有新功能加入，且具備必須在所有平台上運作一致的複雜商業邏輯。Kotlin Multiplatform 提供了漸進式整合支援，讓團隊得以逐步導入。此外，由於開發人員可以重用原有的 Kotlin 技能，採用 KMP 也能免除引入全新技術堆疊的成本。

**案例研究：** [Duolingo](https://youtu.be/RJtiFt5pbfs)、[Booking.com](https://medium.com/booking-com-development/kotlin-multiplatform-in-production-two-real-world-use-cases-from-booking-com-46ffe13a773d)、[Sony](https://kotlinlang.org/case-studies/#sony)、[Bilibili](https://kotlinlang.org/case-studies/#bilibili)、[Forbes](https://www.forbes.com/sites/forbes-engineering/2023/11/13/forbes-mobile-app-shifts-to-kotlin-multiplatform/)、[McDonald's](https://medium.com/mcdonalds-technical-blog/mobile-multiplatform-development-at-mcdonalds-3b72c8d44ebc)、[Google Docs](https://www.youtube.com/watch?v=5lkZj4v4-ks)、[Philips](https://www.youtube.com/watch?v=hZPL8QqiLi8)、[VMware](https://medium.com/vmware-end-user-computing/adopting-a-cross-platform-strategy-for-mobile-apps-59495ffa23b0)、[Cash App](https://kotlinlang.org/lp/multiplatform/case-studies/cash-app) 以及 [Wonder by Baidu](https://kotlinlang.org/lp/multiplatform/case-studies/baidu)。

> 「在支付功能成功完成初步測試後，我們將 Kotlin Multiplatform 擴展到整個麥當勞應用程式中。」
>
> — **Varsha Singh**，Umain 麥當勞應用程式專案經理  
> [閱讀麥當勞的故事](https://kotlinlang.org/case-studies/#mcdonalds-umain)

> 「對 Duolingo 來說，一個令人興奮的趨勢是：我們在內部越深入使用 Kotlin Multiplatform，就發現產品交付的速度變得越快。」
>
> — **John Rodriguez**，Duolingo 用戶端平台團隊  
> [觀看 Duolingo 的完整故事](https://youtu.be/RJtiFt5pbfs)

[![從 KMP 成功案例中學習](kmp-success-stories.svg){width="700"}{style="block"}](https://kotlinlang.org/case-studies/?type=multiplatform)

### 軟體代理與接案公司（Agencies） {id="agencies"}

軟體代理與顧問諮詢公司面對不同的客戶，必須滿足各式各樣的平台需求與商業目標。利用 Kotlin Multiplatform 重用程式碼的能力，對於在緊迫時程與有限工程人力下同時管理多個專案的團隊來說尤其珍貴。透過導入 KMP，接案公司能夠加速交付時程，並確保應用程式跨平台行為的一致性。

**案例研究：**

* [Touchlab](https://touchlab.co/) 專精於跨平台開發以及 Kotlin Multiplatform 的顧問諮詢服務。Touchlab 同時也打造了許多改善 iOS 開發體驗的工具，例如用於增強由 Kotlin 發布的 Swift API 的 [SKIE](https://github.com/touchlab/SKIE)，以及 [Xcode 的 Kotlin 外掛程式](https://github.com/touchlab/xcode-kotlin)。
* [IceRock](https://icerockdev.com/) 是一家外包公司，使用 Kotlin Multiplatform 為其客戶開發應用程式。其承接的應用程式組合涵蓋了各種商業需求，並輔以大量的開源 Kotlin Multiplatform 程式庫，大幅推進了 Kotlin Multiplatform 的開發進程。
* [Mirego](https://kotlinlang.org/lp/multiplatform/case-studies/mirego/) 是一個端到端數位產品團隊，利用 Kotlin Multiplatform 在 Web、iOS、tvOS、Android 和 Amazon Fire TV 上執行相同的商業邏輯。KMP 讓他們簡化了開發流程，同時依然能充分發揮各平台的最佳效能與特性。

### 拓展新市場的企業 {id="companies-expanding-to-new-markets"}

部分企業希望將其應用程式推廣至以往未涉足的平台以進入新市場，例如從純 iOS 拓展至納入 Android，反之亦然。

KMP 能協助你善用現有的 iOS 程式碼與開發實踐，同時在 Android 上維持原生效能與 UI 靈活性。如果你希望維持各平台專屬的使用者體驗，並充分利用現有的專業知識與程式碼，KMP 將是理想的長期解決方案。

**案例研究：** [Instabee](https://www.youtube.com/watch?v=YsQ-2lQYQ8M) 使用 Kotlin Multiplatform 搭配 Compose Multiplatform 遷移其 Android 應用程式的邏輯與 UI。這使得該公司能藉由大幅重用既有的 Android 程式碼庫，迅速進軍 iOS 市場。

### 開發軟體開發套件（SDK）的團隊 {id="teams-developing-software-development-kits-sdk"}

Kotlin Multiplatform 可以用來同時為 Android 和 iOS 建置 SDK 嗎？

共用的 Kotlin 程式碼會被編譯成平台專屬的二進制檔案（Android 為 JVM，iOS 為原生二進制檔），並能順暢無縫地整合到任何專案中。它具備極高的彈性，讓你能夠毫無限制地使用平台專屬 API，同時賦予你在原生 UI 與跨平台 UI 之間自由選擇的空間。這些特點使 Kotlin Multiplatform 成為開發行動 SDK 的卓越選項。從使用者的角度來看，你的 Kotlin Multiplatform SDK 就如同一般的平台專屬相依項一樣運作，同時又享有共用程式碼的所有好處。

**案例研究：** [飛利浦 (Philips)](https://www.youtube.com/watch?v=hZPL8QqiLi8) 在其 HealthSuite Digital Platform 行動 SDK 中使用了 Kotlin Multiplatform，加速了新功能的開發，並大幅改善了 Android 與 iOS 開發者之間的協作效率。

> 「我們將所有商業邏輯整合至共用程式碼中，這意味著我們現在只需開發一次，即可部署至更多平台。」
>
> — **Jeroen Brosens**，飛利浦軟體架構師  
> [深入了解飛利浦的故事](https://www.youtube.com/watch?v=hZPL8QqiLi8)

## 依產業劃分的 Kotlin Multiplatform 使用案例 {id="kotlin-multiplatform-use-cases-by-industry"}

Kotlin Multiplatform 廣泛應用於生產環境的各個產業，充分展現了其通用性。從金融科技到教育領域，KMP 搭配 Compose Multiplatform 已被導入至多種類型的應用程式中。以下是幾個特定產業的實例：

### 金融科技（Fintech） {id="financial-technology"}

為什麼 Kotlin Multiplatform 對金融科技應用程式特別有用？

金融科技應用程式通常涉及複雜的商業邏輯、安全的運作流程以及嚴格的合規性要求，這些都必須在跨平台上維持嚴格的一致性。Kotlin Multiplatform 有助於將這些核心邏輯統一於單一程式碼庫中，降低平台間出現差異的風險。它確保了 iOS 與 Android 之間更快速地實現功能對齊（feature parity），這對數位錢包和支付等應用程式至關重要。

**案例研究：** [Cash App](https://kotlinlang.org/lp/multiplatform/case-studies/cash-app)、[Bitkey by Block](https://engineering.block.xyz/blog/how-bitkey-uses-cross-platform-development) 以及 [Worldline](https://blog.worldline.tech/2022/01/26/kotlin_multiplatform.html)。

> 「我們非常認同 Kotlin Multiplatform 所提倡的『共用商業邏輯，原生 UI』理念。」
>
> — **Alec Strong**，Cash App 行動開發工程師  
> [閱讀 Cash App 案例研究](https://kotlinlang.org/case-studies/cash-app/)

### 媒體與出版業 {id="media-and-publishing"}

媒體與內容導向的應用程式仰賴快速的功能推出、一致的使用者體驗，以及為每個平台客製化 UI 的彈性。Kotlin Multiplatform 讓團隊能夠共用內容動態牆（feeds）與探索區塊的核心邏輯，同時保有對原生 UI 的完整控制權。這加速了開發時程、減少了昂貴的重複開發，並確保了跨平台間的一致性。

**案例研究：** [Forbes](https://www.forbes.com/sites/forbes-engineering/2023/11/13/forbes-mobile-app-shifts-to-kotlin-multiplatform/)、[9GAG](https://raymondctc.medium.com/adopting-kotlin-multiplatform-mobile-kmm-on-9gag-app-dfe526d9ce04)、[快手 (Kuaishou)](https://medium.com/@xiang.j9501/case-studies-kuaiying-kotlin-multiplatform-mobile-268e325f8610)

### 專案管理與生產力工具 {id="project-management-and-productivity"}

從共用行事曆到即時協作，生產力應用程式需要具備豐富的功能，且這些功能在所有平台上都必須表現得毫無二致。Kotlin Multiplatform 協助團隊將這些複雜性集中在單一共用程式碼庫中，確保在每台裝置上都能維持一致的功能與行為。這種彈性意味著團隊能夠更快速地發布更新，並在跨平台間維持一致的使用者體驗。

**案例研究：** [Wrike](https://www.youtube.com/watch?v=jhBmom8z3Qg)、[VMware](https://medium.com/vmware-end-user-computing/adopting-a-cross-platform-strategy-for-mobile-apps-59495ffa23b0)

### 交通與運輸移動（Mobility） {id="transportation-and-mobility"}

叫車、外送與交通移動平台受惠於 Kotlin Multiplatform，能夠在司機端、乘客端與商家端的應用程式之間共用通用功能。諸如即時追蹤、路徑最佳化或應用程式內即時通訊等服務的核心邏輯，只需編寫一次即可同時用於 Android 和 iOS，確保為所有使用者提供一致的行為表現。

**案例研究：** [Bolt](https://medium.com/vmware-end-user-computing/adopting-a-cross-platform-strategy-for-mobile-apps-59495ffa23b0)、[Feres](https://kotlinlang.org/case-studies/#case-study-feres)

### 教育科技（EdTech） {id="educational-technology"}

教育應用程式如何在跨平台間保持學習行為的一致性？

教育應用程式必須在行動端和 Web 上提供無縫且一致的學習體驗，尤其在面對龐大且分散的使用者群體時更是如此。透過利用 Kotlin Multiplatform 將學習演算法、測驗和其他商業邏輯集中管理，教育應用程式可以在每台裝置上呈現統一的學習體驗。這種程式碼共用能大幅提升效能與一致性——例如，Quizlet 將其共用程式碼從 JavaScript 遷移至 Kotlin，在其 Android 和 iOS 應用程式中都看見了顯著的速度提升。

**案例研究：** [Duolingo](https://youtu.be/RJtiFt5pbfs?si=mFpiN9SNs8m-jpFL)、[Quizlet](https://quizlet.com/blog/shared-code-kotlin-multiplatform)、[Chalk](https://kotlinlang.org/lp/multiplatform/case-studies/chalk/?_gl=1*1wxmdrv*_gcl_au*MTE5NzY3MzgyLjE3NDk3MDk0NjI.*FPAU*MTE5NzY3MzgyLjE3NDk3MDk0NjI.*_ga*MTM4NjAyOTM0NS4xNzM2ODUwMzA5*_ga_9J976DJZ68*czE3NTEwMjI5ODAkbzYwJGcxJHQxNzUxMDIzMTU2JGo1OCRsMCRoMA..)、[Memrise](https://engineering.memrise.com/kotlin-multiplatform-memrise-3764b5a4a0db)、[Physics Wallah](https://kotlinlang.org/case-studies/#case-study-physics-wallah)

### 電子商務 {id="e-commerce"}

打造跨平台購物體驗，意味著必須在共用的商業邏輯與原生功能（如支付、相機存取與地圖）之間取得平衡。Kotlin Multiplatform 搭配 Compose Multiplatform 讓團隊能夠在跨平台間同時共用商業邏輯與 UI，同時在必要之處依然能使用特定於平台的組建。這種混合方式確保了更快的開發速度、一致的使用者體驗，以及整合關鍵原生功能的彈性。

**案例研究：** [Balary Market](https://kotlinlang.org/case-studies/#case-study-balary)、[Markaz](https://kotlinlang.org/case-studies/#case-study-markaz)

### 社群網路與社群平台 {id="social-networking-and-community"}

在社群平台上，即時的功能交付與一致的互動對於維持社群活躍度以及跨裝置連結至關重要。關鍵互動邏輯可能包括訊息傳送、通知或排程。舉例來說，讓使用者尋找在地群組、活動與聚會的 Meetup，正是藉助 KMP 實現了跨平台同時發布新功能。

**案例研究：** [Meetup](https://youtu.be/GtJBS7B3eyM?si=lNX3KMhSTCICFPxv)

### 健康與健身 {id="health-and-wellness"}

無論是引導瑜伽課程還是在裝置間同步健康數據，健康與健身應用程式都仰賴靈敏的回應性以及可靠的跨平台行為。這些應用程式通常需要共用核心功能（例如健身邏輯與資料處理），同時保留完全原生的 UI 以及特定平台的整合功能（如感測器、通知或健康 API）。

**案例研究：** [Respawn Pro](https://youtu.be/LB5a2FRrT94?si=vgcJI-XoCrWree3u)、[Fast&amp;Fit](https://kotlinlang.org/case-studies/#case-study-fast-and-fit)、[Philips](https://www.youtube.com/watch?v=hZPL8QqiLi8)、[Down Dog](https://kotlinlang.org/lp/multiplatform/case-studies/down-dog)

### 郵政服務 {id="postal-services"}

雖然不是常見的使用案例，但 Kotlin Multiplatform 甚至已被一家擁有 377 年歷史的國家級郵政服務所採用。挪威的 Posten Bring 使用 KMP 整合了數十個前端與後端系統中複雜的商業邏輯，協助他們簡化工作流程，並將推出新服務所需的時間大幅縮短——從數個月縮短至數天。

**案例研究：** [Posten Bring](https://2024.javazone.no/program/a1d9aeac-ffc3-4b1d-ba08-a0568f415a02)

這些範例彰顯了 Kotlin Multiplatform 幾乎可以在任何產業或各種類型的應用程式中發揮價值。無論你是在打造金融科技應用程式、交通移動解決方案、教育平台還是其他軟體，Kotlin Multiplatform 都提供了極高的靈活性，讓你在完全不犧牲原生體驗的情況下，依專案需求自由共用最適量的程式碼。你也可以瀏覽詳盡的 [KMP 案例研究清單](https://kotlinlang.org/case-studies/?type=multiplatform)，了解更多在生產環境中使用該技術的公司。

## 常見問題 {id="frequently-asked-questions"}

### Kotlin Multiplatform 在生產環境中主要用於什麼？ {id="what-is-kotlin-multiplatform-used-for-in-production"}

Kotlin Multiplatform 用於在 Android、iOS、桌面與 Web 平台之間共用商業邏輯、UI 與核心功能。金融科技、教育、媒體和電子商務等各行業的企業皆仰賴它來降低開發成本並加速功能交付。

### Kotlin Multiplatform 適合新創公司嗎？ {id="is-kotlin-multiplatform-suitable-for-startups"}

適合。Kotlin Multiplatform 允許新創公司基於單一共享程式碼庫面向多個平台開發，這對於講求上市時程的 MVP 而言特別有價值。將 Kotlin Multiplatform 與 Compose Multiplatform 搭配使用還能實現 UI 共用，進一步加速原型製作。

### 大型企業可以循序漸進地導入 Kotlin Multiplatform 嗎？ {id="can-large-enterprises-adopt-kotlin-multiplatform-incrementally"}

可以。Kotlin Multiplatform 支援漸進式整合。團隊可以從共用單一層級（例如商業邏輯、網路連線或資料層）開始，同時保留原有的原生程式碼與 UI。隨後，他們可以隨著時間逐步擴展共用程式碼的比例，而無須重寫整個應用程式。

Duolingo、Booking.com 和 Sony 等公司都已成功將 Kotlin Multiplatform 整合至龐大且複雜的應用程式中。

### Kotlin Multiplatform 可以用來建置 SDK 嗎？ {id="can-kotlin-multiplatform-be-used-to-build-sdks"}

可以。共用的 Kotlin 程式碼會編譯為平台專屬的二進制檔案，並作為各平台上的原生相依項進行整合。例如，飛利浦便使用 Kotlin Multiplatform 來開發其 HealthSuite Digital Platform 行動 SDK。

### Kotlin Multiplatform 是否要求在所有平台之間共用所有程式碼？ {id="does-kotlin-multiplatform-require-sharing-all-code-across-platforms"}

不需要。Kotlin Multiplatform 讓團隊能自行決定要共用多少程式碼——從核心商業邏輯到整個 UI 皆可。團隊也可以根據其專案需求，將共用 UI 與原生 UI 結合使用。

### 什麼是 Compose Multiplatform？它與 Kotlin Multiplatform 有什麼關係？ {id="what-is-compose-multiplatform-and-how-does-it-relate-to-kotlin-multiplatform"}

Compose Multiplatform 是一個宣告式 UI 架構，由 Kotlin Multiplatform 提供技術支援，並以 Google 的 Jetpack Compose 為基礎。它使團隊能夠在 Android、iOS、桌面與 Web 平台之間共用 UI 程式碼。其 iOS 支援於 2025 年達到穩定（Stable）狀態，使得 Kotlin Multiplatform 搭配 Compose Multiplatform 成為跨平台行動開發的完整解決方案。

### 軟體接案與代理公司可以在多個客戶專案中使用 Kotlin Multiplatform 嗎？ {id="can-agencies-use-kotlin-multiplatform-across-multiple-client-projects"}

可以。代理公司能夠在專案之間重用 Kotlin Multiplatform 程式碼，同時從容應對緊迫的交付時程。Touchlab、IceRock 和 Mirego 等公司專精於 Kotlin Multiplatform 開發，並在各種多元的客戶合作專案中廣泛應用它。