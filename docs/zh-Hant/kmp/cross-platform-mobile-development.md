<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd"
       id="cross-platform-mobile-development"
       title="什麼是跨平台行動開發？"
       help-id="cross-platform-mobile-development">
    <web-summary>探索跨平台行動開發，包括其定義、架構比較（Kotlin Multiplatform、Flutter、React Native）以及案例研究。</web-summary>
    <tldr>
        <p>透過跨平台行動開發，你可以從單一程式碼庫為 iOS 和 Android 建置應用程式。</p>
        <p>團隊可以透過一次編寫共用邏輯來加快開發速度，並同時在雙平台上發布新功能。</p>
        <p>效能取決於所使用的架構以及共用 UI 的程度。現代工具可以直接存取原生平台功能，但使用這些功能可能仍需要額外的工作。</p>
    </tldr>
    <p>如今，許多公司都面臨著為多個平台建置行動應用程式的挑戰，特別是同時針對 Android 和 iOS。這也是為什麼跨平台行動開發解決方案已成為最熱門的軟體開發趨勢之一。</p>
    <p>根據最新的<a href="https://42matters.com/stats">應用程式市集資料</a>，Google Play 商店擁有超過 230 萬個應用程式，而 Apple App Store 提供約 220 萬個應用程式，Android 與 iOS 持續主導著<a href="https://gs.statcounter.com/os-market-share/mobile/worldwide">全球行動應用程式的分發與使用</a>。</p>
    <p>該如何打造一款能同時觸及 Android 與 iOS 受眾的行動應用程式？在本文中，你將了解為什麼越來越多行動工程師選擇跨平台（Cross-platform，或稱 Multiplatform）的行動開發方法。</p>
    <chapter title="跨平台行動開發：定義與解決方案" id="cross-platform-mobile-development-definition-and-solutions">
        <p>跨平台行動開發（也稱為多平台行動開發）是一種允許團隊使用單一共享程式碼庫為多個平台建置應用程式的方法。工程師無需開發和維護兩個完全獨立的原生應用程式，而是編寫可在各平台間重複使用的通用程式碼。</p>
        <p>現代<a href="cross-platform-frameworks.topic">跨平台架構</a>允許開發人員只需編寫一次大部分的應用程式邏輯，即可在 Android 和 iOS 之間共享，從而大幅減少重複工作並加快交付速度。例如，<a href="kmp-overview.md">Kotlin Multiplatform</a> 讓工程師可以跨平台重複使用所有商業邏輯，並能透過 Compose Multiplatform 甚至共享 UI 程式碼。</p>
        <p><a href="https://kotlinlang.org/multiplatform/"><img src="discover-kmp.svg" alt="探索 Kotlin Multiplatform" width="600"/></a></p>
        <p>這種高水準的程式碼共享有助於確保跨平台一致的使用者體驗、減少重複的開發工作，並降低長期維護成本。同時，現代架構允許開發人員在需要時仍能存取原生 API 和平台專屬功能。</p>
        <p>透過將程式碼重複使用與原生整合相結合，跨平台開發為旨在高效觸及 Android 和 iOS 使用者的公司提供了平衡的解決方案。</p>
        <chapter title="核心定義" id="key-definitions">
            <deflist>
                <def title="漸進式 Web 應用程式 (PWA)">
                    <a href="https://web.dev/explore/progressive-web-apps">漸進式 Web 應用程式 (PWA)</a> 是一種可以像行動應用程式一樣安裝和使用的 Web 應用程式，但它是透過瀏覽器存取，而非透過應用程式商店。PWA 無法原生存取所有裝置功能。
                </def>
                <def title="混合式應用程式 (Hybrid app)">
                    一種將 HTML、CSS 和 JavaScript 嵌入原生外殼中，藉此結合原生與 Web 技術的應用程式。
                </def>
                <def title="Kotlin Multiplatform (KMP)">
                    一種跨平台技術，能夠在 Android、iOS、桌面端、Web 和伺服器端之間共享程式碼，同時保留原生開發的優勢。
                </def>
                <def title="Compose Multiplatform">
                    建置於 Kotlin Multiplatform 之上的宣告式 UI 架構，除了商業邏輯之外，還能夠跨平台共享 UI 程式碼。單純使用 Kotlin Multiplatform 並不會共享 UI——這需要 Compose Multiplatform。
                </def>
            </deflist>
        </chapter>
        <chapter title="建置行動應用程式有哪些不同途徑？" id="different-approaches-to-mobile-app-development">
            <p>跨平台解決方案在過去十年間經歷了顯著的演變。早期的混合工具（如 Apache Cordova 和 Ionic）雖然實現了跨平台共享網頁程式碼，但往往效能受限且使用者體驗不佳。現代的編譯型架構（如 Kotlin Multiplatform 和 Flutter）則在實現廣泛程式碼重複使用的同時，提供了接近原生的效能，並能更深入地存取原生平台功能。</p>
            <p>要為 Android 和 iOS 同時建立應用程式，主要有以下幾種方式：</p>
              <list type="none">
                  <li><a href="#1-separate-native-apps-for-each-operating-system">各自獨立的原生應用程式</a></li>
                  <li><a href="#2-progressive-web-apps-pwas">漸進式 Web 應用程式 (PWA)</a></li>
                  <li><a href="#3-cross-platform-apps">跨平台應用程式</a></li>
                  <li><a href="#4-hybrid-apps">混合式應用程式</a></li>
              </list>
            <chapter title="1. 各自獨立的原生應用程式" id="1-separate-native-apps-for-each-operating-system">
                <p>在建立原生應用程式時，開發人員會針對特定的作業系統建置應用程式，並依賴專為單一平台設計的工具與程式設計語言：Android 使用 Kotlin 或 Java，iOS 使用 Swift 或 Objective-C。</p>
                <p>這些工具和語言可讓你完整存取特定 OS 的特性與功能，打造出具有直覺介面且反應靈敏的應用程式。但如果你想同時觸及 Android 與 iOS 受眾，就必須分別建立獨立的應用程式，這需要耗費大量的時間與心力。</p>
            </chapter>
            <chapter title="2. 漸進式 Web 應用程式 (PWA)" id="2-progressive-web-apps-pwas">
                <p>漸進式 Web 應用程式將行動應用程式的功能與 Web 開發中使用的解決方案相結合。概括來說，它們是網站與行動應用程式的混合體。開發人員使用 JavaScript、HTML、CSS 和 WebAssembly 等 Web 技術來建置 PWA。</p>
                <p>Web 應用程式不需要單獨打包或分發，可以直接在線上發布。使用者可以透過電腦、智慧型手機和平板電腦上的瀏覽器存取它們，無需透過 Google Play 或 App Store 安裝。</p>
                <p>其缺點在於使用者在應用程式內無法存取所有裝置功能，例如聯絡人、行事曆、電話和其他資源，從而導致受限的使用者體驗。在應用程式效能方面，原生應用程式仍處於領先地位。</p>
            </chapter>
            <chapter title="3. 跨平台應用程式" id="3-cross-platform-apps">
                <p>如前所述，多平台應用程式旨在以相同方式在不同的行動平台上運作。跨平台架構允許你編寫可共享且可重複使用的程式碼，以開發此類應用程式。</p>
                <p>這種方法具有多項優勢，例如時間與成本的高效率。我們將在後續小節中深入探討跨平台行動開發的優缺點。</p>
            </chapter>
            <chapter title="4. 混合式應用程式" id="4-hybrid-apps">
                <p>在瀏覽網站與論壇時，你可能會注意到有些人會交替使用<emphasis>跨平台行動開發</emphasis>與<emphasis>混合式行動開發</emphasis>這兩個詞。然而，這樣做並不完全準確。</p>
                <p>就跨平台應用程式而言，行動工程師只需編寫一次程式碼，即可在不同平台上重複使用。另一方面，混合式應用程式開發則是一種結合了原生與 Web 技術的方法。它需要將以 Web 開發語言（如 HTML、CSS 或 JavaScript）編寫的程式碼嵌入原生應用程式中。你可以借助 Ionic Capacitor 和 Apache Cordova 等架構來實現這一點，並使用額外的外掛程式來存取平台的原生功能。</p>
                <p>跨平台開發與混合式開發唯一的相似之處在於程式碼的可共享性。在效能方面，混合式應用程式無法與原生應用程式相提並論。由於混合式應用程式部署的是單一程式碼庫，某些特定於特定 OS 的功能在其他系統上可能無法良好運作。</p>
            </chapter>
        </chapter>
        <chapter title="原生還是跨平台：你該如何選擇？" id="native-or-cross-platform-app-development-a-longstanding-debate">
            <p><a href="native-and-cross-platform.topic">圍繞原生與跨平台開發的爭論</a>在技術社群中始終存在。這兩種技術都在不斷演進，並各自擁有優勢與局限性。</p>
            <p>一些專家仍然更青睞原生行動開發而非多平台解決方案，並指出原生應用程式更強大的效能和更優異的使用者體驗是其最重要的優勢。</p>
            <p>然而，許多現代企業需要更快地在 Android 和 iOS 上發布功能。這正是 Kotlin Multiplatform 等跨平台開發技術大顯身手之處。像 Duolingo 這樣的公司已經<a href="https://youtu.be/RJtiFt5pbfs?si=jNBydHcHPw-IIEVZ">看到了成效</a>。正如其用戶端平台團隊的 John Rodriguez 所言：</p>
            <note>
                <p>對 Duolingo 來說，一個令人興奮的趨勢是：我們在內部使用 Kotlin Multiplatform 的次數越多，就發現自己在功能發布速度上提升得越多。事實證明，在你學會某項技術後，你就會變得非常擅長它。[…] 現在背後有了更多的信心，我們也正在不斷累積這方面的專業知識。</p>
            </note>
            <p><a href="https://kotlinlang.org/case-studies/?type=multiplatform"><img src="kmp-use-cases-1.svg" alt="探索 Kotlin Multiplatform 案例研究" width="600"/></a></p>
        </chapter>
    </chapter>
    <chapter title="跨平台行動開發適合你嗎？" id="is-cross-platform-mobile-development-right-for-you">
        <p>選擇跨平台開發通常不僅僅是出於技術考量，還因為其商業優勢。透過跨平台共享程式碼，團隊可以減少重複的開發工作、加快功能交付，並簡化長期維護。</p>
        <chapter title="跨平台行動開發的優勢" id="benefits-of-cross-platform-mobile-development">
            <p>企業選擇此方法而非其他選項的原因有很多：</p>
              <list type="none">
                  <li><a href="#1-reusable-code">可重複使用的程式碼</a></li>
                  <li><a href="#2-time-savings">節省時間</a></li>
                  <li><a href="#3-effective-resource-management">有效的資源管理</a></li>
                  <li><a href="#4-attractive-opportunities-for-developers">對開發人員具吸引力的機會</a></li>
                  <li><a href="#5-opportunity-to-reach-wider-audiences">觸及更廣泛受眾的機會</a></li>
                  <li><a href="#6-quicker-time-to-market-and-customization">更快的上市時間與自訂彈性</a></li>
              </list>
            <chapter title="1. 可重複使用的程式碼" id="1-reusable-code">
                <p>透過跨平台程式設計，行動工程師無需為每個作業系統編寫新程式碼。使用單一程式碼庫可讓開發人員減少執行重複性任務（如 API 呼叫、資料儲存、資料序列化和分析埋點實作）所花費的時間。</p>
                <p>像 Kotlin Multiplatform 這樣的技術允許你只實作一次應用程式的資料層、商業層和呈現層。或者，你也可以逐步採用 KMP。選擇一塊經常變更且通常容易失去同步的邏輯（例如篩選或排序），將其轉為跨平台，然後作為共享模組連接到你的專案中。</p>
                <p>在 JetBrains，我們定期進行 Kotlin Multiplatform 調查，向社群成員詢問他們在不同平台之間共享了哪些程式碼部分。</p>
                <img src="survey-results-q1-q2-22.png" alt="Kotlin Multiplatform 使用者可在平台間共享的程式碼部分" width="700"/>
            </chapter>
            <chapter title="2. 節省時間" id="2-time-savings">
                <p>由於應用程式邏輯的大部分都可以在各平台間共享，開發人員可以大幅減少重複功能的開發。這減輕了開發工作量，使團隊能夠更快地向兩個平台交付新功能。</p>
            </chapter>
            <chapter title="3. 有效的資源管理" id="3-effective-resource-management">
                <p>擁有單一程式碼庫有助於團隊更有效率地管理資源。團隊無需為 Android 和 iOS 維護獨立的程式碼庫與開發工作流程，而是可以在共享組件上進行協作，將精力集中在建置產品功能上，而不是重複造輪子。</p>
            </chapter>
            <chapter title="4. 對開發人員具吸引力的機會" id="4-attractive-opportunities-for-developers">
                <p>許多行動工程師將現代跨平台技術視為產品技術堆疊中極具吸引力的要素。當必須執行重複且常規的任務（如 JSON 解析）時，開發人員可能會對工作感到厭倦。然而，新技術和新任務可以重新激發他們的熱情、動力和工作樂趣。這樣一來，擁有現代化的技術堆疊實際上可以讓你更容易為行動開發團隊招募成員，並讓他們長久保持投入與熱忱。</p>
            </chapter>
            <chapter title="5. 觸及更廣泛受眾的機會" id="5-opportunity-to-reach-wider-audiences">
                <p>你無需在不同平台之間做抉擇。由於你的應用程式與多個作業系統相容，你可以同時滿足 Android 和 iOS 受眾的需求，並最大化你的觸及範圍。</p>
            </chapter>
            <chapter title="6. 更快的上市時間與自訂彈性" id="6-quicker-time-to-market-and-customization">
                <p>由於不需要針對不同平台建置不同的應用程式，你可以更快地開發並推出產品。更重要的是，如果你的應用程式需要自訂或重構，程式設計人員可以更輕鬆地對程式碼庫的特定部分進行小幅度修改。這也能讓你對使用者回饋做出更迅速的回應。</p>
            </chapter>
        </chapter>
        <chapter title="跨平台開發方法的挑戰" id="challenges-of-a-cross-platform-development-approach">
            <p>所有解決方案都有其局限性。技術社群中有些人認為跨平台程式設計在效能上仍顯吃力。此外，專案主管可能會擔心過度專注於優化開發流程，可能會對應用程式的使用者體驗產生負面影響。</p>
            <p>然而，隨著底層技術的進步，跨平台解決方案正變得日益穩定、具備適應性且富有彈性。</p>
            <p>另一個常見的疑慮是多平台開發無法無縫支援各平台的原生功能。但在 Kotlin Multiplatform 中，你可以使用 Kotlin 的 <a href="multiplatform-expect-actual.md">expected 與 actual 宣告</a>，讓你的多平台應用程式能夠存取平台專屬 API。Expected 與 actual 宣告允許你在通用程式碼中定義「預期 (expect)」能夠跨多個平台呼叫的相同函式，並提供「實際 (actual)」實作；得益於 Kotlin 與 Java 以及 Objective-C/Swift 的互通性，這些實際實作可以與任何平台專屬程式庫進行互動。</p>
            <p>隨著現代多平台架構的不斷發展，它們越來越能幫助行動工程師打造出宛如原生的體驗。如果應用程式編寫良好，使用者將完全無法察覺其中的差異。不過，你產品的品質在很大程度上將取決於你所選擇的跨平台應用程式開發工具。</p>
        </chapter>
    </chapter>
    <chapter title="跨平台架構比較" id="cross-platform-framework-comparison">
        <p>有數種架構允許開發人員使用共享程式碼庫建置跨平台行動應用程式。雖然它們的目標都是減少 Android 和 iOS 開發之間的重複工作，但在程式設計語言、轉譯方法、效能特性以及生態系統成熟度方面各有所異。</p>
        <p>以下概覽比較了當今一些最廣泛使用的跨平台架構。</p>
        <table style="both">
            <tr>
                <td width="160"></td>
                <td width="50"><b>語言</b></td>
                <td width="230"><b>跨平台程式碼共享</b></td>
                <td width="140"><b>社群成熟度</b></td>
                <td width="130"><b>應用程式範例</b></td>
            </tr>
            <tr>
                <td><b>Kotlin Multiplatform</b></td>
                <td>Kotlin</td>
                <td>
                    跨平台彈性共享商業邏輯與 UI，
                    同時在需要時保留原生平台程式碼。
                </td>
                <td>快速成長</td>
                <td>
                    Duolingo、McDonald's、
                    Forbes、Philips、
                    H&amp;M、Bolt
                </td>
            </tr>
            <tr>
                <td><b>Flutter</b></td>
                <td>Dart</td>
                <td>
                    絕大多數應用程式邏輯與 UI
                    都在單一 Dart 程式碼庫內共享。
                </td>
                <td>龐大且成熟</td>
                <td>
                    eBay Motors、Alibaba、
                    Google Pay、
                    字節跳動旗下應用程式
                </td>
            </tr>
            <tr>
                <td><b>React Native</b></td>
                <td>
                    JavaScript、
                    TypeScript
                </td>
                <td>
                    跨平台共享商業邏輯與 UI 組件，
                    從個別功能到完整應用程式皆可涵蓋。
                </td>
                <td>龐大且成熟</td>
                <td>
                    Microsoft Office、Teams、
                    Xbox Game Pass；
                    Facebook、Instagram
                </td>
            </tr>
            <tr>
                <td><b>.NET MAUI</b></td>
                <td>C#、XAML</td>
                <td>
                    在單一 C# 程式碼庫內
                    跨平台共享商業邏輯與 UI。
                </td>
                <td>行之有年</td>
                <td>
                    NBC Sports Next、
                    Escola Agil、
                    Azure App
                </td>
            </tr>
            <tr>
                <td><b>Ionic</b></td>
                <td>JavaScript</td>
                <td>
                    透過單一網頁架構的程式碼庫
                    共享絕大多數應用程式邏輯與 UI，
                    透過外掛程式存取原生功能。
                </td>
                <td>成熟</td>
                <td>
                    T-Mobile、
                    BBC（兒童應用程式）、
                    EA Games
                </td>
            </tr>
            <tr>
                <td><b>NativeScript</b></td>
                <td>
                    JavaScript、
                    TypeScript
                </td>
                <td>
                    在單一 JavaScript 或 TypeScript
                    程式碼庫內跨平台共享
                    絕大多數應用程式邏輯與 UI。
                </td>
                <td>行之有年</td>
                <td>
                    Daily Nanny、
                    Groov、Breethe
                </td>
            </tr>
        </table>
        <p>你也可以查看<a href="cross-platform-frameworks.topic">最熱門跨平台技術</a>的詳細概覽。</p>
        <p><b>Kotlin Multiplatform</b></p>
        <p>Kotlin Multiplatform 讓團隊能夠使用 Kotlin 跨平台共享應用程式邏輯。搭配 Compose Multiplatform，開發人員可以共享高達 100% 的應用程式程式碼（包含 UI），同時在需要時仍能與原生 API 整合。這種方法使團隊能夠從單一程式碼庫為 Android、iOS、桌面端和 Web 建置應用程式，同時保持原生能力。</p>
        <p><a href="get-started.topic"><img src="get-started-with-kmp.svg" alt="開始使用 Kotlin Multiplatform" width="600"/></a></p>
        <p><b>Flutter</b></p>
        <p>Flutter 是由 Google 建立的跨平台架構，採用 Dart 程式設計語言及其專屬的轉譯引擎。由於它掌控了 UI 轉譯層，Flutter 可以在不同平台上提供一致的視覺效果與強大的效能。請詳細探索 <a href="kotlin-multiplatform-flutter.md">Kotlin Multiplatform 與 Flutter</a>，以更深入地了解它們的功能，並為你的跨平台專案決定最合適的選擇。</p>
        <p><b>React Native</b></p>
        <p>React Native 讓開發人員能夠使用 JavaScript 和 React 程式庫建置行動應用程式。它透過 JavaScript 執行時期執行邏輯，同時轉譯原生 UI 組件，這使得它在擁有 Web 開發經驗的團隊中廣受歡迎。歡迎查看 <a href="kotlin-multiplatform-react-native.topic">Kotlin Multiplatform 與 React Native</a> 的概覽，這有助於你為產品和團隊做出合適的選擇。</p>
        <p><b>.NET MAUI</b></p>
        <p>.NET MAUI 是 Microsoft 推出的跨平台架構，用於使用 C# 和 .NET 生態系統建置原生行動與桌面應用程式。它讓開發人員能夠從單一程式碼庫鎖定 Android、iOS、macOS 和 Windows，並與 Visual Studio 等工具緊密整合。</p>
        <p><b>Ionic</b></p>
        <p>Ionic 是一個混合式行動架構，採用 HTML、CSS 和 JavaScript 等 Web 技術。應用程式在 WebView 內執行，並透過外掛程式或原生橋接器存取裝置功能，這使得 Ionic 成為具有深厚 Web 開發背景團隊的良好選擇。</p>
        <p><b>NativeScript</b></p>
        <p>NativeScript 是一個開源架構，用於使用 JavaScript 或 TypeScript 建置原生行動應用程式。它會轉譯真正的原生 UI 組件，並提供對平台 API 的直接存取，使開發人員能夠建立具備原生效能與使用者體驗的跨平台應用程式。</p>
    </chapter>
    <chapter title="真實世界的 Kotlin Multiplatform 案例" id="real-world-kotlin-multiplatform-examples">
        <p>Duolingo、McDonald's、Netflix、9GAG、VMware、Cash App、Philips 和許多其他大公司正<a href="use-cases-examples.md">日益採用 Kotlin Multiplatform</a>，以從這些效率提升中獲益，同時維持原生效能與平台專屬的使用者體驗。其中一些公司選擇透過共享現有 Kotlin 程式碼中特定且關鍵的區塊來提高其應用程式的穩定性。另一些公司則致力於在不影響應用程式品質的前提下最大化程式碼重複使用率，在行動裝置、桌面端、Web 和 TV 之間共享所有應用程式邏輯，同時在每個平台上保留原生 UI。從已經採用該技術的公司案例中，這種方法的優勢顯而易見。</p>
        <p><b>Duolingo</b></p>
        <p>Duolingo 使用 Kotlin Multiplatform 來加速其行動平台上的開發。該公司每週在 Android 和 iOS 上向 176 個國家、超過 4,000 萬的每日活躍使用者發布更新，團隊表示 Kotlin Multiplatform 越來越能幫助他們更快地跨平台交付新功能。<a href="https://youtu.be/RJtiFt5pbfs?si=b8mndETdH-tplZQA">觀看完整影片</a>。</p>
        <p><b>McDonald’s</b></p>
        <p>麥當勞應用程式背後的 Umain 團隊最初在支付功能中採用了 Kotlin Multiplatform，隨後將其擴展至整個行動應用程式。在導入共享 Kotlin 程式碼後，團隊報告當機次數減少，且跨平台效能得到提升。此轉型還幫助該團隊從各自獨立的 Android 和 iOS 團隊轉型為更統一的行動開發團隊。<a href="https://youtu.be/uCkYZ-PvCmw?si=eLG2rmq5Hw3yvt0i">觀看完整影片</a>。</p>
        <p><b>Forbes</b></p>
        <p>透過在 iOS 和 Android 之間共享超過 80% 的邏輯，Forbes 現在可以在兩個平台上同步推出新功能，同時還保留了根據特定平台自訂功能的彈性。這使團隊能夠更快地進行創新並回應市場需求。<a href="https://www.forbes.com/sites/forbes-engineering/2023/11/13/forbes-mobile-app-shifts-to-kotlin-multiplatform/">閱讀完整故事</a>。</p>
        <p><a href="https://kotlinlang.org/case-studies/?type=multiplatform"><img src="kmp-use-cases-1.svg" alt="探索 Kotlin Multiplatform 案例研究" width="600"/></a></p>
        <p>你還可以探索<a href="multiplatform-reasons-to-try.md">開發人員應該考慮在現有或新專案中使用 Kotlin Multiplatform 的原因</a>，以及它持續獲得廣泛採用的理由。</p>
    </chapter>
    <chapter title="常見問題" id="frequently-asked-questions">
        <p><b>問：什麼是跨平台行動開發？</b></p>
        <p>答：跨平台行動開發（也稱為跨平台應用程式開發）是一種允許你使用單一程式碼庫建置可在多個作業系統（如 iOS 和 Android）上運作的應用程式的方法。透過跨平台共享程式碼，開發人員可以降低成本並加快產品上市速度。</p>
        <p><b>問：我該如何選擇跨平台架構？</b></p>
        <p>答：請根據團隊的技能、專案需求以及長期產品目標來選擇跨平台架構。例如，Kotlin Multiplatform 對於注重效能、可維護性以及原生外觀與感受的團隊特別具有吸引力，尤其是在使用 Compose Multiplatform 共享 UI 程式碼時。React Native 通常受到具備 JavaScript 和 React 經驗的團隊青睞，特別是在進行快速原型開發時。.NET MAUI 則是活躍於 .NET 生態系統中的開發人員的強力選擇。</p>
        <p><b>問：Kotlin Multiplatform 和 Compose Multiplatform 有何不同？</b></p>
        <p>答：<a href="https://kotlinlang.org/multiplatform/">Kotlin Multiplatform</a> 是核心技術，可讓你在多個平台（包括 Android、iOS、桌面端、Web 和伺服器端）之間共享程式碼。它著重於程式碼的重複使用，除非你希望共享 UI，否則它不會取代原生 UI。<a href="https://kotlinlang.org/compose-multiplatform/">Compose Multiplatform</a> 則是建立在 Kotlin Multiplatform 之上的可選 UI 架構。它允許你使用類似於 Android 上 Jetpack Compose 的現代宣告式方法，在多個平台之間共享使用者介面。你可以使用它從單一程式碼庫為 Android、iOS、桌面端和 Web 建置兼具美觀與反應靈敏的 UI。</p>
        <p><b>問：最熱門的行動開發架構是什麼？</b></p>
        <p>答：熱門的跨平台行動應用程式開發架構包括 Kotlin Multiplatform、Flutter、React Native、.NET MAUI 等。你可以查看<a href="cross-platform-frameworks.topic">最受歡迎跨平台技術概覽</a>，找出最符合你需求的一款。</p>
        <p>如果你的團隊在採用新的多平台技術時需要協助，我們建議參閱我們的指南：<a href="multiplatform-introduce-your-team.md"><i>《如何向你的團隊介紹多平台開發》</i></a>。</p>
        <p><a href="get-started.topic"><img src="get-started-with-kmp.svg" alt="開始使用 Kotlin Multiplatform" width="600"/></a></p>
    </chapter>
    <chapter title="結論" id="conclusion">
        <p>隨著跨平台開發解決方案的不斷演進，相較於其帶來的諸多優勢，其原有的局限性已顯得微不足道。市場上有多種技術可供選擇，各自適合不同的工作流程與需求。本文討論的各項工具都為考慮嘗試跨平台的團隊提供了廣泛的支援。</p>
        <p>歸根結底，仔細評估你特定的商業需求、目標與任務，並制定清晰的應用程式目標，將有助於你找出最適合自己的解決方案。</p>
    </chapter>
</topic>