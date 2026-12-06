[//]: # (title: Kotlin 2.0.20 的新功能)

<web-summary>閱讀 Kotlin 2.0.20 發行說明，內容涵蓋新的語言特性、Kotlin Multiplatform、JVM、Native、JS 和 Wasm 的更新，以及對 Gradle 和 Maven 的建置工具支援。</web-summary>

_[發佈日期：2024 年 8 月 22 日](releases.md#release-history)_

Kotlin 2.0.20 現已正式發布！此版本包含針對 Kotlin 2.0.0 的效能改進與錯誤修復，我們在 2.0.0 中宣布了 Kotlin K2 編譯器進入穩定版（Stable）。以下是本次發布的一些其他重點：

* [資料類別的 copy 函式將具備與建構函式相同的可見性](#data-class-copy-function-to-have-the-same-visibility-as-constructor)
* [多平台專案中現在可以使用來自預設目標階層的原始碼集靜態存取器](#static-accessors-for-source-sets-from-the-default-target-hierarchy)
* [Kotlin/Native 的垃圾收集器現已支援並行標記](#concurrent-marking-in-garbage-collector)
* [Kotlin/Wasm 中的 `@ExperimentalWasmDsl` 註解已遷移至新位置](#new-location-of-experimentalwasmdsl-annotation)
* [新增對 Gradle 8.6–8.8 版本的支援](#gradle)
* [新選項允許在 Gradle 專案之間以類別檔案形式共用 JVM 產物](#option-to-share-jvm-artifacts-between-projects-as-class-files)
* [Compose 編譯器已更新](#compose-compiler)
* [通用 Kotlin 標準函式庫新增對 UUID 的支援](#support-for-uuids-in-the-common-kotlin-standard-library)

> 有關 Kotlin 發行週期的詳細資訊，請參閱 [Kotlin 發行流程](releases.md)。
>
{style="tip"}

## IDE 支援 {id="ide-support"}

支援 2.0.20 的 Kotlin 外掛程式已隨附於最新版的 IntelliJ IDEA 和 Android Studio 中。
您不需要在 IDE 中手動更新 Kotlin 外掛程式。
您只需在建置指令碼中將 Kotlin 版本變更為 2.0.20 即可。

詳情請參閱[更新至新版本](releases.md#update-to-a-new-kotlin-version)。

## 語言 {id="language"}

Kotlin 2.0.20 開始引入變更，以提升資料類別（data class）的一致性，並取代實驗性的上下文接收者（context receivers）功能。

### 資料類別的 copy 函式將具備與建構函式相同的可見性 {id="data-class-copy-function-to-have-the-same-visibility-as-constructor"}

目前，如果您使用 `private` 建構函式建立資料類別，自動產生的 `copy()` 函式並不會具備相同的可見性。這可能會在日後為您的程式碼帶來問題。在未來的 Kotlin 版本中，我們將引入新行為，使 `copy()` 函式的預設可見性與建構函式保持一致。這項變更將逐步推行，以協助您盡可能順利地遷移程式碼。

我們的遷移計畫自 Kotlin 2.0.20 開始，編譯器會針對未來可見性將發生變更的程式碼發出警告。例如：

```kotlin
// 在 2.0.20 中觸發警告
data class PositiveInteger private constructor(val number: Int) {
    companion object {
        fun create(number: Int): PositiveInteger? = if (number > 0) PositiveInteger(number) else null
    }
}

fun main() {
    val positiveNumber = PositiveInteger.create(42) ?: return
    // 在 2.0.20 中觸發警告
    val negativeNumber = positiveNumber.copy(number = -1)
    // Warning: Non-public primary constructor is exposed via the generated 'copy()' method of the 'data' class.
    // The generated 'copy()' will change its visibility in future releases.
}
```

如需有關遷移計畫的最新資訊，請參閱 [YouTrack](https://youtrack.jetbrains.com/issue/KT-11914) 上的相應問題。

為了讓您能更靈活地控制此行為，我們在 Kotlin 2.0.20 中引入了兩個註解：

* `@ConsistentCopyVisibility`：在我們於未來版本將其設為預設之前，提前主動啟用（opt-in）此行為。
* `@ExposedCopyVisibility`：退出（opt-out）此行為並隱藏宣告處的警告。
  請注意，即使加上此註解，呼叫 `copy()` 函式時編譯器仍會回報警告。

如果您希望在 2.0.20 中針對整個模組而非個別類別提前啟用新行為，可以使用 `-Xconsistent-data-class-copy-visibility` 編譯器選項。
此選項的效果等同於為模組中的所有資料類別新增 `@ConsistentCopyVisibility` 註解。

### 逐步以上下文參數取代上下文接收者 {id="phased-replacement-of-context-receivers-with-context-parameters"}

在 Kotlin 1.6.20 中，我們引入了[上下文接收者 (context receivers)](whatsnew1620.md#prototype-of-context-receivers-for-kotlin-jvm) 作為[實驗性](components-stability.md#stability-levels-explained)功能。在傾聽社群回饋後，我們決定不再繼續推進此方案，並將採取不同的方向。

在未來的 Kotlin 版本中，上下文接收者將被上下文參數（context parameters）取代。上下文參數目前仍處於設計階段，您可以在 [KEEP](https://github.com/Kotlin/KEEP/blob/context-parameters/proposals/context-parameters.md) 中找到該提案。

由於實作上下文參數需要對編譯器進行大幅度的更動，我們決定不同時支援上下文接收者與上下文參數。這項決定大幅簡化了實作難度，並將行為不穩定的風險降至最低。

我們理解目前已有大量開發者正在使用上下文接收者。因此，我們將開始逐步移除對上下文接收者的支援。我們的遷移計畫始於 Kotlin 2.0.20，當您搭配 `-Xcontext-receivers` 編譯器選項使用上下文接收者時，編譯器將在程式碼中發出警告。例如：

```kotlin
class MyContext

context(MyContext)
// Warning: Experimental context receivers are deprecated and will be superseded by context parameters. 
// Please don't use context receivers. You can either pass parameters explicitly or use members with extensions.
fun someFunction() {
}
```

此警告將在未來的 Kotlin 版本中轉變為錯誤。

如果您在程式碼中使用了上下文接收者，我們建議您遷移程式碼以採用以下任一種方式：

* 明確參數（Explicit parameters）。

   <table>
      <tr>
          <td>修改前</td>
          <td>修改後</td>
      </tr>
      <tr>
   <td>

   ```kotlin
   context(ContextReceiverType)
   fun someFunction() {
       contextReceiverMember()
   }
   ```

   </td>
   <td>

   ```kotlin
   fun someFunction(explicitContext: ContextReceiverType) {
       explicitContext.contextReceiverMember()
   }
   ```

   </td>
   </tr>
   </table>

* 擴充成員函式（如果可行）。

   <table>
      <tr>
          <td>修改前</td>
          <td>修改後</td>
      </tr>
      <tr>
   <td>

   ```kotlin
   context(ContextReceiverType)
   fun contextReceiverMember() = TODO()
   
   context(ContextReceiverType)
   fun someFunction() {
       contextReceiverMember()
   }
   ```

   </td>
   <td>

   ```kotlin
   class ContextReceiverType {
       fun contextReceiverMember() = TODO()
   }
   
   fun ContextReceiverType.someFunction() {
       contextReceiverMember()
   }
   ```

   </td>
   </tr>
   </table>

或者，您也可以等待支援上下文參數的 Kotlin 編譯器版本釋出。請注意，上下文參數最初也將作為實驗性功能引入。

## Kotlin Multiplatform {id="kotlin-multiplatform"}

Kotlin 2.0.20 帶來了多平台專案中原始碼集管理的改進，並且由於 Gradle 近期的變更，宣布棄用了與部分 Gradle Java 外掛程式的相容性。

### 來自預設目標階層的原始碼集靜態存取器 {id="static-accessors-for-source-sets-from-the-default-target-hierarchy"}

自 Kotlin 1.9.20 起，[預設階層範本](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html#default-hierarchy-template)會自動套用至所有 Kotlin Multiplatform 專案。
對於預設階層範本中的所有原始碼集，Kotlin Gradle 外掛程式都提供了型別安全的存取器。
這樣一來，您終於可以存取所有指定目標的原始碼集，而無需使用 `by getting` 或 `by creating` 等語法結構。

Kotlin 2.0.20 旨在進一步提升您的 IDE 體驗。現在，它在 `sourceSets {}` 區塊中為來自預設階層範本的所有原始碼集提供了靜態存取器。
我們相信這項改進將使依名稱存取原始碼集變得更加容易且具可預測性。

每個此類原始碼集現在都包含詳細的 KDoc 註解與範例，若您嘗試在尚未宣告相應目標的情況下存取原始碼集，還會顯示包含警告的診斷訊息：

```kotlin
kotlin {
    jvm()
    linuxX64()
    linuxArm64()
    mingwX64()
  
    sourceSets {
        commonMain.languageSettings {
            progressiveMode = true
        }

        jvmMain { }
        linuxX64Main { }
        linuxArm64Main { }
        // 警告：在未註冊目標的情況下存取原始碼集
        iosX64Main { }
    }
}
```

![依名稱存取原始碼集](accessing-sourse-sets.png){width=700}

進一步了解 [Kotlin Multiplatform 中的階層式專案結構](https://kotlinlang.org/docs/multiplatform/multiplatform-hierarchy.html)。

### 棄用 Kotlin Multiplatform Gradle 外掛程式與 Gradle Java 外掛程式的相容性 {id="deprecated-compatibility-with-kotlin-multiplatform-gradle-plugin-and-gradle-java-plugins"}

在 Kotlin 2.0.20 中，當您在同一個專案中同時套用 Kotlin Multiplatform Gradle 外掛程式與下列任一 Gradle Java 外掛程式時，我們將發出棄用警告：[Java](https://docs.gradle.org/current/userguide/java_plugin.html)、[Java Library](https://docs.gradle.org/current/userguide/java_library_plugin.html) 以及 [Application](https://docs.gradle.org/current/userguide/application_plugin.html)。
當多平台專案中的另一個 Gradle 外掛程式套用了 Gradle Java 外掛程式時，也會出現此警告。
例如，[Spring Boot Gradle 外掛程式](https://docs.spring.io/spring-boot/gradle-plugin/index.html)會自動套用 Application 外掛程式。

我們新增此棄用警告的原因，是 Kotlin Multiplatform 的專案模型與 Gradle 的 Java 生態系統外掛程式之間存在根本性的相容性問題。Gradle 的 Java 生態系統外掛程式目前並未考量到其他外掛程式可能：

* 還會以與 Java 生態系統外掛程式不同的方式發布或編譯 JVM 目標。
* 在同一個專案中擁有兩個不同的 JVM 目標，例如 JVM 和 Android。
* 擁有複雜的多平台專案結構，且可能包含多個非 JVM 目標。

遺憾的是，Gradle 目前並未提供任何 API 來解決這些問題。

我們先前在 Kotlin Multiplatform 中使用了一些暫時性因應措施（workaround）來協助整合 Java 生態系統外掛程式。
然而，這些因應措施從未真正解決相容性問題，且自 Gradle 8.8 發布以來，這些因應措施已不再可行。如需詳細資訊，請參閱我們的 [YouTrack 問題](https://youtrack.jetbrains.com/issue/KT-66542/Gradle-JVM-target-with-withJava-produces-a-deprecation-warning)。

雖然我們尚未確定該如何徹底解決此相容性問題，但我們承諾將繼續支援在您的 Kotlin Multiplatform 專案中進行某種形式的 Java 原始碼編譯。至少，我們將支援 Java 原始碼的編譯，並支援在多平台專案中使用 Gradle 的 [`java-base`](https://docs.gradle.org/current/javadoc/org/gradle/api/plugins/JavaBasePlugin.html) 外掛程式。

在此期間，如果您在多平台專案中看到此棄用警告，我們建議您：
1. 確認專案中是否確實需要 Gradle Java 外掛程式。如果不需要，請考慮將其移除。
2. 檢查 Gradle Java 外掛程式是否僅用於單一工作（task）。如果是，您或許可以不費吹灰之力地移除該外掛程式。例如，如果該工作使用 Gradle Java 外掛程式來建立 Javadoc JAR 檔案，您可以改為手動定義 Javadoc 工作。

否則，如果您希望在多平台專案中同時使用 Kotlin Multiplatform Gradle 外掛程式與這些 Gradle Java 外掛程式，我們建議您：

1. 在您的多平台專案中建立一個獨立的子專案。
2. 在該獨立子專案中套用 Gradle Java 外掛程式。
3. 在該獨立子專案中新增對父多平台專案的相依性。

> 該獨立子專案**不得**為多平台專案，且您只能將其用於設定對多平台專案的相依性。
>
{style="warning"}

例如，您有一個名為 `my-main-project` 的多平台專案，並且想要使用 [Application](https://docs.gradle.org/current/userguide/application_plugin.html) Gradle 外掛程式來執行 JVM 應用程式。

建立子專案（假設命名為 `subproject-A`）後，您的父專案結構應如下所示：

```text
.
├── build.gradle.kts
├── settings.gradle
├── subproject-A
    └── build.gradle.kts
    └── src
        └── Main.java
```

在子專案的 `build.gradle.kts` 檔案中，於 `plugins {}` 區塊套用 Application 外掛程式：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    id("application")
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id('application')
}
```

</tab>
</tabs>

在子專案的 `build.gradle.kts` 檔案中，新增對父多平台專案的相依性：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
dependencies {
    implementation(project(":my-main-project")) // 您的父多平台專案名稱
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
dependencies {
    implementation project(':my-main-project') // 您的父多平台專案名稱
}
```

</tab>
</tabs>

現在，您的父專案已設定完畢，可以同時與這兩個外掛程式搭配運作。

## Kotlin/Native {id="kotlin-native"}

Kotlin/Native 在垃圾收集器以及從 Swift/Objective-C 呼叫 Kotlin 掛起函式方面獲得了多項改進。

### 垃圾收集器中的並行標記 {id="concurrent-marking-in-garbage-collector"}

在 Kotlin 2.0.20 中，JetBrains 團隊在提升 Kotlin/Native 執行階段效能方面又邁出了一步。
我們為垃圾收集器（GC）新增了對並行標記（concurrent marking）的實驗性支援。

預設情況下，當 GC 在堆積中標記物件時，必須暫停應用程式執行緒。這會嚴重影響 GC 暫停時間的長短，而這對於延遲敏感型應用程式（例如使用 Compose Multiplatform 建置的 UI 應用程式）的效能至關重要。

現在，垃圾收集的標記階段可以與應用程式執行緒同時並行執行。
這將大幅縮短 GC 暫停時間，有助於提高應用程式的回應速度。

#### 如何啟用 {id="how-to-enable"}

此功能目前為[實驗性](components-stability.md#stability-levels-explained)。
若要啟用，請在您的 `gradle.properties` 檔案中設定以下選項：

```none
kotlin.native.binary.gc=cms
```

若遇到任何問題，請回報至我們的問題追蹤器 [YouTrack](https://kotl.in/issue)。

### 移除對 Bitcode 嵌入的支援 {id="support-for-bitcode-embedding-removed"}

從 Kotlin 2.0.20 開始，Kotlin/Native 編譯器不再支援 Bitcode 嵌入。
Bitcode 嵌入已在 Xcode 14 中棄用，並在 Xcode 15 中針對所有 Apple 目標正式移除。

現在，framework 設定中的 `embedBitcode` 參數，以及 `-Xembed-bitcode` 和 `-Xembed-bitcode-marker` 命令列引數皆已棄用。

如果您仍在使用較舊版本的 Xcode 但希望升級至 Kotlin 2.0.20，請在 Xcode 專案中停用 Bitcode 嵌入。

### 使用 Signpost 進行 GC 效能監控的變更 {id="changes-to-gc-performance-monitoring-with-signposts"}

Kotlin 2.0.0 實現了透過 Xcode Instruments 監控 Kotlin/Native 垃圾收集器（GC）效能的功能。Instruments 包含 Signposts 工具，可將 GC 暫停顯示為事件。
在檢查 iOS 應用程式中與 GC 相關的凍結問題時，這項功能非常實用。

該功能先前為預設啟用，但不幸的是，當應用程式與 Xcode Instruments 同時執行時，有時會導致當機崩潰。
從 Kotlin 2.0.20 開始，需要使用以下編譯器選項明確主動啟用：

```none
-Xbinary=enableSafepointSignposts=true
```

在[相關文件](native-memory-manager.md#monitor-gc-performance)中進一步了解 GC 效能分析。

### 支援在非主執行緒上從 Swift/Objective-C 呼叫 Kotlin 掛起函式 {id="ability-to-call-kotlin-suspending-functions-from-swift-objective-c-on-non-main-threads"}

先前，Kotlin/Native 有一項預設限制，僅允許在主執行緒上從 Swift 和 Objective-C 呼叫 Kotlin 掛起函式。Kotlin 2.0.20 解除了這項限制，允許您在任何執行緒上從 Swift/Objective-C 執行 Kotlin 的 `suspend` 函式。

如果您先前透過 `kotlin.native.binary.objcExportSuspendFunctionLaunchThreadRestriction=none` 二進位選項切換了非主執行緒的預設行為，現在可以將其從 `gradle.properties` 檔案中移除了。

## Kotlin/Wasm {id="kotlin-wasm"}

在 Kotlin 2.0.20 中，Kotlin/Wasm 繼續推進朝向具名匯出（named exports）的遷移，並重新調整了 `@ExperimentalWasmDsl` 註解的位置。

### 預設匯出使用方式的錯誤提示 {id="error-in-default-export-usage"}

作為朝向具名匯出遷移的一部分，先前在 JavaScript 中對 Kotlin/Wasm 匯出項使用預設匯入（default import）時，主控台會輸出警告訊息。

為了全面支援具名匯出，此警告現已升級為錯誤。如果您使用預設匯入，將會遇到以下錯誤訊息：

```text
Do not use default import. Use the corresponding named import instead.
```

此變更是向具名匯出遷移的棄用週期的一部分。以下是各階段的規劃：

* **在 2.0.0 版本中**：主控台會輸出警告訊息，說明透過預設匯出導出實體的方式已被棄用。
* **在 2.0.20 版本中**：引發錯誤，要求使用對應的具名匯入。
* **在 2.1.0 版本中**：徹底移除預設匯入的使用支援。

### ExperimentalWasmDsl 註解的新位置 {id="new-location-of-experimentalwasmdsl-annotation"}

先前，用於 WebAssembly (Wasm) 功能的 `@ExperimentalWasmDsl` 註解位於 Kotlin Gradle 外掛程式中的以下位置：

```Kotlin
org.jetbrains.kotlin.gradle.targets.js.dsl.ExperimentalWasmDsl
```

在 2.0.20 中，`@ExperimentalWasmDsl` 註解已遷移至：

```Kotlin
org.jetbrains.kotlin.gradle.ExperimentalWasmDsl
```

先前的位置現已棄用，並可能因參照未解決（unresolved references）而導致組建失敗。

若要反映 `@ExperimentalWasmDsl` 註解的新位置，請更新 Gradle 建置指令碼中的匯入陳述式。
請針對新的 `@ExperimentalWasmDsl` 位置使用明確匯入：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalWasmDsl
```

或者，從舊套件中移除此星號（*）匯入陳述式：

```kotlin
import org.jetbrains.kotlin.gradle.targets.js.dsl.*
```

## Kotlin/JS {id="kotlin-js"}

Kotlin/JS 引入了一些實驗性功能，以支援在 JavaScript 中使用靜態成員，以及從 JavaScript 建立 Kotlin 集合。

### 支援在 JavaScript 中使用 Kotlin 靜態成員 {id="support-for-using-kotlin-static-members-in-javascript"}

> 此功能為[實驗性](components-stability.md#stability-levels-explained)。隨時可能被棄用或變更。
> 建議僅用於評估目的。我們非常歡迎您在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-18891/JS-provide-a-way-to-declare-static-members-JsStatic) 上提供回饋。
>
{style="warning"}

從 Kotlin 2.0.20 開始，您可以使用 `@JsStatic` 註解。其運作方式類似於 [@JvmStatic](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-static/)，可指示編譯器為目標宣告產生額外的 static 方法。這有助於您直接在 JavaScript 中使用來自 Kotlin 程式碼的靜態成員。

您可以在具名物件（named objects）中定義的函式上使用 `@JsStatic` 註解，也可以在類別和介面內部宣告的伴隨物件（companion objects）中使用。編譯器會同時產生該物件的 static 方法以及該物件本身的實例方法。例如：

```kotlin
class C {
    companion object {
        @JsStatic
        fun callStatic() {}
        fun callNonStatic() {}
    }
}
```

現在，`callStatic()` 在 JavaScript 中是 static 的，而 `callNonStatic()` 則不是：

```javascript
C.callStatic();              // 有效，存取靜態函式
C.callNonStatic();           // 錯誤，在產生的 JavaScript 中不是靜態函式
C.Companion.callStatic();    // 實例方法依然保留
C.Companion.callNonStatic(); // 唯一可行的呼叫方式
```

您也可以將 `@JsStatic` 註解套用至物件或伴隨物件的屬性上，使其 getter 和 setter 方法成為該物件或包含伴隨物件之類別中的靜態成員。

### 支援從 JavaScript 建立 Kotlin 集合 {id="ability-to-create-kotlin-collections-from-javascript"}

> 此功能為[實驗性](components-stability.md#stability-levels-explained)。隨時可能被棄用或變更。
> 建議僅用於評估目的。我們非常歡迎您在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-69133/Kotlin-JS-Add-support-for-collection-instantiation-in-JavaScript). 上提供回饋。
>
{style="warning"}

Kotlin 2.0.0 引入了將 Kotlin 集合匯出至 JavaScript（與 TypeScript）的功能。現在，JetBrains 團隊正進一步改善集合的互通性。從 Kotlin 2.0.20 開始，您可以直接從 JavaScript/TypeScript 端建立 Kotlin 集合。

您可以從 JavaScript 建立 Kotlin 集合，並將它們作為引數傳遞給匯出的建構函式或函式。只要您在匯出的宣告中提及了某個集合，Kotlin 就會為該集合產生一個可在 JavaScript/TypeScript 中使用的工廠。

請參考以下匯出的函式：

```kotlin
// Kotlin
@JsExport
fun consumeMutableMap(map: MutableMap<String, Int>)
```

由於其中涉及 `MutableMap` 集合，Kotlin 會產生一個包含可從 JavaScript/TypeScript 呼叫之工廠方法的物件。
接著，該工廠方法會從 JavaScript 的 `Map` 建立一個 `MutableMap`：

```javascript
// JavaScript
import { consumeMutableMap } from "an-awesome-kotlin-module"
import { KtMutableMap } from "an-awesome-kotlin-module/kotlin-kotlin-stdlib"

consumeMutableMap(
    KtMutableMap.fromJsMap(new Map([["First", 1], ["Second", 2]]))
)
```

此功能適用於 `Set`、`Map` 和 `List` Kotlin 集合型別及其可變（mutable）對應項。

## Gradle {id="gradle"}

Kotlin 2.0.20 完全相容於 Gradle 6.8.3 到 8.6 版本。同時也支援 Gradle 8.7 和 8.8，但只有一個例外：如果您使用 Kotlin Multiplatform Gradle 外掛程式，可能會在多平台專案中呼叫 JVM 目標的 `withJava()` 函式時看到棄用警告。我們計畫盡快修復此問題。

如需詳細資訊，請參閱 [YouTrack](https://youtrack.jetbrains.com/issue/KT-66542/Gradle-JVM-target-with-withJava-produces-a-deprecation-warning) 上的問題回報。

您也可以使用最高至最新釋出版本的 Gradle，但若這麼做，請注意可能會遇到棄用警告，或者某些 Gradle 新功能可能無法正常運作。

此版本帶來了多項變更，例如開始針對基於 JVM 歷程記錄檔案的舊增量編譯方法進行棄用流程，以及提供在專案之間共用 JVM 產物的新方法。

### 棄用基於 JVM 歷程記錄檔案的增量編譯 {id="deprecated-incremental-compilation-based-on-jvm-history-files"}

在 Kotlin 2.0.20 中，基於 JVM 歷程記錄檔案的增量編譯方法已被棄用，改為推薦自 Kotlin 1.8.20 起預設啟用的新增量編譯方法。

基於 JVM 歷程記錄檔案的增量編譯方法存在一些限制，例如無法與 [Gradle 的建置快取](https://docs.gradle.org/current/userguide/build_cache.html)協同運作，且不支援編譯迴避（compilation avoidance）。
相較之下，新的增量編譯方法克服了這些限制，並自推出以來表現優異。

鑑於過去兩個主要的 Kotlin 版本已預設使用新增量編譯方法，`kotlin.incremental.useClasspathSnapshot` Gradle 屬性已在 Kotlin 2.0.20 中棄用。
因此，如果您使用它來退出（opt out），將會看到棄用警告。

### 以類別檔案形式在專案間共用 JVM 產物的選項 {id="option-to-share-jvm-artifacts-between-projects-as-class-files"}

> 此功能為[實驗性](components-stability.md#stability-levels-explained)。
> 隨時可能被棄用或變更。建議僅用於評估目的。
> 我們非常歡迎您在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-61861/Gradle-Kotlin-compilations-depend-on-packed-artifacts) 上提供回饋。
> 此功能需要主動啟用（opt-in，詳見下方說明）。
>
{style="warning"}

在 Kotlin 2.0.20 中，我們引入了一種新方法，改變了 Kotlin/JVM 編譯輸出（例如 JAR 檔案）在專案之間的共用方式。透過此方法，Gradle 的 `apiElements` 組態現在擁有一個次要變體（secondary variant），可提供對包含已編譯 `.class` 檔案之目錄的存取權。設定完成後，您的專案在編譯期間會使用此目錄，而非請求壓縮的 JAR 產物。這減少了壓縮與解壓縮 JAR 檔案的次數，特別是在增量建置時效果顯著。

我們的測試顯示，這種新方法可以提升 Linux 和 macOS 主機上的建置效能。
然而，在 Windows 主機上，由於 Windows 處理檔案 I/O 操作的方式，我們發現效能有所下降。

若要試用此新方法，請在您的 `gradle.properties` 檔案中新增以下屬性：

```none
kotlin.jvm.addClassesVariant=true
```

預設情況下，此屬性設定為 `false`，Gradle 中的 `apiElements` 變體會請求壓縮的 JAR 產物。

> Gradle 有一個相關屬性，您可以在純 Java 專案中使用它，在編譯期間**僅**公開壓縮的 JAR 產物，而非包含已編譯 `.class` 檔案的目錄：
>
> ```none
> org.gradle.java.compile-classpath-packaging=true
> ```
>
> 如需有關此屬性及其用途的更多資訊，
> 請參閱 Gradle 文件中關於[龐大多專案在 Windows 上的建置效能顯著下降](https://docs.gradle.org/current/userguide/java_library_plugin.html#sub:java_library_known_issues_windows_performance)的說明。
>
{style="note"}

我們非常歡迎您對這項新方法提供回饋。您在使用時是否有注意到效能提升？
歡迎在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-61861/Gradle-Kotlin-compilations-depend-on-packed-artifacts) 上發表留言讓我們知道。

### 統整 Kotlin Gradle 外掛程式與 java-test-fixtures 外掛程式的相依性行為 {id="aligned-dependency-behavior-of-kotlin-gradle-plugin-with-java-test-fixtures-plugin"}

在 Kotlin 2.0.20 之前，如果您在專案中使用了 [`java-test-fixtures` 外掛程式](https://docs.gradle.org/current/userguide/java_testing.html#sec:java_test_fixtures)，Gradle 與 Kotlin Gradle 外掛程式在相依性的傳播方式上存在差異。 

Kotlin Gradle 外掛程式會傳播相依性：

* 從 `java-test-fixtures` 外掛程式的 `implementation` 和 `api` 相依性型別傳播至 `test` 原始碼集的編譯類別路徑（classpath）。
* 從主要原始碼集的 `implementation` 和 `api` 相依性型別傳播至 `java-test-fixtures` 外掛程式原始碼集的編譯類別路徑。 

然而，Gradle 僅傳播 `api` 相依性型別中的相依性。

這種行為差異導致某些專案在類別路徑中多次找到資源檔案。 

從 Kotlin 2.0.20 開始，Kotlin Gradle 外掛程式的行為已與 Gradle 的 `java-test-fixtures` 外掛程式保持一致，因此該外掛程式或其他 Gradle 外掛程式不再會發生此問題。

由於此項變更，`test` 和 `testFixtures` 原始碼集中的某些相依性可能不再可供存取。
如果發生這種情況，請將相依性宣告型別從 `implementation` 改為 `api`，或在受影響的原始碼集上新增相依性宣告。

### 為編譯工作缺少產物相依性的罕見情況新增工作相依性 {id="added-task-dependency-for-rare-cases-when-the-compile-task-lacks-one-on-an-artifact"}

在 2.0.20 之前，我們發現在某些情境下，編譯工作缺少了對其產物輸入之一的工作相依性（task dependency）。這意味著依賴該產物的編譯工作結果是不穩定的，因為有時產物及時產生了，但有時卻沒有。

為了修復此問題，Kotlin Gradle 外掛程式現在會在這些情境下自動新增所需的工作相依性。

在極少數情況下，我們發現這種新行為可能會導致循環相依性錯誤。
例如，如果您有多個編譯任務，其中一個編譯任務可以看到另一個任務的所有內部宣告，且產生的產物依賴於這兩個編譯工作的輸出，您可能會看到類似以下的錯誤：

```none
FAILURE: Build failed with an exception.

What went wrong:
Circular dependency between the following tasks:
:lib:compileKotlinJvm
--- :lib:jvmJar
     \--- :lib:compileKotlinJvm (*)
(*) - details omitted (listed previously)
```

為了解決此循環相依性錯誤，我們新增了一個 Gradle 屬性：`archivesTaskOutputAsFriendModule`。

預設情況下，此屬性設定為 `true` 以追蹤工作相依性。若要停用在編譯工作中使用該產物（從而不需要工作相依性），請在您的 `gradle.properties` 檔案中新增以下內容：

```kotlin
kotlin.build.archivesTaskOutputAsFriendModule=false
```

如需詳細資訊，請參閱 [YouTrack](https://youtrack.jetbrains.com/issue/KT-69330) 上的問題回報。

## Compose 編譯器 {id="compose-compiler"}

在 Kotlin 2.0.20 中，Compose 編譯器獲得了幾項改進。

### 修復 2.0.0 引入的不必要重組（recomposition）問題 {id="fix-for-the-unnecessary-recompositions-issue-introduced-in-2-0-0"}

Compose 編譯器 2.0.0 存在一個問題：在具有非 JVM 目標的多平台專案中，它有時會錯誤推論型別的穩定性。這可能會導致不必要（甚至無休止）的重組。我們強烈建議將為 Kotlin 2.0.0 建置的 Compose 應用程式更新至 2.0.10 或更新版本。

如果您的應用程式是使用 Compose 編譯器 2.0.10 或更新版本建置的，但使用了以 2.0.0 版本建置的相依項，這些舊的相依項可能仍會導致重組問題。
為防止這種情況，請將相依項更新為使用與應用程式相同之 Compose 編譯器版本建置的版本。

### 設定編譯器選項的新方式 {id="new-way-to-configure-compiler-options"}

我們引入了一種新的選項設定機制，以避免頂層參數頻繁變動的問題。
對 Compose 編譯器團隊而言，透過在 `composeCompiler {}` 區塊中建立或移除頂層項目來測試功能相對困難。
因此，諸如強跳過模式（strong skipping mode）和非跳過群組最佳化（non-skipping group optimizations）等選項現在透過 `featureFlags` 屬性來啟用。
此屬性將用於測試新的 Compose 編譯器選項，這些選項最終將成為預設值。

此變更也已套用至 Compose 編譯器 Gradle 外掛程式。今後若要設定特性旗標（feature flags），請使用以下語法（此程式碼將反轉所有預設值）：

```kotlin
composeCompiler {
    featureFlags = setOf(
        ComposeFeatureFlag.IntrinsicRemember.disabled(),
        ComposeFeatureFlag.OptimizeNonSkippingGroups,
        ComposeFeatureFlag.StrongSkipping.disabled()
    )
}
```

或者，如果您直接設定 Compose 編譯器，請使用以下語法：

```text
-P plugin:androidx.compose.compiler.plugins.kotlin:featureFlag=IntrinsicRemember
```

因此，`enableIntrinsicRemember`、`enableNonSkippingGroupOptimization` 以及 `enableStrongSkippingMode` 屬性皆已棄用。

我們非常歡迎您在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-68651/Compose-provide-a-single-place-in-extension-to-configure-all-compose-flags) 上針對此新方法提供任何回饋。

### 強跳過模式預設啟用 {id="strong-skipping-mode-enabled-by-default"}

Compose 編譯器的強跳過模式（Strong skipping mode）現已預設啟用。

強跳過模式是一個 Compose 編譯器設定選項，它改變了哪些 composable 函式可以被跳過的規則。
啟用強跳過模式後，具有不穩定參數的 composable 現在也可以被跳過。
強跳過模式還會自動記憶（remember）composable 函式中使用的 Lambda 運算式，因此您不再需要使用 `remember` 包裝 Lambda 來避免重組。

如需更多詳細資訊，請參閱[強跳過模式文件](https://developer.android.com/develop/ui/compose/performance/stability/strongskipping)。

### 組合追蹤標記預設啟用 {id="composition-trace-markers-enabled-by-default"}

Compose 編譯器 Gradle 外掛程式中的 `includeTraceMarkers` 選項現在預設設定為 `true`，以符合編譯器外掛程式中的預設值。這使您能夠在 Android Studio 系統追蹤分析器（system trace profiler）中查看 composable 函式。有關組合追蹤（composition tracing）的詳細資訊，請參閱這篇 [Android 開發者部落格文章](https://medium.com/androiddevelopers/jetpack-compose-composition-tracing-9ec2b3aea535)。

### 非跳過群組最佳化 {id="non-skipping-group-optimizations"}

此版本包含一個新的編譯器選項：啟用後，不可跳過且不可重新啟動的 composable 函式將不再在 composable 主體周圍產生群組。這減少了記憶體配置，從而提升了效能。
此選項為實驗性質且預設停用，但可以透過特性旗標 `OptimizeNonSkippingGroups` 啟用，如[上文](#new-way-to-configure-compiler-options)所示。

此特性旗標現已準備好接受更廣泛的測試。啟用此功能時發現的任何問題都可以在 [Google 問題追蹤器](https://goo.gle/compose-feedback)上提交。

### 抽象 composable 函式支援預設參數 {id="support-for-default-parameters-in-abstract-composable-functions"}

您現在可以為抽象 composable 函式新增預設參數。

先前，即便這是合法的 Kotlin 程式碼，Compose 編譯器在嘗試進行此操作時仍會回報錯誤。
我們現在已在 Compose 編譯器中新增了對此特性的支援，並且該限制已被移除。
這對於包含預設 `Modifier` 值特別有用：

```kotlin
abstract class Composables {
    @Composable
    abstract fun Composable(modifier: Modifier = Modifier)
}
```

在 2.0.20 中，open 的 composable 函式的預設參數仍受限制。這項限制將在未來版本中解決。

## 標準函式庫 {id="standard-library"}

標準函式庫現在支援通用唯一識別碼（UUID）作為實驗性功能，並包含對 Base64 解碼的一些變更。

### 通用 Kotlin 標準函式庫支援 UUID {id="support-for-uuids-in-the-common-kotlin-standard-library"}

> 此功能為[實驗性](components-stability.md#stability-levels-explained)。
> 若要主動啟用，請使用 `@ExperimentalUuidApi` 註解或編譯器選項 `-opt-in=kotlin.uuid.ExperimentalUuidApi`。
>
{style="warning"}

Kotlin 2.0.20 在通用 Kotlin 標準函式庫中引入了一個用於表示 [UUID（通用唯一識別碼，universally unique identifiers）](https://en.wikipedia.org/wiki/Universally_unique_identifier)的類別，以解決唯一標識項目的挑戰。

此外，該功能還為以下 UUID 相關操作提供了 API：

* 產生 UUID。
* 從字串表示法剖析 UUID 以及將其格式化為字串。
* 從指定的 128 位元值建立 UUID。
* 存取 UUID 的 128 位元。

以下程式碼範例展示了這些操作：

```kotlin
// 建構用於建立 UUID 的位元組陣列
val byteArray = byteArrayOf(
    0x55, 0x0E, 0x84.toByte(), 0x00, 0xE2.toByte(), 0x9B.toByte(), 0x41, 0xD4.toByte(),
    0xA7.toByte(), 0x16, 0x44, 0x66, 0x55, 0x44, 0x00, 0x00
)

val uuid1 = Uuid.fromByteArray(byteArray)
val uuid2 = Uuid.fromULongs(0x550E8400E29B41D4uL, 0xA716446655440000uL)
val uuid3 = Uuid.parse("550e8400-e29b-41d4-a716-446655440000")

println(uuid1)
// 550e8400-e29b-41d4-a716-446655440000
println(uuid1 == uuid2)
// true
println(uuid2 == uuid3)
// true

// 存取 UUID 位元
val version = uuid1.toLongs { mostSignificantBits, _ ->
    ((mostSignificantBits shr 12) and 0xF).toInt()
}
println(version)
// 4

// 產生隨機 UUID
val randomUuid = Uuid.random()

println(uuid1 == randomUuid)
// false
```

為了維持與使用 `java.util.UUID` 的 API 的相容性，Kotlin/JVM 中提供了兩個擴充函式，用於在 `java.util.UUID` 和 `kotlin.uuid.Uuid` 之間進行轉換：`.toJavaUuid()` 和 `.toKotlinUuid()`。例如：

```kotlin
val kotlinUuid = Uuid.parseHex("550e8400e29b41d4a716446655440000")
// 將 Kotlin UUID 轉換為 java.util.UUID
val javaUuid = kotlinUuid.toJavaUuid()

val javaUuid = java.util.UUID.fromString("550e8400-e29b-41d4-a716-446655440000")
// 將 Java UUID 轉換為 kotlin.uuid.Uuid
val kotlinUuid = javaUuid.toKotlinUuid()
```

此功能和提供的 API 允許跨多個平台共用程式碼，進而簡化多平台軟體開發。在難以產生唯一識別碼的環境中，UUID 也是理想的選擇。

涉及 UUID 的一些使用案例範例包括：

* 為資料庫記錄指派唯一 ID。
* 產生 Web 工作階段識別碼。
* 任何需要唯一識別或追蹤的場景。

### HexFormat 支援 minLength {id="support-for-minlength-in-hexformat"}

> [`HexFormat`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/-hex-format/) 類別及其屬性為[實驗性](components-stability.md#stability-levels-explained)。
> 若要主動啟用，請使用 `@OptIn(ExperimentalStdlibApi::class)` 註解或編譯器選項 `-opt-in=kotlin.ExperimentalStdlibApi`。
>
{style="warning"}

Kotlin 2.0.20 在 [`NumberHexFormat`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/-hex-format/-number-hex-format/) 類別中新增了 `minLength` 屬性，可透過 [`HexFormat.number`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.text/-hex-format/number.html) 存取。
此屬性可讓您指定數值之十六進位表示法的最小位數，支援以前導零填補以滿足所需長度。此外，還可以使用 `removeLeadingZeros` 屬性修剪前導零：

```kotlin
fun main() {
    println(93.toHexString(HexFormat {
        number.minLength = 4
        number.removeLeadingZeros = true
    }))
    // "005d"
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.0" id="kotlin-2-0-20-minlength-hexformat" validate="false"}

`minLength` 屬性不會影響剖析。但是，剖析現在允許十六進位字串的位數超過該型別的寬度（前提是多餘的前導位數皆為零）。

### Base64 解碼器行為的變更 {id="changes-to-the-base64-s-decoder-behavior"}

> [`Base64` 類別](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.io.encoding/-base64/)及其相關功能為[實驗性](components-stability.md#stability-levels-explained)。
> 若要主動啟用，請使用 `@OptIn(ExperimentalEncodingApi::class)` 註解或編譯器選項 `-opt-in=kotlin.io.encoding.ExperimentalEncodingApi`。
>
{style="warning"}

Kotlin 2.0.20 對 Base64 解碼器的行為進行了兩項變更：

* [Base64 解碼器現在要求具備填補（padding）](#the-base64-decoder-now-requires-padding)
* [新增了用於設定填補的 `withPadding` 函式](#withpadding-function-for-padding-configuration)

#### Base64 解碼器現在要求具備填補 {id="the-base64-decoder-now-requires-padding"}

Base64 編碼器現在預設會新增填補，且解碼器在解碼時會要求具備填補，並禁止非零的填補位元。

#### 用於設定填補的 withPadding 函式 {id="withpadding-function-for-padding-configuration"}

引入了新的 `.withPadding()` 函式，供使用者控制 Base64 編碼與解碼的填補行為：

```kotlin
val base64 = Base64.UrlSafe.withPadding(Base64.PaddingOption.ABSENT_OPTIONAL)
```

此函式允許建立具有不同填補選項的 `Base64` 執行個體：

| `PaddingOption`    | 編碼時 (On encode) | 解碼時 (On decode)   |
|--------------------|-------------------|----------------------|
| `PRESENT`          | 新增填補           | 要求必須有填補        |
| `ABSENT`           | 省略填補           | 不允許有填補          |
| `PRESENT_OPTIONAL` | 新增填補           | 填補可有可無（選用）  |
| `ABSENT_OPTIONAL`  | 省略填補           | 填補可有可無（選用）  |

您可以建立具有不同填補選項的 `Base64` 執行個體，並使用它們來編碼和解碼資料：

```kotlin
import kotlin.io.encoding.Base64
import kotlin.io.encoding.ExperimentalEncodingApi

@OptIn(ExperimentalEncodingApi::class)
fun main() {
    // 待編碼的範例資料
    val data = "fooba".toByteArray()

    // 建立具有 URL 安全字元表與 PRESENT 填補的 Base64 執行個體
    val base64Present = Base64.UrlSafe.withPadding(Base64.PaddingOption.PRESENT)
    val encodedDataPresent = base64Present.encode(data)
    println("Encoded data with PRESENT padding: $encodedDataPresent")
    // Encoded data with PRESENT padding: Zm9vYmE=

    // 建立具有 URL 安全字元表與 ABSENT 填補的 Base64 執行個體
    val base64Absent = Base64.UrlSafe.withPadding(Base64.PaddingOption.ABSENT)
    val encodedDataAbsent = base64Absent.encode(data)
    println("Encoded data with ABSENT padding: $encodedDataAbsent")
    // Encoded data with ABSENT padding: Zm9vYmE

    // 將資料解碼還原
    val decodedDataPresent = base64Present.decode(encodedDataPresent)
    println("Decoded data with PRESENT padding: ${String(decodedDataPresent)}")
    // Decoded data with PRESENT padding: fooba

    val decodedDataAbsent = base64Absent.decode(encodedDataAbsent)
    println("Decoded data with ABSENT padding: ${String(decodedDataAbsent)}")
    // Decoded data with ABSENT padding: fooba
}
```
{kotlin-runnable="true" kotlin-min-compiler-version="2.0" id="kotlin-2-0-20-base64-decoder" validate="false"}

## 文件更新 {id="documentation-updates"}

Kotlin 文件進行了幾項重大修訂：

* 改進了[標準輸入頁面](standard-input.md) - 了解如何使用 Java Scanner 與 `readln()`。
* 改進了 [K2 編譯器遷移指南](k2-compiler-migration-guide.md) - 了解效能改善、與 Kotlin 程式庫的相容性，以及如何處理自訂編譯器外掛程式。
* 改進了[例外狀況頁面](exceptions.md) - 了解例外狀況，以及如何擲出和捕捉它們。
* 改進了[在 JVM 中使用 JUnit 測試程式碼教學](jvm-test-using-junit.md) - 了解如何使用 JUnit 建立測試。
* 改進了[與 Swift/Objective-C 互通性頁面](native-objc-interop.md) - 了解如何在 Swift/Objective-C 程式碼中使用 Kotlin 宣告，以及在 Kotlin 程式碼中使用 Objective-C 宣告。
* 改進了 [Swift 套件匯出設定頁面](https://kotlinlang.org/docs/multiplatform/multiplatform-spm-export.html) - 了解如何設定可被 Swift 套件管理工具相依項取用的 Kotlin/Native 輸出。

## 安裝 Kotlin 2.0.20 {id="install-kotlin-2-0-20"}

從 IntelliJ IDEA 2023.3 和 Android Studio Iguana (2023.2.1) Canary 15 開始，Kotlin 外掛程式作為隨附外掛程式隨 IDE 一起發行。這表示您無法再從 JetBrains Marketplace 安裝該外掛程式。

若要更新至新的 Kotlin 版本，請在建置指令碼中[將 Kotlin 版本變更](releases.md#update-to-a-new-kotlin-version)為 2.0.20 即可。