<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd"
       id="native-and-cross-platform"
       title="跨平台與原生應用程式開發：該如何選擇？">
    <web-summary>了解何時該選擇原生或跨平台開發。看看 Kotlin Multiplatform 如何結合共享邏輯與原生效能。
    </web-summary>
    <tldr>
        <p><b>選擇原生開發</b>：若你的目標是單一平台、應用程式屬於硬體密集型（AR、遊戲或即時處理），或高度仰賴平台特定功能與頻繁的作業系統更新。</p>
        <p><b>選擇跨平台開發</b>：若你的目標涵蓋雙平台、上市時間至關重要，或者應用程式依賴無需在平台間產生差異的商業邏輯。</p>
        <p><b>選擇混合開發</b>：適用於簡單的內容或資訊型應用程式、原型或只需極少原生互動的內部工具。</p>
    </tldr>
    <p>2025–2026 年的行動應用程式開發，主要受到使用者期望提升、多平台需求以及對高效能體驗追求的影響。無論使用的是 iOS 還是 Android，使用者都期望應用程式快速、反應靈敏，並能與他們的裝置無縫整合。</p>
    <p>這為團隊帶來了一個關鍵決策：究竟該投資原生應用程式開發，還是採用跨平台行動應用程式開發來一次建置多個平台？選擇合適的方法會直接影響效能、開發速度和長期維護成本。</p>
    <p>在本指南中，我們將剖析原生、跨平台與混合開發之間的差異，協助你為專案選擇最佳方法。</p>
    <chapter title="原生、跨平台與混合應用程式開發：關鍵差異"
             id="native-cross-platform-and-hybrid-app-development-key-differences">
        <p>在選擇開發方法之前，務必先了解原生、跨平台與混合應用程式在架構、效能和開發流程方面的差異。</p>
        <p>
            <b>原生應用程式開發：</b>
            原生應用程式專為單一平台（如 iOS 或 Android）打造，使用特定平台的語言與工具，例如 Swift、Objective-C、Kotlin 或 Java。這種方法能提供最高水準的效能、完整存取裝置硬體，以及與作業系統完全整合的使用者體驗。
        </p>
        <p>
            <b>跨平台應用程式開發：</b>
            <a href="cross-platform-mobile-development.topic">跨平台開發</a>允許團隊使用共享的程式碼庫為多個平台建構應用程式。現代架構如 <a
                href="https://kotlinlang.org/multiplatform/">Kotlin Multiplatform (KMP)</a>、Flutter 和 React Native，讓開發者能夠在 iOS 與 Android 之間重複使用商業邏輯。這種方法加快了開發速度並簡化了維護工作，同時仍能提供接近原生的效能。
        </p>
        <p><a href="https://kotlinlang.org/multiplatform/"><img src="discover-kmp.svg"
                                                                alt="探索 Kotlin Multiplatform" width="600"/></a>
        </p>
        <p>
            <b>混合應用程式開發：</b>
            混合應用程式本質上是使用 HTML、CSS 和 JavaScript 建置的 Web 應用程式，並封裝在原生容器中。雖然這種方法的實作速度快且具成本效益，但往往在效能、反應速度以及存取裝置功能方面存在限制。
        </p>
        <p>最終的選擇取決於你的優先考量：是重視效能、更快的上市時間，還是團隊現有的專業技術。</p>
    </chapter>
    <chapter title="重要名詞定義" id="key-definitions">
        <deflist>
            <def title="共享商業邏輯">
                在各平台間行為一致的應用程式程式碼，例如網路請求、資料處理和儲存。這正是 Kotlin Multiplatform 預設共享的內容。
            </def>
            <def title="共享 UI">
                跨平台重複使用的 UI 程式碼，而非針對每個作業系統以原生方式建構。在 Kotlin Multiplatform 中，共享 UI 需要加入 Compose Multiplatform。
            </def>
            <def title="接近原生的效能">
                在一般應用程式工作負載下，與平台原生實作相當的效能。實際結果取決於架構、工作負載、UI 架構以及平台互通性的使用情況。
            </def>
            <def title="漸進式採用">
                從一個小型的共享模組開始，隨著時間逐漸擴大共享程式碼的範圍，而不是預先承諾進行全面的架構重寫。
            </def>
        </deflist>
    </chapter>
    <chapter title="開發方法比較" id="comparing-development-approaches">
        <table style="both">
            <tr>
                <td>標準</td>
                <td>原生</td>
                <td>跨平台</td>
                <td>混合</td>
            </tr>
            <tr>
                <td>效能</td>
                <td>最高等級效能；流暢且反應靈敏的體驗</td>
                <td>接近原生；取決於架構以及 UI 共享的程度</td>
                <td>最弱 – 通常缺乏反應靈敏度</td>
            </tr>
            <tr>
                <td>裝置 API 存取</td>
                <td>完整存取所有平台 API</td>
                <td>普遍良好；必要時可透過平台特定 API 直接存取</td>
                <td>受限；通常需要外掛程式</td>
            </tr>
            <tr>
                <td>UI 保真度</td>
                <td>與作業系統完全整合</td>
                <td>因架構而異；範圍從原生質感的 UI 到自訂轉譯層皆有</td>
                <td>保真度有限</td>
            </tr>
            <tr>
                <td>團隊所需技能</td>
                <td>需要各自獨立的 Swift 與 Kotlin 或 Java 專業知識</td>
                <td>取決於所選架構</td>
                <td>Web 開發技能：HTML、CSS 與 JavaScript</td>
            </tr>
            <tr>
                <td>上市時間</td>
                <td>較慢 – 每個平台需重複建置</td>
                <td>較快 – 單一共享程式碼庫</td>
                <td>對於簡單應用程式與原型開發速度快</td>
            </tr>
            <tr>
                <td>維護</td>
                <td>需維護兩個獨立的程式碼庫</td>
                <td>單一共享程式碼庫，重複的錯誤較少</td>
                <td>外掛程式相依性可能會增加維護開銷</td>
            </tr>
        </table>
        <p>在原生、跨平台與混合開發之間進行抉擇，關鍵在於評估各個方法如何在效能、開發速度與長期維護之間取得平衡。</p>
        <chapter title="原生開發" id="native-development">
            <p>原生應用程式使用平台特定語言和 SDK 進行建置，例如適用於 iOS 的 Swift，或適用於 Android 的 Kotlin 與 Java。它們提供對硬體功能的完整存取權限，非常適合遊戲、AR/VR 體驗或具有複雜圖形的應用程式等效能密集型場景。</p>
            <p>原生開發提供流暢且反應靈敏的使用者體驗、強大的離線功能，並高度符合平台指南，這有助於提高應用程式在應用程式商店中的曝光度。然而，原生開發需要為每個平台維護獨立的程式碼庫，從而增加了開發與維護成本。</p>
        </chapter>
        <chapter title="跨平台開發" id="cross-platform-development">
            <p>跨平台開發讓團隊能夠在多個平台之間共享相當大比例的程式碼（通常介於 60% 到 95% 之間）。現今有許多用於跨平台行動應用程式開發的開源架構。Kotlin Multiplatform、Flutter 和 React Native 等工具讓開發者在重複使用程式碼的同時，仍能保持實作上的彈性。</p>
            <p>這種方法減少了建置與維護多個獨立程式碼庫的需求，能大幅加快開發速度並降低整體成本。團隊可以更快交付功能、重複使用現有邏輯，並同步在各平台套用更新，這使得跨平台開發對於具有複雜商業需求的產品特別有效。</p>
            <p>現代架構也讓在程式碼共享與平台特定自訂之間取得平衡變得更加容易。例如，在跨平台一致性更為重要的情況下，開發者可以在保持原生質感 UI 的同時共享核心邏輯，或者根據需求重複使用個別的 UI 組件。</p>
            <p>儘管如此，權衡依然存在。根據使用的架構不同，存取平台特定的 API 或實作高度特化的功能可能需要付出額外心力。效能通常接近原生，但在涉及密集圖形或即時處理的邊緣情況下可能有所差異。</p>
            <note>
                <p>了解跨平台技術如 <a href="use-cases-examples.md">Kotlin Multiplatform 如何在不同產業與團隊結構的實際生產環境中應用</a>。</p>
            </note>
        </chapter>
        <chapter title="混合開發" id="hybrid-development">
            <p>混合應用程式在原生外殼中使用 Web 技術，這使它們成為建構最簡單且最快速的方案。它們適合用於簡單的應用程式、原型或內部工具。</p>
            <p>然而，混合應用程式通常缺乏靈敏的反應速度，並且在效能以及與裝置功能的深度整合方面表現吃力，因此不太適合用於生產級別的消費者端應用程式。</p>
        </chapter>
    </chapter>
    <chapter title="何時該選擇原生應用程式開發？" id="when-should-you-choose-native-app-development">
        <p>在某些特定情況下，選擇原生行動開發是合理的。在以下情況中，你應考慮原生開發：</p>
        <list>
            <li>
                <p>
                    <b>你的目標是單一平台。</b>
                    若你的產品僅專注於 iOS 或 Android，採用原生方式建置可以簡化開發流程，並讓你針對該生態系統進行全面最佳化。
                </p>
            </li>
            <li>
                <p>
                    <b>你的應用程式屬於硬體密集型。</b>
                    高度仰賴裝置功能（如相機處理、GPS、感應器或即時互動）的應用程式，能從完整存取平台 API 中獲益。這包括擴增實境（AR）、遊戲和視訊處理等使用案例。
                </p>
            </li>
            <li>
                <p>
                    <b>使用者介面對你的應用程式至關重要。</b>
                    若你的產品需要提供高度精緻、符合平台特性的介面，原生開發能讓你充分運用平台設計模式與 UI 功能。然而，即使在這種情況下，你也不必完全放棄程式碼共享，因為像 Kotlin Multiplatform 這樣的現代多平台解決方案允許你在各平台間共享商業邏輯，同時讓 UI 保持完全原生。
                </p>
            </li>
            <li>
                <p>
                    <b>你依賴平台特定功能或頻繁的作業系統更新。</b>
                    若你的應用程式需要迅速採用 iOS 或 Android 的新功能，原生開發可讓你在無需等待第三方架構支援的情況下立即整合更新。
                </p>
            </li>
        </list>
        <note>
            <p>注意：你可以在我們的手冊中進一步了解 <a href="https://kotlinlang.org/docs/android-overview.html">Kotlin for Android</a>。</p>
        </note>
    </chapter>
    <chapter title="何時該選擇跨平台應用程式開發？"
             id="when-should-you-choose-cross-platform-app-development">
        <p>當你需要高效率跨多個平台交付應用程式，同時維持單一共享程式碼庫時，跨平台應用程式開發是個極佳的選擇。</p>
        <p>在以下情況中，你應考慮採用此方法：</p>
        <list>
            <li>
                <p>
                    <b>你的目標同時涵蓋 iOS 和 Android。</b>
                    若你的產品需要觸及多個平台的使用者，跨平台開發讓你可以建構並維護單一程式碼庫，而無需管理各自獨立的應用程式。
                </p>
            </li>
            <li>
                <p>
                    <b>上市時間至關重要。</b>
                    跨平台共享程式碼可減少開發工作量並加快交付速度。這讓團隊能更快發布新功能，並迅速回應使用者回饋。
                </p>
            </li>
            <li>
                <p>
                    <b>你希望最佳化開發與維護成本。</b>
                    透過共享程式碼庫，團隊可以減少重複工作並簡化長期維護，這對於新創公司和成長中的產品尤其重要。
                </p>
            </li>
            <li>
                <p>
                    <b>你的應用程式具有複雜的商業邏輯。</b>
                    當應用程式的大部分邏輯（例如網路傳輸、資料處理或領域邏輯）可以在各平台間重複使用時，跨平台解決方案格外有效。
                </p>
            </li>
            <li>
                <p>
                    <b>你希望在程式碼共享與原生能力之間取得平衡。</b>
                    並非所有的跨平台方法都相同。例如，Kotlin Multiplatform 允許你在共享商業邏輯的同時維持原生 UI，在不犧牲效能或使用者體驗的情況下為你提供彈性。如果你也希望在跨平台間共享 UI，宣告式架構 <a
                        href="https://kotlinlang.org/compose-multiplatform/">Compose Multiplatform</a> 能讓你在單一程式碼庫中重複使用 UI 程式碼，同時鎖定多個平台。
                </p>
            </li>
        </list>
        <p>跨平台開發正持續演進，現代工具也不斷縮小效能與生產力之間的傳統取捨差距。</p>
        <note>
            <p>查看展示 Kotlin Multiplatform 強大且獨特應用的專案清單 → <a href="multiplatform-samples.md">Kotlin Multiplatform 範例</a>。</p>
        </note>
    </chapter>
    <chapter title="熱門的跨平台架構" id="popular-cross-platform-frameworks">
        <p>現今有數個可用的跨平台架構，各架構在程式碼共享、效能和開發者體驗方面都有其獨特的方法。正確的選擇取決於你的專案需求與團隊專業技術。</p>
        <list>
            <li>
                <p>
                    <b>Kotlin Multiplatform (KMP)</b>。
                    來自 JetBrains 的開源技術，允許開發者在 Android、iOS、桌面、Web 和伺服器端共享 Kotlin 程式碼，同時保留原生開發的各項優勢。
                </p>
            </li>
            <li>
                <p>
                    <b>Flutter</b>。
                    由 Google 推出的開源架構，用於從單一程式碼庫建構原生編譯的多平台應用程式。以快速開發和龐大的社群聞名。
                </p>
            </li>
            <li>
                <p>
                    <b>React Native</b>。
                    由 Meta 推出的開源架構，允許你使用 JavaScript 和 React 建置行動應用程式。提供快速反覆運算以及廣泛的程式庫與工具生態系統。
                </p>
            </li>
            <li>
                <p>
                    <b>.NET Multiplatform App UI (.NET MAUI)</b>。
                    適用於 Microsoft 生態系統開發人員的跨平台解決方案。此架構能使用 C# 和 XAML 建立原生行動與桌面應用程式。
                </p>
            </li>
            <li>
                <p>
                    <b>Ionic</b>。
                    用於使用 Web 技術（HTML、CSS 和 JavaScript）建構跨平台行動應用程式的開源 UI 工具套件，並整合了 Angular、React 和 Vue 等架構，支援從單一程式碼庫進行開發。
                </p>
            </li>
        </list>
        <p>你可以在我們的專文內閱讀更詳細的熱門 <a href="cross-platform-frameworks.topic">跨平台架構</a> 總覽。</p>
    </chapter>
    <chapter title="Kotlin Multiplatform 如何弭平差距" id="how-kotlin-multiplatform-bridges-the-gap">
        <p>Kotlin Multiplatform 採取了不同的跨平台開發思維，專注於「只在有意義的地方進行共享」，同時在關鍵部分保留完全的掌控權。</p>
        <p>根據你的需求，你可以選擇最適合專案的程式碼共享程度：</p>
        <list>
            <li>
                <p>
                    <b>共享邏輯與 UI。</b>
                    你可以將 Kotlin 與 Compose Multiplatform 搭配使用，共享高達 100% 的應用程式程式碼（包含 UI），同時依然能與原生 API 整合。
                </p>
            </li>
            <li>
                <p>
                    <b>共享邏輯，保留原生 UI。</b>
                    共享資料與商業邏輯，同時在每個平台上保留完全原生的 UI – 這在平台特定行為與 UX 保真度為首要考量時最為理想。
                </p>
            </li>
            <li>
                <p>
                    <b>僅共享小部分邏輯。</b>
                    逐步開始，先共享選定的組件（如驗證、領域邏輯或身份驗證），在無需重大架構更動的情況下提升一致性。
                </p>
            </li>
        </list>
        <img src="with-compose-multiplatform.svg"
             alt="借助 Kotlin Multiplatform 與 Compose Multiplatform：開發者可以共享商業邏輯、呈現邏輯，甚至是 UI 邏輯"
             width="700"/>
        <p>除了特定於平台的程式碼外，你幾乎可以共享任何內容。</p>
        <p>團隊在實踐中所獲得的成效：</p>
        <p>
            <b>高度程式碼重用兼顧全面彈性。</b>
            團隊通常能共享高達
            <b>90%–95% 的程式碼庫</b>
            ，在減少重複工作的同時，必要時仍保留平台特有的實作。例如，Block 的 <a
                href="https://kotlinlang.org/case-studies/#bitkey-by-block">Bitkey 藉由 Kotlin Multiplatform 共享了 95%</a> 的行動程式碼庫，確保其開源比特幣錢包的一致性。
        </p>
        <p>
            <b>更快速的交付與反覆運算。</b>
            透過重用核心邏輯，團隊可以縮短開發週期並更快推出功能，往往能回報高達
            <b>30% 的發布時程縮短</b>。
            透過使用 Kotlin 與 Compose Multiplatform，<a href="https://kotlinlang.org/case-studies/#music-work">Music
            Work 將開發與維護成本降低了 30%</a>，同時大幅加快了其部署週期。
        </p>
        <p>
            <b>促進團隊間更良好的協作。</b>
            Android 與 iOS 開發者可以在共享程式碼庫上共同工作，同時繼續使用各自喜愛的工具與工作流程。例如，<a href="https://kotlinlang.org/case-studies/#prezzee">Prezzee 團隊分享了他們的 Kotlin Multiplatform 歷程</a>，他們藉此轉變了行動開發方式，並在此過程中打造出更強大、協作更緊密的團隊。
        </p>
        <p><a href="https://kotlinlang.org/case-studies/?type=multiplatform"><img src="kmp-use-cases-1.svg"
                                                                                  alt="探索 Kotlin Multiplatform 使用案例"
                                                                                  width="600"/></a></p>
    </chapter>
    <chapter title="如何選擇：實用決策指南" id="how-to-choose-a-practical-decision-guide">
        <p>在原生與跨平台開發之間進行抉擇，取決於你的產品目標、技術需求以及團隊配置。請參考以下步驟來引導你的決策：</p>
        <p>
            <b>1. 定義目標平台</b>
        </p>
        <p>決定你的應用程式將執行於 Android、iOS 還是兩者兼具。如果從一開始就以多個平台為目標，跨平台開發有助於減少重複工作並簡化維護。</p>
        <p>
            <b>2. 評估效能與功能需求</b>
        </p>
        <p>考量你的應用程式在效能、圖形以及硬體存取方面的需求程度。高度仰賴裝置功能（如即時處理、感應器或複雜動畫）的應用程式，可能會受益於原生方法。</p>
        <p>
            <b>3. 評估團隊的專業技術</b>
        </p>
        <p>將團隊目前熟悉的程式語言與工具納入考量。原生開發通常需要特定平台的技能：開發者需要掌握 Objective-C 或 Swift 來為 iOS 建立原生應用程式，並且需要熟悉 Kotlin 或 Java 才能開發 Android。另一方面，跨平台架構 Flutter 則需要 Dart 的知識。如果你使用 Kotlin Multiplatform，Kotlin 的語法對 iOS 開發者來說很容易學習，因為它遵循與 Swift 類似的概念；對 Android 開發者而言，它更是現代 Android 應用程式的主要語言。透過 Kotlin Multiplatform，團隊可以在各平台間複用 Kotlin 技能，從而簡化導入流程。</p>
        <p>
            <b>4. 權衡時程、預算與維護</b>
        </p>
        <p>跨平台開發透過跨平台共享程式碼，可縮短開發時間並降低成本，而原生開發可能需要個別獨立的實作。除了初期的開發工作量，也必須考量長期的維護性與擴展性。</p>
        <p>
            <b>5. 考量長期可行性與生態系統</b>
        </p>
        <p>檢視技術的成熟度、社群支援以及可用的學習資源。具備活躍開發與完善文件的健全生態系統，有助於確保長期穩定性並加速解決問題。你可以參考我們精心整理的 <a href="kmp-learning-resources.md">Kotlin Multiplatform (KMP) 與 Compose Multiplatform 學習資源</a> 清單。</p>
        <p>
            <b>6. 為架構打造前瞻性</b>
        </p>
        <p>選擇隨著產品演進仍能保持彈性的做法。像 Kotlin Multiplatform 這樣的解決方案讓你可以從小處著手，僅共享部分程式碼，隨後逐步擴展，協助你在無需大幅重寫的情況下因應不斷變化的需求。</p>
    </chapter>
    <chapter title="常見問題" id="frequently-asked-question">
        <p>
            <b>問：什麼是跨平台行動應用程式開發？</b>
        </p>
        <p>答：跨平台行動應用程式開發是指使用共享的程式碼庫，建構可執行於多個平台（如 Android 和 iOS）的應用程式流程。開發者可以在各平台間重複使用部分程式碼，從而減少開發時間與維護工作量。</p>
        <p>
            <b>問：原生開發與跨平台開發，哪一個更好？</b>
        </p>
        <p>答：這沒有一體適用的答案。原生開發提供最佳的效能以及對平台功能的完整存取權限，而跨平台開發則透過程式碼共享實現更快速的交付與更低的維護成本。正確的選擇取決於你的專案需求、時程以及團隊專業技術。</p>
        <p>
            <b>問：原生應用程式有哪些優勢？</b>
        </p>
        <p>答：原生應用程式具備高效能、流暢且靈敏的互動，並能完整存取裝置硬體和平台 API。它們也遵循特定平台的設計指南，帶來更加一致且直覺的使用者體驗。</p>
        <p>
            <b>問：跨平台應用程式常使用哪些架構？</b>
        </p>
        <p>答：熱門的跨平台架構包括 Kotlin Multiplatform、Flutter、React Native、.NET MAUI（前身為 Xamarin）以及 Ionic。每個架構在程式碼共享、效能和原生功能存取之間都提供了不同的平衡點。</p>
        <p>
            <b>問：平台之間可以共享多少程式碼？</b>
        </p>
        <p>答：共享程式碼的比例取決於所採用的方法與工具。藉助現代跨平台解決方案，團隊通常可共享 60%–95% 的程式碼，特別是在商業邏輯和資料處理方面。部分方法還允許共享 UI 程式碼，進一步提高重用率。</p>
    </chapter>
    <chapter title="總結 – 做出明智的選擇" id="summary-making-the-right-choice">
        <p>在原生與跨平台開發之間進行選擇，最終取決於你的優先事項。原生開發提供最佳效能、完整存取裝置功能，以及符合平台指南的使用者體驗。跨平台開發則著重於效率，透過程式碼共享實現更快速的交付、更低的成本和更簡便的維護。</p>
        <p>結合 Kotlin 與 Compose Multiplatform，能提供跨平台共享程式碼（從商業邏輯到 UI）的彈性方式，同時保留對原生 API 的存取能力，協助你在效能、一致性與開發效率之間取得理想平衡。</p>
        <p><a href="get-started.topic"><img src="kmp-journey-start.svg" alt="開啟你的 KMP 之旅"
                                            width="600"/></a></p>
    </chapter>
</topic>