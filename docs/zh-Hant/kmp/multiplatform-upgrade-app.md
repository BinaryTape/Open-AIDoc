[//]: # (title: 原生 UI：REST API 請求的共享邏輯)

<secondary-label ref="IntelliJ IDEA"/>
<secondary-label ref="Android Studio"/>

本教學示範如何共享特定業務邏輯的程式碼，同時使用原生程式碼實作各自獨立的 UI。
有關同時共享邏輯與 UI 的範例，請參閱[完全共享程式碼：時區選擇器應用程式](compose-multiplatform-new-project.md)。

你將建立一個應用程式，從 [Launch Library 2](https://lldev.thespacedevs.com/docs) REST API 擷取最近一次成功太空發射的資訊並顯示結果。
網路與資料序列化程式碼將在 iOS 與 Android 之間共享。

要從 Kotlin Multiplatform IDE 精靈建立的專案達到最終成果，你將會：

1. [設定通用與平台專屬的相依性](#add-dependencies)
2. [設定 API 請求與用於儲存回應的資料模型](#set-up-api-requests)
3. 在原生 UI 中取用並顯示資料：
   * [更新 Android UI](#update-native-android-ui) 
   * [更新 iOS UI](#update-native-ios-ui)。
     你將能夠嘗試兩種不同的程式庫，將 Kotlin 協同程式整合至 Swift 程式碼中。

> 專案的最終狀態可在我們 GitHub 存儲庫的兩個分支中取得，分別採用不同的 iOS 協同程式解決方案：
> * [`main`](https://github.com/kotlin-hands-on/get-started-with-kmp/tree/main) 分支包含 KMP-NativeCoroutines 的實作，
> * [`main-skie`](https://github.com/kotlin-hands-on/get-started-with-kmp/tree/main-skie) 分支包含 SKIE（Kotlin-Swift 互通性程式庫）的實作。
>
{style="tip"}

## 建立專案 {id="create-a-project"}

在安裝好 IDE 以及 Kotlin Multiplatform IDE 外掛程式後，建立一個新的 Kotlin Multiplatform 專案：

1. 在 IntelliJ IDEA 中，選取 **File** | **New** | **Project**。
2. 在左側面板中，選取 **Kotlin Multiplatform**。
3. 在 **New Project** 視窗中指定以下欄位：

    * **Name**：GreetingKMP
    * **Project ID**（用作套件名稱）：com.jetbrains.greetingkmp

4. 選取 **Android** 與 **iOS** 目標。
   針對 iOS，選取 **Do not share UI** 選項以保持原生 UI。
5. 點擊 **Create**。

   ![建立 Kotlin Multiplatform 專案](create-first-multiplatform-app.png){width=700}

首次匯入需要幾分鐘的時間。
完成後，請確保所有環境預檢項目均顯示為綠色（**View | Tool Windows | Projects Environment Preflight Checks**）。

## 檢視專案結構 {id="examine-the-project-structure"}

在 IntelliJ IDEA 中，展開 `GreetingKMP` 資料夾。

該 Kotlin Multiplatform 專案包含以下模組：

* **androidApp** 是一個建置 Android 應用程式的 Kotlin 模組。它使用 Gradle 作為建構系統。
  **androidApp** 模組依賴並將 **sharedLogic** 模組當作一般的 Android 程式庫使用。
* **iosApp** 是建置 iOS 應用程式的 Xcode 專案。
* **sharedLogic** 是 multiplatform 模組，包含 Android 與 iOS 應用程式共享的邏輯。
* **sharedUI** 是包含使用 Compose Multiplatform 實作 UI 程式碼的模組。
  在此專案中，**sharedUI** 僅供 Android 應用程式使用，但只要有需要，隨時可以擴充至其他目標。
  在 Android 上，[Compose Multiplatform 呼叫會直接轉換為 Jetpack Compose](compose-multiplatform-jetpack-libraries.md)，
  因此在此特定設定下不會有額外開銷。

除 **iosApp** 之外的每個模組都使用 Gradle 作為建構系統。
**iosApp** 模組則是使用 Xcode 建置，Xcode 會叫用 Kotlin Gradle 建置從 **sharedLogic** 模組建立一個 iOS 架構。
這是 Kotlin Multiplatform 中*直接 iOS 整合 (direct iOS integration)* 的範例。

> 若要進一步了解建置 Kotlin for iOS 的相關資訊，請參閱 [iOS 整合方法](multiplatform-ios-integration-overview.md)。
> 
{style="tip"}

## 新增相依性 {id="add-dependencies"}

你的專案需要以下 multiplatform 程式庫：

* [`kotlinx-datetime`](https://github.com/Kotlin/kotlinx-datetime)，用於處理與格式化時間戳記。
* [Ktor](https://ktor.io/)，一個透過 HTTP 傳送與擷取資料的架構。
* [`kotlinx.coroutines`](https://github.com/Kotlin/kotlinx.coroutines)，使用協同程式流程 (flow) 以非同步方式處理網路呼叫。
* [`kotlinx.serialization`](https://github.com/Kotlin/kotlinx.serialization)，將 API 的 JSON 回應還原序列化為 Kotlin 物件。

所有平台專屬程式碼均已封裝在這些程式庫的平台成品中，
因此你無需自行實作平台專屬的呼叫。

原生 iOS UI 將需要額外的程式庫，以在 Swift 與 Kotlin 之間橋接非同步程式碼。
此設定將在通用 API 準備就緒可供取用後，於[更新原生 iOS UI](#update-native-ios-ui) 一節中介紹。

### 更新 Gradle 版本目錄 {id="update-the-gradle-version-catalog"}

將以下項目新增至 `gradle/libs.versions.toml`，然後同步 Gradle 檔案，使這些參照在組建組態程式碼中可用：

```toml
[versions]
# ...
kotlinx-coroutines = "%coroutinesVersion%"
kotlinx-datetime = "%dateTimeVersion%"
ktor = "%ktorVersion%"

[libraries]
# ...
kotlinx-coroutines = { module = "org.jetbrains.kotlinx:kotlinx-coroutines-core", version.ref = "kotlinx-coroutines" }
kotlinx-datetime = { module = "org.jetbrains.kotlinx:kotlinx-datetime", version.ref = "kotlinx-datetime" }
ktor-client-core = { module = "io.ktor:ktor-client-core", version.ref = "ktor" }
ktor-client-content-negotiation = { module = "io.ktor:ktor-client-content-negotiation", version.ref = "ktor" }
ktor-serialization-kotlinx-json = { module = "io.ktor:ktor-serialization-kotlinx-json", version.ref = "ktor" }
ktor-client-darwin = { module = "io.ktor:ktor-client-darwin", version.ref = "ktor" }
ktor-client-android = { module = "io.ktor:ktor-client-android", version.ref = "ktor" }

[plugins]
# ...
kotlinSerialization = { id = "org.jetbrains.kotlin.plugin.serialization", version.ref = "kotlin" }
```

### 將相依性新增至對應的原始碼集 {id="add-dependencies-to-corresponding-source-sets"}

在 `sharedLogic/build.gradle.kts` 檔案中，將程式庫參照新增至對應的原始碼集：

```kotlin
plugins {
    // ...
    alias(libs.plugins.kotlinSerialization)
}

kotlin {
    sourceSets {
        commonMain.dependencies {
            // ...
            // Kotlin Multiplatform Gradle 外掛程式會自動
            // 為協同程式和 datetime 新增平台專屬成品
            implementation(libs.kotlinx.coroutines)
            implementation(libs.kotlinx.datetime)
            // 主要 Ktor 相依項
            implementation(libs.ktor.client.core)
            // 允許 Ktor 使用特定格式序列化的相依項
            implementation(libs.ktor.client.content.negotiation)
            implementation(libs.ktor.serialization.kotlinx.json)
        }
        androidMain.dependencies {
            // 提供 Ktor 的 Android 引擎
            implementation(libs.ktor.client.android)
        }
        iosMain.dependencies {
            // 提供 Ktor 的 Darwin 引擎
            implementation(libs.ktor.client.darwin)
        }
    }
}
```

同步 Gradle 檔案：按兩下 **Shift 鍵**，然後尋找並執行 **Sync Project with Gradle Files** 指令。

> 有關如何管理 multiplatform 相依性的詳細資訊，
> 請參閱[新增 multiplatform 程式庫相依性](multiplatform-add-dependencies.md)。
>
{style="tip"}

## 設定 API 請求 {id="set-up-api-requests"}

你將使用 [Launch Library API](https://lldev.thespacedevs.com/docs) 擷取資料，
具體來說是從 **/2.3.0/launches** 端點擷取發射清單。

### 建立資料模型 {id="create-a-data-model"}

在 `sharedLogic/src/commonMain/.../greetingkmp` 目錄中，建立一個新的 `RocketLaunch.kt` 檔案，
並新增一個資料類別來儲存來自 Launch Library API 的資料：

```kotlin
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

// @Serializable 指示 kotlinx.serialization 外掛程式
// 為該類別自動產生預設的序列化器
@Serializable
data class RocketLaunch(
    // @SerialName 重新定義欄位名稱，使屬性名稱
    // 在序列化格式中更具可讀性
    @SerialName("id")
    val id: String,
    @SerialName("name")
    val missionName: String,
    @SerialName("net")
    val launchDateUTC: String,
    @SerialName("status")
    val status: LaunchStatus,
)

@Serializable
data class LaunchStatus(
    @SerialName("id")
    val id: Int,
    @SerialName("name")
    val name: String,
)

@Serializable
data class LaunchListResponse(
    @SerialName("results")
    val results: List<RocketLaunch>,
)
```

### 連接 HTTP 用戶端 {id="connect-http-client"}

1. 在 `sharedLogic/src/commonMain/.../greetingkmp` 目錄中，建立一個新的 `RocketComponent` 類別。
2. 新增 `httpClient` 屬性，並使用它從 HTTP GET 請求的結果建構最終字串：

    ```kotlin
    import io.ktor.client.HttpClient
    import io.ktor.client.call.body
    import io.ktor.client.plugins.contentnegotiation.ContentNegotiation
    import io.ktor.client.request.get
    import io.ktor.serialization.kotlinx.json.json
    import kotlinx.datetime.TimeZone
    import kotlinx.datetime.toLocalDateTime
    import kotlinx.serialization.json.Json
    import kotlin.time.Instant
    
    class RocketComponent {
        private val httpClient = HttpClient {
            // ContentNegotiation Ktor 外掛程式與 JSON 序列化器
            // 會將 GET 請求的結果還原序列化
            install(ContentNegotiation) {
                json(Json {
                    // 產生更具可讀性的 JSON
                    prettyPrint = true
                    // 允許非標準的 JSON 輸入，
                    // 例如未加引號的鍵和字串值
                    isLenient = true
                    // 忽略模型中尚未宣告的鍵
                    ignoreUnknownKeys = true
                })
            }
        }

        // 回傳最新一次成功發射的日期字串。
        // 標記為 suspending，因為它呼叫了
        // suspending 的 httpClient.get() 函式
        private suspend fun getDateOfLastSuccessfulLaunch(): String {
            // 非同步擷取有關火箭發射的資訊
            val response: LaunchListResponse =
                httpClient.get("https://lldev.thespacedevs.com/2.3.0/launches/previous/?mode=list&limit=10&format=json").body()
            // 取得最新一次成功的發射。
            // 在回應中，發射記錄依從新到舊排序，
            // 且成功的發射標記為 'status.id' 3
            val lastSuccessLaunch = response.results.first { it.status.id == 3 }
            // 將發射時間戳記轉換為本機時間
            val date = Instant.parse(lastSuccessLaunch.launchDateUTC)
                .toLocalDateTime(TimeZone.currentSystemDefault())

            // 日期以 "MMMM D, YYYY" 格式顯示，
            // 例如 "JULY 15, 2026"
            return "${date.month} ${date.day}, ${date.year}"
        }

        // 使用 suspending 的 getDateOfLastSuccessfulLaunch() 函式
        // 為 UI 建構最終字串
        suspend fun launchPhrase(): String =
            try {
                "The last successful launch was on ${getDateOfLastSuccessfulLaunch()} 🚀"
            } catch (e: Exception) {
                println("Exception during getting the date of the last successful launch $e")
                "Error occurred"
            }
    }
    ```

   Suspending 函式只能從協同程式或其他 suspending 函式中呼叫。
   例如，`httpClient.get()` 是一個 suspending 函式，因為它需要透過網路非同步擷取資料而不阻塞執行緒。
   由於 `getDateOfLastSuccessfulLaunch()` 函式呼叫了 `httpClient.get()`，因此它也標記了 `suspend` 關鍵字。

### 建立協同程式 flow {id="create-a-coroutine-flow"}

當你需要產生一系列的值時，可以使用 [flow](https://kotlinlang.org/docs/flow.html)，
而不僅僅是呼叫 suspending 函式。
Flow 可以在數值產生時發射一系列的值，而不是像 suspending 函式那樣只回傳單一值。

1. 開啟 `sharedLogic/src/commonMain/kotlin` 目錄中的 `Greeting.kt` 檔案。
2. 更新 `Greeting` 類別中的 `greet()` 函式以回傳字串的 `Flow`，
   主要是為了適應網路請求。
   在 `Flow` 中，使用 `RocketComponent` 屬性發射發射日期：

    ```kotlin
    import kotlinx.coroutines.delay
    import kotlinx.coroutines.flow.Flow
    import kotlinx.coroutines.flow.flow
    import kotlin.random.Random
    import kotlin.time.Duration.Companion.seconds
    
    class Greeting {
        private val platform = getPlatform()
   
        // 儲存最新一次成功發射的日期
        private val rocketComponent = RocketComponent()
        // 建構並非同步逐一發射問候字串
        fun greet(): Flow<String> = flow {
            emit(if (Random.nextBoolean()) "Hi!" else "Hello!")
            delay(1.seconds)
            emit("Guess what this is! > ${platform.name.reversed()}")
            emit(rocketComponent.launchPhrase())
        }
    }
    ```

    該 `Flow` 是使用包裹了可暫停區塊的 [`flow()`](https://kotlinlang.org/api/kotlinx.coroutines/kotlinx-coroutines-core/kotlinx.coroutines.flow/flow.html)
    建構器函式建立的。

`greet()` 函式現在回傳 `Flow<String>` 而非單一 `String`。
你的原生 UI 程式碼將匯入 `Greeting` 類別並收集 (collect) `greet()` 函式所發射的字串。

按照以下各節所示，在原生 UI 中實作對應的變更。

## 更新原生 Android UI {id="update-native-android-ui"}

由於共享模組與 Android 應用程式都是用 Kotlin 編寫的，因此從 Android 端使用共享程式碼非常直觀。

### 引入 ViewModel {id="introduce-a-view-model"}

在 Android 開發中，ViewModel 通常用於在 [Android activity](https://developer.android.com/guide/components/activities/intro-activities) 的整個生命週期中
管理與 UI 相關的資料。
你的應用程式變得越來越複雜，因此它也可以從 ViewModel 中獲益。
ViewModel 將儲存從 Launch Library API 接收到的資料，並提供給 UI。

在 `sharedUI/src/commonMain/.../greetingkmp` 目錄中，建立一個新的 `MainViewModel` 類別，該類別繼承自 multiplatform AndroidX 程式庫的 `[ViewModel](https://developer.android.com/reference/kotlin/androidx/lifecycle/ViewModel)`，
以使用 Android 的生命週期機制和組態追蹤：

```kotlin
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

class MainViewModel: ViewModel() {
    // StateFlow 是一種持有單一目前狀態值的 flow
    val greetingList: StateFlow<List<String>>
        // 明確的支援欄位在類別外部是唯讀的，
        // 在內部則是可變的
        field = MutableStateFlow<List<String>>(listOf())

    // 收集 Greeting().greet() 呼叫所發射的所有字串
    init {
        // 在此 ViewModel 所屬的協同程式中啟動收集。
        // 它在 ViewModel 保留期間保持作用中，
        // 並在 ViewModel 清除時自動取消。
        viewModelScope.launch {
            // 將每個新片語附加到 greetingList
            Greeting().greet().collect { phrase ->
                greetingList.update { list -> list + phrase }
            }
        }
    }
}
```

### 使用 ViewModel 的 flow {id="use-the-view-model-s-flow"}

在 `sharedUI/src/commonMain/.../greetingkmp` 中，開啟 `App.kt` 檔案，
並取代先前的實作以使用新實作的 ViewModel。

當 flow 發射新值時，組合 (composition) 會更新以逐一顯示問候片語：

```kotlin
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.compose.runtime.getValue
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.compose.material3.HorizontalDivider
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.ui.unit.dp

@Composable
@Preview
fun App(mainViewModel: MainViewModel = viewModel()) {
    MaterialTheme {
        // 從 ViewModel 的 flow 收集 greetingList 的值，
        // 並以具備生命週期感知的方式將其呈現為可組合狀態
        val greetings by mainViewModel.greetingList.collectAsStateWithLifecycle()

        // 以欄 (Column) 的形式呈現問候片語，並以分隔線分隔
        Column(
            modifier = Modifier
                .safeContentPadding()
                .fillMaxSize(),
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            greetings.forEach { greeting ->
                Text(greeting)
                HorizontalDivider()
            }
        }
    }
}
```

### 新增網際網路存取權限 {id="add-internet-access-permission"}

若要允許 Android 應用程式存取網際網路，
請將以下權限新增至 `androidApp/src/main/AndroidManifest.xml` 檔案中：

```xml
<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <uses-permission android:name="android.permission.INTERNET"/>
    <!-- 清單的其餘部分 -->
</manifest>
```

### 執行應用程式 {id="run-the-app"}

若要查看最終結果，請執行你的 **androidApp** 運行配置。

> 關於建立新模擬器或在實體裝置上執行應用程式的詳細資訊，請參閱[建置並執行 Kotlin Multiplatform 應用程式](build-and-run-kmp.md)。
>
{style="note"}

![Android 最終結果](multiplatform-mobile-upgrade-android.png){width=350}

## 更新原生 iOS UI {id="update-native-ios-ui"}

對於專案的 iOS 部分，你將使用 ViewModel 模式（就像在 Android 應用程式中所做的那樣）
將 UI 連接至 `sharedLogic` 模組。
該模組已在 `ContentView.swift` 檔案中使用 `import SharedLogic` 宣告匯入。

iOS 應用程式的程式碼包含在 `iosApp/iosApp` 目錄中：
`ContentView.swift` 包含大部分邏輯，而 `iOSApp.swift` 包含應用程式的進入點。

### 引入 `ViewModel` {id="introduce-a-viewmodel"}

在 `iosApp/ContentView.swift` 檔案中，為 `ContentView` 建立一個 `ViewModel` 類別，用於為其準備與管理資料。
使用以下程式碼取代整個檔案：

```swift
import SwiftUI
import SharedLogic

struct ContentView: View {
    // 讓檢視訂閱下方宣告為 ObservableObject 的 ViewModel
    @ObservedObject private(set) var viewModel: ViewModel

    var body: some View {
        ListView(phrases: viewModel.greetings)
            // 使用 .task 修飾符呼叫 startObserving() 函式以支援並行
            .task { await self.viewModel.startObserving() }
    }
}

// ViewModel 宣告為 ContentView 的擴充，
// 因為它們緊密相連
extension ContentView {
    @MainActor
    class ViewModel: ObservableObject {
        // 此屬性旨在保存 ViewModel 的 flow 所發射的問候片語
        @Published var greetings: [String] = []
        
        func startObserving() {
            // 實作取決於所選的 iOS 協同程式程式庫（見下文）
        }
    }
}

struct ListView: View {
    let phrases: Array<String>

    var body: some View {
        List(phrases, id: \.self) {
            Text($0)
        }
    }
}
```

SwiftUI 將 ViewModel（`ContentView.ViewModel`）與檢視（`ContentView`）連接起來：

* `ContentView.ViewModel` 類別宣告為 `ObservableObject`，使其能夠回報變更。
  `ContentView` 中 `viewModel` 屬性的 `@ObservedObject` 包裝函式會讓檢視訂閱這些變更。
* 帶有 `@Published` 包裝函式的 `greetings` 屬性若發生變更，會觸發 
  SwiftUI 更新 `ContentView`。

現在你需要使用可取用 Swift 中 Kotlin flow 的可用 KMP 程式庫之一，來實作 `startObserving()` 函式。

### 選擇在 Swift 中取用 Kotlin flow 的程式庫 {id="choose-a-library-for-consuming-kotlin-flows-in-swift"}

在本教學中，你可以使用 [SKIE](https://skie.touchlab.co/) 或 [KMP-NativeCoroutines](https://github.com/rickclephas/KMP-NativeCoroutines) 程式庫
來協助你在 iOS 中處理 flow。
兩者都是開源解決方案，支援 flow 的取消與泛型，
而這是 Kotlin/Native 編譯器預設尚未提供的功能：

* KMP-NativeCoroutines 程式庫透過產生必要的包裝函式，協助你從 iOS 端取用 suspending 函式與 flow。
  KMP-NativeCoroutines 支援 Swift 的 `async`/`await` 功能以及 Combine 和 RxSwift。
  使用 KMP-NativeCoroutines 需要在 iOS 專案中新增 SwiftPM 或 CocoaPod 相依性。
* SKIE 程式庫增強了 Kotlin 編譯器產生的 Objective-C API：SKIE 將 flow 轉換為 Swift 的 `AsyncSequence` 等價物。SKIE 直接支援 Swift 的 `async`/`await`，沒有執行緒限制，並具備自動雙向取消功能（Combine 和 RxSwift 需要配接器）。SKIE 還提供其他功能，以從 Kotlin 產生對 Swift 友善的 API，
  包括將各種 Kotlin 型別橋接至 Swift 的等價型別。它也不需要在 iOS 專案中新增額外相依性。

  > 最新版本的 SKIE 可能不支援最新的 Kotlin 穩定版本。
  > 請查看[最新版本的變更記錄](https://skie.touchlab.co/category/changelog)
  > 以確認要降級至哪個 Kotlin 版本。

### 選項 1. 設定 KMP-NativeCoroutines {initial-collapse-state="collapsed" collapsible="true" id="option-1-configure-kmp-nativecoroutines"}

更新組建指令碼以包含 KMP-NativeCoroutines 相依性：

1. 將 KMP-NativeCoroutines 版本與外掛程式參照新增至 Gradle [版本目錄](https://docs.gradle.org/current/userguide/version_catalogs.html)：

    ```toml
    [versions]
    kmpNativeCoroutines = "%kmpncVersion%"
    
    [plugins]
    kmpNativeCoroutines = { id = "com.rickclephas.kmp.nativecoroutines", version.ref = "kmpNativeCoroutines" }
    ```

2. 在專案的根目錄 `build.gradle.kts` 檔案中（**不是** `sharedLogic/build.gradle.kts` 檔案），
   將 KMP-NativeCoroutines 外掛程式新增至 `plugins {}` 區塊：

    ```kotlin
    plugins {
        // ...
        alias(libs.plugins.kmpNativeCoroutines) apply false
    }
    ```

3. 在 `sharedLogic/build.gradle.kts` 檔案中，將 KMP-NativeCoroutines 外掛程式新增至 `plugins {}` 區塊：

    ```kotlin
    plugins {
        // ...
        alias(libs.plugins.kmpNativeCoroutines)
    }
    ```

4. 在同一個 `sharedLogic/build.gradle.kts` 檔案中，選擇採用實驗性的 `@ObjCName` 註解：

    ```kotlin
    kotlin {
        // ...
        sourceSets {
            all {
                languageSettings {
                    optIn("kotlin.experimental.ExperimentalObjCName")
                }
            }
            // ...
        }
    }
    ```

5. 按兩下 **Shift 鍵**，然後尋找並執行 **Sync Project with Gradle Files** 指令。

#### 使用 KMP-NativeCoroutines 標記 flow {id="mark-the-flow-with-kmp-nativecoroutines"}

1. 開啟 `sharedLogic/src/commonMain/kotlin` 目錄中的 `Greeting.kt` 檔案。
2. 為 `greet()` 函式新增 `@NativeCoroutines` 註解。
   這會使外掛程式產生程式碼，以支援在 iOS 上的正確 flow 處理：

   ```kotlin
    import com.rickclephas.kmp.nativecoroutines.NativeCoroutines
    
    class Greeting {
        // ...
       
        @NativeCoroutines
        fun greet(): Flow<String> = flow {
            // ...
        }
    }
    ```

#### 在 Xcode 中使用 SwiftPM 匯入程式庫 {id="import-the-library-using-swiftpm-in-xcode"}

安裝使用 `async/await` 機制所需的 KMP-NativeCoroutines Swift 套件部分：

1. 前往 **File | Open Project in Xcode**。
2. 在 Xcode 中，在左側功能表中的 `iosApp` 專案上按一下右鍵，然後選取 **Add Package Dependencies**。
3. 在搜尋列中，輸入套件名稱：

     ```none
    https://github.com/rickclephas/KMP-NativeCoroutines.git
    ```

   ![匯入 KMP-NativeCoroutines](multiplatform-import-kmp-nativecoroutines.png){width=700}

4. 在 **Dependency Rule** 下拉式功能表中，選取 **Exact Version** 項目並在相鄰欄位中輸入 `%kmpncVersion%` 版本。
5. 點擊 **Add Package** 按鈕。Xcode 將從 GitHub 擷取套件，並開啟另一個視窗以供選擇套件產品。
6. 如圖所示將 **KMPNativeCoroutinesAsync** 與 **KMPNativeCoroutinesCore** 新增至你的應用程式，然後點擊 **Add Package**：

   ![新增 KMP-NativeCoroutines 套件](multiplatform-add-package.png){width=500}
7. 返回 IntelliJ IDEA 並選取 **Tools | Swift Package Manager | Resolve Dependencies**。
   這會建立一個由 Kotlin Multiplatform 建置任務使用的 `Package.resolved` 鎖定檔案，
   該檔案可提交至存儲庫以保持 Swift 套件版本的一致性。  

#### 使用 KMP-NativeCoroutines 程式庫取用 flow {id="consume-the-flow-using-the-kmp-nativecoroutines-library"}

1. 在 `iosApp/ContentView.swift` 中，更新 `startObserving()` 函式，以使用來自 KMP-NativeCoroutines 的 `asyncSequence()` 函式取用 flow：

    ```swift
    func startObserving() async {
        do {
            // 取用來自 Kotlin 的 Greeting().greet() 所發射的 flow
            let sequence = asyncSequence(for: Greeting().greet())
            for try await phrase in sequence {
                self.greetings.append(phrase)
            }
        } catch {
            print("Failed with error: \(error)")
        }
    }
    ```

   此處使用迴圈與 `await` 機制來逐一查看 flow，並在 flow 每次發射值時
   更新 `greetings` 屬性。

2. 確保 `ViewModel` 標記有 `@MainActor` 註解：

    ```Swift
    // ...
    import KMPNativeCoroutinesAsync
    import KMPNativeCoroutinesCore
    
    // ...
    extension ContentView {
        // 確保 `ViewModel` 內的所有非同步操作
        // 都在應用程式的主要 UI 上下文中執行。
        // 這可以避免對 `@Published` 屬性的更新
        // 未反映在 UI 中。
        @MainActor
        class ViewModel: ObservableObject {
            @Published var greetings: [String] = []
    
            func startObserving() async {
                do {
                    let sequence = asyncSequence(for: Greeting().greet())
                    for try await phrase in sequence {
                        self.greetings.append(phrase)
                    }
                } catch {
                    print("Failed with error: \(error)")
                }
            }
        }
    }
    ```

在建置專案之前，此處的 `@MainActor` 可能會產生未解析參照的錯誤，
建置專案後將使 Kotlin 符號（具體而言是 `greet()`）與 iOS 專案相依性保持同步。

> 如果遇到建置錯誤，請確保 Kotlin 和 KMP-NativeCoroutines 的版本相容：
> Gradle 外掛程式版本和 Swift 套件版本均應
> 根據[相容性矩陣](https://github.com/rickclephas/KMP-NativeCoroutines#compatibility)進行設定。
>
{style="warning"}

### 選項 2. 設定 SKIE {initial-collapse-state="collapsed" collapsible="true" id="option-2-configure-skie"}

若要設定該程式庫，請將 SKIE 版本與外掛程式參照新增至 Gradle 版本目錄：

```toml
[versions]
skie = "%skieVersion%"

[plugins]
skie = { id = "co.touchlab.skie", version.ref = "skie" }
```

> SKIE 可能不支援最新的 Kotlin 穩定版本。
> 如果你的 Kotlin 版本太新，在 Gradle 同步期間會回報此問題，並附上你可以安全
> 降級的版本清單。
> 
{style="note"}

然後將其新增至 `sharedLogic/build.gradle.kts` 檔案中的外掛程式清單：

```kotlin
plugins {
    //...
    alias(libs.plugins.skie)
}
```

按兩下 **Shift 鍵**，然後尋找並執行 **Sync Project with Gradle Files** 指令。

#### 使用 SKIE 取用 flow {id="consume-the-flow-using-skie"}

你將使用迴圈與 `await` 機制來逐一查看 `Greeting().greet()` flow，並在 flow 每次發射值時
更新 `greetings` 屬性。

確保 `ViewModel` 標記有 `@MainActor` 註解。
該註解可確保 `ViewModel` 內的所有非同步操作都在主執行緒上執行，
以符合 Kotlin/Native 的要求：

```Swift
// ...
extension ContentView {
    @MainActor
    class ViewModel: ObservableObject {
        @Published var greetings: [String] = []

        func startObserving() async {
            for await phrase in Greeting().greet() {
                self.greetings.append(phrase)
            }
        }
    }
}
```

### 取用 ViewModel 並執行 iOS 應用程式 {id="consume-the-viewmodel-and-run-the-ios-app"}

在 `iosApp/iOSApp.swift` 中，更新應用程式的進入點：

```swift
import SwiftUI

@main
struct iOSApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView(viewModel: ContentView.ViewModel())
        }
    }
}
```

從 IntelliJ IDEA 執行 **iosApp** 運行配置，以確保應用程式邏輯已同步。

> 關於建立新模擬器或在實體裝置上執行應用程式的詳細資訊，請參閱[建置並執行 Kotlin Multiplatform 應用程式](build-and-run-kmp.md)。
>
{style="note"}

![最終結果](multiplatform-mobile-upgrade-ios.png){width=350}

## 專案的最終狀態 {id="final-state-of-the-project"}

你可以在我們 GitHub 存儲庫的兩個分支中找到專案的最終狀態，分別採用不同的協同程式解決方案：
* [`main`](https://github.com/kotlin-hands-on/get-started-with-kmp/tree/main) 分支包含 KMP-NativeCoroutines 的實作，
* [`main-skie`](https://github.com/kotlin-hands-on/get-started-with-kmp/tree/main-skie) 分支包含 SKIE 的實作。

## 可能發生的問題與解決方案 {id="possible-issues-and-solutions"}

### Xcode 回報呼叫共享架構的程式碼發生錯誤 {id="xcode-reports-errors-in-the-code-calling-the-shared-framework"}

如果你在 Xcode 中作業，你的 Xcode 專案可能正在使用舊版本的架構。
若要解決此問題，請返回 IntelliJ IDEA 或 Android Studio 重新建置專案，或啟動 iOS 運行配置。

### Xcode 匯入共享架構時回報錯誤 {id="xcode-reports-an-error-when-importing-the-shared-framework"}

如果你正在使用 Xcode，可能需要清除快取的二進位檔：嘗試透過在主功能表中選擇
**Product | Clean Build Folder** 來重設環境。

## 後續步驟 {id="what-s-next"}

* 參閱[另一個教學](compose-multiplatform-new-project.md)，其中 UI 程式碼也是共享的。
* 若要了解 Kotlin Multiplatform 所支援的各種程式碼共享方法，
  請參閱[在平台之間共享程式碼](multiplatform-share-on-platforms.md)。
* 了解 [Kotlin Multiplatform 專案結構背後的原理](multiplatform-discover-project.md)。
* 有關如何管理 multiplatform 相依性的詳細資訊，請參閱[新增 multiplatform 程式庫相依性](multiplatform-add-dependencies.md)。
* 了解 Kotlin Multiplatform 專案如何[與 iOS 應用程式整合](multiplatform-ios-integration-overview.md)。 
* 依照[網路與資料儲存](multiplatform-ktor-sqldelight.md)教學建立更複雜的 KMP 應用程式。
* [檢視精選的 multiplatform 範例專案清單](multiplatform-samples.md)。
* 探索[組合 suspending 函式](https://kotlinlang.org/docs/coroutines-basics.html)的各種方法。

## 尋求協助 {id="get-help"}

* ![Slack](slack.svg){width=25}{type="joined"} **Kotlin Slack**：獲取協助並參與關於 KMP 和 Compose Multiplatform 的討論。
  申請[邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)並加入
  [#multiplatform](https://kotlinlang.slack.com/archives/C3PQML5NU) 頻道。
* **Kotlin 問題追蹤器**：[回報新問題](https://youtrack.jetbrains.com/newIssue?project=KT)。