[//]: # (title: Kotlin 命令列編譯器)

每個 Kotlin 版本都隨附編譯器的獨立版本。你可以手動下載最新版本，或是透過封裝管理員下載。

> 安裝命令列編譯器並非使用 Kotlin 的必備步驟。
> 常見的方法是使用具備官方 Kotlin 支援的 IDE 或程式碼編輯器來編寫 Kotlin 應用程式，
> 例如 [IntelliJ IDEA](https://www.jetbrains.com/idea/) 或 [Android Studio](https://developer.android.com/studio)。
> 它們開箱即用，提供完整的 Kotlin 支援。
> 
> 進一步了解如何[在 IDE 中開始使用 Kotlin](getting-started.md)。
> 
{style="note"}

## 安裝編譯器 {id="install-the-compiler"}

### 手動安裝 {id="manual-install"}

若要手動安裝 Kotlin 編譯器：

1. 從 [GitHub Releases](%kotlinLatestUrl%) 下載最新版本（`kotlin-compiler-%kotlinVersion%.zip`）。
2. 將獨立編譯器解壓縮到目錄中，並可選擇將 `kotlinc/bin` 目錄新增至系統路徑。
`bin` 目錄包含在 Windows、macOS 和 Linux 上編譯與執行 Kotlin 所需的指令碼。

> 如果你想在 Windows 上使用 Kotlin 命令列編譯器，建議手動安裝。
> 
{style="note"}

### SDKMAN! {id="sdkman"}

在 UNIX 架構的系統（例如 macOS、Linux、Cygwin、FreeBSD 和 Solaris）上安裝 Kotlin 的更簡單方式是
[SDKMAN!](https://sdkman.io)。它也可以在 Bash 和 ZSH shell 中運作。[了解如何安裝 SDKMAN!](https://sdkman.io/install)。

若要透過 SDKMAN! 安裝 Kotlin 編譯器，請在終端中執行以下指令：

```bash
sdk install kotlin
```

### Homebrew {id="homebrew"}

或者，在 macOS 上你可以透過 [Homebrew](https://brew.sh/) 安裝編譯器：

```bash
brew update
brew install kotlin
```

### Snap 套件 {id="snap-package"}

如果你在 Ubuntu 16.04 或更新版本上使用 [Snap](https://snapcraft.io/)，可以從命令列安裝編譯器：

```bash
sudo snap install --classic kotlin
```

## 建立並執行應用程式 {id="create-and-run-an-application"}

1. 在 Kotlin 中建立一個顯示 `"Hello, World!"` 的簡單主控台 JVM 應用程式。 
   在程式碼編輯器中，建立一個名為 `hello.kt` 的新檔案，並包含以下程式碼：

   ```kotlin
   fun main() {
       println("Hello, World!")
   }
   ```

2. 使用 Kotlin 編譯器編譯應用程式：

   ```bash
   kotlinc hello.kt -include-runtime -d hello.jar
   ```

   * `-d` 選項指出產生的類別檔案的輸出路徑，該路徑可以是目錄或 **.jar** 檔案。
   * `-include-runtime` 選項會將 Kotlin 執行階段程式庫包含在其中，使產生的 **.jar** 檔案具有自給自足性且可執行。

   若要查看所有可用選項，請執行：

   ```bash
   kotlinc -help
   ```

3. 執行應用程式：

   ```bash
   java -jar hello.jar
   ```

> 若要編譯 Kotlin/Native 應用程式，請使用 [Kotlin/Native 編譯器](native-get-started.md#using-the-command-line-compiler)。
> 
{style="note"}

## 編譯程式庫 {id="compile-a-library"}

如果你正在開發供其他 Kotlin 應用程式使用的程式庫，可以在不包含 Kotlin 執行階段的情況下組建 **.jar** 檔案：

```bash
kotlinc hello.kt -d hello.jar
```

由於以此方式編譯的二進位檔依賴於 Kotlin 執行階段，
因此無論何時使用編譯好的程式庫，都應確保其存在於 classpath 中。

你也可以使用 `kotlinr` 指令碼來執行 Kotlin 編譯器產生的二進位檔：

```bash
kotlinr -classpath hello.jar HelloKt
```

`HelloKt` 是 Kotlin 編譯器為名為 `hello.kt` 的檔案所產生的主類別名稱。

> 若要編譯 Kotlin/Native 程式庫，請使用 [Kotlin/Native 編譯器](native-libraries.md#using-kotlin-native-compiler)。
>
{style="note"}

## 執行指令碼 {id="run-scripts"}

你可以將 Kotlin 用作指令碼語言。
Kotlin 指令碼是包含頂層可執行程式碼的 Kotlin 原始碼檔案（`.kts`）。

```kotlin
import java.io.File

// 取得傳入的路徑，即 "-d some/path"，或使用目前路徑。
val path = if (args.contains("-d")) args[1 + args.indexOf("-d")]
           else "."

val folders = File(path).listFiles { file -> file.isDirectory() }
folders?.forEach { folder -> println(folder) }
```

若要執行指令碼，請將 `-script` 選項連同對應的指令碼檔案傳遞給編譯器：

```bash
kotlinc -script list_folders.kts -- -d <path_to_folder_to_inspect>
```

Kotlin 提供針對指令碼自訂的實驗性支援，例如新增外部屬性、
提供靜態或動態相依性等。
自訂是透過所謂的「指令碼定義 (script definitions)」來定義的——即帶有相應支援程式碼且加上註解的 Kotlin 類別。
指令碼副檔名用於選取適當的定義。
進一步了解 [Kotlin 自訂指令碼編寫](custom-script-deps-tutorial.md)。

當編譯 classpath 中包含適當的 jar 時，會自動偵測並套用妥善準備的指令碼定義。或者，你也可以透過向編譯器傳遞 `-script-templates` 選項來手動指定定義：

```bash
kotlinc -script-templates org.example.CustomScriptDefinition -script custom.script1.kts
```

如需更多詳細資訊，請參閱 [KEEP-75](https://github.com/Kotlin/KEEP/blob/master/proposals/scripting-support.md)。

## 後續步驟 {id="what-s-next"}

[建立基於 Kotlin/JVM 的主控台應用程式](jvm-get-started.md)。