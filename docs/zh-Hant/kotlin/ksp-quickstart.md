[//]: # (title: KSP 入門指南)
<web-summary>將以 Kotlin 符號處理 (KSP) 為基礎的註解處理器新增至專案，或使用 KSP API 建立您自己的處理器。</web-summary>

在本指南中，您將學習到：

* 如何將以 KSP 為基礎的註解處理器新增至您的專案。
* 如何使用 KSP API 建立您自己的註解處理器。
* 在哪裡可以找到處理器產生的程式碼。

## 將以 KSP 為基礎的處理器新增至專案 {id="add-a-ksp-based-processor-to-your-project"}

若要在專案中使用外部處理器，請在 `build.gradle(.kts)` 檔案中的 [`plugins {}` 區塊](https://docs.gradle.org/current/userguide/plugins.html#sec:plugins_block)加入 KSP。如果該處理器僅在特定模組中需要，請改為加入該模組的 `build.gradle(.kts)` 檔案中：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
// build.gradle.kts

plugins {
    kotlin("jvm") version "%kotlinVersion%"
    id("com.google.devtools.ksp") version "%kspVersion%"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
// build.gradle

plugins {
    id 'org.jetbrains.kotlin.jvm' version '%kotlinVersion%'
    id 'com.google.devtools.ksp' version '%kspVersion%'
}
```

</tab>
</tabs>

> 若要尋找 KSP 的最新版本，請查看 GitHub 的 [Releases](https://github.com/google/ksp/releases)。
>
{style="tip"}

在最上層的 `dependencies {}` 區塊中，新增您想要使用的處理器。此範例使用 [Moshi](https://github.com/square/moshi?tab=readme-ov-file#codegen)，但其他處理器的做法相同：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
// build.gradle.kts

dependencies {
    ksp("com.squareup.moshi:moshi-kotlin-codegen:1.15.2")
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
// build.gradle

dependencies {
    ksp 'com.squareup.moshi:moshi-kotlin-codegen:1.15.2'
}
```

</tab>
</tabs>

`ksp(...)` 組態僅將處理器套用於應用程式原始碼。若要處理測試原始碼，請使用 `kspTest(...)` 組態新增處理器。

> `ksp(...)` 組態僅適用於單平台專案。
> 若要了解如何針對個別 Kotlin Multiplatform 目標與編譯進行處理器配置，請參閱
> [KSP 與 Kotlin Multiplatform](ksp-multiplatform.md)。
>
{style="note"}

## 建立您自己的處理器 {id="create-your-own-processor"}

下列章節說明如何建立一個產生 `helloWorld()` 函式的簡單符號處理器。
雖然在實務上用處不大，但它展示了建立自己的處理器與註解的基本概念。

### 將 KSP 新增至專案 {id="add-ksp-to-the-project"}

建立新的 Kotlin 專案並新增 KSP 外掛程式：

1. 在 IntelliJ IDEA 中，選取 **File | New | Project**。
2. 在左側清單中，選取 **Kotlin**。
3. 選取 **Gradle** 作為建置系統，然後點擊 **Create**。

    ![建立新專案](ksp-new-project.png){width=700}

4. 將 KSP 外掛程式新增至 `build.gradle(.kts)` 檔案：

    <tabs group="build-script">
    <tab title="Kotlin" group-key="kotlin">

    ```kotlin
    // build.gradle.kts

    plugins {
        kotlin("jvm") version "%kotlinVersion%"
        id("com.google.devtools.ksp") version "%kspVersion%" apply false
    }
    ```

    </tab>
    <tab title="Groovy" group-key="groovy">

    ```groovy
    // build.gradle

    plugins {
        id 'org.jetbrains.kotlin.jvm' version '%kotlinVersion%'
        id 'com.google.devtools.ksp' version '%kspVersion%' apply false
    }
    ```

    </tab>
    </tabs>

### 建立註解 {id="create-an-annotation"}

在專案根目錄建立新模組並宣告註解：

1. 選取 **File | New | Module**。
2. 在左側清單中，選取 **Kotlin**。
3. 指定下列欄位並點擊 **Create**：

    * **Name**：annotations
    * **Build system**：Gradle

    ![建立新模組](ksp-new-module.png){width=700}

4. 在該模組中，建立 `HelloWorldAnnotation.kt` 檔案並宣告 `HelloWorldAnnotation`：

    ```kotlin
    // annotations/src/main/kotlin/com/example/annotations/HelloWorldAnnotation.kt

    package com.example.annotations

    annotation class HelloWorldAnnotation
    ```

### 建立並註冊處理器 {id="create-and-register-a-processor"}

1. 在專案根目錄建立 `processor` 模組。
2. 在該模組的 `build.gradle(.kts)` 檔案中，將 KSP API 和您宣告的註解新增為相依性：

    <tabs group="build-script">
    <tab title="Kotlin" group-key="kotlin">

    ```kotlin
    // processor/build.gradle.kts

    plugins {
        kotlin("jvm")
    }

    dependencies {
        implementation(project(":annotations"))
        implementation("com.google.devtools.ksp:symbol-processing-api:%kspVersion%")
    }
    ```

    </tab>
    <tab title="Groovy" group-key="groovy">

    ```groovy
    // processor/build.gradle

    plugins {
        id 'org.jetbrains.kotlin.jvm'
    }

    dependencies {
        implementation project(':annotations')
        implementation 'com.google.devtools.ksp:symbol-processing-api:%kspVersion%'
    }
    ```

    </tab>
    </tabs>

3. 在處理器模組中，建立新的 `HelloWorldProcessor.kt` 檔案並加入下列程式碼：

    ```kotlin
    // processor/src/main/kotlin/HelloWorldProcessor.kt

    class HelloWorldProcessor(val codeGenerator: CodeGenerator, val greeting: String) : SymbolProcessor {
        // 1️⃣ process() 函式
        override fun process(resolver: Resolver): List<KSAnnotated> {
            resolver
                .getSymbolsWithAnnotation("com.example.annotations.HelloWorldAnnotation")
                .filter { it.validate() }
                .filterIsInstance<KSFunctionDeclaration>()
                .forEach { it.accept(HelloWorldVisitor(), Unit) }

            return emptyList()
        }

        // 2️⃣ Visitor
        inner class HelloWorldVisitor : KSVisitorVoid() {
            override fun visitFunctionDeclaration(function: KSFunctionDeclaration, data: Unit) {
                createNewFileFrom(function).use { file ->
                    file.write(
                        """
                            fun helloWorld() {
                                println("$greeting from function generated by KSP")
                            }
                        """.trimIndent()
                    )
                }
            }
        }

        // 3️⃣ createNewFileFrom() 函式
        private fun createNewFileFrom(function: KSFunctionDeclaration): OutputStream {
            return codeGenerator.createNewFile(
                dependencies = createDependencyOn(function),
                packageName = "",
                fileName = "GeneratedHelloWorld"
            )
        }

        // 3️⃣ createDependencyOn() 函式
        private fun createDependencyOn(function: KSFunctionDeclaration): Dependencies {
            return Dependencies(aggregating = false, function.containingFile!!)
        }
    }

    // 將字串寫入 OutputStream
    fun OutputStream.write(string: String) {
        this.write(string.toByteArray())
    }
    ```

    新增 IDE 所建議的匯入項目。請確認從 `com.google.devtools.ksp.processing` 套件中匯入 `Resolver` 和 `Dependencies`。或者，也可以將以下幾行複製到 `HelloWorldProcessor.kt` 的頂部：

    ```kotlin
    // processor/src/main/kotlin/HelloWorldProcessor.kt

    import com.google.devtools.ksp.processing.CodeGenerator
    import com.google.devtools.ksp.processing.Dependencies
    import com.google.devtools.ksp.processing.Resolver
    import com.google.devtools.ksp.processing.SymbolProcessor
    import com.google.devtools.ksp.symbol.KSAnnotated
    import com.google.devtools.ksp.symbol.KSFunctionDeclaration
    import com.google.devtools.ksp.symbol.KSVisitorVoid
    import com.google.devtools.ksp.validate
    import java.io.OutputStream
    ```
    {collapsible="true" collapsed-title="Import 陳述式"}

    讓我們逐一檢視這段程式碼：

    * 1️⃣ `process()` 函式包含處理器的核心邏輯。它會尋找標有 `HelloWorldAnnotation` 的符號，略過無效的符號，並使用 `HelloWorldVisitor` 造訪每個函式宣告。

      `process()` 函式會傳回未處理符號的清單，以便在下一輪中處理。在此範例中，它安全地傳回 `emptyList()`。如需更多資訊，請參閱[多輪處理](ksp-multi-round.md)。

    * 2️⃣ 處理器使用 visitor 來遍歷符號並檢查宣告。在 `HelloWorldProcessor` 類別內部，`HelloWorldVisitor` 類別即為 visitor。由於 `HelloWorldAnnotation` 僅用於函式，因此 visitor 僅覆寫 `visitFunctionDeclaration()`。產生的 `helloWorld()` 函式會印出處理器從其提供者接收到的 `greeting`。

      > `KSVisitorVoid` 是 KSP 提供的 visitor 類別之一，您可以對其進行覆寫與調整。
      > 您也可以透過實作 [`KSVisitor<D, R>` 介面](https://github.com/google/ksp/blob/main/api/src/main/kotlin/com/google/devtools/ksp/symbol/KSVisitor.kt) 來建立自己的 visitor。
      >
      {style="tip"}

    * 3️⃣ `createNewFileFrom()` 會建立檔案供處理器寫入產生的程式碼。`createDependencyOn()` 則讓輸出檔案相依於使用了該註解的原始碼檔案。

      > 若要深入了解 KSP 如何建立與管理檔案，請參閱
      > [`CodeGenerator` 介面](https://github.com/google/ksp/blob/main/api/src/main/kotlin/com/google/devtools/ksp/processing/CodeGenerator.kt) 的原始碼。
      >
      {style="tip"}

4. 建立 `HelloWorldProcessorProvider.kt` 檔案。在其中宣告一個實作 `SymbolProcessorProvider` 介面的 `HelloWorldProcessorProvider` 類別：

    ```kotlin
    // processor/src/main/kotlin/HelloWorldProcessorProvider.kt

    import com.google.devtools.ksp.processing.SymbolProcessor
    import com.google.devtools.ksp.processing.SymbolProcessorEnvironment
    import com.google.devtools.ksp.processing.SymbolProcessorProvider

    class HelloWorldProcessorProvider : SymbolProcessorProvider {
        override fun create(environment: SymbolProcessorEnvironment): SymbolProcessor {
            // 若未設定 greeting 選項，則退回預設值 "Hello world"
            val greeting = environment.options["greeting"] ?: "Hello world"
            return HelloWorldProcessor(environment.codeGenerator, greeting)
        }
    }
    ```

    提供者會從 `SymbolProcessorEnvironment.options` 讀取 `greeting` 處理器選項，並傳遞給處理器。這可讓處理器的使用者在無需變更處理器程式碼的情況下修改問候語。如需更多資訊，請參閱[向處理器傳遞選項](#pass-options-to-processors)。

5. 註冊處理器提供者。在 `resources/META-INF/services` 目錄中，建立一個 `com.google.devtools.ksp.processing.SymbolProcessorProvider` 檔案，並新增提供者的完整限定名稱：

    ```text
    # processor/src/main/resources/META-INF/services/com.google.devtools.ksp.processing.SymbolProcessorProvider

    HelloWorldProcessorProvider
    ```

### 使用您的處理器 {id="use-your-processor"}

現在您已準備好測試處理器。請依照以下步驟建立用戶端模組，並讓處理器根據標有註解的元素產生程式碼：

1. 在專案根目錄建立名為 `app` 的模組。
2. 在該模組的 `build.gradle(.kts)` 檔案中：

    * 將 KSP 外掛程式新增至 `plugins {}` 區塊。
    * 將您的處理器與註解新增至 `dependencies {}` 區塊。

    例如：

    <tabs group="build-script">
    <tab title="Kotlin" group-key="kotlin">

    ```kotlin
    // app/build.gradle.kts

    plugins {
        kotlin("jvm")
        id("com.google.devtools.ksp")
    }

    dependencies {
        implementation(project(":annotations"))
        ksp(project(":processor"))
    }
    ```

    </tab>
    <tab title="Groovy" group-key="groovy">

    ```groovy
    // app/build.gradle

    plugins {
        id 'org.jetbrains.kotlin.jvm'
        id 'com.google.devtools.ksp'
    }

    dependencies {
        implementation project(':annotations')
        ksp project(':processor')
    }
    ```

    </tab>
    </tabs>

3. 在專案層級的 `settings.gradle(.kts)` 檔案中，請確認已包含所有子模組：

    <tabs group="build-script">
    <tab title="Kotlin" group-key="kotlin">

    ```kotlin
    // settings.gradle.kts

    include("annotations")
    include("app")
    include("processor")
    ```

    </tab>
    <tab title="Groovy" group-key="groovy">

    ```groovy
    // settings.gradle

    include 'annotations'
    include 'app'
    include 'processor'
    ```

    </tab>
    </tabs>

4. 在 `app` 模組中，建立 `Main.kt` 檔案並加入下列程式碼：

    ```kotlin
    // app/src/main/kotlin/Main.kt

    import com.example.annotations.HelloWorldAnnotation

    @HelloWorldAnnotation
    fun main() {
        helloWorld()
    }
    ```

    > `main()` 函式呼叫了 `helloWorld()`，即使該函式目前尚不存在。您的 IDE 會將 `helloWorld()` 醒目提示為尚未解析的參照。這是預期行為：處理器會在建置期間產生 `helloWorld()` 函式。
    >
    {style="note"}

5. 執行程式。您會在主控台中看到 `helloWorld()` 函式的輸出：

    ```text
    Hello world from function generated by KSP
    ```

    處理器會在 `GeneratedHelloWorld.kt` 檔案中產生程式碼：

    ```text
    app/build/generated/ksp/main/kotlin/GeneratedHelloWorld.kt
    ```

### 探索專案結構 {id="explore-the-project-structure"}

專案的最終檔案結構應如下所示。您可能會看到其他額外的檔案與目錄：

```text
.
├── app
│   ├── build.gradle.kts
│   └── src
│       └── main
│           └── kotlin
│               └── Main.kt
├── annotations
│   ├── build.gradle.kts
│   └── src
│       └── main
│           └── kotlin
│               └── com
│                   └── example
│                       └── annotations
│                           └── HelloWorldAnnotation.kt
├── processor
│   ├── build.gradle.kts
│   └── src
│       └── main
│           ├── kotlin
│           │   ├── HelloWorldProcessor.kt
│           │   └── HelloWorldProcessorProvider.kt
│           └── resources/META-INF/services
│               └── com.google.devtools.ksp.processing.SymbolProcessorProvider
├── build.gradle.kts
└── settings.gradle.kts
```
{collapsible="true" collapsed-title="專案結構"}

## 向處理器傳遞選項 {id="pass-options-to-processors"}

某些處理器接受可改變其產生程式碼方式的選項。若要向處理器傳遞選項，請在該使用處理器的模組的 `build.gradle(.kts)` 檔案中新增 `ksp {}` 區塊，並針對每個選項呼叫 `arg()`。KSP 會將相同的選項傳遞給該模組中的所有處理器。

[建立您自己的處理器](#create-your-own-processor)一節中的處理器接受 `greeting` 選項。若要變更問候語：

1. 在 `app` 模組的 `build.gradle(.kts)` 檔案中，新增 `ksp {}` 區塊並設定 `greeting` 選項：

    <tabs group="build-script">
    <tab title="Kotlin" group-key="kotlin">

    ```kotlin
    // app/build.gradle.kts

    ksp {
        arg("greeting", "Hi")
    }
    ```

    </tab>
    <tab title="Groovy" group-key="groovy">

    ```groovy
    // app/build.gradle

    ksp {
        arg('greeting', 'Hi')
    }
    ```

    </tab>
    </tabs>

2. 再次執行程式。輸出將顯示新的問候語：

    ```text
    Hi from function generated by KSP
    ```

## 後續步驟 {id="what-s-next"}

* 在 KSP 存儲庫中探索[此範例的完整程式碼](https://github.com/google/ksp/tree/main/examples/hello-world)。
* 在 [KSP 存儲庫](https://github.com/google/ksp/tree/main/examples)中尋找更複雜的範例。
* 了解 [KSP 如何表示程式碼](ksp-kotlin-model.md)。
* 瀏覽[支援 KSP 的程式庫](ksp-overview.md#supported-libraries)清單。