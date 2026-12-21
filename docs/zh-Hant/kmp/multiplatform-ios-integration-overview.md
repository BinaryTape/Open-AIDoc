[//]: # (title: iOS 整合方法)

<web-summary>比較將 Kotlin Multiplatform 架構整合至 iOS 應用程式的本機與遠端方式，並選擇適合你團隊的工作流程。</web-summary>

你可以將 Kotlin Multiplatform 共享模組整合到你的 iOS 應用程式中。為此，你需要從共享模組產生一個 [iOS 架構](https://developer.apple.com/library/archive/documentation/MacOSX/Conceptual/BPFrameworks/Concepts/WhatAreFrameworks.html)，然後將其作為相依性新增至 iOS 專案中：

![iOS 整合架構圖](ios-integration-scheme.svg)

你可以將此架構作為本機相依性或遠端相依性使用。如果你希望完全控制整個程式碼庫，並在通用程式碼變更時立即取得最終應用程式的更新，請選擇本機整合。

如果你希望將最終應用程式的程式碼庫與通用程式碼庫明確分離，請設定遠端整合。在此情況下，共享程式碼將像一般的第三方相依性一樣整合至最終應用程式中。

關於整個團隊在每種工作流程中的權衡取捨，請參閱[程式碼共享工作流程](multiplatform-project-code-sharing-workflow.md)。

## 本機與遠端整合對 iOS 開發人員意味著什麼 {id="what-local-and-remote-integration-mean-for-ios-developers"}

本機與遠端整合對 iOS 開發人員具有以下特點。

### 使用本機整合 {id="with-local-integration"}

在本機發行方案中，iOS 應用程式的組建會觸發 iOS 架構的產生。這意味著 iOS 開發人員可以立即檢視他們對 Kotlin Multiplatform 程式碼所做的變更：

![本機原始碼分發](local-source-distribution.svg){width=700}

iOS 開發人員需要安裝 IntelliJ IDEA 或 Android Studio，並具備 Kotlin 和 Gradle 的基礎知識。

### 使用遠端整合 {id="with-remote-integration"}

遠端整合不會顯著改變 iOS 開發人員的工作流程和組建流程。

<table>
  
<tr>
<th>優點</th>
     <th>缺點</th>
</tr>

  
<tr>
<td>不參與 Kotlin 開發的 iOS 團隊成員不需要使用 Kotlin 編寫程式碼，也不需要學習如何使用 IntelliJ IDEA/Android Studio 或 Gradle 等工具。
      這顯著降低了團隊的入門門檻。</td>
<td>
  <list>
   <li>在 iOS 上偵錯共享的 Kotlin 程式碼較為困難。</li>
   <li>iOS 團隊成員為共享程式碼做出貢獻的可能性顯著降低。</li>
   <li>當多個模組作為一個預先建置的傘狀架構 (umbrella framework) 發佈時，任何模組的每次變更都需要發布新的傘狀版本。如果批次發佈，iOS 開發人員必須一次採用來自多個模組的變更。</li>
  </list>
</td>
</tr>

</table>

作為起步，你可能會想要使用 [KMMBridge](https://touchlab.co/trykmmbridge)，這是 TouchLab 提供的一款第三方工具，可簡化遠端發行工作流程。

或者，你也可以自行設定類似的工作流程：

![遠端構件分發](remote-artifact-distribution.svg){width=700}

## 本機整合 {id="local-integration"}

在本機設定中，有兩種主要的整合選項。你可以透過特殊指令碼進行直接整合，這會使 Kotlin 組建成為 iOS 組建的一部分。如果你的 Kotlin Multiplatform 專案中有 Pod 相依性，請採用 CocoaPods 整合方式。

### 直接整合 {id="direct-integration"}

你可以透過在 Xcode 專案中新增特殊指令碼，直接從 Kotlin Multiplatform 專案連接 iOS 架構。該指令碼會整合至專案組建設定的組建階段 (build phase) 中。

如果你**沒有**在 Kotlin Multiplatform 專案中匯入 CocoaPods 相依性，則此整合方法非常適合你。

如果你使用 [Kotlin Multiplatform IDE 外掛程式](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)，系統預設會套用直接整合。

如需更多資訊，請參閱[直接整合](multiplatform-direct-integration.md)。

### 搭配本機套件的 SwiftPM 整合 {id="swiftpm-integration-with-a-local-package"}

你的 KMP iOS 架構可以透過 [Swift Package Manager](https://docs.swift.org/swiftpm/documentation/packagemanagerdocs/) 相依於本機 Swift 套件。

此整合方法適用於以下情況：

* 你採用 Monorepo 設定，且 iOS 專案使用 Swift 套件。
* 你的 Kotlin Multiplatform 專案中沒有不可取代的 CocoaPods 相依性。

若要了解如何將本機 Swift 套件作為相依性新增至專案中，請參閱[將 Swift 套件新增為相依性](multiplatform-spm-import.md#importing-local-swift-packages)。

### 搭配本機 podspec 的 CocoaPods 整合 {id="cocoapods-integration-with-a-local-podspec"}

你可以透過 [CocoaPods](https://cocoapods.org/)（Swift 和 Objective-C 專案常用的相依管理器）連接來自 Kotlin Multiplatform 專案的 iOS 架構。

此整合方法適用於以下情況：

* 你採用 Monorepo 設定，且 iOS 專案使用 CocoaPods。
* 你在 Kotlin Multiplatform 專案中匯入了 CocoaPods 相依性。

若要了解如何設定包含本機 CocoaPods 相依性的工作流程，請參閱 [CocoaPods 概觀與設定](multiplatform-cocoapods-overview.md)。

## 遠端整合 {id="remote-integration"}

對於遠端整合，你的專案可以使用 Swift Package Manager (SwiftPM) 或 CocoaPods 相依管理器，從 Kotlin Multiplatform 專案連接 iOS 架構。

### 搭配 XCFramework 的 SwiftPM {id="swiftpm-with-xcframeworks"}

你不僅可以從 Kotlin Multiplatform 專案匯出 XCFramework，還可以將遠端 Swift 套件作為相依性匯入至 KMP 專案中：
* 有關如何將 XCFramework 製作並發布為 Swift 套件的說明，請參閱 [Swift 套件匯出設定](multiplatform-spm-export.md)。
* 若要了解如何將 Swift 套件新增為相依性，請參閱 [Swift PM 匯入說明文件](multiplatform-spm-import.md)。

### 搭配 XCFramework 的 CocoaPods 整合 {id="cocoapods-integration-with-xcframeworks"}

你可以使用 Kotlin CocoaPods Gradle 外掛程式建置 XCFramework，然後透過 CocoaPods 將專案的共用部分與行動應用程式分開分發。

如需更多資訊，請參閱[建置最終原生二進位檔](multiplatform-build-native-binaries.md#build-xcframeworks)。

## 本機開發採用直接相依，發佈時採用遠端 {id="direct-dependency-for-local-development-remote-for-publishing"}

許多團隊在採用 Kotlin Multiplatform 技術時會選擇遠端整合工作流程，以保持 iOS 開發人員的開發流程不變。然而，這會使開發 Kotlin Multiplatform 程式碼變得更加繁瑣。
一種解決方案是為本機開發設定額外的工作流程，讓 iOS 直接相依於從 Kotlin Multiplatform 模組產生的架構。

本機工作流程可讓你在重新組建通用 Kotlin 程式碼後，立即在 iOS 上觀察變更。
當功能就緒後，開發人員可以切換回遠端工作流程並發佈其變更：
首先發佈共享模組，接著發佈帶有更新相依性的應用程式。

對於遠端整合，請使用 Swift Package Manager。對於本機整合，請直接整合該架構。

<!-- This tutorial [TODO] describes how to switch workflows by choosing the corresponding scheme in Xcode:
[TODO screenshot] -->

## 傘狀架構：當存在多個共享模組時 {id="umbrella-frameworks-when-there-are-several-shared-modules"}

當有多個共享程式庫時（例如由不同團隊貢獻），傘狀架構 (umbrella framework) 方法可以簡化整合。

在這種方法中，Kotlin Multiplatform 程式庫作為常規的 Kotlin 構件遠端發佈。
傘狀 iOS 架構在 iOS 應用程式存儲庫中建置：
它相依於所有 Kotlin 構件，並將它們組合成單一架構供 iOS 應用程式使用。
在這種設定下，iOS 開發人員不需要編輯 Kotlin 程式碼，但 iOS 組建會執行 Gradle 任務以產生傘狀架構。

若要進一步了解此設定，請參閱 [iOS 應用程式的傘狀模組放置](multiplatform-ios-umbrella-module-placement.md)。