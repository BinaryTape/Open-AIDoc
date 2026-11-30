[//]: # (title: 遷移至 Kotlin 程式碼風格)

<no-index/>

> 從 Kotlin 1.4.0 開始，IntelliJ IDEA 中的所有專案預設啟用官方程式碼風格格式化。
> 
{style="note"}

## Kotlin 編碼慣例與 IntelliJ IDEA 格式化程序 {id="kotlin-coding-conventions-and-intellij-idea-formatter"}

[Kotlin 編碼慣例](coding-conventions.md)影響了撰寫符合慣用法 Kotlin 的諸多層面，旨在提升 Kotlin 程式碼可讀性的一系列格式化建議也是其中之一。

內建於 IntelliJ IDEA 的程式碼格式化程序過去曾有一套預設設定，該設定產生的格式與目前所推薦的不同。

我們希望透過切換 IntelliJ IDEA 的預設值，使格式化與 Kotlin 編碼慣例保持一致，進而消除這種不一致的情形。這也是實施以下遷移計畫的原因：

* 從 Kotlin 1.3.0 開始，官方程式碼風格格式化僅在新建專案中預設啟用（舊式格式化仍可手動啟用）。
* 現有專案的作者可以選擇遷移至 Kotlin 編碼慣例。
* 現有專案的作者可以選擇在專案中明確宣告使用舊的程式碼風格（這樣專案在未來就不會受到切換預設值的影響）。
* 從 Kotlin 1.4.0 開始，所有專案皆預設啟用此格式化，以使其與 Kotlin 編碼慣例保持一致。

## 「Kotlin 編碼慣例」與「IntelliJ IDEA 預設程式碼風格」之間的差異 {id="differences-between-kotlin-coding-conventions-and-intellij-idea-default-code-style"}

最顯著的變更在於延續縮排策略。使用雙倍縮排來表示多行運算式尚未在上一行結束是一個不錯的想法。這是一條簡單且通用的規則，但幾種 Kotlin 建構在以此方式格式化時看起來會有些彆扭。在 Kotlin 編碼慣例中，建議在先前強制使用長延續縮排的情況下改用單次縮排。

<img src="code-formatting-diff.png" alt="Code formatting" width="700"/>

實際上，有相當多的程式碼會受到影響，因此這可以被視為一次重大的程式碼風格更新。

## 遷移至新程式碼風格的討論 {id="migration-to-a-new-code-style-discussion"}

如果從沒有以舊方式格式化程式碼的新專案開始，採用新的程式碼風格可能是一個非常自然的過程。這就是為什麼從 1.3.0 版本開始，Kotlin IntelliJ 外掛程式建立的新專案會預設啟用來自 [編碼慣例](coding-conventions.md) 文件的格式設定。

在現有專案中變更格式化是一項要求高得多的任務，而且可能應該先與團隊討論所有注意事項。

在現有專案中變更程式碼風格的主要缺點是，VCS 的 blame/annotate 功能會更頻繁地指向無關的提交。雖然每種 VCS 都有處理此問題的某種方法（在 IntelliJ IDEA 中可以使用[「Annotate Previous Revision」](https://www.jetbrains.com/help/idea/investigate-changes.html)），但決定新風格是否值得付出這些努力非常重要。將重新格式化的提交與實質變更分開的做法，可以對後續的排查提供極大幫助。

此外，對於較大的團隊來說，遷移可能會更加困難，因為在數個子系統中提交大量檔案可能會在個人分支中產生合併衝突。雖然每次衝突的解決通常都很簡單，但事先了解目前是否有正在處理的大型特性分支仍然是明智之舉。

一般而言，對於小型專案，我們建議一次轉換所有檔案。

對於中大型專案，該決定可能會比較艱難。如果您尚未準備好立即更新大量檔案，可以決定按模組逐步遷移，或者僅對修改過的檔案繼續進行漸進式遷移。

## 遷移至新程式碼風格 {id="migration-to-a-new-code-style"}

可以在 **Settings/Preferences** | **Editor** | **Code Style** | **Kotlin** 對話方塊中切換至 Kotlin 編碼慣例程式碼風格。將配置方案切換為 **Project** 並啟用 **Set from...** | **Kotlin style guide**。

若要與所有專案開發人員共用這些變更，必須將 `.idea/codeStyle` 資料夾提交至 VCS。

如果使用外部建置系統來設定專案，且決定不共用 `.idea/codeStyle` 資料夾，則可以使用額外的屬性強制套用 Kotlin 編碼慣例：

### 在 Gradle 中 {id="in-gradle"}

將 `kotlin.code.style=official` 屬性新增至專案根目錄的 `gradle.properties` 檔案中，並將該檔案提交至 VCS。

### 在 Maven 中 {id="in-maven"}

將 `kotlin.code.style official` 屬性新增至根目錄的 `pom.xml` 專案檔中。

```
<properties>
  <kotlin.code.style>official</kotlin.code.style>
</properties>
```

>設定 **kotlin.code.style** 選項可能會在專案匯入期間修改程式碼風格方案，並可能變更程式碼風格設定。
>
{style="warning"}

更新程式碼風格設定後，在專案檢視中針對所需的作用域啟用 **Reformat Code**。

<img src="reformat-code.png" alt="Reformat code" width="500"/>

對於漸進式遷移，可以啟用 **File is not formatted according to project settings** 檢查。它會醒目提示應該重新格式化的位置。啟用 **Apply only to modified files** 選項後，該檢查將僅在已修改的檔案中顯示格式化問題。無論如何，此類檔案可能很快就會被提交。

## 在專案中保留舊的程式碼風格 {id="store-old-code-style-in-project"}

您隨時可以明確將 IntelliJ IDEA 程式碼風格設定為專案的正確程式碼風格：

1. 在 **Settings/Preferences** | **Editor** | **Code Style** | **Kotlin** 中，切換至 **Project** 方案。
2. 開啟 **Load/Save** 標籤頁，並在 **Use defaults from** 中選取 **Kotlin obsolete IntelliJ IDEA codestyle**。

若要在專案開發人員之間共用變更，必須將 `.idea/codeStyle` 資料夾提交至 VCS。或者，對於使用 Gradle 或 Maven 設定的專案，可以使用 **kotlin.code.style**=**obsolete**。