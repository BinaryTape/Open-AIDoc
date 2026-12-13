[//]: # (title: Kotlin 2.2.x 相容性指南)

_[保持語言現代化 (Keeping the Language Modern)](kotlin-evolution-principles.md)_ 與 _[舒適地更新 (Comfortable Updates)](kotlin-evolution-principles.md)_ 是 Kotlin 語言設計的核心原則。前者主張阻礙語言演進的結構應當被移除；後者則強調在移除之前必須充分溝通，以確保程式碼遷移盡可能順暢。

雖然大多數的語言變更已透過其他管道發布（例如更新變更記錄或編譯器警告），本文件將其彙整總結，為從 Kotlin 2.1 遷移至 Kotlin 2.2 提供完整的參考指南。

## 基本術語 {id="basic-terms"}

在本文件中，我們介紹了幾種相容性類型：

- _source (原始碼)_：原始碼不相容變更會使過去能正常編譯（沒有錯誤或警告）的程式碼無法再編譯
- _binary (二進制)_：若互換兩個二進制產物不會導致載入或連結錯誤，則稱它們為二進制相容
- _behavioral (行為)_：若相同的程式在套用變更前後表現出不同的行為，則稱該變更為行為不相容

請記住，這些定義僅適用於純 Kotlin。從其他語言（例如 Java）視角來看 Kotlin 程式碼的相容性，不在本文件的討論範圍之內。

## 語言 {id="language"}

### 在 `-language-version` 中停止對 1.6 和 1.7 的支援 {id="drop-support-in-language-version-for-1-6-and-1-7"}

> **Issue**: [KT-71793](https://youtrack.jetbrains.com/issue/KT-71793)
>
> **Component**: 編譯器
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: 從 Kotlin 2.2 開始，編譯器不再支援 [`-language-version=1.6`](compiler-reference.md#language-version-version) 或 `-language-version=1.7`。
> 這意味著不再支援早於 1.8 的語言功能集。然而，語言本身仍與 Kotlin 1.0 完全回溯相容。
>
> **Deprecation cycle**:
>
> - 2.1.0：使用 `-language-version` 指定版本 1.6 和 1.7 時回報警告
> - 2.2.0：使用 `-language-version` 指定版本 1.8 和 1.9 時回報警告；將版本 1.6 和 1.7 的警告提升為錯誤

### 預設對帶有註解的 Lambda 啟用 invokedynamic {id="enable-invokedynamic-for-annotated-lambdas-by-default"}

> **Issue**: [KTLC-278](https://youtrack.jetbrains.com/issue/KTLC-278)
>
> **Component**: 核心語言
>
> **Incompatible change type**: 行為
>
> **Short summary**: 帶有註解的 Lambda 現在預設透過 `LambdaMetafactory` 使用 `invokedynamic`，使其行為與 Java Lambda 保持一致。
> 這會影響依賴從產生的 Lambda 類別中擷取註解的反射程式碼。
> 若要還原至舊有行為，請使用 `-Xindy-allow-annotated-lambdas=false` 編譯器選項。
>
> **Deprecation cycle**:
>
> - 2.2.0：預設對帶有註解的 Lambda 啟用 `invokedynamic`

### K2 中禁止在展開型別包含型別差異的型別別名上呼叫建構函式與繼承 {id="prohibit-constructor-call-and-inheritance-on-type-aliases-with-variance-in-expanded-types-in-k2"}

> **Issue**: [KTLC-4](https://youtrack.jetbrains.com/issue/KTLC-4)
>
> **Component**: 核心語言
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: K2 編譯器不再支援使用展開後包含如 `out` 等差異修飾詞的型別別名進行建構函式呼叫與繼承。
> 這解決了直接使用原始型別時不被允許，但透過型別別名卻被允許的不一致問題。
> 若要遷移，請在需要的地方明確使用原始型別。
>
> **Deprecation cycle**:
>
> - 2.0.0：在展開為帶有差異修飾詞的型別別名上呼叫建構函式或作為超型別使用時回報警告
> - 2.2.0：將警告提升為錯誤

### 禁止來自 Kotlin Getter 的合成屬性 {id="prohibit-synthetic-properties-from-kotlin-getters"}

> **Issue**: [KTLC-272](https://youtrack.jetbrains.com/issue/KTLC-272)
>
> **Component**: 核心語言
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: Kotlin 中定義的 Getter 不再允許產生合成屬性。
> 這會影響 Java 類別繼承 Kotlin 類別的情況，以及使用如 `java.util.LinkedHashSet` 等對應型別的情況。
> 若要遷移，請將屬性存取替換為直接呼叫相應的 Getter 函式。
>
> **Deprecation cycle**:
>
> - 2.0.0：存取由 Kotlin Getter 建立的合成屬性時回報警告
> - 2.2.0：將警告提升為錯誤

### 變更 JVM 上介面函式的預設方法產生方式 {id="change-default-method-generation-for-interface-functions-on-jvm"}

> **Issue**: [KTLC-269](https://youtrack.jetbrains.com/issue/KTLC-269)
>
> **Component**: 核心語言
>
> **Incompatible change type**: 二進制
>
> **Short summary**: 除非另有設定，否則介面中宣告的函式現在會編譯為 JVM default 方法。
> 當不相關的超型別定義了衝突的實作時，這可能會導致 Java 程式碼中出現編譯錯誤。
> 此行為由穩定的 `-jvm-default` 編譯器選項控制，該選項取代了現已棄用的 `-Xjvm-default` 選項。
> 若要還原至先前的行為（僅在 `DefaultImpls` 類別和子類別中產生預設實作），請使用 `-jvm-default=disable`。
>
> **Deprecation cycle**:
>
> - 2.2.0：`-jvm-default` 編譯器選項預設設為 `enable`

### 禁止在註解屬性上使用目標為欄位的註解 {id="forbid-field-targeted-annotations-on-annotation-properties"}

> **Issue**: [KTLC-7](https://youtrack.jetbrains.com/issue/KTLC-7)
>
> **Component**: 核心語言
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: 註解屬性上不再允許使用目標為欄位 (field-targeted) 的註解。
> 雖然這些註解沒有可觀察到的效果，但此變更可能會影響依賴它們的自訂 IR 外掛程式。
> 若要遷移，請從屬性中移除目標為欄位的註解。
>
> **Deprecation cycle**:
>
> - 2.1.0：在註解屬性上使用 `@JvmField` 註解已棄用並回報警告
> - 2.1.20：對註解屬性上的所有目標為欄位的註解回報警告
> - 2.2.0：將警告提升為錯誤

### 禁止在型別別名中使用 reified 型別參數 {id="forbid-reified-type-parameters-in-type-aliases"}

> **Issue**: [KTLC-5](https://youtrack.jetbrains.com/issue/KTLC-5)
>
> **Component**: 核心語言
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: 型別別名中的型別參數不再允許使用 `reified` 修飾詞。
> Reified 型別參數僅在內嵌函式中有效，因此在型別別名中使用它們並沒有任何作用。
> 若要遷移，請從 `typealias` 宣告中移除 `reified` 修飾詞。
>
> **Deprecation cycle**:
>
> - 2.1.0：對型別別名中的 reified 型別參數回報警告
> - 2.2.0：將警告提升為錯誤

### 修正 inline value class 對 `Number` 和 `Comparable` 的型別檢查 {id="correct-type-checks-on-inline-value-classes-for-number-and-comparable"}

> **Issue**: [KTLC-21](https://youtrack.jetbrains.com/issue/KTLC-21)
>
> **Component**: Kotlin/JVM
>
> **Incompatible change type**: 行為
>
> **Short summary**: 在 `is` 和 `as` 檢查中，inline value class 不再被視為 `java.lang.Number` 或 `java.lang.Comparable` 的實作者。
> 先前這些檢查套用於裝箱後的 inline class 時會傳回不正確的結果。
> 該最佳化現在僅適用於基本型別及其包裝函式。
>
> **Deprecation cycle**:
>
> - 2.2.0：啟用新行為

### 禁止使用來自間接相依性中無法存取的泛型型別 {id="prohibit-inaccessible-generic-types-from-indirect-dependencies"}

> **Issue**: [KTLC-3](https://youtrack.jetbrains.com/issue/KTLC-3)
>
> **Component**: 核心語言
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: 當使用來自間接相依性且對編譯器不可見的型別時，K2 編譯器現在會回報錯誤。
> 這會影響 Lambda 參數或泛型型別引數等情況，即所參照的型別由於遺失相依性而無法使用。
>
> **Deprecation cycle**:
>
> - 2.0.0：對 Lambda 中無法存取的泛型型別以及特定無法存取之泛型型別引數的使用回報錯誤；對 Lambda 中無法存取的非泛型型別，以及運算式型別和超型別中無法存取的型別引數回報警告
> - 2.1.0：將 Lambda 中無法存取的非泛型型別警告提升為錯誤
> - 2.2.0：將運算式型別中無法存取的型別引數警告提升為錯誤

### 強制執行型別參數邊界的曝光度檢查 {id="enforce-visibility-checks-on-type-parameter-bounds"}

> **Issue**: [KTLC-274](https://youtrack.jetbrains.com/issue/KTLC-274)
>
> **Component**: 核心語言
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: 函式和屬性不能再使用比宣告本身具有更嚴格曝光度的型別參數邊界。
> 這可防止間接暴露無法存取的型別；過去這能編譯通過，但在某些情況下會導致執行時期失敗或 IR 驗證錯誤。
>
> **Deprecation cycle**:
>
> - 2.1.0：當型別參數的邊界在宣告的曝光度範圍內不可見時回報警告
> - 2.2.0：將警告提升為錯誤

### 在非 private 內嵌函式中暴露 private 型別時回報錯誤 {id="report-errors-when-exposing-private-types-in-non-private-inline-functions"}

> **Issue**: [KT-70916](https://youtrack.jetbrains.com/issue/KT-70916)
>
> **Component**: 核心語言
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: 不再允許從非 private 內嵌函式中存取 private 型別、函式或屬性。
> 若要遷移，可以避免參照 private 實體、將函式設為 private，或移除 `inline` 修飾詞。
> 請注意，移除 `inline` 會破壞二進制相容性。
>
> **Deprecation cycle**:
>
> - 2.2.0：從非 private 內嵌函式存取 private 型別或成員時回報錯誤

### 禁止在作為參數預設值的 Lambda 中使用非區域 return {id="forbid-non-local-returns-in-lambdas-used-as-parameter-s-default-value"}

> **Issue**: [KTLC-286](https://youtrack.jetbrains.com/issue/KTLC-286)
>
> **Component**: 核心語言
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: 作為參數預設值的 Lambda 中不再允許使用非區域 return 陳述式。
> 先前這種模式可以編譯，但會導致執行時期當機。若要遷移，請重寫 Lambda 以避免非區域 return，或將邏輯移至預設值之外。
>
> **Deprecation cycle**:
>
> - 2.2.0：對作為參數預設值的 Lambda 中的非區域 return 回報錯誤

## 標準函式庫 {id="standard-library"}

### 棄用 `kotlin.native.Throws` {id="deprecate-kotlin-native-throws"}

> **Issue**: [KT-72137](https://youtrack.jetbrains.com/issue/KT-72137)
>
> **Component**: Kotlin/Native
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: `kotlin.native.Throws` 已棄用；請改用通用的 [`kotlin.Throws`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-throws/) 註解。
>
> **Deprecation cycle**:
>
> - 1.9.0：使用 `kotlin.native.Throws` 時回報警告
> - 2.2.0：將警告提升為錯誤

### 棄用 `AbstractDoubleTimeSource` {id="deprecate-abstractdoubletimesource"}

> **Issue**: [KT-72137](https://youtrack.jetbrains.com/issue/KT-72137)
>
> **Component**: kotlin-stdlib
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: `AbstractDoubleTimeSource` 已棄用；請改用 [`AbstractLongTimeSource`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.time/-abstract-long-time-source/)。
>
> **Deprecation cycle**:
>
> - 1.8.20：使用 `AbstractDoubleTimeSource` 時回報警告
> - 2.2.0：將警告提升為錯誤

## 工具 {id="tools"}

### 修正 `KotlinCompileTool` 中的 `setSource()` 函式以取代原始碼 {id="correct-setsource-function-in-kotlincompiletool-to-replace-sources"}

> **Issue**: [KT-59632](https://youtrack.jetbrains.com/issue/KT-59632)
>
> **Component**: Gradle
>
> **Incompatible change type**: 行為
>
> **Short summary**: [`KotlinCompileTool`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/#) 介面中的 [`setSource()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/set-source.html#) 函式現在會取代已設定的原始碼，而不是追加到其中。
> 如果你想新增原始碼而不取代現有原始碼，請使用 [`source()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/source.html#) 函式。
>
> **Deprecation cycle**:
>
> - 2.2.0：啟用新行為

### 棄用 `KotlinCompilationOutput#resourcesDirProvider` 屬性 {id="deprecate-kotlincompilationoutput-resourcesdirprovider-property"}

> **Issue**: [KT-70620](https://youtrack.jetbrains.com/issue/KT-70620)
>
> **Component**: Gradle
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: `KotlinCompilationOutput#resourcesDirProvider` 屬性已棄用。
> 請改在 Gradle 組建指令碼中使用 [`KotlinSourceSet.resources`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/resources.html) 來新增額外的資源目錄。
>
> **Deprecation cycle**:
>
> - 2.1.0：`KotlinCompilationOutput#resourcesDirProvider` 已棄用並回報警告
> - 2.2.0：將警告提升為錯誤

### 棄用 `BaseKapt.annotationProcessorOptionProviders` 屬性 {id="deprecate-basekapt-annotationprocessoroptionproviders-property"}

> **Issue**: [KT-58009](https://youtrack.jetbrains.com/issue/KT-58009)
>
> **Component**: Gradle
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: [`BaseKapt.annotationProcessorOptionProviders`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-base-kapt/annotation-processor-option-providers.html#) 屬性已棄用，建議改用
> `BaseKapt.annotationProcessorOptionsProviders`，它接受 `ListProperty<CommandLineArgumentProvider>` 而不是 `MutableList<Any>`。
> 這明確定義了預期的元素型別，並防止由於新增不正確的元素（例如巢狀清單）而導致執行時期失敗。
> 如果你目前的程式碼將清單作為單個元素新增，請將 `add()` 函式替換為 `addAll()` 函式。
>
> **Deprecation cycle**:
>
> - 2.2.0：在 API 中強制使用新型別

### 棄用 `kotlin-android-extensions` 外掛程式 {id="deprecate-kotlin-android-extensions-plugin"}

> **Issue**: [KT-72341](https://youtrack.jetbrains.com/issue/KT-72341/)
>
> **Component**: Gradle
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: `kotlin-android-extensions` 外掛程式已棄用。請改用獨立的外掛程式 [`kotlin-parcelize`](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.parcelize)
> 作為 `Parcelable` 實作產生器，並使用 Android Jetpack 的 [view bindings](https://developer.android.com/topic/libraries/view-binding)
> 來取代合成檢視。
>
> **Deprecation cycle**:
>
> - 1.4.20：該外掛程式已棄用
> - 2.1.20：引入設定錯誤，且不會執行任何外掛程式程式碼
> - 2.2.0：移除外掛程式程式碼
> - 2.4.0：移除外掛程式 ID

### 棄用 `kotlinOptions` DSL {id="deprecate-kotlinoptions-dsl"}

> **Issue**: [KT-54110](https://youtrack.jetbrains.com/issue/KT-54110)
>
> **Component**: Gradle
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: 透過 `kotlinOptions` DSL 以及相關的
> `KotlinCompile<KotlinOptions>` 任務介面來設定編譯器選項的功能已棄用，建議改用新的 `compilerOptions` DSL。
> 作為此次棄用的一部分，`kotlinOptions` 介面中的所有屬性現在也都被個別標記為已棄用。
> 若要遷移，請使用 `compilerOptions` DSL 來設定編譯器選項。如需遷移指引，請參閱[從 `kotlinOptions {}` 遷移至 `compilerOptions {}`](gradle-compiler-options.md#migrate-from-kotlinoptions-to-compileroptions)。
>
> **Deprecation cycle**:
>
> - 2.0.0：對 `kotlinOptions` DSL 回報警告
> - 2.2.0：將警告提升為錯誤，並棄用 `kotlinOptions` 中的所有屬性

### 移除 `kotlin.incremental.useClasspathSnapshot` 屬性 {id="remove-kotlin-incremental-useclasspathsnapshot-property"}

> **Issue**: [KT-62963](https://youtrack.jetbrains.com/issue/KT-62963)
>
> **Component**: Gradle
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: `kotlin.incremental.useClasspathSnapshot` Gradle 屬性已移除。
> 該屬性用於控制已棄用的基於 JVM 歷程記錄的增量編譯模式，該模式已被自 Kotlin 1.8.20 起預設啟用的基於類別路徑的方法所取代。
>
> **Deprecation cycle**:
>
> - 2.0.20：棄用 `kotlin.incremental.useClasspathSnapshot` 屬性並回報警告
> - 2.2.0：移除該屬性

### Kotlin 指令碼棄用項目 {id="deprecations-to-kotlin-scripting"}

> **Issues**: [KT-71685](https://youtrack.jetbrains.com/issue/KT-71685), [KT-75632](https://youtrack.jetbrains.com/issue/KT-75632/), [KT-76196](https://youtrack.jetbrains.com/issue/KT-76196/)。
>
> **Component**: 指令碼
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: Kotlin 2.2.0 棄用了對以下項目的支援：
>   * REPL
>   * JSR-223：由於該 [JSR](https://jcp.org/en/jsr/detail?id=223) 處於 **Withdrawn**（撤回）狀態。JSR-223 實作在語言版本 1.9 下可繼續運作，但未來沒有遷移至 K2 編譯器的計畫。
>   * `KotlinScriptMojo` Maven 外掛程式。如果你繼續使用它，將會看到編譯器警告。
>
> 如需更多資訊，請參閱我們的[部落格文章](https://blog.jetbrains.com/kotlin/2024/11/state-of-kotlin-scripting-2024/)。
>
> **Deprecation cycle**:
>
> - 2.1.0：在 `kotlinc` 中棄用 REPL 的使用並回報警告
> - 2.2.0：棄用 JSR-223，可透過切換回語言版本 1.9 來恢復支援；棄用 `KotlinScriptMojo` Maven 外掛程式
> - 2.4.0：移除透過 `KotlinScriptMojo` Maven 外掛程式執行 Kotlin 指令碼的功能

### 棄用消除歧義分類器屬性 {id="deprecate-disambiguation-classifier-properties"}

> **Issue**: [KT-58231](https://youtrack.jetbrains.com/issue/KT-58231)
>
> **Component**: Gradle
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: 用於控制 Kotlin Gradle 外掛程式如何消除原始碼集名稱與
> IDE 匯入歧義的選項已過時。因此，`KotlinTarget` 介面中的以下屬性現已棄用：
>
> * `useDisambiguationClassifierAsSourceSetNamePrefix`
> * `overrideDisambiguationClassifierOnIdeImport`
>
> **Deprecation cycle**:
>
> - 2.0.0：使用這些 Gradle 屬性時回報警告
> - 2.1.0：將此警告提升為錯誤
> - 2.2.0：移除 Gradle 屬性

### 棄用共通化參數 {id="deprecate-commonization-parameters"}

> **Issue**: [KT-75161](https://youtrack.jetbrains.com/issue/KT-75161)
>
> **Component**: Gradle
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: Kotlin Gradle 外掛程式中實驗性共通化模式的參數已棄用。
> 這些參數可能會產生無效的編譯產物並被快取。若要刪除受影響的產物：
>
> 1. 從你的 `gradle.properties` 檔案中移除以下選項：
>
>    ```none
>    kotlin.mpp.enableOptimisticNumberCommonization
>    kotlin.mpp.enablePlatformIntegerCommonization
>    ```
>
> 2. 清除 `~/.konan/*/klib/commonized` 目錄中的共通化快取，或執行以下指令：
>
>    ```bash
>    ./gradlew cleanNativeDistributionCommonization
>    ```
>
> **Deprecation cycle**:
>
> - 2.2.0：棄用共通化參數並回報錯誤
> - 2.2.20：移除共通化參數

### 棄用對舊版元資料編譯的支援 {id="deprecate-support-for-legacy-metadata-compilation"}

> **Issue**: [KT-61817](https://youtrack.jetbrains.com/issue/KT-61817)
>
> **Component**: Gradle
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: 用於設定階層結構並在通用原始碼集與中介原始碼集之間建立中介原始碼集的選項已過時。
> 下列編譯器選項已被移除：
> 
> * `isCompatibilityMetadataVariantEnabled`
> * `withGranularMetadata`
> * `isKotlinGranularMetadataEnabled`
>
> **Deprecation cycle**:
>
> - 2.2.0：從 Kotlin Gradle 外掛程式中移除編譯器選項

### 棄用 `KotlinCompilation.source` API {id="deprecate-kotlincompilation-source-api"}

> **Issue**: [KT-64991](https://youtrack.jetbrains.com/issue/KT-64991)
>
> **Component**: Gradle
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: 允許將 Kotlin 原始碼集直接新增至 Kotlin 編譯中的 `KotlinCompilation.source` API 存取權限已被棄用。
>
> **Deprecation cycle**:
>
> - 1.9.0：使用 `KotlinCompilation.source` 時回報警告
> - 1.9.20：將此警告提升為錯誤
> - 2.2.0：從 Kotlin Gradle 外掛程式中移除 `KotlinCompilation.source`；嘗試使用它會在編譯組建指令碼時導致「unresolved reference」錯誤

### 棄用目標預設集 API {id="deprecate-target-presets-apis"}

> **Issue**: [KT-71698](https://youtrack.jetbrains.com/issue/KT-71698)
>
> **Component**: Gradle
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: Kotlin Multiplatform 目標的目標預設集 (Target presets) 已過時；如 `jvm()`
> 或 `iosSimulatorArm64()` 等目標 DSL 函式現在涵蓋了相同的使用案例。所有與預設集相關的 API 均已棄用：
> 
> * `org.jetbrains.kotlin.gradle.dsl.KotlinMultiplatformExtension` 中的 `presets` 屬性
> * `org.jetbrains.kotlin.gradle.plugin.KotlinTargetPreset` 介面及其所有繼承者
> * `fromPreset` 多載
>
> **Deprecation cycle**:
>
> - 1.9.20：對任何使用預設集相關 API 的行為回報警告
> - 2.0.0：將此警告提升為錯誤
> - 2.2.0：從 Kotlin Gradle 外掛程式的公開 API 中移除預設集相關 API；仍在使用它的原始碼將因「unresolved reference」錯誤而失敗，而二進制產物（例如 Gradle 外掛程式）可能會因連結錯誤而失敗，除非針對最新版本的 Kotlin Gradle 外掛程式重新編譯

### 棄用 Apple 目標捷徑 {id="deprecate-apple-target-shortcuts"}

> **Issue**: [KT-70615](https://youtrack.jetbrains.com/issue/KT-70615)
>
> **Component**: Gradle
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: Kotlin Multiplatform DSL 中的 `ios()`、`watchos()` 與 `tvos()` 目標捷徑已棄用。
> 這些捷徑最初設計用於部分建立 Apple 目標的原始碼集階層。Kotlin Multiplatform Gradle
> 外掛程式現在提供了內建的階層範本。請直接指定目標清單來取代捷徑，外掛程式將會自動為它們設定中介原始碼集。
>
> **Deprecation cycle**:
>
> - 1.9.20：使用目標捷徑時回報警告；改為預設啟用預設階層範本
> - 2.1.0：使用目標捷徑時回報錯誤
> - 2.2.0：從 Kotlin Multiplatform Gradle 外掛程式中移除目標捷徑 DSL

### 棄用 `publishAllLibraryVariants()` 函式 {id="deprecate-publishalllibraryvariants-function"}

> **Issue**: [KT-60623](https://youtrack.jetbrains.com/issue/KT-60623)
>
> **Component**: Gradle
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: `publishAllLibraryVariants()` 函式已棄用。該函式原本設計用於發布 Android 目標的所有組建變體。
> 現在不建議使用此方法，因為它可能會導致變體解析問題，特別是在使用多個變體維度 (flavors) 和組建類型時。
> 請改用指定組建變體的 `publishLibraryVariants()` 函式。
>
> **Deprecation cycle**:
>
> - 2.2.0：`publishAllLibraryVariants()` 已棄用

### 棄用 `android` 目標 {id="deprecate-android-target"}

> **Issue**: [KT-71608](https://youtrack.jetbrains.com/issue/KT-71608)
>
> **Component**: Gradle
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: 目前 Kotlin DSL 中的 `android` 目標名稱已棄用。請改用 `androidTarget`。
>
> **Deprecation cycle**:
>
> - 1.9.0：在 Kotlin Multiplatform 專案中使用 `android` 名稱時引入棄用警告
> - 2.1.0：將此警告提升為錯誤
> - 2.2.0：從 Kotlin Multiplatform Gradle 外掛程式中移除 `android` 目標 DSL

### 棄用 `CInteropProcess` 中的 `konanVersion` {id="deprecate-konanversion-in-cinteropprocess"}

> **Issue**: [KT-71069](https://youtrack.jetbrains.com/issue/KT-71069)
>
> **Component**: Gradle
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: `CInteropProcess` 任務中的 `konanVersion` 屬性已棄用。
> 請改用 `CInteropProcess.kotlinNativeVersion`。
>
> **Deprecation cycle**:
>
> - 2.1.0：使用 `konanVersion` 屬性時回報警告
> - 2.2.0：將此警告提升為錯誤
> - 2.3.0：從 Kotlin Gradle 外掛程式中移除 `konanVersion` 屬性

### 棄用 `CInteropProcess` 中的 `destinationDir` {id="deprecate-destinationdir-in-cinteropprocess"}

> **Issue**: [KT-71068](https://youtrack.jetbrains.com/issue/KT-71068)
>
> **Component**: Gradle
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: `CInteropProcess` 任務中的 `destinationDir` 屬性已棄用。
> 請改用 `CInteropProcess.destinationDirectory.set()` 函式。
>
> **Deprecation cycle**:
>
> - 2.1.0：使用 `destinationDir` 屬性時回報警告
> - 2.2.0：將此警告提升為錯誤
> - 2.3.0：從 Kotlin Gradle 外掛程式中移除 `destinationDir` 屬性

### 棄用 `kotlinArtifacts` API {id="deprecate-kotlinartifacts-api"}

> **Issue**: [KT-74953](https://youtrack.jetbrains.com/issue/KT-74953)
>
> **Component**: Gradle
>
> **Incompatible change type**: 原始碼
>
> **Short summary**: 實驗性的 `kotlinArtifacts` API 已棄用。請使用 Kotlin Gradle
> 外掛程式中現有的 DSL 來[建置最終原生二進制檔](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)。
> 如果不足以支援遷移，請在[此 YouTrack issue](https://youtrack.jetbrains.com/issue/KT-74953) 中留言反饋。
>
> **Deprecation cycle**:
>
> - 2.2.0：使用 `kotlinArtifacts` API 時回報警告
> - 2.3.0：將此警告提升為錯誤