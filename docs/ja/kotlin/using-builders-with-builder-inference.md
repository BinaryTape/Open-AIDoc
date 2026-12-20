[//]: # (title: ビルダー型推論を使用したビルダーの利用)

Kotlinは*ビルダー型推論*（またはビルダー推論、builder inference）をサポートしており、ジェネリックなビルダーを扱う際に役立ちます。これは、ラムダ引数の内部にある他の呼び出しの型情報に基づいて、コンパイラがビルダー呼び出しの型引数を推論するのに役立ちます。

[`buildMap()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/build-map.html) の使用例を見てみましょう：

```kotlin
fun addEntryToMap(baseMap: Map<String, Number>, additionalEntry: Pair<String, Int>?) {
   val myMap = buildMap {
       putAll(baseMap)
       if (additionalEntry != null) {
           put(additionalEntry.first, additionalEntry.second)
       }
   }
}
```

ここには通常のやり方で型引数を推論するための十分な型情報がありませんが、ビルダー推論はラムダ引数内の呼び出しを解析できます。`putAll()` および `put()` の呼び出しに関する型情報に基づいて、コンパイラは `buildMap()` 呼び出しの型引数を `String` と `Number` に自動的に推論できます。ビルダー推論により、ジェネリックなビルダーを使用する際に型引数を省略できるようになります。

## 独自のビルダーを作成する {id="writing-your-own-builders"}

### ビルダー推論を有効にするための要件 {id="requirements-for-enabling-builder-inference"}

> Kotlin 1.7.0 より前では、ビルダー関数に対してビルダー推論を有効にするには `-Xenable-builder-inference` コンパイラオプションが必要でした。
> 1.7.0 では、このオプションはデフォルトで有効になっています。
>
{style="note"}

独自のビルダーでビルダー推論を機能させるには、その宣言にレシーバー付き関数型のビルダーラムダパラメーターがあることを確認してください。また、レシーバー型には次の2つの要件があります：

1. ビルダー推論が推論することになっている型引数を使用していること。例えば：
   ```kotlin
   fun <V> buildList(builder: MutableList<V>.() -> Unit) { ... }
   ```
   
   > `fun <T> myBuilder(builder: T.() -> Unit)` のように型パラメーターの型を直接渡すことは、まだサポートされていない点に注意してください。
   > 
   {style="note"}

2. シグネチャに対応する型パラメーターを含むパブリックなメンバーまたは拡張関数を提供していること。例えば：
   ```kotlin
   class ItemHolder<T> {
       private val items = mutableListOf<T>()

       fun addItem(x: T) {
           items.add(x)
       }
 
       fun getLastItem(): T? = items.lastOrNull()
   }
   
   fun <T> ItemHolder<T>.addAllItems(xs: List<T>) {
       xs.forEach { addItem(it) }
   }

   fun <T> itemHolderBuilder(builder: ItemHolder<T>.() -> Unit): ItemHolder<T> = 
       ItemHolder<T>().apply(builder)

   fun test(s: String) {
       val itemHolder1 = itemHolderBuilder { // itemHolder1 の型は ItemHolder<String>
           addItem(s)
       }
       val itemHolder2 = itemHolderBuilder { // itemHolder2 の型は ItemHolder<String>
           addAllItems(listOf(s)) 
       }
       val itemHolder3 = itemHolderBuilder { // itemHolder3 の型は ItemHolder<String?>
           val lastItem: String? = getLastItem()
           // ...
       }
   }
   ```

### サポートされている機能 {id="supported-features"}

ビルダー推論は以下をサポートしています：
* 複数の型引数の推論
  ```kotlin
  fun <K, V> myBuilder(builder: MutableMap<K, V>.() -> Unit): Map<K, V> { ... }
  ```
* 相互依存するものを含む、1つの呼び出し内にある複数のビルダーラムダの型引数の推論
  ```kotlin
  fun <K, V> myBuilder(
      listBuilder: MutableList<V>.() -> Unit,
      mapBuilder: MutableMap<K, V>.() -> Unit
  ): Pair<List<V>, Map<K, V>> =
      mutableListOf<V>().apply(listBuilder) to mutableMapOf<K, V>().apply(mapBuilder)
  
  fun main() {
      val result = myBuilder(
          { add(1) },
          { put("key", 2) }
      )
      // result は Pair<List<Int>, Map<String, Int>> 型になります
  }
  ```
* ラムダのパラメーター型または戻り値の型となっている型パラメーターの型引数の推論
  ```kotlin
  fun <K, V> myBuilder1(
      mapBuilder: MutableMap<K, V>.() -> K
  ): Map<K, V> = mutableMapOf<K, V>().apply { mapBuilder() }
  
  fun <K, V> myBuilder2(
      mapBuilder: MutableMap<K, V>.(K) -> Unit
  ): Map<K, V> = mutableMapOf<K, V>().apply { mapBuilder(2 as K) }
  
  fun main() {
      // result1 は Map<Long, String> 型と推論されます
      val result1 = myBuilder1 {
          put(1L, "value")
          2
      }
      val result2 = myBuilder2 {
          put(1, "value 1")
          // `it` を「保留された型変数」の型として使用できます
          // 詳細は以下のセクションを参照してください
          put(it, "value 2")
      }
  }
  ```

## ビルダー推論の仕組み {id="how-builder-inference-works"}

### 保留された型変数（Postponed type variables） {id="postponed-type-variables"}

ビルダー推論は、ビルダー推論解析中にビルダーラムダ内に出現する*保留された型変数（postponed type variables）*の観点から動作します。保留された型変数とは、推論の途中段階にある型引数の型のことです。コンパイラはこれを使用して、その型引数に関する型情報を収集します。

[`buildList()`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.collections/build-list.html) を使用した例を考えてみましょう：

```kotlin
val result = buildList {
    val x = get(0)
}
```

ここで `x` は保留された型変数の型を持ちます。`get()` の呼び出しは型 `E` の値を返しますが、`E` 自体はまだ確定していません。この時点では、`E` の具体的な型は不明です。

保留された型変数の値が具体的な型に関連付けられると、ビルダー推論はこの情報を収集し、ビルダー推論解析の終了時に対応する型引数の結果の型を推論します。例えば：

```kotlin
val result = buildList {
    val x = get(0)
    val y: String = x
} // result は List<String> 型と推論されます
```

保留された型変数が `String` 型の変数に代入された後、ビルダー推論は `x` が `String` のサブタイプであるという情報を取得します。この代入文はビルダーラムダ内の最後の文であるため、ビルダー推論解析は型引数 `E` を `String` に推論して終了します。

保留された型変数をレシーバーとして、いつでも `equals()`、`hashCode()`、および `toString()` 関数を呼び出せる点に注意してください。

### ビルダー推論結果への寄与 {id="contributing-to-builder-inference-results"}

ビルダー推論は、解析結果に寄与するさまざまな種類の型情報を収集できます。以下の要素が考慮されます：
* 型パラメーターの型を使用する、ラムダのレシーバー上のメソッドの呼び出し
  ```kotlin
  val result = buildList {
      // 渡された "value" 引数に基づいて、型引数が String に推論されます
      add("value")
  } // result は List<String> 型と推論されます
  ```
* 型パラメーターの型を返す呼び出しに対する期待される型の指定
  ```kotlin
  val result = buildList {
      // 期待される型に基づいて、型引数が Float に推論されます
      val x: Float = get(0)
  } // result は List<Float> 型になります
  ```
  ```kotlin
  class Foo<T> {
      val items = mutableListOf<T>()
  }

  fun <K> myBuilder(builder: Foo<K>.() -> Unit): Foo<K> = Foo<K>().apply(builder)

  fun main() {
      val result = myBuilder {
          val x: List<CharSequence> = items
          // ...
      } // result は Foo<CharSequence> 型になります
  }
  ```
* 具体的な型を期待するメソッドへの保留された型変数の型の受け渡し
  ```kotlin
  fun takeMyLong(x: Long) { ... }

  fun String.isMoreThan3() = length > 3

  fun takeListOfStrings(x: List<String>) { ... }

  fun main() {
      val result1 = buildList {
          val x = get(0)
          takeMyLong(x)
      } // result1 は List<Long> 型になります

      val result2 = buildList {
          val x = get(0)
          val isLong = x.isMoreThan3()
      // ...
      } // result2 は List<String> 型になります
  
      val result3 = buildList {
          takeListOfStrings(this)
      } // result3 は List<String> 型になります
  }
  ```
* ラムダレシーバーのメンバーに対する呼び出し可能参照の取得
  ```kotlin
  fun main() {
      val result = buildList {
          val x: KFunction1<Int, Float> = ::get
      } // result は List<Float> 型になります
  }
  ```
  ```kotlin
  fun takeFunction(x: KFunction1<Int, Float>) { ... }

  fun main() {
      val result = buildList {
          takeFunction(::get)
      } // result は List<Float> 型になります
  }
  ```

解析の最後に、ビルダー推論は収集されたすべての型情報を考慮し、それらを結果の型へと統合しようとします。例をご覧ください。

```kotlin
val result = buildList { // 保留された型変数 E を推論
    // E を Number または Number のサブタイプとみなす
    val n: Number? = getOrNull(0)
    // E を Int または Int のスーパータイプとみなす
    add(1)
    // E が Int に推論される
} // result は List<Int> 型になります
```

結果の型は、解析中に収集された型情報に対応する最も具体的な型（most specific type）になります。提供された型情報が矛盾しており統合できない場合、コンパイラはエラーを報告します。

Kotlinコンパイラは、通常の型推論で型引数を推論できない場合にのみビルダー推論を使用することに注意してください。つまり、ビルダーラムダの外部から型情報を提供でき、その場合はビルダー推論解析は不要になります。例を考えてみましょう：

```kotlin
fun someMap() = mutableMapOf<CharSequence, String>()

fun <E> MutableMap<E, String>.f(x: MutableMap<E, String>) { ... }

fun main() {
    val x: Map<in String, String> = buildMap {
        put("", "")
        f(someMap()) // 型の不一致 (要求: String, 実際: CharSequence)
    }
}
```

ここでは、マップの期待される型がビルダーラムダの外側で指定されているため、型の不一致（Type mismatch）が発生します。コンパイラは、確定されたレシーバー型 `Map<in String, String>` を使用して内部のすべての文を解析します。