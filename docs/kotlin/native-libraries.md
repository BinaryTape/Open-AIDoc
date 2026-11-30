[//]: # (title: Kotlin/Native 库)

## 库编译 {id="library-compilation"}

你可以使用项目的构建文件或 Kotlin/Native 编译器为你的库生成 `*.klib` 构件。

### 使用 Gradle 构建文件 {id="using-gradle-build-file"}

你可以通过在 Gradle 构建文件中指定 [Kotlin/Native 目标](native-target-support.md)来编译 `*.klib` 库构件：

1. 在 `build.gradle(.kts)` 文件中声明至少一个 Kotlin/Native 目标。例如：

   ```kotlin
   // build.gradle.kts
   plugins {
       kotlin("multiplatform") version "%kotlinVersion%"
   }
 
   kotlin {
       macosArm64()    // 在 macOS 上
       // linuxArm64() // 在 Linux 上
       // mingwX64()   // 在 Windows 上
   }
   ```

2. 运行 `<target>Klib` 任务。例如：

   ```bash
   ./gradlew macosArm64Klib
   ```

Gradle 会自动为该目标编译源文件，并在项目的 `build/libs` 目录下生成 `.klib` 构件。

### 使用 Kotlin/Native 编译器 {id="using-kotlin-native-compiler"}

要使用 Kotlin/Native 编译器生成库：

1. [下载并安装 Kotlin/Native 编译器。](native-get-started.md#download-and-install-the-compiler)
2. 要将 Kotlin/Native 源文件编译为库，请使用 `-produce library` 或 `-p library` 选项：

   ```bash
   kotlinc-native foo.kt -p library -o bar
   ```

   此命令会将 `foo.kt` 文件的内容编译为名为 `bar` 的库，生成 `bar.klib` 构件。

3. 要将另一个文件链接到库，请使用 `-library <name>` 或 `-l <name>` 选项。例如：

   ```bash
   kotlinc-native qux.kt -l bar
   ```
   
   此命令会编译 `qux.kt` 源文件的内容和 `bar.klib` 库，并生成最终的可执行二进制文件 `program.kexe`。

## klib 工具 {id="klib-utility"}

**klib** 库管理实用工具允许你使用以下语法检查库：

```bash
klib <command> <library path> [<option>]
```

当前可用的命令如下：

| 命令 | 描述 |
|-------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `info`                        | 库的常规信息。 |
| `dump-abi`                    | 转储库的 ABI 快照。快照中的每一行对应一个声明。如果对某个声明进行了不兼容 ABI 的更改，将在快照的相应行中显示。 |
| `dump-ir`                     | 将库声明的中间表示 (IR) 转储到输出。仅用于调试。 |
| `dump-ir-signatures`          | 转储所有非 private 库声明以及该库使用的所有非 private 声明的 IR 签名（作为两个单独的列表）。该命令完全依赖 IR 中的数据。 |
| `dump-ir-inlinable-functions` | 将库中可内联函数的 IR 转储到输出。仅用于调试。 |
| `dump-metadata`               | 将所有库声明的元数据转储到输出。仅用于调试。 |
| `dump-metadata-signatures`    | 基于库元数据转储所有非 private 库声明的 IR 签名。在大多数情况下，输出与基于 IR 呈现签名的 `dump-ir-signatures` 命令相同。但是，如果在编译期间使用了 IR 转换编译器插件（例如 Compose），则修补后的声明可能会具有不同的签名。 |

上述所有转储命令都接受一个额外的 `-signature-version {N}` 实参，该实参指示 klib 工具在转储签名时呈现哪个 IR 签名版本。如果未提供，它将使用该库支持的最新版本。例如：

```bash
klib dump-metadata-signatures mylib.klib -signature-version 1
```

此外，`dump-metadata` 命令接受 `-print-signatures {true|false}` 实参，该实参指示 klib 工具在输出中打印每个声明的 IR 签名。

## 创建并使用库 {id="creating-and-using-a-library"}

1. 创建一个库，将源代码放入 `kotlinizer.kt`：

   ```kotlin
   package kotlinizer

   val String.kotlinized
       get() = "Kotlin $this"
   ```

2. 将库编译为 `.klib`：

   ```bash
   kotlinc-native kotlinizer.kt -p library -o kotlinizer
   ```

3. 检查当前目录下生成的库：

   ```bash
   ls kotlinizer.klib
   ```

4. 查看库的常规信息：

   ```bash
   klib info kotlinizer.klib
   ```

5. 在 `use.kt` 文件中创建一个简短的程序：

   ```kotlin
   import kotlinizer.*

   fun main(args: Array<String>) {
       println("Hello, ${"world".kotlinized}!")
   }
   ```

6. 编译程序，将 `use.kt` 源文件链接到你的库：

   ```bash
   kotlinc-native use.kt -l kotlinizer -o kohello
   ```

7. 运行程序：

   ```bash
   ./kohello.kexe
   ```

你应该会在输出中看到 `Hello, Kotlin world!`。

## 库搜索顺序 {id="library-search-sequence"}

> 库搜索机制即将发生变化。请关注本节的更新，并避免依赖已弃用的选项。
> 
{style="note"}

当指定 `-library foo` 选项时，编译器按以下顺序搜索 `foo` 库：

1. 当前编译目录或绝对路径。
2. 安装在默认仓库中的库。

   > 默认仓库为 `~/.konan`。你可以通过设置 `konan.data.dir` Gradle 属性来更改它。
   > 
   > 或者，你也可以使用 `-Xkonan-data-dir` 编译器选项，通过 `cinterop` 和 `konanc` 工具配置自定义目录路径。
   > 
   {style="note"}

3. 安装在 `$installation/klib` 目录下的库。

## 库格式 {id="library-format"}

Kotlin/Native 库是包含预定义目录结构的 zip 文件，其布局如下：

`foo.klib` 解压缩为 `foo/` 后的结构为：

```text
- foo/
  - $component_name/
    - ir/
      - 序列化的 Kotlin IR。
    - targets/
      - $platform/
        - kotlin/
          - 编译为 LLVM bitcode 的 Kotlin 代码。
        - native/
          - 附加原生对象的 bitcode 文件。
      - $another_platform/
        - 可以有多个特定平台的 kotlin 和 native 对。
    - linkdata/
      - 一组包含序列化链接元数据的 ProtoBuf 文件。
    - resources/
      - 通用资源，例如图像。（尚未启用）。
    - manifest - 采用 Java 属性格式描述库的文件。
```

你可以在 Kotlin/Native 编译器安装目录的 `klib/common/stdlib` 目录下找到布局示例。

## 在 klib 中使用相对路径 {id="using-relative-paths-in-klibs"}

源文件的序列化 IR 表示是 `klib` 库的[一部分](#library-format)。它包含用于生成相应调试信息的文件路径。默认情况下，存储的路径为绝对路径。

使用 `-Xklib-relative-path-base` 编译器选项，你可以更改格式并在构件中仅使用相对路径。为此，请将源文件的一个或多个基本路径作为实参传递：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask
// ...

tasks.named<KotlinCompilationTask<*>>("compileKotlin").configure {
    // $base 为源文件的基本路径
    compilerOptions.freeCompilerArgs.add("-Xklib-relative-path-base=$base")
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
import org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask
// ...

tasks.named('compileKotlin', KotlinCompilationTask) {
    compilerOptions {
        // $base 为源文件的基本路径
        freeCompilerArgs.add("-Xklib-relative-path-base=$base")
    }
}
``` 

</tab>
</tabs>

## 后续步骤 {id="what-s-next"}

[了解如何使用 cinterop 工具生成 `*.klib` 构件](native-definition-file.md)