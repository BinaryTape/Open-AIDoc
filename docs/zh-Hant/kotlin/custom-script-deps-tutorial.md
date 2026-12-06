[//]: # (title: 開始使用 Kotlin 自訂指令碼 – 教學)

> Kotlin 自訂指令碼功能處於[實驗性階段](components-stability.md)。它隨時可能被捨棄或變更。
> 請僅將其用於評估目的。我們非常歡迎你在 [YouTrack](https://kotl.in/issue) 上提供相關回饋。
>
{style="warning"}

_Kotlin 指令碼 (Kotlin scripting)_ 是一項無需事先編譯或封裝為可執行檔，即可將 Kotlin 程式碼作為指令碼直接執行的技術。

若要透過範例概覽 Kotlin 指令碼技術，請觀看 Rodrigo Oliveira 在 KotlinConf'19 上的演講：[實作 Gradle Kotlin DSL](https://youtu.be/OEFwnWxoazI?si=HdYnHvoN_gKC71xO/)。

在本教學中，你將建立一個能夠執行帶有 Maven 相依性的任意 Kotlin 程式碼的 Kotlin 指令碼專案。
你將能夠執行如下的指令碼：

```kotlin
@file:Repository("https://repo1.maven.org/maven2/")
@file:DependsOn("org.jetbrains.kotlinx:kotlinx-html-jvm:%kotlinxHtmlVersion%")

import kotlinx.html.*
import kotlinx.html.stream.*
import kotlinx.html.attributes.*

val addressee = "World"

print(
    createHTML().html {
        body {
            h1 { +"Hello, $addressee!" }
        }
    }
)
```

在執行期間，系統會從指定的 Maven 存儲庫或本機快取中解析指定的 Maven 相依性（在此範例中為 `kotlinx-html-jvm`），並供指令碼的其餘部分使用。

## 專案結構 {id="project-structure"}

一個最小的 Kotlin 自訂指令碼專案包含兩個部分：

* _指令碼定義 (Script definition)_ – 一組參數與設定，用於定義該指令碼類型應如何被識別、處理、編譯與執行。
* _指令碼主機 (Scripting host)_ – 負責處理指令碼編譯與執行的應用程式或組件——實際上負責執行該類型的指令碼。

考量到這些要素，最好將專案拆分為兩個模組。

## 開始之前 {id="before-you-start"}

下載並安裝最新版本的 [IntelliJ IDEA](https://www.jetbrains.com/idea/download/)。

## 建立專案 {id="create-a-project"}

1. 在 IntelliJ IDEA 中，選取 **File** | **New** | **Project**。
2. 在左側面板中，選取 **New Project**。
3. 為新專案命名，並在必要時變更其存放路徑。

   > 勾選 **Create Git repository** 核取方塊可將新專案納入版本控制。你也可以在日後隨時執行此操作。
   >
   {style="tip"}

4. 從 **Language** 清單中，選取 **Kotlin**。
5. 選取 **Gradle** 建構系統。
6. 從 **JDK** 清單中，選取你想在專案中使用的 [JDK](https://www.oracle.com/java/technologies/downloads/)。
   * 如果電腦上已安裝 JDK 但尚未在 IDE 中定義，請選取 **Add JDK** 並指定 JDK 主目錄的路徑。
   * 如果電腦上尚未安裝所需的 JDK，請選取 **Download JDK**。

7. 在 **Gradle DSL** 中選取 Kotlin 或 Gradle 語言。
8. 點擊 **Create**。

![建立自訂 Kotlin 指令碼的根專案](script-deps-create-root-project.png){width=700}

## 新增指令碼模組 {id="add-scripting-modules"}

現在你有了一個空的 Kotlin/JVM Gradle 專案。接著新增所需的模組：指令碼定義與指令碼主機：

1. 在 IntelliJ IDEA 中，選取 **File | New | Module**。
2. 在左側面板中，選取 **New Module**。此模組將作為指令碼定義。
3. 為新模組命名，並在必要時變更其存放路徑。
4. 從 **Language** 清單中，選取 **Java**。
5. 選取 **Gradle** 建構系統；若你想用 Kotlin 撰寫建置指令碼，請在 **Gradle DSL** 中選取 Kotlin。
6. 在模組的上層（Parent），選取根模組。
7. 點擊 **Create**。

   ![建立指令碼定義模組](script-deps-module-definition.png){width=700}

8. 在該模組的 `build.gradle(.kts)` 檔案中，移除 Kotlin Gradle 外掛程式的 `version`。該版本已在根專案的建置指令碼中定義。

9. 再次重複上述步驟，為指令碼主機建立一個模組。

專案應具有以下結構：

![自訂指令碼專案結構](script-deps-project-structure.png){width=300}

你可以在 [kotlin-script-examples GitHub 存儲庫](https://github.com/Kotlin/kotlin-script-examples/tree/master/jvm/basic/jvm-maven-deps)中找到此類專案的範例以及更多 Kotlin 指令碼範例。

## 建立指令碼定義 {id="create-a-script-definition"}

首先，定義指令碼類型：開發人員可以在此類型的指令碼中撰寫什麼內容，以及該內容將如何被處理。
在本教學中，這包括在指令碼中支援 `@Repository` 與 `@DependsOn` 註解。

1. 在指令碼定義模組中，於 `build.gradle(.kts)` 的 `dependencies` 區塊新增 Kotlin 指令碼組件的相依性。這些相依性提供了定義指令碼所需的 API：

   <tabs group="build-script">
   <tab title="Kotlin" group-key="kotlin">

   ```kotlin
   dependencies {
       implementation("org.jetbrains.kotlin:kotlin-scripting-common")
       implementation("org.jetbrains.kotlin:kotlin-scripting-jvm")
       implementation("org.jetbrains.kotlin:kotlin-scripting-dependencies")
       implementation("org.jetbrains.kotlin:kotlin-scripting-dependencies-maven")
       // 此特定定義需要協同程式 (coroutines) 相依性
       implementation("org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%") 
   }
   ```

   </tab>
   <tab title="Groovy" group-key="groovy">

   ```groovy
   dependencies {
       implementation 'org.jetbrains.kotlin:kotlin-scripting-common'
       implementation 'org.jetbrains.kotlin:kotlin-scripting-jvm'
       implementation 'org.jetbrains.kotlin:kotlin-scripting-dependencies'
       implementation 'org.jetbrains.kotlin:kotlin-scripting-dependencies-maven'
       // 此特定定義需要協同程式 (coroutines) 相依性
       implementation 'org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%'
   }
   ```

   </tab>
   </tabs>

2. 在模組中建立 `src/main/kotlin/` 目錄，並新增一個 Kotlin 原始碼檔案，例如 `scriptDef.kt`。

3. 在 `scriptDef.kt` 中建立一個類別。它將作為此類型指令碼的超類別，因此請將其宣告為 `abstract` 或 `open`。

    ```kotlin
    // 此類型指令碼的 abstract（或 open）超類別
    abstract class ScriptWithMavenDeps
    ```

   該類別稍後也將作為指令碼定義的參照。

4. 若要讓該類別成為指令碼定義，請使用 `@KotlinScript` 註解標記它。為該註解傳遞兩個參數：
   * `fileExtension` – 以 `.kts` 結尾的字串，用於定義此類型指令碼的副檔名。
   * `compilationConfiguration` – 繼承自 `ScriptCompilationConfiguration` 的 Kotlin 類別，用於定義該指令碼定義的編譯細節。你將在下一步中建立它。

   ```kotlin
    // @KotlinScript 註解用於標記指令碼定義類別
    @KotlinScript(
        // 指令碼類型的副檔名
        fileExtension = "scriptwithdeps.kts",
        // 指令碼類型的編譯組態
        compilationConfiguration = ScriptWithMavenDepsConfiguration::class
    )
    abstract class ScriptWithMavenDeps

    object ScriptWithMavenDepsConfiguration: ScriptCompilationConfiguration()
   ```
   
   > 在本教學中，我們僅提供可運作的程式碼，不詳細深入解釋 Kotlin 指令碼 API。
   > 你可以在 [GitHub](https://github.com/Kotlin/kotlin-script-examples/blob/master/jvm/basic/jvm-maven-deps/script/src/main/kotlin/org/jetbrains/kotlin/script/examples/jvm/resolve/maven/scriptDef.kt) 上找到相同的程式碼與詳細說明。
   > 
   {style="note"}

5. 如下所示定義指令碼編譯組態。

   ```kotlin
    object ScriptWithMavenDepsConfiguration : ScriptCompilationConfiguration(
        {
            // 此類型所有指令碼的隱式匯入
            defaultImports(DependsOn::class, Repository::class)
            jvm {
                // 從上下文 classloader 擷取完整 classpath 並將其作為相依性使用
                dependenciesFromCurrentContext(wholeClasspath = true) 
            }
            // 回呼 (Callbacks)
            refineConfiguration {
                // 使用提供的處理常式處理指定的註解
                onAnnotations(DependsOn::class, Repository::class, handler = ::configureMavenDepsOnAnnotations)
            }
        }
    )
   ```

   `configureMavenDepsOnAnnotations` 函式如下：

   ```kotlin
    // 即時重新設定編譯組態的處理常式
    fun configureMavenDepsOnAnnotations(context: ScriptConfigurationRefinementContext): ResultWithDiagnostics<ScriptCompilationConfiguration> {
        val annotations = context.collectedData?.get(ScriptCollectedData.collectedAnnotations)?.takeIf { it.isNotEmpty() }
            ?: return context.compilationConfiguration.asSuccess()
        return runBlocking {
            resolver.resolveFromScriptSourceAnnotations(annotations)
        }.onSuccess {
            context.compilationConfiguration.with { 
                dependencies.append(JvmDependency(it))
            }.asSuccess()
        }
    }
    
    private val resolver = CompoundDependenciesResolver(FileSystemDependenciesResolver(), MavenDependenciesResolver())
   ```

   你可以在[此處](https://github.com/Kotlin/kotlin-script-examples/blob/master/jvm/basic/jvm-maven-deps/script/src/main/kotlin/org/jetbrains/kotlin/script/examples/jvm/resolve/maven/scriptDef.kt)找到完整程式碼。

## 建立指令碼主機 {id="create-a-scripting-host"}

下一步是建立指令碼主機——負責處理指令碼執行的組件。

1. 在指令碼主機模組中，於 `build.gradle(.kts)` 的 `dependencies` 區塊新增相依性：
   * 為指令碼主機提供所需 API 的 Kotlin 指令碼組件
   * 你先前建立的指令碼定義模組

   <tabs group="build-script">
   <tab title="Kotlin" group-key="kotlin">

   ```kotlin
   dependencies {
       implementation("org.jetbrains.kotlin:kotlin-scripting-common")
       implementation("org.jetbrains.kotlin:kotlin-scripting-jvm")
       implementation("org.jetbrains.kotlin:kotlin-scripting-jvm-host")
       implementation(project(":script-definition")) // 指令碼定義模組
   }
   ```

   </tab>
   <tab title="Groovy" group-key="groovy">

   ```groovy
   dependencies {
       implementation 'org.jetbrains.kotlin:kotlin-scripting-common'
       implementation 'org.jetbrains.kotlin:kotlin-scripting-jvm'
       implementation 'org.jetbrains.kotlin:kotlin-scripting-jvm-host'
       implementation project(':script-definition') // 指令碼定義模組
   }
   ```

   </tab>
   </tabs>

2. 在該模組中建立 `src/main/kotlin/` 目錄，並新增一個 Kotlin 原始碼檔案，例如 `host.kt`。

3. 定義應用程式的 `main` 函式。在其主體中，檢查是否傳入了一個引數（指令碼檔案的路徑）並執行該指令碼。你將在下一步中於獨立的 `evalFile` 函式中定義指令碼的執行。
   目前先將其宣告為空函式。

   `main` 大致如下：

   ```kotlin
    fun main(vararg args: String) {
        if (args.size != 1) {
            println("usage: <app> <script file>")
        } else {
            val scriptFile = File(args[0])
            println("Executing script $scriptFile")
            evalFile(scriptFile)
        }
    }
   ```

4. 定義指令碼求值（evaluation）函式。此處將使用你的指令碼定義。以指令碼定義類別作為型別參數呼叫 `createJvmCompilationConfigurationFromTemplate` 來取得該組態。接著呼叫 `BasicJvmScriptingHost().eval`，並向其傳入指令碼程式碼與其編譯組態。`eval` 會傳回一個 `ResultWithDiagnostics` 執行個體，因此請將其設為你函式的傳回型別。

   ```kotlin
    fun evalFile(scriptFile: File): ResultWithDiagnostics<EvaluationResult> {
        val compilationConfiguration = createJvmCompilationConfigurationFromTemplate<ScriptWithMavenDeps>()
        return BasicJvmScriptingHost().eval(scriptFile.toScriptSource(), compilationConfiguration, null)
    }
   ```

5. 調整 `main` 函式以輸出有關指令碼執行的資訊：

   ```kotlin
    fun main(vararg args: String) {
        if (args.size != 1) {
            println("usage: <app> <script file>")
        } else {
            val scriptFile = File(args[0])
            println("Executing script $scriptFile")
            val res = evalFile(scriptFile)
            res.reports.forEach {
                if (it.severity > ScriptDiagnostic.Severity.DEBUG) {
                    println(" : ${it.message}" + if (it.exception == null) "" else ": ${it.exception}")
                }
            }
        }
    }
   ```

你可以在[此處](https://github.com/Kotlin/kotlin-script-examples/blob/master/jvm/basic/jvm-maven-deps/host/src/main/kotlin/org/jetbrains/kotlin/script/examples/jvm/resolve/maven/host/host.kt)找到完整程式碼。

## 執行指令碼 {id="run-scripts"}

若要驗證指令碼主機的運作情況，請準備一個待執行的指令碼與一個執行配置。

1. 在專案根目錄下建立名為 `html.scriptwithdeps.kts` 的檔案，內容如下：

   ```kotlin
   @file:Repository("https://repo1.maven.org/maven2/")
   @file:DependsOn("org.jetbrains.kotlinx:kotlinx-html-jvm:%kotlinxHtmlVersion%")

   import kotlinx.html.*; import kotlinx.html.stream.*; import kotlinx.html.attributes.*

   val addressee = "World"

   print(
       createHTML().html {
           body {
               h1 { +"Hello, $addressee!" }
           }
       }
   )
   ```

   該檔案使用了 `kotlinx-html-jvm` 程式庫中的函式，該程式庫已在 `@DependsOn` 註解引數中被參照。

2. 建立一個可啟動指令碼主機並執行此檔案的執行配置：
   1. 開啟 `host.kt` 並巡覽至 `main` 函式。其左側帶有 **Run** 裝訂邊圖示。
   2. 在裝訂邊圖示上按一下滑鼠右鍵，然後選取 **Modify Run Configuration**。
   3. 在 **Create Run Configuration** 對話方塊中，將指令碼檔案名稱新增至 **Program arguments**，然後點擊 **OK**。
   
      ![指令碼主機執行配置](script-deps-run-config.png){width=800}

3. 執行所建立的配置。

你將看到指令碼是如何執行的：它在指定的存儲庫中解析對 `kotlinx-html-jvm` 的相依性，並輸出呼叫其函式後的結果：

```text
<html>
  <body>
    <h1>Hello, World!</h1>
  </body>
</html>
```

首次執行時，解析相依性可能需要一些時間。後續的執行將會快上許多，因為它們會直接使用從本機 Maven 存儲庫下載的相依性。

## 後續步驟 {id="what-s-next"}

建立簡單的 Kotlin 指令碼專案後，你可以透過以下資源深入了解此主題：
* 閱讀 [Kotlin 指令碼 KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/scripting-support.md)
* 瀏覽更多 [Kotlin 指令碼範例](https://github.com/Kotlin/kotlin-script-examples)
* 觀看 Rodrigo Oliveira 的演講：[實作 Gradle Kotlin DSL](https://youtu.be/OEFwnWxoazI?si=HdYnHvoN_gKC71xO/)