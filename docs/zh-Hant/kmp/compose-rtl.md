# 使用 RTL 語言

Compose Multiplatform 提供對阿拉伯語、希伯來語和波斯語等從右至左 (Right-to-Left，RTL) 語言的支援。
該架構會自動處理大多數 RTL 需求，並在採用 RTL 語言時根據系統的地區設定調整版面配置、對齊方式以及文字輸入行為。

## 版面配置鏡像 {id="layout-mirroring"}

當系統地區設定設為 RTL 語言時，Compose Multiplatform 會自動鏡像大多數 UI 元件。
調整項目包括對 padding（內距）、對齊方式以及元件位置的變更：

* **Padding、margin 與對齊方式**  
   預設的 padding 與對齊方式會反轉。例如在 `Modifier.padding(start: Dp, top: Dp, end: Dp, bottom: Dp)` 中，
   LTR 的 `start` padding 對應到左側，`end` padding 對應到右側；
   而在 RTL 語言中，`start` 對應到右側，`end` 則對應到左側。

* **元件對齊方式**  
   對於文字、導覽項目和圖示等 UI 元素，預設的 `Start` 對齊方式在 RTL 模式下會變為 `End`。

* **水平捲動清單**  
   水平清單會反轉其項目對齊方式與捲動方向。

* **按鈕定位**  
   常見的 UI 模式（例如**取消**與**確認**按鈕的位置）會根據 RTL 的習慣進行調整。

## 強制設定版面配置方向 {id="forcing-layout-direction"}

無論版面配置方向為何，您可能都需要保留某些 UI 元素（例如標誌或圖示）的原始方向。
您可以為整個應用程式或個別元件明確設定版面配置方向，
覆寫系統預設基於地區設定的版面配置行為。

若要將某個元素排除在自動鏡像之外並強制指定特定方向，
您可以使用 `LayoutDirection.Rtl` 或 `LayoutDirection.Ltr`。
若要在某個作用域內指定版面配置方向，請使用 `CompositionLocalProvider()`，以確保該版面配置方向套用至組合中的所有子元件：

```kotlin
CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
    Column(modifier = Modifier.fillMaxWidth()) {
        // 此區塊中的元件將由左至右配置
        Text("LTR Latin")
        TextField("Hello world\nHello world")
    }
}
```

## 處理 RTL 版面配置中的文字輸入 {id="handling-text-input-in-rtl-layouts"}

Compose Multiplatform 為 RTL 版面配置中的文字輸入提供了各種情境的支援，
包括混合方向內容、特殊字元、數字和表情符號（emoji）。 

在設計支援 RTL 版面配置的應用程式時，請考量以下幾點。
對其進行測試有助於您找出潛在的在地化問題。

### 游標行為 {id="cursor-behavior"}

游標在 RTL 版面配置中的行為應當符合直覺，並與字元的邏輯方向保持一致。例如：

* 以阿拉伯語輸入時，游標會由右至左移動，但插入 LTR 內容時則遵循由左至右的行為。
* 文字選取、刪除和插入等操作均會遵循文字原生的方向流。

### BiDi 文字 {id="bidi-text"}

Compose Multiplatform 使用 [Unicode 雙向演算法 (Unicode Bidirectional Algorithm)](https://www.w3.org/International/articles/inline-bidi-markup/uba-basics)
來管理並轉譯雙向 (BiDi) 文字，對齊標點符號與數字。

文字應以預期的視覺順序顯示：標點符號與數字正確對齊，
阿拉伯文字由右至左流動，而英文則由左至右流動。

以下測試範例包含拉丁字母與阿拉伯字母的文字，以及它們的雙向組合：

```kotlin
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.MaterialTheme
import androidx.compose.material.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import org.jetbrains.compose.ui.tooling.preview.Preview

// 「Hello World」的阿拉伯文文字
private val helloWorldArabic = "مرحبا بالعالم"

// 雙向文字
private val bidiText = "Hello $helloWorldArabic world"

@Composable
@Preview
fun App() {
    MaterialTheme {
        LazyColumn(
            Modifier
                .fillMaxWidth()
                .padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            item {
                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                    Column(modifier = Modifier.fillMaxWidth()) {
                        Text("Latin and BiDi in LTR")
                        TextField("Hello world")
                        TextField(bidiText)
                    }
                }
            }
            item {
                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                    Column(modifier = Modifier.fillMaxWidth()) {
                        Text("Arabic and BiDi in RTL")
                        TextField(helloWorldArabic)
                        TextField(bidiText)
                    }
                }
            }
        }
    }
}

// BasicTextField() 的包裝函式，用於減少重複程式碼
@Composable
internal fun TextField(
    text: String = ""
) {
    val state = rememberSaveable { mutableStateOf(text) }

    BasicTextField(
        modifier = Modifier
            .border(1.dp, Color.LightGray, RoundedCornerShape(8.dp))
            .padding(8.dp),
        value = state.value,
        singleLine = false,
        onValueChange = { state.value = it },
    )
}
```
{default-state="collapsed" collapsible="true" collapsed-title="item { CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {"}

<img src="compose-rtl-bidi.png" alt="BiDi text" width="600"/>

Compose Multiplatform 還能確保在複雜的 BiDi 情況下具備適當的對齊方式與間距，
包括多行換行以及 BiDi 內容的巢狀嵌套。

### 數字與表情符號 {id="numbers-and-emojis"}

數字應根據周圍文字的方向一致顯示。
東阿拉伯數字在 RTL 文字中自然對齊，而西阿拉伯數字則遵循典型的 LTR 行為。

表情符號應同時適應 RTL 與 LTR 上下文，在文字中維持適當的對齊方式與間距。

以下測試範例包含表情符號、東阿拉伯與西阿拉伯數字，以及雙向文字：

```kotlin
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import org.jetbrains.compose.ui.tooling.preview.Preview

// 帶有表情符號的「Hello World」阿拉伯文文字
private val helloWorldArabic = "مرحبا بالعالم 🌎👋"

// 包含數字與表情符號的雙向文字
private val bidiText = "67890 Hello $helloWorldArabic 🎉"

@Composable
@Preview
fun App() {
    MaterialTheme {
        LazyColumn(
            Modifier
                .fillMaxWidth()
                .padding(16.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            item {
                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Ltr) {
                    Column(modifier = Modifier.fillMaxWidth()) {
                        TextField("Hello world 👋🌎")
                        TextField("Numbers: 🔢12345")
                        TextField(bidiText)
                    }
                }
            }
            item {
                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                    Column(modifier = Modifier.fillMaxWidth()) {
                        TextField(helloWorldArabic)
                        TextField("الأرقام: 🔢١٢٣٤٥")
                        TextField(bidiText)
                    }
                }
            }
        }
    }
}

// BasicTextField() 的包裝函式，用於減少重複程式碼
@Composable
internal fun TextField(
    text: String = ""
) {
    val state = rememberSaveable { mutableStateOf(text) }

    BasicTextField(
        modifier = Modifier
            .border(1.dp, Color.LightGray, RoundedCornerShape(8.dp))
            .padding(8.dp),
        value = state.value,
        singleLine = false,
        onValueChange = { state.value = it },
    )
}
```
{default-state="collapsed" collapsible="true" collapsed-title="item { CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {"}

<img src="compose-rtl-emoji.png" alt="Numbers and emojis" width="600"/>

## Web 目標的字型 {id="fonts-for-web-targets"}

Web 目標缺少用於轉譯特定地區設定字元（例如阿拉伯文和中文）的內建字型。
為了解決這個問題，您需要在資源中新增自訂的備援字型並進行預先載入，因為它們不會自動啟用。

若要預先載入備援字型，請使用 `FontFamily.Resolver.preload()` 方法。例如：

```kotlin
val fontFamilyResolver = LocalFontFamilyResolver.current
val fontsLoaded = remember { mutableStateOf(false) }

if (fontsLoaded.value) {
   app.Content()
}

LaunchedEffect(Unit) {
   val notoEmojisBytes = loadEmojisFontAsBytes()
   val fontFamily = FontFamily(listOf(Font("NotoColorEmoji", notoEmojisBytes)))
   fontFamilyResolver.preload(fontFamily)
   fontsLoaded.value = true
}
```

如需 Web 目標資源預先載入的詳細資訊，請參閱關於
[preload API](compose-web-resources.md#preload-resources-using-the-compose-multiplatform-preload-api) 的章節。

## RTL 版面配置中的無障礙功能 {id="accessibility-in-rtl-layouts"}

Compose Multiplatform 支援 RTL 版面配置的無障礙功能，
包括為螢幕閱讀器提供正確的文字方向與順序，以及手勢處理。

### 螢幕閱讀器 {id="screen-readers"}

螢幕閱讀器會自動適應 RTL 版面配置，為使用者維持邏輯朗讀順序：

* RTL 文字會由右至左朗讀，而混合方向文字則遵循標準的 BiDi 規則。
* 標點符號與數字會以正確的順序朗讀。

在複雜的版面配置中，有必要定義遍歷語意，以確保螢幕閱讀器的朗讀順序正確。

### 基於焦點的導覽 {id="focus-based-navigation"}

RTL 版面配置中的焦點導覽遵循版面配置的鏡像結構：

* 焦點會由右至左、由上至下移動，遵循 RTL 內容的自然流向。
* 滑動或輕觸等手勢會自動配合鏡像版面配置進行調整。

您也可以定義遍歷語意，以確保在向上滑動或向下滑動無障礙手勢時，能在不同的遍歷群組之間正確導覽。

如需如何定義遍歷語意與設定遍歷索引的詳細資訊，
請參閱[無障礙功能](compose-accessibility.md#traversal-order)章節。

## 已知問題 {id="known-issues"}

我們持續改進對 RTL 語言的支援，並計劃解決以下已知問題：

* 修正在 RTL 版面配置中輸入非 RTL 字元時的插入號位置 ([CMP-3096](https://youtrack.jetbrains.com/issue/CMP-3096))
* 修正阿拉伯數字的插入號位置 ([CMP-2772](https://youtrack.jetbrains.com/issue/CMP-2772))
* 修正 `TextDirection.Content` ([CMP-2446](https://youtrack.jetbrains.com/issue/CMP-2446))