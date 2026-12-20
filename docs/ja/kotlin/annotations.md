[//]: # (title: アノテーション)

アノテーション（Annotations）は、コード内の要素にメタデータを付加するために使用できるタグです。ツールやフレームワークは、コンパイル時や実行時にこのメタデータを処理し、それに基づいてさまざまなアクションを実行します。

コードにアノテーションを付加することで、ボイラープレートコードの生成、コーディング標準の強制、ドキュメントの記述といった一般的なタスクを簡素化および自動化できます。

> 独自のアノテーションプロセッサを開発したい場合は、[Kotlin Symbol Processing (KSP)](ksp-overview.md) API を使用できます。
>
{style="tip"}

## 宣言 {id="declaration"}

アノテーションは特殊なクラスの一種です。アノテーションを宣言するには、クラス宣言の前に `annotation` キーワードを使用します。

```kotlin
annotation class Fancy
```

アノテーションクラスにメタアノテーションを付加することで、アノテーションの追加属性を指定できます。

  * [`@Target`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.annotation/-target/index.html) は、そのアノテーションを付加できる要素の種別（クラス、関数、プロパティ、式など）を指定します。
  * [`@Retention`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.annotation/-retention/index.html) は、アノテーションがコンパイル済みのクラスファイルに保存されるかどうか、また実行時にリフレクションを通じて参照できるかどうかを指定します（デフォルトでは両方とも true です）。
  * [`@Repeatable`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.annotation/-repeatable/index.html) は、単一の要素に対して同じアノテーションを複数回使用することを許可します。
  * [`@MustBeDocumented`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.annotation/-must-be-documented/index.html) は、アノテーションがパブリック API の一部であり、生成される API ドキュメントに表示されるクラスまたはメソッドのシグネチャに含まれるべきであることを指定します。

```kotlin
@Target(AnnotationTarget.CLASS, AnnotationTarget.FUNCTION,
        AnnotationTarget.TYPE_PARAMETER, AnnotationTarget.VALUE_PARAMETER,
        AnnotationTarget.EXPRESSION)
@Retention(AnnotationRetention.SOURCE)
@MustBeDocumented
annotation class Fancy
```

## 使用法 {id="usage"}

```kotlin
@Fancy class Foo {
    @Fancy fun baz(@Fancy foo: Int): Int {
        return (@Fancy 1)
    }
}
```

クラスのプライマリコンストラクタにアノテーションを付加する必要がある場合は、コンストラクタ宣言に `constructor` キーワードを追加し、その前にアノテーションを追加する必要があります。

```kotlin
class Foo @Inject constructor(dependency: MyDependency) { ... }
```

プロパティのアクセサにもアノテーションを付加できます。

```kotlin
class Foo {
    var x: MyDependency? = null
        @Inject set
}
```

## コンストラクタ {id="constructors"}

アノテーションはパラメータを受け取るコンストラクタを持つことができます。

```kotlin
annotation class Special(val why: String)

@Special("example") class Foo {}
```

許可されているパラメータの型は以下のとおりです。

 * Java のプリミティブ型に対応する型（Int、Long など）
 * 文字列（Strings）
 * クラス（`Foo::class`）
 * 列挙型（Enums）
 * 他のアノテーション
 * 上記に挙げた型の配列

JVM はアノテーションの属性値として `null` を格納することをサポートしていないため、アノテーションパラメータに null 許容型を指定することはできません。

あるアノテーションが別のアノテーションのパラメータとして使用される場合、その名前に `@` 文字は付きません。

```kotlin
annotation class ReplaceWith(val expression: String)

annotation class Deprecated(
        val message: String,
        val replaceWith: ReplaceWith = ReplaceWith(""))

@Deprecated("This function is deprecated, use === instead", ReplaceWith("this === other"))
```

アノテーションの引数としてクラスを指定する必要がある場合は、Kotlin クラス（[KClass](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.reflect/-k-class/index.html)）を使用します。Kotlin コンパイラはこれを自動的に Java クラスに変換するため、Java コード側からもアノテーションや引数に通常通りアクセスできます。

```kotlin

import kotlin.reflect.KClass

annotation class Ann(val arg1: KClass<*>, val arg2: KClass<out Any>)

@Ann(String::class, Int::class) class MyClass
```

## インスタンス化 {id="instantiation"}

Java では、アノテーション型はインターフェースの一形態であるため、それを実装してインスタンスを使用することができます。
このメカニズムの代替として、Kotlin では任意のコード内でアノテーションクラスのコンストラクタを呼び出し、生成されたインスタンスを同様に使用することができます。

```kotlin
annotation class InfoMarker(val info: String)

fun processInfo(marker: InfoMarker): Unit = TODO()

fun main(args: Array<String>) {
    if (args.isNotEmpty())
        processInfo(getAnnotationReflective(args))
    else
        processInfo(InfoMarker("default"))
}
```

アノテーションクラスのインスタンス化に関する詳細は、[こちらの KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/annotation-instantiation.md) を参照してください。

## ラムダ {id="lambdas"}

アノテーションはラムダに対しても使用できます。アノテーションは、ラムダの本文が生成される `invoke()` メソッドに適用されます。これは、並行性制御にアノテーションを使用する [Quasar](https://docs.paralleluniverse.co/quasar/) のようなフレームワークで役に立ちます。

```kotlin
annotation class Suspendable

val f = @Suspendable { Fiber.sleep(10) }
```

## アノテーション使用箇所ターゲット {id="annotation-use-site-targets"}

プロパティまたはプライマリコンストラクタのパラメータにアノテーションを付加する場合、対応する Kotlin 要素から複数の Java 要素が生成されるため、生成される Java バイトコード内でアノテーションが配置される可能性のある場所が複数存在します。アノテーションをどのように生成するかを正確に指定するには、次の構文を使用します。

```kotlin
class Example(@field:Ann val foo,    // Java フィールドのみにアノテーションを付加
              @get:Ann val bar,      // Java ゲッターのみにアノテーションを付加
              @param:Ann val quux)   // Java コンストラクタパラメータのみにアノテーションを付加
```

同じ構文を使用して、ファイル全体にアノテーションを付加することもできます。これを行うには、ファイルのトップレベル、package ディレクティブの前、またはファイルがデフォルトパッケージにある場合はすべての import の前に、ターゲット `file` を持つアノテーションを配置します。

```kotlin
@file:JvmName("Foo")

package org.jetbrains.demo
```

同じターゲットを持つ複数のアノテーションがある場合、ターゲットの後に角括弧を追加し、その角括弧内にすべてのアノテーションを入れることで、ターゲットの繰り返しを避けることができます（`all` メタターゲットを除く）。

```kotlin
class Example {
     @set:[Inject VisibleForTesting]
     var collaborator: Collaborator
}
```

サポートされている使用箇所ターゲット（use-site target）の完全なリストは以下のとおりです。

  * `file`
  * `field`
  * `property`（このターゲットのアノテーションは Java からは見えません）
  * `get`（プロパティゲッター）
  * `set`（プロパティセッター）
  * `all`（プロパティのメタターゲット。詳細については [`all` メタターゲット](#all-meta-target) セクションを参照してください）
  * `receiver`（拡張関数または拡張プロパティのレシーバパラメータ）

    拡張関数のレシーバパラメータにアノテーションを付加するには、次の構文を使用します。

    ```kotlin
    fun @receiver:Fancy String.myExtension() { ... }
    ```

  * `param`（コンストラクタパラメータ）
  * `setparam`（プロパティセッターパラメータ）
  * `delegate`（委譲プロパティのデリゲートインスタンスを格納するフィールド）

### 使用箇所ターゲットが指定されていない場合のデフォルト {id="defaults-when-no-use-site-targets-are-specified"}

使用箇所ターゲットを指定しない場合、コンパイラは使用されているアノテーションの `@Target` アノテーションに従ってターゲットを選択します。適用可能なターゲットが複数ある場合、コンパイラは次の順序でそのうちの 1 つ以上を選択します。

* コンストラクタパラメータターゲット（`param`）
* プロパティターゲット（`property`）
* フィールドターゲット（`field`、適用可能かつプロパティターゲット（`property`）が適用できない場合）

`param`、`property`、`field` のいずれも適用できない場合、そのアノテーションは無効となり、使用箇所ターゲットを明示的に指定する必要があります。

[Jakarta Bean Validation の `@Email` アノテーション](https://jakarta.ee/specifications/bean-validation/3.0/apidocs/jakarta/validation/constraints/email) を例として考えてみましょう。

```java
@Target(value={METHOD,FIELD,ANNOTATION_TYPE,CONSTRUCTOR,PARAMETER,TYPE_USE})
public @interface Email { }
```

このアノテーションを使用して、次の例を検討します。

```kotlin
data class User(val username: String,
                // @Email は @param:Email @field:Email と等価になります
                @Email val email: String) {
    // @Email は引き続き @field:Email と等価です
    @Email val secondaryEmail: String? = null
}
```

この例では、`email` プロパティに対して `@Email` アノテーションがコンストラクタパラメータとフィールドの両方のターゲットに適用されます。これは、そのプロパティが次の条件を満たしているためです。

* プライマリコンストラクタで宣言されている。
* カスタムゲッターまたはセッターがないため、コンパイラがバッキングフィールドを生成する。

`secondaryEmail` プロパティに対しては、`@Email` アノテーションはフィールドターゲットにのみ適用されます。これは、そのプロパティが次の条件を満たしているためです。

* プライマリコンストラクタで宣言されていない。
* カスタムゲッターまたはセッターがないため、コンパイラがバッキングフィールドを生成する。

### `all` メタターゲット {id="all-meta-target"}

`all` ターゲットを使用すると、同じアノテーションをパラメータやプロパティ、フィールドだけでなく、対応するゲッターやセッターにも簡単に適用できます。

具体的には、`all` でマークされたアノテーションは、適用可能な場合に以下へ伝播されます。

* プロパティがプライマリコンストラクタで定義されている場合は、コンストラクタパラメータ（`param`）へ
* プロパティ自体（`property`）へ
* プロパティがバッキングフィールドを持つ場合は、バッキングフィールド（`field`）へ
* ゲッター（`get`）へ
* プロパティが `var` として定義されている場合は、セッターパラメータ（`setparam`）へ
* クラスに `@JvmRecord` アノテーションが付いている場合は、Java 専用ターゲット `RECORD_COMPONENT` へ

以下のように定義されている [Jakarta Bean Validation の `@Email` アノテーション](https://jakarta.ee/specifications/bean-validation/3.0/apidocs/jakarta/validation/constraints/email) を例にします。

```java
@Target(value={METHOD,FIELD,ANNOTATION_TYPE,CONSTRUCTOR,PARAMETER,TYPE_USE})
public @interface Email { }
```

以下の例では、この `@Email` アノテーションが関連するすべてのターゲットに適用されます。

```kotlin
data class User(
    val username: String,
    // param、field、get に @Email を適用
    @all:Email val email: String,
    // param、field、get、setparam に @Email を適用
    @all:Email var name: String,
) {
    // field とゲッターに @Email を適用（コンストラクタ内にないため param には適用されない）
    @all:Email val secondaryEmail: String? = null
}
```

`all` メタターゲットは、プライマリコンストラクタの内外を問わず、任意のプロパティで使用できます。

#### 制限事項 {id="limitations"}

`all` ターゲットにはいくつかの制限事項があります。

* 型、潜在的な拡張レシーバ、コンテキストレシーバ、コンテキストパラメータにはアノテーションを伝播しません。
* 複数のアノテーションをまとめて使用することはできません。
    ```kotlin
    @all:[A B] // 禁止されています。@all:A @all:B を使用してください
    val x: Int = 5
    ```
* [委譲プロパティ](delegated-properties.md) には使用できません。

## Java アノテーション {id="java-annotations"}

Java アノテーションは Kotlin と 100% の互換性があります。

```kotlin
import org.junit.Test
import org.junit.Assert.*
import org.junit.Rule
import org.junit.rules.*

class Tests {
    // プロパティゲッターに @Rule アノテーションを適用
    @get:Rule val tempFolder = TemporaryFolder()

    @Test fun simple() {
        val f = tempFolder.newFile()
        assertEquals(42, getTheAnswer())
    }
}
```

Java で書かれたアノテーションのパラメータの順序は定義されていないため、引数を渡す際に通常の関数呼び出し構文を使用することはできません。代わりに、名前付き引数構文を使用する必要があります。

``` java
// Java
public @interface Ann {
    int intValue();
    String stringValue();
}
```

```kotlin
// Kotlin
@Ann(intValue = 1, stringValue = "abc") class C
```

Java と同様に、特別なケースとして `value` パラメータがあります。その値は明示的な名前なしで指定できます。

``` java
// Java
public @interface AnnWithValue {
    String value();
}
```

```kotlin
// Kotlin
@AnnWithValue("abc") class C
```

### アノテーションパラメータとしての配列 {id="arrays-as-annotation-parameters"}

Java における `value` 引数が配列型である場合、Kotlin では `vararg` パラメータになります。

``` java
// Java
public @interface AnnWithArrayValue {
    String[] value();
}
```

```kotlin
// Kotlin
@AnnWithArrayValue("abc", "foo", "bar") class C
```

配列型を持つ他の引数については、配列リテラル構文または `arrayOf(...)` を使用する必要があります。

``` java
// Java
public @interface AnnWithArrayMethod {
    String[] names();
}
```

```kotlin
@AnnWithArrayMethod(names = ["abc", "foo", "bar"])
class C
```

### アノテーションインスタンスのプロパティへのアクセス {id="accessing-properties-of-an-annotation-instance"}

アノテーションインスタンスの値は、Kotlin コードからはプロパティとして公開されます。

``` java
// Java
public @interface Ann {
    int value();
}
```

```kotlin
// Kotlin
fun foo(ann: Ann) {
    val i = ann.value
}
```

### JVM 1.8+ のアノテーションターゲットを生成しない機能 {id="ability-to-not-generate-jvm-1-8-annotation-targets"}

Kotlin のアノテーションのターゲットに `TYPE` が含まれている場合、そのアノテーションは Java のアノテーションターゲットリストにおいて `java.lang.annotation.ElementType.TYPE_USE` にマップされます。これは、Kotlin のターゲット `TYPE_PARAMETER` が Java のターゲット `java.lang.annotation.ElementType.TYPE_PARAMETER` にマップされるのと同様です。これは、API 内にこれらのターゲットが存在しない API レベル 26 未満の Android クライアントで問題になります。

`TYPE_USE` および `TYPE_PARAMETER` アノテーションターゲットが生成されないようにするには、新しいコンパイラ引数 `-Xno-new-java-annotation-targets` を使用します。

## 反復可能アノテーション {id="repeatable-annotations"}

[Java と同様に](https://docs.oracle.com/javase/tutorial/java/annotations/repeating.html)、Kotlin にも単一のコード要素に複数回適用できる反復可能アノテーション（Repeatable annotations）があります。アノテーションを反復可能にするには、その宣言に [`@kotlin.annotation.Repeatable`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.annotation/-repeatable/) メタアノテーションを付加します。これにより、Kotlin と Java の両方で反復可能になります。Java の反復可能アノテーションも Kotlin 側からサポートされています。

Java で使用される方式との主な違いは、_包含アノテーション（containing annotation）_ が存在しないことです。Kotlin コンパイラは事前定義された名前でこれを自動的に生成します。以下の例のアノテーションの場合、コンパイラは包含アノテーション `@Tag.Container` を生成します。

```kotlin
@Repeatable
annotation class Tag(val name: String)

// コンパイラは @Tag.Container という包含アノテーションを生成します
```

包含アノテーションにカスタム名を設定するには、[`@kotlin.jvm.JvmRepeatable`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.jvm/-jvm-repeatable/) メタアノテーションを適用し、引数として明示的に宣言された包含アノテーションクラスを渡します。

```kotlin
@JvmRepeatable(Tags::class)
annotation class Tag(val name: String)

annotation class Tags(val value: Array<Tag>)
```

リフレクション経由で Kotlin または Java の反復可能アノテーションを抽出するには、[`KAnnotatedElement.findAnnotations()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.reflect.full/find-annotations.html) 関数を使用します。

Kotlin の反復可能アノテーションの詳細については、[こちらの KEEP](https://github.com/Kotlin/KEEP/blob/master/proposals/repeatable-annotations.md) を参照してください。