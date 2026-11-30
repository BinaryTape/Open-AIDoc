[//]: # (title: iOS 特定的文字輸入選項)
<primary-label ref="Experimental"/>

<web-summary>
    了解如何在 Compose Multiplatform 中設定 iOS 特定的文字輸入選項，包括鍵盤特質、原生編輯行為，以及密碼儲存與自動填入。
</web-summary>

Compose Multiplatform 透過共用的 `TextField` 與 `BasicTextField` API 支援所有平台上的文字輸入。
在共用 (`commonMain`) 程式碼中，使用 `KeyboardOptions` 來設定多平台輸入行為。在 iOS 特定 (`iosMain`)
程式碼中，將 `PlatformImeOptions` 加入到 `KeyboardOptions` 以設定原生 iOS 特質或覆寫共用設定。
若兩個 API 設定了相同的特質，則在 iOS 上會以來自 `PlatformImeOptions` 的值為準。

使用 `PlatformImeOptions` 需要透過 `@OptIn(ExperimentalComposeUiApi::class)` 選擇加入。

## 設定鍵盤與輸入特質 {id="configure-keyboard-and-input-traits"}

`PlatformImeOptions` 讓你可以設定原生 iOS 文字輸入特質，包括鍵盤類型、自動大寫、自動校正以及 Return 鍵行為。

例如，下列選項會在使用者輸入文字之前，使鍵盤的 Return 鍵保持停用狀態：

```kotlin
val text = rememberTextFieldState()

BasicTextField(
    state = text,
    keyboardOptions = KeyboardOptions(
        platformImeOptions = PlatformImeOptions {
            enablesReturnKeyAutomatically(true)
        }
    )
)
```

你也可以自訂欄位取得焦點時顯示的輸入介面：

* `inputView()` 會使用自訂輸入檢視取代預設的系統鍵盤。
* `inputAccessoryView()` 會將自訂配件檢視附加至系統鍵盤或自訂輸入檢視。

## 使用原生文字輸入 {id="use-native-text-input"}

預設的 Compose Multiplatform 文字輸入實作提供了跨平台一致的行為。
在 iOS 上，它支援類似原生的插入號互動：輕觸一下即可定位插入號，而長按並拖曳則可移動它。

若需要專為 iOS 量身打造的編輯行為，你可以選擇加入完全原生的文字輸入處理。
此實作使用 iOS `UIView` 透過 `UITextInput` 與 `UIKeyInput` 協定來管理輸入。
它支援原生的插入號移動、手勢、選取處理以及系統操作功能表。

若要啟用原生文字輸入，請在你的 iOS 原始碼集中使用 `usingNativeTextInput`：

```kotlin
@OptIn(ExperimentalComposeUiApi::class)
@Composable
fun NativeTextInputField() {
    val text = rememberTextFieldState()

    BasicTextField(
        state = text,
        keyboardOptions = KeyboardOptions(
            platformImeOptions = PlatformImeOptions {
                usingNativeTextInput(true)
            }
        )
    )
}
```

原生文字輸入與透過 `isNewContextMenuEnabled` 旗標啟用的操作功能表 API 相容。

## 儲存與自動填入登入憑據 {id="save-and-autofill-login-credentials"}

> 由於已知問題，此功能在 Compose Multiplatform 1.13.0 中僅提供部分支援。
> 完整支援將於 Compose Multiplatform 1.13.1 推出。
>
{style="note"}

Compose Multiplatform 可以顯示原生提示以儲存登入憑據，並自動填入 Compose 文字欄位。
請將使用者名稱與密碼欄位同時保留在螢幕上，以便 iOS 能將該表單辨識為登入表單。

<img src="compose-ios-autofill.png" alt="iOS 自動填入選單" width="400" border-effect="line"/>

包含 `TextField()` 與 `SecureTextField()` 的簡易登入表單如下所示：

```kotlin
val email = rememberTextFieldState()
val password = rememberTextFieldState()

Column {
    TextField(state = email)
    SecureTextField(state = password)
}
```

對於 `BasicTextField()`，請將 `keyboardType` 設定為 `KeyboardType.Password` 或 `KeyboardType.NumberPassword`：

```kotlin
val email = rememberTextFieldState()
val password = rememberTextFieldState()

Column {
    BasicTextField(
        state = email,
        keyboardOptions = KeyboardOptions(
            keyboardType = KeyboardType.Email
        )
    )

    BasicTextField(
        state = password,
        outputTransformation = remember {
            OutputTransformation { replace(0, length, "*".repeat(length)) }
        },
        keyboardOptions = KeyboardOptions(
            keyboardType = KeyboardType.Password
        )
    )
}
```