[//]: # (title: 模組配置)

<web-summary>比較單一共用 Kotlin Multiplatform 模組與多個功能模組，並了解 umbrella 模組如何支援 iOS。</web-summary>

本頁面介紹將共用程式碼組織為 Kotlin Multiplatform 模組的兩種方式：全部保留在單一模組中，或分散到多個共用模組中。

## 單一共用模組 {id="single-shared-module"}

最簡單的模組配置是在專案中僅包含單一個共用 Kotlin Multiplatform 模組：

![單一共用模組](single-shared-module.svg){width=700}

Android 應用程式可以像一般 Kotlin 模組一樣相依於 Kotlin Multiplatform 共用模組。然而，iOS 無法直接使用 Kotlin，因此 iOS 應用程式必須相依於由 Kotlin Multiplatform 模組產生的 iOS 框架。若要了解如何將框架連接至 iOS 應用程式，請參閱 [iOS 整合方法](multiplatform-ios-integration-overview.md)。

<table>
  
<tr>
<th>優點</th>
     <th>缺點</th>
</tr>

  
<tr>
<td>
    <list>
       <li>僅有單一模組的簡單設計可減少認知負擔。你不需要思考該將功能放在哪裡，或如何在邏輯上拆分為不同部分。</li>
       <li>非常適合作為起點。</li>
</list>
</td>
<td>
<list>
  <li>隨著共用模組的成長，編譯時間會隨之增加。</li>
  <li>這種設計無法將功能獨立拆分，也無法僅相依於應用程式所需的功能。</li>
</list>
</td>
</tr>

</table>

## 多個共用模組 {id="several-shared-modules"}

隨著共用模組的規模增長，將其拆分為功能模組是個好主意。這有助於避免僅有一個模組時帶來的擴展性問題。

Android 應用程式可以直接相依於所有功能模組，或在必要時僅相依於其中一部分。

iOS 應用程式可以相依於由 Kotlin Multiplatform 模組產生的單一框架。當你使用多個模組時，你需要新增一個相依於所有正在使用模組的額外模組，稱為 _umbrella 模組_，然後你需要配置一個包含所有模組的框架，稱為 _umbrella 框架_。其原因[在下方詳細說明](#why-do-you-need-an-umbrella-framework)。

umbrella 框架套件包含專案的所有共用模組，並會匯入至 iOS 應用程式中。

<table>
  
<tr>
<th>優點</th>
     <th>缺點</th>
</tr>

  
<tr>
<td>
    <list>
       <li>共用程式碼的權責分離。</li>
       <li>更好的擴展性。</li>
       </list>
</td>
<td>
<list>
  <li>設定更為複雜，包含 umbrella 框架的設定。</li>
 <li>跨模組的相依性管理更為繁瑣。</li>
</list>
</td>
</tr>

</table>

若要設定 umbrella 模組，請新增一個相依於所有功能模組的獨立模組，並從該模組產生框架：

![Umbrella 框架](umbrella-framework.svg){width=700}

Android 應用程式為了保持一致性可以相依於 umbrella 模組，也可以相依於個別的功能模組。umbrella 模組通常包含實用的公用函式以及相依注入設定程式碼。

你可以僅將部分模組匯出到 umbrella 框架，通常是在框架產物作為遠端相依項被取用時。這樣做的主要原因是確保排除自動產生的程式碼，從而降低最終產物的大小。

umbrella 框架方法的一個已知限制是 iOS 應用程式無法僅使用部分功能模組——它會自動取用所有模組。如果多個 iOS 應用程式需要功能模組的不同子集，請為每個應用程式建立個別的 umbrella 模組。有關此功能的可能改進，請在 [KT-42247](https://youtrack.jetbrains.com/issue/KT-42247) 和 [KT-42250](https://youtrack.jetbrains.com/issue/KT-42250) 中描述你的使用案例。

> 當你在[存儲庫配置](multiplatform-project-repository-configurations.md)頁面的範例中看到 iOS 應用程式相依於 umbrella 模組時，這代表它相依於從該模組產生的 umbrella 框架。
>
{style="tip"}

umbrella 模組不一定要與功能模組位於同一個存儲庫中。當功能模組由不同團隊開發並發佈為獨立的程式庫時，你可以將 umbrella 模組放在 iOS 應用程式存儲庫中。如需詳細資訊，請參閱 [iOS 應用程式的 Umbrella 模組放置位置](multiplatform-ios-umbrella-module-placement.md)。

### 為什麼需要 umbrella 框架？ {initial-collapse-state="collapsed" collapsible="true" id="why-do-you-need-an-umbrella-framework"}

雖然可以在 iOS 應用程式中包含從不同 Kotlin Multiplatform 共用模組產生的多個框架，但我們不建議採用這種做法。當 Kotlin Multiplatform 模組編譯為框架時，產生的框架會包含其所有的相依性。每當有兩個或更多模組使用相同的相依性，並作為獨立框架暴露給 iOS 時，Kotlin/Native 編譯器就會複製這些相依性。

這種重複會導致許多問題。首先，iOS 應用程式的大小會不必要地膨脹。其次，相依性的程式碼結構與重複相依性的程式碼結構不相容。這會在嘗試於 iOS 應用程式中整合具有相同相依性的兩個模組時產生問題。例如，不同模組透過相同相依性傳遞的任何狀態都不會相互連結。這可能導致非預期的行為和錯誤。請參閱 [TouchLab 文件](https://touchlab.co/multiple-kotlin-frameworks-in-application/)以進一步了解具體限制。

Kotlin 不會產生通用的框架相依性，因為這樣會造成重複，而且你新增至應用程式的任何 Kotlin 二進制檔案都必須盡可能小。包含整個 Kotlin 執行階段以及來自所有相依性的所有程式碼是浪費的。Kotlin 編譯器能夠修剪二進制檔案，精確保留特定組建所需的內容。然而，它不知道其他組建可能需要什麼，因此嘗試共用相依性是不可行的。我們正在探索各種選項以盡量減少此問題的影響。

解決這個問題的方法是使用 umbrella 框架。它可以防止 iOS 應用程式因相依性重複而膨脹、有助於最佳化產生的產物，並消除因相依性不相容所帶來的困擾。

## 另請參閱 {id="see-also"}

* [所有專案配置層面概觀](multiplatform-project-configuration.md)
* [了解存儲庫配置](multiplatform-project-repository-configurations.md)
* [了解程式碼共享工作流程](multiplatform-project-code-sharing-workflow.md)
* [選擇放置 umbrella 模組的位置](multiplatform-ios-umbrella-module-placement.md)