[//]: # (title: C、Objective-C 与 Swift 库导入)

Kotlin/Native 提供了[导入 C](native-c-interop.md) 和 [Objective-C](native-objc-interop.md) 库的能力。
你还可以通过变通方案将纯 [Swift 库](#swift-library-import)导入到你的 Kotlin/Native 项目中。

## C 与 Objective-C 库导入的稳定性 {id="stability-of-c-and-objective-c-library-import"}
<primary-label ref="beta"/>

对导入 C 和 Objective-C 库的支持目前处于 [Beta 阶段](components-stability.md#kotlin-native)。

处于 Beta 状态的主要原因之一在于，使用 C 和 Objective-C 库可能会影响你的代码与不同版本的 Kotlin、依赖项以及 Xcode 之间的兼容性。本指南列出了实践中常见的兼容性问题、仅在特定情况下发生的问题，以及潜在的假想问题。

为简便起见，我们将此处的 C 和 Objective-C 库（或称*原生代码库*）划分为：

* [平台库](#platform-libraries)：Kotlin 默认提供，用于访问各平台上的“系统”原生库。
* [第三方库](#third-party-libraries)：所有其他需要额外配置才能在 Kotlin 中使用的原生库。

这两种原生代码库具有不同的兼容性特点。

### 平台库 {id="platform-libraries"}

[_平台库_](native-platform-libs.md)随 Kotlin/Native 编译器一同提供。
因此，在项目中使用不同版本的 Kotlin 会导致获得不同版本的平台库。
对于 Apple 目标平台（例如 iOS），平台库是基于该特定编译器版本所支持的 Xcode 版本生成的。

Xcode SDK 附带的原生代码库 API 会随每个 Xcode 版本发生变化。
即使此类变更在原生语言内保持源码和二进制兼容，由于互操作性实现的原因，它们也可能对 Kotlin 造成破坏性变更。

因此，在项目中更新 Kotlin 版本可能会导致平台库中引入破坏性变更。
这在以下两种情况下可能会产生影响：

* 平台库中存在源码破坏性变更，影响了项目中源代码的编译。通常情况下，这很容易修复。
* 平台库中存在二进制破坏性变更，影响了你的某些依赖项。
  这种情况通常没有简易的变通方案，你需要等待库开发者在他们端进行修复（例如通过更新 Kotlin 版本）。

  > 此类二进制不兼容性通常表现为链接警告和运行时异常。
  > 如果你希望在编译时检测到它们，可以使用 [`-Xpartial-linkage-loglevel=ERROR`](whatsnew19.md#library-linkage-in-kotlin-native) 编译器选项将警告提升为错误。
  >
  {style="note"}

当 JetBrains 团队更新用于生成平台库的 Xcode 版本时，会付出合理的努力来避免平台库中的破坏性变更。每当可能出现破坏性变更时，团队都会进行影响分析，并决定是忽略某个特定变更（因为受影响的 API 并不常用），还是应用临时修复。

平台库中出现破坏性变更的另一个潜在原因，是将原生 API 转换为 Kotlin 的算法发生变化。在此类情况下，JetBrains 团队也会付出合理的努力来避免破坏性变更。

#### 使用平台库中新增的 Objective-C 类 {id="using-new-objective-c-classes-from-platform-libraries"}

Kotlin 编译器不会阻止你使用在你的部署目标（deployment target）上不可用的 Objective-C 类。

例如，如果你的部署目标是 iOS 17.0，而你使用了一个仅在 iOS 18.0 中才引入的类，编译器并不会发出警告，并且你的应用程序在搭载 iOS 17.0 的设备上启动时可能会崩溃。
此外，即使执行逻辑从未触及这些用法，这种崩溃仍会发生，因此仅使用版本检查来防范是不够的。

有关更多详细信息，请参阅[强链接](native-objc-interop.md#strong-linking)。

### 第三方库 {id="third-party-libraries"}

除系统平台库外，Kotlin/Native 还允许导入第三方原生库。
例如，你可以使用 [CocoaPods 集成](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)或设置 [cinterops 配置](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#cinterops)。

#### 导入与 Xcode 版本不匹配的库 {id="importing-libraries-with-mismatched-xcode-version"}

导入第三方原生库可能会导致不同 Xcode 版本之间的兼容性问题。

在处理原生库时，编译器通常使用本地安装的 Xcode 中的头文件，因为几乎所有原生库头文件都会导入来自 Xcode 的“标准”头文件（例如 `stdint.h`）。

这就是 Xcode 版本会影响将原生库导入到 Kotlin 的原因。这也是在使用第三方原生库时，仍然无法[从非 Mac 主机交叉编译 Apple 目标平台](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-lib-setup.html#compilation-for-apple-targets)的原因之一。

每个 Kotlin 版本都与特定的单个 Xcode 版本兼容性最好。这是经过与对应 Kotlin 版本最充分测试的推荐版本。请[在兼容性对照表](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#version-compatibility)中查看与特定 Xcode 版本的兼容性。

使用更新或更旧的 Xcode 版本通常是可行的，但可能会引发问题，这些问题通常会影响第三方原生库的导入。

##### Xcode 版本高于推荐版本 {id="xcode-version-is-newer-than-recommended"}

使用高于推荐版本的 Xcode 版本可能会破坏某些 Kotlin 功能。导入第三方原生库受此影响最为严重。在不受支持的 Xcode 版本下，通常根本无法正常工作。

##### Xcode 版本低于推荐版本 {id="xcode-version-is-older-than-recommended"}

通常情况下，Kotlin 与较旧的 Xcode 版本配合良好。可能会偶尔出现一些问题，最常见的结果是：

* Kotlin API 引用了不存在的类型，如 [KT-71694](https://youtrack.jetbrains.com/issue/KT-71694) 所述。
* 系统库中的某个类型被包含在原生库的 Kotlin API 中。
  在这种情况下，项目可以成功编译，但原生库包中会被添加一个系统原生类型。
  例如，之后你可能会在 IDE 自动补全中意外看到此类型。

如果你的 Kotlin 库使用较旧的 Xcode 版本成功编译，那么发布它是安全的，除非你[在 Kotlin 库 API 中使用了来自第三方库的类型](#using-native-types-in-library-api)。

#### 使用传递的第三方原生依赖项 {id="using-a-transitive-third-party-native-dependency"}

当项目中的某个 Kotlin 库在其实现中导入了第三方原生库时，你的项目也会获得访问该原生库的权限。
这是因为 Kotlin/Native 不区分 `api` 和 `implementation` 依赖项类型，因此原生库最终始终会成为 `api` 依赖项。

使用此类传递原生依赖项更容易出现兼容性问题。
例如，Kotlin 库开发者所做的更改可能会使原生库的 Kotlin 表示形式不兼容，从而在你更新该 Kotlin 库时导致兼容性问题。

因此，与其依赖传递依赖项，不如直接为同一个原生库配置互操作性。为此，请为该原生库使用另一个包名，类似于[使用自定义包名](#use-custom-package-name)以防止兼容性问题。

#### 在库 API 中使用原生类型 {id="using-native-types-in-library-api"}

如果你要发布 Kotlin 库，请对库 API 中的原生类型保持谨慎。为了修复兼容性及其他问题，预计此类用法未来可能会被破坏，进而影响到你的库用户。

在某些情况下，在库 API 中使用原生类型是必要的，因为这是该库的设计目的所需（例如 Kotlin 库主要用于为原生库提供扩展）。
如果你的情况并非如此，请避免或限制在库 API 中使用原生类型。

此建议仅适用于在库 API 中使用原生类型的情况，与应用程序代码无关。它也不适用于库的内部实现，例如：

```kotlin
// 务必格外谨慎！在库 API 中使用了原生类型：
public fun createUIView(): UIView
public fun handleThirdPartyNativeType(c: ThirdPartyNativeType)

// 保持常规谨慎即可；库 API 中未使用原生类型：
internal fun createUIViewController(): UIViewController
public fun getDate(): String = NSDate().toString()
```

#### 发布使用第三方库的库 {id="publishing-a-library-that-uses-third-party-library"}

如果你要发布使用了第三方原生库的 Kotlin 库，可以通过以下几种方式来避免兼容性问题。

##### 使用自定义包名 {id="use-custom-package-name"}

为第三方原生库使用自定义包名有助于防止兼容性问题。

当原生库导入到 Kotlin 中时，它会获得一个 Kotlin 包名。如果该包名不唯一，库用户可能会遇到冲突。例如，如果原生库在用户项目的其他地方或其他依赖项中以相同的包名被导入，这两种用法就会发生冲突。

在这种情况下，编译可能会失败并出现错误：`Linking globals named '...': symbol multiply defined!`。但是，也可能会出现其他错误，甚至是编译成功。

要为第三方原生库使用自定义名称：

* 当通过 CocoaPods 集成导入原生库时，请在 Gradle 构建脚本的 `pod {}` 块中使用 [`packageName`](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-dsl-reference.html#pod-function) 属性。
* 当使用 `cinterops` 配置导入原生库时，请在配置块中使用 [`packageName`](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#cinterops) 属性。

##### 检查与较旧 Kotlin 版本的兼容性 {id="check-compatibility-with-older-kotlin-versions"}

发布 Kotlin 库时，使用第三方原生库可能会影响库与其他 Kotlin 版本的兼容性，具体表现为：

* Kotlin Multiplatform 库不保证向前兼容性（即较旧的编译器能够使用通过较新编译器编译的库）。

  在实践中，它在某些情况下可行；但是，使用原生库可能会进一步限制向前兼容性。

* Kotlin Multiplatform 库提供向后兼容性（即较新的编译器能够使用由较旧版本生成的库）。

  在 Kotlin 库中使用原生库通常不应影响其向后兼容性。但这增加了更多编译器错误影响兼容性的可能性。

##### 避免嵌入静态库 {id="avoid-embedding-static-libraries"}

导入原生库时，可以使用 `-staticLibrary` 编译器选项或 `.def` 文件中的 `staticLibraries` 属性来包含关联的[静态库](native-definition-file.md#include-a-static-library)（`.a` 文件）。
在这种情况下，你的库用户无需自行处理原生依赖项和链接器选项。

然而，以这种方式包含的静态库无法以任何方式进行配置：既不能排除也不能替换。因此，用户将无法解决与其他包含相同静态库的 Kotlin 库之间的潜在冲突，也无法调整其版本。

### 原生库支持的演进 {id="evolution-of-native-library-support"}

目前，在 Kotlin 项目中使用 C 和 Objective-C 可能会导致兼容性问题；本指南中已列出其中一部分。
为了解决这些问题，未来可能需要引入一些破坏性变更，这本身也成为兼容性问题的一部分。

## Swift 库导入 {id="swift-library-import"}

Kotlin/Native 不支持直接导入纯 Swift 库。但是，有几种方案可以绕过这一限制。

一种方法是使用手动 Objective-C 桥接。采用这种方法时，你需要编写自定义的 Objective-C 包装器以及 `.def` 文件，并通过 cinterop 使用这些包装器。

然而在大多数情况下，我们推荐使用*反向导入*（reverse import）方法：在 Kotlin 端定义期望的行为，在 Swift 端实现具体功能，然后将其传递回 Kotlin。

你可以通过以下方式之一定义期望的行为：

* 创建一个接口。基于接口的方法在应对多函数和可测试性方面具有更好的扩展性。
* 使用 Swift 闭包。它们非常适合快速构建原型，但该方法存在局限性——例如无法保存状态。
* 使用 [Swift 导出](native-swift-export.md)。你可以在 Swift 中直接实现 Kotlin 接口，并将 Swift 对象传递回 Kotlin，而无需通过 Objective-C 桥接。

参考以下将 [CryptoKit](https://developer.apple.com/documentation/cryptokit/) Swift 库反向导入到 Kotlin 项目的示例：

<tabs>
<tab title="接口">

1. 在 Kotlin 端，创建一个接口来描述 Kotlin 期望 Swift 提供的能力：

   ```kotlin
   // CryptoProvider.kt
   interface CryptoProvider {
       fun hashMD5(input: String): String
   }
   ```

2. 在 Kotlin 端，将平台专用实现从 `MainViewController` 作为形参传递给 `App` 可组合项，并在需要的地方使用：

   ```kotlin
   // App.kt
   @Composable
   fun App(cryptoProvider: CryptoProvider) {
       // UI 内的示例用法
       val hashed = cryptoProvider.hashMD5("Hello, world!")
       androidx.compose.material3.Text("Compose: $hashed")
   }
   ```

   ```kotlin
   // MainViewController.kt
   fun MainViewController(cryptoProvider: CryptoProvider) = ComposeUIViewController {
       App(cryptoProvider)
   }
   ```

3. 在 Swift 端，使用纯 Swift 库 CryptoKit 实现 MD5 哈希计算功能：

   ```swift
   // iosApp/ContentView.swift
   import CryptoKit
  
   class IosCryptoProvider: CryptoProvider {
       func hashMD5(input: String) -> String {
           guard let data = input.data(using: .utf8) else { return "failed" }
           return Insecure.MD5.hash(data: data).description
       }
   }
   ```

4. 将 Swift 实现传递给 Kotlin 组件：

   ```swift
   // iosApp/ContentView.swift
   struct ComposeView: UIViewControllerRepresentable {
       func makeUIViewController(context: Context) -> UIViewController {
           // 将 Swift 实现注入到 Kotlin UI 入口点
           MainViewControllerKt.MainViewController(cryptoProvider: IosCryptoProvider())
       }

       func updateUIViewController(_ uiViewController: UIViewController, context: Context) {}
   }
   ```

</tab>
<tab title="Swift 闭包">

1. 在 Kotlin 端，声明一个函数形参并在需要的地方使用：

    ```kotlin
    // App.kt
    @Composable
    fun App(md5Hasher: (String) -> String) {
        // UI 内的示例用法
        val hashed = md5Hasher("Hello, world!")
        androidx.compose.material3.Text("Compose: $hashed")
    }
    ```

    ```kotlin
    // MainViewController.kt
    fun MainViewController(md5Hasher: (String) -> String) = ComposeUIViewController {
        App(md5Hasher)
    }
    ```

2. 在 Swift 端，使用 CryptoKit 库构建 MD5 哈希器，并将其作为闭包传递：

    ```swift
    // iosApp/ContentView.swift
    import CryptoKit
    import SwiftUI

    struct ComposeView: UIViewControllerRepresentable {
        func makeUIViewController(context: Context) -> UIViewController {
            MainViewControllerKt.MainViewController(md5Hasher: { input in
                guard let data = input.data(using: .utf8) else { return "failed" }
                return Insecure.MD5.hash(data: data).description
            })
        }

        func updateUIViewController(_ uiViewController: UIViewController, context: Context) {}
    }
    ```

</tab>
<tab title="Swift 导出">

Swift 导出允许 Swift 类直接实现 Kotlin 接口。该 Swift 类继承自 Kotlin 运行时的 `KotlinBase` 类，以 CryptoKit 库为例：

1. 在 Kotlin 端，声明一个接口及一个接受该接口的函数：

   ```kotlin
   // CryptoProvider.kt
   interface CryptoProvider {
       fun hashMD5(input: String): String
   }

   fun processHash(provider: CryptoProvider, input: String): String = provider.hashMD5(input)
   ```

2. 在 Swift 端，继承 `KotlinBase`，使用纯 Swift CryptoKit 库实现该接口，并将对象传递回 Kotlin：

   ```swift
   // iosApp/ContentView.swift
   import CryptoKit
   import Shared
   import KotlinRuntime

   final class IosCryptoProvider: KotlinBase, CryptoProvider {
       func hashMD5(input: String) -> String {
           guard let data = input.data(using: .utf8) else { return "failed" }
           return Insecure.MD5.hash(data: data).description
       }
   }

   let provider = IosCryptoProvider()

   // 调用 Kotlin 函数，该函数会反向调用 Swift 中的 hashMD5()
   print(processHash(provider: provider, input: "Hello, world!"))
   ```

当 Kotlin 接收到该 Swift 对象时，会将其视为常规 Kotlin 接口的实现，直接调用相应的 Swift 代码。

</tab>
</tabs>

在更复杂的项目中，使用依赖注入将 Swift 实现传递回 Kotlin 会更加方便。
欲了解更多信息，请参阅[依赖注入框架](https://kotlinlang.org/docs/multiplatform/multiplatform-connect-to-apis.html#dependency-injection-framework)，或查看 [Koin 框架](https://insert-koin.io/docs/reference/koin-mp/kmp/)文档。