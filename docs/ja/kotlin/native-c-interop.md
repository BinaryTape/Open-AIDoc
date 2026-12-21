[//]: # (title: Cとの相互運用性)

> Cライブラリのインポートは[ベータ版](native-lib-import-stability.md#stability-of-c-and-objective-c-library-import)です。cinteropツールによってCライブラリから生成されたすべてのKotlin宣言には、`@ExperimentalForeignApi`アノテーションが必要です。
>
> Kotlin/Nativeに同梱されているネイティブプラットフォームライブラリ（Foundation、UIKit、POSIXなど）は、一部のAPIでのみオプトインが必要です。
>
{style="note"}

本書では、KotlinとCの相互運用性の一般的な側面について説明します。Kotlin/Nativeにはcinteropツールが付属しており、外部のCライブラリとやり取りするために必要なすべてのものをすばやく生成できます。

このツールはCヘッダーを解析し、Cの型、関数、文字列をKotlinへと直接的にマッピングしたものを生成します。生成されたスタブはIDEにインポートでき、コード補完やナビゲーションが可能になります。

> KotlinはObjective-Cとの相互運用性も提供しています。Objective-Cライブラリも同様にcinteropツールを通じてインポートされます。詳細については、[Swift/Objective-Cとの相互運用](native-objc-interop.md)を参照してください。
>
{style="tip"}

## プロジェクトのセットアップ {id="setting-up-your-project"}

Cライブラリを使用する必要があるプロジェクトを扱う際の一般的なワークフローは以下のとおりです。

1. [定義ファイル (definition file)](native-definition-file.md)を作成して設定します。これには、cinteropツールがKotlinの[バインディング](#bindings)に何を含めるべきかを記述します。
2. ビルドプロセスにcinteropを含めるよう、Gradleビルドファイルを設定します。
3. プロジェクトをコンパイルおよび実行して、最終的な実行可能ファイルを生成します。

> 実践的なハンズオンを行うには、[C相互運用を使用したアプリの作成](native-app-with-c-and-libcurl.md)チュートリアルを完了してください。
>
{style="note"}

多くの場合、Cライブラリとのカスタムな相互運用性を設定する必要はありません。代わりに、[プラットフォームライブラリ](native-platform-libs.md)と呼ばれるプラットフォーム標準のバインディングで利用可能なAPIを使用できます。例えば、Linux/macOSプラットフォームのPOSIX、WindowsプラットフォームのWin32、macOS/iOSプラットフォームのAppleフレームワークはこの方法で利用できます。

## バインディング {id="bindings"}

### 基本的な相互運用型 {id="basic-interop-types"}

サポートされているすべてのCの型には、Kotlinにおける対応する表現があります。

* 符号付き/符号なし整数型および浮動小数点型は、同じビット幅を持つKotlinの対応する型にマッピングされます。
* ポインタと配列は `CPointer<T>?` にマッピングされます。
* 列挙型（Enum）は、ヒューリスティクスと[定義ファイルの設定](native-definition-file.md#configure-enums-generation)に応じて、Kotlinのenumまたは整数値のいずれかにマッピングされます。
* 構造体（Struct）と共用体（Union）は、ドット記法（例: `someStructInstance.field1`）でフィールドにアクセスできる型にマッピングされます。
* `typedef` は `typealias` として表現されます。

また、すべてのCの型には、その型の左辺値（lvalue、つまり単なるイミュータブルで自己完結した値ではなく、メモリ上に配置された値）を表すKotlinの型が存在します。類似の概念としてC++の参照をイメージしてください。構造体（および構造体への `typedef`）の場合、この表現がメインとなり、構造体自体と同じ名前を持ちます。Kotlinのenumの場合、名前は `${type}.Var` になり、`CPointer<T>` の場合は `CPointerVar<T>`、その他のほとんどの型では `${type}Var` になります。

両方の表現を持つ型の場合、左辺値を持つ側には値にアクセスするための可変（mutable）な `.value` プロパティがあります。

#### ポインタ型 {id="pointer-types"}

`CPointer<T>` の型引数 `T` は、上記で説明した左辺値型のいずれかでなければなりません。例えば、Cの型 `struct S*` は `CPointer<S>` に、`int8_t*` は `CPointer<int_8tVar>` に、`char**` は `CPointer<CPointerVar<ByteVar>>` にマッピングされます。

CのnullポインタはKotlinの `null` として表現されます。ポインタ型 `CPointer<T>` は非null型ですが、`CPointer<T>?` はnull許容型です。この型の値は、`null` の処理に関連するすべてのKotlin演算子（`?:`、`?.`、`!!` など）をサポートしています。

```kotlin
val path = getenv("PATH")?.toKString() ?: ""
```

配列も `CPointer<T>` にマッピングされるため、インデックスによって値にアクセスするための `[]` 演算子をサポートしています。

```kotlin
import kotlinx.cinterop.*

@OptIn(ExperimentalForeignApi::class)
fun shift(ptr: CPointer<ByteVar>, length: Int) {
    for (index in 0 .. length - 2) {
        ptr[index] = ptr[index + 1]
    }
}
```

`CPointer<T>` の `.pointed` プロパティは、そのポインタが指す型 `T` の左辺値を返します。その逆の操作が `.ptr` であり、左辺値を受け取ってそのポインタを返します。

`void*` は、他のすべてのポインタ型のスーパータイプである特殊なポインタ型 `COpaquePointer` にマッピングされます。そのため、C関数が `void*` を受け取る場合、Kotlinのバインディングは任意の `CPointer` を受け入れます。

ポインタ（`COpaquePointer` を含む）のキャストは `.reinterpret<T>` で行うことができます。例えば：

```kotlin
import kotlinx.cinterop.*

@OptIn(ExperimentalForeignApi::class)
val intPtr = bytePtr.reinterpret<IntVar>()
```

または：

```kotlin
import kotlinx.cinterop.*

@OptIn(ExperimentalForeignApi::class)
val intPtr: CPointer<IntVar> = bytePtr.reinterpret()
```

C言語と同様に、これらの `.reinterpret` キャストはアンセーフであり、アプリケーション内で潜在的なメモリ問題を引き起こす可能性があります。

また、`.toLong()` および `.toCPointer<T>()` 拡張メソッドによって、`CPointer<T>?` と `Long` の間のアンセーフなキャストも提供されています。

```kotlin
val longValue = ptr.toLong()
val originalPtr = longValue.toCPointer<T>()
```

> 文脈から結果の型が判明している場合は、型推論のおかげで型引数を省略できます。
> 
{style="tip"}

### メモリ割り当て {id="memory-allocation"}

ネイティブメモリは `NativePlacement` インターフェースを使用して割り当てることができます。例えば：

```kotlin
@file:OptIn(ExperimentalForeignApi::class)
import kotlinx.cinterop.*

val placement: NativePlacement = // 配置の例については下記を参照
val byteVar = placement.alloc<ByteVar>()
val bytePtr = placement.allocArray<ByteVar>(5)
```

最も一般的な配置先は `nativeHeap` オブジェクトです。これは `malloc` によるネイティブメモリの割り当てに相当し、割り当てられたメモリを解放するための追加の `.free()` 操作を提供します。

```kotlin
@file:OptIn(ExperimentalForeignApi::class)
import kotlinx.cinterop.*

fun main() {
    val size: Long = 0
    val buffer = nativeHeap.allocArray<ByteVar>(size)
    nativeHeap.free(buffer)
}
```

`nativeHeap` ではメモリを手動で解放する必要があります。しかし、レキシカルスコープにバインドされた生存期間を持つメモリを割り当てたい場合がよくあります。そのようなメモリが自動的に解放されると便利です。

これに対処するために、`memScoped { }` を使用できます。中括弧内では一時的な配置領域が暗黙のレシーバーとして利用できるため、alloc や allocArray を使ってネイティブメモリを割り当てることができ、スコープを抜けると割り当てられたメモリは自動的に解放されます。

例えば、ポインタパラメータを介して値を返すC関数は次のように使用できます。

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

### バインディングへのポインタの受け渡し {id="pass-pointers-to-bindings"}

Cのポインタは `CPointer<T>` 型にマッピングされますが、C関数のポインタ型のパラメータは `CValuesRef<T>` にマッピングされます。そのようなパラメータの値として `CPointer<T>` を渡すと、C関数にはそのまま渡されます。しかし、ポインタの代わりに値のシーケンスを渡すこともできます。この場合、シーケンスは「値渡し」され、C関数はそのシーケンスの一時的なコピーへのポインタを受け取ります。このポインタは関数が戻るまでのみ有効です。

ポインタパラメータの `CValuesRef<T>` 表現は、明示的なネイティブメモリ割り当てを行わずにC配列リテラルをサポートするように設計されています。Cの値のイミュータブルで自己完結したシーケンスを構築するために、以下のメソッドが提供されています。

* `${type}Array.toCValues()`（ここで `type` はKotlinのプリミティブ型）
* `Array<CPointer<T>?>.toCValues()`、`List<CPointer<T>?>.toCValues()`
* `cValuesOf(vararg elements: ${type})`（ここで `type` はプリミティブまたはポインタ）

例えば：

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

### 文字列 {id="strings"}

他のポインタとは異なり、`const char*` 型のパラメータはKotlinの `String` として表現されます。そのため、C文字列を期待するバインディングに任意のKotlin文字列を渡すことができます。

Kotlin文字列とC文字列を手動で相互変換するためのツールもいくつか用意されています。

* `fun CPointer<ByteVar>.toKString(): String`
* `val String.cstr: CValuesRef<ByteVar>`

ポインタを取得するには、`.cstr` をネイティブメモリに割り当てる必要があります。例えば：

```kotlin
val cString = kotlinString.cstr.getPointer(nativeHeap)
```

いずれの場合も、C文字列はUTF-8でエンコードされている必要があります。

自動変換をスキップしてバインディングで生ポインタが確実に使用されるようにするには、`.def` ファイルに [`noStringConversion` プロパティ](native-definition-file.md#set-up-string-conversion)を追加します。

```c
noStringConversion = LoadCursorA LoadCursorW
```

これにより、`CPointer<ByteVar>` 型の任意の値を `const char*` 型の引数として渡すことができます。Kotlin文字列を渡す必要がある場合は、次のようなコードを使用できます。

```kotlin
import kotlinx.cinterop.*

@OptIn(kotlinx.cinterop.ExperimentalForeignApi::class)
memScoped {
    LoadCursorA(null, "cursor.bmp".cstr.ptr)  // ASCIIまたはUTF-8バージョン用
    LoadCursorW(null, "cursor.bmp".wcstr.ptr) // UTF-16バージョン用
}
```

### スコープローカルなポインタ {id="scope-local-pointers"}

`memScoped {}` 内で利用可能な `CValues<T>.ptr` 拡張プロパティを使用すると、`CValues<T>` インスタンスに対するC表現のスコープ安定（scope-stable）なポインタを作成できます。これにより、特定の `MemScope` にバインドされた生存期間を持つCポインタを必要とするAPIを使用できます。例えば：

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

この例では、C APIの `new_menu()` に渡されるすべての値の生存期間は、それが属する最も内側の `memScope` の生存期間となります。制御フローが `memScoped` スコープを離れると、Cポインタは無効になります。

### 構造体の値渡しと受け取り {id="pass-and-receive-structs-by-value"}

C関数が構造体/共用体 `T` を値として受け取る、または返す場合、対応する引数の型または戻り値の型は `CValue<T>` として表現されます。

`CValue<T>` は不透明（opaque）な型であるため、対応するKotlinプロパティで構造体のフィールドにアクセスすることはできません。APIが構造体を不透明なハンドルとして使用している場合はこれで問題ありません。しかし、フィールドへのアクセスが必要な場合は、以下の変換メソッドが利用可能です。

* [`fun T.readValue(): CValue<T>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/read-value.html)
  は（左辺値の）`T` を `CValue<T>` に変換します。したがって、`CValue<T>` を構築するには、`T` を割り当て、値を設定してから、`CValue<T>` に変換できます。
* [`CValue<T>.useContents(block: T.() -> R): R`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/use-contents.html)
  は `CValue<T>` を一時的にメモリに格納し、配置された値 `T` をレシーバーとして渡されたラムダを実行します。したがって、単一のフィールドを読み取るには、以下のコードを使用できます。

  ```kotlin
  val fieldValue = structValue.useContents { field }
  ```
  
* [`fun cValue(initialize: T.() -> Unit): CValue<T>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/c-value.html)
  は提供された `initialize` 関数を適用して `T` をメモリに割り当て、その結果を `CValue<T>` に変換します。
* [`fun CValue<T>.copy(modify: T.() -> Unit): CValue<T>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/copy.html)
  は既存の `CValue<T>` の変更されたコピーを作成します。元の値がメモリに配置され、`modify()` 関数を使用して変更された後、新しい `CValue<T>` に戻されます。
* [`fun CValues<T>.placeTo(scope: AutofreeScope): CPointer<T>`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/place-to.html)
  は `CValues<T>` を `AutofreeScope` 内に配置し、割り当てられたメモリへのポインタを返します。割り当てられたメモリは、`AutofreeScope` が破棄されるときに自動的に解放されます。

### コールバック {id="callbacks"}

Kotlin関数をC関数へのポインタに変換するには、`staticCFunction(::kotlinFunction)` を使用できます。関数参照の代わりにラムダを提供することも可能です。ただし、その関数やラムダは一切の値をキャプチャしてはなりません。

#### コールバックへのユーザーデータの受け渡し {id="pass-user-data-to-callbacks"}

多くの場合、CのAPIではコールバックに何らかのユーザーデータを渡すことができます。そのようなデータは通常、コールバックを設定する際にユーザーによって提供されます。例えば、`void*` としてC関数に渡される（または構造体に書き込まれる）などです。しかし、Kotlinオブジェクトへの参照を直接Cに渡すことはできません。そのため、コールバックを設定する前にラップし、コールバック自身の中でアンラップすることで、Cの世界を経由してKotlinからKotlinへと安全に橋渡しする必要があります。このようなラッピングは `StableRef` クラスで行うことができます。

参照をラップするには：

```kotlin
import kotlinx.cinterop.*

@OptIn(ExperimentalForeignApi::class)
val stableRef = StableRef.create(kotlinReference)
val voidPtr = stableRef.asCPointer()
```

ここで、`voidPtr` は `COpaquePointer` であり、C関数に渡すことができます。

参照をアンラップするには：

```kotlin
@OptIn(ExperimentalForeignApi::class)
val stableRef = voidPtr.asStableRef<KotlinClass>()
val kotlinReference = stableRef.get()
```

ここで、`kotlinReference` はラップされていた元の参照です。

作成された `StableRef` は、メモリリークを防ぐために最終的に `.dispose()` メソッドを使用して手動で破棄する必要があります。

```kotlin
stableRef.dispose()
```

破棄した後は無効になるため、`voidPtr` をアンラップすることはできなくなります。

### マクロ {id="macros"}

定数に展開されるすべてのCマクロは、Kotlinのプロパティとして表現されます。

パラメータを持たないマクロは、コンパイラが型を推論できる場合にサポートされます。

```c
int foo(int);
#define FOO foo(42)
```

この場合、`FOO` はKotlinで利用できます。

他のマクロをサポートするには、サポートされている宣言でラップして手動で公開することができます。例えば、関数形式のマクロ `FOO` は、ライブラリに[カスタム宣言を追加](native-definition-file.md#add-custom-declarations)することで、関数 `foo()` として公開できます。

```c
headers = library/base.h

---

static inline int foo(int arg) {
    return FOO(arg);
}
```

### 移植性 {id="portability"}

Cライブラリには、`long` や `size_t` などのプラットフォーム依存の型を持つ関数パラメータや構造体フィールドが存在することがあります。Kotlin自体は暗黙の整数キャストもCスタイルの整数キャスト（例: `(size_t) intValue`）も提供していないため、このようなケースで移植性の高いコードを書きやすくするために、`convert` メソッドが提供されています。

```kotlin
fun ${type1}.convert<${type2}>(): ${type2}
```

ここで、`type1` と `type2` はそれぞれ、符号付きまたは符号なしの整数型でなければなりません。

`.convert<${type}>` は、`type` に応じて `.toByte`、`.toShort`、`.toInt`、`.toLong`、`.toUByte`、`.toUShort`、`.toUInt`、または `.toULong` メソッドのいずれかと同じセマンティクスを持ちます。

`convert` の使用例：

```kotlin
import kotlinx.cinterop.*
import platform.posix.*

@OptIn(ExperimentalForeignApi::class)
fun zeroMemory(buffer: COpaquePointer, size: Int) {
    memset(buffer, 0, size.convert<size_t>())
}
```

また、型パラメータは自動的に推論できるため、場合によっては省略できます。

### オブジェクトの固定 {id="object-pinning"}

Kotlinオブジェクトは固定（ピン留め、pinned）できます。つまり、固定が解除（unpinned）されるまでメモリ上の位置が安定していることが保証され、そのようなオブジェクトの内部データへのポインタをC関数に渡すことができます。

いくつかのアプローチをとることができます。

* オブジェクトをピン留めしてブロックを実行し、正常終了時および例外発生時のいずれのパスでもピン留めを解除する [`.usePinned()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/use-pinned.html) 拡張関数を使用します。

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
              // 現在 `buffer` には `recv()` 呼び出しから取得した生データが入っています。
          }
      }
  }
  ```

  ここで、`pinned` は特殊な型 `Pinned<T>` のオブジェクトです。これには、ピン留めされた配列本体のアドレスを取得できる [`.addressOf()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/address-of.html) などの便利な拡張機能が用意されています。

* 内部的には同様の機能を持ちながら、特定のケースでボイラープレートコードを削減するのに役立つ [`.refTo()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/ref-to.html) 拡張関数を使用します。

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
          // 現在 `buffer` には `recv()` 呼び出しから取得した生データが入っています。
      }
  }
  ```

  ここで、`buffer.refTo(0)` は `CValuesRef` 型であり、`recv()` 関数に入る前に配列をピン留めし、その0番目の要素のアドレスを関数に渡し、関数を抜けた後に配列のピン留めを解除します。

### 前方宣言 {id="forward-declarations"}

前方宣言をインポートするには、`cnames` パッケージを使用します。例えば、`library.package` を持つCライブラリで宣言された前方宣言 `cstructName` をインポートするには、特別な前方宣言パッケージである `import cnames.structs.cstructName` を使用します。

2つのcinteropライブラリを考えてみましょう。1つは構造体の前方宣言を持ち、もう1つは別のパッケージで実際の実装を持っています。

```C
// 1つ目のCライブラリ
#include <stdio.h>

struct ForwardDeclaredStruct;

void consumeStruct(struct ForwardDeclaredStruct* s) {
    printf("Struct consumed\n");
}
```

```C
// 2つ目のCライブラリ
// ヘッダー:
#include <stdlib.h>

struct ForwardDeclaredStruct {
    int data;
};

// 実装:
struct ForwardDeclaredStruct* produceStruct() {
    struct ForwardDeclaredStruct* s = malloc(sizeof(struct ForwardDeclaredStruct));
    s->data = 42;
    return s;
}
```

2つのライブラリ間でオブジェクトを受け渡すには、Kotlinコードで明示的な `as` キャストを使用します。

```kotlin
// Kotlinコード:
fun test() {
    consumeStruct(produceStruct() as CPointer<cnames.structs.ForwardDeclaredStruct>)
}
```

## 次のステップ {id="what-s-next"}

一連のチュートリアルを完了して、型、関数、文字列がKotlinとCの間でどのようにマッピングされるかを学びましょう。

<p></p> <!-- workaround for MRK057: Paragraph can only contain inline elements -->
<panels columns="1">
    <panel>
        <title>KotlinとCの型のマッピング</title>
        <p>Kotlin/NativeからアクセスできるCの型や宣言、およびその逆について学びます。</p>
        <a href="mapping-primitive-data-types-from-c.md" as="button" icon="arrow-right" icon-position="right" progress-aware="true" id="mapping-kotlin-c-start">開始</a>
    </panel>
</panels>