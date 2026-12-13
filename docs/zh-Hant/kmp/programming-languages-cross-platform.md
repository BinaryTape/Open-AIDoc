<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd"
       id="programming-languages-cross-platform"
       title="開發跨平台應用程式的熱門程式設計語言">
    <title>
        開發跨平台應用程式的熱門程式設計語言
    </title>
    <web-summary>探索選擇跨平台開發語言的關鍵考量因素、熱門技術的比較，以及實際案例研究。
    </web-summary>
    <tldr>
        <p>根據您團隊的技能、目標平台、UI 需求與效能需求選擇語言和架構：</p>
        <p><b>Kotlin：</b>適合處於 Kotlin 生態系統中，且希望跨平台共享應用程式邏輯以及透過 Compose Multiplatform 共享 UI 的團隊。</p>
        <p><b>JavaScript：</b>適合使用 React Native 或 Ionic 擴展至行動端開發的 Web 優先團隊。</p>
        <p><b>Dart：</b>適合使用 Flutter 打造完全共享且渲染效果一致之 UI 的團隊。</p>
        <p><b>C#：</b>適合使用 .NET MAUI 打造企業級桌面與行動應用程式的 Microsoft 和 .NET 團隊。</p>
        <p><b>C++：</b>適合關鍵效能應用程式、嵌入式系統，以及具有複雜渲染需求的桌面軟體。</p>
    </tldr>
    <p>您最近可能已經開始注意到<a href="cross-platform-mobile-development.topic">跨平台開發</a>這個詞彙出現得越來越頻繁。事實上，在軟體開發領域中，跨平台程式設計正變得日益普及。它在行動應用程式領域尤其盛行，但其用途絕不僅限於此類應用程式。隨著企業努力觸及橫跨多種裝置與作業系統的更廣泛受眾，開發人員正轉向能夠消除平台藩籬的多功能語言和架構。</p>
    <p>如果您想知道哪種程式設計語言最能幫助您展開跨平台開發，本篇概述文章將透過深入見解與實際使用案例範例，為您指引正確的方向。</p>
    <chapter title="深入了解跨平台開發" id="understanding-cross-platform-development">
        <p>跨平台應用程式開發是指一種開發方法，即使用單一程式碼庫來建立可在多個平台上執行的軟體，例如 iOS、Android、Windows、macOS 以及網頁瀏覽器等。這種方法近年來廣受歡迎，這在很大程度上歸功於對行動應用程式不斷成長的需求。行動工程師可以在 iOS 和 Android 之間共享部分或全部原始碼，而無需為每個平台開發各自獨立的應用程式。</p>
        <p>我們提供了一份專門指南，您可以在其中進一步了解<a href="native-and-cross-platform.topic">原生開發與跨平台開發的優勢和限制</a>，以及如何在兩種方法之間做出選擇。跨平台開發的主要優勢包括：</p>
        <list type="decimal">
            <li>
                <p>
                    <control>成本效益。</control>
                    為每個平台建置獨立的應用程式在時間和資源上都可能所費不貲。透過跨平台開發，開發人員可以編寫一次程式碼並將其部署至多個平台，進而降低開發成本。
                </p>
            </li>
            <li>
                <p>
                    <control>更快的開發速度。</control>
                    這種方法讓開發人員只需編寫和維護單一程式碼庫，有助於加速開發流程。
                </p>
            </li>
            <li>
                <p>
                    <control>高效且靈活的程式碼共享。</control>
                    現代跨平台技術讓開發人員能夠在多個平台之間重複使用程式碼，同時保有原生程式設計的優勢。
                </p>
            </li>
            <li>
                <p>
                    <control>跨平台的一致使用者體驗。</control>
                    跨平台開發可確保在需要時，重要行為（例如計算或工作流程）在不同平台上產生相同的結果。這有助於維持一致性，無論使用何種裝置或作業系統，都能為使用者提供相同的體驗。
                </p>
            </li>
        </list>
        <p>在本文中，我們將討論幾種最熱門的跨平台開發程式設計語言。</p>
    </chapter>
    <chapter title="熱門跨平台程式設計語言、架構與技術"
             id="popular-cross-platform-programming-languages-frameworks-and-technologies">
        <p>本文著重於適合跨平台開發的成熟程式設計語言。雖然有許多為各種不同用途設計的語言，但本節將簡要概述幾種最熱門的跨平台開發程式設計語言，並附上相關統計數據和支援它們的架構。</p>
        <p>
            <control>概述與受歡迎程度</control>
        </p>
        <table style="header-row">
            <tr>
                <td>語言</td>
                <td>首次推出</td>
                <td>受歡迎程度（<a href="https://survey.stackoverflow.co/2025/technology/">Stack
                    Overflow, 2025</a>）</td>
                <td>受歡迎程度（<a href="https://devecosystem-2025.jetbrains.com/">DevEco
                    Report 2025</a>）</td>
            </tr>
            <tr>
                <td>JavaScript</td>
                <td>1995</td>
                <td>#1 (66%)</td>
                <td>#1 (61%)</td>
            </tr>
            <tr>
                <td>Dart</td>
                <td>2011</td>
                <td>#19 (5.9%)</td>
                <td>#16 (8%)</td>
            </tr>
            <tr>
                <td>Kotlin</td>
                <td>2011</td>
                <td>#15 (10.08%)</td>
                <td>#12 (18%)</td>
            </tr>
            <tr>
                <td>C#</td>
                <td>2000</td>
                <td>#8 (27.8%)</td>
                <td>#9 (21%)</td>
            </tr>
            <tr>
                <td>C++</td>
                <td>1985</td>
                <td>#9 (23.5%)</td>
                <td>#8 (25%)</td>
            </tr>
        </table>
        <p>
            <control>生態系統與技術</control>
        </p>
        <table style="header-row">
            <tr>
                <td>語言</td>
                <td>生態系統／工具</td>
                <td>技術／架構</td>
            </tr>
            <tr>
                <td>JavaScript</td>
                <td>豐富的生態系統、眾多庫、活躍的社群</td>
                <td>React Native、Ionic</td>
            </tr>
            <tr>
                <td>Dart</td>
                <td>成長中的生態系統、由 Google 支援</td>
                <td>Flutter</td>
            </tr>
            <tr>
                <td>Kotlin</td>
                <td>持續擴展的生態系統、強大的 JetBrains 支援</td>
                <td>Kotlin Multiplatform</td>
            </tr>
            <tr>
                <td>C#</td>
                <td>強大的 Microsoft 支援、龐大的生態系統</td>
                <td>.NET MAUI</td>
            </tr>
            <tr>
                <td>C++</td>
                <td>成熟的生態系統、較少第三方庫</td>
                <td>Qt</td>
            </tr>
        </table>
        <p>
            <control>JavaScript</control>
        </p>
        <p>JavaScript 是一種被廣泛使用的程式設計語言，讓開發人員能為網頁新增複雜的功能。隨著 React Native 和 Ionic 等架構的推出，它已成為跨平台應用程式開發的熱門選擇。根據 JetBrains 進行的最新<a href="https://devecosystem-2025.jetbrains.com/">開發者生態系統調查</a>顯示，有 61% 的開發人員使用 JavaScript，使其成為最受歡迎的程式設計語言。</p>
        <p>
            <control>Dart</control>
        </p>
        <p>Dart 是一種物件導向、基於類別的程式設計語言，由 Google 於 2011 年推出。Dart 構成了 Flutter 的基礎，Flutter 是 Google 打造的開源架構，用於從單一程式碼庫建置多平台應用程式。Dart 提供了支援 Flutter 應用程式運行的語言與執行階段。</p>
        <p>
            <control>Kotlin</control>
        </p>
        <p>Kotlin 是一種由 JetBrains 開發的現代且成熟的多平台程式設計語言。根據 <a
                href="https://github.blog/news-insights/octoverse/octoverse-2024/#the-most-popular-programming-languages">Octoverse 報告</a>，它是 2024 年成長速度排名第五的語言。它簡潔、安全、能與 Java 及其他語言互通，並且是 Google 推薦的 Android 應用程式開發首選語言。</p>
        <p><a href="https://www.jetbrains.com/kotlin-multiplatform/">Kotlin Multiplatform (KMP)</a> 是由 JetBrains 推出的技術，可讓您為各種平台建立應用程式，並在這些平台之間重複使用 Kotlin 程式碼，同時保有原生程式設計的優勢。此外，JetBrains 還提供了 Compose Multiplatform，這是一個基於 KMP 與 Jetpack Compose 的宣告式架構，用於在多個平台之間共享 UI。2024 年 5 月，Google 宣布正式<a
                    href="https://android-developers.googleblog.com/2024/05/android-support-for-kotlin-multiplatform-to-share-business-logic-across-mobile-web-server-desktop.html">支援 Kotlin Multiplatform</a>，以在 Android 與 iOS 之間共享商業邏輯。</p>
        <p><a href="https://www.jetbrains.com/kotlin-multiplatform/"><img src="discover-kmp.svg"
                                                                          alt="探索 Kotlin Multiplatform"
                                                                          width="500" style="block"/></a></p>
        <p>
            <control>C#</control>
        </p>
        <p>C# 是由 Microsoft 開發的跨平台通用程式設計語言。C# 是 .NET Framework 中最受歡迎的語言。.NET MAUI 則是一個能從單一 C# 程式碼庫建置適用於 Android、iOS、Mac 和 Windows 的原生、跨平台桌面與行動應用程式的架構。</p>
        <p>
            <control>C++</control>
        </p>
        <p>C++ 是一種通用程式設計語言，於 1985 年作為 C 程式語言的擴充首次發布。Qt 是一個跨平台軟體開發架構，包含一組模組化的 C++ 程式庫類別，並為應用程式開發提供了一系列 API。</p>
    </chapter>
    <chapter title="選擇跨平台程式設計語言的關鍵因素"
             id="key-factors-in-selecting-a-cross-platform-programming-language">
        <p>面對現今眾多的語言、技術與工具，要做出正確的選擇可能會讓人不知所措，尤其是當您剛踏入跨平台開發領域時。各種跨平台技術都有其獨特的優缺點，但歸根結底，完全取決於您對想要建置之軟體的目標與需求。</p>
        <p>為專案選擇語言或架構時，您應牢記幾個重要因素。其中包括應用程式的類型、其效能與使用者體驗需求、相關工具，以及下列詳細說明的其他各項考量。</p>
        <p>
            <control>1. 應用程式類型</control>
        </p>
        <p>不同的程式設計語言和架構在不同的平台（如 Windows、macOS、Linux、iOS、Android 和網頁瀏覽器）上獲得的支援程度各異。某些語言自然更適合特定的平台與專案。</p>
        <p>
            <control>2. 效能與使用者體驗需求</control>
        </p>
        <p>某些類型的應用程式具有特定的效能與使用者體驗（UX）需求，這些需求可透過不同標準衡量，例如速度、回應性、記憶體使用量，以及 CPU 與 GPU 消耗量。請考量您未來的應用程式需要實現的功能，以及針對上述標準所期望的參數。</p>
        <tip>
            <p>例如，圖形密集型遊戲應用程式可能適合採用能有效利用 GPU 的語言。與此同時，商業應用程式則可能優先考量資料庫整合與網路通訊的便利性。</p>
        </tip>
        <p>
            <control>3. 現有技能組合與學習曲線</control>
        </p>
        <p>開發團隊在為下一個專案選擇技術時，應將以往的經驗納入考量。引進新的語言或工具需要時間培訓，有時可能會延誤專案。學習曲線越陡峭，團隊熟練掌握所需的時間就越長。</p>
        <tip>
            <p>例如，如果您的團隊由精通 JavaScript 的開發人員組成，且缺乏引進新技術的資源，那麼選擇 React Native 等使用 JavaScript 的架構可能會更有利。</p>
        </tip>
        <p>
            <control>4. 現有使用案例</control>
        </p>
        <p>另一個需要考量的重要因素是該技術的實際應用。檢視成功採用特定跨平台語言或架構之公司的案例研究，可以為這些技術在實際生產環境中的表現提供寶貴的洞察。這有助於您評估特定技術是否符合您的專案目標。探索各大公司利用 Kotlin Multiplatform 在各種平台上開發正式版應用程式的<a
                    href="https://kotlinlang.org/case-studies/?type=multiplatform">案例研究</a>。</p>
        <p>例如，<a href="https://kotlinlang.org/case-studies/#mcdonalds-umain">麥當勞應用程式背後的 Umain 團隊</a>已轉向更統一的行動開發方式，在 iOS 和 Android 之間使用共享的 Kotlin 程式碼庫。<a
                    href="https://blog.jetbrains.com/kotlin/2021/01/philips-case-study-building-connectivity-platform-with-kotlin-multiplatform/">Philips 應用 KMP</a> 為連網裝置建構跨平台 SDK，在 Android 和 iOS 上實現一致的功能；而像 <a href="https://kotlinlang.org/case-studies/#9gag">9GAG 這樣的媒體平台則使用它在應用程式之間共享核心內容與資料邏輯</a>，確保功能對等並加速反覆運算。</p>
        <p><a href="https://kotlinlang.org/case-studies/?type=multiplatform"><img src="kmp-use-cases-1.svg"
                                                                                  alt="探索真實世界的 Kotlin Multiplatform 使用案例"
                                                                                  width="500" style="block"/></a></p>
        <p>
            <control>5. 語言生態系統</control>
        </p>
        <p>語言生態系統的成熟度也扮演著重要角色。請注意支援多平台開發之工具與庫的可用性與品質。例如，JavaScript 擁有大量的庫，支援前端架構（React、Angular、Vue.js）、後端開發（Express、NestJS）以及多種其他功能。</p>
        <p>同樣地，Flutter 也擁有龐大且迅速增長的庫（也稱為套件或外掛程式）。雖然 Kotlin Multiplatform 目前的庫數量較少，但其生態系統正在迅速發展，且該語言正受到全球眾多 Kotlin 開發人員的不斷增強。您可以在 <a href="https://klibs.io/">klibs.io</a> 上現有的數千個程式庫中搜尋特定的多平台庫。
        </p>
        <p>
            <control>6. 受歡迎程度與社群支援</control>
        </p>
        <p>審視程式設計語言及其相關技術的受歡迎程度和社群支援是十分值得的。這不僅僅取決於使用者和庫的數量。還應關注該語言的社群（包括其使用者和貢獻者）有多活躍且樂於提供支援。尋找可用的部落格、Podcast、論壇及其他資源。</p>
        <p>
            <control>7. 授權與廠商長期維護性</control>
        </p>
        <p>開發人員通常會尋找由龐大社群或信譽良好的組織所支援的開源、中立廠商語言和架構。開源生態系統（如 Kotlin、JavaScript 或 Dart）可降低廠商鎖定的風險，並讓團隊能夠視需要獨立維護或增強工具。</p>
        <p>同時，廠商支援仍然至關重要——由 Google、JetBrains 或 Meta 支援的架構進步更快，且能獲得更頻繁的升級。在這些面向之間取得平衡非常關鍵。一個強大的專案通常結合了透明的治理、活躍的社群貢獻，以及維護者的長期承諾，讓團隊確信他們的技術選擇在未來多年內依然切實可行。</p>
    </chapter>
    <chapter title="依語言和技術的快速建議"
             id="how-to-choose-a-cross-platform-technology">
        <p>
            前一節說明了選擇跨平台程式設計語言時需要考量的主要因素。下表將這些條件應用於常見的專案需求，並將各語言對應至提供其跨平台能力的技術或架構。
        </p>
        <p>
            這些建議基於團隊專長、目標平台、UI 策略、效能需求、採用彈性與生態系統成熟度。如需對架構本身的更詳細分析，請參閱<a href="cross-platform-frameworks.topic">跨平台架構比較</a>。
        </p>
        <table style="header-row">
            <tr>
                <td>如果您希望…</td>
                <td>建議的語言與技術</td>
                <td>原因</td>
            </tr>
            <tr>
                <td>在保留原生 Android 與 iOS UI 的同時共享商業邏輯</td>
                <td>搭配 Kotlin Multiplatform 的 Kotlin</td>
                <td>
                    在 iOS 上保留 SwiftUI 或 UIKit 以及原生 Android UI 的同時，共享應用程式邏輯。
                </td>
            </tr>
            <tr>
                <td>使用 Kotlin 同時共享應用程式邏輯與 UI</td>
                <td>搭配 Compose Multiplatform 的 Kotlin Multiplatform</td>
                <td>
                    在共享的 Kotlin 程式碼庫中建置並維護應用程式邏輯與 Compose UI。
                </td>
            </tr>
            <tr>
                <td>將現有的 React 技能組合重複運用於行動開發</td>
                <td>搭配 React Native 的 JavaScript 或 TypeScript</td>
                <td>
                    運用 React 和 JavaScript 經驗，同時共享應用程式邏輯與 UI 組件。
                </td>
            </tr>
            <tr>
                <td>使用 Web 技術建置混合式應用程式</td>
                <td>搭配 Ionic 的 JavaScript 或 TypeScript</td>
                <td>
                    重複使用 HTML、CSS 和 JavaScript 來建置透過 WebView 渲染的應用程式。
                </td>
            </tr>
            <tr>
                <td>跨平台建置完全共享的自訂 UI</td>
                <td>搭配 Flutter 的 Dart</td>
                <td>
                    使用 Flutter 的小工具與渲染系統在各平台間提供一致的介面。
                </td>
            </tr>
            <tr>
                <td>在 Microsoft 生態系統中建置企業桌面與行動應用程式</td>
                <td>搭配 .NET MAUI 的 C#</td>
                <td>
                    在支援的各平台間重複使用現有的 .NET 技能、程式庫與工具。
                </td>
            </tr>
            <tr>
                <td>建置關鍵效能、嵌入式或複雜的桌面軟體</td>
                <td>搭配 Qt 的 C++</td>
                <td>
                    將底層效能控制與成熟的跨平台應用程式架構相結合。
                </td>
            </tr>
        </table>
    </chapter>
    <chapter title="跨平台開發的未來" id="the-future-of-cross-platform-development">
        <p>隨著跨平台開發的進步，幾種新興趨勢正在影響其未來，推動它超越基本的程式碼共享，朝向更智慧、更具彈性的解決方案發展。</p>
        <p>
            <control>WebAssembly 與伺服器驅動的 UI</control>
        </p>
        <p>一個顯著的趨勢是 WebAssembly（Wasm）的崛起，它允許高效能程式碼（以 Rust 或 C++ 等語言編寫）與 JavaScript 一同在瀏覽器中執行。這實現了真正的可攜式應用程式，能在各平台提供接近原生的效能，而無需大量依賴平台特定程式碼。與此同時，伺服器驅動的 UI 也日漸受到青睞，它使開發人員能從後端自訂應用程式介面，從而減少頻繁更新用戶端的需求，並提升跨裝置的一致性。</p>
        <p>
            <control>AI 輔助程式碼產生</control>
        </p>
        <p>另一個重要趨勢是 AI 輔助程式碼產生。由大型語言模型驅動的工具透過建立樣板程式碼、推薦跨平台抽象化，甚至協助語言之間的程式碼轉換來加速開發。這降低了入門門檻並加速交付，對於跨不同平台協作的團隊尤其有利。</p>
        <p>
            <control>Rust 與 Go 在跨平台系統中的崛起</control>
        </p>
        <p>Rust 與 Go 等語言在跨平台後端服務及關鍵效能組件中變得越來越受歡迎。其中，Rust 因其記憶體安全性和 WebAssembly 相容性而備受讚譽，而 Go 的簡潔性與並行模型則使其非常適合大型跨平台應用程式。</p>
        <p>
            <control>低程式碼與無程式碼加速推動</control>
        </p>
        <p>許多企業現在正使用低程式碼和無程式碼平台快速製作原型，甚至在只需極少工程參與的情況下交付跨平台應用程式。雖然它們無法取代大型程式的全面開發，但大幅縮短了較簡單使用案例的上市時間。</p>
        <p>總體而言，跨平台開發的未來正朝著高效能、自動化和通用性的結合方向轉變。隨著這些技術的進步，開發人員將能夠在跨平台之間打造更豐富、更快速且更一致的體驗——同時花費更少的時間來處理平台特定的複雜性。</p>
        <p><a href="https://www.jetbrains.com/kotlin-multiplatform/"><img src="see-kmp-in-action.svg"
                                                                          alt="查看 Kotlin Multiplatform 的實際應用"
                                                                          width="500" style="block"/></a></p>
        </chapter>
        <chapter title="常見問題" id="frequently-asked-questions">
        <p>
            <control>問：最熱門的跨平台程式設計語言有哪些？</control>
        </p>
        <p>答：Kotlin、JavaScript、Python、Java、C#、C++ 和 Dart 是最受歡迎的幾種跨平台開發語言。它們的吸引力來自於穩健的生態系統、成熟的工具以及廣泛的社群支援，使它們成為開發 Web、行動與桌面應用程式時值得信賴的選擇。</p>
        <p>
            <control>問：Python 適合用於跨平台開發嗎？</control>
        </p>
        <p>答：是的，Python 適應性強，非常適合跨平台桌面應用程式與指令編寫。Kivy 等架構允許開發人員使用單一程式碼庫建立可在多個平台上執行的應用程式。然而，它在原生行動應用程式開發中的應用較少，在該領域中，Kotlin、Swift 和 Dart 等語言更為普及。</p>
        <p>
            <control>問：如何在 Kotlin、Flutter (Dart) 和 React Native (JavaScript) 之間做選擇？</control>
        </p>
        <p>適合您的選擇取決於幾個關鍵因素：</p>
        <list>
            <li><p>團隊專長 – 善用員工已掌握的知識，以縮短上手適應時間。</p></li>
            <li><p>UI 處理方式 – Flutter 提供高度可自訂的 UI，但 React Native 仰賴原生元件。相比之下，Kotlin Multiplatform 提供了更大的彈性。開發人員可以選擇僅共享商業邏輯，同時讓各平台的 UI 保持完全原生，或者使用 Compose Multiplatform 同時共享邏輯與 UI。</p></li>
            <li><p>效能需求 – Kotlin（用於原生 Android）效能最佳，Kotlin Multiplatform 則在不犧牲效能的情況下實現跨平台開發。Flutter 藉由其渲染引擎提供高效能，而 React Native 的效能則可能因橋接與應用程式複雜度而異。</p></li>
            <li><p>社群與生態系統 – React Native 擁有最大的生態系統，儘管 Kotlin Multiplatform 和 Flutter 也正在迅速擴展。</p></li>
            <li><p>長期支援 – JavaScript 擁有最龐大的生態系統，而 Kotlin Multiplatform 和 Flutter 則在 JetBrains 和 Google 的分別大力支持下快速演進。</p></li>
        </list>
        <p>
            <control>問：是否可以使用單一語言跨多個平台重複使用程式碼？</control>
        </p>
        <p>答：可以。例如，Kotlin Multiplatform 支援在 Android、iOS、桌面、Web 和伺服器之間共享程式碼，同時保有原生開發的優勢。透過 Compose Multiplatform，您還可以在多個平台之間共享 UI 程式碼，以達到最大程度的程式碼重複使用。某些相依於平台的功能（例如硬體存取、系統 API 或深層 OS 整合）可能仍需要原生實作或自訂的 expect/actual 模組。</p>
        </chapter>
</topic>