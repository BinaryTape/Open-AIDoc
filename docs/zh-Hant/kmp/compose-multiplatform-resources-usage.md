[//]: # (title: 在您的應用程式中使用多平台資源)
<web-summary>了解如何在 Compose Multiplatform 中存取圖片、字串、字型和原始檔案，以及如何將資源傳遞給其他程式庫。</web-summary>

<show-structure depth="2"/>

當您[為專案設定好資源](compose-multiplatform-resources-setup.md)後，建置專案以產生提供資源存取功能的特殊 `Res` 類別。
若要重新產生 `Res` 類別和所有資源存取子（accessor），請重新建置專案或在 IDE 中重新匯入專案。

之後，您可以使用產生的類別，從程式碼或外部程式庫存取已配置的多平台資源。

請繼續閱讀以下主題的詳細資訊：

* [匯入產生的 `Res` 類別和存取子](#importing-the-generated-class)。
* [自訂存取子類別的產生方式](#customizing-accessor-class-generation)：如何將其設為公開、重新命名、指派至套件，或控制其產生的時機。
* 處理特定資源類型：[圖片](#images)、[圖示](#icons)、[字串](#strings)、[字型](#fonts)、[原始檔案](#raw-files)。
* [存取以字串 ID 對應的資源](#generated-maps-for-resources-and-string-ids)。
* [將多平台資源作為 Android 資產使用](#compose-multiplatform-resources-as-android-assets)。
* 處理 Web 專用資源：
  * 使用瀏覽器功能和預先載入 API [預先載入資源](compose-web-resources.md#preloading-of-resources-for-web-targets)。
  * 針對缺失字元的[自動字型備援（fallback）](compose-web-resources.md#automatic-font-fallback)。
  * [快取 Web 資源](compose-web-resources.md#caching-web-resources)。
* 處理外部資源：
  [來自外部程式庫](#accessing-multiplatform-resources-from-external-libraries)、
  [遠端檔案](#remote-files)以及 
  [Java 資源](#using-java-resources)。

## 匯入產生的類別 {id="importing-the-generated-class"}

若要使用準備好的資源，請匯入產生的類別，例如：

```kotlin
import project.shared.generated.resources.Res
import project.shared.generated.resources.example_image
```

說明如下：
* `project` 是您的專案名稱。
* `shared` 是放置資源目錄的模組。
* `Res` 是所產生類別的預設名稱。
* `example_image` 是位於 `composeResources/drawable` 目錄中的圖片檔案名稱（例如 `example_image.png`）。

除 `Res` 和資源存取子之外，此套件還包含透過字串 ID 存取資源的[產生的對應表（map）](#generated-maps-for-resources-and-string-ids)，例如 `allDrawableResources`。

## 自訂存取子類別的產生方式 {id="customizing-accessor-class-generation"}

您可以透過 Gradle 設定來自訂產生的類別。

在 `build.gradle.kts` 檔案的 `compose.resources {}` 區塊中，您可以指定多個影響專案類別產生方式的設定：

```kotlin
compose.resources {
    publicResClass = true
    packageOfResClass = "me.sample.library.resources"
    nameOfResClass = "MyRes"
    generateResClass = always
}
```

* `publicResClass` – 若設為 `true`，會將產生的類別設為 public。預設情況下為 [internal](https://kotlinlang.org/docs/visibility-modifiers.html)。
* `packageOfResClass` – 將產生的類別指派給特定套件。預設情況下，Compose Multiplatform 會將該類別指派至 `{group name}.{module name}.generated.resources` 套件。
* `nameOfResClass` – 變更產生類別的名稱。預設名稱為 `Res`。
* `generateResClass` – 控制何時產生類別：
  * `auto` – 預設值；僅在目前專案對資源程式庫具有明確的 `implementation` 或 `api` 相依性時才產生該類別。
  * `always` – 無條件產生該類別。當資源程式庫僅以傳遞方式（transitively）提供時，這可能很有用。
  * `never` – 停用該類別的產生。

## 資源使用方式 {id="resource-usage"}

### 圖片 {id="images"}

您可以將可繪製（drawable）資源作為簡易圖片、點陣化影像或 XML 向量圖存取。
除了 Android **以外**的所有平台均支援 SVG 圖片。

> 若將 SVG 圖片放置於 `commonMain` 中，專案仍可針對 Android 建置，但應用程式會在執行時期擲回附帶 `Android platform doesn't support SVG format` 訊息的 `IllegalStateException`。
> 
> 請將 SVG 圖片放置在未針對 Android 編譯的原始碼集（source set）的 `composeResources/drawable` 目錄中，例如[範例專案](https://github.com/JetBrains/compose-multiplatform/tree/master/components/resources/demo)中的自訂 `nonAndroidMain` 原始碼集。
>
{style="note"}

* 若要將可繪製資源作為 `Painter` 圖片存取，請使用 `painterResource()` 函式：

  ```kotlin
  @Composable
  fun painterResource(resource: DrawableResource): Painter {...}
  ```
  
  例如：

  ```kotlin
  Image(
      painter = painterResource(Res.drawable.my_image),
      contentDescription = null
  )
  ```

  * `painterResource()` 在除 Web 以外的所有目標平台上均以同步方式運作。
    對於 Web 目標平台，它會在第一次重組時傳回一個空的 `Painter`，隨後在後續的重新重組中替換為已載入的圖片。

    從 Compose Multiplatform 1.13.0 開始，您可以呼叫實驗性的 `awaitPendingResourceStateLoads()` suspend 函式，以等待所有待處理的非同步資源載入完成（例如在螢幕截圖測試中）。失敗或已取消的載入也視為已完成。

  * `painterResource()` 會針對點陣化圖片格式（例如 `.png`、`.jpg`、`.bmp`、`.webp`）載入 `BitmapPainter`，或針對 Android XML 向量可繪製格式載入 `VectorPainter`。

    XML 向量可繪製檔案與 [Android 的 XML 格式](https://developer.android.com/reference/android/graphics/drawable/VectorDrawable)相同，差異在於不支援對 Android 資源的外部參照。

* 若要將可繪製資源作為 `ImageBitmap` 點陣化影像存取，請使用 `imageResource()` 函式：

  ```kotlin
  @Composable
  fun imageResource(resource: DrawableResource): ImageBitmap {...}
  ```

  例如：

  ```kotlin
  Image(
      bitmap = imageResource(Res.drawable.my_image),
      contentDescription = null
  )
  ```
  
* 若要將可繪製資源作為 `ImageVector` XML 向量圖存取，請使用 `vectorResource()` 函式：

  ```kotlin
  @Composable
  fun vectorResource(resource: DrawableResource): ImageVector {...}
  ```

  例如：

  ```kotlin
  Image(
      imageVector = vectorResource(Res.drawable.ic_sample_icon),
      contentDescription = null
  )
  ```

#### 在畫布（canvas）上繪製圖片 {id="drawing-images-on-a-canvas"}

若要自行繪製資源圖片，而不是透過 `Image()` 可組合項顯示，請將其載入為 `ImageBitmap` 或 `ImageVector` 並在 `DrawScope` 中使用：

* 若要繪製 `ImageBitmap`，請使用 `DrawScope.drawImage()`。
* 若要繪製 `ImageVector`，請使用 `rememberVectorPainter()` 建立 `Painter`，並使用 `Painter.draw()`。

在 `DrawScope` 中以像素指定位移與大小：

```kotlin
import androidx.compose.foundation.Canvas
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.vector.rememberVectorPainter

val myImageRaster = imageResource(Res.drawable.my_image_raster)
val myImageVectorPainter = rememberVectorPainter(vectorResource(Res.drawable.my_image_vector))

Canvas(modifier = Modifier.fillMaxSize()) {
    // 在 Lambda 內部，`this` 是一個 `DrawScope` 執行個體，
    // 其提供 `drawImage()` 和 `translate()`
    drawImage(image = myImageRaster, topLeft = Offset(20f, 20f))
    translate(left = 20f, top = myImageRaster.height + 40f) {
        // `Painter.draw()` 函式同時使用 
        // `DrawScope` 和 `Painter` 作為接收者
        with(myImageVectorPainter) {
            draw(Size(200f, 200f))
        }
    }
}
```

### 圖示 {id="icons"}

您可以使用來自 Material Symbols 程式庫的向量 Android XML 圖示：

1. 開啟 [Google Fonts Icons](https://fonts.google.com/icons) 圖庫，選擇一個圖示，切換至 Android 標籤頁，然後點擊 **Download**。

2. 將下載的 XML 圖示檔案新增至多平台資源的 `drawable` 目錄中。

3. 開啟 XML 圖示檔案並將 `android:fillColor` 設為 `#000000`。
   Compose Multiplatform 僅支援十六進位顏色值；對 Android 資源的參照（如 `@android:color/white`）會導致應用程式崩潰並擲回 `java.lang.IllegalArgumentException: Invalid color value` 錯誤。

   Compose Multiplatform 也會忽略 `android:tint` 屬性。
   若要調整圖示顏色，請使用如下所示的 `Image.colorFilter` 參數。

   <compare>
        <code-block lang="xml" code="            &lt;vector xmlns:android=&quot;...&quot;&#10;                android:width=&quot;24dp&quot;&#10;                android:height=&quot;24dp&quot;&#10;                android:viewportWidth=&quot;960&quot;&#10;                android:viewportHeight=&quot;960&quot;&#10;                android:tint=&quot;?attr/colorControlNormal&quot;&gt;&#10;                &lt;path&#10;                    android:fillColor=&quot;@android:color/white&quot;&#10;                    android:pathData=&quot;...&quot;/&gt;&#10;            &lt;/vector&gt;"/>
        <code-block lang="xml" code="            &lt;vector xmlns:android=&quot;...&quot;&#10;                android:width=&quot;24dp&quot;&#10;                android:height=&quot;24dp&quot;&#10;                android:viewportWidth=&quot;960&quot;&#10;                android:viewportHeight=&quot;960&quot;&gt;&#10;   &#10;                &lt;path&#10;                    android:fillColor=&quot;#000000&quot;&#10;                    android:pathData=&quot;...&quot;/&gt;&#10;            &lt;/vector&gt;"/>
   </compare>
   
4. 建置專案以產生資源存取子，或者讓 [Kotlin Multiplatform IDE 外掛程式](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)自動處理。

以下是在 Compose Multiplatform 程式碼中存取圖示並使用 `colorFilter` 參數調整顏色的範例：

```kotlin
Image(
    painter = painterResource(Res.drawable.ic_sample_icon),
    contentDescription = "Sample icon",
    modifier = Modifier.size(24.dp),
    colorFilter = ColorFilter.tint(Color.Blue)
)
```

### 字串 {id="strings"}

請將所有字串資源儲存在 `composeResources/values` 目錄下的 XML 檔案中。
系統會為每個檔案中的每個項目產生一個靜態存取子。

若要了解如何為不同語系當地語系化字串，請參閱[字串當地語系化指南](compose-localize-strings.md)。

#### 簡易字串 {id="simple-strings"}

若要儲存簡易字串，請在 XML 中新增 `<string>` 元素：

```XML
<resources>
    <string name="app_name">My awesome app</string>
    <string name="title">Some title</string>
</resources>
```

若要以 `String` 形式取得字串資源，請使用以下程式碼：

<Tabs>
<TabItem title= "來自可組合項程式碼">

```kotlin
@Composable
fun stringResource(resource: StringResource): String {...}

@Composable
fun stringResource(resource: StringResource, vararg formatArgs: Any): String {...}
```

例如：

```kotlin
Text(stringResource(Res.string.app_name))
```

</TabItem>
<TabItem title= "來自非可組合項程式碼">

```kotlin
suspend fun getString(resource: StringResource): String

suspend fun getString(resource: StringResource, vararg formatArgs: Any): String
```

例如：

```kotlin
coroutineScope.launch {
    val appName = getString(Res.string.app_name)
}
```

</TabItem>
</Tabs>

您可以在字串資源中使用特殊符號：

* `\n` – 代表換行
* `\t` – 代表 Tab 符號
* `\uXXXX` – 代表特定的 Unicode 字元

您不需要像[在 Android 字串中](https://developer.android.com/guide/topics/resources/string-resource#escaping_quotes)那樣轉義特殊 XML 字元（例如「@」或「?」）。

> 在裝有 [Kotlin Multiplatform 外掛程式](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)的 IDE 中，您可以使用類似 Emmet 的速記語法直接在 XML 檔案中新增字串資源、字串陣列和複數。
> 
> 在 `strings.xml` 中輸入縮寫並按 **Tab** 鍵將其展開為字串標籤：
> * `test` → `<string name="test"></string>`
> * `test{Example}` 或 `s.test{Example}` → `<string name="test">Example</string>`
>
{style="tip"}

#### 字串範本 {id="string-templates"}

目前，字串資源中的引數僅具備基本支援。
建立範本時，請使用 `%<number>` 格式在字串中放置引數，並加上 `$d` 或 `$s` 後綴以指示其為變數占位符號而非一般文字。
例如：

```XML
<resources>
    <string name="str_template">Hello, %2$s! You have %1$d new messages.</string>
</resources>
```

建立並匯入字串範本資源後，您可以在依正確順序為占位符號傳遞引數的同時參照該資源：

```kotlin
Text(stringResource(Res.string.str_template, 100, "User_name"))
```

`$s` 與 `$d` 後綴之間沒有差異，且不支援其他後綴。
您可以在資源字串中放置 `%1$s` 占位符號，並用它來顯示小數，例如：

```XML
<resources>
    <string name="price">Price: %1$s</string>
</resources>
```

```kotlin
Text(stringResource(Res.string.price, 100.1f))
// "Price: 100.1"
```

> 在裝有 [Kotlin Multiplatform 外掛程式](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)的 IDE 中，您可以使用行內數字快速鍵，而無需手動輸入占位符號 `%1$s` 或 `%2$d`。
> 例如，在字串值中輸入 `1` 或 `1s` 時，它會展開為 `%1$s`。
> 同樣地，輸入 `2d` 時會展開為 `%2$d`。
> 
{style="tip"}

#### 字串陣列 {id="string-arrays"}

您可以將相關字串分組至陣列中，並自動以 `List<String>` 物件存取它們：

```XML
<resources>
    <string name="app_name">My awesome app</string>
    <string name="title">Some title</string>
    <string-array name="str_arr">
        <item>item \u2605</item>
        <item>item \u2318</item>
        <item>item \u00BD</item>
    </string-array>
</resources>
```

若要取得對應的清單，請使用以下程式碼：

<Tabs>
<TabItem title= "來自可組合項程式碼">

```kotlin
@Composable
fun stringArrayResource(resource: StringArrayResource): List<String> {...}
```

例如：

```kotlin
val arr = stringArrayResource(Res.array.str_arr)
if (arr.isNotEmpty()) Text(arr[0])
```

</TabItem>
<TabItem title= "來自非可組合項程式碼">

```kotlin
suspend fun getStringArray(resource: StringArrayResource): List<String>
```

例如：

```kotlin
coroutineScope.launch {
    val items = getStringArray(Res.array.str_arr)
}
```

</TabItem>
</Tabs>

> 在裝有 [Kotlin Multiplatform 外掛程式](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)的 IDE 中，您可以使用類似 Emmet 的語法快速定義字串陣列。
> 使用 `string-array`、`sa` 或 `>` 運算子可產生空的陣列範本。
> 若要建立具有預定義項目數量與初始文字的具名陣列，請輸入 `test>2{Hello}` 並按 **Tab 鍵**：
> ```xml
> <string-array name="test">
>    <item>Hello</item>
>    <item>Hello</item>
> </string-array>
> ```
>
{style="tip"}

#### 複數（Plurals） {id="plurals"}

當您的 UI 顯示某個事物的數量時，您可能希望支援同一事物不同數量時的文法一致性（例如英文中的 one _book_、many _books_ 等），而不需要在程式中建立彼此無關的字串。

Compose Multiplatform 中的概念和基本實作與 Android 上的數量字串（quantity strings）相同。
有關在專案中使用複數的最佳實務與細節，請參閱 [Android 文件](https://developer.android.com/guide/topics/resources/string-resource#Plurals)。

* 支援的變形包括 `zero`、`one`、`two`、`few`、`many` 以及 `other`。
  請注意，並非每種語言都會考量所有變形：例如，英語中會忽略 `zero`，因為它與除 1 以外的任何其他複數形式相同。
  請依賴語言專家來了解該語言實際要求的區分。
* 如果不會損害使用者體驗，通常可以透過使用與數量無關的表述方式（例如「書籍：1」）來避免使用數量字串。

若要定義複數，請在 `composeResources/values` 目錄中的任何 `.xml` 檔案新增 `<plurals>` 元素。
`plurals` 集合是一個透過 name 屬性（而非 XML 檔案名稱）參照的簡單資源。
因此，您可以在單一 XML 檔案的同一個 `<resources>` 元素下，將 `plurals` 資源與其他簡單資源組合在一起：

```xml
<resources>
    <string name="app_name">My awesome app</string>
    <string name="title">Some title</string>
    <plurals name="new_message">
        <item quantity="one">%1$d new message</item>
        <item quantity="other">%1$d new messages</item>
    </plurals>
</resources>
```

若要將複數作為 `String` 存取，請使用以下程式碼：

<Tabs>
<TabItem title= "來自可組合項程式碼">

```kotlin
@Composable
// `quantity` 選擇文法形式
fun pluralStringResource(resource: PluralStringResource, quantity: Int): String {...}

@Composable
// `formatArgs` 設定用來取代 `%1$d` 占位符號的實際值
fun pluralStringResource(resource: PluralStringResource, quantity: Int, vararg formatArgs: Any): String {...}
```

例如：

```kotlin
Text(pluralStringResource(Res.plurals.new_message, 1, 1))
```

</TabItem>
<TabItem title= "來自非可組合項程式碼">

```kotlin
// `quantity` 選擇文法形式
suspend fun getPluralString(resource: PluralStringResource, quantity: Int): String

// `formatArgs` 設定用來取代 `%1$d` 占位符號的實際值
suspend fun getPluralString(resource: PluralStringResource, quantity: Int, vararg formatArgs: Any): String
```

例如：

```kotlin
coroutineScope.launch {
    val message = getPluralString(Res.plurals.new_message, 1, 1)
}
```

</TabItem>
</Tabs>

> 在裝有 [Kotlin Multiplatform 外掛程式](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)的 IDE 中，您可以使用類似 Emmet 的語法來產生複數資源。
> 例如，使用 `plurals`、`p` 或 `:` 可產生預設的空白字串範本。
> 
> 如果您在 `values-en/strings.xml` 中工作，IDE 會自動偵測語系與所需的數量形式，並辨識出英文僅需要 `one` 和 `other`。
> 輸入 `p.test` 或 `plurals.test ` 並按 **Tab 鍵**，即可將縮寫展開為 `plurals` 區塊：
> ```xml
> <plurals name="test">
>     <item quantity="one"></item>
>     <item quantity="other"></item>
> </plurals>
> ```
>
{style="tip"}

#### 非可組合項程式碼中依環境而異的字串 {id="environment-specific-strings-in-non-composable-code"}

即使在非可組合項程式碼中，您也可以根據系統環境載入不同的字串資源。
`getString()`、`getStringArray()` 和 `getPluralString()` 函式具有接受 `ResourceEnvironment` 作為第一個參數的多載。

若要取得環境，請使用以下函式之一：

* `getSystemResourceEnvironment()` 會根據目前的系統設定傳回環境：

  ```kotlin
  coroutineScope.launch {
      val appName = getString(getSystemResourceEnvironment(), Res.string.app_name)
  }
  ```

  `getString()`、`getStringArray()` 和 `getPluralString()` 預設使用此函式。

* `rememberResourceEnvironment()` 傳回目前重組的環境，包含[在應用程式中覆寫的設定](compose-resource-environment.md)。
  它是一個可組合項函式，因此請在可組合項程式碼中呼叫它，並將結果傳遞給非可組合項程式碼（例如傳遞給協同程式）：

  ```kotlin
  val environment = rememberResourceEnvironment()

  LaunchedEffect(environment) {
      val appName = getString(environment, Res.string.app_name)
  }
  ```

### 字型 {id="fonts"}

將自訂字型儲存在 `composeResources/font` 目錄中。
Compose Multiplatform 在所有平台上均支援 TTF、OTF、TTC 以及可變字型（variable font）格式。

WOFF 和 WOFF2 可在 Web 與 iOS 上使用。
在桌上型電腦端，支援情況取決於執行應用程式的作業系統，而非您建置的目標平台：在 macOS 上正常運作的 WOFF 或 WOFF2 字型可能無法在 Windows 或 Linux 上載入。
當字型格式不受支援時，Compose Multiplatform 不會回報錯誤，而是改為使用預設字型。

若要將字型載入為 `Font` 型別，請使用 `Font()` 可組合項函式：

```kotlin
@Composable
fun Font(
    resource: FontResource,
    weight: FontWeight = FontWeight.Normal,
    style: FontStyle = FontStyle.Normal,
    variationSettings: FontVariation.Settings = FontVariation.Settings(weight, style)
): Font
```

例如：

```kotlin
@Composable
private fun InterTypography(): Typography {
    val interFont = FontFamily(
        Font(Res.font.Inter_24pt_Regular, FontWeight.Normal),
        Font(Res.font.Inter_24pt_SemiBold, FontWeight.Bold),
    )

    return with(MaterialTheme.typography) {
        copy(
            titleLarge = titleLarge.copy(fontFamily = interFont, fontWeight = FontWeight.Bold),
            bodyLarge = bodyLarge.copy(fontFamily = interFont, fontWeight = FontWeight.Normal),
            // 以相同方式將字型系列套用至其他文字樣式
        )
    }
}
```

> 由於 `Font()` 是一個可組合項函式，因此您必須在重組內部呼叫它。
> 請在 `@Composable` 函式內部建立使用 `Font()` 的 `FontFamily`、`TextStyle` 和 `Typography` 物件。
>
{style="note"}

在 Web 目標平台上，透過[自動字型備援](compose-web-resources.md#automatic-font-fallback)可自動支援表情符號（Emoji）和阿拉伯文字等特殊字元，該機制會依需求下載所需的 Noto 字型。

如果您需要完全控制所使用的字型，請組合特定字型並使用[預先載入 API](compose-web-resources.md#preload-resources-using-the-compose-multiplatform-preload-api)手動註冊。

### 原始檔案 {id="raw-files"}

若要將任何原始檔案載入為位元組陣列，請使用 `Res.readBytes(path)` 函式：

```kotlin
suspend fun readBytes(path: String): ByteArray
```

您可以將原始檔案放置在 `composeResources/files` 目錄中，並在其內部建立任意階層架構。

例如，若要存取原始檔案，請使用以下程式碼：

<Tabs>
<TabItem title= "來自可組合項程式碼">

```kotlin
var bytes by remember {
    mutableStateOf(ByteArray(0))
}
LaunchedEffect(Unit) {
    bytes = Res.readBytes("files/myDir/someFile.bin")
}
Text(bytes.decodeToString())
```

</TabItem>
<TabItem title= "來自非可組合項程式碼">

```kotlin
coroutineScope.launch {
    val bytes = Res.readBytes("files/myDir/someFile.bin")
}
```

</TabItem>
</Tabs>

#### 將位元組陣列轉換為圖片 {id="convert-byte-arrays-into-images"}

如果您讀取的檔案是點陣圖（JPEG、PNG、BMP、WEBP）或 XML 向量圖，可以使用 `decodeToImageBitmap()` 或 `decodeToImageVector()` 函式將其轉換為適用於 `Image()` 可組合項的圖片物件。

如[原始檔案](#raw-files)章節所示存取原始檔案，然後將結果傳遞給可組合項。
在解碼位元組之前，請確認它們已載入完成：解碼空的位元組陣列會擲回例外。

```kotlin
var bytesBitmap by remember { mutableStateOf(ByteArray(0)) }
var bytesVector by remember { mutableStateOf(ByteArray(0)) }
LaunchedEffect(Unit) {
    bytesBitmap = Res.readBytes("files/example.png")
    bytesVector = Res.readBytes("files/example.xml")
}

if (bytesBitmap.isNotEmpty()) {
    Image(bytesBitmap.decodeToImageBitmap(), null)
}

if (bytesVector.isNotEmpty()) {
    Image(bytesVector.decodeToImageVector(LocalDensity.current), null)
}
```

在除 Android 以外的所有平台上，您還可以將 SVG 檔案轉換為 `Painter` 物件：

```kotlin
var bytesSvg by remember { mutableStateOf(ByteArray(0)) }
LaunchedEffect(Unit) {
    bytesSvg = Res.readBytes("files/example.svg")
}
if (bytesSvg.isNotEmpty()) {
    Image(bytesSvg.decodeToSvgPainter(LocalDensity.current), null)
}
```

`decodeToSvgPainter()` 函式在 `commonMain` 中無法使用，因為它在 Android 上不存在。
請從未針對 Android 編譯的原始碼集中呼叫它，或使用 `expect`/`actual` 機制。

### 資源與字串 ID 的產生的對應表 {id="generated-maps-for-resources-and-string-ids"}

為了方便存取，Compose Multiplatform 還會將資源檔案名稱對應到字串 ID：

```kotlin
val Res.allDrawableResources: Map<String, DrawableResource>
val Res.allStringResources: Map<String, StringResource>
val Res.allStringArrayResources: Map<String, StringArrayResource>
val Res.allPluralStringResources: Map<String, PluralStringResource>
val Res.allFontResources: Map<String, FontResource>
```

Compose Multiplatform 不會為原始檔案產生對應表。

將對應資源傳遞給可組合項的範例：

```kotlin
import project.shared.generated.resources.allDrawableResources
// ...

// 索引鍵為不帶副檔名的檔案名稱，連字符替換為底線：
// 例如，`compose-multiplatform.xml` 可透過 `compose_multiplatform` 索引鍵存取。
//
// 對於字串、字串陣列和複數，索引鍵為 `name` 屬性的值。
Res.allDrawableResources["compose_multiplatform"]?.let { resource ->
    Image(painterResource(resource), null)
}
```

Compose Multiplatform 會將對應表產生為與 `Res` 類別位於相同套件中的擴充屬性。
請明確匯入這些對應表。

這些對應表與 `Res` 類別具有相同的可見度，因此除非您將 [`publicResClass`](#customizing-accessor-class-generation) 設定為 `true`，否則它們預設為 internal。

### 將 Compose Multiplatform 資源作為 Android 資產使用 {id="compose-multiplatform-resources-as-android-assets"}

所有多平台資源都會封裝到 Android 資產（assets）中。
這讓 Android Studio 能夠為 Android 原始碼集中的 Compose Multiplatform 可組合項產生預覽。

> Android Studio 預覽僅適用於 Android 原始碼集中的可組合項。
> 它們還需要與您的 Compose Multiplatform 版本[相容](compose-compatibility-and-versioning.md)的 Android Gradle 外掛程式版本。
>
{style="warning"}

將多平台資源作為 Android 資產使用，還可以實現從 Android 上的 WebView 和媒體播放器組件直接存取，因為可以透過簡易路徑存取資源，例如 `Res.getUri("files/index.html")`。

Android 可組合項顯示包含資源圖片連結的資源 HTML 頁面範例：

```kotlin
// androidMain/kotlin/com/example/webview/ResourceWebView.kt
@Composable
@Preview
fun ResourceWebView() {
    MaterialTheme {
        val uri = Res.getUri("files/webview/index.html")

        // 在 AndroidView 中新增 WebView，配置設為全螢幕。
        AndroidView(factory = {
            WebView(it).apply {
                layoutParams = ViewGroup.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
                )
            }
        }, update = {
            it.loadUrl(uri)
        })
    }
}
```
{initial-collapse-state="collapsed" collapsible="true"  collapsed-title="AndroidView(factory = { WebView(it).apply"}

該範例搭配此簡易 HTML 檔案運作：

```html
<html>
<header>
    <title>
        Cat Resource
    </title>
</header>
<body>
    <img src="cat.jpg">
</body>
</html>
```
{initial-collapse-state="collapsed" collapsible="true"  collapsed-title="<title>Cat Resource</title>"}

此範例中的兩個資源檔案均位於 `commonMain` 原始碼集中：

![composeResources 目錄的檔案結構](compose-resources-android-webview.png){width="230"}

## 與其他程式庫和資源的互動 {id="interaction-with-other-libraries-and-resources"}

### 從外部程式庫存取多平台資源 {id="accessing-multiplatform-resources-from-external-libraries"}

如果您想要使用專案中包含的其他程式庫來處理多平台資源，可以將資源檔案的平台特定 URI 傳遞給這些其他 API。
若要取得平台專用的 URI，請將資源的專案路徑傳遞給 `Res.getUri()` 函式：

```kotlin
val uri = Res.getUri("files/myDir/someFile.bin")
```

URI 的格式取決於平台：

| 平台 | URI 範例                                                                                                                                                                                                             |
|----------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Android  | `file:///android_asset/composeResources/<Res 類別的套件>/files/myDir/someFile.bin`                                                                                                                            |
| Desktop  | 在封裝的應用程式中為 `jar:file:/<應用程式 JAR 的路徑>!/composeResources/<Res 類別的套件>/files/myDir/someFile.bin`，或 </br> 當資源未封裝進 JAR 時（例如在測試中）為 `file:/<資源目錄的路徑>/composeResources/<Res 類別的套件>/files/myDir/someFile.bin` |
| iOS      | `file:///<應用程式套件 (bundle) 的路徑>/compose-resources/composeResources/<Res 類別的套件>/files/myDir/someFile.bin`                                                                                       |
| Web      | `<網頁來源><網頁路徑>./composeResources/<Res 類別的套件>/files/myDir/someFile.bin`，或由您的[自訂路徑對應](compose-multiplatform-resources-setup.md#custom-web-resource-paths)產生的 URL |

在 Web 上，`Res.getUri()` 會依原樣加上目前頁面的路徑。
如果網頁 URL 以檔案名稱結尾（例如 `https://example.com/index.html`），則使用預設路徑對應所產生的結果將不是有效的資源 URL：`https://example.com/index.html./composeResources/...`。
在這種情況下，若要取得有效的 URL，請使用以 `/` 或 `http` 開頭的[自訂路徑對應](compose-multiplatform-resources-setup.md#custom-web-resource-paths)。

在桌上型電腦端，`jar:` URI 指向應用程式 JAR 內部的檔案。
無法將 JAR 內部的檔案作為一般檔案開啟（例如使用 `java.io.File`），但您可以將其作為 URL 透過 `java.net.URI(uri).toURL().openStream()` 讀取。
如果程式庫需要檔案路徑，請先使用 `Res.readBytes()` 讀取資源並將其寫入檔案。

如果資源不存在，`Res.getUri()` 會在 Android 和桌上型電腦端擲回 `MissingResourceException`。
在 iOS 和 Web 上則不會檢查路徑，即使資源遺失，該函式也會傳回 URI。
若要在 iOS 和 Web 上檢查資源是否存在，請使用相同路徑呼叫 `Res.readBytes()`：如果資源遺失，它會擲回 `MissingResourceException`。

針對 Android 專用情境，多平台資源也已[封裝為 Android 資產](#compose-multiplatform-resources-as-android-assets)。

### 遠端檔案 {id="remote-files"}

在資源程式庫的語境中，只有屬於應用程式一部分的檔案才被視為資源。

您可以使用專門的程式庫，透過遠端檔案的 URL 從網際網路載入它們：

* [Compose ImageLoader](https://github.com/qdsfdhvh/compose-imageloader)
* [Kamel](https://github.com/Kamel-Media/Kamel)
* [Ktor client](https://ktor.io/)

如果您自行下載或讀取圖片的位元組資料，請使用資源程式庫的[解碼函式](#convert-byte-arrays-into-images)將它們轉換為圖片。
有關在桌上型電腦端應用程式中從網路載入圖片的範例，請參閱[在 Compose Multiplatform for Desktop 中使用圖片](compose-desktop-images.md#loading-images-from-the-file-system-or-the-network)教學。

### 使用 Java 資源 {id="using-java-resources"}

雖然您可以在 Compose Multiplatform 中使用 Java 資源，但它們無法享有該架構提供的擴充功能：產生的存取子、多模組支援、當地語系化等等。
請考慮完全轉換至多平台資源程式庫，以發揮這些潛力。

該實作使用僅限 JVM 的 API，因此請將其放置在桌面（JVM）原始碼集中：

```kotlin
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.graphics.painter.BitmapPainter
import androidx.compose.ui.graphics.painter.Painter
import androidx.compose.ui.graphics.vector.rememberVectorPainter
import androidx.compose.ui.platform.LocalDensity
import org.jetbrains.compose.resources.decodeToImageBitmap
import org.jetbrains.compose.resources.decodeToImageVector
import org.jetbrains.compose.resources.decodeToSvgPainter

@Composable
internal fun painterResource(
    resourcePath: String
): Painter = when (resourcePath.substringAfterLast(".")) {
    "svg" -> rememberSvgResource(resourcePath)
    "xml" -> rememberVectorXmlResource(resourcePath)
    else -> rememberBitmapResource(resourcePath)
}

@Composable
internal fun rememberBitmapResource(path: String): Painter {
    return remember(path) { BitmapPainter(readResourceBytes(path).decodeToImageBitmap()) }
}

@Composable
internal fun rememberVectorXmlResource(path: String): Painter {
    val density = LocalDensity.current
    val imageVector = remember(density, path) { readResourceBytes(path).decodeToImageVector(density) }
    return rememberVectorPainter(imageVector)
}

@Composable
internal fun rememberSvgResource(path: String): Painter {
    val density = LocalDensity.current
    return remember(density, path) { readResourceBytes(path).decodeToSvgPainter(density) }
}

private object ResourceLoader
private fun readResourceBytes(resourcePath: String): ByteArray =
    ResourceLoader.javaClass.classLoader.getResourceAsStream(resourcePath)
        ?.use { it.readAllBytes() }
        ?: error("Resource not found: $resourcePath")
```
{initial-collapse-state="collapsed" collapsible="true" collapsed-title="internal fun painterResource(resourcePath: String): Painter"}

> `painterResource(String)` 函式與 `org.jetbrains.compose.resources.painterResource()` 同名。
> 請檢查檔案中的匯入項目，確保呼叫的是預期的函式。
>
{style="note"}

## 接續閱讀 {id="what-s-next"}

* 查看官方[範例專案](https://github.com/JetBrains/compose-multiplatform/tree/master/components/resources/demo)，該專案展示了如何在以 iOS、Android 和桌面為目標平台的 Compose Multiplatform 專案中處理資源。
* 了解如何管理應用程式的[資源環境](compose-resource-environment.md)，例如應用程式內主題與語言。