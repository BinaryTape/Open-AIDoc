[//]: # (title: 開始使用 Kotlin 自訂指令碼 – 教學)

> Kotlin 自訂指令碼功能處於[實驗性](components-stability.md)階段。它可能隨時被放棄或變更。
> 請僅將其用於評估目的。我們非常感謝您在 [YouTrack](https://kotl.in/issue) 上提供寶貴回饋。
>
{style="warning"}

_Kotlin 指令碼_是一項無需事先編譯或封裝為可執行檔，即可將 Kotlin 程式碼作為指令碼執行的技術。

如需包含範例的 Kotlin 指令碼概述，請觀看 Rodrigo Oliveira 在 KotlinConf'19 上的演講：[Implementing the Gradle Kotlin DSL](https://kotlinconf.com/2019/talks/video/2019/126701/)。

在本教學中，您將建立一個具有 Maven 相依性、可執行任意 Kotlin 程式碼的 Kotlin 指令碼專案。
您將能夠執行如下的指令碼：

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

指定的 Maven 相依性（本例中為 `kotlinx-html-jvm`）將在執行期間從指定的 Maven 存儲庫或本機快取中解析，並供指令碼的其餘部分使用。

## 專案結構 {id="project-structure"}

一個最小的 Kotlin 自訂指令碼專案包含兩個部分：

* _指令碼定義（Script definition）_ – 一組參數與配置，定義該指令碼類型應如何被識別、處理、編譯和執行。
* _指令碼宿主（Scripting host）_ – 負責處理指令碼編譯與執行的應用程式或組建——實際執行該類型的指令碼。

考慮到這一切，最好將專案拆分為兩個模組。

## 開始之前 {id="before-you-start"}

下載並安裝最新版本的 [IntelliJ IDEA](https://www.jetbrains.com/idea/download/)。

## 建立專案 {id="create-a-project"}

1. 在 IntelliJ IDEA 中，選取 **File** | **New** | **Project**。
2. 在左側面板中，選取 **New Project**。
3. 為新專案命名，並在需要時變更其位置。

   > 勾選 **Create Git repository** 核取方塊以將新專案置於版本控制之下。您之後也可以隨時執行此操作。
   >
   {style="tip"}

4. 從 **Language** 清單中，選取 **Kotlin**。
5. 選取 **Gradle** 建構系統。
6. 從 **JDK** 清單中，選取您想要在專案中使用的 [JDK](https://www.oracle.com/java/technologies/downloads/)。
   * 如果您的電腦上已安裝 JDK，但尚未在 IDE 中定義，請選取 **Add JDK** 並指定 JDK 主目錄的路徑。
   * 如果您的電腦上沒有所需的 JDK，請選取 **Download JDK**。

7. 為 **Gradle DSL** 選取 Kotlin 或 Gradle 語言。
8. 點擊 **Create**。

![為自訂 Kotlin 指令碼建立根專案](script-deps-create-root-project.png){width=700}

## 新增指令碼模組 {id="add-scripting-modules"}

現在您擁有了一個空的 Kotlin/JVM Gradle 專案。新增所需的模組：指令碼定義與指令碼宿主：

1. 在 IntelliJ IDEA 中，選取 **File | New | Module**。
2. 在左側面板中，選取 **New Module**。此模組將作為指令碼定義。
3. 為新模組命名，並在需要時變更其位置。 
4. 從 **Language** 清單中，選取 **Java**。
5. 選取 **Gradle** 建構系統；若您想以 Kotlin 編寫建置指令碼，請在 **Gradle DSL** 中選取 Kotlin。
6. 在模組的父項中，選取根模組。
7. 點擊 **Create**。

   ![建立指令碼定義模組](script-deps-module-definition.png){width=700}

8. 在該模組的 `build.gradle(.kts)` 檔案中，移除 Kotlin Gradle 外掛程式的 `version`。該版本已存在於根專案的建置指令碼中。

9. 再次重複上述步驟，為指令碼宿主建立一個模組。

該專案應具備以下結構：

![自訂指令碼專案結構](script-deps-project-structure.png){width=300}

您可以在 [kotlin-script-examples GitHub 存儲庫](https://github.com/Kotlin/kotlin-script-examples/tree/master/jvm/basic/jvm-maven-deps)中找到此類專案的範例以及更多 Kotlin 指令碼範例。

## 建立指令碼定義 {id="create-a-script-definition"}

首先，定義指令碼類型：開發人員可以在該類型的指令碼中編寫什麼內容，以及它將如何被處理。
在本教學中，這包括在指令碼中支援 `@Repository` 與 `@DependsOn` 註解。

1. 在指令碼定義模組中，於 `build.gradle(.kts)` 的 `dependencies` 區塊中新增對 Kotlin 指令碼組建的相依性。這些相依性提供了指令碼定義所需的 API：

   <tabs group="build-script">
   <tab title="Kotlin" group-key="kotlin">

   ```kotlin
   dependencies {
       implementation("org.jetbrains.kotlin:kotlin-scripting-common")
       implementation("org.jetbrains.kotlin:kotlin-scripting-jvm")
       implementation("org.jetbrains.kotlin:kotlin-scripting-dependencies")
       implementation("org.jetbrains.kotlin:kotlin-scripting-dependencies-maven")
       // coroutines dependency is required for this particular definition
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
       // coroutines dependency is required for this particular definition
       implementation 'org.jetbrains.kotlinx:kotlinx-coroutines-core:%coroutinesVersion%'
   }
   ```

   </tab>
   </tabs>

2. 在該模組中建立 `src/main/kotlin/` 目錄，並新增一個 Kotlin 原始碼檔案，例如 `scriptDef.kt`。

3. 在 `scriptDef.kt` 中建立一個類別。它將作為該類型指令碼的超類別，因此請將其宣告為 `abstract` 或 `open`。

    ```kotlin
    // abstract (or open) superclass for scripts of this type
    abstract class ScriptWithMavenDeps
    ```

   此類別稍後也將作為指令碼定義的參照。

4. 若要讓該類別成為指令碼定義，請使用 `@KotlinScript` 註解標記它。向該註解傳遞兩個參數：
   * `fileExtension` – 以 `.kts` 結尾的字串，用於定義此類型指令碼的副檔名。
   * `compilationConfiguration` – 繼承自 `ScriptCompilationConfiguration` 的 Kotlin 類別，用於定義此指令碼定義的編譯細節。您將在下一步中建立它。

   ```kotlin
    // @KotlinScript annotation marks a script definition class
    @KotlinScript(
        // File extension for the script type
        fileExtension = "scriptwithdeps.kts",
        // Compilation configuration for the script type
        compilationConfiguration = ScriptWithMavenDepsConfiguration::class
    )
    abstract class ScriptWithMavenDeps

    object ScriptWithMavenDepsConfiguration: ScriptCompilationConfiguration()
   ```
   
   > 在本教學中，我們僅提供可運作的程式碼，而不深入解釋 Kotlin 指令碼 API。
   > 您可以在 [GitHub](https://github.com/Kotlin/kotlin-script-examples/blob/master/jvm/basic/jvm-maven-deps/script/src/main/kotlin/org/jetbrains/kotlin/script/examples/jvm/resolve/maven/scriptDef.kt) 上找到相同的程式碼以及詳細說明。
   > 
   {style="note"}

5. 如下所示定義指令碼編譯配置。

   ```kotlin
    object ScriptWithMavenDepsConfiguration : ScriptCompilationConfiguration(
        {
            // Implicit imports for all scripts of this type
            defaultImports(DependsOn::class, Repository::class)
            jvm {
                // Extract the whole classpath from context classloader and use it as dependencies
                dependenciesFromCurrentContext(wholeClasspath = true) 
            }
            // Callbacks
            refineConfiguration {
                // Process specified annotations with the provided handler
                onAnnotations(DependsOn::class, Repository::class, handler = ::configureMavenDepsOnAnnotations)
            }
        }
    )
   ```

   `configureMavenDepsOnAnnotations` 函式如下：

   ```kotlin
    // Handler that reconfigures the compilation on the fly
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

   您可以在[此處](https://github.com/Kotlin/kotlin-script-examples/blob/master/jvm/basic/jvm-maven-deps/script/src/main/kotlin/org/jetbrains/kotlin/script/examples/jvm/resolve/maven/scriptDef.kt)找到完整程式碼。

## 建立指令碼宿主 {id="create-a-scripting-host"}

下一步是建立指令碼宿主——負責處理指令碼執行的組建。

1. 在指令碼宿主模組中，於 `build.gradle(.kts)` 的 `dependencies` 區塊中新增以下相依性：
   * 為指令碼宿主提供所需 API 的 Kotlin 指令碼組建
   * 您先前建立的指令碼定義模組

   <tabs group="build-script">
   <tab title="Kotlin" group-key="kotlin">

   ```kotlin
   dependencies {
       implementation("org.jetbrains.kotlin:kotlin-scripting-common")
       implementation("org.jetbrains.kotlin:kotlin-scripting-jvm")
       implementation("org.jetbrains.kotlin:kotlin-scripting-jvm-host")
       implementation(project(":script-definition")) // the script definition module
   }
   ```

   </tab>
   <tab title="Groovy" group-key="groovy">

   ```groovy
   dependencies {
       implementation 'org.jetbrains.kotlin:kotlin-scripting-common'
       implementation 'org.jetbrains.kotlin:kotlin-scripting-jvm'
       implementation 'org.jetbrains.kotlin:kotlin-scripting-jvm-host'
       implementation project(':script-definition') // the script definition module
   }
   ```

   </tab>
   </tabs>

2. 在該模組中建立 `src/main/kotlin/` 目錄，並新增一個 Kotlin 原始碼檔案，例如 `host.kt`。

3. 為應用程式定義 `main` 函式。在其主體中，檢查它是否具有一個引數——指令碼檔案的路徑——並執行該指令碼。您將在下一步的獨立函式 `evalFile` 中定義指令碼執行邏輯。目前先將其宣告為空。

   `main` 可以長成這樣：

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

4. 定義指令碼求值函式。這就是您使用指令碼定義的地方。透過呼叫以指令碼定義類別作為型別參數的 `createJvmCompilationConfigurationFromTemplate` 來取得它。接著呼叫 `BasicJvmScriptingHost().eval`，向其傳遞指令碼程式碼及其編譯配置。`eval` 會傳回 `ResultWithDiagnostics` 的執行個體，因此請將其設為函式的傳回型別。

   ```kotlin
    fun evalFile(scriptFile: File): ResultWithDiagnostics<EvaluationResult> {
        val compilationConfiguration = createJvmCompilationConfigurationFromTemplate<ScriptWithMavenDeps>()
        return BasicJvmScriptingHost().eval(scriptFile.toScriptSource(), compilationConfiguration, null)
    }
   ```

5. 調整 `main` 函式以列印有關指令碼執行的資訊：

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

您可以在[此處](https://github.com/Kotlin/kotlin-script-examples/blob/master/jvm/basic/jvm-maven-deps/host/src/main/kotlin/org/jetbrains/kotlin/script/examples/jvm/resolve/maven/host/host.kt)找到完整程式碼。

## 執行指令碼 {id="run-scripts"}

若要檢查指令碼宿主如何運作，請準備一個要執行的指令碼和一個運行配置。

1. 在專案根目錄中建立名為 `html.scriptwithdeps.kts` 的檔案，內容如下：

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

   它使用了在 `@DependsOn` 註解引數中所參照的 `kotlinx-html-jvm` 程式庫中的函式。

2. 建立一個可啟動指令碼宿主並執行此檔案的運行配置：
   1. 開啟 `host.kt` 並巡覽至 `main` 函式。其左側帶有一個 **Run** 裝訂邊圖示。
   2. 在該裝訂邊圖示上按一下右鍵，然後選取 **Modify Run Configuration**。
   3. 在 **Create Run Configuration** 對話方塊中，將指令碼檔案名稱新增至 **Program arguments**，然後點擊 **OK**。
   
      ![指令碼宿主運行配置](script-deps-run-config.png){width=800}

3. 執行建立的配置。

您將看到指令碼是如何執行的：解析指定存儲庫中對 `kotlinx-html-jvm` 的相依性，並列印呼叫其函式的結果：

```text
<html>
  <body>
    <h1>Hello, World!</h1>
  </body>
</html>
```

在第一次執行時解析相依性可能會需要一些時間。後續的執行速度將會快得多，因為它們會使用從本機 Maven 存儲庫下載的相依性。

## 後續步驟 {id="what-s-next"}

建立簡單的 Kotlin 指令碼專案後，您可以尋找有關此主題的更多資訊：
* 閱讀 [Kotlin scripting KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/scripting-support.md)
* 瀏覽更多 [Kotlin 指令碼範例](https://github.com/Kotlin/kotlin-script-examples)
* 觀看 Rodrigo Oliveira 的演講：[Implementing the Gradle Kotlin DSL](https://kotlinconf.com/2019/talks/video/2019/126701/)