[//]: # (title: Cの文字列のマッピング – チュートリアル)

> Cライブラリのインポートは[ベータ版](native-lib-import-stability.md#stability-of-c-and-objective-c-library-import)です。cinteropツールによってCライブラリから生成されたすべてのKotlin宣言には、`@ExperimentalForeignApi`アノテーションが必要です。
>
> Kotlin/Nativeに同梱されているネイティブプラットフォームライブラリ（Foundation、UIKit、POSIXなど）では、一部のAPIでのみオプトインが必要です。
>
{style="note"}
 
このシリーズの最終パートでは、Kotlin/NativeでCの文字列を扱う方法を見ていきましょう。

このチュートリアルでは、以下の方法を学びます：

* [Kotlin文字列をCに渡す](#pass-kotlin-strings-to-c)
* [KotlinでC文字列を読み取る](#read-c-strings-in-kotlin)
* [C文字列のバイトをKotlin文字列として受け取る](#receive-c-string-bytes-from-kotlin)

## C文字列の操作 {id="working-with-c-strings"}

C言語には専用の文字列型がありません。メソッドシグネチャやドキュメントを手がかりに、特定のコンテキストにおいて与えられた `char *` がC文字列を表しているかどうかを判断できます。

C言語の文字列はnull終端（null-terminated）であるため、バイトシーケンスの末尾に終端のゼロ文字 `\0` が追加されて文字列の終わりを示します。通常は、[UTF-8エンコードされた文字列](https://en.wikipedia.org/wiki/UTF-8)が使用されます。
UTF-8エンコーディングは可変長文字を使用し、[ASCII](https://en.wikipedia.org/wiki/ASCII)との後方互換性があります。
Kotlin/NativeはデフォルトでUTF-8文字エンコーディングを使用します。

KotlinとCの間で文字列がどのようにマッピングされるかを理解するために、まずライブラリヘッダーを作成します。
[シリーズの最初のパート](mapping-primitive-data-types-from-c.md)で、必要なファイルを含むCライブラリをすでに作成しました。このステップでは次を行います：

1. `lib.h` ファイルを、C文字列を扱う以下の関数宣言で更新します：

   ```c
   #ifndef LIB2_H_INCLUDED
   #define LIB2_H_INCLUDED
   
   void pass_string(char* str);
   char* return_string();
   int copy_string(char* str, int size);
   
   #endif
   ```

   この例は、C言語で文字列を渡したり受け取ったりする一般的な方法を示しています。`return_string()` 関数の戻り値は慎重に扱ってください。返された `char*` を解放するために正しい `free()` 関数を必ず使用するようにしてください。

2. `---` セパレーターの後の `interop.def` ファイルの宣言を更新します：

   ```c
   ---
   
   void pass_string(char* str) {
   }
   
   char* return_string() {
     return "C string";
   }
   
   int copy_string(char* str, int size) {
       *str++ = 'C';
       *str++ = ' ';
       *str++ = 'K';
       *str++ = '/';
       *str++ = 'N';
       *str++ = 0;
       return 0;
   }
   ```

`interop.def` ファイルは、コンパイル、実行、またはIDEでアプリケーションを開くために必要なすべてを提供します。

## Cライブラリ向けに生成されたKotlin APIを調べる {id="inspect-generated-kotlin-apis-for-a-c-library"}

C文字列の宣言がKotlin/Nativeにどのようにマッピングされるかを見てみましょう：

1. `src/nativeMain/kotlin` で、[前のチュートリアル](mapping-function-pointers-from-c.md)の `hello.kt` ファイルを以下の内容に更新します：

   ```kotlin
   import interop.*
   import kotlinx.cinterop.ExperimentalForeignApi
  
   @OptIn(ExperimentalForeignApi::class)
   fun main() {
       println("Hello Kotlin/Native!")

       pass_string(/*fix me*/)
       val useMe = return_string()
       val useMe2 = copy_string(/*fix me*/)
   }
   ```

2. IntelliJ IDEAの[宣言へ移動 (Go to declaration)](https://www.jetbrains.com/help/rider/Navigation_and_Search__Go_to_Declaration.html) コマンド（<shortcut>Cmd + B</shortcut>/<shortcut>Ctrl + B</shortcut>）を使用して、C関数向けに生成された以下のAPIに移動します：

   ```kotlin
   fun pass_string(str: kotlinx.cinterop.CValuesRef<kotlinx.cinterop.ByteVarOf<kotlin.Byte> /* from: kotlinx.cinterop.ByteVar */>?)
   fun return_string(): kotlinx.cinterop.CPointer<kotlinx.cinterop.ByteVarOf<kotlin.Byte> /* from: kotlinx.cinterop.ByteVar */>?
   fun copy_string(str: kotlinx.cinterop.CValuesRef<kotlinx.cinterop.ByteVarOf<kotlin.Byte> /* from: kotlinx.cinterop.ByteVar */>?, size: kotlin.Int): kotlin.Int
   ```

これらの宣言は単純明快です。Kotlinでは、Cの `char *` ポインタはパラメータ用には `str: CValuesRef<ByteVarOf>?` に、戻り値の型には `CPointer<ByteVarOf>?` にマッピングされます。Kotlinは `char` 型を `kotlin.Byte` として表現します。通常これは8ビットの符号付き値であるためです。

生成されたKotlin宣言では、`str` は `CValuesRef<ByteVarOf<Byte>>?` として定義されています。
この型はnullable（null許容）であるため、引数の値として `null` を渡すことができます。

## Kotlin文字列をCに渡す {id="pass-kotlin-strings-to-c"}

KotlinからこのAPIを使ってみましょう。まず `pass_string()` 関数を呼び出します：

```kotlin
import interop.*
import kotlinx.cinterop.ExperimentalForeignApi
import kotlinx.cinterop.cstr

@OptIn(ExperimentalForeignApi::class)
fun passStringToC() {
    val str = "This is a Kotlin string"
    pass_string(str.cstr)
}
```

`String.cstr` [拡張プロパティ](extensions.md#extension-properties)のおかげで、Kotlin文字列をCに渡すのは簡単です。
UTF-16文字が関わるケース向けに、`String.wcstr` プロパティもあります。

## KotlinでC文字列を読み取る {id="read-c-strings-in-kotlin"}

次に、`return_string()` 関数から返された `char *` を受け取り、それをKotlin文字列に変換します：

```kotlin
import interop.*
import kotlinx.cinterop.ExperimentalForeignApi
import kotlinx.cinterop.toKString

@OptIn(ExperimentalForeignApi::class)
fun passStringToC() {
    val stringFromC = return_string()?.toKString()

    println("Returned from C: $stringFromC")
}
```

ここで、[`.toKString()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/to-k-string.html) 拡張関数は、`return_string()` 関数から返されたC文字列をKotlin文字列に変換します。

Kotlinは、エンコーディングに応じて、Cの `char *` 文字列をKotlin文字列に変換するためのいくつかの拡張関数を提供しています：

```kotlin
fun CPointer<ByteVarOf<Byte>>.toKString(): String // UTF-8文字列向けの標準関数
fun CPointer<ByteVarOf<Byte>>.toKStringFromUtf8(): String // 明示的にUTF-8文字列を変換
fun CPointer<ShortVarOf<Short>>.toKStringFromUtf16(): String // UTF-16エンコードされた文字列を変換
fun CPointer<IntVarOf<Int>>.toKStringFromUtf32(): String // UTF-32エンコードされた文字列を変換
```

## C文字列のバイトをKotlinで受け取る {id="receive-c-string-bytes-from-kotlin"}

今回は、`copy_string()` C関数を使用して、指定されたバッファにC文字列を書き込みます。この関数は2つの引数を取ります。文字列の書き込み先となるメモリ位置へのポインタと、許可されるバッファサイズです。

関数は成功したか失敗したかを示す値も返します。`0` は成功し、提供されたバッファが十分に大きかったことを意味すると仮定しましょう：

```kotlin
import interop.*
import kotlinx.cinterop.ExperimentalForeignApi
import kotlinx.cinterop.addressOf
import kotlinx.cinterop.usePinned

@OptIn(ExperimentalForeignApi::class)
fun sendString() {
    val buf = ByteArray(255)
    buf.usePinned { pinned ->
        if (copy_string(pinned.addressOf(0), buf.size - 1) != 0) {
            throw Error("Failed to read string from C")
        }
    }

    val copiedStringFromC = buf.decodeToString()
    println("Message from C: $copiedStringFromC")
}
```

ここでは、まずネイティブポインタがC関数に渡されます。[`.usePinned()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/use-pinned.html) 拡張関数は、バイト配列のネイティブメモリアドレスを一時的に固定（ピン留め）します。C関数はバイト配列にデータを書き込みます。もう1つの拡張関数である `ByteArray.decodeToString()` は、UTF-8エンコーディングを想定してバイト配列をKotlin文字列に変換します。

## Kotlinコードの更新 {id="update-kotlin-code"}

KotlinコードでC宣言を使用する方法を学んだので、プロジェクトでそれらを使用してみましょう。
最終的な `hello.kt` ファイルのコードは以下のようになります：
 
```kotlin
import interop.*
import kotlinx.cinterop.*

@OptIn(ExperimentalForeignApi::class)
fun main() {
    println("Hello Kotlin/Native!")

    val str = "This is a Kotlin string"
    pass_string(str.cstr)

    val useMe = return_string()?.toKString() ?: error("null pointer returned")
    println(useMe)

    val copyFromC = ByteArray(255).usePinned { pinned ->
        val useMe2 = copy_string(pinned.addressOf(0), pinned.get().size - 1)
        if (useMe2 != 0) throw Error("Failed to read a string from C")
        pinned.get().decodeToString()
    }

    println(copyFromC)
}
```

すべてが期待どおりに動作することを確認するには、[IDEで](native-get-started.md#build-and-run-the-application) `runDebugExecutable<YourTargetName>` Gradleタスクを実行するか、ターミナルでコンソールコマンドを使用します（この例の場合）：

```bash
./gradlew runDebugExecutableMacosArm64
```

<list id="tour-nav">
  <li>
    <a as="button" href="mapping-function-pointers-from-c.md" mode="outline" icon="arrow-left" icon-position="left">前のステップ</a>
  </li>
</list>

## 次のステップ {id="what-s-next"}

より高度なシナリオをカバーしている[Cとの相互運用性](native-c-interop.md)のドキュメントで詳細を学んでください。