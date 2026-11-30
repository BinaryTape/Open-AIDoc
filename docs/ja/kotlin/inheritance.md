[//]: # (title: 継承)

> クラスを用いた継承階層を作成する前に、[抽象クラス](classes.md#abstract-classes) または [インターフェース](interfaces.md) の使用を検討してください。 
> 抽象クラスやインターフェースはデフォルトで継承可能です。これらは、他のクラスがそのメンバーを継承し、実装できるように設計されています。
>
{style="tip"}

Kotlin のすべてのクラスには共通のスーパークラス `Any` があり、スーパークラスが宣言されていないクラスのデフォルトのスーパークラスとなります。

```kotlin
class Example // 暗黙的に Any を継承
```

`Any` は `equals()`、`hashCode()`、`toString()` の3つのメソッドを持ちます。したがって、これらのメソッドはすべての Kotlin クラスに定義されています。

デフォルトでは、Kotlin のクラスは final であり、継承できません。クラスを継承可能にするには、`open` キーワードを付与します。

```kotlin
open class Base // 継承のために open にされたクラス

```

[詳細については、`open` キーワードを参照してください](#open-keyword)。

明示的なスーパークラス（スーパータイプ）を宣言するには、クラスヘッダーでコロンの後にその型を記述します。

```kotlin
open class Base(p: Int)

class Derived(p: Int) : Base(p)
```

派生クラスにプライマリコンストラクタがある場合、基底クラスはそのプライマリコンストラクタのパラメータに従って初期化できます（かつ初期化しなければなりません）。

派生クラスにプライマリコンストラクタがない場合、各セカンダリコンストラクタは `super` キーワードを使用して基底クラスを初期化するか、またはそれを初期化する別のコンストラクタに委任しなければなりません。この場合、異なるセカンダリコンストラクタが基底クラスの異なるコンストラクタを呼び出すことができる点に注意してください。

```kotlin
class MyView : View {
    constructor(ctx: Context) : super(ctx)

    constructor(ctx: Context, attrs: AttributeSet) : super(ctx, attrs)
}
```

## `open` キーワード {id="open-keyword"}

Kotlin では、`open` キーワードはクラスまたはメンバー（関数やプロパティ）がサブクラスでオーバーライド可能であることを示します。
デフォルトでは、Kotlin のクラスとそのメンバーは _final_ であり、明示的に `open` を付与しない限り、継承（クラスの場合）やオーバーライド（メンバーの場合）ができません。

```kotlin
// 継承を許可するために open キーワードを付与した基底クラス
open class Person(
    val name: String,
) {
    // サブクラスでオーバーライド可能な open 関数
    open fun introduce() {
        println("Hello, my name is $name.")
    }
}

// Person を継承し、introduce() 関数をオーバーライドするサブクラス
class Student(
    name: String,
    val school: String,
) : Person(name) {
    override fun introduce() {
        println("Hi, I'm $name, and I study at $school.")
    }
}
```

基底クラスのメンバーをオーバーライドした場合、オーバーライドしたメンバー自体もデフォルトで open になります。これを変更し、自クラスのサブクラスがその実装をオーバーライドするのを禁止したい場合は、オーバーライドするメンバーに明示的に `final` を付与できます。

```kotlin
// 継承を許可するために open キーワードを付与した基底クラス
open class Person(
    val name: String,
) {
    // サブクラスでオーバーライド可能な open 関数
    open fun introduce() {
        println("Hello, my name is $name.")
    }
}

// Person を継承し、introduce() 関数をオーバーライドするサブクラス
class Student(
    name: String,
    val school: String,
) : Person(name) {
    // final キーワードにより、サブクラスでのさらなるオーバーライドを防止
    final override fun introduce() {
        println("Hi, I'm $name, and I study at $school.")
    }
}
```

## メソッドのオーバーライド {id="overriding-methods"}

Kotlin では、オーバーライド可能なメンバーおよびオーバーライドに対して、明示的な修飾子が必要です。

```kotlin
open class Shape {
    open fun draw() { /*...*/ }
    fun fill() { /*...*/ }
}

class Circle() : Shape() {
    override fun draw() { /*...*/ }
}
```

`Circle.draw()` には `override` 修飾子が必要です。これが欠けているとコンパイラはエラーを出します。`Shape.fill()` のように関数に `open` 修飾子がない場合、`override` の有無にかかわらず、サブクラスで同じシグネチャを持つメソッドを宣言することは許可されません。final クラス（`open` 修飾子のないクラス）のメンバーに `open` 修飾子を追加しても効果はありません。

`override` を付与されたメンバー自体は open であるため、さらにサブクラスでオーバーライドされる可能性があります。再オーバーライドを禁止したい場合は、`final` を使用します。

```kotlin
open class Rectangle() : Shape() {
    final override fun draw() { /*...*/ }
}
```

## プロパティのオーバーライド {id="overriding-properties"}

オーバーライドの仕組みは、メソッドと同様にプロパティにも適用されます。スーパークラスで宣言され、派生クラスで再宣言されるプロパティには `override` を付与する必要があり、かつ互換性のある型を持たなければなりません。宣言された各プロパティは、初期化子を持つプロパティまたは `get` メソッドを持つプロパティによってオーバーライドできます。

```kotlin
open class Shape {
    open val vertexCount: Int = 0
}

class Rectangle : Shape() {
    override val vertexCount = 4
}
```

`val` プロパティを `var` プロパティでオーバーライドすることもできますが、その逆はできません。これは、`val` プロパティが本質的に `get` メソッドを宣言しているためであり、それを `var` としてオーバーライドすることで派生クラスに追加の `set` メソッドが宣言されるからです。

プライマリコンストラクタ内のプロパティ宣言の一部として `override` キーワードを使用できることにも注意してください。

```kotlin
interface Shape {
    val vertexCount: Int
}

class Rectangle(override val vertexCount: Int = 4) : Shape // 常に4つの頂点を持つ

class Polygon : Shape {
    override var vertexCount: Int = 0  // 後で任意の数値を設定可能
}
```

## 派生クラスの初期化順序 {id="derived-class-initialization-order"}

派生クラスの新しいインスタンスを生成する際、基底クラスの初期化が最初のステップとして実行されます（基底クラスのコンストラクタ引数の評価のみが先行します）。つまり、基底クラスの初期化は派生クラスの初期化ロジックが実行される前に行われます。

```kotlin
//sampleStart
open class Base(val name: String) {

    init { println("Initializing a base class") }

    open val size: Int = 
        name.length.also { println("Initializing size in the base class: $it") }
}

class Derived(
    name: String,
    val lastName: String,
) : Base(name.replaceFirstChar { it.uppercase() }.also { println("Argument for the base class: $it") }) {

    init { println("Initializing a derived class") }

    override val size: Int =
        (super.size + lastName.length).also { println("Initializing size in the derived class: $it") }
}
//sampleEnd

fun main() {
    println("Constructing the derived class(\"hello\", \"world\")")
    Derived("hello", "world")
}
```
{kotlin-runnable="true"}

これは、基底クラスのコンストラクタが実行される時点では、派生クラスで宣言またはオーバーライドされたプロパティがまだ初期化されていないことを意味します。基底クラスの初期化ロジックでこれらのプロパティを使用すると（直接的、またはオーバーライドされた別の `open` メンバーの実装を介した間接的であれ）、不正な動作や実行時エラーにつながる可能性があります。したがって、基底クラスを設計する際は、コンストラクタ、プロパティ初期化子、または `init` ブロックで `open` なメンバーを使用することを避けるべきです。

## スーパークラスの実装の呼び出し {id="calling-the-superclass-implementation"}

派生クラスのコードは、`super` キーワードを使用してスーパークラスの関数やプロパティアクセサの実装を呼び出すことができます。

```kotlin
open class Rectangle {
    open fun draw() { println("Drawing a rectangle") }
    val borderColor: String get() = "black"
}

class FilledRectangle : Rectangle() {
    override fun draw() {
        super.draw()
        println("Filling the rectangle")
    }

    val fillColor: String get() = super.borderColor
}
```

インナークラスの内部から外部クラスのスーパークラスにアクセスするには、外部クラス名で修飾した `super` キーワード（`super@Outer`）を使用します。

```kotlin
open class Rectangle {
    open fun draw() { println("Drawing a rectangle") }
    val borderColor: String get() = "black"
}

//sampleStart
class FilledRectangle: Rectangle() {
    override fun draw() {
        val filler = Filler()
        filler.drawAndFill()
    }
    
    inner class Filler {
        fun fill() { println("Filling") }
        fun drawAndFill() {
            super@FilledRectangle.draw() // Rectangle の draw() の実装を呼び出す
            fill()
            println("Drawn a filled rectangle with color ${super@FilledRectangle.borderColor}") // Rectangle の borderColor の get() の実装を使用する
        }
    }
}
//sampleEnd

fun main() {
    val fr = FilledRectangle()
        fr.draw()
}
```
{kotlin-runnable="true"}

## オーバーライドの規則 {id="overriding-rules"}

Kotlin では、実装の継承は次の規則によって規定されています。あるクラスが直近のスーパークラスから同一メンバーの複数の実装を継承した場合、そのメンバーをオーバーライドし、自身の実装を提供しなければなりません（継承した実装のいずれかを使用することも可能です）。

継承元の実装を取得するスーパータイプを指定するには、山括弧でスーパータイプ名を修飾した `super`（例: `super<Base>`）を使用します。

```kotlin
open class Rectangle {
    open fun draw() { /* ... */ }
}

interface Polygon {
    fun draw() { /* ... */ } // インターフェースのメンバーはデフォルトで 'open'
}

class Square() : Rectangle(), Polygon {
    // コンパイラは draw() のオーバーライドを要求する:
    override fun draw() {
        super<Rectangle>.draw() // Rectangle.draw() を呼び出す
        super<Polygon>.draw() // Polygon.draw() を呼び出す
    }
}
```

`Rectangle` と `Polygon` の両方を継承することは問題ありませんが、双方が `draw()` の実装を持っているため、曖昧さを排除するために `Square` で `draw()` をオーバーライドし、独自の実装を提供する必要があります。