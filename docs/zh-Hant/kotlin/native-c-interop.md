[//]: # (title: 與 C 的互通性)

> C 程式庫匯入目前處於 [Beta](native-lib-import-stability.md#stability-of-c-and-objective-c-library-import) 階段。由 cinterop 工具從 C 程式庫產生的所有 Kotlin 宣告都應帶有 `@ExperimentalForeignApi` 註解。
>
> 隨 Kotlin/Native 一同提供的原生平台程式庫（如 Foundation、UIKit 和 POSIX）僅對部分 API 需要選擇加入（opt-in）。
>
{style="note"}

本文件涵蓋 Kotlin 與 C 互通性的一般層面。Kotlin/Native 隨附了 cinterop 工具，你可以使用它快速產生與外部 C 程式庫互動所需的一切。

該工具會分析 C 標頭檔，並產生 C 型別、函式和字串到 Kotlin 的直接對應。產生的虛設常式隨後可以匯入到 IDE 中，以啟用程式碼補全與導覽。

> Kotlin 也提供了與 Objective-C 的互通性。Objective-C 程式庫同樣是透過 cinterop 工具匯入的。如需更多詳細資訊，請參閱 [Swift/Objective-C 互通性](native-objc-interop.md)。
>
{style="tip"}

## 設定你的專案 {id="setting-up-your-project"}

以下是處理需要使用 C 程式庫的專案時的一般工作流程：

1. 建立並配置[定義檔](native-definition-file.md)。它描述了 cinterop 工具應該將哪些內容包含到 Kotlin [繫結](#bindings)中。
2. 配置你的 Gradle 建置檔案，以將 cinterop 納入建置程序中。
3. 編譯並執行專案以產生最終的可執行檔。

> 若要獲取實作經驗，請完成[使用 C 互通性建立應用程式](native-app-with-c-and-libcurl.md)教學。
>
{style="note"}

在許多情況下，無需為 C 程式庫設定自訂互通性。相反地，你可以使用平台上名為[平台程式庫](native-platform-libs.md)的標準化繫結提供的 API。例如，Linux/macOS 平台上的 POSIX、Windows 平台上的 Win32 或 macOS/iOS 上的 Apple 架構都可以透過這種方式使用。

## 繫結 {id="bindings"}

### 基本互通型別 {id="basic-interop-types"}

所有支援的 C 型別在 Kotlin 中都有對應的表示法：

* 有號、無號整數型別以及浮點數型別會對應到具有相同位元寬度的 Kotlin 對應型別。
* 指標與陣列會對應到 `CPointer<T>?`。
* 列舉（enum）可以根據啟發式規則和[定義檔設定](native-definition-file.md#configure-enums-generation)，對應到 Kotlin 列舉或整數值。
* 結構（struct）和聯合（union）會對應到可透過點標記法存取欄位的型別，即 `someStructInstance.field1`。
* `typedef` 會表示為 `typealias`。

此外，任何 C 型別都有對應的 Kotlin 型別來表示該型別的左值（lvalue），即位於記憶體中的值，而非單純不可變的獨立值。可以將 C++ 參照視為類似的概念。對於結構（以及指向結構的 `typedef`），這種表示法是主要形式，並且與結構本身同名。對於 Kotlin 列舉，它被命名為 `${type}.Var`；對於 `CPointer<T>`，它是 `CPointerVar<T>`；而對於大多數其他型別，它則是 `${type}Var`。

對於同時具有這兩種表示法的型別，帶有左值的型別具有一個可變的 `.value` 屬性用於存取該值。

#### 指標型別 {id="pointer-types"}

`CPointer<T>` 的型別引數 `T` 必須是上述左值型別之一。例如，C 型別 `struct S*` 會對應到 `CPointer<S>`，`int8_t*` 對應到 `CPointer<int_8tVar>`，而 `char**` 對應到 `CPointer<CPointerVar<ByteVar>>`。

C 的空指標（null pointer）表示為 Kotlin 的 `null`，指標型別 `CPointer<T>` 是不可為 null 的，但 `CPointer<T>?` 則可為 null。此型別的值支援所有與處理 `null` 相關的 Kotlin 操作，例如 `?:`、`?.`、`!!` 等：

```kotlin
val path = getenv("PATH")?.toKString() ?: ""
```

由於陣列也對應到 `CPointer<T>`，因此它支援使用 `[]` 運算子依索引存取值：

```kotlin
import kotlinx.cinterop.*

@OptIn(ExperimentalForeignApi::class)
fun shift(ptr: CPointer<ByteVar>, length: Int) {
    for (index in 0 .. length - 2) {
        ptr[index] = ptr[index + 1]
    }
}
```

`CPointer<T>` 的 `.pointed` 屬性會傳回此指標所指向的型別 `T` 的左值。反向操作為 `.ptr`，它接收左值並傳回指向它的指標。

`void*` 會對應到 `COpaquePointer` —— 這是一種特殊的指標型別，是任何其他指標型別的超型別。因此，如果 C 函式接收 `void*`，則 Kotlin 繫結接受任何 `CPointer`。

轉換指標（包括 `COpaquePointer`）可以透過 `.reinterpret<T>` 來完成，例如：

```kotlin
import kotlinx.cinterop.*

@OptIn(ExperimentalForeignApi::class)
val intPtr = bytePtr.reinterpret<IntVar>()
```

或者：

```kotlin
import kotlinx.cinterop.*

@OptIn(ExperimentalForeignApi::class)
val intPtr: CPointer<IntVar> = bytePtr.reinterpret()
```

與 C 一樣，這些 `.reinterpret` 轉型是不安全的，並可能在應用程式中引發微妙的記憶體問題。

此外，在 `CPointer<T>?` 和 `Long` 之間也提供了不安全轉型，由 `.toLong()` 和 `.toCPointer<T>()` 擴充方法提供：

```kotlin
val longValue = ptr.toLong()
val originalPtr = longValue.toCPointer<T>()
```

> 如果可以從上下文得知結果的型別，由於型別推論的緣故，你可以省略型別引數。
> 
{style="tip"}

### 記憶體分配 {id="memory-allocation"}

原生記憶體可以使用 `NativePlacement` 介面來分配，例如：

```kotlin
@file:OptIn(ExperimentalForeignApi::class)
import kotlinx.cinterop.*

val placement: NativePlacement = // 放置範例請參閱下方
val byteVar = placement.alloc<ByteVar>()
val bytePtr = placement.allocArray<ByteVar>(5)
```

最合理的放置位置是在 `nativeHeap` 物件中。它對應於使用 `malloc` 分配原生記憶體，並提供了額外的 `.free()` 操作來釋放已分配的記憶體：

```kotlin
@file:OptIn(ExperimentalForeignApi::class)
import kotlinx.cinterop.*

fun main() {
    val size: Long = 0
    val buffer = nativeHeap.allocArray<ByteVar>(size)
    nativeHeap.free(buffer)
}
```

`nativeHeap` 需要手動釋放記憶體。然而，分配生命週期繫結至語彙作用域的記憶體通常很有用。如果此類記憶體能自動釋放將會很有幫助。

為了解決這個問題，你可以使用 `memScoped { }`。在花括號內，臨時放置空間會作為隱式接收者提供，因此可以使用 `alloc` 和 `allocArray` 分配原生記憶體，且分配的記憶體會在離開該作用域後自動釋放。

例如，透過指標參數傳回值的 C 函式可以這樣使用：

```kotlin
@file:OptIn(ExperimentalForeignApi::class)
import kotlinx.cinterop.*
import platform.posix.*

val fileSize = memScoped {
    val statBuf = alloc<stat>()
    val error = stat("/", statBuf.ptr)
    statBuf.st_size
}
```

### 將指標傳遞給繫結 {id="pass-pointers-to-bindings"}

儘管 C 指標對應到 `CPointer<T>` 型別，但 C 函式的指標型別參數會對應到 `CValuesRef<T>`。當傳遞 `CPointer<T>` 作為此類參數的值時，它會原樣傳遞給 C 函式。然而，也可以傳遞一組數值序列來代替指標。在這種情況下，序列是以「傳值」方式傳遞的，即 C 函式接收指向該序列臨時複本的指標，該複本僅在函式傳回前有效。

指標參數的 `CValuesRef<T>` 表示法旨在支援 C 陣列常值，而無需明確進行原生記憶體分配。為了建構不可變的獨立 C 數值序列，提供了以下方法：

* `${type}Array.toCValues()`，其中 `type` 為 Kotlin 基本型別
* `Array<CPointer<T>?>.toCValues()`、`List<CPointer<T>?>.toCValues()`
* `cValuesOf(vararg elements: ${type})`，其中 `type` 為基本型別或指標

例如：

```c
// C：
void foo(int* elements, int count);
...
int elements[] = {1, 2, 3};
foo(elements, 3);
```

```kotlin
// Kotlin：

foo(cValuesOf(1, 2, 3), 3)
```

### 字串 {id="strings"}

與其他指標不同，型別為 `const char*` 的參數會表示為 Kotlin `String`。因此可以將任何 Kotlin 字串傳遞給需要 C 字串的繫結。

還有一些工具可用於在 Kotlin 和 C 字串之間手動轉換：

* `fun CPointer<ByteVar>.toKString(): String`
* `val String.cstr: CValuesRef<ByteVar>`。

要取得指標，`.cstr` 應在原生記憶體中分配，例如：

```kotlin
val cString = kotlinString.cstr.getPointer(nativeHeap)
```

在所有情況下，C 字串均應以 UTF-8 編碼。

若要略過自動轉換並確保在繫結中使用原始指標，請將 [`noStringConversion` 屬性](native-definition-file.md#set-up-string-conversion)新增至 `.def` 檔案：

```c
noStringConversion = LoadCursorA LoadCursorW
```

這樣一來，任何型別為 `CPointer<ByteVar>` 的值都可以作為 `const char*` 型別的引數傳遞。若需要傳遞 Kotlin 字串，可以使用如下程式碼：

```kotlin
import kotlinx.cinterop.*

@OptIn(kotlinx.cinterop.ExperimentalForeignApi::class)
memScoped {
    LoadCursorA(null, "cursor.bmp".cstr.ptr)  // 適用於 ASCII 或 UTF-8 版本
    LoadCursorW(null, "cursor.bmp".wcstr.ptr) // 適用於 UTF-16 版本
}
```

### 作用域區域指標 {id="scope-local-pointers"}

可以使用 `memScoped {}` 下提供的 `CValues<T>.ptr` 擴充屬性，為 `CValues<T>` 執行個體建立 C 表示法的範圍穩定（scope-stable）指標。這允許使用生命週期繫結至特定 `MemScope` 的 C 指標 API。例如：

```kotlin
import kotlinx.cinterop.*

@OptIn(kotlinx.cinterop.ExperimentalForeignApi::class)
memScoped {
    items = arrayOfNulls<CPointer<ITEM>?>(6)
    arrayOf("one", "two").forEachIndexed { index, value -> items[index] = value.cstr.ptr }
    menu = new_menu("Menu".cstr.ptr, items.toCValues().ptr)
    // ...
}
```

在此範例中，傳遞給 C API `new_menu()` 的所有值，其生命週期均屬於其所屬的最內層 `memScope`。一旦控制流程離開 `memScoped` 作用域，C 指標即失效。

### 依值傳遞和接收結構 {id="pass-and-receive-structs-by-value"}

當 C 函式依值接收或傳回結構/聯合 `T` 時，相應的引數型別或傳回型別會表示為 `CValue<T>`。

`CValue<T>` 是一種不透明（opaque）型別，因此無法使用適當的 Kotlin 屬性存取結構欄位。如果 API 將結構當作不透明控制代碼（opaque handle）使用，這沒有問題。然而，若需要存取欄位，可以使用以下轉換方法：

* [`fun T.readValue(): CValue<T>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/read-value.html)
  將（左值）`T` 轉換為 `CValue<T>`。因此若要建構 `CValue<T>`，可以先分配 `T`、填入資料，然後轉換為 `CValue<T>`。
* [`CValue<T>.useContents(block: T.() -> R): R`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/use-contents.html)
  將 `CValue<T>` 暫時儲存在記憶體中，然後以該放置的值 `T` 作為接收者來執行傳入的 Lambda。因此若要讀取單一欄位，可以使用以下程式碼：

  ```kotlin
  val fieldValue = structValue.useContents { field }
  ```
  
* [`fun cValue(initialize: T.() -> Unit): CValue<T>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/c-value.html)
  套用提供的 `initialize` 函式在記憶體中分配 `T`，並將結果轉換為 `CValue<T>`。
* [`fun CValue<T>.copy(modify: T.() -> Unit): CValue<T>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/copy.html)
  建立現有 `CValue<T>` 的修改複本。原始值會被放置在記憶體中，使用 `modify()` 函式進行修改，然後轉換回新的 `CValue<T>`。
* [`fun CValues<T>.placeTo(scope: AutofreeScope): CPointer<T>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/place-to.html)
  將 `CValues<T>` 放置到 `AutofreeScope` 中，傳回指向已分配記憶體的指標。當 `AutofreeScope` 被釋放時，已分配的記憶體會自動釋放。

### 回呼 {id="callbacks"}

若要將 Kotlin 函式轉換為指向 C 函式的指標，可以使用 `staticCFunction(::kotlinFunction)`。也可以提供 Lambda 來代替函式參照。該函式或 Lambda 不得捕獲任何值。

#### 將使用者資料傳遞給回呼 {id="pass-user-data-to-callbacks"}

C API 通常允許將某些使用者資料傳遞給回呼。此類資料通常由使用者在設定回呼時提供。例如，它會作為 `void*` 傳遞給某個 C 函式（或寫入結構中）。然而，Kotlin 物件的參照無法直接傳遞給 C。因此，在設定回呼之前需要將其包裝，然後在回呼本身中解包，以便安全地透過 C 世界在 Kotlin 之間傳遞。這種包裝可以透過 `StableRef` 類別實現。

包裝參照：

```kotlin
import kotlinx.cinterop.*

@OptIn(ExperimentalForeignApi::class)
val stableRef = StableRef.create(kotlinReference)
val voidPtr = stableRef.asCPointer()
```

此處的 `voidPtr` 為 `COpaquePointer`，可以傳遞給 C 函式。

解包參照：

```kotlin
@OptIn(ExperimentalForeignApi::class)
val stableRef = voidPtr.asStableRef<KotlinClass>()
val kotlinReference = stableRef.get()
```

此處的 `kotlinReference` 為原始包裝的參照。

建立的 `StableRef` 最終必須使用 `.dispose()` 方法手動釋放，以防止記憶體洩漏：

```kotlin
stableRef.dispose()
```

之後它將失效，因此 `voidPtr` 無法再進行解包。

### 巨集 {id="macros"}

每個展開為常數的 C 巨集都會表示為 Kotlin 屬性。

當編譯器可以推論型別時，支援不帶參數的巨集：

```c
int foo(int);
#define FOO foo(42)
```

在此情況下，`FOO` 在 Kotlin 中可用。

若要支援其他巨集，你可以透過將它們包裝在受支援的宣告中來手動公開它們。例如，函式型巨集 `FOO` 可以透過在程式庫中[新增自訂宣告](native-definition-file.md#add-custom-declarations)公開為函式 `foo()`：

```c
headers = library/base.h

---

static inline int foo(int arg) {
    return FOO(arg);
}
```

### 可攜性 {id="portability"}

有時 C 程式庫的函式參數或結構欄位具有平台相依的型別，例如 `long` 或 `size_t`。Kotlin 本身既不提供隱式整數轉型，也不提供 C 風格的整數轉型（例如 `(size_t) intValue`），因此為了便於在這種情況下撰寫可攜式程式碼，提供了 `convert` 方法：

```kotlin
fun ${type1}.convert<${type2}>(): ${type2}
```

此處，`type1` 和 `type2` 都必須是整數型別，有號或無號皆可。

`.convert<${type}>` 的語意與 `.toByte`、`.toShort`、`.toInt`、`.toLong`、`.toUByte`、`.toUShort`、`.toUInt` 或 `.toULong` 方法之一相同，取決於 `type`。

使用 `convert` 的範例：

```kotlin
import kotlinx.cinterop.*
import platform.posix.*

@OptIn(ExperimentalForeignApi::class)
fun zeroMemory(buffer: COpaquePointer, size: Int) {
    memset(buffer, 0, size.convert<size_t>())
}
```

此外，型別參數可以自動推論，因此在某些情況下可以省略。

### 物件固定 (Object pinning) {id="object-pinning"}

Kotlin 物件可以被固定（pinned），即在解除固定（unpinned）之前，它們在記憶體中的位置保證是穩定的，且指向此類物件內部資料的指標可以傳遞給 C 函式。

你可以採用以下幾種方法：

* 使用 [`.usePinned()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/use-pinned.html) 擴充函式，該函式會固定物件、執行程式碼區塊，並在正常及例外路徑上將其解除固定：

  ```kotlin
  import kotlinx.cinterop.*
  import platform.posix.*

  @OptIn(ExperimentalForeignApi::class)
  fun readData(fd: Int) {
      val buffer = ByteArray(1024)
      buffer.usePinned { pinned ->
          while (true) {
              val length = recv(fd, pinned.addressOf(0), buffer.size.convert(), 0).toInt()
              if (length <= 0) {
                  break
              }
              // 現在 `buffer` 包含從 `recv()` 呼叫取得的原始資料。
          }
      }
  }
  ```

  此處，`pinned` 是一個特殊型別 `Pinned<T>` 的物件。它提供了實用的擴充，例如 [`.addressOf()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/address-of.html)，可用於取得已固定陣列本體的位址。

* 使用 [`.refTo()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/ref-to.html) 擴充函式，其底層具有類似的功能，但在某些情況下有助於減少樣板程式碼：

  ```kotlin
  import kotlinx.cinterop.*
  import platform.posix.*
    
  @OptIn(ExperimentalForeignApi::class)
  fun readData(fd: Int) { 
      val buffer = ByteArray(1024)
      while (true) {
          val length = recv(fd, buffer.refTo(0), buffer.size.convert(), 0).toInt()

          if (length <= 0) {
              break
          }
          // 現在 `buffer` 包含從 `recv()` 呼叫取得的原始資料。
      }
  }
  ```

  此處，`buffer.refTo(0)` 具有 `CValuesRef` 型別，會在進入 `recv()` 函式之前固定陣列，將其第 0 個元素的位址傳遞給函式，並在結束後解除固定該陣列。

### 前向宣告 {id="forward-declarations"}

若要匯入前向宣告，請使用 `cnames` 套件。例如，若要匯入以 `library.package` 在 C 程式庫中宣告的 `cstructName` 前向宣告，請使用特殊的前向宣告套件：`import cnames.structs.cstructName`。

考慮兩個 cinterop 程式庫：一個包含結構的前向宣告，另一個在另一個套件中包含實際實作：

```C
// 第一個 C 程式庫
#include <stdio.h>

struct ForwardDeclaredStruct;

void consumeStruct(struct ForwardDeclaredStruct* s) {
    printf("Struct consumed\n");
}
```

```C
// 第二個 C 程式庫
// 標頭檔：
#include <stdlib.h>

struct ForwardDeclaredStruct {
    int data;
};

// 實作：
struct ForwardDeclaredStruct* produceStruct() {
    struct ForwardDeclaredStruct* s = malloc(sizeof(struct ForwardDeclaredStruct));
    s->data = 42;
    return s;
}
```

若要在這兩個程式庫之間傳遞物件，請在 Kotlin 程式碼中使用明確的 `as` 轉型：

```kotlin
// Kotlin 程式碼：
fun test() {
    consumeStruct(produceStruct() as CPointer<cnames.structs.ForwardDeclaredStruct>)
}
```

## 後續步驟 {id="what-s-next"}

透過完成一系列教學，了解型別、函式和字串如何在 Kotlin 與 C 之間進行對應：

<p></p> <!-- workaround for MRK057: Paragraph can only contain inline elements -->
<panels columns="1">
    <panel>
        <title>對應 Kotlin 與 C 型別</title>
        <p>探索哪些 C 型別和宣告可從 Kotlin/Native 存取，反之亦然。</p>
        <a href="mapping-primitive-data-types-from-c.md" as="button" icon="arrow-right" icon-position="right" progress-aware="true" id="mapping-kotlin-c-start">開始</a>
    </panel>
</panels>