<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd"
       id="cross-platform-frameworks" title="七大最受歡迎的跨平台應用程式開發架構">
    <tldr>
        <p>
            本頁面比較了七種跨平台應用程式開發架構：Kotlin Multiplatform（以 Kotlin 為基礎，可透過 Compose Multiplatform 選擇性共享 UI）、Flutter（以 Dart 為基礎，具備自訂 UI 算繪）、React Native（JavaScript 搭配原生 UI 元件）、Ionic（在原生容器中算繪的 Web 技術）、.NET MAUI（C# 與 XAML）、Uno Platform（採用相容 WinUI API 的 C# 與 XAML）以及 NativeScript（搭配原生 UI 元件的 JavaScript 或 TypeScript）。
        </p>
    </tldr>
    <p>多年來，跨平台應用程式開發已成為建構行動應用程式最受歡迎的方式之一。
        跨平台（或多平台）方法允許開發人員建立在不同行動平台上運作表現相似的應用程式。</p>
    <p>如這張 Google Trends 圖表所示，自 2010 年至今，關注度持續穩定增長：</p>
    <img src="google-trends-cross-platform-new.png"
         alt="展示跨平台應用程式開發關注度的 Google Trends 圖表" width="700"/>
    <p>快速發展的<a href="cross-platform-mobile-development.topic">跨平台行動開發</a>技術日益普及，促使市面上湧現出許多新工具。
        面對眾多選擇，挑選最符合您需求的工具可能極具挑戰性。
        為了協助您找到合適的工具，我們整理了一份最佳跨平台應用程式開發架構清單及其優異特性。
        在本文結尾，您還能找到為企業評估多平台開發架構時需要注意的幾項關鍵要素。</p>
    <chapter title="什麼是跨平台應用程式開發架構？"
             id="what-is-a-cross-platform-app-development-framework">
        <p>行動工程師使用跨平台行動開發架構，透過單一程式碼庫為多個平台（如 Android 與 iOS）建構具有原生外觀的應用程式。與原生應用程式開發相比，可共享程式碼是此方法的核心優勢之一。
            擁有單一程式碼庫意味著行動工程師不必為每個作業系統重複編寫程式碼，從而節省時間並加速開發流程。</p>
    </chapter>
    <chapter title="熱門跨平台應用程式開發架構"
             id="popular-cross-platform-app-development-frameworks">
        <p>此清單並未窮盡所有工具；當今市面上還有許多其他選擇。重要的是要認識到，
            沒有一套適用於所有人與所有專案的萬用工具。
            架構的選擇很大程度上取決於您的特定專案與目標，以及我們將在本文結尾說明的其他細節。</p>
        <p>儘管如此，我們仍嘗試挑選出一些最出色的跨平台行動開發架構，為您的決策提供一個起點。</p>
        <chapter title="Kotlin Multiplatform" id="kotlin-multiplatform">
            <p><a href="https://kotlinlang.org/multiplatform/">Kotlin Multiplatform (KMP)</a> 是由 JetBrains 打造的開源技術，允許跨平台共享程式碼，同時保留原生程式設計的優勢。它使開發人員能夠按需重複使用程式碼、在必要時編寫原生程式碼，並將共享的 Kotlin 程式碼無縫整合至任何專案中。將 Kotlin 與新一代宣告式跨平台 UI 架構 <a
                        href="https://www.jetbrains.com/lp/compose-multiplatform/">Compose Multiplatform</a> 結合使用，可共享高達 100% 的應用程式程式碼（包含 UI）。</p>
            <p>
                <control>程式語言：</control>
                Kotlin。
            </p>
            <p>
                <control>行動應用程式案例：</control>
                Duolingo、McDonald's、Netflix、Forbes、9GAG、Cash App、Philips。<a
                    href="https://kotlinlang.org/case-studies/?type=multiplatform">查看更多 Kotlin Multiplatform 案例研究</a>。
            </p>
            <p>
                <control>主要特性：</control>
            </p>
            <list>
                <li><p>開發人員可以在 Android、iOS、Web、桌面和伺服器端之間重複使用程式碼，同時在需要時保留原生程式碼。</p></li>
                <li><p>Kotlin Multiplatform 可以無縫整合至任何專案中。開發人員能夠運用平台專屬的 API，充分發揮原生開發與跨平台開發的優勢。</p></li>
                <li><p>得益於 <a href="https://www.jetbrains.com/lp/compose-multiplatform/">Compose Multiplatform</a>，開發人員享有完全的程式碼共享彈性，並具備同時共享邏輯與 UI 的能力。</p></li>
                <li><p>若您已在 Android 開發中使用 Kotlin，則無需在程式碼庫中引入新語言。您可以直接複用既有的 Kotlin 程式碼與專業經驗，這使得遷移到 Kotlin Multiplatform 的風險相較其他技術更低。</p></li>
            </list>
            <p>儘管這個跨平台行動開發架構是我們清單中最年輕的成員之一，但它已擁有成熟的社群。JetBrains 於 2023 年 11 月將其提升為穩定版（Stable）。在 Google I/O 2024 上，Google 宣布<a
                        href="https://android-developers.googleblog.com/2024/05/android-support-for-kotlin-multiplatform-to-share-business-logic-across-mobile-web-server-desktop.html">正式支援使用 Kotlin Multiplatform 在 Android 與 iOS 之間共享商業邏輯</a>。透過定期更新的<a href="get-started.topic">文件</a>和社群支援，您隨時都能找到問題的答案。更重要的是，許多<a
                        href="https://kotlinlang.org/case-studies/?type=multiplatform">跨國企業與新創公司已在使用 Kotlin Multiplatform</a> 開發具備原生使用者體驗的多平台應用程式。</p>
            <p><a href="https://www.jetbrains.com/help/kotlin-multiplatform-dev/get-started.html"><img
                    src="kmp-journey-start.svg" alt="開啟您的 Kotlin Multiplatform 之旅" width="700"/></a></p>
        </chapter>
        <chapter title="Flutter" id="flutter">
            <p>Google 於 2017 年 5 月在 Google I/O 上預覽了 Flutter，並於 2018 年 12 月推出了穩定版 1.0
                （<a href="https://developers.googleblog.com/2018/12/flutter-10-googles-portable-ui-toolkit.html">Flutter 1.0: Google 的可攜式 UI 工具包</a>）。
                Flutter 允許您從單一程式碼庫建構行動裝置、Web 和桌面應用程式。</p>
            <p>
                <control>程式語言：</control>
                Dart。
            </p>
            <p>
                <control>行動應用程式案例：</control>
                eBay Motors、Alibaba、Google Pay、字節跳動系列應用程式。
            </p>
            <p>
                <control>主要特性：</control>
            </p>
            <list>
                <li><p>Flutter 的熱重載（Hot Reload）功能允許您在修改程式碼後立即看到應用程式的變更，而無需重新編譯。</p></li>
                <li><p>Flutter 支援 Google 的 Material Design，這是一套協助開發人員打造數位體驗的設計系統。您在建構應用程式時可以使用豐富的視覺與行為元件（Widget）。</p></li>
                <li><p>Flutter 不依賴網頁瀏覽器技術，而是擁有專屬的算繪引擎來繪製元件。</p></li>
            </list>
            <p>Flutter 在全球擁有相對活躍的使用者社群，並受到眾多開發人員的廣泛採用。
                根據 <a href="https://insights.stackoverflow.com/trends?tags=flutter%2Creact-native">Stack Overflow Trends</a> 的資料，隨著對應標籤使用率的提升，Flutter 的使用量隨時間持續呈現上升趨勢。</p>
            <note>
                <p><a href="kotlin-multiplatform-flutter.md">進一步深入比較 Kotlin Multiplatform 與 Flutter</a>，以了解各自的優勢，並為您的跨平台開發挑選最佳方案。</p>
            </note>
        </chapter>
        <chapter title="React Native" id="react-native">
            <p>Facebook（現為 Meta）於 2015 年 3 月開源了適用於 iOS 的 React Native
                （<a href="https://engineering.fb.com/2015/03/26/android/react-native-bringing-modern-web-techniques-to-mobile/">React Native：將現代 Web 技術引入行動領域</a>），
                隨後於 2015 年 9 月支援 Android
                （<a href="https://engineering.fb.com/2015/09/14/developer-tools/react-native-for-android-how-we-built-the-first-cross-platform-react-native-app/">React Native for Android</a>）。
                它基於 Facebook 的 JavaScript 函式庫 React，允許開發人員建構原生算繪的跨平台行動應用程式。</p>
            <p>
                <control>程式語言：</control>
                JavaScript。
            </p>
            <p>
                <control>行動應用程式案例：</control>
                React Native 應用於 Microsoft Office、Skype 與 Xbox Game Pass；Meta 的 Facebook、桌面版 Messenger 與 Oculus。請至 <a href="https://reactnative.dev/showcase">React Native 展示區</a>查看更多案例。
            </p>
            <p>
                <control>主要特性：</control>
            </p>
            <list>
                <li><p>得益於 Fast Refresh 功能，開發人員可以立即在其 React 元件中看到變更。</p></li>
                <li><p>React Native 的優勢之一是專注於 UI。React 基本元素會算繪為原生平台 UI 元件，讓您能夠建立自訂且具備良好回應性的使用者介面。</p></li>
                <li><p>在 0.62 及更高版本中，預設啟用了 React Native 與行動應用程式偵錯工具 Flipper 的整合。Flipper 可用於偵錯 Android、iOS 及 React Native 應用程式，並提供記錄檢視器、互動式版面配置檢查器及網路檢查器等工具。</p></li>
            </list>
            <p>作為最受歡迎的跨平台應用程式開發架構之一，React Native 擁有龐大且強大的開發者社群持續分享技術知識。得益於該社群，您在使用此架構建構行動應用程式時能夠獲得所需的支援。</p>
        </chapter>
        <chapter title="Ionic" id="ionic">
            <p>Ionic 是一個開源行動 UI 工具包，於 2013 年底推出了首個 Alpha 版
                （<a href="https://ionicframework.com/docs/v1/overview/">Ionic Framework v1 概觀</a>），並於 2015 年 5 月推出正式穩定版 v1.0。它協助開發人員使用 HTML、CSS 和 JavaScript 等 Web 技術從單一程式碼庫建構跨平台行動應用程式，並與 Angular、React 和 Vue 架構完成整合。</p>
            <p>
                <control>程式語言：</control>
                JavaScript。
            </p>
            <p>
                <control>行動應用程式案例：</control>
                T-Mobile、BBC（兒童與教育應用程式）、EA Games。
            </p>
            <p>
                <control>主要特性：</control>
            </p>
            <list>
                <li><p>Ionic 基於專為行動作業系統設計的 SaaS UI 架構，並提供多種用於建構應用程式的 UI 元件。</p></li>
                <li><p>Ionic 架構使用 Cordova 和 Capacitor 外掛程式來存取裝置的內建功能，例如相機、手電筒、GPS 和錄音機。</p></li>
                <li><p>Ionic 擁有專屬的命令列介面 Ionic CLI，作為建置 Ionic 應用程式的首選工具。</p></li>
            </list>
            <p>Ionic Framework 論壇上活動熱絡，社群成員在此交流知識並互相協助克服開發挑戰。</p>
        </chapter>
        <chapter title=".NET MAUI" id="net-maui">
            <p>.NET Multi-platform App UI (.NET MAUI) 於 2022 年 5 月 23 日正式發行（GA）
                （<a href="https://devblogs.microsoft.com/dotnet/introducing-dotnet-maui-one-codebase-many-platforms/">介紹 .NET MAUI – 單一程式碼庫，多平台支援</a>），由 Microsoft 主導。它允許開發人員使用 C# 與 XAML 建立原生行動與桌面應用程式。.NET MAUI 是 Xamarin.Forms（Xamarin 的功能之一，提供 Xamarin 支援平台的原生控制項）的演進版本。</p>
            <p>
                <control>程式語言：</control>
                C#、XAML。
            </p>
            <p>
                <control>行動應用程式案例：</control>
                NBC Sports Next、Escola Agil、Irth Solutions。
            </p>
            <p>
                <control>主要特性：</control>
            </p>
            <list>
                <li><p>.NET MAUI 提供跨平台 API，用於存取原生裝置功能，例如 GPS、加速度計、電池與網路狀態。</p></li>
                <li><p>具備單一專案系統，透過多重目標鎖定（multi-targeting）支援 Android、iOS、macOS 及 Windows。</p></li>
                <li><p>支援 .NET 熱重載（Hot Reload），開發人員可以在應用程式執行期間修改其受控原始碼。</p></li>
            </list>
            <p>儘管 .NET MAUI 仍是一個相對年輕的架構，但它已經獲得開發人員的青睞，並在 Stack Overflow 和 Microsoft Q&amp;A 上建立了活躍的社群。</p>
        </chapter>
        <chapter title="Uno Platform" id="uno-platform">
            <p>Uno Platform 是一套開源技術堆疊，用於使用 C# 和 XAML 從單一 .NET 程式碼庫建置行動、桌面、嵌入式與 WebAssembly 應用程式。它將 WinUI 和 UWP 程式設計模型擴展到 Windows 以外的平台，使開發人員能夠重複運用既有的技能與程式碼。</p>
            <p>
                <control>程式語言：</control>
                C#、XAML。
            </p>
            <p>
                <control>應用程式案例：</control>
                Toyota 與 Kahua 的遷移應用程式、TradeZero、以 SkiaSharp 為基礎的企業應用程式。
            </p>
            <p>
                <control>主要特性：</control>
            </p>
            <list>
                <li><p>Uno Platform 允許開發人員在存取原生平台功能的同時，跨多個平台（包括 Android、iOS、WebAssembly (WASM)、macOS、Linux 與 Windows）共享單一 UI 與商業邏輯層。它支援單一程式碼庫與專案結構，利用多重目標鎖定透過 WinUI 相容 API 在多個平台上執行相同的應用程式。</p></li>
                <li><p>Uno Platform Studio 提供了稱為 Hot Design 的視覺化設計器、針對 C# 與 XAML 的 Hot Reload，以及適用於 AI 編程代理（coding agent）的 MCP 工具。</p></li>
            </list>
            <p>Uno Platform 擁有強大的開源社群，並廣泛應用於企業級與業務營運（line-of-business）應用程式，特別是已在 .NET 生態系統深入投入的團隊。</p>
        </chapter>
        <chapter title="NativeScript" id="nativescript">
            <p>NativeScript 由 Telerik 於 2014 年 6 月發表
                （<a href="https://www.telerik.com/blogs/announcing-nativescript---cross-platform-framework-for-building-native-mobile-applications">宣布推出 NativeScript</a>），
                並於 2015 年 5 月 4 日推出首個 1.0 穩定版本
                （<a href="https://blog.nativescript.org/nativescript-first-public-release/">NativeScript 首次公開測試版發布</a>）。NativeScript 允許您使用 JavaScript 或可編譯為 JavaScript 的語言（如 TypeScript）以及 Angular 和 Vue.js 等架構來建構 Android 與 iOS 行動應用程式。</p>
            <p>
                <control>程式語言：</control>
                JavaScript、TypeScript。
            </p>
            <p>
                <control>行動應用程式案例：</control>
                Daily Nanny、Strudel、Breethe。
            </p>
            <p>
                <control>主要特性：</control>
            </p>
            <list>
                <li><p>NativeScript 允許開發人員輕鬆存取原生 Android 與 iOS API。</p></li>
                <li><p>該架構算繪平台原生 UI。使用 NativeScript 建構的應用程式直接在原生裝置上執行，而無需依賴 WebView（Android 作業系統的系統元件，用於在應用程式內部顯示來自網路的內容）。</p></li>
                <li><p>NativeScript 提供各種外掛程式與預建應用程式範本，省去了對第三方解決方案的需求。</p></li>
            </list>
            <p>NativeScript 基於廣為人知的 Web 技術（如 JavaScript 和 Angular），這也是許多開發人員選擇此架構的原因。不過，它通常主要由小型公司與新創團隊採用。</p>
        </chapter>
    </chapter>
    <chapter title="如何為您的專案選擇合適的跨平台應用程式開發架構？"
             id="how-do-you-choose-the-right-cross-platform-app-development-framework-for-your-project">
        <p>除了上述架構之外，還有其他跨平台架構，市面上也將持續湧現新工具。面對琳瑯滿目的選擇，您該如何為下一個專案找到合適的架構？
            第一步是充分了解您專案的需求與目標，並清楚規劃未來應用程式的預期面貌。接著，您需要考量以下重要因素，以決定最適合您企業業務的選擇。</p>
        <chapter title="1. 團隊的專業技能" id="1-the-expertise-of-your-team">
            <p>不同的跨平台行動開發架構以不同的程式語言為基礎。
                在導入架構之前，請確認其所需的技能，並確保您的行動工程團隊擁有足夠的知識和經驗來運用它。</p>
            <p>例如，如果您的團隊擁有高技術水平的 JavaScript 開發人員，且沒有足夠的資源引入新技術，那麼選擇採用該語言的架構（如 React Native）可能會是明智之舉。</p>
        </chapter>
        <chapter title="2. 廠商可靠度與支援" id="2-vendor-reliability-and-support">
            <p>確保架構維護者能夠長期持續提供支援至關重要。建議深入了解開發並支援候選架構的公司背景，並參考使用這些架構建構的現有行動應用程式。</p>
        </chapter>
        <chapter title="3. UI 自訂能力" id="3-ui-customization">
            <p>取決於使用者介面在您未來應用程式中的重要程度，您可能需要了解使用特定架構自訂 UI 的簡易程度。例如，Kotlin Multiplatform 透過 JetBrains 推出的現代宣告式跨平台 UI 架構 <a href="https://www.jetbrains.com/lp/compose-multiplatform/">Compose Multiplatform</a> 提供完整的程式碼共享彈性。它使開發人員能夠在 Android、iOS、Web 和桌面端（透過 JVM）之間共享 UI，並且基於 Kotlin 和 Jetpack Compose。</p>
            <p><a href="https://www.jetbrains.com/compose-multiplatform/"><img src="explore-compose.svg"
                                                                               alt="探索 Compose Multiplatform"
                                                                               width="700"/></a></p>
        </chapter>
        <chapter title="4. 架構成熟度" id="4-framework-maturity">
            <p>了解候選架構的公開 API 與工具鏈的變更頻率。例如，原生作業系統元件的某些變更可能會破壞內部跨平台行為。在評估行動應用程式開發架構時，最好預先了解可能面臨的挑戰。您也可以瀏覽 GitHub，查看該架構存在多少錯誤（bug）以及這些問題的處理方式。</p>
        </chapter>
        <chapter title="5. 架構功能範疇" id="5-framework-capabilities">
            <p>每個架構都有其功能與局限性。了解架構提供的特性與工具，對於確定最佳解決方案至關重要。它是否具備程式碼分析工具與單元測試架構？您建置、偵錯及測試應用程式的速度與簡易度如何？</p>
        </chapter>
        <chapter title="6. 安全性" id="6-security">
            <p>在建置關鍵商業行動應用程式（例如包含支付系統的銀行與電子商務應用程式）時，安全性和隱私尤為重要。根據 <a
                        href="https://owasp.org/www-project-mobile-top-10/">OWASP Mobile Top 10</a>，行動應用程式面臨最嚴重的安全風險包括不安全的資料存儲以及身分驗證／授權缺陷。</p>
            <p>您需要確保所選的多平台行動開發架構能提供所需的安全性等級。一種可行方法是查看該架構公開的問題追蹤器（如果有的話）中的安全性票證。</p>
        </chapter>
        <chapter title="7. 學習與培訓資源" id="7-educational-materials">
            <p>架構相關學習資源的數量和品質也能反映您在使用該架構時的上手順暢度。完善齊全的官方<a href="get-started.topic">文件</a>、線上與線下會議以及教學課程，都是您在需要時能取得充分關鍵資訊的良好指標。</p>
            <p>例如，我們整理了<a href="kmp-learning-resources.md">豐富完整的 Kotlin Multiplatform 學習資源清單</a>。</p>
        </chapter>
    </chapter>
    <chapter title="重點摘要" id="key-takeaways">
        <p>若不綜合考量這些因素，很難選出最能滿足您特定需求的跨平台行動開發架構。仔細審視您未來的應用程式需求，並將其與各個架構的功能進行權衡。唯有如此，您才能找到合適的跨平台解決方案，協助交付高品質的應用程式。</p>
    </chapter>
    <chapter title="常見問題" id="frequently-asked-questions">
        <p>
            <control>問：什麼是跨平台應用程式開發架構？</control>
        </p>
        <p>答：跨平台應用程式開發架構是一套用於使用共享程式碼為多個平台建構應用程式的工具與程式庫。它支援 Android、iOS、桌面和 Web 等平台，同時在需要時仍允許編寫平台專屬的程式碼。</p>
        <p>
            <control>問：為什麼市面上存在多種跨平台應用程式開發架構？</control>
        </p>
        <p>答：存在多種跨平台應用程式開發架構是因為不同的專案具備不同的需求。這些架構在工具支援、支援平台以及生態系統成熟度等領域各有千秋。</p>
        <p>
            <control>問：是什麼讓跨平台應用程式開發架構廣受歡迎？</control>
        </p>
        <p>答：當跨平台應用程式開發架構提供強大的工具鏈、清晰的文件、可靠的平台支援以及活躍的社群時，它就會受到廣泛歡迎。此外，被廣泛採用且定期維護的架構也更有可能持續保持熱門。</p>
        <p>
            <control>問：跨平台應用程式開發架構是否僅用於行動應用程式？</control>
        </p>
        <p>答：不是。雖然許多跨平台應用程式開發架構主要用於行動應用程式，但視其架構與支援的目標平台而定，有些也可以支援 Web 或桌面等其他平台。</p>
        <p>
            <control>問：跨平台應用程式開發架構是否支援原生平台特性？</control>
        </p>
        <p>答：是的。大多數跨平台應用程式開發架構都透過平台 API、外掛程式或橋接機制提供對原生平台特性的存取支援。這使得應用程式架構能夠在共享共用程式碼的同時，支援平台專屬的功能性。</p>
        <p>
            <control>問：開發人員應如何評估不同的跨平台應用程式開發架構？</control>
        </p>
        <p>答：開發人員應根據平台支援程度、工具品質、生態系統成熟度、效能需求以及長期可維護性來評估跨平台應用程式開發架構。同時，考量各應用程式架構與原生 API 的整合度，以及是否契合團隊的技能與工作流程，也相當重要。</p>
    </chapter>
</topic>