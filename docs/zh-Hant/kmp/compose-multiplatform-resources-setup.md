[//]: # (title: 多平台資源的設定與配置)
<web-summary>了解如何設定您的 Compose Multiplatform 專案以使用 Compose Multiplatform 資源。</web-summary>

<show-structure depth="3"/>

若要正確配置專案以使用多平台資源：

1. 新增程式庫相依性。
2. 為每種資源建立必要的目錄。
3. 為限定資源建立額外目錄（例如，用於深色 UI 佈景主題的不同圖片或在地化字串）。

## 組建指令碼與目錄設定 {id="build-script-and-directory-setup"}

若要在多平台專案中存取資源，請新增程式庫相依性並在專案目錄中組織檔案：

1. 在您計畫放置資源的模組（例如 `shared`）的 `build.gradle.kts` 檔案中，將相依性新增至 `commonMain` 原始碼集：

   ```kotlin
   kotlin {
       //...
       sourceSets {
           commonMain.dependencies {
               implementation("org.jetbrains.compose.components:components-resources:%org.jetbrains.compose%")
           }
       }
   }
   ```

2. 在您要新增資源的原始碼集目錄（在此範例中為 `commonMain`）中建立一個新目錄 `composeResources`：

   ![Compose 資源專案結構](compose-resources-structure.png){width=250}

3. 依照以下規則組織 `composeResources` 目錄結構：

   * 圖片應放在 `drawable` 目錄中。
     Compose Multiplatform 支援點陣圖影像（JPEG、PNG、BMP 與 WebP）、向量 Android XML 影像（不包含對 Android 資源的參照），以及除 Android 以外所有平台上的 SVG 影像。
     
     請將 SVG 影像放入未針對 Android 編譯的原始碼集的 `drawable` 目錄中。
     如果將 SVG 影像放置在 `commonMain` 中，專案雖然可以建置，但應用程式在 Android 上執行時會失敗。
   * 字型應放在 `font` 目錄中。
   * 字串應放在 `values` 目錄中。
   * 其他檔案應放在 `files` 目錄中，並可使用任何您認為合適的資料夾階層。

### 自訂資源目錄 {id="custom-resource-directories"}

在 `build.gradle.kts` 檔案的 `compose.resources {}` 區塊中，您可以為每個原始碼集指定自訂資源目錄。
自訂目錄會取代其原始碼集的預設 `composeResources` 目錄。

自訂目錄應遵循與預設 `composeResources` 相同的檔案結構：
包含用於圖片的 `drawable` 子目錄、用於字型的 `font` 子目錄等。

若要指定自訂資源目錄，請指向特定的專案資料夾：

```kotlin
compose.resources {
    customDirectory(
        sourceSetName = "jvmMain",
        directoryProvider = provider { layout.projectDirectory.dir("desktopResources") }
    )
}
```

您也可以設定由 Gradle 任務填入內容的資料夾，例如包含下載的檔案。
該任務會在處理原始碼集的資源之前自動執行：

```kotlin
abstract class DownloadRemoteFiles : DefaultTask() {

    @get:OutputDirectory
    abstract val outputDir: DirectoryProperty

    @TaskAction
    fun run() { /* 您用於將檔案下載到 outputDir 的程式碼 */ }
}

compose.resources {
    customDirectory(
        sourceSetName = "iosMain",
        directoryProvider = tasks.register<DownloadRemoteFiles>("downloadedRemoteFiles") {
            outputDir.set(layout.buildDirectory.dir("downloadedRemoteFiles"))
        }.flatMap { it.outputDir }
    )
}
```
{initial-collapse-state="collapsed" collapsible="true"  collapsed-title="directoryProvider = tasks.register<DownloadRemoteFiles>"}

在[存取與使用](compose-multiplatform-resources-usage.md#customizing-accessor-class-generation)中深入了解如何自訂資源存取。

### Android 程式庫目標中的資源 {id="resources-in-an-android-library-target"}

若要在 Android 程式庫目標中包含多平台資源，請在 `kotlin.android {}` 區塊中啟用 Android 資源：

```kotlin
kotlin {
    android {
        androidResources.enable = true
    }
}
```

無論此設定為何，`Res` 類別與資源存取子都會產生，且專案在沒有此設定的情況下也能編譯。
但是，如果停用該選項，資源將不會封裝到 Android 構件中，並且在執行時存取資源將擲出 `MissingResourceException`。

## 自訂 Web 資源路徑 {id="custom-web-resource-paths"}

您可以使用 `configureWebResources()` 函式為 Web 資源設定自訂路徑。
這是來自 `org.jetbrains.compose.resources` 套件的執行時期 Kotlin 函式。
請在 Web 應用程式的 `main()` 函式中，於首次組合之前呼叫它。

```kotlin
// 將資源對應至應用程式特定路徑
configureWebResources {
    resourcePathMapping { path -> "/myApp/resources/$path" }
}

// 將資源對應至外部 CDN
configureWebResources {
    resourcePathMapping { path -> "https://mycdn.com/myApp/res/$path" }
}
```

`resourcePathMapping` Lambda 運算式會接收資源的完整內部路徑，
例如 `composeResources/<Res 類別的套件>/files/myDir/someFile.bin`，
並傳回載入資源的路徑或 URL。
預設對應為 `path -> "./$path"`。

瀏覽器從傳回的路徑載入資源的方式，與遵循 HTML 中的連結相同：

* 開頭為 `/` 的路徑會從網域根目錄進行解析。
* 絕對 URL（開頭為 `http://` 或 `https://`）將按原樣使用。
  適用於代管在外部網域或 CDN 上的資源。
* 任何其他值（例如 `./my-resources/`）都會相對於當前頁面的目錄進行解析。

> `configureWebResources()` 會將對應套用至所有模組的資源，每次呼叫都會覆蓋先前的對應。
> 若要回復至預設行為，請明確設定：`configureWebResources { resourcePathMapping { path -> "./$path" } }`。
> 
{style="note"}

## 限定詞 {id="qualifiers"}

有時，相同的資源應根據環境（例如語言代碼、螢幕密度或介面主題）以不同的方式呈現。
為此，程式庫提供了特殊的限定詞。

> 在[管理本機資源環境](compose-resource-environment.md)教學中了解如何處理與資源相關的設定。
>
{style="tip"}

除 `files` 目錄中的原始檔案外，所有資源類型都支援限定詞。
使用連字號將限定詞新增至目錄名稱：

![多平台資源中的限定詞](compose-resources-qualifiers.png){width=250}

該程式庫支援以下限定詞，按優先級排序：[語言](#language-and-regional-qualifiers)（包括地區與文字形式）、[主題](#theme-qualifier)以及[密度](#density-qualifier)。

不同類型的限定詞可以一起套用。
例如，`drawable-en-rUS-mdpi-dark` 是適用於美國地區英語、深色主題中 160 DPI 螢幕的圖片。

在尋找與程式碼請求的限定詞相符的資源時，Compose Multiplatform 使用以下規則：
* 如果沒有資源符合請求的語言或主題，則會改用預設資源（無限定詞）。
  對於包含多種文字形式的語言，請參閱[具有多種文字形式的語言的備援](#fallback-for-languages-with-multiple-scripts)。
* 如果沒有資源符合請求的密度，Compose Multiplatform 會尋找[密度值最接近的資源](#density-qualifier)。
  如果沒有指定密度的資源，Compose 將使用預設資源。
* 資源會按照限定詞的優先級順序進行篩選，直到只剩下一個資源為止。

  例如，如果只有一個資源符合請求的語言，即使其主題或密度限定詞不符合，也會使用該資源。
  如果專案僅包含 `drawable` 和 `drawable-en-rUS-mdpi-dark` 目錄，則具有美式英語語言代碼和淺色主題的裝置將取得 `drawable-en-rUS-mdpi-dark` 中的圖片。

### 語言與地區限定詞 {id="language-and-regional-qualifiers"}

您可以結合語言和地區限定詞：

* 語言由兩字母 (ISO 639-1) 或三字母 (ISO 639-2) 的[語言代碼](https://www.loc.gov/standards/iso639-2/php/code_list.php)定義。
* 您可以將兩字母的 [ISO 3166-1-alpha-2](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2) 地區代碼新增至語言代碼中。
  地區代碼必須具有小寫 `r` 前綴，例如：`drawable-es-rMX`。
* 限定詞必須與平台報告的語言代碼相符，而平台通常會報告兩字母代碼。
  同一語言的兩字母和三字母代碼彼此不相關：例如，設定為墨西哥西班牙語的裝置會回報 `es-MX`，因此該裝置永遠不會選取 `drawable-spa-rMX` 中的資源。
* 語言和地區代碼區分大小寫。

若要指定文字形式（script）或任何其他 [BCP 47](https://www.rfc-editor.org/info/bcp47) 子標籤，請使用 `b+` 前綴，並將所有後續子標籤連字號（`-`）替換為 `+` 號，例如：`values-b+zh+Hans` 與 `values-b+zh+Hant`。

三位數數字地區代碼請使用相同的語法，例如拉丁美洲西班牙語的 `values-b+es+419`。
使用 `r` 前綴形式（例如 `values-es-r419`）無法被正確解析。

> 在[在地化](compose-regional-format.md)中深入了解如何處理特定地區的格式。
>
{style="tip"}

#### 具有多種文字形式的語言的備援 {id="fallback-for-languages-with-multiple-scripts"}

平台通常會回報沒有文字形式的語言代碼：例如，回報 `zh` 或 `zh-CN`，而不是 `zh-Hans` 或 `zh-Hant`。
這種情況發生在 Android、桌面平台和 Web 上。
特別是瀏覽器通常將中文語言代碼回報為 `zh-CN` 或 `zh-TW`。

具有文字形式限定詞的目錄（例如 `values-b+zh+Hans`）可以與相同語言且未指定文字形式的請求相符。
結果取決於該語言擁有多個文字形式專用目錄的數量：

* 如果只有一個，例如 `values-b+zh+Hans`，它將用於未指定文字形式的請求（例如 `zh`）。
* 如果有多個，例如 `values-b+zh+Hans` 和 `values-b+zh+Hant`，它們都會符合 `zh`，而程式庫無法做出選擇。
  在這種情況下不會使用預設資源（無限定詞）。
  相反地，應用程式會擲出帶有 `Resource with ID='...' has more than one file` 訊息的 `IllegalStateException`。

為避免此例外，請為每個擁有多個文字形式專用目錄的語言新增一個無文字形式的目錄。
這樣，未指定文字形式的請求（例如 `zh` 或 `zh-CN`）就會使用此目錄，而帶有文字形式的請求（例如 `zh-Hans`）則使用文字形式專用目錄：

```
commonMain/composeResources/
├── values/                 # 預設資源
├── values-zh/              # 無文字形式的 `zh` 資源
├── values-b+zh+Hans/
└── values-b+zh+Hant/
```

### 主題限定詞 {id="theme-qualifier"}

您可以新增 `light` 或 `dark` 限定詞。
Compose Multiplatform 會根據當前的系統主題選取所需的資源。

### 密度限定詞 {id="density-qualifier"}

您可以使用以下密度限定詞：

* `ldpi` – 120 DPI，0.75x 密度
* `mdpi` – 160 DPI，1x 密度
* `hdpi` – 240 DPI，1.5x 密度
* `xhdpi` – 320 DPI，2x 密度
* `xxhdpi` – 480 DPI，3x 密度
* `xxxhdpi` – 640 DPI，4x 密度

系統會根據系統中定義的螢幕密度來選取資源。

如果沒有特定密度的資源，程式庫會先尋找最接近的較高密度，然後尋找最接近的較低密度，最後才會使用預設資源（無限定詞）。
例如，在僅有 `drawable`、`drawable-mdpi` 和 `drawable-xxhdpi` 目錄的 1.5x 螢幕上，Compose 會使用 `drawable-xxhdpi` 目錄中的圖片。

## 發佈 {id="publication"}

從 Compose Multiplatform 1.6.10 開始，所有必要的資源都會包含在發佈的 Maven 構件中。

若要啟用此功能，您的專案需要使用 Kotlin 2.0.0 或更新版本，以及 Gradle 7.6 或更新版本。

## 下一步 {id="what-s-next"}

* 在[在應用程式中使用多平台資源](compose-multiplatform-resources-usage.md)頁面上，了解如何存取您設定的資源，以及如何自訂預設產生的存取子。
* 查看官方[示範專案](https://github.com/JetBrains/compose-multiplatform/tree/master/components/resources/demo)，該專案展示了如何在以 iOS、Android 和桌面平台為目標的 Compose Multiplatform 專案中處理資源。