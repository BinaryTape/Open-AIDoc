[//]: # (title: 匯入 C、Objective-C 與 Swift 程式庫)

Kotlin/Native 提供了[匯入 C](native-c-interop.md) 和 [Objective-C](native-objc-interop.md) 程式庫的功能。
你也可以透過融通方式，將純 [Swift 程式庫](#swift-library-import)匯入至你的 Kotlin/Native 專案中。

## 匯入 C 與 Objective-C 程式庫的穩定性 {id="stability-of-c-and-objective-c-library-import"}
<primary-label ref="beta"/>

匯入 C 與 Objective-C 程式庫的支援目前處於 [Beta 階段](components-stability.md#kotlin-native)。

處於 Beta 狀態的主要原因之一，是使用 C 與 Objective-C 程式庫可能會影響程式碼與不同版本 Kotlin、相依性以及 Xcode 之間的相容性。本指南列出了實務上經常發生的相容性問題、僅在某些情況下出現的問題，以及假設性的潛在問題。

為求簡明，我們將此處的 C 與 Objective-C 程式庫（即*原生程式庫*）分為：

* [平台程式庫](#platform-libraries)：Kotlin 預設提供，用於存取各平台上的「系統」原生程式庫。
* [第三方程式庫](#third-party-libraries)：所有其他需要為 Kotlin 使用進行額外設定的原生程式庫。

這兩種原生程式庫具有不同的相容性特性。

### 平台程式庫 {id="platform-libraries"}

[_平台程式庫_](native-platform-libs.md)隨 Kotlin/Native 編譯器一起提供。
因此，在專案中使用不同版本的 Kotlin 會導致取得不同版本的平台程式庫。
對於 Apple 目標（例如 iOS），平台程式庫是根據特定編譯器版本所支援的 Xcode 版本產生的。

Xcode SDK 隨附的原生程式庫 API 會隨每個 Xcode 版本而改變。
即使這類變更在原生語言內保持原始碼與二進制相容，由於互通性的實作方式，對 Kotlin 而言仍可能會變成破壞性變更。

因此，在專案中更新 Kotlin 版本可能會導致平台程式庫出現破壞性變更。
這可能在兩種情況下產生影響：

* 平台程式庫中存在原始碼層級的破壞性變更，影響了專案中原始碼的編譯。通常這很容易修正。
* 平台程式庫中存在二進制層級的破壞性變更，影響了你的某些相依性。
  通常沒有簡單的暫時避開方法，你必須等待程式庫開發者在他們端修復此問題，例如透過更新 Kotlin 版本。

  > 這類二進制不相容會表現為連結警告和執行階段例外。
  > 如果你希望在編譯期偵測到它們，可以使用 [`-Xpartial-linkage-loglevel=ERROR`](whatsnew19.md#library-linkage-in-kotlin-native) 編譯器選項將警告提升為錯誤。
  >
  {style="note"}

當 JetBrains 團隊更新用於產生平台程式庫的 Xcode 版本時，會盡合理努力避免平台程式庫發生破壞性變更。每當可能發生破壞性變更時，團隊會進行影響分析，並決定忽略特定變更（因為受影響的 API 不常用）或套用特別修正。

平台程式庫發生破壞性變更的另一個潛在原因，是將原生 API 轉譯為 Kotlin 的演算法發生變更。JetBrains 團隊在此類情況下也會盡合理努力避免破壞性變更。

#### 使用平台程式庫中的新 Objective-C 類別 {id="using-new-objective-c-classes-from-platform-libraries"}

Kotlin 編譯器不會阻止你使用部署目標（deployment target）中無法使用的 Objective-C 類別。

例如，如果你的部署目標是 iOS 17.0，而你使用了一個僅在 iOS 18.0 中出現的類別，編譯器不會向你發出警告，而你的應用程式在搭載 iOS 17.0 的裝置上啟動時可能會當機。
此外，即使執行過程從未到達這些用法，此類當機仍會發生，因此僅使用版本檢查來防護是不夠的。

如需更多詳細資訊，請參閱[強連結 (Strong linking)](native-objc-interop.md#strong-linking)。

### 第三方程式庫 {id="third-party-libraries"}

除了系統平台程式庫之外，Kotlin/Native 還允許匯入第三方原生程式庫。
例如，你可以使用 [CocoaPods 整合](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)或設定 [cinterops 設定](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#cinterops)。

#### 匯入 Xcode 版本不符合的程式庫 {id="importing-libraries-with-mismatched-xcode-version"}

匯入第三方原生程式庫可能會導致不同 Xcode 版本之間的相容性問題。

在處理原生程式庫時，編譯器通常會使用本機安裝的 Xcode 中的標頭檔，因為幾乎所有原生程式庫標頭都會匯入來自 Xcode 的「標準」標頭（例如 `stdint.h`）。

這就是為什麼 Xcode 版本會影響原生程式庫匯入至 Kotlin。這也是為什麼在使用第三方原生程式庫時，仍然無法[從非 Mac 主機跨平台編譯 Apple 目標](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-lib-setup.html#compilation-for-apple-targets)的原因之一。

每個 Kotlin 版本都與單一 Xcode 版本具備最佳相容性。這是建議的版本，並且針對相應的 Kotlin 版本進行了最完整的測試。請在[相容性對照表](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#version-compatibility)中查看與特定 Xcode 版本的相容性。

使用較新或較舊的 Xcode 版本通常是可行的，但可能會導致問題，通常會影響第三方原生程式庫的匯入。

##### Xcode 版本高於建議版本 {id="xcode-version-is-newer-than-recommended"}

使用高於建議版本的 Xcode 版本可能會破壞某些 Kotlin 功能。匯入第三方原生程式庫受此影響最大。在不受支援的 Xcode 版本下，通常完全無法運作。

##### Xcode 版本低於建議版本 {id="xcode-version-is-older-than-recommended"}

通常，Kotlin 可以與較舊的 Xcode 版本良好搭配使用。偶爾可能會出現問題，最常導致的情況為：

* Kotlin API 參照到不存在的型別，如 [KT-71694](https://youtrack.jetbrains.com/issue/KT-71694) 所述。
* 來自系統程式庫的型別被包含在原生程式庫的 Kotlin API 中。
  在這種情況下，專案編譯成功，但系統原生型別會被加入到你的原生程式庫套件中。
  例如，你可能會在 IDE 自動補全中意外看到該型別。

如果你的 Kotlin 程式庫可以使用較舊的 Xcode 版本成功編譯，那麼發布它是安全的，除非你[在 Kotlin 程式庫 API 中使用了來自第三方程式庫的型別](#using-native-types-in-library-api)。

#### 使用傳遞性第三方原生相依性 {id="using-a-transitive-third-party-native-dependency"}

當專案中的 Kotlin 程式庫在其實作中匯入了第三方原生程式庫時，你的專案也會取得對該原生程式庫的存取權。
這是因為 Kotlin/Native 不區分 `api` 與 `implementation` 相依性型別，因此原生程式庫最終一律會成為 `api` 相依性。

使用這種傳遞性原生相依性更容易出現相容性問題。
例如，Kotlin 程式庫開發者所做的變更可能會導致原生程式庫的 Kotlin 表示法不相容，從而在你更新 Kotlin 程式庫時導致相容性問題。

因此，與其依賴傳遞性相依性，不如直接設定與同一個原生程式庫的互通性。為此，請為原生程式庫使用另一個套件名稱，類似於[使用自訂套件名稱](#use-custom-package-name)以防止相容性問題。

#### 在程式庫 API 中使用原生型別 {id="using-native-types-in-library-api"}

如果你要發布 Kotlin 程式庫，請謹慎在程式庫 API 中使用原生型別。為了修復相容性和其他問題，未來預計會破壞這些用法，這將會影響你的程式庫使用者。

在某些情況下，在程式庫 API 中使用原生型別是必要的，因為程式庫的用途需要它，例如，當 Kotlin 程式庫主要為原生程式庫提供擴充功能時。
如果不是這種情況，請避免或限制在程式庫 API 中使用原生型別。

此建議僅適用於在程式庫 API 中使用原生型別，與應用程式程式碼無關。它也不適用於程式庫的內部實作，例如：

```kotlin
// 請格外小心！程式庫 API 中使用了原生型別：
public fun createUIView(): UIView
public fun handleThirdPartyNativeType(c: ThirdPartyNativeType)

// 保持一般程度的謹慎；程式庫 API 中未使用原生型別：
internal fun createUIViewController(): UIViewController
public fun getDate(): String = NSDate().toString()
```

#### 發布使用第三方程式庫的程式庫 {id="publishing-a-library-that-uses-third-party-library"}

如果你發布使用第三方原生程式庫的 Kotlin 程式庫，可以採取一些措施來避免相容性問題。

##### 使用自訂套件名稱 {id="use-custom-package-name"}

為第三方原生程式庫使用自訂套件名稱有助於防止相容性問題。

當原生程式庫匯入到 Kotlin 時，它會取得一個 Kotlin 套件名稱。如果該名稱不是唯一的，程式庫使用者可能會遇到衝突。例如，如果使用者專案中的其他位置或其他相依性匯入了具有相同套件名稱的原生程式庫，這兩種用法將發生衝突。

在這種情況下，編譯可能會失敗並顯示 `Linking globals named '...': symbol multiply defined!` 錯誤。但是，也可能會出現其他錯誤，甚至編譯成功。

若要為第三方原生程式庫使用自訂名稱：

* 透過 CocoaPods 整合匯入原生程式庫時，請在 Gradle 建置指令碼的 `pod {}` 區塊中使用 [`packageName`](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-dsl-reference.html#pod-function) 屬性。
* 使用 `cinterops` 設定匯入原生程式庫時，請在設定區塊中使用 [`packageName`](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#cinterops) 屬性。

##### 檢查與較舊 Kotlin 版本的相容性 {id="check-compatibility-with-older-kotlin-versions"}

發布 Kotlin 程式庫時，第三方原生程式庫的使用可能會影響程式庫與其他 Kotlin 版本的相容性，具體而言：

* Kotlin Multiplatform 程式庫不保證前向相容性（forward compatibility，即較舊的編譯器可以使用由較新編譯器編譯的程式庫）。

  在實務上，它在某些情況下可以運作；但是，使用原生程式庫可能會進一步限制前向相容性。

* Kotlin Multiplatform 程式庫提供回溯相容性（backward compatibility，即較新的編譯器可以使用較舊版本產生的程式庫）。

  在 Kotlin 程式庫中使用原生程式庫通常不會影響其回溯相容性。
  但這增加了更多影響相容性的編譯器錯誤的可能性。

##### 避免內嵌靜態程式庫 {id="avoid-embedding-static-libraries"}

匯入原生程式庫時，可以使用 `-staticLibrary` 編譯器選項或 `.def` 檔案中的 `staticLibraries` 屬性來包含關聯的[靜態程式庫](native-definition-file.md#include-a-static-library)（`.a` 檔案）。
在這種情況下，你的程式庫使用者不需要處理原生相依性和連結器選項。

然而，以這種方式包含的靜態程式庫無法進行任何設定：
既不能排除，也不能替換（取代）。因此，使用者將無法解決與包含相同靜態程式庫的其他 Kotlin 程式庫的潛在衝突，也無法調整其版本。

### 原生程式庫支援的演進 {id="evolution-of-native-library-support"}

目前，在 Kotlin 專案中使用 C 與 Objective-C 可能會導致相容性問題；其中一部分已在本指南中列出。
為了修復這些問題，未來可能需要進行一些破壞性變更，這本身也加劇了相容性問題。

## Swift 程式庫匯入 {id="swift-library-import"}

Kotlin/Native 不支援直接匯入純 Swift 程式庫。但是，有幾種避開此限制的方法。

一種方法是使用手動 Objective-C 橋接。透過這種方法，你需要撰寫自訂 Objective-C 包裝函式與 `.def` 檔案，並透過 cinterop 使用這些包裝函式。

然而，在大多數情況下，我們建議使用*反向匯入*方法：你在 Kotlin 端定義預期的行為，在 Swift 端實作實際功能，然後將其傳回給 Kotlin。

你可以透過以下方式之一定義預期的部分：

* 建立介面。基於介面的方法更具擴充性，適用於多個函式以及提升可測試性。
* 使用 Swift 閉包。它們非常適合快速原型製作，但這種方法有其侷限性——例如它無法保存狀態。
* 使用 [Swift export](native-swift-export.md)。你可以在 Swift 中直接實作 Kotlin 介面，並將 Swift 物件傳回給 Kotlin，無需透過 Objective-C 橋接。

請參考以下將 [CryptoKit](https://developer.apple.com/documentation/cryptokit/) Swift 程式庫反向匯入至 Kotlin 專案的範例：

<tabs>
<tab title="Interface">

1. 在 Kotlin 端，建立一個介面來描述 Kotlin 對 Swift 的預期行為：

   ```kotlin
   // CryptoProvider.kt
   interface CryptoProvider {
       fun hashMD5(input: String): String
   }
   ```

2. 在 Kotlin 端，將平台專屬實作從 `MainViewController` 作為參數傳遞給 `App` composable，並在需要的地方使用它：

   ```kotlin
   // App.kt
   @Composable
   fun App(cryptoProvider: CryptoProvider) {
       // 在你的 UI 內部的範例用法
       val hashed = cryptoProvider.hashMD5("Hello, world!")
       androidx.compose.material3.Text("Compose: $hashed")
   }
   ```

   ```kotlin
   // MainViewController.kt
   fun MainViewController(cryptoProvider: CryptoProvider) = ComposeUIViewController {
       App(cryptoProvider)
   }
   ```

3. 在 Swift 端，使用純 Swift 程式庫 CryptoKit 實作 MD5 雜湊功能：

   ```swift
   // iosApp/ContentView.swift
   import CryptoKit
  
   class IosCryptoProvider: CryptoProvider {
       func hashMD5(input: String) -> String {
           guard let data = input.data(using: .utf8) else { return "failed" }
           return Insecure.MD5.hash(data: data).description
       }
   }
   ```

4. 將 Swift 實作傳遞給 Kotlin 組建：

   ```swift
   // iosApp/ContentView.swift
   struct ComposeView: UIViewControllerRepresentable {
       func makeUIViewController(context: Context) -> UIViewController {
           // 將 Swift 實作注入到 Kotlin UI 入口點
           MainViewControllerKt.MainViewController(cryptoProvider: IosCryptoProvider())
       }

       func updateUIViewController(_ uiViewController: UIViewController, context: Context) {}
   }
   ```

</tab>
<tab title="Swift closures">

1. 在 Kotlin 端，宣告一個函式參數並在需要的地方使用它：

    ```kotlin
    // App.kt
    @Composable
    fun App(md5Hasher: (String) -> String) {
        // 在你的 UI 內部的範例用法
        val hashed = md5Hasher("Hello, world!")
        androidx.compose.material3.Text("Compose: $hashed")
    }
    ```

    ```kotlin
    // MainViewController.kt
    fun MainViewController(md5Hasher: (String) -> String) = ComposeUIViewController {
        App(md5Hasher)
    }
    ```

2. 在 Swift 端，使用 CryptoKit 程式庫建構 MD5 雜湊器並將其作為閉包傳遞：

    ```swift
    // iosApp/ContentView.swift
    import CryptoKit
    import SwiftUI

    struct ComposeView: UIViewControllerRepresentable {
        func makeUIViewController(context: Context) -> UIViewController {
            MainViewControllerKt.MainViewController(md5Hasher: { input in
                guard let data = input.data(using: .utf8) else { return "failed" }
                return Insecure.MD5.hash(data: data).description
            })
        }

        func updateUIViewController(_ uiViewController: UIViewController, context: Context) {}
    }
    ```

</tab>
<tab title="Swift export">

Swift export 允許 Swift 類別直接實作 Kotlin 介面。該 Swift 類別繼承自 Kotlin 執行階段的 `KotlinBase` 類別，例如針對 CryptoKit 程式庫：

1. 在 Kotlin 端，宣告一個介面及一個接收該介面的函式：

   ```kotlin
   // CryptoProvider.kt
   interface CryptoProvider {
       fun hashMD5(input: String): String
   }

   fun processHash(provider: CryptoProvider, input: String): String = provider.hashMD5(input)
   ```

2. 在 Swift 端，繼承自 `KotlinBase`，使用純 Swift 的 CryptoKit 程式庫實作該介面，並將物件傳回給 Kotlin：

   ```swift
   // iosApp/ContentView.swift
   import CryptoKit
   import Shared
   import KotlinRuntime

   final class IosCryptoProvider: KotlinBase, CryptoProvider {
       func hashMD5(input: String) -> String {
           guard let data = input.data(using: .utf8) else { return "failed" }
           return Insecure.MD5.hash(data: data).description
       }
   }

   let provider = IosCryptoProvider()

   // 呼叫 Kotlin 函式，該函式會回呼 Swift 中的 hashMD5()
   print(processHash(provider: provider, input: "Hello, world!"))
   ```

當 Kotlin 接收到 Swift 物件時，會將其視為一般 Kotlin 介面的實作，直接呼叫 Swift 程式碼。

</tab>
</tabs>

在更複雜的專案中，使用相依注入將 Swift 實作傳回給 Kotlin 會更加方便。
如需更多資訊，請參閱[相依注入架構](https://kotlinlang.org/docs/multiplatform/multiplatform-connect-to-apis.html#dependency-injection-framework)，或查看 [Koin 架構](https://insert-koin.io/docs/reference/koin-mp/kmp/)文件。