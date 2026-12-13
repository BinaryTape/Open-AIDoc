[//]: # (title: 程式碼共用工作流程)

<web-summary>比較應用程式使用 Kotlin Multiplatform 共用程式碼的本機與遠端方式，並了解如何在開發期間切換工作流程。</web-summary>

本頁面介紹應用程式在開發期間如何使用共用程式碼。
如需所有專案配置層面的概述，請參閱[為您的 Kotlin Multiplatform 專案選擇配置](multiplatform-project-configuration.md)。
如需將 framework 連接至 Xcode 專案的可用方式，請參閱 [iOS 整合方法](multiplatform-ios-integration-overview.md)。

應用程式可以將 Kotlin Multiplatform 共用模組的程式碼作為*本機*或*遠端*相依性使用。您可以透過將共用程式碼直接從原始碼建置為應用程式組建的一部分來使用本機相依性。在這種情況下，您不需要發佈共用程式碼。或者，您也可以將包含共用程式碼的產物發佈到某處，並讓應用程式像使用任何其他第三方相依性一樣將其作為遠端相依性使用。

每個工作流程的成本可能取決於平台。
例如，Android 與桌面 JVM 應用程式可直接透過 Kotlin 建置使用共用程式碼，且發佈的產物通常包含原始碼，因此瀏覽和偵錯遠端相依性非常簡單。
iOS 應用程式則將共用程式碼作為二進制 framework 使用，這會使工作流程更為複雜。
有關 iOS 整合的詳細資訊，請參閱 [iOS 整合方法](multiplatform-ios-integration-overview.md)。

## 本機：原始碼發佈 {id="local-source-distribution"}

本機發佈是指應用程式使用 Kotlin Multiplatform 模組的程式碼而無需發佈。
例如，當 Android 和 iOS 團隊成員都希望編輯共用的 Kotlin Multiplatform 程式碼時，就會使用此工作流程。

本機發佈可作為 Monorepo 專案配置中的預設工作流程，無需發佈產物；或者除了遠端工作流程之外，也可用於本機開發。
詳情請參閱[透過切換到本機相依性來加速本機開發](#speed-up-local-development-by-switching-to-a-local-dependency)。

當所有團隊成員都準備好在整個專案中編輯程式碼時，此工作流程最為有效。這包括在修改通用部分後，同時涵蓋 Android 與 iOS 部分。理想情況下，每位團隊成員都可以安裝 IntelliJ IDEA/Android Studio 與 Xcode，以便在修改通用程式碼後開啟並執行 Android 與 iOS 應用程式。

<table>
  
<tr>
<th>優點</th>
     <th>缺點</th>
</tr>

  
<tr>
<td>
    <list>
       <li>Android 和 iOS 團隊成員都能輕鬆編輯 Kotlin Multiplatform 程式碼，確保建立和維護共用程式碼是共同的責任。這有助於防止團隊孤立並促進協作。</li>
       <li>此方法不需要為共用程式碼進行獨立的版本控制與發佈。</li>
       <li>開發工作流程更快，因為 iOS 團隊成員不必等待產物的建立與發佈。</li>
   </list>
</td>
<td>
  <list>
    <li>團隊成員需要在其電腦上設定完整的開發環境。</li>
    <li>隨著共用程式碼的增多以及團隊的擴大，變更管理會變得更加困難。</li>
  </list>
</td>
</tr>

</table>

## 遠端：產物發佈 {id="remote-artifact-distribution"}

遠端發佈意味著共用程式碼會作為產物發佈（例如發佈到 Maven 存儲庫），並由應用程式像任何其他相依性一樣使用。應用程式可以使用不同的工作流程：例如，Android 應用程式可以在本機使用共用程式碼，而 iOS 應用程式則透過遠端使用。

遠端發佈通常用於將該技術逐步引入現有專案。
擁有兩個或更多存儲庫的團隊主要使用遠端發佈來存放專案程式碼。

<table>
  
<tr>
<th>優點</th>
     <th>缺點</th>
</tr>

  
<tr>
<td>應用程式團隊無需建置或編輯共用程式碼，且每個應用程式都可以維持在某個版本，直到準備好更新為止。</td>
<td>
  <list>
    <li>應用程式開發人員的工作流程較慢，因為編輯與建置共用程式碼的過程涉及發佈與版本控制。</li>
   <li>共用程式碼的維護完全落在參與的團隊成員身上。</li>
   <li>程式庫團隊需要保持跨程式庫的共用相依性與 Kotlin 版本相容。請參閱<a href="#keeping-track-of-versions-of-consumed-libraries">追蹤所使用程式庫的版本</a>。</li>
  </list>
</td>
</tr>

</table>

### 追蹤所使用程式庫的版本 {id="keeping-track-of-versions-of-consumed-libraries"}

當應用程式使用多個分別發佈的 Kotlin Multiplatform 程式庫時，應用程式的組建會解析它們共用的各個相依性的單一版本，例如通用平台模組、`kotlinx.coroutines` 或 Ktor。
依預設，Gradle 會選取要求的最高版本，因此更新一個程式庫也可能會更新其他程式庫所使用的相依性。
為避免非預期的變更，各個程式庫團隊應就通用相依性的版本達成共識，例如發佈所有程式庫專案通用的共用版本目錄（version catalog）。

用於建置各個程式庫的 Kotlin 版本也同樣重要。
Kotlin 編譯器可以使用由相同或較早 Kotlin 版本產生的 klib 產物，但不能保證可以讀取由較新版本產生的 klib，且由 cinterop 產生的 klib 在不同 Kotlin 版本之間沒有相容性保證。
使用與任一程式庫相同或更新的 Kotlin 版本來建置取用專案（例如產生 iOS framework 的模組），並優先在該處更新 Kotlin。詳情請參閱
[Kotlin klib 二進制檔](https://kotlinlang.org/docs/kotlin-evolution-principles.html#kotlin-klib-binaries)。

## 透過切換到本機相依性來加速本機開發 {id="speed-up-local-development-by-switching-to-a-local-dependency"}

當應用程式從遠端使用共用程式碼時，您仍可在開發變更時切換到本機相依性，並在發佈變更後切換回已發佈的版本。

對於使用 Gradle 建置的應用程式（例如 Android 和桌面 JVM 應用程式），可使用 `includeBuild()` 將包含共用程式碼的專案作為[複合建置 (composite build)](https://docs.gradle.org/current/userguide/composite_builds.html) 引入。
如果引入的專案具有與發佈產物相同的 group 和 name，Gradle 會直接從原始碼建置它，而非下載已發佈的版本。

對於 iOS 應用程式，請參閱[為本機開發設定本機相依性](multiplatform-ios-integration-overview.md#direct-dependency-for-local-development-remote-for-publishing)。

## 下一步 {id="what-s-next"}

* [了解模組配置](multiplatform-project-module-configurations.md)
* [了解存儲庫配置](multiplatform-project-repository-configurations.md)
* [選擇 iOS 整合方法](multiplatform-ios-integration-overview.md)