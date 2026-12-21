[//]: # (title: 無障礙功能)

Compose Multiplatform 提供了符合無障礙標準所需的基本功能，例如語意屬性、無障礙 API，以及對輔助技術的支援（包括螢幕閱讀器和鍵盤導覽）。

該架構使設計能夠符合[歐洲無障礙法案](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32019L0882) (EAA) 以及[網站內容無障礙指南](https://www.w3.org/TR/WCAG21/) (WCAG) 要求的應用程式。

## 語意屬性 {id="semantic-properties"}

為了向無障礙功能、自動填入和測試等服務提供上下文，你可以使用語意屬性來定義組件的含義與角色。

語意屬性是語意樹的建構基塊，而語意樹是 UI 的簡化表示。當你在 composable 中定義語意屬性時，它們會自動新增至語意樹中。輔助技術透過遍歷語意樹（而非整個 UI 樹）來與應用程式進行互動。

關鍵的無障礙語意屬性：

* `contentDescription` 為非文字或模稜兩可的 UI 元素（例如 [`IconButton`](https://kotlinlang.org/api/compose-multiplatform/material3/androidx.compose.material3/-icon-button.html) 和 [`FloatingActionButton`](https://kotlinlang.org/api/compose-multiplatform/material3/androidx.compose.material3/-floating-action-button.html)）提供描述。它是主要的無障礙 API，用於提供螢幕閱讀器朗讀的文字標籤。

  ```kotlin
  Modifier.semantics { contentDescription = "Description of the image" }
  ```

* `role` 告知無障礙服務 UI 組件的功能類型，例如按鈕、核取方塊或圖片。這有助於螢幕閱讀器解讀互動模型並正確朗讀該元素。

  ```kotlin
  Modifier.semantics { role = Role.Button }
  ```

* `stateDescription` 描述互動式 UI 元素的目前狀態。

  ```kotlin
  Modifier.semantics { stateDescription = if (isChecked) "Checked" else "Unchecked" }
  ```

* `testTag` 為 composable 元素指派唯一識別符號，以便在 Android 上使用 Espresso 架構或在 iOS 上使用 XCUITest 進行 UI 測試。你也可以在偵錯或需要組件識別符號的特定自動化情境中使用 `testTag`。

  ```kotlin
  Modifier.testTag("my_unique_element_id")
  ```

如需語意屬性的完整清單，請參閱 [`SemanticsProperties`](https://developer.android.com/reference/kotlin/androidx/compose/ui/semantics/SemanticsProperties) 的 Jetpack Compose API 參考。

## 遍歷順序 {id="traversal-order"}

預設情況下，螢幕閱讀器會按照固定的順序瀏覽 UI 元素，遵循由左至右、由上而下的版面配置。然而，對於複雜的版面配置，螢幕閱讀器可能無法自動判定正確的閱讀順序。這對於包含容器檢視（例如表格和巢狀檢視）且支援所包含檢視的捲動和縮放的版面配置而言至關重要。

為了確保在捲動和滑動瀏覽複雜檢視時擁有正確的閱讀順序，請定義遍歷語意屬性。這也能確保在使用向上滑動或向下滑動的無障礙手勢時，在不同的遍歷群組之間進行正確的導覽。

組件遍歷索引的預設值為 `0f`。組件的遍歷索引值越低，相對於其他組件，其內容描述就會越早被朗讀。

例如，若你希望螢幕閱讀器優先朗讀浮動動作按鈕，可以將其遍歷索引設定為 `-1f`：

```kotlin
@Composable
fun FloatingBox() {
    Box(
        modifier =
        Modifier.semantics {
            isTraversalGroup = true
            // 設定負值索引以優先於具有預設索引的元素
            traversalIndex = -1f
        }
    ) {
        FloatingActionButton(onClick = {}) {
            Icon(
                imageVector = Icons.Default.Add,
                contentDescription = "Icon of floating action button"
            )
        }
    }
}
```

## 後續步驟 {id="what-s-next"}

進一步了解 iOS 的無障礙功能：

* [高對比佈景主題](compose-ios-accessibility.md#high-contrast-theme)
* [使用 XCTest 架構測試無障礙功能](compose-ios-accessibility.md#test-accessibility-with-xctest-framework)
* [透過觸控板與鍵盤控制](compose-ios-accessibility.md#control-via-trackpad-and-keyboard)
* [將語意樹與 iOS 無障礙樹同步](compose-ios-accessibility.md#choose-the-tree-synchronization-option)（適用於 Compose Multiplatform 1.7.3 及更早版本）

進一步了解桌面端的無障礙功能：

* [在 Windows 上啟用無障礙功能](compose-desktop-accessibility.md#enabling-accessibility-on-windows)
* [使用 macOS 與 Windows 工具測試你的應用程式](compose-desktop-accessibility.md#example-custom-button-with-semantic-rules)

如需實作詳細資料，請參閱 [Jetpack Compose 文件](https://developer.android.com/develop/ui/compose/accessibility)。