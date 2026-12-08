[//]: # (title: Lincheck 入門)
[//]: # (description: このクイックスタートでは、Lincheck のセットアップ、最初の Lincheck テストの記述、)
[//]: # (およびテストレポートの解釈について説明します。)

このクイックスタートでは、Lincheck のセットアップ、最初の Lincheck テストの記述、およびテストレポートの解釈について説明します。

ここでは以下の内容を行います。
* 新しい IntelliJ IDEA プロジェクトを作成し、Lincheck をインストールする。
* 最初の並行テスト（concurrent test）を作成し、Lincheck で実行する。
* 並行データ構造を作成し、2 つのテスト戦略を使用して Lincheck でテストする。

## プロジェクトの作成 {id="create-a-project"}

IntelliJ IDEA で既存の Kotlin プロジェクトを開くか、
[新しく作成](https://kotlinlang.org/docs/jvm-get-started.html)してください。

## 依存関係の追加 {id="add-dependencies"}

プロジェクトで Lincheck を使用するには、対応する依存関係をビルド設定に追加します。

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

## 最初のテストを作成する {id="write-your-first-test"}

基本的な並行テストでは、各スレッドで実行すべき操作と期待されるアサーションを記述したテスト関数を作成します。Lincheck は[モデル検査（model checking）](lincheck-testing-strategies.md#model-checking)を使用してプログラムで発生し得るスレッドのインターリーブ（交互実行）を探索し、誤った動作が発生した場合にはエラーレポートを提供します。

1. `src/test` ディレクトリに `CounterTest.kt` ファイルを作成します。
2. `org.jetbrains.lincheck`、`kotlinx.concurrent`、および `kotlin.test` ライブラリをインポートします。

   ```kotlin
   import org.jetbrains.lincheck.Lincheck
   import kotlin.test.*
   import kotlin.concurrent.thread
   ```

3. 変数を 1 つ作成し、その変数を操作する 2 つのスレッドを作成するテストを記述します。

   ```kotlin
   class CounterTest {
       @Test // テスト関数の宣言
       fun test() = Lincheck.runConcurrentTest {
           var counter = 0
   
           // カウンターを並行してインクリメント
           val t1 = thread { counter++ }
           val t2 = thread { counter++ }
   
           // スレッドの終了を待機
           t1.join()
           t2.join()
   
           // 両方のインクリメントが適用されたことを確認
           assertEquals(2, counter)
       }
   }
   ```

4. テストを実行します。Lincheck は誤った動作を引き起こしたスレッドのインターリーブを含むレポートを生成します。

    > エラートレースを可視化するには、[Lincheck プラグイン](https://plugins.jetbrains.com/plugin/24171-lincheck)を
    > インストールしてください。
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

    Lincheck は、いずれかの `inc()` 操作が `counter` の値を上書きしてしまうスレッドのインターリーブを検出しました。
    <deflist collapsible="true">
        <def title="ステップごとのレポート解説" default-state="collapsed">
        <list type="decimal">
            <li> スレッド 2 で、JVM が初期の <code>counter</code> 値を読み取ります。</li>
            <li> 実行がスレッド 2 からスレッド 1 に切り替わります。</li>
            <li> スレッド 1 で、JVM がカウンターをインクリメントします。<code>inc()</code> 操作のすべてのステップ（変数からの値の読み取り、値のインクリメント、変数への値の書き戻し）が中断されることなく実行されます。</li>
            <li> 実行がスレッド 2 に切り戻されます。</li>
            <li> スレッド 2 で、JVM はステップ 1 で取得した値をインクリメントし、その結果を <code>counter</code> 変数に書き込みます。</li>
            </list>
            </def>
    </deflist>

## データ構造のテストを作成する {id="write-a-test-for-a-data-structure"}

基本的な並行テストに加えて、Lincheck は並行データ構造をテストするための[宣言的アプローチ](lincheck-how-to-test-data-structures.md)をサポートしています。

Lincheck でデータ構造をテストするには、その構造の並行メソッドとテスト関数を宣言するだけです。Lincheck はランダムな並行シナリオを生成して実行し、エラーレポートを提供します。

このセクションでは、シンプルなカウンターをテストします。

1. `src/test` ディレクトリに `CounterStructureTest.kt` ファイルを作成します。
2. `lincheck.datastructures` および `kotlin.test` ライブラリをインポートします。

   ```kotlin
   import org.jetbrains.lincheck.Lincheck
   import org.jetbrains.lincheck.datastructures.Operation
   import kotlin.test.Test
   ```

3. `Counter` 構造を作成します。

   ```kotlin
   class Counter {
       var value = 0
   
       fun inc(): Int = ++value
       fun dec(): Int = --value
   }
   ```
   
4. `CounterStructureTest` クラスを作成します。データ構造の初期状態を設定し、構造の並行操作に `@Operation` アノテーションを付与します。

   ```kotlin
   class CounterStructureTest {
       private val c = Counter()
   
       @Operation
       fun inc() = c.inc()
   
       @Operation
       fun dec() = c.dec()
   }
   ```

5. `CounterStructureTest` クラス内で、`Lincheck.runConcurrentTest()` を呼び出すテスト関数を宣言します。

   ```kotlin
   @Test
   fun test() = Lincheck.runConcurrentTest(this::class)
   ```

6. テストを実行します。Lincheck が誤った動作を検出した場合、バグを露呈させた並行シナリオをレポートします。

    ```text
    | ------------------- |
    | Thread 1 | Thread 2 |
    | ------------------- |
    | inc(): 1 | inc(): 1 |
    | ------------------- |
    ```

## 次のステップ {id="what-s-next"}

Lincheck での[並行データ構造のテストに対する宣言的アプローチ](lincheck-how-to-test-data-structures.md)について学びましょう。