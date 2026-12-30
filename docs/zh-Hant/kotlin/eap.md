[//]: # (title: 參與 Kotlin Early Access Preview)

<tldr>
    <!-- <p>No preview versions are currently available.</p> -->
    <p>最新 Kotlin EAP 版本：<strong>%kotlinEapVersion%</strong></p>
</tldr>

你可以參與 Kotlin Early Access Preview (EAP)，在最新 Kotlin 功能正式發佈之前搶先體驗。

在每次語言版本（_2.x.0_）和工具版本（_2.x.20_）發佈之前，我們都會推出早期體驗預覽（Early Access Preview，簡稱 EAP）組建，供你在實際專案中進行測試並提前分享回饋。
Kotlin EAP 組建通常包含以下階段：

| EAP 組建 | 說明                                                                                                                                                                                              |
|-----------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Beta1** | 引入即將推出的第一批功能、改進與其他重大變更。讓你有提早評估新功能性並分享回饋的機會。                             |
| **Beta2** | 通常會根據我們收到的回饋新增更多功能與微調。此階段功能已齊全（feature-complete），並延續即將發佈版本的預覽，進一步完善先前引入的功能。 |
| **RC**    | 第一個候選版本（Release Candidate）。重點在於穩定 Beta1 和 Beta2 中提供的變更，並修正測試期間發現的回歸問題（regressions）。                                                        |
| **RC2**   | 包含各項重要修正，用以完成發佈準備並確認就緒狀態。                                                                                                                                  | 

如果你發現任何錯誤，歡迎回報至我們的問題追蹤器 [YouTrack](https://kotl.in/issue)。 
在多數情況下，我們可以在正式發佈前予以修正，因此你不必等到下一個 Kotlin 版本才能看到問題獲得解決。 

透過參與 Early Access Preview 並回報錯誤，你將為 Kotlin 做出貢獻，並協助我們為[日益成長的 Kotlin 社群](https://kotlinlang.org/community/)中的每個人打造更優質的體驗。

如果你有任何問題或想參與討論，歡迎加入 [Kotlin Slack 中的 #eap 頻道](https://app.slack.com/client/T09229ZC6/C0KLZSCHF)。 
在此頻道中，你也可以收到新 EAP 組建的相關通知。

**[為 Kotlin EAP 版本設定你的專案](configure-build-for-eap.md)**

> 參與 EAP 即表示你明確知悉 EAP 版本可能不夠穩定、可能無法按預期運作，且可能包含錯誤。
>
> 我們不保證同一發佈版本的 EAP 與最終版本之間的相容性。 
>
{style="note"}

## EAP 如何幫助你更有效率地使用 Kotlin {id="how-the-eap-can-help-you-be-more-productive-with-kotlin"}

* **為 Stable 版本做好準備**。如果你負責維護複雜的多模組專案，參與 EAP 有助於讓你在採用 Stable 正式版本時更加順暢。越早更新到 Stable 版本，就能越早享受其效能提升與新的語言特性。 

  大型且複雜專案的遷移可能需要一段時間，不僅是因為專案規模龐大，也因為某些特定的使用案例可能尚未被 Kotlin 團隊涵蓋。透過參與 EAP 並持續測試 Kotlin 的新版本，你可以向我們提供有關特定使用案例的早期回饋。這將有助於我們盡可能解決更多問題，並確保你在正式發佈時能夠安全地更新至 Stable 版本。[了解 Slack 如何透過測試 Android、Kotlin 與 Gradle 預覽版本獲益](https://slack.engineering/shadow-jobs/)。
* **讓你的程式庫保持最新**。如果你是程式庫作者，更新至新的 Kotlin 版本至關重要。使用舊版本可能會阻礙你的使用者在其專案中更新 Kotlin。使用 EAP 版本可讓你的程式庫在 Stable 發佈時幾乎無縫同步支援最新的 Kotlin 版本，這能讓你的使用者更滿意，並使你的程式庫更受歡迎。
* **分享經驗**。如果你是 Kotlin 熱愛者，並熱衷於透過創作教學內容來為 Kotlin 生態系統做出貢獻，那麼試用 Kotlin EAP 中的新功能可讓你搶先成為第一批向社群分享酷炫新功能使用體驗的人。

## 組建詳細資訊 {id="build-details"}

<!-- _No preview versions are currently available._ -->

<table>
    <tr>
        <th>組建資訊</th>
        <th>組建亮點</th>
    </tr>
    <tr>
        <td><strong>2.5.20-Beta1</strong>
            <p>發佈日期：<strong>2026 年 12 月 22 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.5.20-Beta1" target="_blank">在 GitHub 上查看發佈資訊</a></p>
        </td>
        <td>
            <p>包含全新實驗性與穩定功能、效能改進、錯誤修正及其他更新的工具發佈版本。</p>
            <p>如需更多詳細資訊，請參閱 <a href="https://github.com/JetBrains/kotlin/releases/tag/v2.5.20-Beta1">變更記錄 (changelog)</a> 或 <a href="whatsnew-eap.md">Kotlin 2.5.20-Beta1 新功能</a>。</p>
        </td>
    </tr>
</table>