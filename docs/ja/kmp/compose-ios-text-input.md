[//]: # (title: iOS固有のテキスト入力オプション)
<primary-label ref="Experimental"/>

<web-summary>
    キーボード特性、ネイティブ編集動作、パスワードの保存と自動入力など、Compose MultiplatformでiOS固有のテキスト入力オプションを設定する方法を学びます。
</web-summary>

Compose Multiplatformは、共有の `TextField` および `BasicTextField` APIを通じて、すべてのプラットフォームでテキスト入力をサポートしています。
共有（`commonMain`）コードでは、`KeyboardOptions` を使用してマルチプラットフォームの入力動作を設定します。iOS固有（`iosMain`）のコードでは、`KeyboardOptions` に `PlatformImeOptions` を追加してネイティブiOSの特性を設定したり、共通設定をオーバーライドしたりします。
両方のAPIで同じ特性が設定されている場合、iOSでは `PlatformImeOptions` の値が優先されます。

`PlatformImeOptions` を使用するには、`@OptIn(ExperimentalComposeUiApi::class)` によるオプトインが必要です。

## キーボードおよび入力特性の設定 {id="configure-keyboard-and-input-traits"}

`PlatformImeOptions` を使用すると、キーボードタイプ、自動大文字変換、自動修正、Returnキーの動作など、ネイティブiOSのテキスト入力特性を設定できます。

たとえば、次のオプションはユーザーがテキストを入力するまでキーボードのReturnキーを無効にしておきます。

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

フィールドがフォーカスを取得したときに表示される入力インターフェースをカスタマイズすることもできます。

* `inputView()` は、デフォルトのシステムキーボードをカスタム入力ビューに置き換えます。
* `inputAccessoryView()` は、システムキーボードまたはカスタム入力ビューにカスタムアクセサリビューをアタッチします。

## ネイティブテキスト入力の使用 {id="use-native-text-input"}

デフォルトのCompose Multiplatformのテキスト入力実装は、プラットフォーム間で一貫した動作を提供します。
iOSでは、ネイティブに類似したキャレット操作をサポートしています。シングルタップでキャレットを配置し、長押ししてドラッグすることで移動できます。

iOS向けに特化して調整された編集動作を利用したい場合は、完全にネイティブなテキスト入力処理にオプトインできます。
この実装では、iOSの `UIView` を使用して `UITextInput` および `UIKeyInput` プロトコル経由で入力を管理します。
ネイティブのキャレット移動、ジェスチャー、選択処理、およびシステムコンテキストメニューをサポートしています。

ネイティブテキスト入力を有効にするには、iOSソースセットで `usingNativeTextInput` を使用します。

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

ネイティブテキスト入力は、`isNewContextMenuEnabled` フラグで有効化されるコンテキストメニューAPIと互換性があります。

## ログイン資格情報の保存と自動入力 {id="save-and-autofill-login-credentials"}

> 既知の問題により、この機能はCompose Multiplatform 1.13.0では一部のみ利用可能です。
> 完全なサポートはCompose Multiplatform 1.13.1で提供される予定です。
>
{style="note"}

Compose Multiplatformは、ログイン資格情報を保存するためのネイティブプロンプトを表示し、Composeのテキストフィールドを自動入力できます。
iOSがログインフォームとして認識できるように、ユーザー名フィールドとパスワードフィールドの両方を画面上に配置してください。

<img src="compose-ios-autofill.png" alt="iOS AutoFill menu" width="400" border-effect="line"/>

`TextField()` と `SecureTextField()` を使用したシンプルなログインフォームは、以下のようになります。

```kotlin
val email = rememberTextFieldState()
val password = rememberTextFieldState()

Column {
    TextField(state = email)
    SecureTextField(state = password)
}
```

`BasicTextField()` の場合は、`keyboardType` を `KeyboardType.Password` または `KeyboardType.NumberPassword` に設定します。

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