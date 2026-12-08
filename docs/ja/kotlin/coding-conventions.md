[//]: # (title: コーディング規約)

広く認知され、従いやすいコーディング規約は、あらゆるプログラミング言語において不可欠です。
ここでは、Kotlinを使用するプロジェクトのためのコードスタイルとコード構成に関するガイドラインを提供します。

## IDEでスタイルを設定する {id="configure-style-in-ide"}

Kotlinの最も一般的な2つのIDEである[IntelliJ IDEA](https://www.jetbrains.com/idea/)と[Android Studio](https://developer.android.com/studio/)は、コードスタイリングの強力なサポートを提供しています。指定されたコードスタイルに従ってコードを自動的にフォーマットするように設定できます。

### スタイルガイドを適用する {id="apply-the-style-guide"}

1. **Settings/Preferences | Editor | Code Style | Kotlin** に移動します。
2. **Set from...** をクリックします。
3. **Kotlin style guide** を選択します。

### コードがスタイルガイドに従っているか検証する {id="verify-that-your-code-follows-the-style-guide"}

1. **Settings/Preferences | Editor | Inspections | General** に移動します。
2. **Incorrect formatting** インスペクションを有効にします。
スタイルガイドに記載されているその他の問題（命名規則など）を検証する追加のインスペクションは、デフォルトで有効になっています。

<!-- Replace with an external link when the guide is moved -->

詳細については、[IntelliJ IDEAでKotlinコードスタイルに移行する](code-style-migration-guide.md)ガイドを参照してください。

## ソースコードの構成 {id="source-code-organization"}

### ディレクトリ構造 {id="directory-structure"}

純粋なKotlinプロジェクトでは、共通のルートパッケージを省略したパッケージ構造に従うディレクトリ構造を推奨します。たとえば、プロジェクト内のすべてのコードが `org.example.kotlin` パッケージとそのサブパッケージにある場合、`org.example.kotlin` パッケージのファイルはソースルート直下に配置し、`org.example.kotlin.network.socket` のファイルはソースルートの `network/socket` サブディレクトリに配置する必要があります。

>JVMの場合: KotlinがJavaと一緒に使用されるプロジェクトでは、KotlinソースファイルはJavaソースファイルと同じソースルートに配置し、同じディレクトリ構造に従う必要があります。つまり、各ファイルはそれぞれのパッケージ宣言に対応するディレクトリに格納される必要があります。
>
{style="note"}

### ソースファイル名 {id="source-file-names"}

Kotlinファイルに単一のクラスまたはインターフェース（および関連するトップレベル宣言）のみが含まれている場合、そのファイル名はクラス名に拡張子 `.kt` を追加したものにする必要があります。これはすべての種類のクラスとインターフェースに適用されます。
ファイルに複数のクラスが含まれている場合、またはトップレベル宣言のみが含まれている場合は、ファイルに含まれる内容を表す名前を選択し、それに応じてファイル名を付けます。
各単語の最初の文字を大文字にする[アッパーキャメルケース（upper camel case）](https://en.wikipedia.org/wiki/Camel_case)を使用します。
たとえば、`ProcessDeclarations.kt` などです。

ファイル名は、ファイル内のコードが何を行うのかを説明するものにする必要があります。そのため、ファイル名に `Util` などの意味のない単語を使用することは避けるべきです。

#### マルチプラットフォームプロジェクト {id="multiplatform-projects"}

マルチプラットフォームプロジェクトでは、プラットフォーム固有のソースセットにあるトップレベル宣言を含むファイルには、ソースセットの名前に関連付けられたサフィックス（接尾辞）を付ける必要があります。たとえば：

* **jvm**Main/kotlin/Platform.**jvm**.kt
* **android**Main/kotlin/Platform.**android**.kt
* **ios**Main/kotlin/Platform.**ios**.kt

共通ソースセット（common source set）については、トップレベル宣言を含むファイルにサフィックスを付けてはいけません。たとえば、`commonMain/kotlin/Platform.kt` です。

##### 技術的詳細 {initial-collapse-state="collapsed" collapsible="true" id="technical-details"}

マルチプラットフォームプロジェクトでこのファイル命名規則に従うことを推奨する理由は、JVMの制限によるものです。JVMではトップレベルのメンバー（関数、プロパティ）が許可されていません。

これを回避するために、Kotlin JVMコンパイラはトップレベルのメンバー宣言を含むラッパークラス（いわゆる「ファイルファサード」）を作成します。ファイルファサードには、ファイル名から派生した内部名が付けられます。

一方で、JVMでは同じ完全修飾名（FQN: Fully Qualified Name）を持つ複数のクラスを許可していません。これにより、KotlinプロジェクトがJVM向けにコンパイルできなくなる状況が発生する可能性があります。

```none
root
|- commonMain/kotlin/myPackage/Platform.kt // 'fun count() { }' を含む
|- jvmMain/kotlin/myPackage/Platform.kt // 'fun multiply() { }' を含む
```

ここで両方の `Platform.kt` ファイルは同じパッケージにあるため、Kotlin JVMコンパイラは2つのファイルファサードを生成し、その両方がFQN `myPackage.PlatformKt` を持ちます。これにより、「Duplicate JVM classes」エラーが発生します。

これを回避する最も簡単な方法は、上記のガイドラインに従ってファイルの一方の名前を変更することです。この命名規則により、コードの可読性を維持しながら衝突を防ぐことができます。

> これらの推奨事項が冗長に思えるシナリオが2つありますが、それでも従うことを推奨します：
> 
> * 非JVMプラットフォームでは、ファイルファサードの重複に関する問題はありません。しかし、この命名規則はファイル命名の一貫性を保つのに役立ちます。
> * JVM上では、ソースファイルにトップレベルの宣言がない場合、ファイルファサードは生成されないため、名前の衝突に直面することはありません。
> 
>   しかし、この命名規則に従うことで、単純なリファクタリングや追加によってトップレベル関数が含まれ、同様の「Duplicate JVM classes」エラーが発生するような状況を回避できます。
> 
{style="tip"}

### ソースファイルの構成 {id="source-file-organization"}

同じKotlinソースファイルに複数の宣言（クラス、トップレベル関数、プロパティ）を配置することは、これらの宣言が意味的に互いに密接に関連しており、ファイルサイズが妥当な範囲内（数百行を超えない）に収まっている限り推奨されます。

特に、あるクラスの拡張関数を定義する際、そのクラスのすべてのクライアントに関連する場合は、クラス自体と同じファイルに配置します。特定のクライアントにのみ意味がある拡張関数を定義する場合は、そのクライアントのコードの隣に配置します。あるクラスのすべての拡張を保持するためだけのファイルを作成することは避けてください。

### クラスのレイアウト {id="class-layout"}

クラスの内容は、次の順序で記述する必要があります：

1. プロパティの宣言とイニシャライザブロック
2. セカンダリコンストラクタ
3. メソッドの宣言
4. コンパニオンオブジェクト（Companion object）

メソッド宣言をアルファベット順や可視性でソートしたり、通常のメソッドと拡張メソッドを分離したりしないでください。代わりに、上から下へクラスを読む人が何が起きているかのロジックを追えるように、関連するものを一緒に配置します。順序（高レベルの処理を先にするか、その逆か）を決めたら、それを一貫して維持してください。

ネストしたクラスは、それらのクラスを使用するコードの隣に配置します。クラスが外部で使用されることを意図しており、クラスの内部から参照されない場合は、最後（コンパニオンオブジェクトの後）に配置します。

### インターフェース実装のレイアウト {id="interface-implementation-layout"}

インターフェースを実装する際は、実装メンバーをインターフェースのメンバーと同じ順序で配置します（必要に応じて、実装に使用される追加のプライベートメソッドを間に挟みます）。

### オーバーロードのレイアウト {id="overload-layout"}

クラス内では、常にオーバーロードを隣同士に配置してください。

## 命名規則 {id="naming-rules"}

Kotlinにおけるパッケージとクラスの命名規則は非常にシンプルです：

* パッケージの名前は常に小文字で、アンダースコアは使用しません（`org.example.project`）。一般に、複数の単語からなる名前の使用は推奨されませんが、複数の単語を使用する必要がある場合は、単にそれらを連結するか、キャメルケースを使用します（`org.example.myProject`）。

* クラスとオブジェクトの名前にはアッパーキャメルケースを使用します：

```kotlin
open class DeclarationProcessor { /*...*/ }

object EmptyDeclarationProcessor : DeclarationProcessor() { /*...*/ }
```

### 関数名 {id="function-names"}
 
関数、プロパティ、ローカル変数の名前は小文字で始まり、アンダースコアを使用しないキャメルケースを使用します：

```kotlin
fun processDeclarations() { /*...*/ }
var declarationCount = 1
```

### クラス風の関数の名前 {id="names-for-class-like-functions"}

例外として、関数の名前が代わりにクラスの命名規則に従うべきケースが2つあります。この種の関数は通常、トップレベルで定義されます。

* クラスのインスタンスを作成するファクトリ関数は、抽象戻り値型と同じ名前にすることができます：

   ```kotlin
   interface Foo { /*...*/ }

   class FooImpl : Foo { /*...*/ }

   fun Foo(): Foo { return FooImpl() }
   ```

* `Unit` を返す `@Composable` 関数：

   ```kotlin
   @Composable fun TabHeader { /*...*/ }
   ```

### テストメソッドの名前 {id="names-for-test-methods"}

テスト（およびテスト**のみ**）では、バッククォートで囲まれたスペースを含むメソッド名を使用できます。なお、このようなメソッド名は、AndroidランタイムではAPIレベル30からのみサポートされていることに注意してください。テストコードではメソッド名にアンダースコアを使用することも許可されています。

```kotlin
class MyTestCase {
    @Test fun `ensure everything works`() { /*...*/ }

    @Test fun ensureEverythingWorks_onAndroid() { /*...*/ }
}
```

### プロパティ名 {id="property-names"}

定数の名前（`const` でマークされたプロパティ、またはカスタム `get` 関数を持たず完全にイミュータブルなデータを保持するトップレベルまたはオブジェクトの `val` プロパティ）は、[スクリーミングスネークケース（screaming snake case）](https://en.wikipedia.org/wiki/Snake_case)の規則に従い、大文字のみでアンダースコアで区切られた名前を使用する必要があります：

```kotlin
const val MAX_COUNT = 8
val USER_NAME_FIELD = "UserName"
```

振る舞いを持つオブジェクトやミュータブルなデータを保持するトップレベルまたはオブジェクトのプロパティの名前には、キャメルケースの名前を使用する必要があります：

```kotlin
val mutableCollection: MutableSet<String> = HashSet()
```

シングルトンオブジェクトへの参照を保持するプロパティの名前には、`object` 宣言と同じ命名スタイルを使用できます：

```kotlin
val PersonComparator: Comparator<Person> = /*...*/
```

enum定数の場合、用途に応じて、すべて大文字のアンダースコア区切り（[スクリーミングスネークケース](https://en.wikipedia.org/wiki/Snake_case)）の名前（`enum class Color { RED, GREEN }`）またはアッパーキャメルケースの名前を使用しても問題ありません。
   
### バッキングプロパティの名前 {id="names-for-backing-properties"}

あるクラスが同じ概念を表す2つのプロパティを持っており、一方が非プライベートAPI（`public`、`internal`、または `protected`）の一部であり、もう一方が実装の詳細である場合、プライベートプロパティの名前にアンダースコアのプレフィックスを使用します：

```kotlin
class C {
    private val _elementList = mutableListOf<Element>()

    val elementList: List<Element>
        get() = _elementList
}
```

### 適切な名前の選択 {id="choose-good-names"}

クラスの名前は通常、そのクラスが何で_ある_かを説明する名詞または名詞句にします：`List`、`PersonReader`。

メソッドの名前は通常、そのメソッドが何を_行う_かを表す動詞または動詞句にします：`close`、`readPersons`。
名前は、メソッドがオブジェクトを変更（mutate）するのか、それとも新しいオブジェクトを返すのかも示唆する必要があります。たとえば、`sort` はコレクションをその場でソート（インプレース）しますが、`sorted` はソートされたコレクションのコピーを返します。

エンティティの目的が何であるかを名前に明確に示す必要があるため、名前の中で意味のない単語（`Manager`、`Wrapper` など）を使用することは避けるのが最善です。

宣言名の一部として頭字語（アクロニム）を使用する場合は、次のルールに従ってください：

* 2文字の頭字語の場合は、両方の文字を大文字にします。たとえば、`IOStream` です。
* 2文字を超える頭字語の場合は、最初の文字のみを大文字にします。たとえば、`XmlFormatter` や `HttpInputStream` です。

## フォーマット {id="formatting"}

### インデント {id="indentation"}

インデントには4つのスペースを使用します。タブは使用しないでください。

波括弧（カーリーブレース）については、構文が始まる行の末尾に開始ブレースを置き、開始構文と水平方向に揃えた個別の行に閉じブレースを置きます。

```kotlin
if (elements != null) {
    for (element in elements) {
        // ...
    }
}
```

>Kotlinではセミコロンは省略可能であるため、改行には重要な意味があります。言語の設計上、Javaスタイルの波括弧が想定されており、別のフォーマットスタイルを使用しようとすると予期しない挙動に遭遇する可能性があります。
>
{style="note"}

### 水平方向の空白（スペース） {id="horizontal-whitespace"}

* 二項演算子の前後にスペースを置きます（`a + b`）。例外：「range to」演算子（`0..i`）の前後にはスペースを置かないでください。
* 単項演算子の前後にスペースを置かないでください（`a++`）。
* 制御フローキーワード（`if`、`when`、`for`、`while`）と対応する開き丸括弧の間にスペースを置きます。
* プライマリコンストラクタ宣言、メソッド宣言、またはメソッド呼び出しの開き丸括弧の前にはスペースを置かないでください。

```kotlin
class A(val x: Int)

fun foo(x: Int) { ... }

fun bar() {
    foo(1)
}
```

* `(`、`[` の直後、または `]`、`)` の直前にスペースを置かないでください。
* `.` や `?.` の前後にスペースを置かないでください：`foo.bar().filter { it > 2 }.joinToString()`、`foo?.bar()`。
* `//` の後にスペースを置きます：`// これはコメントです`。
* 型パラメータを指定するために使用される山括弧の前後にスペースを置かないでください：`class Map<K, V> { ... }`。
* `::` の前後にスペースを置かないでください：`Foo::class`、`String::length`。
* null許容型をマークするために使用される `?` の前にスペースを置かないでください：`String?`。

一般的なルールとして、いかなる種類の水平方向の整列（アライメント）も避けてください。識別子を異なる長さの名前に変更しても、宣言やその使用箇所のフォーマットに影響を与えるべきではありません。

### コロン {id="colon"}

以下のシナリオでは、`:` の前にスペースを置きます：

* 型とスーパータイプを区切るために使用される場合。
* スーパークラスのコンストラクタまたは同じクラスの別のコンストラクタに委譲する場合。
* `object` キーワードの後。
    
宣言とその型を区切る場合は、`:` の前にスペースを置かないでください。
 
`:` の後には常にスペースを置きます。

```kotlin
abstract class Foo<out T : Any> : IFoo {
    abstract fun foo(a: Int): T
}

class FooImpl : Foo() {
    constructor(x: String) : this(x) { /*...*/ }

    val x = object : IFoo { /*...*/ } 
}
```

### クラスヘッダー {id="class-headers"}

少数のプライマリコンストラクタパラメータを持つクラスは、1行で記述できます：

```kotlin
class Person(id: Int, name: String)
```

より長いヘッダーを持つクラスは、各プライマリコンストラクタパラメータがインデントされた個別の行になるようにフォーマットする必要があります。
また、閉じ丸括弧は新しい行に配置する必要があります。継承を使用する場合、スーパークラスのコンストラクタ呼び出しや実装されるインターフェースのリストは、括弧と同じ行に配置する必要があります：

```kotlin
class Person(
    id: Int,
    name: String,
    surname: String
) : Human(id, name) { /*...*/ }
```

複数のインターフェースがある場合、スーパークラスのコンストラクタ呼び出しを最初に配置し、各インターフェースを異なる行に配置する必要があります：

```kotlin
class Person(
    id: Int,
    name: String,
    surname: String
) : Human(id, name),
    KotlinMaker { /*...*/ }
```

スーパータイプのリストが長いクラスの場合は、コロンの後に改行を入れ、すべてのスーパータイプ名を水平方向に揃えます：

```kotlin
class MyFavouriteVeryLongClassHolder :
    MyLongHolder<MyFavouriteVeryLongClass>(),
    SomeOtherInterface,
    AndAnotherOne {

    fun foo() { /*...*/ }
}
```

クラスヘッダーが長い場合にクラスヘッダーとボディを明確に分離するには、クラスヘッダーの後に空行を置く（上記の例のように）か、開始波括弧を個別の行に置きます：

```kotlin
class MyFavouriteVeryLongClassHolder :
    MyLongHolder<MyFavouriteVeryLongClass>(),
    SomeOtherInterface,
    AndAnotherOne 
{
    fun foo() { /*...*/ }
}
```

コンストラクタパラメータには通常のインデント（4つのスペース）を使用します。これにより、プライマリコンストラクタで宣言されたプロパティが、クラスのボディで宣言されたプロパティと同じインデントを持つようになります。

### 修飾子の順序 {id="modifiers-order"}

宣言に複数の修飾子がある場合は、常に次の順序で配置してください：

```kotlin
public / protected / private / internal
expect / actual
final / open / abstract / sealed / const
external
override
lateinit
tailrec
vararg
suspend
inner
enum / annotation / fun // `fun interface` の修飾子として
companion
inline / value
infix
operator
data
```

すべてのアノテーションは修飾子の前に配置します：

```kotlin
@Named("Foo")
private val foo: Foo
```

ライブラリを作成しているのでない限り、冗長な修飾子（たとえば `public`）は省略してください。

### アノテーション {id="annotations"}

アノテーションは、それが適用される宣言の前の個別の行に、同じインデントで配置します：

```kotlin
@Target(AnnotationTarget.PROPERTY)
annotation class JsonExclude
```

引数のないアノテーションは、同じ行に配置してもかまいません：

```kotlin
@JsonExclude @JvmField
var x: String
```

引数のない単一のアノテーションは、対応する宣言と同じ行に配置できます：

```kotlin
@Test fun foo() { /*...*/ }
```

### ファイルアノテーション {id="file-annotations"}

ファイルアノテーションは、ファイルコメント（存在する場合）の後、`package` 宣言の前に配置され、`package` とは空行で区切られます（パッケージではなくファイルを対象としているという事実を強調するため）。

```kotlin
/** License, copyright and whatever */
@file:JvmName("FooBar")

package foo.bar
```

### 関数 {id="functions"}

関数のシグネチャが1行に収まらない場合は、次の構文を使用します：

```kotlin
fun longMethodName(
    argument: ArgumentType = defaultValue,
    argument2: AnotherArgumentType,
): ReturnType {
    // body
}
```

関数パラメータには通常のインデント（4つのスペース）を使用します。これにより、コンストラクタパラメータとの一貫性を保つことができます。

ボディが単一の式で構成される関数の場合は、式ボディ（expression body）を使用することを推奨します。

```kotlin
fun foo(): Int {     // 良くない例
    return 1 
}

fun foo() = 1        // 良い例
```

### 式ボディ（Expression bodies） {id="expression-bodies"}

関数が持つ式ボディの最初の行が宣言と同じ行に収まらない場合は、最初の行に `=` 記号を置き、式ボディを4つのスペースでインデントします。

```kotlin
fun f(x: String, y: String, z: String) =
    veryLongFunctionCallWithManyWords(andLongParametersToo(), x, y, z)
```

### プロパティ {id="properties"}

非常に単純な読み取り専用プロパティの場合は、1行のフォーマットを検討してください：

```kotlin
val isEmpty: Boolean get() = size == 0
```

より複雑なプロパティの場合は、常に `get` および `set` キーワードを個別の行に配置します：

```kotlin
val foo: String
    get() { /*...*/ }
```

イニシャライザを持つプロパティで、イニシャライザが長い場合は、`=` 記号の後に改行を入れ、イニシャライザを4つのスペースでインデントします：

```kotlin
private val defaultCharset: Charset? =
    EncodingRegistry.getInstance().getDefaultCharsetForPropertiesFiles(file)
```

### 制御フロー文 {id="control-flow-statements"}

`if` または `when` 文の条件が複数行にわたる場合は、常に文のボディの周りに波括弧を使用します。
文の開始位置を基準として、条件の各後続行を4つのスペースでインデントします。
条件の閉じ丸括弧は、開始波括弧と一緒に個別の行に配置します：

```kotlin
if (!component.isSyncing &&
    !hasAnyKotlinRuntimeInScope(module)
) {
    return createKotlinNotConfiguredPanel(module)
}
```

これにより、条件と文のボディを整列させるのに役立ちます。

`else`、`catch`、`finally` キーワード、および `do-while` ループの `while` キーワードは、前の波括弧と同じ行に配置します：

```kotlin
if (condition) {
    // body
} else {
    // else part
}

try {
    // body
} finally {
    // cleanup
}
```

`when` 文では、分岐が複数行にわたる場合、隣接するケースブロックと空行で区切ることを検討してください：

```kotlin
private fun parsePropertyValue(propName: String, token: Token) {
    when (token) {
        is Token.ValueToken ->
            callback.visitValue(propName, token.value)

        Token.LBRACE -> { // ...
        }
    }
}
```

短い分岐は、波括弧なしで条件と同じ行に配置します。

```kotlin
when (foo) {
    true -> bar() // 良い例
    false -> { baz() } // 良くない例
}
```

### メソッド呼び出し {id="method-calls"}

長い引数リストでは、開き丸括弧の後に改行を入れます。引数は4つのスペースでインデントします。
密接に関連する複数の引数は、同じ行にグループ化します。

```kotlin
drawSquare(
    x = 10, y = 10,
    width = 100, height = 100,
    fill = true
)
```

引数名と値を区切る `=` 記号の前後にスペースを置きます。

### メソッドチェーン呼び出しの改行 {id="wrap-chained-calls"}

メソッドチェーン呼び出しを改行する場合、`.` 文字または `?.` 演算子を次の行に配置し、インデントを1段階入れます：

```kotlin
val anchor = owner
    ?.firstChild!!
    .siblings(forward = true)
    .dropWhile { it is PsiComment || it is PsiWhiteSpace }
```

チェーンの最初の呼び出しの前には通常改行を入れるべきですが、その方がコードとして自然である場合は省略してもかまいません。

### ラムダ {id="lambdas"}

ラムダ式では、波括弧の周り、およびパラメータとボディを区切る矢印の周りにスペースを使用する必要があります。呼び出しが単一のラムダを受け取る場合は、可能な限り括弧の外側に渡します。

```kotlin
list.filter { it > 10 }
```

ラムダにラベルを割り当てる場合は、ラベルと開き波括弧の間にスペースを置かないでください：

```kotlin
fun foo() {
    ints.forEach lit@{
        // ...
    }
}
```

複数行のラムダでパラメータ名を宣言する場合は、パラメータ名を最初の行に配置し、その後に矢印と改行を続けます：

```kotlin
appendCommaSeparated(properties) { prop ->
    val propertyValue = prop.get(obj)  // ...
}
```

パラメータリストが長すぎて1行に収まらない場合は、矢印を個別の行に配置します：

```kotlin
foo {
    context: Context,
    environment: Env
    ->
    context.configureEnv(environment)
}
```

### 末尾のカンマ（Trailing commas） {id="trailing-commas"}

末尾のカンマ（トレイリングカンマ）とは、一連の要素の最後の項目の後にあるカンマ記号のことです：

```kotlin
class Person(
    val firstName: String,
    val lastName: String,
    val age: Int, // 末尾のカンマ
)
```

末尾のカンマを使用することには、いくつかの利点があります：

* 変更された値だけに注目が集まるため、バージョン管理のdiffがよりクリーンになります。
* 要素の追加や並べ替えが容易になります。要素を操作する際にカンマを追加または削除する必要がありません。
* オブジェクトのイニシャライザなどのコード生成が簡素化されます。最後の要素にもカンマを含めることができます。

末尾のカンマは完全にオプションであり、それらがなくてもコードは問題なく動作します。Kotlinスタイルガイドでは、宣言側での末尾のカンマの使用を推奨しており、呼び出し側で使用するかどうかは開発者の裁量に任されています。

IntelliJ IDEAフォーマッタで末尾のカンマを有効にするには、**Settings/Preferences | Editor | Code Style | Kotlin** に移動し、**Other** タブを開いて **Use trailing comma** オプションを選択します。

#### 列挙型（Enum） {initial-collapse-state="collapsed" collapsible="true" id="enumerations"}

```kotlin
enum class Direction {
    NORTH,
    SOUTH,
    WEST,
    EAST, // 末尾のカンマ
}
```

#### 値引数 {initial-collapse-state="collapsed" collapsible="true" id="value-arguments"}

```kotlin
fun shift(x: Int, y: Int) { /*...*/ }
shift(
    25,
    20, // 末尾のカンマ
)
val colors = listOf(
    "red",
    "green",
    "blue", // 末尾のカンマ
)
```

#### クラスのプロパティとパラメータ {initial-collapse-state="collapsed" collapsible="true" id="class-properties-and-parameters"}

```kotlin
class Customer(
    val name: String,
    val lastName: String, // 末尾のカンマ
)
class Customer(
    val name: String,
    lastName: String, // 末尾のカンマ
)
```

#### 関数の値パラメータ {initial-collapse-state="collapsed" collapsible="true" id="function-value-parameters"}

```kotlin
fun powerOf(
    number: Int, 
    exponent: Int, // 末尾のカンマ
) { /*...*/ }
constructor(
    x: Comparable<Number>,
    y: Iterable<Number>, // 末尾のカンマ
) {}
fun print(
    vararg quantity: Int,
    description: String, // 末尾のカンマ
) {}
```

#### 型が省略可能なパラメータ（セッターを含む） {initial-collapse-state="collapsed" collapsible="true" id="parameters-with-optional-type-including-setters"}

```kotlin
val sum: (Int, Int, Int) -> Int = fun(
    x,
    y,
    z, // 末尾のカンマ
): Int {
    return x + y + x
}
println(sum(8, 8, 8))
```

#### インデックス接尾辞 {initial-collapse-state="collapsed" collapsible="true" id="indexing-suffix"}

```kotlin
class Surface {
    operator fun get(x: Int, y: Int) = 2 * x + 4 * y - 10
}
fun getZValue(mySurface: Surface, xValue: Int, yValue: Int) =
    mySurface[
        xValue,
        yValue, // 末尾のカンマ
    ]
```

#### ラムダ内のパラメータ {initial-collapse-state="collapsed" collapsible="true" id="parameters-in-lambdas"}

```kotlin
fun main() {
    val x = {
            x: Comparable<Number>,
            y: Iterable<Number>, // 末尾のカンマ
        ->
        println("1")
    }
    println(x)
}
```

#### whenのエントリ {initial-collapse-state="collapsed" collapsible="true" id="when-entry"}

```kotlin
fun isReferenceApplicable(myReference: KClass<*>) = when (myReference) {
    Comparable::class,
    Iterable::class,
    String::class, // 末尾のカンマ
        -> true
    else -> false
}
```

#### コレクションリテラル（アノテーション内） {initial-collapse-state="collapsed" collapsible="true" id="collection-literals-in-annotations"}

```kotlin
annotation class ApplicableFor(val services: Array<String>)
@ApplicableFor([
    "serializer",
    "balancer",
    "database",
    "inMemoryCache", // 末尾のカンマ
])
fun run() {}
```

#### 型引数 {initial-collapse-state="collapsed" collapsible="true" id="type-arguments"}

```kotlin
fun <T1, T2> foo() {}
fun main() {
    foo<
            Comparable<Number>,
            Iterable<Number>, // 末尾のカンマ
            >()
}
```

#### 型パラメータ {initial-collapse-state="collapsed" collapsible="true" id="type-parameters"}

```kotlin
class MyMap<
        MyKey,
        MyValue, // 末尾のカンマ
        > {}
```

#### 分割代入宣言 {initial-collapse-state="collapsed" collapsible="true" id="destructuring-declarations"}

```kotlin
data class Car(val manufacturer: String, val model: String, val year: Int)
val myCar = Car("Tesla", "Y", 2019)
val (
    manufacturer,
    model,
    year, // 末尾のカンマ
) = myCar
val cars = listOf<Car>()
fun printMeanValue() {
    var meanValue: Int = 0
    for ((
        _,
        _,
        year, // 末尾のカンマ
    ) in cars) {
        meanValue += year
    }
    println(meanValue/cars.size)
}
printMeanValue()
```

## ドキュメンテーションコメント {id="documentation-comments"}

長いドキュメンテーションコメントの場合は、開始の `/**` を個別の行に置き、その後の各行をアスタリスクで始めます：

```kotlin
/**
 * これは複数行にわたる
 * ドキュメンテーションコメントです。
 */
```

短いコメントは1行に配置できます：

```kotlin
/** これは短いドキュメンテーションコメントです。 */
```

一般に、`@param` タグや `@return` タグの使用は避けてください。代わりに、パラメータや戻り値の説明をドキュメンテーションコメント内に直接組み込み、パラメータが言及されている場所にはリンクを追加します。`@param` や `@return` は、本文の流れに収まらない詳細な説明が必要な場合にのみ使用してください。

```kotlin
// このような記述は避けてください:

/**
 * 指定された数値の絶対値を返します。
 * @param number 絶対値を返す対象の数値。
 * @return 絶対値。
 */
fun abs(number: Int): Int { /*...*/ }

// 代わりにこのように記述します:

/**
 * 指定された [number] の絶対値を返します。
 */
fun abs(number: Int): Int { /*...*/ }
```

## 冗長な構文の回避 {id="avoid-redundant-constructs"}

一般的に、Kotlinの特定の構文構造が省略可能であり、IDEによって冗長としてハイライトされる場合、コード内ではそれを省略すべきです。単に「明確にするため」という理由だけで、コード内に不要な構文要素を残さないでください。

### Unit戻り値型 {id="unit-return-type"}

関数が `Unit` を返す場合、戻り値型は省略する必要があります：

```kotlin
fun foo() { // ここでは ": Unit" が省略されている

}
```

### セミコロン {id="semicolons"}

可能な限りセミコロンは省略してください。

### 文字列テンプレート {id="string-templates"}

文字列テンプレートに単純な変数を挿入する場合は、波括弧を使用しないでください。波括弧は、より長い式に対してのみ使用します：

```kotlin
println("$name has ${children.size} children")
```

ドル記号文字 `$` を文字列リテラルとして扱うには、[マルチダラー文字列補間（Multi-dollar string interpolation）](strings.md#multi-dollar-string-interpolation)を使用します：

```kotlin
val KClass<*>.jsonSchema : String
    get() = $$"""
        {
            "$schema": "https://json-schema.org/draft/2020-12/schema",
            "$id": "https://example.com/product.schema.json",
            "$dynamicAnchor": "meta",
            "title": "$${simpleName ?: qualifiedName ?: "unknown"}",
            "type": "object"
        }
        """
```

## 言語機能のイディオマティックな使用 {id="idiomatic-use-of-language-features"}

### イミュータビリティ（不変性） {id="immutability"}

ミュータブル（可変）なデータよりもイミュータブル（不変）なデータの使用を推奨します。初期化後に変更されないローカル変数やプロパティは、`var` ではなく常に `val` として宣言してください。

変更されないコレクションを宣言する場合は、常にイミュータブルなコレクションインターフェース（`Collection`、`List`、`Set`、`Map`）を使用してください。ファクトリ関数を使用してコレクションインスタンスを作成する場合、可能な限りイミュータブルなコレクション型を返す関数を常に使用してください：

```kotlin
// 良くない例: 変更されない値に対してミュータブルなコレクション型を使用している
fun validateValue(actualValue: String, allowedValues: HashSet<String>) { ... }

// 良い例: 代わりにイミュータブルなコレクション型が使用されている
fun validateValue(actualValue: String, allowedValues: Set<String>) { ... }

// 良くない例: arrayListOf() はミュータブルなコレクション型である ArrayList<T> を返す
val allowedValues = arrayListOf("a", "b", "c")

// 良い例: listOf() は List<T> を返す
val allowedValues = listOf("a", "b", "c")
```

### デフォルトパラメータ値 {id="default-parameter-values"}

オーバーロードされた関数を宣言するよりも、デフォルトパラメータ値を持つ関数を宣言することを優先してください。

```kotlin
// 良くない例
fun foo() = foo("a")
fun foo(a: String) { /*...*/ }

// 良い例
fun foo(a: String = "a") { /*...*/ }
```

### 型エイリアス（Type aliases） {id="type-aliases"}

コードベース内で複数回使用される関数型や型パラメータを持つ型がある場合は、それに対する型エイリアスを定義することを推奨します：

```kotlin
typealias MouseClickHandler = (Any, MouseEvent) -> Unit
typealias PersonIndex = Map<String, Person>
```
名前の衝突を回避するためにプライベートまたはインターナルの型エイリアスを使用する場合は、[パッケージとインポート](packages.md)で説明されている `import ... as ...` を優先してください。

### ラムダパラメータ {id="lambda-parameters"}

短くネストされていないラムダでは、パラメータを明示的に宣言する代わりに `it` 規則を使用することが推奨されます。パラメータを持つネストされたラムダでは、常にパラメータを明示的に宣言してください。

### ラムダでのリターン {id="returns-in-a-lambda"}

ラムダ内で複数のラベル付きリターンを使用することは避けてください。単一の脱出ポイントを持つようにラムダをリファクタリングすることを検討してください。それが不可能な場合や十分に明確でない場合は、ラムダを無名関数に変換することを検討してください。

ラムダ内の最後の文にラベル付きリターンを使用しないでください。

### 名前付き引数 {id="named-arguments"}

コンテキストからすべてのパラメータの意味が完全に明確である場合を除き、メソッドが同じプリミティブ型の複数のパラメータを取る場合や、`Boolean` 型のパラメータに対しては、名前付き引数構文を使用してください。

```kotlin
drawSquare(x = 10, y = 10, width = 100, height = 100, fill = true)
```

### 条件文 {id="conditional-statements"}

`try`、`if`、`when` は、式としての形式を使用することを推奨します。

```kotlin
return if (x) foo() else bar()
```

```kotlin
return when(x) {
    0 -> "zero"
    else -> "nonzero"
}
```

上記は、以下よりも推奨されます：

```kotlin
if (x)
    return foo()
else
    return bar()
```

```kotlin
when(x) {
    0 -> return "zero"
    else -> return "nonzero"
}
```

### if 対 when {id="if-versus-when"}

二者択一の条件には、`when` ではなく `if` を使用することを推奨します。
たとえば、`when` を使用した以下の構文の代わりに：

```kotlin
when (x) {
    null -> // ...
    else -> // ...
}
```

`if` を使用した次の構文を使用します：

```kotlin
if (x == null) ... else ...
```

選択肢が3つ以上ある場合は、`when` を使用することを推奨します。

### when式におけるガード条件 {id="guard-conditions-in-when-expression"}

[ガード条件](control-flow.md#guard-conditions-in-when-expressions)を持つ `when` 式または文で複数のブール式を組み合わせる場合は、括弧を使用してください：

```kotlin
when (status) {
    is Status.Ok if (status.info.isEmpty() || status.info.id == null) -> "no information"
}
```

以下のように書くのは避けてください：

```kotlin
when (status) {
    is Status.Ok if status.info.isEmpty() || status.info.id == null -> "no information"
}
```

### 条件におけるnull許容のBoolean値 {id="nullable-boolean-values-in-conditions"}

条件文でnull許容の `Boolean` を使用する必要がある場合は、`if (value == true)` または `if (value == false)` によるチェックを使用してください。

### ループ {id="loops"}

ループよりも高階関数（`filter`、`map` など）を使用することを推奨します。例外：`forEach`（`forEach` のレシーバがnull許容であるか、`forEach` がより長い呼び出しチェーンの一部として使用されている場合を除き、通常の `for` ループの使用を優先してください）。

複数の高階関数を使用した複雑な式とループのどちらかを選択する場合は、それぞれの場合に実行される操作のコストを理解し、パフォーマンスへの配慮を念頭に置いてください。

### 範囲（Range）に対するループ {id="loops-on-ranges"}

排他的な上限（終端を含まない）を持つ範囲でループするには、`..<` 演算子を使用します：

```kotlin
for (i in 0..n - 1) { /*...*/ }  // 良くない例
for (i in 0..<n) { /*...*/ }  // 良い例
```

### 文字列 {id="strings"}

文字列の連結よりも文字列テンプレートを使用することを優先してください。

通常の文字列リテラルに `\n` エスケープシーケンスを埋め込むよりも、複数行文字列を使用することを優先してください。

複数行文字列でインデントを維持するには、結果の文字列に内部的なインデントが不要な場合は `trimIndent` を使用し、内部的なインデントが必要な場合は `trimMargin` を使用します：

```kotlin
fun main() {
//sampleStart
    println("""
     Not
     trimmed
     text
     """
    )

    println("""
     Trimmed
     text
     """.trimIndent()
    )

    println()

    val a = """Trimmed to margin text:
            |if(a > 1) {
            |    return a
            |}""".trimMargin()

   println(a)
//sampleEnd
}
```
{kotlin-runnable="true"}

[JavaとKotlinの複数行文字列の違い](java-to-kotlin-idioms-strings.md#use-multiline-strings)について確認してください。

### 関数 vs プロパティ {id="functions-vs-properties"}

一部のシナリオでは、引数のない関数と読み取り専用プロパティが相互に交換可能である場合があります。
セマンティクスは似ていますが、どちらを優先すべきかについてのスタイルの慣習がいくつかあります。

基礎となるアルゴリズムが以下の条件を満たす場合は、関数よりもプロパティを優先してください：

* 例外をスローしない。
* 計算コストが低い（または初回実行時にキャッシュされる）。
* オブジェクトの状態が変更されていない場合、何度呼び出しても同じ結果を返す。

### 拡張関数 {id="extension-functions"}

拡張関数を積極的に活用してください。あるオブジェクトに対して主に動作する関数がある場合は、常にそのオブジェクトをレシーバとして受け取る拡張関数にすることを検討してください。APIの汚染を最小限に抑えるために、拡張関数の可視性は意味のある範囲で制限してください。必要に応じて、ローカル拡張関数、メンバー拡張関数、またはプライベート可視性を持つトップレベル拡張関数を使用します。

### 中置関数（Infix functions） {id="infix-functions"}

関数が同様の役割を果たす2つのオブジェクトに対して動作する場合にのみ、その関数を `infix` として宣言してください。良い例：`and`、`to`、`zip`。
悪い例：`add`。

レシーバオブジェクトを変更（mutate）する場合は、メソッドを `infix` として宣言しないでください。

### ファクトリ関数 {id="factory-functions"}

クラスのファクトリ関数を宣言する場合、クラス自体と同じ名前を付けることは避けてください。ファクトリ関数の動作が特別である理由を明確にする、個別の名前を使用することを推奨します。特別なセマンティクスが本当に存在しない場合にのみ、クラスと同じ名前を使用できます。

```kotlin
class Point(val x: Double, val y: Double) {
    companion object {
        fun fromPolar(angle: Double, radius: Double) = Point(...)
    }
}
```

異なるスーパークラスのコンストラクタを呼び出さず、デフォルト値を持つパラメータを含む単一のコンストラクタに減らすこともできない、複数のオーバーロードされたコンストラクタを持つオブジェクトがある場合は、オーバーロードされたコンストラクタをファクトリ関数に置き換えることを推奨します。

### プラットフォーム型 {id="platform-types"}

プラットフォーム型の式を返すパブリックな関数/メソッドは、そのKotlin型を明示的に宣言する必要があります：

```kotlin
fun apiCall(): String = MyJavaApi.getProperty("name")
```

プラットフォーム型の式で初期化されるプロパティ（パッケージレベルまたはクラスレベル）は、そのKotlin型を明示的に宣言する必要があります：

```kotlin
class Person {
    val name: String = MyJavaApi.getProperty("name")
}
```

プラットフォーム型の式で初期化されるローカル値は、型宣言を含めても含めなくてもかまいません：

```kotlin
fun main() {
    val name = MyJavaApi.getProperty("name")
    println(name)
}
```

### スコープ関数 apply/with/run/also/let {id="scope-functions-apply-with-run-also-let"}

Kotlinは、指定されたオブジェクトのコンテキスト内でコードブロックを実行するための関数のセットを提供しています：`let`、`run`、`with`、`apply`、`also`。
ケースに適したスコープ関数を選択するためのガイダンスについては、[スコープ関数](scope-functions.md)を参照してください。

## ライブラリ向けのコーディング規約 {id="coding-conventions-for-libraries"}

ライブラリを作成する際は、APIの安定性を確保するために、追加のルールセットに従うことが推奨されます：

 * メンバーの可視性は常に明示的に指定してください（パブリックAPIとして誤って宣言が公開されるのを防ぐため）。
 * 関数の戻り値型とプロパティ型は常に明示的に指定してください（実装が変更されたときに誤って戻り値型が変更されるのを防ぐため）。
 * 新しいドキュメントを必要としないオーバーライドを除き、すべてのパブリックメンバーに [KDoc](kotlin-doc.md) コメントを提供してください（ライブラリのドキュメント生成をサポートするため）。

ライブラリ用のAPIを作成する際に考慮すべきベストプラクティスやアイデアの詳細については、[ライブラリ作成者向けガイドライン](api-guidelines-introduction.md)を参照してください。