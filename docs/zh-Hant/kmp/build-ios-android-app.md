<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd" id="build-ios-android-app" title="如何建置 Android 與 iOS 應用程式（以及何時使用 Kotlin Multiplatform）">
  <tldr>
    <p>在選擇開發方法時，請考量原生使用者體驗對您的產品有多重要，以及有多少業務邏輯需要在跨平台間維持相同的行為表現。</p>
    <p>請考量您預期產品演進的幅度，以及未來調整架構的難易程度。</p>
  </tldr>
  <web-summary>探索如何建置 Android 與 iOS 應用程式、比較各架構與架構體系，並了解 Kotlin Multiplatform 的適用場景。</web-summary>
  <p>同時針對 iOS 與 Android 進行開發時，第一個重大的決策與架構有關：您是要完全採用原生開發，還是透過跨平台方法共用程式碼？這個抉擇會直接影響產品上市時間、成本，以及團隊隨時間推移所面臨的複雜度。原生開發能最大化發揮平台控制力與精緻度，但同時也需要維護兩個程式碼庫。<a href="cross-platform-mobile-development.topic">跨平台</a>承諾透過共用邏輯來加快交付速度並降低成本，但同時也引發了對於效能、彈性與長期可維護性的合理擔憂。</p>
  <p>這不僅僅是理論上的爭辯。根據 <a href="https://devecosystem-2025.jetbrains.com/">2025 開發者生態系統現況調查 (State of Developer Ecosystem 2025)</a>，跨平台與程式碼共用技術的使用率在 2024 年到 2025 年間翻了一倍以上，這顯示越來越多團隊正在尋求能重複使用程式碼、同時兼顧原生品質體驗的方法。</p>
  <!--![KMP usage increased from 7% in 2024 to 18% in 2025 among respondents to the last two Developer Ecosystem surveys](kmp-growth-deveco.svg){width=700}-->
  <img src="kmp-growth-deveco.svg" alt="在過去兩次開發者生態系統調查的受訪者中，KMP 的使用率從 2024 年的 7% 增加到 2025 年的 18%" width="700"/>
  <p>在本文中，我們將從實務角度審視原生與跨平台方法。我們不會提供一套放之四海皆準的方案，而是逐一探討團隊在規劃、架構與交付過程中會遇到的權衡取捨。您將獲得更清晰的比較依據，進而選擇最適合您的產品、團隊與各項限制條件的方案。</p>
  <chapter title="如何建置 Android 與 iOS 應用程式：三種主要架構選項"
           id="main-architecture-options">
    <p>一旦決定同時在 iOS 與 Android 上發布產品，下一個策略考量就是如何規劃跨平台的開發架構。這項決定將影響您日後建置、交付與演進應用程式的方式。</p>
    <chapter title="全原生開發" id="fully-native-development">
      <p>全原生開發將 iOS 與 Android 視為不同的產品。您使用 Apple 的工具與架構打造一套應用程式，並使用 Google 的工具打造另一套，各自採用所屬平台的原生語言、UI 系統與 SDK。這兩個程式碼庫可能會共用構想與設計，但在技術層面上保持獨立，且每個平台都在各自的生態系統與發布週期中演進。</p>
    </chapter>
    <chapter title="跨平台架構（Flutter、React Native 等）" id="cross-platform-frameworks">
      <p><a href="cross-platform-frameworks.topic">跨平台架構</a>（例如 Flutter 與 React Native）旨在圍繞單一程式碼庫來統一開發流程。這種方法讓團隊能夠同時共用業務邏輯與 UI 程式碼，並由跨平台層負責在不同作業系統上轉譯該應用程式。其承諾相當明確：單一程式碼庫、兩個平台，以及從構想到發布之間更高效的路徑。</p>
    </chapter>
    <chapter title="靈活的程式碼共用（Kotlin Multiplatform）" id="flexible-code-sharing">
      <p><a href="https://kotlinlang.org/multiplatform/">Kotlin Multiplatform (KMP)</a> 提供了更廣泛的程式碼共用選擇。它無須團隊面臨「全有或全無」的抉擇，而是讓團隊能夠只共用與產品相關的部分，同時保有建置全原生體驗的彈性。</p>
      <!--![Illustration of gradual KMP adoption: share part of logic and none of the UI, share all logic without UI, share logic and UI](kmp-graphic.png){width="700"}-->
      <img src="kmp-graphic.png" alt="漸進式採用 KMP 的示意圖：共用部分邏輯且不共用 UI、共用全部邏輯而不共用 UI、共用邏輯與 UI" width="700"/>
      <a href="https://kotlinlang.org/multiplatform/"><img src="discover-kmp.svg" alt="探索 Kotlin Multiplatform" width="600" style="block"/></a>
      <!--[![Discover Kotlin Multiplatform](discover-kmp.svg){width="600" style="block"}](https://www.jetbrains.com/kotlin-multiplatform/)-->
      <p>在接下來的章節中，我們將探討這三種方法在實際專案中的運作方式，以及它們對日常開發工作意味著什麼。</p>
    </chapter>
  </chapter>
  <chapter title="Android 與 iOS 的全原生開發" id="fully-native-development-for-android-and-ios">
    <p>全原生開發需要建立兩個截然不同的應用程式：一個使用 Apple 的工具針對 iOS 開發，另一個則使用 Google 的工具針對 Android 開發。每個平台都擁有獨立的程式碼庫、開發管線與發布流程。在實務上，您等同於在不同的生態系統中，打造兩個解決相同問題的產品。</p>
    <p>這種方法的主要優勢在於<b>平台逼真度 (Platform Fidelity)</b>。原生應用程式直接使用該平台的 UI 架構、互動模式與無障礙輔助技術，因此更容易開發出符合各裝置原生體驗的優質產品。由於中間沒有抽象層，動畫、手勢與導覽皆能如預期運作，不會帶來額外的效能開銷。</p>
    <p>另一項重大優勢是<b>能迅速存取平台 API</b>。每當 Apple 或 Google 推出全新的系統功能、SDK 或硬體能力時，原生應用程式都能立即予以整合。無須等待跨平台層跟進並公開這些 API，這對於需要尖端作業系統功能或深度系統整合的產品而言至關重要。</p>
    <chapter title="考量因素" id="native-considerations">
      <p>其權衡之一是<b>維護成本增加</b>。兩個程式碼庫不可避免地會導致在功能開發、錯誤修正、測試以及長期演進上的重複投入。維護兩個程式碼庫也需要為每個平台聘請專門的工程師，這會增加成本，並拖慢需要同時在各平台上實作的改進進度。</p>
      <p>當特定平台的 UX 是關鍵差異化要素、您需要搶先或深度存取作業系統功能，或者您已經擁有成熟且各自獨立的 iOS 與 Android 團隊時，原生開發是非常強大的選擇。對於共用邏輯有限，但在 UI、效能或硬體整合方面有高度要求的產品，這也是理想的解決方案。</p>
    </chapter>
  </chapter>
  <chapter title="跨平台行動開發架構" id="frameworks-for-cross-platform-mobile-development">
    <p>跨平台架構採取了一種直觀的跨平台開發途徑：它們不建立兩套不同的介面，而是使用單一轉譯層來驅動 iOS 與 Android 上的應用程式。團隊只需建立一組 UI 組件以及大致一致的應用程式層，架構便會將其轉換為各個平台可供顯示與互動的內容。在實務上，使用者介面就像業務邏輯一樣具備高度的可重用性。</p>
    <p>最顯而易見的優勢是<b>提高 UI 程式碼的重複使用率</b>。大量的程式碼（有時甚至是絕大部分）都可以納入單一程式碼庫中。這使得在新功能對齊以及將更新同步推送到兩個平台時變得更加容易。因此，由於新功能、錯誤修正與 UI 升級通常只需實作一次，團隊通常能在 iOS 與 Android 之間更快達成功能對等。</p>
    <p>當<b>一致性與交付速度比起精細的平台特異性更為重要時</b>，這種範式特別具有吸引力。統一的 UI 層消除了平台團隊之間的協作開銷，同時也簡化了規劃、測試與發布管理。從產品的角度來看，它還能降低其中一個平台在功能或視覺設計上落後於另一個平台的風險。</p>
    <chapter title="考量因素" id="cross-platform-considerations">
      <p>然而，跨平台架構也帶來了<b>抽象層的權衡</b>。轉譯層位於您的程式碼與作業系統之間，因此您並非直接操作平台的原生 UI 架構。儘管這種抽象抹平了許多平台間的差異，但它可能會使某些原生行為、互動或邊緣情況的定義或調整變得更加困難。當您需要突破抽象層所提供的能力時，往往必須向下深入撰寫平台特定程式碼。</p>
      <p>此外還存在<b>對生態系統與外掛程式的依賴性</b>。架構及其配套工具負責支援新的作業系統功能、裝置能力與第三方 SDK。如果某些功能尚未獲得支援，團隊可能必須等待、自行建構自訂連接器，或是調整其產品規劃藍圖。</p>
      <p>簡而言之，跨平台架構專注於跨平台重用與同步，具有明顯的效益，但也伴隨著結構性的限制。</p>
    </chapter>
  </chapter>
  <chapter title="Kotlin Multiplatform：靈活的程式碼共用" id="kotlin-multiplatform-flexible-code-sharing">
    <p>Kotlin Multiplatform 的運作方式更像是一系列的漸進選項，而非單一的架構抉擇。它不要求對單一共用程式碼庫進行「全有或全無」的承諾。團隊可以自行決定要共用程式碼的哪些部分，以及何時進行共用。</p>
    <p>在此光譜的一端，<a href="https://kotlinlang.org/compose-multiplatform/">Compose Multiplatform</a>（Kotlin Multiplatform 生態系統中的宣告式 UI 架構）允許團隊跨多個平台共用使用者介面。當專案能受益於統一的設計系統、一致的互動模式，以及跨 iOS 與 Android 的單一呈現層，同時仍編譯至原生目標時，這將會非常實用。在此架構下，畫面、導覽與 UI 狀態都位於共用程式碼中，而各平台則保留各自的應用程式入口點與作業系統特定整合。</p>
    <a href="https://kotlinlang.org/compose-multiplatform/"><img src="explore-compose.svg" alt="探索 Compose Multiplatform" width="500"/></a>
    <p>您可以將共用範圍限制在系統中規模較小、定義明確的部分，例如計價引擎、驗證模組或同步政策，這些都是需要在兩個平台上具備完全一致行為的組件。這促成了漸進式採用：團隊可以從單一共用模組著手，評估其成效，並隨著時間推移擴大範圍。共用程式碼與平台特定程式碼之間的邊界也可以隨著需求變化而靈活調整。</p>
    <p>對於具有 Kotlin 經驗的團隊而言，這是一個合乎邏輯的選擇。Android 保持使用 Kotlin，iOS 則使用 Swift 或 SwiftUI 維持純原生開發。其目標並非盲目追求最大化的程式碼共用，而是根據需求共用程式碼，以降低成本或風險，同時不限制產品決策。</p>
    <p>在實務上，Kotlin Multiplatform 並不是要在原生與跨平台之間選邊站。它旨在保持架構的靈活性，並且只在能帶來明確、實用價值的地方共用程式碼。</p>
    <a href="https://kotlinlang.org/case-studies/?type=multiplatform"><img src="kmp-success-stories.svg" alt="借鏡 Kotlin Multiplatform 成功案例" width="500"/></a>
    <chapter title="考量因素" id="flexible-considerations">
      <list>
        <li><b>需要清晰的架構邊界：</b>團隊需要決定哪些內容屬於共用程式碼、哪些屬於平台程式碼，這會增加一些架構規劃上的工作。</li>
        <li><b>跨平台協同配合：</b>共用模組意味著 Android 與 iOS 團隊需要就共用邏輯的版本發布與變更保持一致的節奏。</li>
        <li><b>生態系統成熟度因使用案例而異：</b>某些程式庫或整合可能仍需要平台特定的實作。</li>
      </list>
    </chapter>
  </chapter>
  <chapter title="比較原生、跨平台架構與 Kotlin Multiplatform" id="comparing-native-cross-platform-frameworks-and-kotlin-multiplatform">
    <p>下表概述了全原生開發、跨平台架構與 Kotlin Multiplatform 之間的主要差異。</p>
    <table style="both">
      <tr>
        <td></td>
        <td>全原生開發</td>
        <td>跨平台架構（Flutter、React Native）</td>
        <td>靈活的程式碼共用（Kotlin Multiplatform）</td>
      </tr>
      <tr>
        <td>程式碼共用</td>
        <td width="250">無</td>
        <td width="250">共用大部分或全部程式碼</td>
        <td width="250">選擇性：從小模組到應用程式的大部分皆可</td>
      </tr>
      <tr>
        <td>UI 策略</td>
        <td>各平台完全原生（SwiftUI/UIKit、Compose/Views）</td>
        <td>單一共用 UI 層，透過轉譯或橋接至原生</td>
        <td>可採用全原生 UI，或透過 Compose Multiplatform 共用 UI</td>
      </tr>
      <tr>
        <td>API 存取</td>
        <td>完全且立即可存取所有平台 API</td>
        <td>間接存取，透過外掛程式／橋接器</td>
        <td>透過平台層享有完整存取權；共用程式碼保持與平台無關</td>
      </tr>
      <tr>
        <td>最適合場景</td>
        <td>極度重視平台專屬 UX、極致效能或深度 OS 整合的應用程式</td>
        <td>優先考慮單一程式碼庫及更快速實現跨平台功能對等的團隊</td>
        <td>既追求原生 UX，又希望減少業務邏輯重複開發的團隊</td>
      </tr>
      <tr>
        <td>主要權衡</td>
        <td>重複撰寫業務邏輯，開發與維護成本較高</td>
        <td>對原生 UX 的控制力較低，且依賴架構／外掛程式生態系統</td>
        <td>需要清晰的架構邊界以及一定程度的跨平台協調</td>
      </tr>
    </table>
    <p>藉由 Kotlin Multiplatform，團隊能自行決定要共用什麼以及何時共用。您可以從小處著手，僅共用業務邏輯或一部分 UI，然後隨著時間推移逐步整合更多內容。這使得共用程式碼成為漸進且可逆的過程，而非一擲定乾坤的孤注一擲，將架構決策轉化為靈活、可持續演進的選擇，而非不可變更的硬性約束。</p>
    <p>您可以在這些比較文章中更深入了解 Kotlin Multiplatform：<a href="https://kotlinlang.org/docs/multiplatform/kotlin-multiplatform-flutter.html">Kotlin Multiplatform 與 Flutter</a>，以及 <a href="https://kotlinlang.org/docs/multiplatform/kotlin-multiplatform-react-native.html">Kotlin Multiplatform 與 React Native</a>。</p>
  </chapter>
  <chapter title="如何為 Android 與 iOS 應用程式選擇合適的方法"
           id="how-to-choose-the-right-approach">
    <p>在全原生開發與不同的跨平台解決方案之間做出選擇，是一項關鍵的架構決策。</p>
    <chapter title="平台原生 UX 的重要性" id="importance-of-platform-native-ux">
      <p>首先需要考量的維度是平台原生 UX 的重要性。如果您的產品仰賴嚴格遵循平台規範、特殊互動模式或深度作業系統整合，那麼維持完整原生 UI 控制權的方法將能降低長期風險。如果平台之間的視覺與互動差異相對次要，那麼共用 UI 層以換取更高的程式碼重用率將是合理的權衡。</p>
    </chapter>
    <chapter title="所需的邏輯共用程度" id="degree-of-logic-sharing-required">
      <p>另一個考量點是所需的邏輯共用程度。某些產品需要在跨平台間擁有相同的業務規則、資料模型與工作流程，而其他產品則能從共用大部分 UI 層中獲益。您與團隊必須釐清系統中的哪些組件必須表現完全一致，而哪些組件預期會有所差異。這有助於避免「共用不足」（關鍵邏輯重複實作）與「過度共用」（強行捏造虛假的一致性）。</p>
    </chapter>
    <chapter title="架構決策的可逆性" id="reversibility-of-architectural-decisions">
      <p>架構決策的可逆性是另一項重要考量。某些選項會將您綁定在特定的結構中，日後若要變更將付出高昂代價，特別是在 UI 與底層功能緊密交織的情況下更是如此。允許您逐步調整共用程式碼與平台特定程式碼邊界的架構，能夠大幅降低未來業務轉向與重構的成本。</p>
    </chapter>
    <chapter title="預期的產品生命週期與演進" id="expected-product-lifespan-and-evolution">
      <p>最後，請考量產品預期的生命週期與演進路徑。未來會經歷重大變更、持續擴充功能或適應新平台特性的產品，將受惠於職責劃分清晰且相依性受控的設計。目標並非一開始就最大化程式碼重用，而是選擇一種隨著產品成長與變遷時，仍能讓變更保持可控的方法。</p>
    </chapter>
  </chapter>
  <chapter title="雙平台開發中的常見錯誤" id="common-mistakes-in-dual-platform-development">
    <chapter title="將各平台視為完全相同" id="treating-platforms-as-identical">
      <p>最常見的錯誤之一就是將所有平台視為完全相同。iOS 與 Android 擁有不同的使用者期望、系統行為與技術限制。在兩個平台上套用完全相同的互動模式或流程，即使達成了功能對等，也可能讓各平台的使用體驗顯得不協調。功能層面的一致性遠比視覺或行為上的強求一致來得更加重要。</p>
    </chapter>
    <chapter title="未考慮 UX 而過度共用 UI" id="oversharing-ui-without-ux-consideration">
      <p>另一個常見問題是在未充分考慮 UX 影響的情況下過度共用 UI。共用畫面與組件或許能縮短開發時間，但它也可能抹平平台規範，並限制原生互動模式的運用。當使用者介面變得過於通用時，產品在可用性、無障礙性與長期的精緻度上往往會大打折扣。</p>
    </chapter>
    <chapter title="低估維護成本" id="underestimating-maintenance-costs">
      <p>團隊經常低估維護成本。雙平台應用程式不僅會使測試與發布工作量加倍，還會帶來協同開銷、暴露出更多邊緣情況，並擴大需要支援的作業系統版本與裝置範圍。忽視這項現實將導致發布流程脆弱脆弱不堪，技術債不斷累積。</p>
    </chapter>
    <chapter title="受困於不可逆的架構" id="locking-into-irreversible-architecture">
      <p>採用不可逆的架構是另一個結構性失誤。取決於所採用的方法，日後若改變心意重新劃分「哪些該共用」與「哪些該屬於平台專屬」，代價可能會非常高昂。當產品方向或平台需求發生變化時，這些僵化的邊界會將例行的演進演變成浩大的重構工程。</p>
    </chapter>
    <chapter title="忽視團隊專業技術" id="ignoring-team-expertise">
      <p>最後，忽視團隊既有的專業技術會引發不必要的阻力。一項在紙面上看起來很美好的架構，如果無法契合負責建置人員的技能、經驗與工作流程，在實務中就可能失敗。永續的開發速度通常來自於讓技術選擇順應而非背離團隊實際的工作流程。</p>
    </chapter>
  </chapter>
  <chapter title="常見問題" id="faq">
    <p><b>問：我可以從單一程式碼庫同時建立 Android 與 iOS 應用程式嗎？</b></p>
    <p><b>答：</b>可以，取決於您採用的方法，您可以從同一個程式碼庫針對兩個平台進行建置。Kotlin Multiplatform 讓您可以自行選擇共用的內容。您可以同時共用邏輯與 UI、在保持 UI 完全原生的同時共用邏輯，或者僅共用一小部分邏輯。</p>
    <p><b>問：跨平台開發比原生開發更好嗎？</b></p>
    <p><b>答：</b>這兩種方法沒有誰絕對更好，它們是針對不同目標進行最佳化。跨平台解決方案通常能減少重複工作並加快功能對等的步伐，但原生開發能為平台行為與使用者體驗提供完整的控制力。正確的選擇取決於原生 UX、效能表現以及平台特定整合對您的專案而言有多重要。</p>
    <p><b>問：使用 Kotlin Multiplatform 可以共用哪些內容？</b></p>
    <p><b>答：</b>藉由 Kotlin Multiplatform，您可以自由選擇共用的內容。您可以將 Kotlin 與 Compose Multiplatform 搭配使用，共用高達 100% 的應用程式程式碼（包含 UI），同時仍能與原生 API 進行整合。或者，您也可以只共用邏輯而保持 UI 原生。Kotlin Multiplatform 允許您共用從小型特定模組到整個應用程式組件的任何內容。領域模型、業務規則、網路連線、快取與狀態管理，都是可以共用程式碼的典型範例。</p>
    <p><b>問：Kotlin Multiplatform 可以用於生產環境嗎？</b></p>
    <p><b>答：</b>可以，Kotlin Multiplatform 已被眾多團隊用於生產環境，以共用業務邏輯，在某些情況下也包含 UI。其核心工具與語言支援均保持穩定，而專業程式庫與特定使用案例的成熟度則各有不同。正如任何架構決策一樣，根據您產品的技術與組織需求進行評估至關重要。</p>
    <p><b>問：我可以先從原生開發開始，日後再採用 Kotlin Multiplatform 嗎？</b></p>
    <p><b>答：</b>可以，Kotlin Multiplatform 專為漸進式採用而設計——您可以將共用模組引入現有的原生專案中，而無須重寫現有的程式碼，然後隨著團隊累積信心且效益日益顯現，逐步擴大共用程式碼的範疇。</p>
    <p><b>問：使用 Kotlin Multiplatform 建置 iOS 應用程式需要 Mac 嗎？</b></p>
    <p><b>答：</b>是的，由於 Apple 的工具鏈限制，建置與執行 Kotlin Multiplatform 專案的 iOS 部分需要一台安裝了 Xcode 的 macOS 電腦。Android、桌面、Web 與伺服器端目標則可以在 Windows 與 Linux 上開發。有關完整的環境設定說明，請參閱 <a href="https://kotlinlang.org/docs/multiplatform/quickstart.html">Kotlin Multiplatform 快速入門指南</a>。</p>
    <p><b>問：Kotlin Multiplatform 與 Flutter 等跨平台架構有何不同？</b></p>
    <p><b>答：</b>Flutter 等跨平台架構在 UI 與邏輯上都使用單一共用的轉譯層。Kotlin Multiplatform 則採取不同的方式——它讓團隊能選擇性地只共用對其產品合理的內容，因此 iOS 可以使用 Swift 或 SwiftUI 保持全原生，同時僅共用以 Kotlin 編寫的業務邏輯。如需詳細的對照比較，請參閱 <a href="https://kotlinlang.org/docs/multiplatform/kotlin-multiplatform-flutter.html">Kotlin Multiplatform 與 Flutter</a>。</p>
    <a href="get-started.topic">
      <img src="get-started-with-kmp.svg"
           alt="開始使用 Kotlin Multiplatform"
           width="500"/>
    </a>
  </chapter>
  <chapter title="術語表" id="glossary">
    <deflist>
      <def title="Compose Multiplatform">
        Kotlin Multiplatform 生態系統中的宣告式 UI 架構，用於跨平台共用使用者介面。
      </def>
      <def title="共用模組 (Shared module)">
        Kotlin Multiplatform 程式碼庫的一部分，包含通用邏輯，以及可選的共用 UI，用於跨多個平台重用，以減少程式碼重複。
      </def>
      <def title="漸進式採用 (Incremental adoption)">
        從小型共用模組著手，隨時間推移逐步擴大共用程式碼的規模，而非一開始就進行徹底的架構重寫。
      </def>
      <def title="外掛程式或橋接依賴 (Plugin or bridge dependency)">
        跨平台架構依賴外掛程式或橋接器來存取原生平台 API，而非直接呼叫它們。
      </def>
    </deflist>
  </chapter>
  <chapter title="結論" id="conclusion">
    <p>建置 Android 與 iOS 應用程式沒有唯一的正確途徑。關鍵在於將此視為架構決策，而非工具偏好。平台原生 UX 需求、對一致業務邏輯的渴望，以及未來變更的成本，應作為您在共用程式碼與平台專屬程式碼之間劃定界線的指導原則。</p>
    <p>與其追求最大化的重用率，不如專注於適應力。像 Kotlin Multiplatform 這樣讓您能隨著時間推移調整共用範圍的方法，往往能伴隨產品的演進維持更好的生命力。正確的選擇既能支援當前的目標，又能讓未來的變更維持在可控範圍內。</p>
  </chapter>
</topic>