[//]: # (title: クラス)

> クラスを作成する前に、以下のことを検討してください：
> * データを格納するには[データクラス](data-classes.md)を使用する。データクラスには、元のインスタンスを変更することなく変更されたコピーを作成できる[`copy()` 関数](data-classes.md#copying)が用意されています。
> * 最初から新しいクラスを作成するのではなく、[拡張](extensions.md)を使用して既存のクラスを拡張する。
>
{style="tip"}

他のオブジェクト指向言語と同様に、Kotlinでは再利用可能で構造化されたコードのために、_クラス_ を使用してデータ（プロパティ）と振る舞い（メンバ関数）をカプセル化します。プロパティはオブジェクトのデータを保持し、[メンバ関数はそのデータを操作します](#member-functions-and-state)。

クラスはオブジェクトの設計図またはテンプレートであり、[コンストラクタ](#constructors-and-initializer-blocks)を介して作成します。[クラスのインスタンスを作成する](#creating-instances)ことは、その設計図に基づいて具体的なオブジェクトを作成することを意味します。

Kotlinは、クラスを宣言するための簡潔な構文を提供しています。クラスを宣言するには、`class` キーワードに続けてクラス名を記述します：

```kotlin
class Person { /*...*/ }
```

クラス宣言は以下で構成されます：
* **クラスヘッダー**（以下を含むがこれらに限定されません）：
  * `class` キーワード
  * クラス名
  * 型パラメータ（存在する場合）
  * [プライマリコンストラクタ](#primary-constructor)（省略可能）
* **クラスボディ**（省略可能）：波括弧 `{}` で囲まれ、以下のような**クラスメンバ**を含みます：
  * [セカンダリコンストラクタ](#secondary-constructors)
  * [初期化ブロック](#initializer-blocks)
  * [関数](functions.md)
  * [プロパティ](properties.md)
  * [ネストしたクラスとインナークラス](nested-classes.md)
  * [オブジェクト宣言](object-declarations.md)

クラスヘッダーとボディはどちらも必要最小限に抑えることができます。
クラスにボディがない場合は、波括弧 `{}` を省略できます：

```kotlin
// プライマリコンストラクタを持つが、ボディを持たないクラス
class Person(val name: String, var age: Int)
```

以下は、ヘッダーとボディを持つクラスを宣言し、そこから[インスタンスを作成する](#creating-instances)例です：

```kotlin
// nameプロパティを初期化する
// プライマリコンストラクタを持つPersonクラス
class Person(val name: String) {
    // ageプロパティを持つクラスボディ
    var age: Int = 0
}

fun main() {
    // コンストラクタを呼び出してPersonクラスのインスタンスを作成
    val person = Person("Alice")

    // インスタンスのプロパティにアクセス
    println(person.name)
    // Alice
    println(person.age)
    // 0
}
```
{kotlin-runnable="true" id="class-with-header-and-body"}

## インスタンスの作成 {id="creating-instances"}

インスタンスは、プログラム内で実際に操作するオブジェクトを構築するための設計図としてクラスを使用するときに作成されます。

クラスのインスタンスを作成するには、[関数](functions.md)を呼び出すのと同様に、クラス名の後に丸括弧 `()` を記述します：

```kotlin
// Personクラスのインスタンスを作成
val anonymousUser = Person()
```

Kotlinでは、以下の方法でインスタンスを作成できます：

* **引数なし** (`Person()`): クラス内で宣言されている場合、デフォルト値を使用してインスタンスを作成します。
* **引数あり** (`Person(value)`): 特定の値を渡してインスタンスを作成します。

作成したインスタンスは、可変（`var`）または読み取り専用（`val`）の[変数](basic-syntax.md#variables)に代入できます：

```kotlin
// デフォルト値を使用してインスタンスを作成し、
// 可変変数に代入
var anonymousUser = Person()

// 特定の値を渡してインスタンスを作成し、
// 読み取り専用変数に代入
val namedUser = Person("Joe")
```

インスタンスは、[`main()` 関数](basic-syntax.md#program-entry-point)内、他の関数内、または別のクラス内など、必要な場所ならどこでも作成できます。
さらに、別の関数内でインスタンスを作成し、その関数を `main()` から呼び出すことも可能です。

以下のコードは、名前を格納するためのプロパティを持つ `Person` クラスを宣言しています。
また、デフォルトコンストラクタの値と特定の値の両方を使用してインスタンスを作成する方法も示しています：

```kotlin
// nameをデフォルト値で初期化する
// プライマリコンストラクタを持つクラスヘッダー
class Person(val name: String = "Sebastian")

fun main() {
    // デフォルトコンストラクタの値を使用してインスタンスを作成
    val anonymousUser = Person()

    // 特定の値を渡してインスタンスを作成
    val namedUser = Person("Joe")

    // インスタンスのnameプロパティにアクセス
    println(anonymousUser.name)
    // Sebastian
    println(namedUser.name)
    // Joe
}
```
{kotlin-runnable="true" id="create-instance-of-a-class"}

> 他のオブジェクト指向プログラミング言語とは異なり、Kotlinではクラスのインスタンスを作成する際に `new` キーワードを必要としません。
>
{style="note"}

ネストしたクラス、インナークラス、および無名インナークラスのインスタンス作成の詳細については、[ネストしたクラス](nested-classes.md)のセクションを参照してください。

## メンバ関数と状態 {id="member-functions-and-state"}

クラスはそのデータを[プロパティ](properties.md)に格納し、振る舞いを[メンバ関数](functions.md#member-functions)で定義します。
インスタンスの _状態（state）_ とは、クラス自身によって宣言された、あるいはスーパークラスから継承された、[バッキングフィールド](properties.md#backing-fields)を持つプロパティに格納されている値の集合のことです。

他のすべてのメンバは状態を保持せず、バッキングフィールドが格納している状態を読み書きすることしかできません。これには、メンバ関数や、他のプロパティから値を計算する[カスタムゲッターまたはセッター](properties.md#custom-getters-and-setters)を持つプロパティが含まれます。

`var` で宣言されたプロパティは可変であるため、メンバ関数でそれらを読み書きできます。
各インスタンスは独自の状態を保持するため、あるインスタンスを変更しても他のインスタンスには影響しません：

```kotlin
// 可変のbalanceプロパティを持つクラス
class BankAccount(val owner: String, var balance: Int = 0) {
    // 状態を更新するメンバ関数
    fun deposit(amount: Int) {
        balance += amount
    }

    // 有効な場合にのみ状態を更新し、
    // 更新が成功したかどうかを返すメンバ関数
    fun withdraw(amount: Int): Boolean {
        if (amount > balance) return false
        balance -= amount
        return true
    }

    // 状態を読み取るメンバ関数
    fun describe(): String = "$owner has $balance coins"
}

fun main() {
    val alice = BankAccount("Alice")
    val bob = BankAccount("Bob", balance = 50)

    // aliceインスタンスの状態を更新
    alice.deposit(100)
    println(alice.describe())
    // Alice has 100 coins

    // 引き出しに失敗した場合は状態が変更されない
    println(alice.withdraw(500))
    // false
    println(alice.describe())
    // Alice has 100 coins

    // 引き出しに成功すると状態が更新される
    println(alice.withdraw(30))
    // true
    println(alice.describe())
    // Alice has 70 coins

    // bobインスタンスは独自の独立した状態を維持する
    println(bob.describe())
    // Bob has 50 coins
}
```
{kotlin-runnable="true" id="class-member-functions-state"}

`val` プロパティは読み取り専用であるため、メンバ関数で再代入することはできません。
上記の例の `owner` のように、インスタンスの生存期間中に一定である必要があるデータには `val` を使用してください。変更されるデータには `var` を使用します：

```kotlin
class BankAccount(val owner: String, var balance: Int = 0) {
    fun rename(newOwner: String) {
        // owner = newOwner // エラー: valは再代入できません
        balance = 0 // OK: balanceはvarです
    }
}
```

> `val` 変数に代入されたインスタンスでメンバ関数を呼び出しても、そのインスタンスの状態が変更される可能性があります。`val` は _変数_ を読み取り専用にするものであり、それが指しているオブジェクトを変更不可能にするわけではありません。
>
{style="note"}

プロパティの読み書きを制御する（例えば無効な値を拒否するなど）には、[カスタムゲッターまたはセッター](properties.md#custom-getters-and-setters)を定義します。状態をクラスの外部から隠したままにするには、プロパティを `private` に設定し、代わりにメンバ関数を公開します。詳細については、[可視性修飾子](visibility-modifiers.md)を参照してください。

## コンストラクタと初期化ブロック {id="constructors-and-initializer-blocks"}

クラスのインスタンスを作成する際、そのコンストラクタのいずれかを呼び出します。Kotlinのクラスは、1つの[_プライマリコンストラクタ_](#primary-constructor)と、1つ以上の[_セカンダリコンストラクタ_](#secondary-constructors)を持つことができます。

プライマリコンストラクタは、クラスを初期化する主な方法です。
クラスヘッダーで宣言します。
セカンダリコンストラクタは、追加の初期化ロジックを提供します。
クラスボディで宣言します。

プライマリコンストラクタとセカンダリコンストラクタはどちらも省略可能です。コンストラクタを明示的に宣言していないクラスでも、パラメータを持たない暗黙のプライマリコンストラクタを持ちます。詳細については、[コンストラクタのないクラス](#classes-without-constructors)を参照してください。

### プライマリコンストラクタ {id="primary-constructor"}

プライマリコンストラクタは、インスタンスが[作成された](#creating-instances)ときの初期状態を設定します。
プライマリコンストラクタの宣言はパラメータをリストアップするだけであり、コードを含めることはできません。プライマリコンストラクタの実行中に実行する必要があるコードは、クラスボディ内の[初期化ブロック](#initializer-blocks)に追加してください。

プライマリコンストラクタを宣言するには、クラスヘッダーのクラス名の後に配置します：

```kotlin
class Person constructor(name: String) { /* クラスボディ */ }
```

プライマリコンストラクタに[アノテーション](annotations.md)や[可視性修飾子](visibility-modifiers.md#constructors)がない場合は、`constructor` キーワードを省略できます：

```kotlin
class Person(name: String) { /* クラスボディ */ }
```

プライマリコンストラクタでは、パラメータをプロパティとして宣言できます。引数名の前に `val` キーワードを使用すると読み取り専用プロパティになり、`var` キーワードを使用すると可変プロパティになります：

```kotlin
class Person(val name: String, var age: Int) { /* クラスボディ */ }
```

これらのコンストラクタパラメータプロパティはインスタンスの一部として格納され、クラスの外部からアクセスできます。

プロパティではないプライマリコンストラクタパラメータを宣言することも可能です。
これらのパラメータの前には `val` や `var` が付いていないため、インスタンスには格納されず、クラスボディ内でのみ使用できます：

```kotlin
// プロパティでもあるプライマリコンストラクタパラメータ
class PersonWithProperty(val name: String) {
    fun greet() {
        println("Hello, $name")
    }
}

// プライマリコンストラクタパラメータのみ（プロパティとして格納されない）
class PersonWithAssignment(name: String) {
    // 後で使用できるようにプロパティに代入する必要がある
    val displayName: String = name
    
    fun greet() {
        println("Hello, $displayName")
    }
}
```

プライマリコンストラクタで宣言されたプロパティには、クラスの[メンバ関数](functions.md#member-functions)からアクセスできます：

```kotlin
// プロパティを宣言するプライマリコンストラクタを持つクラス
class Person(val name: String, var age: Int) {
    // クラスプロパティにアクセスするメンバ関数
    fun introduce(): String {
        return "Hi, I'm $name and I'm $age years old."
    }

    // クラスプロパティを更新するメンバ関数
    fun celebrateBirthday() {
        age++
    }
}

fun main() {
    val person = Person("Alice", 29)
    println(person.introduce())
    // Hi, I'm Alice and I'm 29 years old.

    // インスタンスのageプロパティを更新
    person.celebrateBirthday()
    println(person.introduce())
    // Hi, I'm Alice and I'm 30 years old.
}
```
{kotlin-runnable="true" id="class-member-function-properties"}

プライマリコンストラクタのプロパティにデフォルト値を割り当てることもできます：

```kotlin
class Person(val name: String = "John", var age: Int = 30) { /* クラスボディ */ }
```

[インスタンス作成](#creating-instances)時にコンストラクタに値が渡されない場合、プロパティはデフォルト値を使用します：

```kotlin
// nameとageのデフォルト値を含む
// プライマリコンストラクタを持つクラス
class Person(val name: String = "John", var age: Int = 30)

fun main() {
    // デフォルト値を使用してインスタンスを作成
    val person = Person()
    println("Name: ${person.name}, Age: ${person.age}")
    // Name: John, Age: 30
}
```
{kotlin-runnable="true" id="class-with-primary-constructor"}

プライマリコンストラクタのパラメータを使用して、クラスボディ内で追加のクラスプロパティを直接初期化できます：

```kotlin
// nameとageのデフォルト値を含む
// プライマリコンストラクタを持つクラス
class Person(
    val name: String = "John",
    var age: Int = 30
) {
    // プライマリコンストラクタのパラメータから
    // descriptionプロパティを初期化
    val description: String = "Name: $name, Age: $age"
}

fun main() {
    // Personクラスのインスタンスを作成
    val person = Person()
    // descriptionプロパティにアクセス
    println(person.description)
    // Name: John, Age: 30
}
```
{kotlin-runnable="true" id="class-with-default-values"}

関数と同様に、コンストラクタ宣言でも[末尾のカンマ](coding-conventions.md#trailing-commas)を使用できます：

```kotlin
class Person(
    val name: String,
    val lastName: String,
    var age: Int,
) { /* クラスボディ */ }
```

インスタンス作成時に初期化コードを実行したい場合は、クラスボディ内の[初期化ブロック](#initializer-blocks)を使用します。

### 初期化ブロック {id="initializer-blocks"}

プライマリコンストラクタはクラスを初期化し、そのプロパティを設定します。
ほとんどの場合、これは単純なコードで処理できます。

[インスタンス作成](#creating-instances)時により複雑な処理を実行する必要がある場合は、クラスボディ内の _初期化ブロック_ にそのロジックを配置します。これらのブロックは、プライマリコンストラクタの実行時に実行されます。

初期化ブロックは、`init` キーワードに続けて波括弧 `{}` で宣言します。
初期化中に実行したいコードを波括弧の中に記述します：

```kotlin
// nameとageを初期化するプライマリコンストラクタを持つクラス
class Person(val name: String, var age: Int) {
    init {
        // インスタンス作成時に初期化ブロックが実行される
        println("Person created: $name, age $age.")
    }
}

fun main() {
    // Personクラスのインスタンスを作成
    Person("John", 30)
    // Person created: John, age 30.
}
```
{kotlin-runnable="true" id="class-with-initializer-block"}

初期化ブロック（`init {}`）は必要なだけ追加できます。これらは、プロパティの初期化子とともに、クラスボディに出現する順序で実行されます：

```kotlin
//sampleStart
// nameとageを初期化するプライマリコンストラクタを持つクラス
class Person(val name: String, var age: Int) {
    // 最初の初期化ブロック
    init {
        // インスタンス作成時に最初に実行される
        println("Person created: $name, age $age.")
    }

    // 2番目の初期化ブロック
    init {
        // 最初の初期化ブロックの後に実行される
        if (age < 18) {
            println("$name is a minor.")
        } else {
            println("$name is an adult.")
        }
    }
}

fun main() {
    // Personクラスのインスタンスを作成
    Person("John", 30)
    // Person created: John, age 30.
    // John is an adult.
}
//sampleEnd
```
{kotlin-runnable="true" id="class-with-second-initializer-block"}

初期化ブロックでは、プライマリコンストラクタのパラメータを使用できます。例えば上記のコードでは、1番目と2番目の初期化ブロックがプライマリコンストラクタの `name` と `age` パラメータを使用しています。

`init` ブロックの一般的な使用例の1つは、データのバリデーション（検証）です。例えば、[`require` 関数](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/require.html)を呼び出します：

```kotlin
class Person(val age: Int) {
    init {
        require(age > 0) { "age must be positive" }
    }
}
```

### セカンダリコンストラクタ {id="secondary-constructors"}

Kotlinでは、セカンダリコンストラクタはクラスがプライマリコンストラクタに加えて持つことができる追加のコンストラクタです。
セカンダリコンストラクタは、クラスを初期化する方法が複数必要な場合や、[Javaとの相互運用性](java-to-kotlin-interop.md)のために役立ちます。

セカンダリコンストラクタを宣言するには、クラスボディ内で `constructor` キーワードを使用し、丸括弧 `()` 内にコンストラクタパラメータを指定します。
波括弧 `{}` 内にコンストラクタロジックを追加します：

```kotlin
// nameとageを初期化するプライマリコンストラクタを持つクラスヘッダー
class Person(val name: String, var age: Int) {

    // ageをStringとして受け取り、
    // Intに変換するセカンダリコンストラクタ
    constructor(name: String, age: String) : this(name, age.toIntOrNull() ?: 0) {
        println("$name created with converted age: ${this.age}")
    }
}

fun main() {
    // ageをStringとして受け取るセカンダリコンストラクタを使用
    Person("Bob", "8")
    // Bob created with converted age: 8
}
```
{kotlin-runnable="true" id="class-with-secondary-constructor"}

> `age.toIntOrNull() ?: 0` という式はElvis演算子を使用しています。詳細については、[Null安全](null-safety.md#elvis-operator)を参照してください。
>
{style="tip"}

上記のコードでは、セカンダリコンストラクタは [`this` キーワード](this-expressions.md)を介してプライマリコンストラクタに委譲し、`name` と整数に変換された `age` の値を渡しています。`this` は現在のインスタンスを参照するため、`this.age` は作成中のインスタンスの `age` プロパティにアクセスします。

クラスにプライマリコンストラクタがある場合、すべてのセカンダリコンストラクタは直接または間接的にプライマリコンストラクタへ委譲する必要があります。この委譲により、セカンダリコンストラクタのロジックが実行される前に、すべてのプライマリコンストラクタの初期化ロジックが確実に実行されます。

コンストラクタの委譲には次の2通りがあります：
* **直接委譲**: セカンダリコンストラクタがプライマリコンストラクタを直接呼び出します。
* **間接委譲**: あるセカンダリコンストラクタが別のセカンダリコンストラクタを呼び出し、それが巡り巡ってプライマリコンストラクタへ委譲します。

以下は、直接委譲と間接委譲がどのように機能するかを示す例です：

```kotlin
// nameとageを初期化するプライマリコンストラクタを持つクラスヘッダー
class Person(
    val name: String,
    var age: Int
) {
    // プライマリコンストラクタへの直接委譲を行う
    // セカンダリコンストラクタ
    constructor(name: String) : this(name, 0) {
        println("Person created with default age: $age and name: $name.")
    }

    // 間接委譲を行うセカンダリコンストラクタ: 
    // this("Bob") -> constructor(name: String) -> プライマリコンストラクタ
    constructor() : this("Bob") {
        println("New person created with default age: $age and name: $name.")
    }
}

fun main() {
    // 直接委譲に基づいてインスタンスを作成
    Person("Alice")
    // Person created with default age: 0 and name: Alice.

    // 間接委譲に基づいてインスタンスを作成
    Person()
    // Person created with default age: 0 and name: Bob.
    // New person created with default age: 0 and name: Bob.
}
```
{kotlin-runnable="true" id="class-delegation"}

初期化ブロック（`init {}`）を持つクラスでは、これらのブロック内のコードはプライマリコンストラクタの一部となります。
セカンダリコンストラクタはまずプライマリコンストラクタに委譲するため、セカンダリコンストラクタのボディが実行される前に、すべての初期化ブロックとプロパティ初期化子が実行されます。クラスにプライマリコンストラクタがない場合でも、この委譲は暗黙的に発生します：

```kotlin
// プライマリコンストラクタを持たないクラスヘッダー
class Person {
    // インスタンス作成時に実行される初期化ブロック
    init {
        // セカンダリコンストラクタの前に実行される
        println("1. First initializer block runs")
    }

    // 整数パラメータを受け取るセカンダリコンストラクタ
    constructor(i: Int) {
        // 初期化ブロックの後に実行される
        println("2. Person $i is created")
    }
}

fun main() {
    // Personクラスのインスタンスを作成
    Person(1)
    // 1. First initializer block runs
    // 2. Person 1 is created
}
```
{kotlin-runnable="true" id="class-delegation-sequence"}

### コンストラクタのないクラス {id="classes-without-constructors"}

コンストラクタ（プライマリまたはセカンダリ）を一切宣言していないクラスには、パラメータのない暗黙のプライマリコンストラクタが存在します：

```kotlin
// 明示的なコンストラクタを持たないクラス
class Person {
    // プライマリコンストラクタもセカンダリコンストラクタも宣言されていない
}

fun main() {
    // 暗黙のプライマリコンストラクタを使用して
    // Personクラスのインスタンスを作成
    val person = Person()
}
```

この暗黙のプライマリコンストラクタの可視性は `public` であり、どこからでもアクセスできることを意味します。
クラスにパブリックコンストラクタを持たせたくない場合は、デフォルト以外の可視性を持つ空のプライマリコンストラクタを宣言してください：

```kotlin
class Person private constructor() { /*...*/ }
```

> JVM上では、プライマリコンストラクタのすべてのパラメータにデフォルト値がある場合、コンパイラはそれらのデフォルト値を使用する引数なしのコンストラクタを暗黙的に提供します。
> 
> これにより、引数なしコンストラクタを通じてクラスインスタンスを作成する [Jackson](https://github.com/FasterXML/jackson) や [Spring Data JPA](https://spring.io/projects/spring-data-jpa) などのライブラリをKotlinで利用しやすくなります。
>
> 次の例では、Kotlinはデフォルト値 `""` を使用する引数なしのコンストラクタ `Person()` を暗黙的に提供します：
> 
> ```kotlin
> class Person(val personName: String = "")
> ```
>
{style="note"}

## 継承 {id="inheritance"}

Kotlinにおけるクラスの継承を使用すると、既存のクラス（基底クラス）から新しいクラス（派生クラス）を作成し、そのプロパティや関数を継承しつつ、振る舞いを追加または変更できます。

派生クラスにプライマリコンストラクタがある場合、基底クラスはそのパラメータに従ってそのプライマリコンストラクタで初期化される必要があります。

派生クラスにプライマリコンストラクタがない場合、すべての[セカンダリコンストラクタ](#secondary-constructors)が基底クラス自体を初期化しなければなりません。各セカンダリコンストラクタは、基底クラスのコンストラクタ引数を伴う `super` キーワードを持つか、基底クラスを初期化する同じクラスの別のセカンダリコンストラクタに委譲する必要があります：

```kotlin
// 継承可能（open）な基底クラス
open class Person(val name: String) {
    init {
        println("Person $name created")
    }
}

// プライマリコンストラクタを持たない派生クラス
class Student : Person {
    var school: String

    // superキーワードを使用して
    // 基底クラスを初期化するセカンダリコンストラクタ
    constructor(name: String) : super(name) {
        school = "Unknown"
    }

    // スーパークラスを呼び出す別の
    // セカンダリコンストラクタに委譲するセカンダリコンストラクタ
    constructor(name: String, school: String) : this(name) {
        this.school = school
    }
}

fun main() {
    val alice = Student("Alice")
    // Person Alice created
    println(alice.school)
    // Unknown

    val bob = Student("Bob", "Engineering University")
    // Person Bob created
    println(bob.school)
    // Engineering University
}
```
{kotlin-runnable="true" id="class-super-constructor"}

異なるセカンダリコンストラクタから基底クラスの異なるコンストラクタを呼び出すことができます。

継承階層と `open` キーワードの使用方法に関する詳細については、[継承](inheritance.md)のセクションを参照してください。

## 抽象クラス {id="abstract-classes"}

Kotlinにおける抽象クラスとは、直接インスタンス化できないクラスのことです。抽象クラスは、実際の振る舞いを定義する他のクラスによって継承されるように設計されています。この振る舞いの定義は _実装_ と呼ばれます。

抽象クラスは、サブクラスで実装しなければならない抽象プロパティや抽象関数を宣言できます。

抽象クラスもコンストラクタを持つことができます。
これらのコンストラクタは、クラスプロパティを初期化し、サブクラスに必要なパラメータを強制します。
抽象クラスを宣言するには、`abstract` キーワードを使用します：

```kotlin
abstract class Person(val name: String, val age: Int)
```

抽象クラスは、抽象メンバと非抽象メンバ（プロパティおよび関数）の両方を持つことができます。
メンバを抽象として宣言するには、明示的に `abstract` キーワードを使用する必要があります。

抽象クラスや抽象関数はデフォルトで暗黙的に継承可能であるため、`open` キーワードを付与する必要はありません。
`open` キーワードの詳細については、[継承](inheritance.md#open-keyword)を参照してください。

抽象メンバは、抽象クラス内には実装を持ちません。
サブクラスまたは継承クラスで、`override` 関数またはプロパティを使用して実装を定義します：

```kotlin
// nameとageを宣言するプライマリコンストラクタを持つ抽象クラス
abstract class Person(
    val name: String,
    val age: Int
) {
    // 抽象メンバ
    // 実装は提供せず、
    // サブクラスで実装する必要がある
    abstract fun introduce()

    // 非抽象メンバ（実装を持つ）
    fun greet() {
        println("Hello, my name is $name.")
    }
}

// 抽象メンバの実装を提供するサブクラス
class Student(
    name: String,
    age: Int,
    val school: String
) : Person(name, age) {
    // サブクラス独自の状態を保持する可変プロパティ
    var credits: Int = 0

    // 状態を更新するメンバ関数
    fun enroll(course: String, courseCredits: Int) {
        credits += courseCredits
        println("$name enrolled in $course.")
    }

    override fun introduce() {
        println("I am $name, $age years old, and I study at $school with $credits credits.")
    }
}

fun main() {
    // Studentクラスのインスタンスを作成
    val student = Student("Alice", 20, "Engineering University")
    
    // 非抽象メンバを呼び出す
    student.greet()
    // Hello, my name is Alice.
    
    // オーバーライドされた抽象メンバを呼び出す
    student.introduce()
    // I am Alice, 20 years old, and I study at Engineering University with 0 credits.

    // インスタンスの状態を更新
    student.enroll("Thermodynamics", 5)
    // Alice enrolled in Thermodynamics.
    student.enroll("Linear Algebra", 3)
    // Alice enrolled in Linear Algebra.

    // 更新された状態を出力
    student.introduce()
    // I am Alice, 20 years old, and I study at Engineering University with 8 credits.
}
```
{kotlin-runnable="true" id="abstract-class"}

## コンパニオンオブジェクト {id="companion-objects"}

Kotlinでは、各クラスに1つの[コンパニオンオブジェクト](object-declarations.md#companion-objects)を持たせることができます。
コンパニオンオブジェクトはオブジェクト宣言の一種であり、クラスのインスタンスを作成することなく、クラス名を使用してそのメンバにアクセスできるようにします。

クラスのインスタンスを作成せずに呼び出せるものの、論理的にはそのクラスに関連している関数（ファクトリ関数など）を作成する必要がある場合を考えてみましょう。その場合、クラス内のコンパニオン[オブジェクト宣言](object-declarations.md)の中にその関数を宣言できます：

```kotlin
// nameプロパティを宣言するプライマリコンストラクタを持つクラス
class Person(
    val name: String
) {
    // コンパニオンオブジェクトを持つクラスボディ
    companion object {
        fun createAnonymous() = Person("Anonymous")
    }
}

fun main() {
    // クラスのインスタンスを作成せずに関数を呼び出す
    val anonymous = Person.createAnonymous()
    println(anonymous.name)
    // Anonymous
}
```
{kotlin-runnable="true" id="class-with-companion-object"}

クラス内にコンパニオンオブジェクトを宣言すると、クラス名のみを修飾子として使用してそのメンバにアクセスできます。

詳細については、[コンパニオンオブジェクト](object-declarations.md#companion-objects)を参照してください。