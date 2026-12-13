[//]: # (title: Kotlin 命令行编译器)

每个 Kotlin 版本都附带一个独立版本的编译器。你可以手动或通过软件包管理器下载最新版本。

> 安装命令行编译器并不是使用 Kotlin 的必要步骤。
> 常见做法是使用官方支持 Kotlin 的 IDE 或代码编辑器来编写 Kotlin 应用程序，
> 例如 [IntelliJ IDEA](https://www.jetbrains.com/idea/) 或 [Android Studio](https://developer.android.com/studio)。
> 它们开箱即用，提供完整的 Kotlin 支持。
> 
> 详细了解如何[在 IDE 中开始使用 Kotlin](getting-started.md)。
> 
{style="note"}

## 安装编译器 {id="install-the-compiler"}

### 手动安装 {id="manual-install"}

要手动安装 Kotlin 编译器：

1. 从 [GitHub Releases](%kotlinLatestUrl%) 下载最新版本（`kotlin-compiler-%kotlinVersion%.zip`）。
2. 将独立编译器解压缩到某个目录中，并可根据需要将 `kotlinc/bin` 目录添加到系统路径中。
`bin` 目录中包含在 Windows、macOS 和 Linux 上编译并运行 Kotlin 所需的脚本。

> 如果你想在 Windows 上使用 Kotlin 命令行编译器，建议手动安装。
> 
{style="note"}

### SDKMAN! {id="sdkman"}

在基于 UNIX 的系统（例如 macOS、Linux、Cygwin、FreeBSD 和 Solaris）上安装 Kotlin 的一种更简便的方法是
[SDKMAN!](https://sdkman.io)。它也适用于 Bash 和 ZSH shell。[了解如何安装 SDKMAN!](https://sdkman.io/install)。

要通过 SDKMAN! 安装 Kotlin 编译器，请在终端中运行以下命令：

```bash
sdk install kotlin
```

### Homebrew {id="homebrew"}

或者，在 macOS 上你可以通过 [Homebrew](https://brew.sh/) 安装编译器：

```bash
brew update
brew install kotlin
```

### Snap 软件包 {id="snap-package"}

如果你在 Ubuntu 16.04 或更高版本上使用 [Snap](https://snapcraft.io/)，可以从命令行安装编译器：

```bash
sudo snap install --classic kotlin
```

## 创建并运行应用程序 {id="create-and-run-an-application"}

1. 用 Kotlin 创建一个显示 `"Hello, World!"` 的简单控制台 JVM 应用程序。
   在代码编辑器中，创建一个名为 `hello.kt` 的新文件，并填入以下代码：

   ```kotlin
   fun main() {
       println("Hello, World!")
   }
   ```

2. 使用 Kotlin 编译器编译该应用程序：

   ```bash
   kotlinc hello.kt -include-runtime -d hello.jar
   ```

   * `-d` 选项表示生成类文件的输出路径，该路径可以是一个目录或一个 **.jar** 文件。
   * `-include-runtime` 选项通过将 Kotlin 运行时库包含在内，使生成的 **.jar** 文件独立且可运行。

   要查看所有可用选项，请运行：

   ```bash
   kotlinc -help
   ```

3. 运行应用程序：

   ```bash
   java -jar hello.jar
   ```

> 要编译 Kotlin/Native 应用程序，请使用 [Kotlin/Native 编译器](native-get-started.md#using-the-command-line-compiler)。
> 
{style="note"}

## 编译库 {id="compile-a-library"}

如果你正在开发一个供其他 Kotlin 应用程序使用的库，可以构建不包含 Kotlin 运行时的 **.jar** 文件：

```bash
kotlinc hello.kt -d hello.jar
```

由于以此方式编译的二进制文件依赖于 Kotlin 运行时，
因此每当使用编译后的库时，都应确保类路径中存在该运行时。

你也可以使用 `kotlinr` 脚本来运行由 Kotlin 编译器生成的二进制文件：

```bash
kotlinr -classpath hello.jar HelloKt
```

`HelloKt` 是 Kotlin 编译器为名为 `hello.kt` 的文件生成的主类名。

> 要编译 Kotlin/Native 库，请使用 [Kotlin/Native 编译器](native-libraries.md#using-kotlin-native-compiler)。
>
{style="note"}

## 运行脚本 {id="run-scripts"}

你可以将 Kotlin 用作脚本语言。
Kotlin 脚本是带有顶层可执行代码的 Kotlin 源文件（`.kts`）。

```kotlin
import java.io.File

// 获取传入的路径，即 "-d some/path"，或者使用当前路径。
val path = if (args.contains("-d")) args[1 + args.indexOf("-d")]
           else "."

val folders = File(path).listFiles { file -> file.isDirectory() }
folders?.forEach { folder -> println(folder) }
```

要运行脚本，请向编译器传递 `-script` 选项及相应的脚本文件：

```bash
kotlinc -script list_folders.kts -- -d <path_to_folder_to_inspect>
```

Kotlin 为脚本自定义提供了实验性支持，例如添加外部属性、
提供静态或动态依赖项等。
自定义是通过所谓的*脚本定义*（script definitions）定义的——即带有相应支持代码的已注解 Kotlin 类。
脚本文件扩展名用于选择合适的定义。
详细了解 [Kotlin 自定义脚本编写](custom-script-deps-tutorial.md)。

当相应的 jar 文件包含在编译类路径中时，正确准备的脚本定义会自动被检测并应用。或者，你也可以通过向编译器传递 `-script-templates` 选项来手动指定定义：

```bash
kotlinc -script-templates org.example.CustomScriptDefinition -script custom.script1.kts
```

更多详情请参阅 [KEEP-75](https://github.com/Kotlin/KEEP/blob/master/proposals/scripting-support.md)。

## 后续步骤 {id="what-s-next"}

[创建基于 Kotlin/JVM 的控制台应用程序](jvm-get-started.md)。