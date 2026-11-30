[//]: # (title: Kotlin/Native 程式庫)

## 程式庫編譯 {id="library-compilation"}

你可以使用專案的組建檔案或 Kotlin/Native 編譯器來為你的程式庫產出 `*.klib` 構件。

### 使用 Gradle 組建檔案 {id="using-gradle-build-file"}

你可以透過在 Gradle 組建檔案中指定 [Kotlin/Native 目標](native-target-support.md)來編譯出 `*.klib` 程式庫構件：

1. 在你的 `build.gradle(.kts)` 檔案中，宣告至少一個 Kotlin/Native 目標。例如：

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

2. 執行 `<target>Klib` 任務。例如：

   ```bash
   ./gradlew macosArm64Klib
   ```

Gradle 會自動編譯該目標的原始碼檔案，並在專案的 `build/libs` 目錄中產出 `.klib` 構件。

### 使用 Kotlin/Native 編譯器 {id="using-kotlin-native-compiler"}

若要使用 Kotlin/Native 編譯器產出程式庫：

1. [下載並安裝 Kotlin/Native 編譯器。](native-get-started.md#download-and-install-the-compiler)
2. 若要將 Kotlin/Native 原始碼檔案編譯為程式庫，請使用 `-produce library` 或 `-p library` 選項：

   ```bash
   kotlinc-native foo.kt -p library -o bar
   ```

   此指令會將 `foo.kt` 檔案的內容編譯為名為 `bar` 的程式庫，並產出 `bar.klib` 構件。

3. 若要將另一個檔案連結到程式庫，請使用 `-library <name>` 或 `-l <name>` 選項。例如：

   ```bash
   kotlinc-native qux.kt -l bar
   ```
   
   此指令會編譯 `qux.kt` 原始碼檔案的內容與 `bar.klib` 程式庫，並產出最終的可執行檔二進制檔案 `program.kexe`。

## klib 工具 {id="klib-utility"}

**klib** 程式庫管理工具允許你使用以下語法檢查程式庫：

```bash
klib <command> <library path> [<option>]
```

目前可用的指令如下：

| 指令 | 說明 |
|-------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `info`                        | 程式庫的一般資訊。                                                                                                                                                                                                                                                                                                                         |
| `dump-abi`                    | 傾印程式庫的 ABI 快照。快照中的每一行對應一個宣告。如果對某個宣告發生了 ABI 不相容的變更，它將顯示在快照的相應行中。                                                                                                                                       |
| `dump-ir`                     | 將程式庫宣告的中間表示（IR）傾印至輸出。僅用於偵錯。                                                                                                                                                                                                                                                    |
| `dump-ir-signatures`          | 傾印所有非 private 程式庫宣告以及此程式庫取用的所有非 private 宣告的 IR 簽章（分為兩個獨立清單）。此指令完全依賴 IR 中的資料。                                                                                                                                                                    |
| `dump-ir-inlinable-functions` | 將程式庫中可內聯函式（inlinable functions）的 IR 傾印至輸出。僅用於偵錯。                                                                                                                                                                                                                                                                    |
| `dump-metadata`               | 將所有程式庫宣告的元資料傾印至輸出。僅用於偵錯。                                                                                                                                                                                                                                                                        |
| `dump-metadata-signatures`    | 根據程式庫元資料傾印所有非 private 程式庫宣告的 IR 簽章。在多數情況下，輸出與依據 IR 呈現簽章的 `dump-ir-signatures` 指令相同。但是，如果在編譯過程中使用了 IR 轉換編譯器外掛程式（例如 Compose），修補後的宣告可能會具有不同的簽章。 |

上述所有 dumping 指令均接受額外的 `-signature-version {N}` 引數，指示 klib 工具在傾印簽章時呈現哪個 IR 簽章版本。如果未提供，它會使用程式庫支援的最新版本。例如：

```bash
klib dump-metadata-signatures mylib.klib -signature-version 1
```

此外，`dump-metadata` 指令接受 `-print-signatures {true|false}` 引數，指示 klib 工具在輸出中列印每個宣告的 IR 簽章。

## 建立與使用程式庫 {id="creating-and-using-a-library"}

1. 將原始碼放入 `kotlinizer.kt` 中來建立程式庫：

   ```kotlin
   package kotlinizer

   val String.kotlinized
       get() = "Kotlin $this"
   ```

2. 將程式庫編譯為 `.klib`：

   ```bash
   kotlinc-native kotlinizer.kt -p library -o kotlinizer
   ```

3. 檢查目前目錄中是否有已建立的程式庫：

   ```bash
   ls kotlinizer.klib
   ```

4. 查看程式庫的一般資訊：

   ```bash
   klib info kotlinizer.klib
   ```

5. 在 `use.kt` 檔案中建立一個簡短的程式：

   ```kotlin
   import kotlinizer.*

   fun main(args: Array<String>) {
       println("Hello, ${"world".kotlinized}!")
   }
   ```

6. 編譯程式，將 `use.kt` 原始碼檔案連結到你的程式庫：

   ```bash
   kotlinc-native use.kt -l kotlinizer -o kohello
   ```

7. 執行程式：

   ```bash
   ./kohello.kexe
   ```

你應該會在輸出中看到 `Hello, Kotlin world!`。

## 程式庫搜尋順序 {id="library-search-sequence"}

> 程式庫搜尋機制即將變更。請期待本節的更新，並避免依賴已棄用的選項。
> 
{style="note"}

當給定 `-library foo` 選項時，編譯器會依下列順序搜尋 `foo` 程式庫：

1. 目前編譯目錄或絕對路徑。
2. 安裝在預設存儲庫中的程式庫。

   > 預設存儲庫為 `~/.konan`。你可以透過設定 `konan.data.dir` Gradle 屬性來變更它。
   > 
   > 或者，你可以使用 `-Xkonan-data-dir` 編譯器選項，透過 `cinterop` 和 `konanc` 工具設定自訂的目錄路徑。
   > 
   {style="note"}

3. 安裝在 `$installation/klib` 目錄中的程式庫。

## 程式庫格式 {id="library-format"}

Kotlin/Native 程式庫是包含預定義目錄結構的 zip 檔案，具有以下配置：

`foo.klib` 解包為 `foo/` 後會產生：

```text
- foo/
  - $component_name/
    - ir/
      - 序列化的 Kotlin IR。
    - targets/
      - $platform/
        - kotlin/
          - 編譯為 LLVM 位元組碼 (bitcode) 的 Kotlin。
        - native/
          - 額外原生物件的位元組碼檔案。
      - $another_platform/
        - 可以有多個平台專屬的 kotlin 與 native 配對。
    - linkdata/
      - 一組包含序列化連結元資料的 ProtoBuf 檔案。
    - resources/
      - 一般資源，例如影像。（尚未使用）。
    - manifest - 以 Java 屬性格式描述程式庫的檔案。
```

你可以在 Kotlin/Native 編譯器安裝目錄下的 `klib/common/stdlib` 目錄中找到範例配置。

## 在 klib 中使用相對路徑 {id="using-relative-paths-in-klibs"}

原始碼檔案的序列化 IR 表示是 `klib` 程式庫的[一部分](#library-format)。它包含檔案路徑，用於產生適當的偵錯資訊。預設情況下，儲存的路徑為絕對路徑。

透過 `-Xklib-relative-path-base` 編譯器選項，你可以變更格式並在構件中僅使用相對路徑。若要使其生效，請傳遞一個或多個原始碼檔案的基礎路徑作為引數：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask
// ...

tasks.named<KotlinCompilationTask<*>>("compileKotlin").configure {
    // $base 為原始碼檔案的基礎路徑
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
        // $base 為原始碼檔案的基礎路徑
        freeCompilerArgs.add("-Xklib-relative-path-base=$base")
    }
}
``` 

</tab>
</tabs>

## 後續步驟 {id="what-s-next"}

[了解如何使用 cinterop 工具產出 `*.klib` 構件](native-definition-file.md)