[//]: # (title: 參與 Kotlin Early Access Preview)

<tldr>
    <!-- <p>No preview versions are currently available.</p> -->
    <p>最新的 Kotlin EAP 版本：<strong>%kotlinEapVersion%</strong></p>
</tldr>

你可以參與 Kotlin Early Access Preview (EAP)，在最新 Kotlin 功能正式發布前搶先體驗。

在每次語言版本（_2.x.0_）和工具版本（_2.x.20_）發布之前，我們都會推出 Early Access Preview (EAP) 組建，供你在實際專案中進行測試並分享早期回饋。
Kotlin EAP 組建通常包含以下階段：

| EAP 組建 | 說明 |
|-----------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| **Beta1** | 推出即將到來的第一批新功能、改進和其他重大變更。讓你儘早有機會評估新功能性並分享回饋。 |
| **Beta2** | 通常會根據我們收到的回饋新增更多功能和完善改進。該階段功能已齊全（feature-complete），並延續即將發布版本的預覽，進一步使先前引入的功能更加成熟。 |
| **RC**    | 第一個候選發布版本（Release Candidate）。重點在於穩定 Beta1 和 Beta2 中提供的變更，並修復測試期間發現的迴歸問題。 |
| **RC2**   | 包含重要的修復，以完成最終發布的準備並確認就緒情況。 | 

若能將發現的任何錯誤回報至我們的手動問題追蹤器 [YouTrack](https://kotl.in/issue)，我們將不勝感激。
在大多數情況下，我們可以在正式發布前修復這些錯誤，因此你無需等待下一個 Kotlin 版本就能看到問題得到解決。

透過參與 Early Access Preview 並回報錯誤，你將為 Kotlin 做出貢獻，並幫助我們為[不斷成長的 Kotlin 社群](https://kotlinlang.org/community/)中的每個人打造更好的 Kotlin。

如果你有任何問題或想加入討論，歡迎加入 [Kotlin Slack 中的 #eap 頻道](https://app.slack.com/client/T09229ZC6/C0KLZSCHF)。
在此頻道中，你還可以收到有關新 EAP 組建的通知。

**[為 Kotlin EAP 版本設定你的專案](configure-build-for-eap.md)**

> 參與 EAP 即表示你明確確認 EAP 版本可能不穩定、可能無法按預期運作，且可能包含錯誤。
>
> 我們不保證同一版本的 EAP 與最終正式版本之間的相容性。
>
{style="note"}

## EAP 如何幫助你提升 Kotlin 的開發效率 {id="how-the-eap-can-help-you-be-more-productive-with-kotlin"}

* **為穩定版本（Stable release）做好準備**。如果你從事複雜的多模組專案開發，參與 EAP 可以讓你在採用穩定發布版本時獲得更順暢的體驗。越早更新到穩定版本，就能越早享受其效能改進和新語言特性帶來的好處。

  大型且複雜專案的遷移可能需要一些時間，這不僅是因為其規模龐大，也是因為某些特定使用案例可能尚未被 Kotlin 團隊涵蓋。透過參與 EAP 並持續測試 Kotlin 的新版本，你可以針對特定使用案例向我們提供早期回饋。這將幫助我們盡可能解決更多問題，並確保你在正式發布時能夠安全地更新到穩定版本。[了解 Slack 如何從測試 Android、Kotlin 和 Gradle 預覽版本中獲益](https://slack.engineering/shadow-jobs/)。
* **保持你的程式庫為最新狀態**。如果你是程式庫作者，更新至新的 Kotlin 版本至關重要。
  使用較舊的版本可能會阻礙你的使用者在他們的專案中更新 Kotlin。使用 EAP 版本可讓你在穩定版本發布時幾乎立即在程式庫中支援最新的 Kotlin 版本，這不僅能提高使用者的滿意度，也能讓你的程式庫更受歡迎。
* **分享經驗**。如果你是一位 Kotlin 愛好者，並且樂於透過製作教學內容為 Kotlin 生態系統做出貢獻，那麼嘗試 Kotlin EAP 中的新功能可以讓你在第一時間與社群分享使用這些酷炫新功能的經驗。

## 組建詳細資訊 {id="build-details"}

<!-- _No preview versions are currently available._ -->

<table>
    <tr>
        <th>組建資訊</th>
        <th>組建亮點</th>
    </tr>
    <tr>
        <td><strong>2.5.0-RC2</strong>
            <p>發布日期：<strong>2026 年 11 月 25 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.5.0-RC2" target="_blank">在 GitHub 上查看發布資訊</a></p>
        </td>
        <td>
            <p>包含語言重大變更以及工具更新的語言發布版本。</p>
            <p>若要取得更多詳細資訊，請參閱 <a href="https://github.com/JetBrains/kotlin/releases/tag/v2.5.0-RC2">變更日誌</a> 或 <a href="whatsnew-eap.md">Kotlin 2.5.0-RC2 的新功能</a>。</p>
        </td>
    </tr>
</table>