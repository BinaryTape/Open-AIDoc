[//]: # (title: iOS 整合方式)

<web-summary>比較將 Kotlin Multiplatform 框架整合至 iOS 應用程式的本機與遠端方式，並選擇適合你團隊的工作流程。</web-summary>

你可以將 Kotlin Multiplatform 共用模組整合到你的 iOS 應用程式中。為此，你需要從共用模組產生一個 [iOS 框架](https://developer.apple.com/library/archive/documentation/MacOSX/Concepts/BPFrameworks/Concepts/WhatAreFrameworks.html)，然後將其作為相依性新增至 iOS 專案中：

![iOS integration scheme](ios-integration-scheme.svg)

你可以將此框架作為本機或遠端相依性使用。如果你希望完全掌控整個程式碼庫，並在通用程式碼變更時立即取得最終應用程式的即時更新，請選擇本機整合。

如果你希望將最終應用程式的程式碼庫與通用程式碼庫明確分開，請設定遠端整合。在這種情況下，共用程式碼將像一般的第三方相依性一樣整合到最終應用程式中。

若要了解整體團隊在各工作流程之間的權衡考量，請參閱 [程式碼共享工作流程](multiplatform-project-code-sharing-workflow.md)。

## 本機與遠端整合對 iOS 開發人員的意義 {id="what-local-and-remote-integration-mean-for-ios-developers"}

本機與遠端整合對 iOS 開發人員具有以下特點。

### 採用本機整合 {id="with-local-integration"}

在本機分發架構中，iOS 應用程式的組建會觸發 iOS 框架的產生。這表示 iOS 開發人員可以立即查看他們對 Kotlin Multiplatform 程式碼所做的變更：

![Local source distribution](local-source-distribution.svg){width=700}

iOS 開發人員需要安裝 IntelliJ IDEA 或 Android Studio，並具備 Kotlin 和 Gradle 的基本知識。

### 採用遠端整合 {id="with-remote-integration"}

遠端整合不會顯著改變 iOS 開發人員的工作流程和組建流程。

<table>
  
<tr>
<th>優點</th>
     <th>缺點</th>
</tr>

  
<tr>
<td>未參與共用程式碼開發的 iOS 團隊成員不需要編寫 Kotlin 程式碼，也不需要學習如何使用 IntelliJ IDEA／Android Studio 或 Gradle 等工具。這顯著降低了團隊的入門門檻。</td>
<td>
  <list>
   <li>在 iOS 上對共用 Kotlin 程式碼進行偵錯較為困難。</li>
   <li>iOS 團隊成員為共用程式碼做出貢獻的可能性顯著降低。</li>
   <li>當多個模組作為一個預先建置的 umbrella 框架發布時，任何模組的每次變更都需要發布新的 umbrella 版本。如果發布是批次進行的，iOS 開發人員就必須一次採用來自多個模組的變更。</li>
  </list>
</td>
</tr>

</table>

作為入門，你可能想使用 [KMMBridge](https://touchlab.co/trykmmbridge)，這是 TouchLab 推出的一款第三方工具，可簡化遠端分發工作流程。

或者，你也可以自行設定類似的工作流程：

![Remote artifact distribution](remote-artifact-distribution.svg){width=700}

## 本機整合 {id="local-integration"}

在本機設定中，有兩種主要的整合選項。你可以透過特殊指令碼使用直接整合，將 Kotlin 組建納為 iOS 組建的一部分。如果你的 Kotlin Multiplatform 專案中包含 Pod 相依性，請採用 CocoaPods 整合方式。

### 直接整合 {id="direct-integration"}

你可以透過在 Xcode 專案中新增特殊指令碼，直接連接來自 Kotlin Multiplatform 專案的 iOS 框架。該指令碼會整合到專案組建設定的組建階段（build phase）中。

如果你**沒有**在 Kotlin Multiplatform 專案中匯入 CocoaPods 相依性，此整合方式非常適合你。

如果你使用 [Kotlin Multiplatform IDE 外掛程式](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)，預設會套用直接整合。

若要了解更多，請參閱 [直接整合](multiplatform-direct-integration.md)。

### 透過本機套件進行 SwiftPM 整合 {id="swiftpm-integration-with-a-local-package"}

你的 KMP iOS 框架可以透過 [Swift Package Manager](https://docs.swift.org/swiftpm/documentation/packagemanagerdocs/) 相依於本機 Swift 套件。

如果符合以下條件，此整合方式適合你：

* 你的設定為包含使用 Swift 套件的 iOS 專案之 Monorepo 架構。
* 你的 Kotlin Multiplatform 專案中沒有不可取代的 CocoaPods 相依性。

若要了解如何將本機 Swift 套件相依性新增至專案，請參閱 [新增 Swift 套件作為相依性](multiplatform-spm-import.md#importing-local-swift-packages)。

### 透過本機 podspec 進行 CocoaPods 整合 {id="cocoapods-integration-with-a-local-podspec"}

你可以透過 [CocoaPods](https://cocoapods.org/)（適用於 Swift 和 Objective-C 專案的常用相依性管理器）連接來自 Kotlin Multiplatform 專案的 iOS 框架。

如果符合以下條件，此整合方式適合你：

* 你的設定為包含使用 CocoaPods 的 iOS 專案之 Monorepo 架構。
* 你在 Kotlin Multiplatform 專案中匯入了 CocoaPods 相依性。

若要了解如何設定包含本機 CocoaPods 相依性的工作流程，請參閱 [CocoaPods 概觀與設定](multiplatform-cocoapods-overview.md)。

## 遠端整合 {id="remote-integration"}

對於遠端整合，你的專案可以使用 Swift Package Manager (SwiftPM) 或 CocoaPods 相依性管理器來連接來自 Kotlin Multiplatform 專案的 iOS 框架。

### 搭配 XCFrameworks 的 SwiftPM 整合 {id="swiftpm-with-xcframeworks"}

你既可以從 Kotlin Multiplatform 專案匯出 XCFramework，也可以將遠端 Swift 套件作為相依性匯入至 KMP 專案中：
* 關於如何使用 XCFramework 製作並分發 Swift 套件的說明，請參閱 [Swift 套件匯出設定](multiplatform-spm-export.md)。
* 若要了解如何將 Swift 套件新增為相依性，請參閱 [SwiftPM 匯入文件](multiplatform-spm-import.md)。

### 搭配 XCFrameworks 的 CocoaPods 整合 {id="cocoapods-integration-with-xcframeworks"}

你可以使用 Kotlin CocoaPods Gradle 外掛程式建置 XCFramework，然後透過 CocoaPods 將專案的共用部分獨立於行動應用程式之外進行分發。

若要了解更多，請參閱 [建置最終原生二進位檔](multiplatform-build-native-binaries.md#build-xcframeworks)。

## 本機開發採用直接相依性，發布採用遠端相依性 {id="direct-dependency-for-local-development-remote-for-publishing"}

許多團隊在採用 Kotlin Multiplatform 技術時會選擇遠端整合工作流程，以保持 iOS 開發人員的開發流程不變。然而，這會使開發 Kotlin Multiplatform 程式碼變得更加繁瑣。一種解決方案是為本機開發設定額外的工作流程，讓 iOS 直接相依於從 Kotlin Multiplatform 模組產生的框架。

本機工作流程可讓你在重新組建通用 Kotlin 程式碼後，立即在 iOS 上觀察變更。當功能就緒時，開發人員可以切換回遠端工作流程並發布其變更：先發布共用模組，再發布包含已更新相依性的應用程式。

對於遠端整合，請使用 Swift Package Manager。對於本機整合，請直接整合該框架。

<!-- This tutorial [TODO] describes how to switch workflows by choosing the corresponding scheme in Xcode:
[TODO screenshot] -->

## Umbrella 框架：當有多個共用模組時 {id="umbrella-frameworks-when-there-are-several-shared-modules"}

當有多個共用程式庫（例如由不同團隊所貢獻）時，採用 umbrella 框架方式可以簡化整合工作。

在這種方式中，Kotlin Multiplatform 程式庫會作為一般的 Kotlin 構件發布到遠端。Umbrella iOS 框架則在 iOS 應用程式存儲庫中建置：它相依於所有 Kotlin 構件，並將它們合併為一個單一框架供 iOS 應用程式使用。在此設定下，iOS 開發人員不會編輯 Kotlin 程式碼，但 iOS 組建會執行 Gradle 任務以產生 umbrella 框架。

若要深入了解此設定，請參閱 [iOS 應用程式的 Umbrella 模組配置](multiplatform-ios-umbrella-module-placement.md)。