[//]: # (title: 資源概觀)
<web-summary>了解如何在 Compose Multiplatform 中使用資源。</web-summary>

Compose Multiplatform 提供了一個專用的資源程式庫（`org.jetbrains.compose.components:components-resources`）與 Gradle 外掛程式支援，讓您能夠在所有支援的平台上的通用程式碼中存取資源。
資源是靜態內容，例如可以在應用程式中使用的圖片、字型和字串。

在 Compose Multiplatform 中使用資源時，請考量目前的條件：

* 幾乎所有資源都是在呼叫端執行緒中同步讀取的。
  唯一的例外是非同步讀取的原始檔案與 [Web 資源](compose-web-resources.md)。
* 缺少資源會在所有平台上導致錯誤，但以下情況除外：
  * 在 Web 上，如果資源載入失敗，`painterResource()` 與 `stringResource()` 等 Composable 會顯示空白的占位符號。
  * 在 iOS 和 Web 上，[`Res.getUri()`](compose-multiplatform-resources-usage.md#accessing-multiplatform-resources-from-external-libraries) 不會檢查資源是否存在。
* 尚不支援以串流方式讀取大型原始檔案（例如長影片）。
  請使用 [`getUri()`](compose-multiplatform-resources-usage.md#accessing-multiplatform-resources-from-external-libraries) 函式將個別檔案傳遞給系統 API，例如 [kotlinx-io](https://github.com/Kotlin/kotlinx-io) 程式庫。

若要了解如何在 Compose Multiplatform 中使用資源，請參閱以下重點章節：

* [多平台資源的設定與配置](compose-multiplatform-resources-setup.md)

  新增 `resources` 程式庫相依性，並設定您的應用程式應能存取的所有資源。

* [在您的應用程式中使用多平台資源](compose-multiplatform-resources-usage.md)

  了解如何使用自動產生的存取子，直接在您的 UI 程式碼中存取資源。

* [本機資源環境](compose-resource-environment.md)
  
  管理應用程式的資源環境，例如應用程式內的主題和語言。