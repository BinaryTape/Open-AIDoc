---
title: R8 / ProGuard
---

# R8 / ProGuard

이 페이지에서는 R8 또는 ProGuard가 앱을 축소(shrink)하고 난독화(obfuscate)할 때 Koin이 어떻게 동작하는지 설명합니다. Koin이 기본으로 제공하는 규칙과 사용자가 직접 규칙에 유지(keep)해야 하는 클래스에 대해 다룹니다. 대부분의 Android 앱에서는 Koin을 위한 별도의 규칙을 추가할 필요가 없습니다.

## Koin을 위한 ProGuard 규칙이 필요한가요? {id="do-you-need-proguard-rules-for-koin"}

아닙니다. Koin은 리플렉션(reflection)이 아닌 생성자를 호출하여 클래스를 생성합니다. `get<T>()`, `inject<T>()` 및 생성자 DSL 빌더(`singleOf`, `factoryOf`, `viewModelOf`)는 타입을 구체화된 제네릭(reified generic)으로 전달하므로 컴파일 타임에 타입이 결정됩니다. Android 및 JVM에서 Koin은 레지스트리의 키로 `Class.getName()`을 사용하며, 이는 R8이 클래스 이름을 변경하더라도 일관되게 유지됩니다.

따라서 Koin을 위해 정의(definition), ViewModel 또는 해당 생성자를 keep할 필요가 없습니다. Koin에 필요한 규칙은 Android 라이브러리 내부에 포함되어 있어 자동으로 적용됩니다.

## Koin에 포함된 규칙 {id="rules-shipped-with-koin"}

각 Koin Android 라이브러리(AAR)에는 `consumer-rules.pro` 파일이 포함되어 있습니다. Android Gradle 플러그인이 이를 앱에 자동으로 적용합니다.

| 아티팩트 | 규칙 | 이유 |
|----------|------|-----|
| `koin-android`, `koin-core-viewmodel`, `koin-compose-viewmodel`, `koin-androidx-workmanager` | `-dontwarn org.koin.**` | Koin 내부 요소에 대한 R8 경고를 무시합니다 |
| `koin-androidx-startup` | `KoinInitializer` 및 `KoinStartup`을 구현하는 클래스를 유지합니다 | `AndroidManifest.xml`에서 초기화 도구(initializer)를 이름으로 참조합니다 |

이 규칙들 중 어떤 것도 사용자가 작성한 클래스를 keep하지 않습니다.

## 직접 유지(keep)해야 하는 대상 {id="what-you-must-keep"}

다음 클래스들은 Koin의 의존성 해결(resolution) 방식이 아니라, Android 또는 라이브러리에 의해 이름(문자열)으로 로드됩니다.

- `KoinFragmentFactory`로 생성된 Fragment: 팩토리가 각 Fragment를 클래스 이름으로 로드합니다. Fragment 서브클래스를 keep하세요. 대부분의 앱은 이미 `@Keep`, 레이아웃 참조 또는 AndroidX 규칙을 통해 이를 유지하고 있습니다.
- WorkManager의 Worker: WorkManager는 `ListenableWorker` 서브클래스를 이름으로 생성하며, `androidx.work`에 이를 keep하는 규칙이 포함되어 있습니다. Koin을 위해 추가해야 할 규칙은 없습니다.
- 저장된 상태(Saved state): `SavedStateHandle`에 넣는 값은 일반적인 저장된 상태와 마찬가지로 프로세스 종료(process death) 시에도 유지되어야 합니다. 직접 작성한 `@Parcelize` 및 `Serializable` 클래스를 keep하세요.

```proguard
# 직접 작성한 saved-state 클래스
-keep class com.example.** implements android.os.Parcelable { *; }
```

## SavedStateHandle 크래시는 R8 때문에 발생하나요? {id="is-a-savedstatehandle-crash-caused-by-r8"}

아닙니다. 간헐적으로 발생하는 `No definition found for type 'androidx.lifecycle.SavedStateHandle'` 크래시([koin#2044](https://github.com/InsertKoinIO/koin/issues/2044))는 종종 R8이 Koin의 ViewModel 리플렉션을 제거하여 발생하는 것으로 오해받습니다. 하지만 Koin은 ViewModel을 생성할 때 리플렉션을 사용하지 않으므로, ViewModel에 `-keep` 규칙을 추가해도 Koin이 이를 해결하는 방식에는 변화가 없습니다.

근본적인 원인은 `SavedStateHandle`이 요청되는 시점에 있습니다. Koin은 ViewModel 팩토리에 전달된 `CreationExtras`로부터 이를 빌드하므로, ViewModel이 생성되는 동안에만 존재합니다. 따라서 지연 초기화(lazy)나 생성 이후가 아니라, 반드시 ViewModel 생성자에서 요청해야 합니다.

```kotlin
// 정상 동작: ViewModel이 생성되는 동안 해결됨
class UserViewModel(private val handle: SavedStateHandle) : ViewModel()

// 실패: lazy 블록이 실행될 때는 CreationExtras가 이미 사라진 상태임
class UserViewModel(private val koin: Koin) : ViewModel() {
    val handle by lazy { koin.get<SavedStateHandle>() }
}
```

`viewModelScope { }` 내에서 ViewModel 또는 스코프 정의를 선언하는 경우, Koin이 각 ViewModel의 스코프를 생성할 수 있도록 `viewModelScopeFactory()` 옵션을 활성화하세요.

```kotlin
import org.koin.core.option.viewModelScopeFactory

startKoin {
    options(viewModelScopeFactory())
    modules(appModule)
}
```

`SavedStateHandle`을 주입하는 방법은 [ViewModel](/docs/reference/koin-core/viewmodel#savedstatehandle) 문서에, ViewModel 스코프는 [Android Scopes](/docs/reference/koin-android/scope#viewmodel-scope) 문서에 설명되어 있습니다.

## Android 이외의 타깃 (JS, WASM, Native) {id="non-android-targets-js-wasm-native"}

Koin이 레지스트리 키로 사용하는 타입 이름은 플랫폼에 따라 다릅니다.

- Android 및 JVM: R8 환경에서도 일관되게 유지되는 `Class.getName()`을 사용합니다.
- Kotlin/Native: `KClass.qualifiedName`을 사용합니다.
- Kotlin/JS 및 WASM: `KClass.simpleName`을 사용합니다.

Kotlin/JS, WASM 및 Native에서는 과도한 이름 축소(minification)로 인해 Koin이 타입을 구분하는 방식에 영향을 줄 수 있습니다. 이러한 타깃을 축소할 때는 클래스 이름에 의존하기보다는 [한정자(qualifiers)](/docs/reference/koin-core/qualifiers)(`named("...")`)를 사용하세요.

## 관련 문서 {id="related"}

- [ViewModel](/docs/reference/koin-core/viewmodel): ViewModel 선언 및 `SavedStateHandle` 주입 방법.
- [Android Scopes](/docs/reference/koin-android/scope): ViewModel 스코프 및 `viewModelScopeFactory()` 옵션.
- [한정자 (Qualifiers)](/docs/reference/koin-core/qualifiers): `named()`를 사용하여 동일한 타입의 정의를 구분하는 방법.
- [Android 모범 사례 (Best Practices)](/docs/reference/koin-android/best-practices): 누수 방지 및 Android에서 Koin 디버깅하기.