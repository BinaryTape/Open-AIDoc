[//]: # (title: 存儲庫配置)

<web-summary>比較 Kotlin Multiplatform 應用程式和共用模組的 Monorepo、雙存儲庫、三存儲庫及多存儲庫配置。</web-summary>

本頁面介紹在存儲庫之間分配應用程式和共用模組程式碼的方式，以及每種方法的使用案例。

## Monorepo：全部放在單一存儲庫中 {id="monorepo-everything-in-one-repository"}

常見的存儲庫配置稱為 Monorepo 配置。Kotlin Multiplatform 範例和教學中都採用這種方法。在此情況下，存儲庫同時包含 Android 和 iOS 應用程式，以及共用模組或數個模組（包括 umbrella 模組）：

![Monorepo configuration](monorepo-configuration-1.svg){width=700}

![Monorepo configuration](monorepo-configuration-2.svg){width=700}

通常，iOS 應用程式透過直接整合或 CocoaPods 整合，將 Kotlin Multiplatform 共用模組當作一般架構使用。如需更多詳細資訊以及教學連結，請參閱 [iOS 整合方法](multiplatform-ios-integration-overview.md)。

若存儲庫處於版本控制之下，應用程式與共用模組將擁有相同的版本。

<table>
  
<tr>
<th>優點</th>
     <th>缺點</th>
</tr>

  
<tr>
<td>
    <list>
       <li>藉助精靈即可輕鬆完成設定。</li>
       <li>由於所有程式碼都位於同一個存儲庫中，iOS 開發人員可以輕鬆使用 Kotlin Multiplatform 程式碼。</li>
</list>
</td>
<td>
<list>
  <li>iOS 開發人員需要設定並配置不熟悉的工具。</li>
<li>對於已經存放在不同存儲庫中的現有應用程式，此方法通常不可行。</li>
</list>
</td>
</tr>

</table>

當現有的 Android 和 iOS 應用程式已分別存放在不同的存儲庫中時，你可以將 Kotlin Multiplatform 部分新增到 Android 存儲庫或獨立的存儲庫中，而無需將它們合併。

## 雙存儲庫：Android + 共用 | iOS {id="two-repositories-android-shared-ios"}

另一種專案配置是使用兩個存儲庫。在此情況下，Kotlin Multiplatform 存儲庫包含 Android 應用程式和共用模組（包括 umbrella 模組），而 Xcode 專案則包含 iOS 應用程式：

![Two repository configuration](two-repositories.svg){width=700}

Android 和 iOS 應用程式可以分別進行版本控制，而共用模組則與 Android 應用程式一起進行版本控制。

## 三存儲庫：Android | iOS | 共用 {id="three-repositories-android-ios-shared"}

另一種選擇是為 Kotlin Multiplatform 模組建立獨立的存儲庫。在此情況下，Android 和 iOS 應用程式存放在各自獨立的存儲庫中，而專案的共用程式碼可包含多個功能模組以及適用於 iOS 的 umbrella 模組：

![Three repository configuration](three-repositories.svg){width=700}

每個專案都可以獨立進行版本控制。Kotlin Multiplatform 模組也必須進行版本控制，並針對 Android 或 JVM 平台進行發佈。你可以獨立發佈功能模組，也可以僅發佈 umbrella 模組並讓 Android 應用程式相依於它。

與 Kotlin Multiplatform 模組屬於 Android 專案一部分的專案情境相比，單獨發佈 Android 產物可能會給 Android 開發人員帶來額外的複雜性。

當 Android 和 iOS 團隊使用相同版本的產物時，他們在版本上保持一致。從團隊的角度來看，這避免了讓人覺得共用的 Kotlin Multiplatform 程式碼是由 Android 開發人員「獨佔」的印象。對於已經為功能開發發佈受版本控制的內部 Kotlin 和 Swift 套件的大型專案，發佈共用的 Kotlin 產物將成為現有工作流程的一部分。

## 多存儲庫：Android | iOS | 多個程式庫 {id="many-repositories-android-ios-multiple-libraries"}

當功能需要在多個平台上的多個應用程式之間共用時，你可能更傾向於使用多個包含 Kotlin Multiplatform 程式碼的存儲庫。例如，你可以將適用於整個產品的記錄（logging）程式庫存放在具有自己獨立版本控制的存儲庫中。

在此情況下，你擁有多個 Kotlin Multiplatform 程式庫存儲庫，且每個程式庫（包含 iOS (.klib) 產物）都單獨進行版本控制與發佈。
若有多個 iOS 應用程式使用這些程式庫的不同子集，則每個應用程式都需要自己的 umbrella 模組，該模組相依於該應用程式使用的程式庫。

建議的方法是將此 umbrella 模組放置在 iOS 應用程式存儲庫中。
Umbrella 模組不包含任何功能程式碼：它列出程式庫及其版本，並在本機建置 iOS 架構以作為 iOS 組建的一部分。
透過這種方式，每個程式庫都可以在 iOS 應用程式中獨立更新，且若有多個 iOS 應用程式，每個應用程式都可以取得自己專屬的一組程式庫：

![Diagram showing each iOS app repository with its own umbrella module that resolves a selected subset of published shared libraries and builds a separate iOS framework.](umbrella-module-ios-repo.svg)

或者，每個應用程式可以擁有一個額外的存儲庫來存放 umbrella 模組，該模組會為應用程式發佈預先建置好的 umbrella 架構：

![Many repository configuration](many-repositories.svg){width=700}

使用獨立的 umbrella 存儲庫是可行的，但每次更新程式庫時都需要在兩個存儲庫中進行變更，這往往會導致批次更新並增加團隊之間的協調工作。
有關詳細比較和建議的設定，請參閱 [iOS 應用程式的 Umbrella 模組放置位置](multiplatform-ios-umbrella-module-placement.md)。

每個程式庫也必須針對 Android 或 JVM 平台進行版本控制與發佈。
應用程式與每個程式庫皆可分別進行版本控制。

## 請參閱 {id="see-also"}

* [所有專案配置層面的總覽](multiplatform-project-configuration.md)
* [了解程式碼共用工作流程](multiplatform-project-code-sharing-workflow.md)
* [選擇放置 umbrella 模組的位置](multiplatform-ios-umbrella-module-placement.md)