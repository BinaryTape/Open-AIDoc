[//]: # (title: Kotlin 組建的穩定性)

<web-summary>了解 Experimental、Alpha、Beta 和 Stable 在 Kotlin 中的含義，並查看編譯器、程式庫和建置工具的穩定性。</web-summary>

Kotlin 語言與工具集被劃分為許多組建，例如針對 JVM、JS 與 Native 目標的編譯器、標準函式庫、各種附帶工具等。
其中許多組建已正式作為 **Stable** 發布，這代表它們依循[「舒適更新」與「保持語言現代化」的原則](kotlin-evolution-principles.md)，以向後相容的方式持續演進。

遵循「回饋循環」原則，我們會儘早發布許多內容供社群試用，因此有些組建尚未作為 **Stable** 發布。
其中一些處於非常早期的階段，另一些則更為成熟。
我們會根據每個組建演進的速度，以及使用者採用時所承擔的風險程度，將其標記為 **Experimental**、**Alpha** 或 **Beta**。

## 穩定性層級說明 {id="stability-levels-explained"}

以下是這些穩定性層級及其含義的快速指南：

**Experimental** 代表「僅在玩具專案中試用」：
* 我們僅在測試某個想法及其可行性。我們希望部分使用者能試用並分享他們的回饋。
  其範圍極小，且該功能隨時可能變更或消失。我們不保證其穩定性或相容性。

**Alpha** 代表「我們正在測試這是否應該達到正式生產環境就緒」：
* 我們打算將其轉化為正式產品，並且正在驗證其使用者價值與市場契合度，以形塑其最終樣貌。
  功能集仍不完整，預期會出現破壞性變更 (Breaking changes)。如果假設不成立，我們可能會進行大幅變更或停止該功能。

**Beta** 代表「你可以使用它，我們將竭盡所能為你減少移轉問題」：
* 它幾乎已完成，此時使用者回饋尤為重要。
* 不過，它尚未 100% 完工，因此仍可能發生變更（包括基於你自身回饋所做的變更）。
* 請提前留意棄用警告，以獲得最佳的更新體驗。

我們統稱 _Experimental_、_Alpha_ 和 _Beta_ 為 **pre-stable**（預先穩定）層級。

<a name="stable"/>

**Stable** 代表「即使在最保守的場景下也可以使用」：
* 它已經完成。我們將遵循嚴格的[向後相容性規則](https://kotlinfoundation.org/language-committee-guidelines/)來對其進行演進。

請注意，穩定性層級並不能說明某個組建多久之後會作為 Stable 發布。同樣地，它們也不代表該組建在發布前會有多大程度的變更。它們僅說明組建變更的速度，以及使用者承受更新問題風險的程度。

## Kotlin 組建的 GitHub 徽章 {id="github-badges-for-kotlin-components"}

[Kotlin GitHub 組織](https://github.com/Kotlin)代管了各種與 Kotlin 相關的專案。
其中一些是我們全職開發的，另一些則是附隨專案。

每個 Kotlin 專案都有兩個描述其穩定性與支援狀態的 GitHub 徽章：

* **穩定性 (Stability)** 狀態。這顯示各專案的演進速度，以及使用者在採用時承擔的風險程度。
  穩定性狀態完全對應於 [Kotlin 語言功能及其組建的穩定性層級](#stability-levels-explained)：
    * ![Experimental stability level](https://kotl.in/badges/experimental.svg){type="joined"} 代表 **Experimental**
    * ![Alpha stability level](https://kotl.in/badges/alpha.svg){type="joined"} 代表 **Alpha**
    * ![Beta stability level](https://kotl.in/badges/beta.svg){type="joined"} 代表 **Beta**
    * ![Stable stability level](https://kotl.in/badges/stable.svg){type="joined"} 代表 **Stable**

* **支援 (Support)** 狀態。這代表我們對維護專案及協助使用者解決問題的承諾。
  支援層級適用於所有 JetBrains 產品。  
  [詳細資訊請參閱 JetBrains 開源文件](https://github.com/JetBrains#jetbrains-on-github)。

## 子組建的穩定性 {id="stability-of-subcomponents"}

一個穩定的組建可能包含實驗性的子組建，例如：
* 穩定的編譯器可能具有實驗性功能；
* 穩定的 API 可能包含實驗性的類別或函式；
* 穩定的命令列工具可能具有實驗性選項。

我們確保會精確記錄哪些子組建不是 **Stable**。
我們也會在可行時竭力警告使用者，並要求明確啟用（opt-in），以避免意外使用未作為穩定版發布的功能。

## Kotlin 組建當前的穩定性 {id="current-stability-of-kotlin-components"}

> 預設情況下，所有新組建均為 Experimental 狀態。
>
{style="note"}

### Kotlin 編譯器 {id="kotlin-compiler"}

| **組建**                                                             | **狀態** | **自該版本起的狀態** | **備註** |
|---------------------------------------------------------------------|------------|--------------------------|--------------|
| Kotlin/JVM                                                          | Stable     | 1.0.0                    |              |
| Kotlin/Native                                                       | Stable     | 1.9.0                    |              |
| Kotlin/JS                                                           | Stable     | 1.3.0                    |              |
| Kotlin/Wasm                                                         | Stable     | 2.5.0                    |              |
| [Analysis API](https://kotlin.github.io/analysis-api/index_md.html) | Stable     |                          |              |

### 核心編譯器外掛程式 {id="core-compiler-plugins"}

| **組建**                                          | **狀態**       | **自該版本起的狀態** | **備註** |
|--------------------------------------------------|--------------|--------------------------|--------------|
| [All-open](all-open-plugin.md)                   | Stable       | 1.3.0                    |              |
| [No-arg](no-arg-plugin.md)                       | Stable       | 1.3.0                    |              |
| [SAM-with-receiver](sam-with-receiver-plugin.md) | Stable       | 1.3.0                    |              |
| [kapt](kapt.md)                                  | Stable       | 1.3.0                    |              |
| [Lombok](lombok.md)                              | Alpha        | 2.3.20                   |              |
| [Power-assert](power-assert.md)                  | Experimental | 2.0.0                    |              |

### Kotlin 程式庫 {id="kotlin-libraries"}

| **組建**                       | **狀態** | **自該版本起的狀態** | **備註** |
|-------------------------------|------------|--------------------------|--------------|
| kotlin-stdlib (JVM)           | Stable     | 1.0.0                    |              |
| kotlinx-coroutines            | Stable     | 1.3.0                    |              |
| kotlinx-serialization         | Stable     | 1.0.0                    |              |
| kotlin-metadata-jvm           | Stable     | 2.0.0                    |              |
| kotlin-reflect (JVM)          | Beta       | 1.0.0                    |              |
| kotlinx-datetime              | Alpha      | 0.2.0                    |              |
| kotlinx-io                    | Alpha      | 0.2.0                    |              |
| kotlinx-collections-immutable | Alpha      | 0.3.5                    |              |

### Kotlin Multiplatform {id="kotlin-multiplatform"}

| **組建**                         | **狀態** | **自該版本起的狀態** | **備註**                                                                                                                               |
|---------------------------------|------------|--------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| Kotlin Multiplatform            | Stable     | 1.9.20                   |                                                                                                                                      |
| Kotlin Multiplatform IDE plugin | Stable     | 0.9                      | [獨立於語言進行版本控制](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-plugin-releases.html)                     |

### Kotlin/Native {id="kotlin-native"}

| **組建**                                      | **狀態** | **自該版本起的狀態** | **備註**                                                                                                                         |
|----------------------------------------------|------------|--------------------------|-------------------------------------------------------------------------------------------------------------------------------|
| Kotlin/Native Runtime                        | Stable     | 1.9.20                   |                                                                                                                               |
| Kotlin/Native interop with C and Objective-C | Beta       | 1.3.0                    | [C 與 Objective-C 程式庫匯入的穩定性](native-lib-import-stability.md#stability-of-c-and-objective-c-library-import)                 |
| klib binaries                                | Stable     | 1.9.20                   | 不包含 cinterop klib，請參見下方說明                                                                                             |
| cinterop klib binaries                       | Beta       | 1.3.0                    | [C 與 Objective-C 程式庫匯入的穩定性](native-lib-import-stability.md#stability-of-c-and-objective-c-library-import)                 |
| CocoaPods integration                        | Stable     | 1.9.20                   |                                                                                                                               |
| Swift export                                 | Beta       | 2.5.0                    |                                                                                                                               |

有關不同目標支援層級的詳細資訊，請參閱 [](native-target-support.md)。

### 建置工具 {id="build-tools"}

| **組建**                                             | **狀態** | **自該版本起的狀態** | **備註**                                                                                                                                                            |
|-----------------------------------------------------|------------|--------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| [Kotlin Gradle plugin](gradle-configure-project.md) | Stable     | 1.1.1                    | [Kotlin Multiplatform Gradle 外掛程式](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#id-and-version) 自 Kotlin 1.9.20 起為穩定版。 |
| [Kotlin Maven plugin](maven-configure-project.md)   | Stable     | 1.0.0                    |                                                                                                                                                                   |

### 建置工具 API (BTA) {id="build-tools-api-bta"}

| **組建**      | **狀態** | **自該版本起的狀態** | **備註** |
|---------------|------------|--------------------------|--------------|
| BTA for JVM   | Beta       | 2.4.20                   |              |
| BTA for JS    | Alpha      | 2.4.20                   |              |
| BTA for Wasm  | Alpha      | 2.4.20                   |              |

> 建置工具 API 目前不支援 Kotlin/Native。
> 
{style="note"}

### 語言工具 {id="language-tools"}

| **組建**                               | **狀態**   | **自該版本起的狀態** | **備註**                                         |
|---------------------------------------|--------------|--------------------------|------------------------------------------------|
| Scripting syntax and semantics        | Alpha        | 1.2.0                    |                                                |
| Scripting embedding and extension API | Beta         | 1.5.0                    |                                                |
| Scripting IDE support                 | Beta         |                          | 自 IntelliJ IDEA 2023.1 及更新版本起提供支援      |
| CLI scripting                         | Alpha        | 1.2.0                    |                                                |

## 語言功能與設計提案 {id="language-features-and-design-proposals"}

有關語言功能與新設計提案，請參閱 [](kotlin-language-features-and-proposals.md)。