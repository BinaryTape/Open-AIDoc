[//]: # (title: 与 C 的互操作性)

> C 库导入功能目前处于 [Beta](native-lib-import-stability.md#stability-of-c-and-objective-c-library-import) 阶段。通过 cinterop 工具从 C 库生成的所有 Kotlin 声明都应带有 `@ExperimentalForeignApi` 注解。
>
> Kotlin/Native 随附的原生平台库（如 Foundation、UIKit 和 POSIX）仅对部分 API 要求选择加入（opt-in）。
>
{style="note"}

本文档介绍了 Kotlin 与 C 语言互操作性的常见方面。Kotlin/Native 附带了 cinterop 工具，你可以使用它快速生成与外部 C 库交互所需的一切内容。

该工具会分析 C 头文件，并生成 C 类型、函数和字符串到 Kotlin 的直接映射。然后可以将生成的存根导入到 IDE 中，以启用代码补全和导航功能。

> Kotlin 还提供了与 Objective-C 的互操作性。Objective-C 库同样是通过 cinterop 工具导入的。有关更多详细信息，请参阅 [Swift/Objective-C 互操作](native-objc-interop.md)。
>
{style="tip"}

## 设置你的项目 {id="setting-up-your-project"}

以下是处理需要使用 C 库的项目时的一般工作流程：

1. 创建并配置[定义文件](native-definition-file.md)。它描述了 cinterop 工具应包含在 Kotlin [绑定](#bindings)中的内容。
2. 配置你的 Gradle 构建文件，将 cinterop 包含在构建过程中。
3. 编译并运行项目以生成最终的可执行文件。

> 如需实践操作体验，请完成[使用 C 互操作创建应用](native-app-with-c-and-libcurl.md)教程。
>
{style="note"}

在许多情况下，无需针对 C 库配置自定义互操作。相反，你可以使用平台标准化绑定（称为[平台库](native-platform-libs.md)）中提供的 API。例如，Linux/macOS 平台上的 POSIX、Windows 平台上的 Win32 或 macOS/iOS 上的 Apple 框架均可以通过这种方式使用。

## 绑定 {id="bindings"}

### 基本互操作类型 {id="basic-interop-types"}

所有受支持的 C 类型在 Kotlin 中都有相应的表示：

* 有符号、无符号整型以及浮点类型均映射到具有相同位宽的 Kotlin 对应类型。
* 指针和数组映射为 `CPointer<T>?`。
* 枚举可以映射为 Kotlin 枚举或整数值，具体取决于启发式规则和[定义文件设置](native-definition-file.md#configure-enums-generation)。
* 结构和联合映射为可以通过点表示法访问字段的类型，即 `someStructInstance.field1`。
* `typedef` 表示为 `typealias`。

此外，任何 C 类型都具有表示该类型左值的 Kotlin 类型，即位于内存中而非简单的不可变自包含值。可将 C++ 引用视为类似的概念。对于结构（以及指向结构的 `typedef`），这种表示是主要的表示方式，并且与结构本身具有相同的名称。对于 Kotlin 枚举，它命名为 `${type}.Var`；对于 `CPointer<T>`，它命名为 `CPointerVar<T>`；对于大多数其他类型，它命名为 `${type}Var`。

对于同时具有这两种表示的类型，带有左值的类型包含一个用于访问该值且可变（mutable）的 `.value` 属性。

#### 指针类型 {id="pointer-types"}

`CPointer<T>` 的类型实参 `T` 必须是上述左值类型之一。例如，C 类型 `struct S*` 映射为 `CPointer<S>`，`int8_t*` 映射为 `CPointer<int_8tVar>`，而 `char**` 映射为 `CPointer<CPointerVar<ByteVar>>`。

C 空指针（null pointer）表示为 Kotlin 的 `null`，指针类型 `CPointer<T>` 是不可空的，但 `CPointer<T>?` 是可空的。该类型的值支持所有与处理 `null` 相关的 Kotlin 操作，例如 `?:`、`?.`、`!!` 等：

```kotlin
val path = getenv("PATH")?.toKString() ?: ""
```

由于数组也映射为 `CPointer<T>`，因此它支持用于按索引访问值的 `[]` 运算符：

```kotlin
import kotlinx.cinterop.*

@OptIn(ExperimentalForeignApi::class)
fun shift(ptr: CPointer<ByteVar>, length: Int) {
    for (index in 0 .. length - 2) {
        ptr[index] = ptr[index + 1]
    }
}
```

`CPointer<T>` 的 `.pointed` 属性返回该指针所指向的类型为 `T` 的左值。反向操作是 `.ptr`，它接受该左值并返回指向它的指针。

`void*` 映射为 `COpaquePointer` —— 这是所有其他指针类型的超类型这一特殊指针类型。因此，如果 C 函数接受 `void*`，则 Kotlin 绑定可以接受任何 `CPointer`。

指针（包括 `COpaquePointer`）的转换可以使用 `.reinterpret<T>` 完成，例如：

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

与 C 语言一样，这些 `.reinterpret` 转换是不安全的，可能会在应用程序中导致微妙的内存问题。

此外，由 `.toLong()` 和 `.toCPointer<T>()` 扩展方法提供的 `CPointer<T>?` 与 `Long` 之间的不安全转换也是可用的：

```kotlin
val longValue = ptr.toLong()
val originalPtr = longValue.toCPointer<T>()
```

> 如果从上下文中已知结果的类型，由于类型推断，你可以省略类型实参。
> 
{style="tip"}

### 内存分配 {id="memory-allocation"}

可以使用 `NativePlacement` 接口分配原生内存，例如：

```kotlin
@file:OptIn(ExperimentalForeignApi::class)
import kotlinx.cinterop.*

val placement: NativePlacement = // 示例位置见下文
val byteVar = placement.alloc<ByteVar>()
val bytePtr = placement.allocArray<ByteVar>(5)
```

最合理的位置是在对象 `nativeHeap` 中。它对应于使用 `malloc` 分配原生内存，并提供了额外的 `.free()` 操作来释放已分配的内存：

```kotlin
@file:OptIn(ExperimentalForeignApi::class)
import kotlinx.cinterop.*

fun main() {
    val size: Long = 0
    val buffer = nativeHeap.allocArray<ByteVar>(size)
    nativeHeap.free(buffer)
}
```

`nativeHeap` 需要手动释放内存。但是，将内存的生命周期绑定到词法作用域通常很有用。如果此类内存能够自动释放会很有帮助。

为了解决这个问题，你可以使用 `memScoped { }`。在花括号内部，临时位置可以作为隐式接收者使用，因此可以使用 alloc 和 allocArray 来分配原生内存，并且离开作用域后，分配的内存将被自动释放。

例如，可以通过如下方式使用通过指针形参返回值的 C 函数：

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

### 向绑定传递指针 {id="pass-pointers-to-bindings"}

虽然 C 指针映射为 `CPointer<T>` 类型，但 C 函数的指针类型形参会映射为 `CValuesRef<T>`。当传递 `CPointer<T>` 作为此类形参的值时，它会原样传递给 C 函数。但是，也可以传递一系列值来代替指针。在这种情况下，该序列以“按值”（by value）的方式传递，即 C 函数接收指向该序列临时副本的指针，该副本仅在函数返回之前有效。

指针形参的 `CValuesRef<T>` 表示旨在支持 C 数组字面量，而无需显式分配原生内存。为了构造不可变的自包含 C 值序列，提供了以下方法：

* `${type}Array.toCValues()`，其中 `type` 为 Kotlin 基本类型
* `Array<CPointer<T>?>.toCValues()`、`List<CPointer<T>?>.toCValues()`
* `cValuesOf(vararg elements: ${type})`，其中 `type` 为基本类型或指针

例如：

```c
// C:
void foo(int* elements, int count);
...
int elements[] = {1, 2, 3};
foo(elements, 3);
```

```kotlin
// Kotlin:

foo(cValuesOf(1, 2, 3), 3)
```

### 字符串 {id="strings"}

与其他指针不同，`const char*` 类型的形参在 Kotlin 中表示为 `String`。因此，可以将任何 Kotlin 字符串传递给需要 C 字符串的绑定。

还有一些工具可用于在 Kotlin 字符串和 C 字符串之间进行手动转换：

* `fun CPointer<ByteVar>.toKString(): String`
* `val String.cstr: CValuesRef<ByteVar>`。

要获取指针，`.cstr` 应该在原生内存中分配，例如：

```kotlin
val cString = kotlinString.cstr.getPointer(nativeHeap)
```

在所有情况下，C 字符串都假定采用 UTF-8 编码。

要跳过自动转换并确保在绑定中使用原始指针，请将 [`noStringConversion` 属性](native-definition-file.md#set-up-string-conversion)添加到 `.def` 文件中：

```c
noStringConversion = LoadCursorA LoadCursorW
```

这样，任何 `CPointer<ByteVar>` 类型的值都可以作为 `const char*` 类型的实参传递。如果需要传递 Kotlin 字符串，可以使用如下代码：

```kotlin
import kotlinx.cinterop.*

@OptIn(kotlinx.cinterop.ExperimentalForeignApi::class)
memScoped {
    LoadCursorA(null, "cursor.bmp".cstr.ptr)  // 适用于 ASCII 或 UTF-8 版本
    LoadCursorW(null, "cursor.bmp".wcstr.ptr) // 适用于 UTF-16 版本
}
```

### 作用域局部指针 {id="scope-local-pointers"}

可以使用在 `memScoped {}` 下可用的 `CValues<T>.ptr` 扩展属性，为 `CValues<T>` 实例创建生命周期稳定的 C 表示指针。它允许使用需要生命周期绑定到特定 `MemScope` 的 C 指针的 API。例如：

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

在此示例中，传递给 C API `new_menu()` 的所有值的生命周期均属于其所属的最内层 `memScope`。一旦控制流离开 `memScoped` 作用域，C 指针就会失效。

### 按值传递和接收结构 {id="pass-and-receive-structs-by-value"}

当 C 函数按值接收或返回结构/联合 `T` 时，相应的实参类型或返回值类型将表示为 `CValue<T>`。

`CValue<T>` 是一种不透明类型，因此无法使用相应的 Kotlin 属性访问结构字段。如果 API 将结构用作不透明句柄，这通常没有问题。但是，如果需要访问字段，可以使用以下转换方法：

* [`fun T.readValue(): CValue<T>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/read-value.html)
  将（左值）`T` 转换为 `CValue<T>`。因此，要构造 `CValue<T>`，可以分配 `T`、填充数据，然后将其转换为 `CValue<T>`。
* [`CValue<T>.useContents(block: T.() -> R): R`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/use-contents.html)
  将 `CValue<T>` 临时存储在内存中，然后以该放置的值 `T` 作为接收者运行传入的 lambda 表达式。因此，要读取单个字段，可以使用以下代码：

  ```kotlin
  val fieldValue = structValue.useContents { field }
  ```
  
* [`fun cValue(initialize: T.() -> Unit): CValue<T>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/c-value.html)
  应用提供的 `initialize` 函数在内存中分配 `T`，并将结果转换为 `CValue<T>`。
* [`fun CValue<T>.copy(modify: T.() -> Unit): CValue<T>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/copy.html)
  创建现有 `CValue<T>` 的修改副本。原始值被放置在内存中，使用 `modify()` 函数进行更改，然后再转换回新的 `CValue<T>`。
* [`fun CValues<T>.placeTo(scope: AutofreeScope): CPointer<T>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/place-to.html)
  将 `CValues<T>` 放置到 `AutofreeScope` 中，并返回指向已分配内存的指针。当 `AutofreeScope` 释放时，分配的内存将被自动释放。

### 回调 {id="callbacks"}

要将 Kotlin 函数转换为指向 C 函数的指针，可以使用 `staticCFunction(::kotlinFunction)`。也可以提供 lambda 表达式来代替函数引用。该函数或 lambda 表达式不得捕获任何值。

#### 向回调传递用户数据 {id="pass-user-data-to-callbacks"}

C API 通常允许向回调传递一些用户数据。此类数据通常由用户在配置回调时提供。例如，它作为 `void*` 传递给某个 C 函数（或写入结构中）。但是，对 Kotlin 对象的引用不能直接传递给 C。因此，在配置回调之前需要对其进行包装，然后在回调本身中解包，以便安全地通过 C 世界从 Kotlin 传递回 Kotlin。可以使用 `StableRef` 类完成这种包装。

包装引用：

```kotlin
import kotlinx.cinterop.*

@OptIn(ExperimentalForeignApi::class)
val stableRef = StableRef.create(kotlinReference)
val voidPtr = stableRef.asCPointer()
```

此处，`voidPtr` 是一个 `COpaquePointer`，可以传递给 C 函数。

解包引用：

```kotlin
@OptIn(ExperimentalForeignApi::class)
val stableRef = voidPtr.asStableRef<KotlinClass>()
val kotlinReference = stableRef.get()
```

此处，`kotlinReference` 是原始的包装引用。

创建的 `StableRef` 最终必须使用 `.dispose()` 方法手动释放，以防止内存泄漏：

```kotlin
stableRef.dispose()
```

之后它将失效，因此 `voidPtr` 无法再被解包。

### 宏 {id="macros"}

展开为常量的每个 C 宏都表示为 Kotlin 属性。

在编译器可以推断类型的场景下支持无参宏：

```c
int foo(int);
#define FOO foo(42)
```

在这种情况下，`FOO` 在 Kotlin 中可用。

为了支持其他宏，你可以通过用受支持的声明包装它们来手动公开它们。例如，类函数宏 `FOO` 可以通过向库中[添加自定义声明](native-definition-file.md#add-custom-declarations)公开为函数 `foo()`：

```c
headers = library/base.h

---

static inline int foo(int arg) {
    return FOO(arg);
}
```

### 可移植性 {id="portability"}

有时 C 库的函数形参或结构字段具有平台相关的类型，例如 `long` 或 `size_t`。Kotlin 本身既不提供隐式整数类型转换，也不提供 C 风格的整数转换（例如 `(size_t) intValue`），因此为了便于在这些情况下编写可移植代码，提供了 `convert` 方法：

```kotlin
fun ${type1}.convert<${type2}>(): ${type2}
```

此处，`type1` 和 `type2` 都必须是有符号或无符号的整型类型。

`.convert<${type}>` 与 `.toByte`、`.toShort`、`.toInt`、`.toLong`、`.toUByte`、`.toUShort`、`.toUInt` 或 `.toULong` 方法之一具有相同的语义，具体取决于 `type`。

使用 `convert` 的示例：

```kotlin
import kotlinx.cinterop.*
import platform.posix.*

@OptIn(ExperimentalForeignApi::class)
fun zeroMemory(buffer: COpaquePointer, size: Int) {
    memset(buffer, 0, size.convert<size_t>())
}
```

此外，类型形参可以自动推断，因此在某些情况下可以省略。

### 对象固定（Object pinning） {id="object-pinning"}

Kotlin 对象可以被固定（pinned），即保证它们在内存中的位置在解除固定之前保持稳定，并且可以将指向此类对象内部数据的指针传递给 C 函数。

你可以采取以下几种方法：

* 使用 [`.usePinned()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/use-pinned.html) 扩展函数，该函数会固定对象，执行代码块，并在正常路径和异常路径上均将其解除固定：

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
              // 现在 `buffer` 拥有了从 `recv()` 调用中获取的原始数据。
          }
      }
  }
  ```

  此处，`pinned` 是特殊类型 `Pinned<T>` 的对象。它提供了有用的扩展（例如 [`.addressOf()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/address-of.html)），允许获取固定数组主体的地址。

* 使用 [`.refTo()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/ref-to.html) 扩展函数，它在底层具有类似的功能，但在某些情况下可以帮助你减少模板代码：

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
          // 现在 `buffer` 拥有了从 `recv()` 调用中获取的原始数据。
      }
  }
  ```

  此处，`buffer.refTo(0)` 具有 `CValuesRef` 类型，它在进入 `recv()` 函数之前固定数组，将第 0 个元素的地址传递给该函数，并在退出后解除对数组的固定。

### 前向声明 {id="forward-declarations"}

要导入前向声明，请使用 `cnames` 软件包。例如，要导入在具有 `library.package` 的 C 库中声明的 `cstructName` 前向声明，请使用特殊的前向声明软件包：`import cnames.structs.cstructName`。

考虑两个 cinterop 库：一个包含结构的前向声明，另一个在另一个软件包中包含其实际实现：

```C
// 第一个 C 库
#include <stdio.h>

struct ForwardDeclaredStruct;

void consumeStruct(struct ForwardDeclaredStruct* s) {
    printf("Struct consumed\n");
}
```

```C
// 第二个 C 库
// 头文件：
#include <stdlib.h>

struct ForwardDeclaredStruct {
    int data;
};

// 实现：
struct ForwardDeclaredStruct* produceStruct() {
    struct ForwardDeclaredStruct* s = malloc(sizeof(struct ForwardDeclaredStruct));
    s->data = 42;
    return s;
}
```

要在两个库之间传递对象，请在你的 Kotlin 代码中使用显式 `as` 转换：

```kotlin
// Kotlin 代码：
fun test() {
    consumeStruct(produceStruct() as CPointer<cnames.structs.ForwardDeclaredStruct>)
}
```

## 下一步 {id="what-s-next"}

通过完成一系列教程，了解类型、函数和字符串如何在 Kotlin 和 C 之间进行映射：

<p></p> <!-- workaround for MRK057: Paragraph can only contain inline elements -->
<panels columns="1">
    <panel>
        <title>映射 Kotlin 和 C 类型</title>
        <p>探索哪些 C 类型和声明可以从 Kotlin/Native 访问，反之亦然。</p>
        <a href="mapping-primitive-data-types-from-c.md" as="button" icon="arrow-right" icon-position="right" progress-aware="true" id="mapping-kotlin-c-start">开始</a>
    </panel>
</panels>