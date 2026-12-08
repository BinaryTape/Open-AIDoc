[//]: # (title: 從 Java 呼叫 Kotlin)

Kotlin 程式碼可以輕鬆地從 Java 呼叫。
例如，可以在 Java 方法中順暢地建立與操作 Kotlin 類別的執行個體。
然而，在將 Kotlin 程式碼整合至 Java 時，Java 與 Kotlin 之間存在一些需要留意的差異。
在本頁中，我們將介紹調整 Kotlin 程式碼與其 Java 用戶端互通性的方法。

## 屬性 {id="properties"}

Kotlin 屬性會被編譯為以下 Java 元素：

 * getter 方法，名稱是透過在前面加上 `get` 前置詞來計算得出。
 * setter 方法，名稱是透過在前面加上 `set` 前置詞來計算得出（僅適用於 `var` 屬性）。
 * private 欄位，名稱與屬性名稱相同（僅適用於具有支援欄位的屬性）。

例如，`var firstName: String` 會編譯為以下 Java 宣告：

```java
private String firstName;

public String getFirstName() {
    return firstName;
}

public void setFirstName(String firstName) {
    this.firstName = firstName;
}
```

如果屬性名稱以 `is` 開頭，則會使用不同的名稱對應規則：getter 的名稱與屬性名稱相同，而 setter 的名稱則是將 `is` 替換為 `set`。
例如，對於屬性 `isOpen`，getter 稱為 `isOpen()`，setter 稱為 `setOpen()`。
此規則適用於任何型別的屬性，而不僅僅是 `Boolean`。

## 套件層級函式 {id="package-level-functions"}

在套件 `org.example` 內的檔案 `app.kt` 中宣告的所有函式與屬性（包含擴充函式），都會被編譯為名為 `org.example.AppKt` 的 Java 類別的 static 方法。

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

若要為產生的 Java 類別設定自訂名稱，請使用 `@JvmName` 註解：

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

如果多個檔案產生相同的 Java 類別名稱（相同的套件且相同的名稱，或是相同的
[`@JvmName`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-name/index.html) 註解），通常會導致錯誤。
然而，編譯器可以產生單一的 Java 外觀類別（facade class），該類別具有指定的名稱，並包含所有具該名稱的檔案中的所有宣告。
若要啟用產生此類外觀類別，請在所有這些檔案中使用 [`@JvmMultifileClass`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-multifile-class/index.html)
註解。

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

## 執行個體欄位 {id="instance-fields"}

如果你需要將 Kotlin 屬性公開為 Java 中的欄位，請使用 [`@JvmField`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-field/index.html) 註解加以標註。
該欄位具有與底層屬性相同的可見性。如果屬性符合以下條件，你可以使用 `@JvmField` 標註該屬性：
* 具有支援欄位
* 不是 private
* 沒有 `open`、`override` 或 `const` 修飾詞
* 不是委託屬性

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

[延遲初始化](properties.md#late-initialized-properties-and-variables)屬性也會公開為欄位。
該欄位的可見性與 `lateinit` 屬性 setter 的可見性相同。

## static 欄位 {id="static-fields"}

在具名物件（named object）或伴生物件（companion object）中宣告的 Kotlin 屬性，在該具名物件或包含伴生物件的類別中具有 static 支援欄位。

通常這些欄位是 private 的，但可以透過以下方式之一予以公開：

 - [`@JvmField`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-field/index.html) 註解
 - `lateinit` 修飾詞
 - `const` 修飾詞
 
使用 `@JvmField` 標註此類屬性會使其成為 static 欄位，且具有與該屬性本身相同的可見性。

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
// Key 類別中的 public static final 欄位
```

物件或伴生物件中的[延遲初始化](properties.md#late-initialized-properties-and-variables)屬性具有 static 支援欄位，其可見性與屬性 setter 相同。

```kotlin
object Singleton {
    lateinit var provider: Provider
}
```

```java
// Java
Singleton.provider = new Provider();
// Singleton 類別中的 public static non-final 欄位
```

宣告為 `const` 的屬性（無論在類別中還是在最上層）在 Java 中都會轉換為 static 欄位：

```kotlin
// 檔案 example.kt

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

在 Java 中：

```java
int constant = Obj.CONST;
int max = ExampleKt.MAX;
int version = C.VERSION;
```

## static 方法 {id="static-methods"}

Kotlin 將套件層級函式表示為 static 方法。
如果你使用 [`@JvmStatic`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.jvm/-jvm-static/) 註解標註定義在具名物件或伴生物件中的函式，也可以為這些函式產生 static 方法。

如果你在伴生物件中的函式上使用 `@JvmStatic`，編譯器會在封閉類別中產生 static 方法，並在伴生物件中產生執行個體方法：

```kotlin
// Kotlin
class C {
    companion object {
        @JvmStatic fun callStatic() {}
        fun callNonStatic() {}
    }
}
```

在 Java 中，你可以在外層類別與伴生物件上呼叫 `callStatic()`，而 `callNonStatic()` 只能透過伴生物件存取：

```java
// Java
C.callStatic();              // 成功
C.callNonStatic();           // 錯誤：不是 static 方法
C.Companion.callStatic();    // 執行個體方法仍然保留
C.Companion.callNonStatic(); // 成功
```

對於具名物件（單例），`@JvmStatic` 會將函式轉換為該物件類別的 static 方法，但不會產生單獨的執行個體方法：

```kotlin
// Kotlin
object Obj {
    @JvmStatic fun callStatic() {}
    fun callNonStatic() {}
}
```

在 Java 中，你可以在具名物件上呼叫 `callStatic()` 方法，而 `callNonStatic()` 只能透過單例執行個體存取：

```java
// Java
Obj.callStatic();             // 成功
Obj.callNonStatic();          // 錯誤：不是 static 方法
Obj.INSTANCE.callNonStatic(); // 成功，此呼叫透過單例執行個體傳遞
```

你也可以使用 `@JvmStatic` 標註介面之伴生物件中的函式。
這些函式會編譯為介面中的 static 方法：

```kotlin
interface ChatBot {
    companion object {
        @JvmStatic fun greet(username: String) {
            println("Hello, $username")
        }
    }
}
```

你也可以將 `@JvmStatic` 註解套用至物件或伴生物件的屬性，使其 getter 與 setter 方法成為該物件或包含伴生物件之類別中的 static 成員。

## 介面中的預設方法 {id="default-methods-in-interfaces"}

當以 JVM 為目標時，除非[另有設定](#compatibility-modes-for-default-methods)，否則 Kotlin 會將介面中宣告的函式編譯為[預設方法](https://docs.oracle.com/javase/tutorial/java/IandI/defaultmethods.html)。
這些是介面中的具體方法，Java 類別可以直接繼承，無需重新實作。

以下是包含預設方法的 Kotlin 介面範例：

```kotlin
interface Robot {
    fun move() { println("~walking~") }  // 在 Java 介面中將會是 default 方法
    fun speak(): Unit
}
```

預設實作可供實作該介面的 Java 類別使用。

```java
//Java 實作
public class C3PO implements Robot {
    // 來自 Robot 的 move() 實作會隱式可用
    @Override
    public void speak() {
        System.out.println("I beg your pardon, sir");
    }
}
```

```java
C3PO c3po = new C3PO();
c3po.move(); // 來自 Robot 介面的預設實作
c3po.speak();
```

介面的實作可以覆寫預設方法。

```java
//Java
public class BB8 implements Robot {
    //預設方法的專屬實作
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

### 預設方法的相容模式 {id="compatibility-modes-for-default-methods"}

Kotlin 提供了三種模式，用於控制介面中的函式如何編譯為 JVM 預設方法。
這些模式決定了編譯器是否會在 `DefaultImpls` 類別中產生相容橋接器（compatibility bridges）與 static 方法。

你可以使用 `-jvm-default` 編譯器選項來控制此行為：

> `-jvm-default` 編譯器選項取代了已棄用的 `-Xjvm-default` 選項。
>
{style="note"}

進一步了解相容模式：

#### enable {initial-collapse-state="collapsed" collapsible="true" id="enable"}

預設行為。
在介面中產生預設實作，並包含相容橋接器與 `DefaultImpls` 類別。
此模式保持與較早編譯的 Kotlin 程式碼的相容性。

#### no-compatibility {initial-collapse-state="collapsed" collapsible="true" id="no-compatibility"}

僅在介面中產生預設實作。
跳過相容橋接器與 `DefaultImpls` 類別。
將此模式用於不與依賴 `DefaultImpls` 類別的程式碼互動的新程式碼庫。
這可能會破壞與舊版 Kotlin 程式碼的二進位相容性。

> 如果使用了介面委託，則所有介面方法都會被委託。
>
{style="note"}

#### disable {initial-collapse-state="collapsed" collapsible="true" id="disable"}

停用介面中的預設實作。
僅產生相容橋接器與 `DefaultImpls` 類別。

## 可見性 {id="visibility"}

Kotlin 將可見性修飾詞對應至 Java 的方式如下：

* `private` 成員保持為 `private`。
* `private` 最上層宣告在 Java 中成為 `private` 最上層宣告。如果從類別內部存取，也會包含套件私有（package-private）存取子。
* `protected` 成員保持為 `protected`。

  請注意，Java 允許從同一套件中的其他類別存取 protected 成員，而 Kotlin 則不允許。
* `internal` 宣告在 Java 中成為 `public`。

  Kotlin 編譯器會在位元組碼中修飾（mangle）`internal` 成員的名稱。這可以防止跨模組的意外覆寫（例如從 Java 擴充 Kotlin 類別時），並允許對具有相同簽章的成員進行多載。

  請注意，`internal` 類別的 public 成員名稱不會被修飾，並且仍然可以從 Java 呼叫。
* `public` 成員保持為 `public`。

## KClass {id="kclass"}

有時你需要呼叫帶有 `KClass` 型別參數的 Kotlin 方法。
由於沒有從 `Class` 到 `KClass` 的自動轉換，因此你必須透過呼叫相當於 `Class<T>.kotlin` 擴充屬性的方式手動進行轉換：

```kotlin
kotlin.jvm.JvmClassMappingKt.getKotlinClass(MainView.class)
```

## 使用 @JvmName 處理簽章衝突 {id="handling-signature-clashes-with-jvmname"}

有時我們在 Kotlin 中有一個具名函式，我們需要為其在位元組碼中指定不同的 JVM 名稱。
最顯著的例子是由於*型別抹除*（type erasure）所引起的：

```kotlin
fun List<String>.filterValid(): List<String>
fun List<Int>.filterValid(): List<Int>
```

這兩個函式無法並存定義，因為它們的 JVM 簽章相同：`filterValid(Ljava/util/List;)Ljava/util/List;`。
如果我們確實希望它們在 Kotlin 中具有相同的名稱，可以使用
[`@JvmName`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-name/index.html) 標註其中一個（或兩者），並指定不同的名稱作為引數：

```kotlin
fun List<String>.filterValid(): List<String>

@JvmName("filterValidInt")
fun List<Int>.filterValid(): List<Int>
```

在 Kotlin 中，可以透過相同的名稱 `filterValid` 存取它們，但在 Java 中則是 `filterValid` 與 `filterValidInt`。

當我們需要一個屬性 `x` 以及一個函式 `getX()` 時，也可以套用相同的技巧：

```kotlin
val x: Int
    @JvmName("getX_prop")
    get() = 15

fun getX() = 10
```

若要變更未明確實作 getter 與 setter 之屬性所產生的存取子方法名稱，可以使用 `@get:JvmName` 與 `@set:JvmName`：

```kotlin
@get:JvmName("x")
@set:JvmName("changeX")
var x: Int = 23
```

## 多載產生 {id="overloads-generation"}

通常，如果你撰寫具有預設參數值的 Kotlin 函式，它在 Java 中僅可見為包含所有參數的完整簽章。

你可以使用 [`@IntroducedAt`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-introduced-at/) 註解或
[`@JvmOverloads`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-overloads/index.html) 註解來為可選參數產生多載。

當你將新的可選參數新增至已發佈的 API，並希望產生的多載能反映引進每個參數的版本時，請使用 `@IntroducedAt`。
編譯器會使用此資訊自動產生相對應的隱藏多載。

這為你提供了基於版本的多載產生機制，並有助於為針對舊版程式庫編譯的呼叫方保留二進位相容性。

以下範例中，`Button()` 函式在數個 API 版本中接收了多個可選參數：

```kotlin
fun Button(
    label: String = "",
    color: Color = DefaultColor,
    @IntroducedAt("1.1") borderColor: Color = DefaultBorderColor,
    @IntroducedAt("1.2") borderStyle: Style = DefaultBorderStyle,
    @IntroducedAt("1.2") borderWidth: Int = 1,
    onClick: () -> Unit
) {
    // 函式主體
}
```

根據這些版本，編譯器會為原始 API 以及每個引入新可選參數的 API 版本產生隱藏多載：

```kotlin
// 原始 API
Button(
    label: String,
    color: Color,
    onClick: () -> Unit
)

// 版本 1.1
Button(
    label: String,
    color: Color,
    borderColor: Color,
    onClick: () -> Unit
)

// 版本 1.2
Button(
    label: String,
    color: Color,
    borderColor: Color,
    borderStyle: Style,
    borderWidth: Int,
    onClick: () -> Unit
)
```

如果你想向 Java 呼叫端公開多個多載，也可以使用
[`@JvmOverloads`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-overloads/index.html) 註解。

該註解也適用於建構函式、static 方法等。它不能用於抽象方法，包括介面中定義的方法。例如，考慮一個帶有預設參數值的 `Circle` 類別：

```kotlin
class Circle @JvmOverloads constructor(centerX: Int, centerY: Int, radius: Double = 1.0) {
    @JvmOverloads fun draw(label: String, lineWidth: Int = 1, color: String = "red") { /*...*/ }
}
```

對於每個具有預設值的參數，這都會產生一個額外的多載，該多載在參數清單中移除了該參數及其右側的所有參數。在此範例中，會產生以下內容：

```java
// 建構函式：
Circle(int centerX, int centerY, double radius)
Circle(int centerX, int centerY)

// 方法
void draw(String label, int lineWidth, String color) { }
void draw(String label, int lineWidth) { }
void draw(String label) { }
```

由於 `@IntroducedAt` 與 `@JvmOverloads` 註解都會產生多載，因此同時使用它們可能會建立衝突的多載。
如果你同時使用這兩個註解，編譯器會回報警告。若隱藏該警告，編譯器會優先採用自 `@IntroducedAt` 註解產生的多載。

請注意，如[次要建構函式](classes.md#secondary-constructors)中所述，如果類別的所有建構函式參數都具有預設值，則會為其產生一個不帶引數的 public 建構函式。即使未指定 `@JvmOverloads` 註解，此規則也同樣適用。

## 受檢例外 {id="checked-exceptions"}

Kotlin 沒有受檢例外。
因此，Kotlin 函式的 Java 簽章通常不會宣告擲出的例外。
因此，如果你在 Kotlin 中有這樣的函式：

```kotlin
// example.kt
package demo

fun writeToFile() {
    /*...*/
    throw IOException()
}
```

而你想從 Java 呼叫它並捕捉該例外：

```java
// Java
try {
    demo.Example.writeToFile();
} catch (IOException e) { 
    // 錯誤：writeToFile() 沒有在 throws 清單中宣告 IOException
    // ...
}
```

你會從 Java 編譯器收到錯誤訊息，因為 `writeToFile()` 沒有宣告 `IOException`。
若要解決此問題，請在 Kotlin 中使用 [`@Throws`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-throws/index.html)
註解：

```kotlin
@Throws(IOException::class)
fun writeToFile() {
    /*...*/
    throw IOException()
}
```

## 空值安全 {id="null-safety"}

當從 Java 呼叫 Kotlin 函式時，沒有任何機制能阻止我們將 `null` 作為不可為空的參數傳遞。
這就是為什麼 Kotlin 會為所有需要非空引數的 public 函式產生執行時期檢查。
這樣一來，我們就能立即在 Java 程式碼中獲得 `NullPointerException`。

## 型變泛型 {id="variant-generics"}

當 Kotlin 類別使用[宣告處型變](generics.md#declaration-site-variance)時，其用法在 Java 程式碼中呈現的方式有兩種選擇。例如，假設你有以下類別以及使用它的兩個函式：

```kotlin
class Box<out T>(val value: T)

interface Base
class Derived : Base

fun boxDerived(value: Derived): Box<Derived> = Box(value)
fun unboxBase(box: Box<Base>): Base = box.value
```

將這些函式轉譯為 Java 的直觀方式如下：

```java
Box<Derived> boxDerived(Derived value) { ... }
Base unboxBase(Box<Base> box) { ... }
```

問題在於，在 Kotlin 中你可以寫 `unboxBase(boxDerived(Derived()))`，但在 Java 中這是不可能的，因為在 Java 中類別 `Box` 對其參數 `T` 是*不可變*（invariant）的，因此 `Box<Derived>` 不是 `Box<Base>` 的子型別。
為了讓這在 Java 中可行，你必須將 `unboxBase` 定義如下：

```java
Base unboxBase(Box<? extends Base> box) { ... }  
```

該宣告使用 Java 的*萬用字元型別*（`? extends Base`），透過使用處型變（use-site variance）來模擬宣告處型變，因為 Java 僅支援此種方式。

為了使 Kotlin API 能夠在 Java 中運作，當以共變（covariant）方式定義的 `Box` 作為*參數*出現時，編譯器會將 `Box<Super>` 產生為 `Box<? extends Super>`（若是逆變 contravariant 定義的 `Foo`，則產生為 `Foo<? super Bar>`）。當它作為傳回值時，則不會產生萬用字元，否則 Java 用戶端就必須處理它們（這也違反了常見的 Java 編碼風格）。因此，我們範例中的函式實際上會被轉譯如下：

```java

// 傳回型別 - 無萬用字元
Box<Derived> boxDerived(Derived value) { ... }
 
// 參數 - 萬用字元 
Base unboxBase(Box<? extends Base> box) { ... }
```

> 當引數型別為 final 時，通常沒有產生萬用字元的意義，因此無論處於什麼位置，`Box<String>` 始終都是 `Box<String>`。
>
{style="note"}

如果在預設未產生萬用字元的地方需要萬用字元，請使用 `@JvmWildcard` 註解：

```kotlin
fun boxDerived(value: Derived): Box<@JvmWildcard Derived> = Box(value)
// 被轉譯為 
// Box<? extends Derived> boxDerived(Derived value) { ... }
```

反之，如果你在產生萬用字元的地方不需要萬用字元，請使用 `@JvmSuppressWildcards`：

```kotlin
fun unboxBase(box: Box<@JvmSuppressWildcards Base>): Base = box.value
// 被轉譯為 
// Base unboxBase(Box<Base> box) { ... }
```

> `@JvmSuppressWildcards` 不僅可以用於個別型別引數，還可以用於整個宣告（例如函式或類別），從而隱藏其中的所有萬用字元。
>
{style="note"}

### Nothing 型別的轉譯 {id="translation-of-type-nothing"}
 
[`Nothing`](exceptions.md#the-nothing-type) 型別很特殊，因為它在 Java 中沒有天然的對應物。事實上，每個 Java 參考型別（包括 `java.lang.Void`）都接受 `null` 作為值，而 `Nothing` 連這一點都不接受。因此，該型別無法在 Java 世界中被精準表示。這就是為什麼當使用 `Nothing` 型別的引數時，Kotlin 會產生原始型別（raw type）：

```kotlin
fun emptyList(): List<Nothing> = listOf()
// 被轉譯為
// List emptyList() { ... }
```

## 內嵌值類別 {id="inline-value-classes"}

<primary-label ref="experimental-general"/>

如果你想讓 Java 程式碼順暢地與 Kotlin 的[內嵌值類別](inline-classes.md)搭配使用，可以使用
[`@JvmExposeBoxed`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.jvm/-jvm-expose-boxed/) 註解或 `-Xjvm-expose-boxed` 編譯器選項。這些方法可確保 Kotlin 為 Java 互通性產生必要的裝箱（boxed）表示形式。

預設情況下，Kotlin 會將內嵌值類別編譯為使用**未裝箱的表示形式**，這通常無法從 Java 存取。
例如，你無法從 Java 呼叫 `MyInt` 類別的建構函式：

```kotlin
@JvmInline
value class MyInt(val value: Int)
```

因此以下 Java 程式碼會失敗：

```java
MyInt input = new MyInt(5);
```

你可以使用 `@JvmExposeBoxed` 註解，讓 Kotlin 產生一個可以直接從 Java 呼叫的 public 建構函式。
你可以在以下層級套用該註解，以精細控制向 Java 公開的內容：

* 類別
* 建構函式
* 函式

在程式碼中使用 `@JvmExposeBoxed` 註解之前，必須使用 `@OptIn(ExperimentalStdlibApi::class)` 進行選擇加入。
例如：

```kotlin
@OptIn(ExperimentalStdlibApi::class)
@JvmExposeBoxed
@JvmInline
value class MyInt(val value: Int)

@OptIn(ExperimentalStdlibApi::class)
@JvmExposeBoxed
fun MyInt.timesTwoBoxed(): MyInt = MyInt(this.value * 2)
```

透過這些註解，Kotlin 會為 `MyInt` 類別產生一個可從 Java 存取的建構函式，**並**為擴充函式產生使用值類別裝箱形式的變體。因此，以下 Java 程式碼可以順利執行：

```java
MyInt input = new MyInt(5);
MyInt output = ExampleKt.timesTwoBoxed(input);
```

若要將此行為套用至模組內的所有內嵌值類別及使用它們的函式，請使用 `-Xjvm-expose-boxed` 選項進行編譯。
使用此選項編譯的效果等同於該模組中的每個宣告都帶有 `@JvmExposeBoxed` 註解。

### 繼承的函式 {id="inherited-functions"}

`@JvmExposeBoxed` 註解不會自動為繼承的函式產生裝箱表示形式。
 
若要為繼承的函式產生必要的表示形式，請在實作或擴充的類別中覆寫它：
 
```kotlin
interface IdTransformer {
    fun transformId(rawId: UInt): UInt = rawId
}

// 不會為 transformId() 函式產生裝箱表示形式
@OptIn(ExperimentalStdlibApi::class)
@JvmExposeBoxed
class LightweightTransformer : IdTransformer

// 為 transformId() 函式產生裝箱表示形式
@OptIn(ExperimentalStdlibApi::class)
@JvmExposeBoxed
class DefaultTransformer : IdTransformer {
    override fun transformId(rawId: UInt): UInt = super.transformId(rawId)
}
```

若要了解繼承在 Kotlin 中的運作方式，以及如何使用 `super` 關鍵字呼叫超類別實作，請參閱[繼承](inheritance.md#calling-the-superclass-implementation)。