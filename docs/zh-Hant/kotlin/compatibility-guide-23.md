[//]: # (title: Kotlin 2.3.x 相容性指南)

_[保持語言現代化](kotlin-evolution-principles.md)_ 與 _[舒適更新](kotlin-evolution-principles.md)_ 是 Kotlin 語言設計的基本原則。前者指出應移除阻礙語言演進的建構，後者則指出應事先充分溝通此類移除，以確保程式碼遷移盡可能順暢。

雖然大多數語言變更已透過其他管道公布（例如更新變更記錄或編譯器警告），但本文件彙整了所有變更，為從 Kotlin 2.2 遷移至 Kotlin 2.3 提供完整的參考。本文件亦包含與工具相關變更的資訊。

## 基本術語 {id="basic-terms"}

在本文件中，我們介紹了幾種相容性：

- _source_：原始碼不相容的變更會導致原本可以正常編譯（沒有錯誤或警告）的程式碼無法再編譯
- _binary_：若互換兩個二進位產物不會導致載入或連結錯誤，則稱它們為二進位相容
- _behavioral_：若同一程式在套用變更前後表現出不同的行為，則稱該變更為行為不相容

請記住，這些定義僅適用於純 Kotlin。從其他語言角度（例如 Java）來看 Kotlin 程式碼的相容性，不在本文件討論範圍內。

## 語言 {id="language"}

### 終止在 `-language-version` 中對 1.8 與 1.9 的支援 {id="drop-support-in-language-version-for-1-8-and-1-9"}

> **問題**：[KT-76343](https://youtrack.jetbrains.com/issue/KT-76343)、[KT-76344](https://youtrack.jetbrains.com/issue/KT-76344)。
>
> **組件**：編譯器
>
> **不相容變更類型**：source
>
> **簡短摘要**：從 Kotlin 2.3 開始，編譯器不再支援 [`-language-version=1.8`](compiler-reference.md#language-version-version)。非 JVM 平台亦移除了對 `-language-version=1.9` 的支援。
>
> **棄用週期**：
>
> - 2.2.0：在搭配 1.8 和 1.9 版使用 `-language-version` 時回報警告
> - 2.3.0：將警告提升為錯誤：在所有平台上對版本 1.8 的 `-language-version` 報錯，在非 JVM 平台上對版本 1.9 報錯

### 針對具有型別別名的推論型別回報上限條件約束違規錯誤 {id="report-upper-bound-constraint-violation-errors-for-inferred-types-with-typealiases"}

> **問題**：[KTLC-287](https://youtrack.jetbrains.com/issue/KTLC-287)
>
> **組件**：核心語言
>
> **不相容變更類型**：source
>
> **簡短摘要**：以往編譯器從未針對推論型別回報上限約束違規錯誤。這在 Kotlin 2.3.0 中已修復，使所有型別參數都能一致地回報此錯誤。
>
> **棄用週期**：
>
> - 2.2.20：針對隱式型別引數的界限違規回報棄用警告
> - 2.3.0：針對隱式型別引數的 `UPPER_BOUND_VIOLATED` 將警告提升為錯誤

### 禁止在 `inline` 與 `crossinline` Lambda 上使用 `@JvmSerializableLambda` 註解 {id="prohibit-jvmserializablelambda-annotation-on-inline-and-crossinline-lambdas"}

> **問題**：[KTLC-9](https://youtrack.jetbrains.com/issue/KTLC-9)
>
> **組件**：核心語言
>
> **不相容變更類型**：source
>
> **簡短摘要**：您無法再將 `@JvmSerializableLambda` 註解套用至 `inline` 或 `crossinline` Lambda。這些 Lambda 無法序列化，因此套用 `@JvmSerializableLambda` 沒有任何效果。
>
> **棄用週期**：
>
> - 2.1.20：當 `@JvmSerializableLambda` 套用於 `inline` 與 `crossinline` Lambda 時回報警告
> - 2.3.0：將警告提升為錯誤；此變更可在漸進模式 (progressive mode) 下啟用

### 當泛型簽章不符時，禁止將 Kotlin 介面委託給 Java 類別 {id="prohibit-delegating-a-kotlin-interface-to-a-java-class-when-the-generic-signatures-don-t-match"}

> **問題**：[KTLC-267](https://youtrack.jetbrains.com/issue/KTLC-267)
>
> **組件**：核心語言
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 2.3.0 禁止委託給以非泛型覆寫實作泛型介面方法的 Java 類別。先前允許此行為會導致型別不符以及在執行時期回報 `ClassCastException`。這項變更將錯誤從執行時期提前至編譯時期。
>
> **棄用週期**：
>
> - 2.1.20：回報警告
> - 2.3.0：將警告提升為錯誤

### 棄用在未明確宣告傳回型別的運算式主體函式中使用 `return` {id="deprecate-use-of-return-in-expression-bodied-functions-without-explicit-return-type"}

> **問題**：[KTLC-288](https://youtrack.jetbrains.com/issue/KTLC-288)
>
> **組件**：核心語言
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 現在棄用在函式未明確宣告傳回型別時，於運算式主體內使用 `return`。
>
> **棄用週期**：
>
> - 2.3.0：回報警告
> - 2.5.0：將警告提升為錯誤

### 禁止繼承透過型別別名引入的可為 null 超型別 {id="prohibit-inheritance-from-nullable-supertypes-introduced-via-typealias"}

> **問題**：[KTLC-279](https://youtrack.jetbrains.com/issue/KTLC-279)
>
> **組件**：核心語言
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 現在會在嘗試繼承可為 null 的型別別名時回報錯誤，這與處理直接宣告的可為 null 超型別之方式保持一致。
>
> **棄用週期**：
>
> - 2.2.0：回報警告
> - 2.3.0：將警告提升為錯誤

### 統一頂層 Lambda 與呼叫引數的泛型簽章產生 {id="unify-generic-signature-generation-for-top-level-lambdas-and-call-arguments"}

> **問題**：[KTLC-277](https://youtrack.jetbrains.com/issue/KTLC-277)
>
> **組件**：反射
>
> **不相容變更類型**：behavioral
>
> **簡短摘要**：Kotlin 2.3.0 對頂層 Lambda 使用與作為呼叫引數傳遞的 Lambda 相同的型別檢查邏輯，以確保兩種情況下產生的泛型簽章一致。
>
> **棄用週期**：
>
> - 2.3.0：引入新行為；不適用於漸進模式

### 禁止具體化型別參數被推論為交集型別 {id="prohibit-reified-type-parameters-from-being-inferred-as-intersection-types"}

> **問題**：[KTLC-13](https://youtrack.jetbrains.com/issue/KTLC-13)
>
> **組件**：核心語言
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 2.3.0 禁止將具體化型別參數 (reified type parameter) 推論為交集型別的情況，因為這可能會導致不正確的執行時期行為。
>
> **棄用週期**：
>
> - 2.1.0：當具體化型別參數被推論為交集型別時回報警告
> - 2.3.0：將警告提升為錯誤

### 禁止透過型別參數界限公開可見度較低的型別 {id="prohibit-exposing-less-visible-types-through-type-parameter-bounds"}

> **問題**：[KTLC-275](https://youtrack.jetbrains.com/issue/KTLC-275)
>
> **組件**：核心語言
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 2.3.0 禁止使用比函式或宣告本身具有更多存取限制的可見度型別參數界限，使函式的規則與已套用於類別的規則保持一致。
>
> **棄用週期**：
>
> - 2.1.0：在有問題的型別參數界限上回報警告
> - 2.3.0：將警告提升為錯誤

## 標準程式庫 {id="standard-library"}

### 棄用 Char 至數字的轉換並引入明確的 digit 與 code API {id="deprecate-char-to-number-conversions-and-introduce-explicit-digit-and-code-apis"}

> **問題**：[KTLC-321](https://youtrack.jetbrains.com/issue/KTLC-321)
>
> **組件**：kotlin-stdlib
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 2.3.0 棄用了數值型別的 `Char.toX()` 和 `X.toChar()` 轉換，並引入了用於存取字元的字碼 (code) 與數字值 (digit value) 的全新明確 API。
>
> **棄用週期**：
>
> - 1.4.30：以實驗性形式引入新函式
> - 1.5.0：將新函式提升為穩定版；回報舊函式的警告並提供替換建議
> - 2.3.0：將警告提升為錯誤

### 棄用 `Number.toChar()` 函式 {id="deprecate-number-tochar-function"}

> **問題**：[KT-56822](https://youtrack.jetbrains.com/issue/KT-56822)
>
> **組件**：kotlin-stdlib
>
> **不相容變更類型**：source
>
> **簡短摘要**：`Number.toChar()` 函式已遭棄用。請改用 `toInt().toChar()` 或 `Char` 建構函式。
>
> **棄用週期**：
>
> - 1.9.0：使用 `Number.toChar()` 函式時回報警告
> - 2.3.0：將警告提升為錯誤

### 棄用 `String.subSequence(start, end)` 函式 {id="deprecate-string-subsequence-start-end-function"}

> **問題**：[KTLC-282](https://youtrack.jetbrains.com/issue/KTLC-282)
>
> **組件**：kotlin-stdlib
>
> **不相容變更類型**：source
>
> **簡短摘要**：`String.subSequence(start, end)` 函式已遭棄用。請改用 [`String.subSequence(startIndex, endIndex)`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-string/sub-sequence.html) 函式。
>
> **棄用週期**：
>
> - 1.0：使用 `String.subSequence(start, end)` 時回報警告
> - 2.3.0：將警告提升為錯誤

### 棄用 `kotlin.io.createTempDirectory()` 與 `kotlin.io.createTempFile()` 函式 {id="deprecate-kotlin-io-createtempdirectory-and-kotlin-io-createtempfile-functions"}

> **問題**：[KTLC-281](https://youtrack.jetbrains.com/issue/KTLC-281)
>
> **組件**：kotlin-stdlib
>
> **不相容變更類型**：source
>
> **簡短摘要**：`kotlin.io.createTempDirectory()` 與 `kotlin.io.createTempFile()` 函式已遭棄用。請改用 [`kotlin.io.path.createTempDirectory()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.path/create-temp-directory.html) 和 [`kotlin.io.path.createTempFile()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.path/create-temp-file.html) 函式。
>
> **棄用週期**：
>
> - 1.4.20：使用 `kotlin.io.createTempDirectory()` 與 `kotlin.io.createTempFile()` 函式時回報警告
> - 2.3.0：將警告提升為錯誤

### 隱藏 `InputStream.readBytes(Int)` 函式 {id="hide-inputstream-readbytes-int-function"}

> **問題**：[KTLC-280](https://youtrack.jetbrains.com/issue/KTLC-280)
>
> **組件**：kotlin-stdlib
>
> **不相容變更類型**：source
>
> **簡短摘要**：在被棄用許久之後，`InputStream.readBytes(estimatedSize: Int = DEFAULT_BUFFER_SIZE): ByteArray` 函式現已隱藏。
>
> **棄用週期**：
>
> - 1.3.0：回報警告
> - 1.5.0：將警告提升為錯誤
> - 2.3.0：隱藏該函式

### 統一 Kotlin/Native 與其他平台的堆疊追蹤列印 {id="unify-kotlin-native-stack-trace-printing-with-other-platforms"}

> **問題**：[KT-81431](https://youtrack.jetbrains.com/issue/KT-81431)
>
> **組件**：Kotlin/Native
>
> **不相容變更類型**：behavioral
>
> **簡短摘要**：格式化例外狀況堆疊追蹤時，如果相同的例外狀況原因已經列印過，則不會重複列印額外的原因。
>
> **棄用週期**：
>
> - 2.3.20：統一 Kotlin/Native 例外狀況堆疊追蹤格式與其他 Kotlin 平台一致

### 修正 `Iterable<T>.intersect()` 與 `Iterable<T>.subtract()` 的行為 {id="correct-iterable-t-intersect-and-iterable-t-subtract-behavior"}

> **問題**：[KTLC-268](https://youtrack.jetbrains.com/issue/KTLC-268)
>
> **組件**：kotlin-stdlib
>
> **不相容變更類型**：behavioral
>
> **簡短摘要**：[`Iterable<T>.intersect()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/intersect.html) 和 [`Iterable<T>.subtract()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/subtract.html) 函式現在會在將接收者元素新增至結果集之前測試成員資格。結果集使用 `Any::equals` 比較元素，確保即使引數集合使用傳址相等性（例如 `IdentityHashMap.keys`）也能得到正確的結果。
>
> **棄用週期**：
>
> - 2.3.0：啟用新行為

## 工具 {id="tools"}

### 同時使用 `kotlin-dsl` 與 `kotlin("jvm")` 外掛程式時的不支援 KGP 版本警告 {id="unsupported-kgp-version-warning-when-using-kotlin-dsl-and-kotlin-jvm-plugins"}

> **問題**：[KT-79851](https://youtrack.jetbrains.com/issue/KT-79851)
>
> **組件**：Gradle
>
> **不相容變更類型**：behavioral
>
> **簡短摘要**：在 Kotlin 2.3 中，若您在 Gradle 專案中同時使用 `kotlin-dsl` **以及** `kotlin("jvm")` 外掛程式，可能會看到關於不支援的 Kotlin Gradle 外掛程式 (KGP) 版本的 Gradle 警告。
>
> **遷移步驟**：
> 
> 一般而言，我們不建議在同一個 Gradle 專案中同時使用 `kotlin-dsl` 和 `kotlin("jvm")` 外掛程式。這種設定不受支援。
> 
> 對於慣例外掛程式、預先編譯的指令碼外掛程式或任何其他形式的未發布建置邏輯，您有三種選擇：
> 
> 1. 不要明確套用 `kotlin("jvm")` 外掛程式。而是讓 `kotlin-dsl` 外掛程式自動提供相容的 KGP 版本。
> 2. 若您想明確套用 `kotlin("jvm")` 外掛程式，請使用 [`embeddedKotlinVersion`](https://docs.gradle.org/current/kotlin-dsl/gradle/org.gradle.kotlin.dsl/embedded-kotlin-version.html) 常數來指定內嵌的 Kotlin 版本。
>
>     若要升級內嵌的 Kotlin 及語言版本，請更新您的 Gradle 版本。您可以在 Gradle 的 [Kotlin 相容性注意事項](https://docs.gradle.org/current/userguide/compatibility.html#kotlin)中找到相容的 Gradle 版本。
> 
> 3. 不要使用 `kotlin-dsl` 外掛程式。這可能更適合未繫結至特定 Gradle 版本的二進位外掛程式。
>
> 作為最後手段，您可以將專案設定為使用語言版本 2.1 或更高版本，這將覆寫 `kotlin-dsl` 外掛程式的衝突行為。但是，我們強烈建議不要這樣做。
> 
> 若您在遷移過程中遇到困難，請在我們的 [Slack](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up) 中的 #gradle 頻道尋求支援。
> 
> **棄用週期**：
>
> - 2.3.0：引入診斷功能，以偵測何時將 `kotlin-dsl` 外掛程式與不相容的編譯器語言或 API 版本一起使用

### 棄用 `kotlin-android` 外掛程式 {id="deprecate-kotlin-android-plugin"}

> **問題**：[KT-81199](https://youtrack.jetbrains.com/issue/KT-81199)、[KT-88622](https://youtrack.jetbrains.com/issue/KT-88622)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：在 Kotlin 2.3.0 中，當使用 Android Gradle 外掛程式 (AGP) 9.0.0 或更高版本時，`org.jetbrains.kotlin.android` 外掛程式已被棄用。從 AGP 9.0.0 開始，[AGP 提供了對 Kotlin 的內建支援](https://kotl.in/gradle/agp-built-in-kotlin)，因此不再需要 `kotlin-android` 外掛程式。
>
> 從 Kotlin 2.5.0 開始，無論 AGP 版本為何，只要套用 `org.jetbrains.kotlin.android` 外掛程式，或將 `org.jetbrains.kotlin.multiplatform` 外掛程式與 `com.android.library` 外掛程式一起套用，Kotlin Gradle 外掛程式都會回報棄用警告。若要遷移，請[將您的專案更新至 AGP 9.0 或更高版本](https://kotl.in/agp9-blog)。
>
> **棄用週期**：
>
> - 2.3.0：當 `kotlin-android` 外掛程式與 AGP 9.0.0 或更高版本一起使用，且 Gradle 屬性 `android.builtInKotlin` 與 `android.newDsl=false` 均設定為 `false` 時回報警告
> - 2.5.0：對所有 AGP 版本回報警告

### 棄用 `testApi` 組態 {id="deprecate-testapi-configuration"}

> **問題**：[KT-63285](https://youtrack.jetbrains.com/issue/KT-63285)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 2.3.0 棄用了 `testApi` 組態。此組態曾將測試相依性與原始碼公開給其他模組，但 Gradle 並不支援這種行為。
> 
> **遷移選項**：
> 將任何 `testApi()` 的執行個體替換為 `testImplementation()`，對其他變體亦同。例如，將 `kotlin.sourceSets.commonTest.dependencies.api()` 替換為 `kotlin.sourceSets.commonTest.dependencies.implementation()`。
> 
> 對於 Kotlin/JVM 專案，請考慮改用 Gradle 的 [test fixtures](https://docs.gradle.org/current/userguide/java_testing.html#sec:java_test_fixtures)。如果您希望在多平台專案中支援 test fixtures，請在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-63142) 中分享您的使用案例。
> 
> **棄用週期**：
>
> - 2.3.0：回報警告

### 棄用 `createTestExecutionSpec()` 函式 {id="deprecate-createtestexecutionspec-function"}

> **問題**：[KT-75449](https://youtrack.jetbrains.com/issue/KT-75449)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 2.3.0 棄用了 `KotlinJsTestFramework` 介面中的 `createTestExecutionSpec()` 函式，因為該函式已不再使用。
>
> **棄用週期**：
>
> - 2.2.20：回報警告
> - 2.3.0：將警告提升為錯誤
> - 2.4.0：移除該函式

### 移除 `closureTo()`、`createResultSet()` 與 `KotlinToolingVersionOrNull()` 函式 {id="remove-closureto-createresultset-and-kotlintoolingversionornull-functions"}

> **問題**：[KT-64273](https://youtrack.jetbrains.com/issue/KT-64273)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 2.3.0 從 `closure` DSL 中移除了 `closureTo()`、`createResultSet()` 函式，因為它們已不再使用。此外，`KotlinToolingVersionOrNull()` 函式也已移除。請改用 `KotlinToolingVersion()` 函式。
>
> **棄用週期**：
> 
> - 1.7.20：回報錯誤
> - 2.3.0：移除這些函式

### 棄用 `ExtrasProperty` API {id="deprecate-the-extrasproperty-api"}

> **問題**：[KT-74915](https://youtrack.jetbrains.com/issue/KT-74915)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：自 Kotlin 2.0.0 起棄用的 `ExtrasProperty` API，在 Kotlin 2.3.0 中已改為內部專用。請改用 Gradle 的 [`ExtraPropertiesExtension`](https://docs.gradle.org/current/dsl/org.gradle.api.plugins.ExtraPropertiesExtension.html) API 作為替代方案。
> 
> **棄用週期**：
>
> - 2.0.0：回報警告
> - 2.1.0：將警告提升為錯誤
> - 2.3.0：將此 API 設為 internal

### 棄用 `KotlinCompilation` 中的 `HasKotlinDependencies` {id="deprecate-haskotlindependencies-in-kotlincompilation"}

> **問題**：[KT-67290](https://youtrack.jetbrains.com/issue/KT-67290)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 2.3.0 棄用了 [`KotlinCompilation`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-compilation/) 中的 `HasKotlinDependencies` 介面。相依性相關的 API 現已改由 [`KotlinSourceSet`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/) 介面公開。
>
> **棄用週期**：
>
> - 2.3.0：回報警告

### 棄用 npm 與 Yarn 封裝管理員的內部函式與屬性 {id="deprecate-npm-and-yarn-package-manager-internal-functions-and-properties"}

> **問題**：[KT-81009](https://youtrack.jetbrains.com/issue/KT-81009)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：已棄用下列與 npm 和 Yarn 封裝管理員相關的函式與屬性：
> 
> * `CompositeDependency.dependencyName`、`CompositeDependency.dependencyVersion`、`CompositeDependency.includedBuildDir`。
> * `KotlinNpmInstallTask.Companion.NAME`。
> * `LockCopyTask.Companion.STORE_PACKAGE_LOCK_NAME`、`LockCopyTask.Companion.RESTORE_PACKAGE_LOCK_NAME`、`LockCopyTask.Companion.UPGRADE_PACKAGE_LOCK`。
> * `Npm.npmExec()`。
> * `NpmProject.require()`、`NpmProject.useTool()`。
> * `PublicPackageJsonTask.jsIrCompilation`。
> * `YarnBasics.yarnExec()`。
> * `YarnPlugin.Companion.STORE_YARN_LOCK_NAME`、`YarnPlugin.Companion.RESTORE_YARN_LOCK_NAME`、`YarnPlugin.Companion.UPGRADE_YARN_LOCK`。
> * `YarnSetupTask.Companion.NAME`。
>
> **棄用週期**：
>
> - 2.2.0 與 2.2.20：使用這些函式或屬性時回報警告
> - 2.3.0：將警告提升為錯誤
> - 2.4.0：移除這些函式與屬性

### 棄用對 PhantomJS 的支援 {id="deprecate-support-for-phantomjs"}

> **問題**：[KT-76019](https://youtrack.jetbrains.com/issue/KT-76019)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：由於 PhantomJS 已不再維護，Kotlin 2.3.0 棄用了 `NpmVersions` API 中的 `karmaPhantomjsLauncher` 屬性。
> 
> **棄用週期**：
>
> - 2.3.0：回報警告

### 禁止繼承用於設定測試執行或 JavaScript 執行階段的類別 {id="prohibit-subclassing-of-classes-that-set-up-test-runs-or-javascript-runtime"}

> **問題**：[KT-75869](https://youtrack.jetbrains.com/issue/KT-75869)、[KT-81007](https://youtrack.jetbrains.com/issue/KT-81007)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 2.3.0 禁止繼承下列類別：
> * `KotlinTest`
> * `KotlinNativeTest`
> * `KotlinJsTest`
> * `KotlinJsIrTarget`
> * `KotlinNodeJsIr`
> * `KotlinD8Ir`
> * `KotlinKarma`
> * `KotlinMocha`
> * `KotlinWebpack`
> * `TypeScriptValidationTask`
> * `YarnRootExtension`
> 
> 這些類別原本就不是設計用來繼承的。所有繼承的使用案例現在都應由 Kotlin Gradle 外掛程式 DSL 提供的組態區塊涵蓋。如果這些任務的現有 API 無法滿足您設定測試執行或 JavaScript 執行階段的需求，請在 [YouTrack](https://youtrack.jetbrains.com/issue/KT-75869) 中分享您的意見回饋。
>
> **棄用週期**：
>
> - 2.2.0：對從這些類別建立子類別的程式碼回報警告
> - 2.3.0：將警告提升為錯誤
> - 2.4.0：移除這些 API

### 棄用 `ExperimentalWasmDsl` 註解類別 {id="deprecate-experimentalwasmdsl-annotation-class"}

> **問題**：[KT-81005](https://youtrack.jetbrains.com/issue/KT-81005)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：`ExperimentalWasmDsl` 註解類別已被棄用，因為該功能已遷移至 `kotlin-plugin-annotations` 模組。
>
> **棄用週期**：
>
> - 2.0.20：回報警告
> - 2.3.0：將警告提升為錯誤
> - 2.4.0：移除該註解類別

### 棄用 `ExperimentalDceDsl` 註解類別 {id="deprecate-experimentaldcedsl-annotation-class"}

> **問題**：[KT-81008](https://youtrack.jetbrains.com/issue/KT-81008)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：`ExperimentalDceDsl` 註解類別已不再使用，因此已被棄用。
>
> **棄用週期**：
>
> - 2.2.0：回報警告
> - 2.3.0：將警告提升為錯誤
> - 2.4.0：移除該註解類別

### 棄用 JavaScript 工具程式 {id="deprecate-javascript-utilities"}

> **問題**：[KT-81010](https://youtrack.jetbrains.com/issue/KT-81010)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：下列函式與屬性僅供內部使用，因此已被棄用：
> * `JsIrBinary.generateTs`
> * `KotlinJsIrLink.mode`
> * `NodeJsSetupTask.Companion.NAME`
> * `Appendable.appendConfigsFromDir()`
> * `ByteArray.toHex()`
> * `FileHasher.calculateDirHash()`
> * `String.jsQuoted()`
>
> **棄用週期**：
>
> - 2.2.0：使用 `KotlinJsIrLink.mode` 屬性時回報警告
> - 2.2.0：使用 `NodeJsSetupTask.Companion.NAME` 屬性與函式時回報警告
> - 2.2.20：使用 `JsIrBinary.generateTs` 屬性時回報警告
> - 2.3.0：將警告提升為錯誤
> - 2.4.0：移除這些 API

### 棄用已遷移的 D8 與 Binaryen 屬性 {id="deprecate-migrated-d8-and-binaryen-properties"}

> **問題**：[KT-81006](https://youtrack.jetbrains.com/issue/KT-81006)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：下列屬性已棄用，因為它們已從 `org.jetbrains.kotlin.gradle.targets.js` 套件遷移至 `org.jetbrains.kotlin.gradle.targets.wasm` 套件：
> 
> * `binaryen.BinaryenEnvSpec`
> * `binaryen.BinaryenExtension`
> * `binaryen.BinaryenPlugin`
> * `binaryen.BinaryenRootPlugin`
> * `BinaryenSetupTask.Companion.NAME`
> * `d8.D8EnvSpec`
> * `d8.D8Plugin`
> * `D8SetupTask.Companion.NAME`
>
> **棄用週期**：
>
> - 2.2.0：回報警告
> - 2.3.0：將警告提升為錯誤
> - 2.4.0：移除這些屬性

### 棄用 `NodeJsExec` DSL 中的 `create()` 函式 {id="deprecate-create-function-in-nodejsexec-dsl"}

> **問題**：[KT-81004](https://youtrack.jetbrains.com/issue/KT-81004)、[KT-85179](https://youtrack.jetbrains.com/issue/KT-85179)
>
> **組件**：Gradle
>
> **不相容變更類型**：source, binary
>
> **簡短摘要**：`NodeJsExec` DSL 的伴隨物件中的 `create()` 函式已遭棄用。請改用 `register()` 函式。
>
> **棄用週期**：
>
> - 2.1.20：回報警告
> - 2.3.0：將警告提升為錯誤
> - 2.4.0：隱藏該函式
> - 2.5.0：移除該函式

### 棄用 `kotlinOptions` DSL 中的屬性 {id="deprecate-properties-in-kotlinoptions-dsl"}

> **問題**：[KT-76720](https://youtrack.jetbrains.com/issue/KT-76720)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：自 Kotlin 2.2.0 起，透過 `kotlinOptions` DSL 以及相關的 `KotlinCompile<KotlinOptions>` 任務介面來設定編譯器選項的功能已被棄用，建議改用新的 `compilerOptions` DSL。Kotlin 2.3.0 延續了對 `kotlinOptions` 介面中所有屬性的棄用週期。若要遷移，請使用 `compilerOptions` DSL 來設定編譯器選項。有關遷移指引，請參閱[從 `kotlinOptions {}` 遷移至 `compilerOptions {}`](gradle-compiler-options.md#migrate-from-kotlinoptions-to-compileroptions)。
>
> **棄用週期**：
>
> - 2.0.0：對 `kotlinOptions` DSL 回報警告
> - 2.2.0：將警告提升為錯誤，並棄用 `kotlinOptions` 中的所有屬性
> - 2.3.0：對 `kotlinOptions` 中的所有屬性將警告提升為錯誤

### 棄用 `kotlinArtifacts` API {id="deprecate-kotlinartifacts-api"}

> **問題**：[KT-77066](https://youtrack.jetbrains.com/issue/KT-77066)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：實驗性的 `kotlinArtifacts` API 已遭棄用。請使用 Kotlin Gradle 外掛程式中現有的 DSL 來[建置最終原生二進位檔](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)。如果這不足以支援遷移，請在[此 YouTrack 問題](https://youtrack.jetbrains.com/issue/KT-74953)中留下評論。
>
> **棄用週期**：
>
> - 2.2.0：使用 `kotlinArtifacts` API 時回報警告
> - 2.3.0：將此警告提升為錯誤
> - 2.4.0：移除該 API

### 移除 `kotlin.mpp.resourcesResolutionStrategy` Gradle 屬性 {id="remove-kotlin-mpp-resourcesresolutionstrategy-gradle-property"}

> **問題**：[KT-74955](https://youtrack.jetbrains.com/issue/KT-74955)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：先前 `kotlin.mpp.resourcesResolutionStrategy` Gradle 屬性因未被使用而被棄用。在 Kotlin 2.3.0 中，該 Gradle 屬性已被完全移除。
>
> **棄用週期**：
>
> - 2.2.0：回報組態期診斷
> - 2.3.0：移除該 Gradle 屬性

### 棄用多平台 IDE 匯入的舊模式 {id="deprecated-old-mode-of-multiplatform-ide-import"}

> **問題**：[KT-61127](https://youtrack.jetbrains.com/issue/KT-61127)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：在 Kotlin 2.3.0 之前，我們支援多種多平台 IDE 匯入模式。現在，舊模式已遭棄用，僅保留一種可用模式。先前，舊模式是透過 `kotlin.mpp.import.enableKgpDependencyResolution=false` Gradle 屬性啟用的。現在使用此屬性將會觸發棄用警告。
>
> **棄用週期**：
>
> - 2.3.0：使用 `kotlin.mpp.import.enableKgpDependencyResolution=false` Gradle 屬性時回報警告

### 移除用於停用精確編譯備份的屬性 {id="remove-properties-to-disable-precise-compilation-backup"}

> **問題**：[KT-81038](https://youtrack.jetbrains.com/issue/KT-81038)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 1.9.0 引入了一種用於增量編譯的實驗性最佳化，稱為精確編譯備份 (precise compilation backup)。經過成功測試後，此最佳化在 Kotlin 2.0.0 中預設啟用。Kotlin 2.3.0 移除了用於退出此最佳化的 `kotlin.compiler.preciseCompilationResultsBackup` 與 `kotlin.compiler.keepIncrementalCompilationCachesInMemory` Gradle 屬性。
>
> **棄用週期**：
>
> - 2.1.20：回報警告
> - 2.3.0：移除這些屬性

### 棄用 `CInteropProcess` 中的 `destinationDir` {id="deprecate-destinationdir-in-cinteropprocess"}

> **問題**：[KT-74910](https://youtrack.jetbrains.com/issue/KT-74910)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：`CInteropProcess` 任務中的 `destinationDir` 屬性已遭棄用。請改用 `CInteropProcess.destinationDirectory.set()` 函式。
>
> **棄用週期**：
>
> - 2.1.0：使用 `destinationDir` 屬性時回報警告
> - 2.2.0：將此警告提升為錯誤
> - 2.3.0：隱藏 `destinationDir` 屬性

### 棄用 `CInteropProcess` 中的 `konanVersion` {id="deprecate-konanversion-in-cinteropprocess"}

> **問題**：[KT-74911](https://youtrack.jetbrains.com/issue/KT-74911)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：`CInteropProcess` 任務中的 `konanVersion` 屬性已遭棄用。請改用 `CInteropProcess.kotlinNativeVersion`。
>
> **棄用週期**：
>
> - 2.1.0：使用 `konanVersion` 屬性時回報警告
> - 2.2.0：將此警告提升為錯誤
> - 2.3.0：隱藏 `konanVersion` 屬性

### 移除 `KotlinCompile.classpathSnapshotProperties` 屬性 {id="remove-kotlincompile-classpathsnapshotproperties-properties"}

> **問題**：[KT-76177](https://youtrack.jetbrains.com/issue/KT-76177)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：`kotlin.incremental.useClasspathSnapshot` Gradle 屬性已在 Kotlin 2.2.0 中移除。在 Kotlin 2.3.0 中，下列屬性也一併移除：
> * `KotlinCompile.classpathSnapshotProperties.useClasspathSnapshot`
> * `KotlinCompile.classpathSnapshotProperties.classpath`
>
> **棄用週期**：
>
> - 2.0.20：透過警告棄用 `kotlin.incremental.useClasspathSnapshot` 屬性
> - 2.2.0：移除 `kotlin.incremental.useClasspathSnapshot` 屬性
> - 2.3.0：移除 `KotlinCompile.classpathSnapshotProperties.useClasspathSnapshot` 與 `KotlinCompile.classpathSnapshotProperties.classpath` 屬性

### 棄用 `getPluginArtifactForNative()` 函式 {id="deprecate-getpluginartifactfornative-function"}

> **問題**：[KT-78870](https://youtrack.jetbrains.com/issue/KT-78870)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：在 Kotlin 2.2.20 中，[`getPluginArtifactForNative()` 函式已遭棄用](whatsnew2220.md#reduced-size-of-kotlin-native-distribution)。請改用 [`getPluginArtifact()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-compiler-plugin-support-plugin/get-plugin-artifact.html) 函式。
>
> **棄用週期**：
>
> - 2.2.20：回報警告
> - 2.3.0：將警告提升為錯誤
> - 2.4.0：移除該函式

### 變更註冊所有產生原始碼的方法 {id="change-the-approach-to-registering-all-generated-sources"}

> **問題**：[KT-45161](https://youtrack.jetbrains.com/issue/KT-45161)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：Kotlin 2.3.0 在 [`KotlinSourceSet`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/) 介面中引入了全新的[實驗性](components-stability.md#stability-levels-explained) API，讓您可以在 Gradle 專案中[註冊產生的原始碼](gradle-configure-project.md#register-generated-sources)。先前，您可以使用 [`kotlin`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/kotlin.html) 屬性來存取所有產生的原始碼。從 Kotlin 2.3.0 開始，若您的外掛程式或建置邏輯需要存取所有產生的原始碼，請改用 [`allKotlinSources`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/all-kotlin-sources.html) 屬性。
>
> **遷移建議**：
> * 若要註冊產生的原始碼，請使用 [`generatedKotlin`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/generated-kotlin.html) 屬性。
> * 若要存取所有原始碼（包含非產生的原始碼），請使用 [`allKotlinSources`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/all-kotlin-sources.html) 屬性。

### 棄用 `kotlin.publishJvmEnvironmentAttribute` 屬性 {id="deprecate-kotlin-publishjvmenvironmentattribute-property"}

> **問題**：[KT-83678](https://youtrack.jetbrains.com/issue/KT-83678)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：在 Kotlin 2.3.20 中，`kotlin.publishJvmEnvironmentAttribute` 屬性已遭棄用。此屬性原本允許為多平台程式庫停用發布 `org.gradle.jvm.environment` 屬性。從 Kotlin 2.0.20 開始，預設會發布 `org.gradle.jvm.environment` 以確保常規的相依性解析。
>
> **棄用週期**：
>
> - 2.3.20：回報警告
> - 2.4.0：移除該屬性

### 棄用 `CleanableStore` 介面與 `CleanDataTask` 類別 {id="deprecate-cleanablestore-interface-and-cleandatatask-class"}

> **問題**：[KT-78104](https://youtrack.jetbrains.com/issue/KT-78104)、[KT-77241](https://youtrack.jetbrains.com/issue/KT-77241)
>
> **組件**：Gradle
>
> **不相容變更類型**：source, binary, behavioral
>
> **簡短摘要**：`CleanableStore` 介面、`CleanDataTask` 類別以及 `DownloadableFile` 類別已遭棄用，因為它們已不再使用。
>
> 因此，下列 Gradle 任務也一併移除：`yarnKotlinClean`、`binaryenKotlinClean`、`d8KotlinClean`、`wasmtimeKotlinClean` 以及 `nodeKotlinClean`。
>
> **棄用週期**：
>
> - 2.3.20：回報警告
> - 2.4.20：將警告提升為錯誤
> - 2.5.0：移除該類別、介面以及相關的 Gradle 任務

### 棄用 `kotlin.kmp.isolated-projects.support` Gradle 屬性 {id="deprecate-kotlin-kmp-isolated-projects-support-gradle-property"}

> **問題**：[KT-79257](https://youtrack.jetbrains.com/issue/KT-79257)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：由於多平台專案預設已相容於隔離專案 (isolated projects)，且沒有其他選項，因此 `kotlin.kmp.isolated-projects.support` Gradle 屬性已遭棄用。
>
> **棄用週期**：
>
> - 2.3.20：回報警告

### 棄用 `kotlin.mpp.enableKotlinToolingMetadataArtifact` Gradle 屬性 {id="deprecate-kotlin-mpp-enablekotlintoolingmetadataartifact-gradle-property"}

> **問題**：[KT-79924](https://youtrack.jetbrains.com/issue/KT-79924)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：由於現在一律會為多平台專案產生 `kotlin-tooling-metadata.json` 產物，因此 `kotlin.mpp.enableKotlinToolingMetadataArtifact` Gradle 屬性已遭棄用。
>
> **棄用週期**：
>
> - 2.3.20：回報警告
> - 2.4.0：移除支援

### 棄用 `LanguageSettings.enableLanguageFeature` DSL {id="deprecate-languagesettings-enablelanguagefeature-dsl"}

> **問題**：[KT-82323](https://youtrack.jetbrains.com/issue/KT-82323)、[KT-82847](https://youtrack.jetbrains.com/issue/KT-82847)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：`LanguageSettings.enableLanguageFeature` DSL 公開了僅供 Kotlin 編譯器測試使用的內部編譯器設定。因此，該 DSL 已遭棄用。
>
> **棄用週期**：
>
> - 2.3.20：使用 `LanguageSettings.enableLanguageFeature` 時回報警告
> - 2.4.0：將警告提升為錯誤

### 棄用「行程外 (out of process)」編譯器執行策略 {id="deprecate-out-of-process-compiler-execution-strategy"}

> **問題**：[KT-83125](https://youtrack.jetbrains.com/issue/KT-83125)
>
> **組件**：Gradle
>
> **不相容變更類型**：source
>
> **簡短摘要**：[建置工具 API](build-tools-api.md) 不支援「行程外 (out of process)」[編譯器執行策略](compiler-execution-strategy.md)，且它是可用的最慢策略。在 Kotlin 2.3.20 中，此策略已遭棄用，建議改用「daemon」和「行程內 (in process)」編譯器執行策略。
>
> **棄用週期**：
>
> - 2.3.20：回報警告
> - 2.4.0：移除「行程外 (out of process)」編譯器執行策略

## 建置工具移除 {id="build-tool-removal"}

### 移除對 Ant 的支援 {id="remove-support-for-ant"}

> **問題**：[KT-75875](https://youtrack.jetbrains.com/issue/KT-75875)
>
> **組件**：Ant
>
> **簡短摘要**：Kotlin 2.3.0 移除了對作為建置工具的 Ant 的支援。請改用 [Gradle](gradle.md) 或 [Maven](maven.md)。
>
> **棄用週期**：
>
> - 2.2.0：回報警告
> - 2.3.0：移除支援