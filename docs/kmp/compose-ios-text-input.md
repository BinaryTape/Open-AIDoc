[//]: # (title: iOS 专属文本输入选项)
<primary-label ref="Experimental"/>

<web-summary>
    了解如何在 Compose Multiplatform 中配置 iOS 专属的文本输入选项，包括键盘特征、原生编辑行为，以及密码保存和自动填充。
</web-summary>

Compose Multiplatform 通过共享的 `TextField` 和 `BasicTextField` API 在所有平台上支持文本输入。
在共享（`commonMain`）代码中，使用 `KeyboardOptions` 来配置多平台输入行为。在 iOS 专属（`iosMain`）代码中，将 `PlatformImeOptions` 添加到 `KeyboardOptions` 以配置原生 iOS 特征或替代通用设置。
如果两个 API 配置了相同的特征，在 iOS 上以 `PlatformImeOptions` 中的值为准。

使用 `PlatformImeOptions` 需要使用 `@OptIn(ExperimentalComposeUiApi::class)` 选择启用。

## 配置键盘和输入特征 {id="configure-keyboard-and-input-traits"}

`PlatformImeOptions` 允许你配置原生 iOS 文本输入特征，包括键盘类型、自动大写、自动更正以及 Return 键行为。

例如，以下选项会在用户输入文本之前一直禁用键盘的 Return 键：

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

你还可以自定义字段获取焦点时显示的输入界面：

* `inputView()` 用自定义输入视图替换默认的系统键盘。
* `inputAccessoryView()` 将自定义辅助视图附加到系统键盘或自定义输入视图。

## 使用原生文本输入 {id="use-native-text-input"}

默认的 Compose Multiplatform 文本输入实现提供了跨平台的一致行为。
在 iOS 上，它支持类似于原生的文本光标交互：单击可放置文本光标，长按并拖动可移动文本光标。

若需要专门针对 iOS 定制的编辑行为，你可以选择启用完全原生的文本输入处理。
该实现使用 iOS `UIView`，通过 `UITextInput` 和 `UIKeyInput` 协议管理输入。
它支持原生的文本光标移动、手势、选择处理以及系统上下文菜单。

要在 iOS 源集中启用原生文本输入，请使用 `usingNativeTextInput`：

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

原生文本输入与通过 `isNewContextMenuEnabled` 标志启用的上下文菜单 API 兼容。

## 保存和自动填充登录凭据 {id="save-and-autofill-login-credentials"}

> 由于已知问题，此功能在 Compose Multiplatform 1.13.0 中仅部分可用。
> 完整支持将在 Compose Multiplatform 1.13.1 中推出。
>
{style="note"}

Compose Multiplatform 可以显示原生提示来保存登录凭据并自动填充 Compose 文本字段。
请将用户名和密码字段同时保留在屏幕上，以便 iOS 将该表单识别为登录表单。

<img src="compose-ios-autofill.png" alt="iOS AutoFill menu" width="400" border-effect="line"/>

使用 `TextField()` 和 `SecureTextField()` 的简单登录表单如下所示：

```kotlin
val email = rememberTextFieldState()
val password = rememberTextFieldState()

Column {
    TextField(state = email)
    SecureTextField(state = password)
}
```

对于 `BasicTextField()`，请将 `keyboardType` 设置为 `KeyboardType.Password` 或 `KeyboardType.NumberPassword`：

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