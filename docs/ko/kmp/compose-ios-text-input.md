[//]: # (title: iOS 전용 텍스트 입력 옵션)
<primary-label ref="Experimental"/>

<web-summary>
    Compose Multiplatform에서 키보드 특성(trait), 네이티브 편집 동작, 비밀번호 저장 및 자동 완성을 포함한 iOS 전용 텍스트 입력 옵션을 구성하는 방법을 알아봅니다.
</web-summary>

Compose Multiplatform은 공유 `TextField` 및 `BasicTextField` API를 통해 모든 플랫폼에서 텍스트 입력을 지원합니다.
공유(`commonMain`) 코드에서는 `KeyboardOptions`를 사용하여 멀티플랫폼 입력 동작을 구성합니다. iOS 전용(`iosMain`)
코드에서는 `KeyboardOptions`에 `PlatformImeOptions`를 추가하여 네이티브 iOS 특성을 구성하거나 공통 설정을 오버라이드할 수 있습니다.
두 API가 동일한 특성을 구성하는 경우 iOS에서는 `PlatformImeOptions`의 값이 우선 적용됩니다.

`PlatformImeOptions`를 사용하려면 `@OptIn(ExperimentalComposeUiApi::class)`를 통해 opt-in해야 합니다.

## 키보드 및 입력 특성 구성 {id="configure-keyboard-and-input-traits"}

`PlatformImeOptions`를 사용하면 키보드 유형, 자동 대문자 표기(autocapitalization), 자동 수정(autocorrection), Return 키 동작을 포함한 네이티브 iOS 텍스트 입력 특성을 구성할 수 있습니다.

예를 들어 다음 옵션은 사용자가 텍스트를 입력할 때까지 키보드의 Return 키를 비활성화된 상태로 유지합니다.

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

필드에 포커스가 주어졌을 때 표시되는 입력 인터페이스를 커스터마이즈할 수도 있습니다.

* `inputView()`는 기본 시스템 키보드를 커스텀 입력 뷰로 대체합니다.
* `inputAccessoryView()`는 시스템 키보드나 커스텀 입력 뷰에 커스텀 액세서리 뷰를 연결합니다.

## 네이티브 텍스트 입력 사용 {id="use-native-text-input"}

Compose Multiplatform의 기본 텍스트 입력 구현은 여러 플랫폼에서 일관된 동작을 제공합니다.
iOS에서는 네이티브와 유사한 캐럿(caret) 상호작용을 지원하여, 한 번 탭하면 캐럿이 배치되고 길게 누른 후 드래그하면 캐럿이 이동합니다.

iOS에 특화된 편집 동작이 필요한 경우 완전히 네이티브한 텍스트 입력 처리 방식으로 opt-in할 수 있습니다.
이 구현은 `UITextInput` 및 `UIKeyInput` 프로토콜을 통해 입력을 관리하는 iOS `UIView`를 사용합니다.
이를 통해 네이티브 캐럿 이동, 제스처, 선택 영역 처리 및 시스템 컨텍스트 메뉴를 지원합니다.

네이티브 텍스트 입력을 활성화하려면 iOS 소스 세트에서 `usingNativeTextInput`을 사용하세요.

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

네이티브 텍스트 입력은 `isNewContextMenuEnabled` 플래그로 활성화되는 컨텍스트 메뉴 API와 호환됩니다.

## 로그인 자격 증명 저장 및 자동 완성 {id="save-and-autofill-login-credentials"}

> 알려진 문제로 인해 이 기능은 Compose Multiplatform 1.13.0에서 부분적으로만 사용할 수 있습니다.
> 전체 지원은 Compose Multiplatform 1.13.1에서 제공될 예정입니다.
>
{style="note"}

Compose Multiplatform은 로그인 자격 증명을 저장하고 Compose 텍스트 필드를 자동 완성하기 위한 네이티브 프롬프트를 표시할 수 있습니다.
iOS가 해당 양식을 로그인 양식으로 인식할 수 있도록 사용자 이름과 비밀번호 필드를 모두 화면에 유지하세요.

<img src="compose-ios-autofill.png" alt="iOS AutoFill menu" width="400" border-effect="line"/>

`TextField()`와 `SecureTextField()`를 사용한 간단한 로그인 양식은 다음과 같이 작성할 수 있습니다.

```kotlin
val email = rememberTextFieldState()
val password = rememberTextFieldState()

Column {
    TextField(state = email)
    SecureTextField(state = password)
}
```

`BasicTextField()`의 경우 `keyboardType`을 `KeyboardType.Password` 또는 `KeyboardType.NumberPassword`로 설정하세요.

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