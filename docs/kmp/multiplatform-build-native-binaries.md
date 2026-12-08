[//]: # (title: 构建最终原生二进制文件)

默认情况下，Kotlin/Native 目标会被编译为 `*.klib` 库工件，该工件可被 Kotlin/Native 本身作为依赖项使用，但无法执行或用作原生库。

要声明可执行文件或共享库等最终原生二进制文件，请使用原生目标的 `binaries` 属性。该属性表示除默认的 `*.klib` 工件之外，为此目标构建的原生二进制文件集合，并提供了一组用于声明和配置它们的方法。

> `kotlin-multiplatform` 插件默认不会创建任何生产环境二进制文件。默认唯一可用的二进制文件是一个调试测试可执行文件，用于运行来自 `test` 编译的单元测试。
>
{style="note"}

由 Kotlin/Native 编译器生成的二进制文件可能包含第三方代码、数据或衍生作品。这意味着如果您分发 Kotlin/Native 编译的最终二进制文件，应始终在二进制分发包中包含必要的[许可证文件](https://kotlinlang.org/docs/native-binary-licenses.html)。

## 声明二进制文件 {id="declare-binaries"}

使用以下工厂方法来声明 `binaries` 集合的元素。

| 工厂方法 | 二进制文件类型 | 适用于 |
|----------------|-----------------------|--------------------------------------------|
| `executable`   | 产品可执行文件 | 所有原生目标 |
| `test`         | 测试可执行文件 | 所有原生目标 |
| `sharedLib`    | 共享原生库 | 所有原生目标 |
| `staticLib`    | 静态原生库 | 所有原生目标 |
| `framework`    | Objective-C 框架 | 仅限 macOS、iOS、watchOS 和 tvOS 目标 |

最简单的版本不需要任何附加参数，并为每个构建类型创建一个二进制文件。目前提供两种构建类型：

* `DEBUG` – 生成未经优化的二进制文件，包含在使用[调试工具](https://kotlinlang.org/docs/native-debugging.html)时很有帮助的附加元数据
* `RELEASE` – 生成不包含调试信息的优化二进制文件

以下代码段创建了两个可执行二进制文件：debug 和 release：

```kotlin
kotlin {
    linuxX64 { // Define your target instead.
        binaries {
            executable {
                // Binary configuration.
            }
        }
    }
}
```

如果不需要[附加配置](multiplatform-dsl-reference.md#native-targets)，可以省略 lambda 表达式：

```kotlin
binaries {
    executable()
}
```

您可以指定为哪些构建类型创建二进制文件。在以下示例中，仅创建 `debug` 可执行文件：

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
binaries {
    executable(listOf(DEBUG)) {
        // Binary configuration.
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
binaries {
    executable([DEBUG]) {
        // Binary configuration.
    }
}
```

</TabItem>
</Tabs>

您还可以使用自定义名称声明二进制文件：

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
binaries {
    executable("foo", listOf(DEBUG)) {
        // Binary configuration.
    }

    // It's possible to drop the list of build types
    // (in this case, all the available build types will be used).
    executable("bar") {
        // Binary configuration.
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
binaries {
    executable('foo', [DEBUG]) {
        // Binary configuration.
    }

    // It's possible to drop the list of build types
    // (in this case, all the available build types will be used).
    executable('bar') {
        // Binary configuration.
    }
}
```

</TabItem>
</Tabs>

第一个实参设置名称前缀，即二进制文件的默认名称。例如，对于 Windows，该代码会生成 `foo.exe` 和 `bar.exe` 文件。您还可以使用名称前缀在[构建脚本中访问该二进制文件](#access-binaries)。

## 访问二进制文件 {id="access-binaries"}

您可以访问二进制文件以[对其进行配置](multiplatform-dsl-reference.md#native-targets)或获取其属性（例如输出文件的路径）。

您可以通过二进制文件的唯一名称来获取它。该名称基于名称前缀（如果已指定）、构建类型和二进制文件类型，遵循以下模式：`<optional-name-prefix><build-type><binary-kind>`，例如 `releaseFramework` 或 `testDebugExecutable`。

> 静态库和共享库分别具有后缀 static 和 shared，例如 `fooDebugStatic` 或 `barReleaseShared`。
>
{style="note"}

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
// Fails if there is no such binary.
binaries["fooDebugExecutable"]
binaries.getByName("fooDebugExecutable")

// Returns null if there is no such binary.
binaries.findByName("fooDebugExecutable")
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
// Fails if there is no such binary.
binaries['fooDebugExecutable']
binaries.fooDebugExecutable
binaries.getByName('fooDebugExecutable')

// Returns null if there is no such binary.
binaries.findByName('fooDebugExecutable')
```

</TabItem>
</Tabs>

或者，您可以使用类型化 getter 通过二进制文件的名称前缀和构建类型来访问它。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
// Fails if there is no such binary.
binaries.getExecutable("foo", DEBUG)
binaries.getExecutable(DEBUG)          // Skip the first argument if the name prefix isn't set.
binaries.getExecutable("bar", "DEBUG") // You also can use a string for build type.

// Similar getters are available for other binary kinds:
// getFramework, getStaticLib and getSharedLib.

// Returns null if there is no such binary.
binaries.findExecutable("foo", DEBUG)

// Similar getters are available for other binary kinds:
// findFramework, findStaticLib and findSharedLib.
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
// Fails if there is no such binary.
binaries.getExecutable('foo', DEBUG)
binaries.getExecutable(DEBUG)          // Skip the first argument if the name prefix isn't set.
binaries.getExecutable('bar', 'DEBUG') // You also can use a string for build type.

// Similar getters are available for other binary kinds:
// getFramework, getStaticLib and getSharedLib.

// Returns null if there is no such binary.
binaries.findExecutable('foo', DEBUG)

// Similar getters are available for other binary kinds:
// findFramework, findStaticLib and findSharedLib.
```

</TabItem>
</Tabs>

## 向二进制文件导出依赖项 {id="export-dependencies-to-binaries"}

在构建 Objective-C 框架或原生库（共享库或静态库）时，您可能不仅需要打包当前项目的类，还需要打包其依赖项的类。可以使用 `export` 方法指定要导出到二进制文件的依赖项。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    //...
    sourceSets {
        macosMain.dependencies {
            // Will be exported.
            api(project(":dependency"))
            api("org.example:exported-library:1.0")
            // Will not be exported.
            api("org.example:not-exported-library:1.0")
        }
    }
    macosArm64("macos").binaries {
        framework {
            export(project(":dependency"))
            export("org.example:exported-library:1.0")
        }
        sharedLib {
            // It's possible to export different sets of dependencies to different binaries.
            export(project(':dependency'))
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    //...
    sourceSets {
        macosMain.dependencies {
            // Will be exported.
            api project(':dependency')
            api 'org.example:exported-library:1.0'
            // Will not be exported.
            api 'org.example:not-exported-library:1.0'
        }
    }
    macosArm64("macos").binaries {
        framework {
            export project(':dependency')
            export 'org.example:exported-library:1.0'
        }
        sharedLib {
            // It's possible to export different sets of dependencies to different binaries.
            export project(':dependency')
        }
    }
}
```

</TabItem>
</Tabs>

例如，如果您在 Kotlin 中实现了几个模块，并希望从 Swift 中访问它们。在 Swift 应用程序中使用多个 Kotlin/Native 框架会受到限制，但您可以创建一个保护伞框架（umbrella framework）并将所有这些模块导出到其中。

> 您只能导出相应源集的 [`api` 依赖项](https://kotlinlang.org/docs/gradle-configure-project.html#dependency-types)。
>
{style="note"}

当您导出依赖项时，它会将其所有 API 包含到框架 API 中。编译器会将该依赖项中的代码添加到框架中，即使您只使用了其中很小的一部分。这将对导出的依赖项（以及在一定程度上对其依赖项）禁用无效代码消除功能。

默认情况下，导出以非传递方式工作。这意味着，如果您导出了依赖库 `bar` 的库 `foo`，则只有 `foo` 的方法会被添加到输出框架中。

您可以使用 `transitiveExport` 选项更改此行为。如果设置为 `true`，库 `bar` 的声明也会被一并导出。

> 不建议使用 `transitiveExport`：它会将所导出依赖项的所有传递依赖项都添加到框架中。这可能会增加编译时间并增大二进制文件的大小。
>
> 在大多数情况下，您不需要将所有这些依赖项都添加到框架 API 中。请对需要从 Swift 或 Objective-C 代码直接访问的依赖项显式使用 `export`。
>
{style="warning"}

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
binaries {
    framework {
        export(project(":dependency"))
        // Export transitively.
        transitiveExport = true
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
binaries {
    framework {
        export project(':dependency')
        // Export transitively.
        transitiveExport = true
    }
}
```

</TabItem>
</Tabs>

## 构建通用框架 {id="build-universal-frameworks"}

默认情况下，Kotlin/Native 生成的 Objective-C 框架仅支持单一平台。但是，您可以使用 [`lipo` 工具](https://llvm.org/docs/CommandGuide/llvm-lipo.html)将此类框架合并为单个通用（胖）二进制文件。此操作对于 32 位和 64 位的 iOS 框架尤其有意义。在这种情况下，您可以在 32 位和 64 位设备上使用生成的通用框架。

> 胖框架必须与初始框架具有相同的基本名称（base name）。否则将会报错。
>
{style="warning"}

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.tasks.FatFrameworkTask

kotlin {
    // Create and configure the targets.
    val watchossimulator64 = watchosSimulatorArm64("watchossimulator64")
    val watchos64 = watchosArm64("watchos64")
    configure(listOf(watchossimulator64, watchos64)) {
        binaries.framework {
            baseName = "MyFramework"
        }
    }
    // Create a task to build a fat framework.
    tasks.register<FatFrameworkTask>("debugFatFramework") {
        // The fat framework must have the same base name as the initial frameworks.
        baseName = "MyFramework"
        // The default destination directory is "<build directory>/fat-framework".
        destinationDirProperty.set(layout.buildDirectory.dir("fat-framework/debug"))
        // Specify the frameworks to be merged.
        from(
            watchossimulator64.binaries.getFramework("DEBUG"),
            watchos64.binaries.getFramework("DEBUG")
        )
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
import org.jetbrains.kotlin.gradle.tasks.FatFrameworkTask

kotlin {
    // Create and configure the targets.
    targets {
        watchosSimulatorArm64("watchossimulator64")
        watchosArm64("watchos64")
        configure([watchossimulator64, watchos64]) {
            binaries.framework {
                baseName = "MyFramework"
            }
        }
    }
    // Create a task building a fat framework.
    tasks.register("debugFatFramework", FatFrameworkTask) {
        // The fat framework must have the same base name as the initial frameworks.
        baseName = "MyFramework"
        // The default destination directory is "<build directory>/fat-framework".
        destinationDirProperty.set(layout.buildDirectory.dir("fat-framework/debug"))
        // Specify the frameworks to be merged.
        from(
            targets.watchossimulator64.binaries.getFramework("DEBUG"),
            targets.watchos64.binaries.getFramework("DEBUG")
        )
    }
}
```

</TabItem>
</Tabs>

## 构建 XCFramework {id="build-xcframeworks"}

所有 Kotlin Multiplatform 项目都可以使用 XCFramework 作为输出，将所有目标平台和架构的逻辑收集到单个 bundle 中。与[通用（胖）框架](#build-universal-frameworks)不同，在将应用程序发布到 App Store 之前，您不需要移除所有不必要的架构。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.plugin.mpp.apple.XCFramework

plugins {
    kotlin("multiplatform") version "%kotlinVersion%"
}

kotlin {
    val xcf = XCFramework()
    val iosTargets = listOf(iosArm64(), iosSimulatorArm64())
    
    iosTargets.forEach {
        it.binaries.framework {
            baseName = "shared"
            xcf.add(this)
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
import org.jetbrains.kotlin.gradle.plugin.mpp.apple.XCFrameworkConfig

plugins {
    id 'org.jetbrains.kotlin.multiplatform' version '%kotlinVersion%'
}

kotlin {
    def xcf = new XCFrameworkConfig(project)
    def iosTargets = [iosArm64(), iosSimulatorArm64()]
    
    iosTargets.forEach {
        it.binaries.framework {
            baseName = 'shared'
            xcf.add(it)
        }
    }
}
```

</TabItem>
</Tabs>

声明 XCFramework 时，Kotlin Gradle 插件将注册几个 Gradle 任务：

* `assembleXCFramework`
* `assemble<Framework name>DebugXCFramework`
* `assemble<Framework name>ReleaseXCFramework`

<a id="build-frameworks"></a>

如果您在项目中使用了 [CocoaPods 集成](multiplatform-cocoapods-overview.md)，则可以使用 Kotlin CocoaPods Gradle 插件构建 XCFramework。该插件包含以下任务，用于构建包含所有已注册目标的 XCFramework 并生成 podspec 文件：

* `podPublishReleaseXCFramework`，生成 release XCFramework 以及 podspec 文件。
* `podPublishDebugXCFramework`，生成 debug XCFramework 以及 podspec 文件。
* `podPublishXCFramework`，生成 debug 和 release XCFramework 以及 podspec 文件。

这有助于您通过 CocoaPods 将项目的共享部分与移动应用分开分发。您还可以使用 XCFramework 发布到私有或公开的 podspec 仓库。

> 如果 Kotlin 框架是针对不同版本的 Kotlin 构建的，则不建议将其发布到公共仓库中。否则可能会导致最终用户的项目发生冲突。
>
{style="warning"}

## 自定义 Info.plist 文件 {id="customize-the-info-plist-file"}

生成框架时，Kotlin/Native 编译器会生成信息属性列表文件 `Info.plist`。您可以使用相应的二进制选项自定义其属性：

| 属性 | 二进制选项 |
|------------------------------|----------------------------|
| `CFBundleIdentifier`         | `bundleId`                 |
| `CFBundleShortVersionString` | `bundleShortVersionString` |
| `CFBundleVersion`            | `bundleVersion`            |

要启用该功能，请传递 `-Xbinary=$option=$value` 编译器标志，或为特定框架设置 `binaryOption("option", "value")` Gradle DSL：

```kotlin
binaries {
    framework {
        binaryOption("bundleId", "com.example.app")
        binaryOption("bundleVersion", "2")
    }
}
```