[//]: # (title: Lincheck 入門)
[//]: # (description: 本快速入門指南將引導你設定 Lincheck、撰寫你的第一個 Lincheck 測試，)
[//]: # (並解讀測試報告。)

本快速入門指南將引導你設定 Lincheck、撰寫你的第一個 Lincheck 測試，並解讀測試報告。

你將會：
* 建立一個新的 IntelliJ IDEA 專案並安裝 Lincheck。
* 撰寫你的第一個並行測試並使用 Lincheck 執行。
* 建立一個並行資料結構，並使用兩種測試策略透過 Lincheck 進行測試。

## 建立專案 {id="create-a-project"}

在 IntelliJ IDEA 中開啟現有的 Kotlin 專案，或[建立新專案](https://kotlinlang.org/docs/jvm-get-started.html)。

## 新增相依性 {id="add-dependencies"}

若要在專案中使用 Lincheck，請將相應的相依性新增至你的組建組態中：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
// build.gradle.kts
repositories {
    mavenCentral()
}

dependencies {
    testImplementation("org.jetbrains.lincheck:lincheck:%lincheckVersion%")
    testImplementation(kotlin("test"))
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
// build.gradle
repositories {
    mavenCentral()
}

dependencies {
    testImplementation "org.jetbrains.lincheck:lincheck:%lincheckVersion%"
    testImplementation "org.jetbrains.kotlin:kotlin-test"
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<!-- pom.xml -->
<project>
    <dependencies>
         <dependency>
             <groupId>org.jetbrains.lincheck</groupId>
             <artifactId>lincheck</artifactId>
             <version>%lincheckVersion%</version>
             <scope>test</scope>
         </dependency>
         <dependency>
             <groupId>org.jetbrains.kotlin</groupId>
             <artifactId>kotlin-test</artifactId>
             <scope>test</scope>
         </dependency>
    </dependencies>
    ...
</project>
```

</tab>
</tabs>

## 撰寫你的第一個測試 {id="write-your-first-test"}

對於基本的並行測試，請建立一個測試函式，描述每個執行緒中應執行的操作以及預期的斷言。Lincheck 會使用[模型檢查](lincheck-testing-strategies.md#model-checking)探索程式可能出現的執行緒交錯情況，並在發生不正確行為時提供錯誤報告。

1. 在 `src/test` 目錄中，建立一個 `CounterTest.kt` 檔案。
2. 匯入 `org.jetbrains.lincheck`、`kotlinx.concurrent` 和 `kotlin.test` 程式庫：

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterTest.kt" include-lines="3-5" }

3. 撰寫一個測試，建立一個變數以及兩個操作該變數的執行緒：

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterTest.kt" include-symbol="CounterTest" }

4. 執行測試。Lincheck 會產生一份報告，其中包含導致不正確行為的執行緒交錯：

    > 安裝 [Lincheck 外掛程式](https://plugins.jetbrains.com/plugin/24171-lincheck)以
    > 將錯誤追蹤視覺化。
    > 
    {style="note"}
   
    ```text
    | ------------------------------------------------------------------------------- |
    |                   Main Thread                   |   Thread 1    |   Thread 2    |
    | ------------------------------------------------------------------------------- |
    | thread(block = Lambda#2): Thread#1              |               |               |
    | thread(block = Lambda#3): Thread#2              |               |               |
    | switch (reason: waiting for Thread 1 to finish) |               |               |
    |                                                 |               | run()         |
    |                                                 |               |   counter ➜ 0 |
    |                                                 |               |   switch      |
    |                                                 | run()         |               |
    |                                                 |   counter ➜ 0 |               |
    |                                                 |   counter = 1 |               |
    |                                                 |               |   counter = 1 |
    | Thread#1.join()                                 |               |               |
    | Thread#2.join()                                 |               |               |
    | counter.element ➜ 1                             |               |               |
    | assertEquals(2, 1): threw AssertionFailedError  |               |               |
    | ------------------------------------------------------------------------------- |
    ```

    Lincheck 發現了一種執行緒交錯情況，其中一個 `inc()` 操作覆寫了 `counter` 的值。
    <deflist collapsible="true">
        <def title="逐步報告說明" default-state="collapsed">
        <list type="decimal">
            <li> 在 Thread 2 中，JVM 讀取了初始的 <code>counter</code> 值。</li>
            <li> 執行從 Thread 2 切換到 Thread 1。</li>
            <li> 在 Thread 1 中，JVM 遞增計數器。<code>inc()</code> 操作的所有步驟均不中斷地執行：從變數中讀取值、遞增該值，並將值寫回變數。</li>
            <li> 執行切換回 Thread 2。</li>
            <li> 在 Thread 2 中，JVM 遞增在步驟 1 取得的值，並將結果寫入 <code>counter</code> 變數。</li>
            </list>
            </def>
    </deflist>

## 為資料結構撰寫測試 {id="write-a-test-for-a-data-structure"}

除了基本的並行測試外，Lincheck 還支援以[宣告式方法](lincheck-how-to-test-data-structures.md)測試並行資料結構。

若要在 Lincheck 中測試資料結構，你只需宣告該結構的並行方法和一個測試函式。Lincheck 會產生並執行隨機並行情境，並提供錯誤報告。

在本節中，你將測試一個簡單的計數器：

1. 在 `src/test` 目錄中，建立一個 `CounterStructureTest.kt` 檔案。
2. 匯入 `lincheck.datastructures` 與 `kotlin.test` 程式庫：

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-lines="3,5-6" }

3. 建立一個 `Counter` 結構：

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="Counter" }
   
4. 建立一個 `CounterStructureTest` 類別。設定結構的初始狀態，並使用 `@Operation` 註解標記結構的並行操作：

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-lines="15-22,37" }

5. 在 `CounterStructureTest` 類別中，宣告一個呼叫 `Lincheck.runConcurrentTest()` 的測試函式。

   ```kotlin
   ```
   { src="kotlinx-lincheck/CounterStructureTest.kt" include-symbol="CounterStructureTest.test" }

6. 執行測試。若 Lincheck 偵測到不正確的行為，它會回報暴露出此錯誤的並行情境。

    ```text
    | ------------------- |
    | Thread 1 | Thread 2 |
    | ------------------- |
    | inc(): 1 | inc(): 1 |
    | ------------------- |
    ```

## 下一步 {id="what-s-next"}

了解 Lincheck 中[測試並行資料結構的宣告式方法](lincheck-how-to-test-data-structures.md)。