[//]: # (title: Java から Kotlin を呼び出す)

Kotlin コードは Java から簡単に呼び出すことができます。
例えば、Java のメソッド内で Kotlin クラスのインスタンスをシームレスに作成し、操作することができます。
ただし、Kotlin コードを Java に統合する際には、Java と Kotlin の間にあるいくつかの相違点に注意する必要があります。
このページでは、Kotlin コードとその Java クライアントとの相互運用性を調整する方法について説明します。

## プロパティ {id="properties"}

Kotlin のプロパティは、以下の Java 要素へとコンパイルされます：

 * `get` プレフィックスを先頭に付加して算出された名前を持つゲッターメソッド。
 * `set` プレフィックスを先頭に付加して算出された名前を持つセッターメソッド（`var` プロパティのみ）。
 * プロパティ名と同じ名前を持つ private フィールド（バッキングフィールドを持つプロパティのみ）。

例えば、`var firstName: String` は以下の Java 宣言へとコンパイルされます：

```java
private String firstName;

public String getFirstName() {
    return firstName;
}

public void setFirstName(String firstName) {
    this.firstName = firstName;
}
```

プロパティの名前が `is` で始まる場合、異なる名前マッピングルールが使用されます。ゲッターの名前はプロパティ名と同じになり、セッターの名前は `is` を `set` に置き換えることで取得されます。
例えば、`isOpen` プロパティの場合、ゲッターは `isOpen()`、セッターは `setOpen()` と呼ばれます。
このルールは、`Boolean` だけでなく、あらゆる型のプロパティに適用されます。

## パッケージレベルの関数 {id="package-level-functions"}

`org.example` パッケージ内のファイル `app.kt` で宣言されたすべての関数とプロパティ（拡張関数を含む）は、`org.example.AppKt` という名前の Java クラスの static メソッドへとコンパイルされます。

```kotlin
// app.kt
package org.example

class Util

fun getTime() { /*...*/ }

```

```java
// Java
new org.example.Util();
org.example.AppKt.getTime();
```

生成される Java クラスにカスタム名を設定するには、`@JvmName` アノテーションを使用します：

```kotlin
@file:JvmName("DemoUtils")

package org.example

class Util

fun getTime() { /*...*/ }

```

```java
// Java
new org.example.Util();
org.example.DemoUtils.getTime();
```

生成される Java クラス名が同じ（同じパッケージで同じ名前、または同じ [`@JvmName`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-name/index.html) アノテーションを持つ）複数のファイルが存在する場合、通常はエラーになります。
しかし、コンパイラはその指定された名前を持ち、その名前を持つすべてのファイルの全宣言を含む単一の Java ファサードクラスを生成することができます。
そのようなファサードの生成を有効にするには、対象となるすべてのファイルで [`@JvmMultifileClass`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-multifile-class/index.html) アノテーションを使用します。

```kotlin
// oldutils.kt
@file:JvmName("Utils")
@file:JvmMultifileClass

package org.example

fun getTime() { /*...*/ }
```

```kotlin
// newutils.kt
@file:JvmName("Utils")
@file:JvmMultifileClass

package org.example

fun getDate() { /*...*/ }
```

```java
// Java
org.example.Utils.getTime();
org.example.Utils.getDate();
```

## インスタンスフィールド {id="instance-fields"}

Kotlin のプロパティを Java のフィールドとして公開する必要がある場合は、[`@JvmField`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-field/index.html) アノテーションを付けます。
このフィールドは、元のプロパティと同じ可視性（visibility）を持ちます。プロパティが以下の条件を満たす場合に `@JvmField` を付けることができます：
* バッキングフィールドを持っている
* private ではない
* `open`、`override`、`const` 修飾子を持っていない
* 委譲プロパティ（delegated property）ではない

```kotlin
class User(id: String) {
    @JvmField val ID = id
}
```

```java
// Java
class JavaClient {
    public String getID(User user) {
        return user.ID;
    }
}
```

[遅延初期化](properties.md#late-initialized-properties-and-variables)（late-initialized）プロパティもフィールドとして公開されます。
フィールドの可視性は、`lateinit` プロパティのセッターの可視性と同じになります。

## 静的フィールド {id="static-fields"}

名前付きオブジェクト（named object）またはコンパニオンオブジェクト（companion object）で宣言された Kotlin プロパティは、その名前付きオブジェクト内、またはコンパニオンオブジェクトを含むクラス内のいずれかに静的（static）バッキングフィールドを持ちます。

通常、これらのフィールドは private ですが、以下のいずれかの方法で公開できます：

 - [`@JvmField`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-field/index.html) アノテーション
 - `lateinit` 修飾子
 - `const` 修飾子
 
このようなプロパティに `@JvmField` を付けると、プロパティ自体と同じ可視性を持つ static フィールドになります。

```kotlin
class Key(val value: Int) {
    companion object {
        @JvmField
        val COMPARATOR: Comparator<Key> = compareBy<Key> { it.value }
    }
}
```

```java
// Java
Key.COMPARATOR.compare(key1, key2);
// Key クラスの public static final フィールド
```

オブジェクトまたはコンパニオンオブジェクト内の[遅延初期化](properties.md#late-initialized-properties-and-variables)プロパティは、プロパティのセッターと同じ可視性を持つ static バッキングフィールドを持ちます。

```kotlin
object Singleton {
    lateinit var provider: Provider
}
```

```java
// Java
Singleton.provider = new Provider();
// Singleton クラスの public static な non-final フィールド
```

（クラス内およびトップレベルで）`const` として宣言されたプロパティは、Java では static フィールドに変換されます：

```kotlin
// ファイル example.kt

object Obj {
    const val CONST = 1
}

class C {
    companion object {
        const val VERSION = 9
    }
}

const val MAX = 239
```

Java では次のようになります：

```java
int constant = Obj.CONST;
int max = ExampleKt.MAX;
int version = C.VERSION;
```

## 静的メソッド {id="static-methods"}

Kotlin はパッケージレベルの関数を static メソッドとして表現します。
また、名前付きオブジェクトまたはコンパニオンオブジェクトで定義された関数に [`@JvmStatic`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.jvm/-jvm-static/) アノテーションを付けることで、それらの関数に対しても static メソッドを生成できます。

コンパニオンオブジェクト内の関数に `@JvmStatic` を使用すると、コンパイラはそれを囲むクラス内の static メソッドと、コンパニオンオブジェクト自体のインスタンスメソッドの両方を生成します：

```kotlin
// Kotlin
class C {
    companion object {
        @JvmStatic fun callStatic() {}
        fun callNonStatic() {}
    }
}
```

Java では、囲んでいるクラスとコンパニオンオブジェクトの両方で `callStatic()` を呼び出すことができますが、`callNonStatic()` はコンパニオンオブジェクト経由でのみ利用可能です：

```java
// Java
C.callStatic();              // 成功
C.callNonStatic();           // エラー: static メソッドではありません
C.Companion.callStatic();    // インスタンスメソッドも残っている
C.Companion.callNonStatic(); // 成功
```

名前付きオブジェクト（シングルトン）の場合、`@JvmStatic` は関数をそのオブジェクトのクラスの static メソッドに変換しますが、個別のインスタンスメソッドは生成しません：

```kotlin
// Kotlin
object Obj {
    @JvmStatic fun callStatic() {}
    fun callNonStatic() {}
}
```

Java では、名前付きオブジェクトに対して `callStatic()` メソッドを呼び出すことができますが、`callNonStatic()` はシングルトンインスタンス経由でのみ利用可能です：

```java
// Java
Obj.callStatic();             // 成功
Obj.callNonStatic();          // エラー: static メソッドではありません
Obj.INSTANCE.callNonStatic(); // 成功、呼び出しはシングルトンインスタンスを経由
```

インターフェースのコンパニオンオブジェクト内の関数にも `@JvmStatic` を付けることができます。
このような関数は、インターフェース内の static メソッドへとコンパイルされます：

```kotlin
interface ChatBot {
    companion object {
        @JvmStatic fun greet(username: String) {
            println("Hello, $username")
        }
    }
}
```

また、オブジェクトまたはコンパニオンオブジェクトのプロパティに `@JvmStatic` アノテーションを適用して、そのゲッターおよびセッターメソッドをそのオブジェクト内またはコンパニオンオブジェクトを含むクラス内の static メンバーにすることもできます。

## インターフェースのデフォルトメソッド {id="default-methods-in-interfaces"}

JVM をターゲットにする場合、[特に設定を変更しない限り](#compatibility-modes-for-default-methods)、Kotlin はインターフェースで宣言された関数を [デフォルトメソッド（default method）](https://docs.oracle.com/javase/tutorial/java/IandI/defaultmethods.html) へとコンパイルします。
これらは、Java クラスが再実装することなく直接継承できるインターフェース内の具体的なメソッドです。

以下は、デフォルトメソッドを持つ Kotlin インターフェースの例です：

```kotlin
interface Robot {
    fun move() { println("~walking~") }  // Java インターフェースでは default になる
    fun speak(): Unit
}
```

デフォルトの実装は、そのインターフェースを実装する Java クラスで利用可能です。

```java
// Java での実装
public class C3PO implements Robot {
    // Robot からの move() の実装が暗黙的に利用可能
    @Override
    public void speak() {
        System.out.println("I beg your pardon, sir");
    }
}
```

```java
C3PO c3po = new C3PO();
c3po.move(); // Robot インターフェースからのデフォルト実装
c3po.speak();
```

インターフェースの実装側でデフォルトメソッドをオーバーライドすることもできます。

```java
// Java
public class BB8 implements Robot {
    // デフォルトメソッドの独自実装
    @Override
    public void move() {
        System.out.println("~rolling~");
    }

    @Override
    public void speak() {
        System.out.println("Beep-beep");
    }
}
```

### デフォルトメソッドの互換性モード {id="compatibility-modes-for-default-methods"}

Kotlin には、インターフェース内の関数を JVM のデフォルトメソッドへどのようにコンパイルするかを制御するための 3 つのモードが用意されています。
これらのモードは、コンパイラが互換性のためのブリッジおよび `DefaultImpls` クラス内の static メソッドを生成するかどうかを決定します。

この動作は `-jvm-default` コンパイラオプションを使用して制御できます：

> `-jvm-default` コンパイラオプションは、非推奨となった `-Xjvm-default` オプションを置き換えるものです。
>
{style="note"}

互換性モードの詳細：

#### enable {initial-collapse-state="collapsed" collapsible="true" id="enable"}

デフォルトの動作です。
インターフェース内にデフォルト実装を生成し、互換性ブリッジと `DefaultImpls` クラスを含めます。
このモードは、以前にコンパイルされた古い Kotlin コードとの互換性を維持します。

#### no-compatibility {initial-collapse-state="collapsed" collapsible="true" id="no-compatibility"}

インターフェース内にデフォルト実装のみを生成します。
互換性ブリッジおよび `DefaultImpls` クラスはスキップされます。
`DefaultImpls` クラスに依存するコードと連携しない新しいコードベースには、このモードを使用してください。
これにより、古い Kotlin コードとのバイナリ互換性が損なわれる可能性があります。

> インターフェース委譲（interface delegation）が使用されている場合、すべてのインターフェースメソッドが委譲されます。
>
{style="note"}

#### disable {initial-collapse-state="collapsed" collapsible="true" id="disable"}

インターフェース内のデフォルト実装を無効にします。
互換性ブリッジと `DefaultImpls` クラスのみが生成されます。

## 可視性 {id="visibility"}

Kotlin は可視性修飾子を Java に次のようにマップします：

* `private` メンバーは `private` のままになります。
* `private` なトップレベル宣言は、Java では `private` なトップレベル宣言になります。クラス内からアクセスされる場合は、パッケージプライベート（package-private）なアクセサも含まれます。
* `protected` メンバーは `protected` のままになります。

  Java では同じパッケージ内の他のクラスから protected メンバーへのアクセスが許可されていますが、Kotlin では許可されていないことに注意してください。
* `internal` 宣言は Java では `public` になります。

  Kotlin コンパイラはバイトコード内で `internal` メンバーの名前を難読化（マングル / mangle）します。これにより、Java から Kotlin クラスを拡張する場合など、モジュール間での偶発的なオーバーライドを防ぎ、同じシグネチャを持つメンバーのオーバーロードを可能にします。

  なお、`internal` クラスの public メンバーの名前はマングルされず、Java から呼び出し可能なままになります。
* `public` メンバーは `public` のままになります。

## KClass {id="kclass"}

`KClass` 型のパラメータを持つ Kotlin のメソッドを Java から呼び出す必要がある場合があります。
`Class` から `KClass` への自動変換はないため、`Class<T>.kotlin` 拡張プロパティと同等の呼び出しを手動で行う必要があります：

```kotlin
kotlin.jvm.JvmClassMappingKt.getKotlinClass(MainView.class)
```

## @JvmName によるシグネチャの衝突の処理 {id="handling-signature-clashes-with-jvmname"}

Kotlin で定義された名前付き関数に対して、バイトコード内で異なる JVM 名が必要になることがあります。
最も顕著な例は、*型消去*（type erasure）によって発生するケースです：

```kotlin
fun List<String>.filterValid(): List<String>
fun List<Int>.filterValid(): List<Int>
```

これら 2 つの関数は JVM シグネチャが `filterValid(Ljava/util/List;)Ljava/util/List;` と同一になるため、並べて定義することはできません。
Kotlin 側でこれらにどうしても同じ名前を付けたい場合、片方（または両方）に [`@JvmName`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-name/index.html) アノテーションを付加し、引数として別の名前を指定することができます：

```kotlin
fun List<String>.filterValid(): List<String>

@JvmName("filterValidInt")
fun List<Int>.filterValid(): List<Int>
```

Kotlin からは同じ `filterValid` という名前でアクセスできますが、Java からは `filterValid` および `filterValidInt` としてアクセスすることになります。

同じトリックは、プロパティ `x` と同時に関数 `getX()` を持たせる必要がある場合にも適用できます：

```kotlin
val x: Int
    @JvmName("getX_prop")
    get() = 15

fun getX() = 10
```

ゲッターとセッターが明示的に実装されていないプロパティに対して、生成されるアクセサメソッドの名前を変更したい場合は、`@get:JvmName` と `@set:JvmName` を使用できます：

```kotlin
@get:JvmName("x")
@set:JvmName("changeX")
var x: Int = 23
```

## オーバーロードの生成 {id="overloads-generation"}

通常、デフォルトパラメータ値を持つ Kotlin 関数を記述した場合、Java からはすべてのパラメータが存在する完全なシグネチャとしてのみ認識されます。

オプショナルなパラメータに対してオーバーロードを生成するには、[`@IntroducedAt`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-introduced-at/) アノテーションまたは [`@JvmOverloads`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-overloads/index.html) アノテーションを使用できます。

公開された API に新しいオプショナルパラメータを追加し、各パラメータが導入されたバージョンを生成されたオーバーロードに反映させたい場合は、`@IntroducedAt` を使用します。
コンパイラはこの情報を使用して、対応する隠されたオーバーロードを自動的に生成します。

これによりバージョンベースのオーバーロード生成が可能となり、ライブラリの古いバージョンに対してコンパイルされた呼び出し元のバイナリ互換性を維持するのに役立ちます。

以下は、`Button()` 関数が複数の API バージョンにわたって複数のオプショナルパラメータを受け取る例です：

```kotlin
fun Button(
    label: String = "",
    color: Color = DefaultColor,
    @IntroducedAt("1.1") borderColor: Color = DefaultBorderColor,
    @IntroducedAt("1.2") borderStyle: Style = DefaultBorderStyle,
    @IntroducedAt("1.2") borderWidth: Int = 1,
    onClick: () -> Unit
) {
    // 関数本体
}
```

これらのバージョンに基づいて、コンパイラは元の API と、新しいオプショナルパラメータが導入された各 API バージョンに対応する隠されたオーバーロードを生成します：

```kotlin
// 初期の API
Button(
    label: String,
    color: Color,
    onClick: () -> Unit
)

// バージョン 1.1
Button(
    label: String,
    color: Color,
    borderColor: Color,
    onClick: () -> Unit
)

// バージョン 1.2
Button(
    label: String,
    color: Color,
    borderColor: Color,
    borderStyle: Style,
    borderWidth: Int,
    onClick: () -> Unit
)
```

Java の呼び出し元に対して複数のオーバーロードを公開したい場合は、[`@JvmOverloads`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-overloads/index.html) アノテーションを使用することもできます。

このアノテーションは、コンストラクタや static メソッドなどにも使用できます。ただし、インターフェースで定義されたメソッドを含む抽象メソッドには使用できません。例えば、デフォルトパラメータ値を持つ `Circle` クラスを考えてみましょう：

```kotlin
class Circle @JvmOverloads constructor(centerX: Int, centerY: Int, radius: Double = 1.0) {
    @JvmOverloads fun draw(label: String, lineWidth: Int = 1, color: String = "red") { /*...*/ }
}
```

デフォルト値を持つすべてのパラメータに対して、そのパラメータおよびパラメータリスト内でそれより右側にあるすべてのパラメータを削除した追加のオーバーロードが 1 つ生成されます。この例では、以下が生成されます：

```java
// コンストラクタ:
Circle(int centerX, int centerY, double radius)
Circle(int centerX, int centerY)

// メソッド
void draw(String label, int lineWidth, String color) { }
void draw(String label, int lineWidth) { }
void draw(String label) { }
```

`@IntroducedAt` と `@JvmOverloads` アノテーションはどちらもオーバーロードを生成するため、これらを併用するとオーバーロードの競合が発生する可能性があります。
両方のアノテーションを使用した場合、コンパイラは警告を出力します。警告を抑制した場合、コンパイラは `@IntroducedAt` アノテーションから生成されたオーバーロードを優先します。

なお、[セカンダリコンストラクタ](classes.md#secondary-constructors)で説明されているように、クラスのすべてのコンストラクタパラメータにデフォルト値がある場合、引数のない public なコンストラクタが生成されます。これは `@JvmOverloads` アノテーションが指定されていない場合でも機能します。

## 検査例外 {id="checked-exceptions"}

Kotlin には検査例外（checked exception）がありません。
そのため、通常 Kotlin 関数の Java シグネチャには、スローされる例外が宣言されません。
したがって、Kotlin に次のような関数があるとします：

```kotlin
// example.kt
package demo

fun writeToFile() {
    /*...*/
    throw IOException()
}
```

これを Java から呼び出して例外をキャッチしたいとします：

```java
// Java
try {
    demo.Example.writeToFile();
} catch (IOException e) { 
    // エラー: writeToFile() は throws リストで IOException を宣言していません
    // ...
}
```

`writeToFile()` が `IOException` を宣言していないため、Java コンパイラからエラーメッセージが出力されます。
この問題を回避するには、Kotlin 側で [`@Throws`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-throws/index.html) アノテーションを使用します：

```kotlin
@Throws(IOException::class)
fun writeToFile() {
    /*...*/
    throw IOException()
}
```

## Null 安全性 {id="null-safety"}

Java から Kotlin の関数を呼び出す際、null 非許容（non-nullable）パラメータとして `null` を渡すことを防ぐものは何もありません。
そのため、Kotlin は null 非許容を期待するすべての public 関数に対して実行時チェックを生成します。
これにより、Java コード側で直ちに `NullPointerException` が発生するようになります。

## 変異ジェネリクス {id="variant-generics"}

Kotlin クラスが[宣言側バリアンス（declaration-site variance）](generics.md#declaration-site-variance)を利用している場合、Java コードからその使用がどのように見えるかについては 2 つの選択肢があります。例えば、以下のクラスとそれを使用する 2 つの関数があるとします：

```kotlin
class Box<out T>(val value: T)

interface Base
class Derived : Base

fun boxDerived(value: Derived): Box<Derived> = Box(value)
fun unboxBase(box: Box<Base>): Base = box.value
```

これらの関数を Java にそのまま素朴に変換すると、次のようになります：

```java
Box<Derived> boxDerived(Derived value) { ... }
Base unboxBase(Box<Base> box) { ... }
```

問題は、Kotlin では `unboxBase(boxDerived(Derived()))` と記述できますが、Java では `Box` クラスがパラメータ `T` に対して*不変*（invariant）であり、したがって `Box<Derived>` は `Box<Base>` のサブタイプではないため、これが不可能になるという点です。
Java でこれを機能させるには、`unboxBase` を次のように定義する必要があります：

```java
Base unboxBase(Box<? extends Base> box) { ... }  
```

この宣言は、Java の*ワイルドカード型*（`? extends Base`）を使用して、使用側バリアンス（use-site variance）を通じて宣言側バリアンスを模倣しています（Java にはそれしかないためです）。

Kotlin API を Java で機能させるために、コンパイラは共変（covariant）として定義された `Box` が*パラメータとして*現れる場合、`Box<Super>` を `Box<? extends Super>` として生成します（反変（contravariant）として定義された `Foo` の場合は `Foo<? super Bar>`）。戻り値の場合は、ワイルドカードが生成されません。そうしないと Java クライアントがそれを処理しなければならなくなるためです（これは一般的な Java のコーディングスタイルにも反します）。したがって、この例の関数は実際には次のように変換されます：

```java

// 戻り値の型 - ワイルドカードなし
Box<Derived> boxDerived(Derived value) { ... }
 
// パラメータ - ワイルドカードあり 
Base unboxBase(Box<? extends Base> box) { ... }
```

> 引数の型が final である場合、通常ワイルドカードを生成する意味がないため、どの位置にあっても `Box<String>` は常に `Box<String>` となります。
>
{style="note"}

デフォルトでは生成されない場所でワイルドカードが必要な場合は、`@JvmWildcard` アノテーションを使用します：

```kotlin
fun boxDerived(value: Derived): Box<@JvmWildcard Derived> = Box(value)
// 以下のように変換されます
// Box<? extends Derived> boxDerived(Derived value) { ... }
```

逆に、ワイルドカードが生成される場所でそれを必要としない場合は、`@JvmSuppressWildcards` を使用します：

```kotlin
fun unboxBase(box: Box<@JvmSuppressWildcards Base>): Base = box.value
// 以下のように変換されます
// Base unboxBase(Box<Base> box) { ... }
```

>`@JvmSuppressWildcards` は、個々の型引数だけでなく、関数やクラスなどの宣言全体に対しても使用でき、その内部のすべてのワイルドカードを抑制できます。
>
{style="note"}

### Nothing 型の変換 {id="translation-of-type-nothing"}
 
[`Nothing`](exceptions.md#the-nothing-type) 型は Java に自然に対応するものがないため、特別な型です。実際、`java.lang.Void` を含むすべての Java の参照型は値として `null` を受け入れますが、`Nothing` はそれすら受け入れません。そのため、この型を Java の世界で正確に表現することはできません。このため、Kotlin は `Nothing` 型の引数が使用されている場所に raw 型（raw type）を生成します：

```kotlin
fun emptyList(): List<Nothing> = listOf()
// 以下のように変換されます
// List emptyList() { ... }
```

## インライン値クラス {id="inline-value-classes"}

<primary-label ref="experimental-general"/>

Java コードを Kotlin の[インライン値クラス（inline value class）](inline-classes.md)とスムーズに連携させたい場合は、[`@JvmExposeBoxed`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.jvm/-jvm-expose-boxed/) アノテーションまたは `-Xjvm-expose-boxed` コンパイラオプションを使用できます。これらのアプローチにより、Kotlin は Java との相互運用に必要なボクシングされた表現（boxed representation）を確実に生成します。

デフォルトでは、Kotlin はインライン値クラスを**アンボックス化された表現**（unboxed representation）を使用するようにコンパイルするため、Java からアクセスできないことがよくあります。
例えば、Java から `MyInt` クラスのコンストラクタを呼び出すことはできません：

```kotlin
@JvmInline
value class MyInt(val value: Int)
```

そのため、以下の Java コードは失敗します：

```java
MyInt input = new MyInt(5);
```

`@JvmExposeBoxed` アノテーションを使用すると、Kotlin は Java から直接呼び出すことができる public コンストラクタを生成します。
Java に公開する内容をきめ細かく制御するために、このアノテーションは以下のレベルで適用できます：

* クラス
* コンストラクタ
* 関数

コードで `@JvmExposeBoxed` アノテーションを使用する前に、`@OptIn(ExperimentalStdlibApi::class)` を使用してオプトインする必要があります。
例：

```kotlin
@OptIn(ExperimentalStdlibApi::class)
@JvmExposeBoxed
@JvmInline
value class MyInt(val value: Int)

@OptIn(ExperimentalStdlibApi::class)
@JvmExposeBoxed
fun MyInt.timesTwoBoxed(): MyInt = MyInt(this.value * 2)
```

これらのアノテーションを付加することで、Kotlin は `MyInt` クラス用の Java からアクセス可能なコンストラクタ**および**値クラスのボクシングされた形式を使用する拡張関数のバリアントを生成します。そのため、以下の Java コードが正常に実行されます：

```java
MyInt input = new MyInt(5);
MyInt output = ExampleKt.timesTwoBoxed(input);
```

モジュール内のすべてのインライン値クラスおよびそれらを使用する関数にこの動作を適用するには、`-Xjvm-expose-boxed` オプションを付けてコンパイルします。
このオプションを付けてコンパイルすると、モジュール内のすべての宣言に `@JvmExposeBoxed` アノテーションが付けられているのと同じ効果が得られます。

### 継承された関数 {id="inherited-functions"}

`@JvmExposeBoxed` アノテーションは、継承された関数に対してボクシングされた表現を自動的には生成しません。
 
継承された関数に必要な表現を生成するには、それを実装または継承するクラスでオーバーライドします：
 
```kotlin
interface IdTransformer {
    fun transformId(rawId: UInt): UInt = rawId
}

// transformId() 関数用のボクシングされた表現は生成されない
@OptIn(ExperimentalStdlibApi::class)
@JvmExposeBoxed
class LightweightTransformer : IdTransformer

// transformId() 関数用のボクシングされた表現が生成される
@OptIn(ExperimentalStdlibApi::class)
@JvmExposeBoxed
class DefaultTransformer : IdTransformer {
    override fun transformId(rawId: UInt): UInt = super.transformId(rawId)
}
```

Kotlin における継承の仕組みや、`super` キーワードを使用したスーパークラスの実装の呼び出し方法の詳細については、[継承](inheritance.md#calling-the-superclass-implementation)を参照してください。