[//]: # (title: Java と Kotlin における Null 許容性)

<web-summary>Java から Kotlin へ null 許容構造を移行する方法を学びます。このガイドでは、Kotlin における null 許容型のサポートや、Kotlin が Java の null 許容性アノテーションをどのように扱うかなどを解説します。</web-summary>

*Null 許容性 (Nullability)* とは、変数が `null` 値を保持できる性質のことです。
変数が `null` を保持しているときにその変数を参照しようとすると、`NullPointerException` が発生します。
null ポインタ例外が発生する確率を最小限に抑えるためのコードの書き方は数多く存在します。

このガイドでは、null になる可能性がある変数の扱いに関する Java と Kotlin のアプローチの違いについて説明します。
Java から Kotlin への移行や、Kotlin らしい本格的なスタイルでコードを書くのに役立ちます。

> [用意されたスキル](https://github.com/Kotlin/kotlin-agent-skills/blob/main/skills/kotlin-tooling-java-to-kotlin/SKILL.md) を使用して、Java ソースファイルの変換をお好みの AI エージェントに任せることもできます。
> ただし、AI による処理結果は完全に予測可能ではない点にご注意ください。
>
{style="tip"}

このガイドの第1部では、最も重要な違いである Kotlin における null 許容型のサポートと、Kotlin が [Java コードからの型](#platform-types) をどのように処理するかを説明します。第2部の [関数呼び出しの結果のチェック](#checking-the-result-of-a-function-call) 以降では、いくつかの具体的なケースを取り上げて特定の違いを説明します。

[Kotlin の null 安全性についての詳細](null-safety.md)

## null 許容型のサポート {id="support-for-nullable-types"}

Kotlin と Java の型システムの最も重要な違いは、Kotlin が [null 許容型 (nullable types)](null-safety.md) を明示的にサポートしていることです。
これは、どの変数が `null` 値を保持できるかを明示する方法です。
変数に `null` が入る可能性がある場合、その変数でメソッドを呼び出すと `NullPointerException` が発生する可能性があるため安全ではありません。
Kotlin ではコンパイル時にこのような呼び出しを禁止し、発生し得る多くの例外を未然に防ぎます。
実行時には、null 許容型のオブジェクトと非 null 型のオブジェクトは同じように扱われます。
null 許容型は非 null 型のラッパーではありません。すべてのチェックはコンパイル時に行われます。
つまり、Kotlin で null 許容型を扱う際の実行時オーバーヘッドはほとんどありません。

> 「ほとんど」と言うのは、[組み込み (intrinsic)](https://en.wikipedia.org/wiki/Intrinsic_function) チェックが生成されるものの、そのオーバーヘッドは極めてわずかだからです。
>
{style="note"}

Java では、null チェックを記述しないと、メソッドが `NullPointerException` をスローすることがあります。

```java
// Java
int stringLength(String a) {
    return a.length();
}

void main() {
    stringLength(null); // NullPointerException をスロー
}
```
{id="get-length-of-null-java"}

この呼び出しの出力は次のようになります。

```java
java.lang.NullPointerException: Cannot invoke "String.length()" because "a" is null
    at test.java.Nullability.stringLength(Nullability.java:8)
    at test.java.Nullability.main(Nullability.java:12)
    at java.base/java.util.ArrayList.forEach(ArrayList.java:1511)
    at java.base/java.util.ArrayList.forEach(ArrayList.java:1511)
```

Kotlin では、明示的に null 許容としてマークしない限り、すべての通常の型はデフォルトで非 null (non-nullable) です。
`a` が `null` になることを想定しない場合は、`stringLength()` 関数を次のように宣言します。

```kotlin
// Kotlin
fun stringLength(a: String) = a.length
```
{id="get-length-kotlin"}

パラメータ `a` の型は `String` です。これは Kotlin では常に `String` インスタンスを含まなければならず、`null` を含むことはできないことを意味します。
Kotlin における null 許容型には、`String?` のように疑問符 `?` が付けられます。
コンパイラが `stringLength()` のすべての引数が `null` でないという規則を強制するため、`a` が `String` であれば実行時に `NullPointerException` が発生する事態は起こり得ません。

`stringLength(a: String)` 関数に `null` 値を渡そうとすると、コンパイルエラー「Null can not be a value of a non-null type String」が発生します。

![Passing null to a non-nullable function error](passing-null-to-function.png){width=700}

`null` を含む任意の引数でこの関数を使用したい場合は、引数の型の後に疑問符を付けて `String?` とし、引数の値が `null` でないことを関数本体内でチェックします。

```kotlin
// Kotlin
fun stringLength(a: String?): Int = if (a != null) a.length else 0
```
{id="get-length-of-null-kotlin"}

チェックに合格すると、コンパイラがチェックを実行したスコープ内では、変数は非 null 型の `String` であるかのように扱われます。

このチェックを行わない場合、コードは「Only [safe (?.)](null-safety.md#safe-call-operator) or [non-nullable asserted (!!.) calls](null-safety.md#not-null-assertion-operator) are allowed on a [nullable receiver](extensions.md#nullable-receivers) of type String?」というメッセージでコンパイルに失敗します。

同じ処理をより短く記述することもできます。[セーフコール演算子 ?. (if-not-null の省略記法)](idioms.md#if-not-null-shorthand) を使用すると、null チェックとメソッド呼び出しを単一の操作に結合できます。

```kotlin
// Kotlin
fun stringLength(a: String?): Int = a?.length ?: 0
```
{id="get-length-of-null-shorter-kotlin"}

## プラットフォーム型 {id="platform-types"}

Java では、変数が `null` になり得るか否かを示すアノテーションを使用できます。
このようなアノテーションは標準ライブラリには含まれていませんが、個別に追加できます。
たとえば、JetBrains の `@Nullable` や `@NotNull` アノテーション（`org.jetbrains.annotations` パッケージ）、[JSpecify](https://jspecify.dev/) のアノテーション（`org.jspecify.annotations`）、または Eclipse のアノテーション（`org.eclipse.jdt.annotation`）を使用できます。
Kotlin は、[Kotlin コードから Java コードを呼び出す](java-interop.md#nullability-annotations) ときにこのようなアノテーションを認識し、そのアノテーションに従って型を扱います。

Java コードにこれらのアノテーションがない場合、Kotlin は Java の型を*プラットフォーム型 (platform types)* として扱います。
しかし、Kotlin にはそれらの型の null 許容性に関する情報がないため、コンパイラはその型に対するすべての操作を許可します。
次のような理由から、null チェックを実行するかどうかを自身で判断する必要があります。

* Java と同様に、`null` に対して操作を実行しようとすると `NullPointerException` が発生します。
* 非 null 型の値に対して null 安全な操作を行ったときに通常コンパイラが行う、冗長な null チェックの強調表示が行われません。

詳細については、[null 安全性とプラットフォーム型に関する Kotlin からの Java 呼び出し](java-interop.md#null-safety-and-platform-types) を参照してください。

## 確定非 null 型のサポート {id="support-for-definitely-non-nullable-types"}

Kotlin で、引数に `@NotNull` を含む Java メソッドをオーバーライドしたい場合は、Kotlin の確定非 null 型 (definitely non-nullable types) が必要です。

たとえば、Java の次の `load()` メソッドを考えてみます。

```java
import org.jetbrains.annotations.*;

public interface Game<T> {
  public T save(T x) {}
  @NotNull
  public T load(@NotNull T x) {}
}
```

Kotlin で `load()` メソッドを正常にオーバーライドするには、`T1` を確定非 null (`T1 & Any`) として宣言する必要があります。

```kotlin
interface ArcadeGame<T1> : Game<T1> {
  override fun save(x: T1): T1
  // T1 は確定非 null
  override fun load(x: T1 & Any): T1 & Any
}
```

[確定非 null 型](generics.md#definitely-non-nullable-types) のジェネリック型の詳細について学んでください。

## 関数呼び出しの結果のチェック {id="checking-the-result-of-a-function-call"}

`null` をチェックする必要がある最も一般的な状況の1つは、関数呼び出しから結果を取得するときです。

次の例には、`Order` と `Customer` という2つのクラスがあります。`Order` は `Customer` のインスタンスへの参照を持っています。
`findOrder()` 関数は `Order` クラスのインスタンスを返しますが、注文が見つからない場合は `null` を返します。
ここでの目的は、取得した注文の顧客インスタンスを処理することです。

以下は Java でのクラス定義です。

```java
//Java
record Order (Customer customer) {}

record Customer (String name) {}
```

Java では、関数を呼び出し、必要なプロパティを参照するために結果に対して if-not-null チェックを行います。

```java
// Java
Order order = findOrder();

if (order != null) {
    processCustomer(order.getCustomer());
}
```
{id="process-customer-if-not-null-java"}

上記の Java コードを Kotlin コードに直接変換すると、次のようになります。

```kotlin
// Kotlin
data class Order(val customer: Customer)

data class Customer(val name: String)

val order = findOrder()

// 直接変換した場合
if (order != null){
    processCustomer(order.customer)
}
```
{id="process-customer-if-not-null-kotlin"}

[セーフコール演算子 `?.` (if-not-null の省略記法)](idioms.md#if-not-null-shorthand) を標準ライブラリの[スコープ関数](scope-functions.md)と組み合わせて使用します。
通常は、この用途に `let` 関数が使用されます。

```kotlin
// Kotlin
val order = findOrder()

order?.let {
    processCustomer(it.customer)
}
```
{id="process-customer-with-let-kotlin"}

これをさらに短く記述したバージョンがこちらです。

```kotlin
// Kotlin
findOrder()?.customer?.let(::processCustomer)
```
{id="process-customer-with-let-short-kotlin"}

## null の代わりのデフォルト値 {id="default-values-instead-of-null"}

`null` のチェックは、null チェックに合格した場合に [デフォルト値を設定する](functions.md#parameters-with-default-values) 処理と組み合わせてよく使用されます。

null チェックを行う Java コード:

```java
// Java
Order order = findOrder();
if (order == null) {
    order = new Order(new Customer("Antonio"))
}
```
{id="default-value-instead-of-null-java"}

Kotlin で同じことを表現するには、[エルビス演算子 (if-not-null-else の省略記法)](null-safety.md#elvis-operator) を使用します。

```kotlin
// Kotlin
val order = findOrder() ?: Order(Customer("Antonio"))
```
{id="default-value-instead-of-null-kotlin"}

## 値または null を返す関数 {id="functions-returning-a-value-or-null"}

Java では、リストの要素を操作する際に注意が必要です。要素を使用しようとする前に、そのインデックスに要素が存在するかどうかを常に確認する必要があります。

```java
// Java
var numbers = new ArrayList<Integer>();
numbers.add(1);
numbers.add(2);

System.out.println(numbers.get(0));
//numbers.get(5) // 例外が発生！
```
{id="functions-returning-null-java"}

Kotlin 標準ライブラリでは、`null` 値を返す可能性があるかどうかを名前で示す関数がよく提供されています。
これはコレクション API で特に一般的です。

```kotlin
fun main() {
//sampleStart
    // Kotlin
    // Java と同じコード:
    val numbers = listOf(1, 2)
    
    println(numbers[0])  // コレクションが空の場合、IndexOutOfBoundsException をスローする可能性がある
    //numbers.get(5)     // 例外が発生！

    // より多くの機能:
    println(numbers.firstOrNull())
    println(numbers.getOrNull(5)) // null
//sampleEnd
}
```
{kotlin-runnable="true" id="functions-returning-null-kotlin"}

## 集計操作 {id="aggregate-operations"}

最大要素を取得するか、要素がない場合は `null` を取得したい場合、Java では [Stream API](https://docs.oracle.com/en/java/javase/17/docs/api/java.base/java/util/stream/package-summary.html) を使用します。

```java
// Java
var numbers = new ArrayList<Integer>();
var max = numbers.stream().max(Comparator.naturalOrder()).orElse(null);
System.out.println("Max: " + max);
```
{id="aggregate-functions-java"}

Kotlin では、[集計操作 (aggregate operations)](collection-aggregate.md) を使用します。

```kotlin
// Kotlin
val numbers = listOf<Int>()
println("Max: ${numbers.maxOrNull()}")
```
{id="aggregate-functions-kotlin"}

[Java と Kotlin におけるコレクション](java-to-kotlin-collections-guide.md)についての詳細をご覧ください。

## 安全な型キャスト {id="casting-types-safely"}

安全に型をキャストしたい場合、Java では `instanceof` 演算子を使用し、その結果を確認します。

```java
// Java
int getStringLength(Object y) {
    return y instanceof String x ? x.length() : -1;
}

void main() {
    System.out.println(getStringLength(1)); // `-1` を出力
}
```
{id="casting-types-java"}

Kotlin で例外を回避するには、キャスト失敗時に `null` を返す[安全なキャスト演算子](typecasts.md#unsafe-cast-operator) `as?` を使用します。

```kotlin
// Kotlin
fun main() {
    println(getStringLength(1)) // `-1` を出力
}

fun getStringLength(y: Any): Int {
    val x: String? = y as? String // null
    return x?.length ?: -1 // `x` が null のため -1 を返す
}
```
{kotlin-runnable="true" id="casting-types-kotlin"}

> 上記の Java の例では、`getStringLength()` 関数はプリミティブ型 `int` の結果を返します。
`null` を返せるようにするには、[ボクシングされた型 (boxed type)](https://docs.oracle.com/javase/tutorial/java/data/autoboxing.html) である `Integer` を使用できます。
ただし、このような関数では負の値を返してその値をチェックする方がリソース効率が良くなります。いずれにせよチェックは行うため、この方法であれば追加のボクシングが発生しません。
>
{style="note"}

Java コードを Kotlin に移行する際、コードの元のセマンティクスを維持するために、最初は通常のキャスト演算子 `as` を null 許容型とともに使用したくなるかもしれません。しかし、より安全で慣用的な（idiomatic な）アプローチとして、安全なキャスト演算子 `as?` を使用するようにコードを書き換えることをお勧めします。たとえば、次のような Java コードがあるとします。

```java
public class UserProfile {
    Object data;

    public static String getUsername(UserProfile profile) {
        if (profile == null) {
            return null;
        }
        return (String) profile.data;
    }
}
```

これを `as` 演算子を使用して直接移行すると、次のようになります。

```kotlin
class UserProfile(var data: Any? = null)

fun getUsername(profile: UserProfile?): String? {
    if (profile == null) {
        return null
    }
    return profile.data as String?
}
```

ここでは、`profile.data` は `as String?` を使用して null 許容の文字列にキャストされています。

さらに一歩進めて、値を安全にキャストするために `as? String` を使用することをお勧めします。このアプローチでは、キャスト失敗時に `ClassCastException` をスローする代わりに `null` を返します。

```kotlin
class UserProfile(var data: Any? = null)

fun getUsername(profile: UserProfile?): String? =
  profile?.data as? String
```

このバージョンでは、`if` 式が[セーフコール演算子](null-safety.md#safe-call-operator) `?.` に置き換えられ、キャストを試みる前にデータプロパティへ安全にアクセスしています。

## 次のステップ {id="what-s-next"}

* その他の [Kotlin のイディオム](idioms.md) を参照する。
* [Java から Kotlin への変換ツール (J2K)](mixing-java-kotlin-intellij.md#convert-java-files-to-kotlin) を使用して、既存の Java コードを Kotlin に変換する方法を学ぶ。
* その他の移行ガイドを確認する:
  * [Java と Kotlin における文字列](java-to-kotlin-idioms-strings.md)
  * [Java と Kotlin におけるコレクション](java-to-kotlin-collections-guide.md)

お気に入りのイディオムがあれば、ぜひプルリクエストを送信して共有してください！