[//]: # (title: Power-assertコンパイラプラグイン)
<primary-label ref="experimental-opt-in"/>

Kotlin Power-assertコンパイラプラグインは、コンテキスト情報を含む詳細な失敗メッセージを提供することで、デバッグ体験を向上させます。
失敗メッセージ内の中間値を自動的に生成することにより、テストの記述プロセスを簡略化します。
複雑なアサーションライブラリを必要とせずに、テストが失敗した理由を理解するのに役立ちます。

以下は、このプラグインによって提供されるメッセージの例です：

```text
Incorrect length
assert(hello.length == world.substring(1, 4).length) { "Incorrect length" }
       |     |      |  |     |               |
       |     5      |  |     "orl"           3
       "Hello"      |  "world!"
                    false
```

Power-assertプラグインの主な機能：

* **強化されたエラーメッセージ**: プラグインはアサーション内の変数や部分式の値をキャプチャして表示し、失敗の原因を明確に特定します。
* **ランタイムライブラリ**: このライブラリは、`@PowerAssert`アノテーションと`CallExplanation`クラスを提供します。これらをコンパイラプラグインの変換と直接統合することで、Power-assertに対応した関数を見つけやすくし、設定を容易にします。
* **テストの簡素化**: 有益な失敗メッセージを自動生成するため、複雑なアサーションライブラリの必要性が減ります。
* **複数の関数のサポート**: デフォルトでは`assert()`関数の呼び出しを変換しますが、`require()`、`check()`、`assertTrue()`などの他の関数も変換できます。

## プラグインの適用 {id="apply-the-plugin"}

### Gradle {id="gradle"}

Power-assertプラグインを有効にするには、`build.gradle(.kts)`ファイルを次のように設定します：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
// build.gradle.kts
plugins {
    kotlin("multiplatform") version "%kotlinVersion%"
    kotlin("plugin.power-assert") version "%kotlinVersion%"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
// build.gradle
plugins {
    id 'org.jetbrains.kotlin.multiplatform' version '%kotlinVersion%'
    id 'org.jetbrains.kotlin.plugin.power-assert' version '%kotlinVersion%'
}
```

</tab>
</tabs>

Power-assertプラグインには、その動作をカスタマイズするためのいくつかのオプションが用意されています：

* **`functions`**: Power-assertプラグインが呼び出し時に変換する関数の完全修飾パスを一覧で指定します。指定しない場合、プラグインは`kotlin.assert()`の呼び出しのみを変換します。
* **`compilationFilter`**: Power-assertプラグインをどのKotlinコンパイルに適用するかを制御します。独自のカスタムフィルターを作成することも、事前定義されたオプションを使用することもできます：
  * `PowerAssertCompilationFilter.TESTS`: すべてのテストソースセットに適用されます（デフォルト）。
  * `PowerAssertCompilationFilter.ALL`: すべてのソースセットに適用されます。

  > `compilationFilter`オプションは、Power-assertプラグインが変換するGradleソースセットを指定していた非推奨の`includedSourceSets`を置き換えたものです。これら2つのオプションは排他的であり、`includedSourceSets`が指定されている場合、`compilationFilter`は無視されます。
  >
  {style="note"}

動作をカスタマイズするには、ビルドスクリプトファイルに`powerAssert {}`ブロックを追加します：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
// build.gradle.kts
powerAssert {
    functions = listOf("kotlin.assert", "kotlin.test.assertTrue", "kotlin.test.assertEquals", "kotlin.test.assertNull")
    compilationFilter = PowerAssertCompilationFilter {
        it.name in setOf("commonMain", "jvmMain", "jsMain", "nativeMain")
    }
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
// build.gradle
powerAssert {
    functions = ["kotlin.assert", "kotlin.test.assertTrue", "kotlin.test.assertEquals", "kotlin.test.assertNull"]
    compilationFilter = PowerAssertCompilationFilter {
        it.name in ["commonMain", "jvmMain", "jsMain", "nativeMain"]
    }
}
```

</tab>
</tabs>

このプラグインは[実験的（Experimental）](components-stability.md#stability-levels-explained)であるため、アプリをビルドするたびに警告が表示されます。
これらの警告を抑止するには、`powerAssert {}`ブロックを宣言する前にこの`@OptIn`アノテーションを追加します：

```kotlin
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi

@OptIn(ExperimentalKotlinGradlePluginApi::class)
powerAssert {
    ...
}
```

### Maven {id="maven"}

MavenプロジェクトでPower-assertコンパイラプラグインを有効にするには、`pom.xml`ファイルの`kotlin-maven-plugin`の`<plugin>`セクションを更新します：

```xml
<build>
    <plugins>
        <plugin>
            <artifactId>kotlin-maven-plugin</artifactId>
            <groupId>org.jetbrains.kotlin</groupId>
            <version>%kotlinVersion%</version>
            <executions>
                <execution>
                    <id>compile</id>
                    <phase>process-sources</phase>
                    <goals>
                        <goal>compile</goal>
                    </goals>
                </execution>
                <execution>
                    <id>test-compile</id>
                    <phase>process-test-sources</phase>
                    <goals>
                        <goal>test-compile</goal>
                    </goals>
                </execution>
            </executions>

            <configuration>
                <!-- Power-assertプラグインを指定 -->
                <compilerPlugins>
                    <plugin>power-assert</plugin>
                </compilerPlugins>
            </configuration>

            <!-- Power-assertプラグインの依存関係を追加 -->
            <dependencies>
                <dependency>
                    <groupId>org.jetbrains.kotlin</groupId>
                    <artifactId>kotlin-maven-power-assert</artifactId>
                    <version>%kotlinVersion%</version>
                </dependency>
            </dependencies>
        </plugin>
    </plugins>
</build>
```

`function`オプションを使用して、Power-assertプラグインが変換する関数をカスタマイズできます。
例えば、`kotlin.test.assertTrue()`や`kotlin.test.assertEquals()`などを含めることができます。
指定しない場合、デフォルトでは`kotlin.assert()`の呼び出しのみが変換されます。

このオプションは`kotlin-maven-plugin`の`<configuration>`セクションで指定します：

```xml
<configuration>
    <!-- 変換する関数を指定 -->
    <pluginOptions>
        <option>power-assert:function=kotlin.assert</option>
        <option>power-assert:function=kotlin.test.assertTrue</option>
        <option>power-assert:function=kotlin.test.AssertEquals</option>
    </pluginOptions>
</configuration>
```

## Power-assertプラグインの使用 {id="use-the-power-assert-plugin"}

このセクションでは、Power-assertコンパイラプラグインの使用例を紹介します。

これらすべての例に対応するビルドスクリプトファイル（`build.gradle.kts`または`pom.xml`）の完全なコードを参照してください：

<tabs group="build-script">
<tab title="Gradle (Kotlin)" group-key="kotlin">

```kotlin
// build.gradle.kts

import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi

plugins {
    kotlin("multiplatform") version "%kotlinVersion%"
    kotlin("plugin.power-assert") version "%kotlinVersion%"
}

group = "com.example"
version = "1.0-SNAPSHOT"

repositories {
    mavenCentral()
}

dependencies {
    testImplementation(kotlin("test"))
}

tasks.test {
    useJUnitPlatform()
}

@OptIn(ExperimentalKotlinGradlePluginApi::class)
powerAssert {
    functions = listOf("kotlin.assert", "kotlin.test.assertEquals", "kotlin.test.assertTrue", "kotlin.test.assertNull", "kotlin.require", "com.example.AssertScope.assert")
}
```
{initial-collapse-state="collapsed" collapsible="true"}

</tab>
<tab title="Gradle (Groovy)" group-key="groovy">

```groovy
// build.gradle
plugins {
    id 'org.jetbrains.kotlin.multiplatform' version '%kotlinVersion%'
    id 'org.jetbrains.kotlin.plugin.power-assert' version '%kotlinVersion%'
}

group = 'com.example'
version = '1.0-SNAPSHOT'

repositories {
    mavenCentral()
}

dependencies {
    testImplementation 'org.jetbrains.kotlin:kotlin-test'
}

test {
    useJUnitPlatform()
}

powerAssert {
    functions = [
            'kotlin.assert',
            'kotlin.test.assertEquals',
            'kotlin.test.assertTrue',
            'kotlin.test.assertNull',
            'kotlin.require',
            'com.example.AssertScope.assert'
    ]
}
```
{initial-collapse-state="collapsed" collapsible="true"}

</tab>
<tab title="Maven" group-key="maven">

```xml
<!-- pom.xml -->
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <groupId>com.example</groupId>
    <artifactId>maven-power-assert-plugin-demo</artifactId>
    <version>1.0-SNAPSHOT</version>

    <properties>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
        <kotlin.code.style>official</kotlin.code.style>
        <kotlin.compiler.jvmTarget>1.8</kotlin.compiler.jvmTarget>
    </properties>

    <repositories>
        <repository>
            <id>mavenCentral</id>
            <url>https://repo1.maven.org/maven2/</url>
        </repository>
    </repositories>

    <build>
        <sourceDirectory>src/main/kotlin</sourceDirectory>
        <testSourceDirectory>src/test/kotlin</testSourceDirectory>
        <plugins>
            <plugin>
                <groupId>org.jetbrains.kotlin</groupId>
                <artifactId>kotlin-maven-plugin</artifactId>
                <version>%kotlinVersion%</version>
                <executions>
                    <execution>
                        <id>compile</id>
                        <phase>compile</phase>
                        <goals>
                            <goal>compile</goal>
                        </goals>
                    </execution>
                    <execution>
                        <id>test-compile</id>
                        <phase>test-compile</phase>
                        <goals>
                            <goal>test-compile</goal>
                        </goals>
                    </execution>
                </executions>

                <configuration>
                    <compilerPlugins>
                        <plugin>power-assert</plugin>
                    </compilerPlugins>

                    <pluginOptions>
                        <option>power-assert:function=kotlin.assert</option>
                        <option>power-assert:function=kotlin.require</option>
                        <option>power-assert:function=kotlin.test.assertTrue</option>
                        <option>power-assert:function=kotlin.test.assertEquals</option>
                        <option>power-assert:function=kotlin.test.assertNull</option>
                        <option>power-assert:function=com.example.AssertScope.assert</option>
                    </pluginOptions>
                </configuration>

                <dependencies>
                    <dependency>
                        <groupId>org.jetbrains.kotlin</groupId>
                        <artifactId>kotlin-maven-power-assert</artifactId>
                        <version>%kotlinVersion%</version>
                    </dependency>
                </dependencies>

            </plugin>
            <plugin>
                <artifactId>maven-surefire-plugin</artifactId>
                <version>2.22.2</version>
            </plugin>
            <plugin>
                <artifactId>maven-failsafe-plugin</artifactId>
                <version>2.22.2</version>
            </plugin>
            <plugin>
                <groupId>org.codehaus.mojo</groupId>
                <artifactId>exec-maven-plugin</artifactId>
                <version>1.6.0</version>
                <configuration>
                    <mainClass>MainKt</mainClass>
                </configuration>
            </plugin>
        </plugins>
    </build>

    <dependencies>
        <dependency>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-test-junit5</artifactId>
            <version>%kotlinVersion%</version>
            <scope>test</scope>
        </dependency>
        <dependency>
            <groupId>org.junit.jupiter</groupId>
            <artifactId>junit-jupiter</artifactId>
            <version>5.10.0</version>
            <scope>test</scope>
        </dependency>
        <dependency>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-stdlib</artifactId>
            <version>%kotlinVersion%</version>
        </dependency>
    </dependencies>
</project>
```
{initial-collapse-state="collapsed" collapsible="true"}

</tab>
</tabs>

### `@PowerAssert`でアノテーションされた関数 {id="powerassert-annotated-functions"}

関数に`@PowerAssert`がアノテーションされている場合、Power-assertプラグインはその呼び出しを自動的に変換します。
ビルド設定で関数を登録する必要はありません。

アサーション関数を独自に宣言するときに`@PowerAssert`アノテーションを追加することも、[Power-assertをサポートするライブラリ](#add-support-for-power-assert-to-your-library)を使用してアノテーション付きの関数を利用することもできます。

詳細な失敗メッセージを取得するには、プロジェクトでPower-assertプラグインを有効にした状態で関数を呼び出します：

```kotlin
import kotlin.test.Test

data class Mascot(val name: String)

class SampleTest {

    @Test
    fun testAnnotatedFunction() {
        val subject: Any? = Mascot(name = "Unknown")
        // ライブラリ内で assertThat() に @PowerAssert が付与されている場合、
        // プラグインはこの呼び出しを自動的に変換します
        assertThat(subject) {
            require(subject is Mascot)
            check(subject.name == "Kodee")
        }
    }
}
```

プラグインは、中間の式の値を含む詳細な失敗メッセージを提供します：

```text
check(subject.name == "Kodee")
      |       |    |
      |       |    false
      |       "Unknown"
      Mascot(name=Unknown)
```

### assert関数 {id="assert-function"}

`assert()`関数を使用した次のテストを考えてみましょう：

```kotlin
import kotlin.test.Test

class SampleTest {

    @Test
    fun testFunction() {
        val hello = "Hello"
        val world = "world!"
        assert(hello.length == world.substring(1, 4).length) { "Incorrect length" }
    }
}
```

Power-assertプラグインを有効にして`testFunction()`テストを実行すると、次のようなわかりやすい失敗メッセージが表示されます：

```text
Incorrect length
assert(hello.length == world.substring(1, 4).length) { "Incorrect length" }
       |     |      |  |     |               |
       |     5      |  |     "orl"           3
       "Hello"      |  "world!"
                    false
```

より完全なエラーメッセージを取得するには、変数をテスト関数のパラメータ内に常にインライン展開してください。
次のテスト関数を考えてみましょう：

```kotlin
class ComplexExampleTest {

    data class Person(val name: String, val age: Int)

    @Test
    fun testComplexAssertion() {
        val person = Person("Alice", 10)
        val isValidName = person.name.startsWith("A") && person.name.length > 3
        val isValidAge = person.age in 21..28
        assert(isValidName && isValidAge)
    }
}
```

実行されたコードの出力には、問題の原因を見つけるのに十分な情報が含まれていません：

```text
assert(isValidName && isValidAge)
       |              |
       true           false
```

変数を`assert()`関数内にインライン化します：

```kotlin
class ComplexExampleTest {

    data class Person(val name: String, val age: Int)

    @Test
    fun testComplexAssertion() {
        val person = Person("Alice", 10)
        assert(person.name.startsWith("A") && person.name.length > 3 && person.age > 20 && person.age < 29)
    }
}
```

実行後、何が問題だったのかについてより明確な情報が得られます：

```text
assert(person.name.startsWith("A") && person.name.length > 3 && person.age > 20 && person.age < 29)
       |      |    |                  |      |    |      |      |      |   |
       |      |    true               |      |    5      true   |      10  false
       |      "Alice"                 |      "Alice"            Person(name=Alice, age=10)
       Person(name=Alice, age=10)     Person(name=Alice, age=10)
```

### assert関数以外のサポート {id="beyond-assert-function"}

Power-assertプラグインは、デフォルトで変換される`assert`だけでなく、様々な関数を変換できます。
最後のパラメータとして`String`または`() -> String`の値を受け取ることができるシグネチャを持っていれば、`require()`、`check()`、`assertTrue()`、`assertEqual()`などの関数も変換できます。

テストで新しい関数を使用する前に、ビルドファイルに関数を追加してください。
例えば、`require()`関数の場合は次のようになります：

<tabs group="build-script">
<tab title="Gradle (Kotlin)" group-key="kotlin">

```kotlin
// build.gradle.kts
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi

@OptIn(ExperimentalKotlinGradlePluginApi::class)
powerAssert {
    functions = listOf("kotlin.assert", "kotlin.require")
}
```

</tab>
<tab title="Gradle (Groovy)" group-key="groovy">

```groovy
powerAssert {
    functions = [
            'kotlin.assert',
            'kotlin.require'
    ]
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<!-- pom.xml -->
<configuration>
    <pluginOptions>
        <option>power-assert:function=kotlin.assert</option>
        <option>power-assert:function=kotlin.require</option>
    </pluginOptions>
</configuration>
```
</tab>
</tabs>

関数を追加した後は、テストで使用できます：

```kotlin
class RequireExampleTest {

    @Test
    fun testRequireFunction() {
        val value = ""
        require(value.isNotEmpty()) { "Value should not be empty" }
    }
}
```

この例の出力では、Power-assertプラグインを使用して、失敗したテストに関する詳細情報が提供されます：

```text
Value should not be empty
require(value.isNotEmpty()) { "Value should not be empty" }
        |     |
        ""    false
```

メッセージには失敗につながった中間値が表示され、デバッグが容易になります。

<!-- ### Function call tracing

The plugin supports function call tracing, which is similar to Rust's `dbg!` macro.
Use it to trace and print function calls and their results:

```kotlin
class FunctionTrailingExampleTest {

    fun exampleFunction(x: Int, y: Int): Int {
        return x + y
    }

    @Test
    fun testFunctionCallTracing() {
        assert(exampleFunction(2, 3) + exampleFunction(1, 2) == 9)
    }
}
```

The output shows the intermediate results of functions calls:

```text
assert(exampleFunction(2, 3) + exampleFunction(1, 2) == 9)
       |                     | |                     |
       5                     8 3                     false
```
-->

### ソフトアサーション（Soft assertions） {id="soft-assertions"}

Power-assertプラグインは、テストを即座に失敗させるのではなく、アサーションの失敗を収集してテスト実行の最後にまとめて報告する「ソフトアサーション」をサポートしています。
これは、最初のエラーで停止することなく、1回の実行ですべてのアサーションの失敗を確認したい場合に便利です。

ソフトアサーションを有効にするには、エラーメッセージを収集する方法を実装します：

```kotlin
fun <R> assertSoftly(block: AssertScope.() -> R): R {
    val scope = AssertScopeImpl()
    val result = scope.block()
    if (scope.errors.isNotEmpty()) {
        throw AssertionError(scope.errors.joinToString("\n"))
    }
    return result
}

interface AssertScope {
    fun assert(assertion: Boolean, message: (() -> String)? = null)
}

class AssertScopeImpl : AssertScope {
    val errors = mutableListOf<String>()
    override fun assert(assertion: Boolean, message: (() -> String)?) {
        if (!assertion) {
            errors.add(message?.invoke() ?: "Assertion failed")
        }
    }
}
```

これらの関数をビルドファイルに追加して、Power-assertプラグインで使用できるようにします：

<tabs group="build-script">
<tab title="Gradle (Kotlin)" group-key="kotlin">

```kotlin
// build.gradle.kts
import org.jetbrains.kotlin.gradle.ExperimentalKotlinGradlePluginApi

@OptIn(ExperimentalKotlinGradlePluginApi::class)
powerAssert {
    functions = listOf("kotlin.assert", "kotlin.test.assert", "com.example.AssertScope.assert")
}
```

</tab>
<tab title="Gradle (Groovy)" group-key="groovy">

```groovy
powerAssert {
    functions = [
            'kotlin.assert',
            'kotlin.test.assert',
            'com.example.AssertScope.assert'
    ]
}
```

</tab>
<tab title="Maven" group-key="maven">

```xml
<!-- pom.xml -->
<configuration>
    <pluginOptions>
        <option>power-assert:function=kotlin.assert</option>
        <option>power-assert:function=kotlin.require</option>
        <option>power-assert:function=com.example.AssertScope.assert</option>
    </pluginOptions>
</configuration>
```
</tab>
</tabs>

> `AssertScope.assert()`関数を宣言したパッケージの完全修飾名を指定する必要があります。
>
{style="tip"}

その後、テストコード内でこれを使用できます：

```kotlin
// assertSoftly() 関数をインポート
import com.example.assertSoftly

class SoftAssertExampleTest1 {

    data class Employee(val name: String, val age: Int, val salary: Int)

    @Test
    fun `test employees data`() {
        val employees = listOf(
            Employee("Alice", 30, 60000),
            Employee("Bob", 45, 80000),
            Employee("Charlie", 55, 40000),
            Employee("Dave", 150, 70000)
        )

        assertSoftly {
            for (employee in employees) {
                assert(employee.age < 100) { "${employee.name} has an invalid age: ${employee.age}" }
                assert(employee.salary > 50000) { "${employee.name} has an invalid salary: ${employee.salary}" }
            }
        }
    }
}
```

出力では、すべての`assert()`関数のエラーメッセージが順次出力されます：

```text
Charlie has an invalid salary: 40000
assert(employee.salary > 50000) { "${employee.name} has an invalid salary: ${employee.salary}" }
       |        |      |
       |        40000  false
       Employee(name=Charlie, age=55, salary=40000)

Dave has an invalid age: 150
assert(employee.age < 100) { "${employee.name} has an invalid age: ${employee.age}" }
       |        |   |
       |        150 false
       Employee(name=Dave, age=150, salary=70000)
```

## ライブラリにPower-assertのサポートを追加する {id="add-support-for-power-assert-to-your-library"}

ライブラリの作者であれば、Power-assertランタイムライブラリの`@PowerAssert`アノテーションと`CallExplanation`クラスを使用して、自身のライブラリにそのまま使える（out-of-the-box）Power-assertサポートを追加できます。

### `@PowerAssert`アノテーション {id="the-powerassert-annotation"}

[`@PowerAssert`アノテーション](https://github.com/JetBrains/kotlin/blob/master/plugins/power-assert/power-assert-runtime/src/commonMain/kotlin/kotlin/powerassert/PowerAssert.kt)は、関数がPower-assertに対応していることを示します。ライブラリのユーザーのプロジェクトにPower-assertコンパイラプラグインが導入されていれば、アノテーションが付与された関数を呼び出す際に、追加のビルド設定なしで呼び出しが自動的に変換されます。

ライブラリにPower-assertのサポートを追加するには：

1. ビルドファイルで[Power-assertプラグインを適用します](#apply-the-plugin)。
2. Mavenの場合は、Power-assertランタイムライブラリを依存関係として追加します：

   ```xml
   <!-- pom.xml -->
   <dependencies>
       <dependency>
           <groupId>org.jetbrains.kotlin</groupId>
           <artifactId>kotlin-power-assert-runtime</artifactId>
           <version>%kotlinVersion%</version>
       </dependency>
   </dependencies>
   ```

   Gradleの場合、この依存関係はPower-assertコンパイラプラグインによって自動的に追加されます。

3. アサーション関数に`@PowerAssert`を付与します：

   ```kotlin
   import kotlin.powerassert.PowerAssert
   import kotlin.powerassert.toDefaultMessage
   import kotlin.contracts.ExperimentalContracts
   import kotlin.contracts.contract
   
   @OptIn(ExperimentalContracts::class)
   @PowerAssert
   fun powerAssert(condition: Boolean, @PowerAssert.Ignore message: String? = null) {
       contract { returns() implies condition }
       if (!condition) {
           val explanation = PowerAssert.explanation
               ?: fail(message)
   
           val equalityErrors = buildList {
               for (expression in explanation.expressions) {
                   if (expression is EqualityExpression && expression.value == false) {
                       add(expression)
                   }
               }
           }

           val failureMessage = buildString {
               if (message?.isNotBlank() == true) appendLine(message)
               append(explanation.toDefaultMessage())
           }

           fail(failureMessage, equalityErrors)
       }
   }
   ```

    * `PowerAssert.explanation`プロパティを使用すると、呼び出し元（コールサイト）の情報を含む`CallExplanation`オブジェクトにアクセスできます。
    * `toDefaultMessage()`関数は、標準的なPower-assertの失敗メッセージをレンダリングします。
    * `message`パラメータに付与された`@PowerAssert.Ignore`アノテーションは、そのパラメータを失敗メッセージから除外します。

コンパイラプラグインは`@PowerAssert`アノテーションを検出し、コンパイル時に関数の呼び出しを変換します。

> 完全な例については、[`kotlin-test-power-assert`](https://github.com/bnorm/power-assert-examples/tree/main/kotlin-test-power-assert)プロジェクトを参照してください。
>
{style="tip"}

### `CallExplanation`クラス {id="the-callexplanation-class"}

[`CallExplanation`](https://github.com/JetBrains/kotlin/blob/master/plugins/power-assert/power-assert-runtime/src/commonMain/kotlin/kotlin/powerassert/CallExplanation.kt)クラスは、中間式の値を含む呼び出し元（コールサイト）の詳細情報を提供します。
これにより、アサーション失敗時の動的なメッセージレンダリングや、外部ツールとのより優れた統合が可能になります。

ライブラリ内の関数に`@PowerAssert`が付与され、コンパイラプラグインが適用されている場合、変換は各呼び出し元で自動的に実行されます。`PowerAssert.explanation`プロパティにより、関数本体の内部から`CallExplanation`オブジェクトへのアクセスが可能になります。

> アノテーションが付与された関数がJavaから呼び出された場合、Power-assertプラグインが適用されていないプロジェクトから呼び出された場合、または[リフレクション](reflection.md)経由で呼び出された場合、`PowerAssert.explanation`プロパティは`null`を返すことがあります。
>
{style="note"}

以下は、`@PowerAssert`アノテーション付き関数内で`CallExplanation`を使用してソースコード情報を抽出し、カスタムの失敗メッセージを構築する方法の例です：

```kotlin
package kotlinx.test.fluent

import kotlin.powerassert.PowerAssert
import kotlin.contracts.ExperimentalContracts
import kotlin.contracts.contract

@PowerAssert
fun AssertScope<*>.check(condition: Boolean) {
    if (!condition) {
        val explanation = PowerAssert.explanation
        val message = if (explanation == null) null else {
            val conditionArg = explanation.arguments.last()!!
            val source = explanation.source.substring(conditionArg.startOffset, conditionArg.endOffset)
            "Condition failed: $source"
        }
        collect(message, explanation)
    }
}

@OptIn(ExperimentalContracts::class)
@PowerAssert
fun AssertScope<*>.require(condition: Boolean) {
    contract { returns() implies condition }
    if (!condition) {
        val explanation = PowerAssert.explanation
        val message = if (explanation == null) null else {
            val conditionArg = explanation.arguments.last()!!
            val source = explanation.source.substring(conditionArg.startOffset, conditionArg.endOffset)
            "Condition failed: $source"
        }
        fail(message, explanation)
    }
}
```

この例では、`check()`関数は後で報告するために失敗を収集し、`require()`関数は即座に失敗させます。どちらの関数も`CallExplanation`を使用して失敗した条件のソースコードを抽出し、失敗メッセージに含めています。

> 完全な例については、[`fluent-assert`](https://github.com/bnorm/power-assert-examples/tree/main/fluent-assert)プロジェクトを参照してください。
>
{style="tip"}

## 次のステップ {id="what-s-next"}

サンプルプロジェクトをご覧ください：

* [プラグインが有効化されたシンプルなプロジェクト](https://github.com/JetBrains/kotlin/tree/master/libraries/tools/kotlin-gradle-plugin-integration-tests/src/test/resources/testProject/powerAssertSourceSets)
* [複数のソースセットを持つより複雑なプロジェクト](https://github.com/JetBrains/kotlin/tree/master/libraries/tools/kotlin-gradle-plugin-integration-tests/src/test/resources/testProject/powerAssertSimple)
* [ランタイムライブラリの機能を試すためのサンプルコレクション](https://github.com/bnorm/power-assert-examples#power-assert-examples)