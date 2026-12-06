[//]: # (title: 引数生成の制約)
[//]: # (description: Lincheck で操作引数の生成を設定する方法を学びます。)

並行データ構造をテストするために、Lincheck は操作を異なるスレッドにランダムに配置し、ランダムな引数でそれらを呼び出すことによって、並行シナリオのセットを生成します。

操作引数の範囲を制約することで、並行処理のバグを発見する確率を高めることができます。
例えば、ハッシュマップにおける並行操作では、取り得るキー値の範囲を制限すると、同じキーにアクセスする可能性が高くなります。これにより、Lincheck は競合状態（レースコンディション）やその他の並行処理のバグをより効率的に検出できるようになります。

Lincheck で生成される引数値の範囲を制限するには:

1. `@Param` アノテーションを使用して引数ジェネレーターを宣言します:

   ```kotlin
   @Param(name = "key", gen = IntGen::class, conf = "1:2")
   class MultiMapTest {
   }
   ```

   * `name` – 引数ジェネレーターの名前。
   * `gen` – ジェネレーターの[型](#generator-types)。
   * `conf` – ジェネレーターの設定文字列。ここでは、Lincheck は 1 から 2 までの整数値を生成します。

   > Lincheck は複数の値型のジェネレーターを提供しています。各型は異なる設定文字列テンプレートを使用します。
   >
   > 詳細は[ジェネレーターの型](#generator-types)セクションをご覧ください。
   { style = "tip" }

2. 操作のパラメーターに `@Param` を付加して制約を適用します:

   ```kotlin
   @Operation
   fun add(@Param(name = "key") key: Int, value: Int) = map.add(key, value)
   
   @Operation
   fun get(@Param(name = "key") key: Int) = map.get(key)
   ```

制約を適用すると、Lincheck は指定された範囲内の値のみを使用してシナリオを生成します:

```text
| ---------------------------------- |
|    Thread 1     |     Thread 2     |
| ---------------------------------- |
| add(2, 0): void | add(2, -1): void |
| ---------------------------------- |
| get(2): [-1]    |                  |
| ---------------------------------- |
```

## ジェネレーターの型 {id="generator-types"}

Lincheck は以下の引数ジェネレーター型を提供しています:

<table>
    <tr>
      <th>ジェネレーター</th>
      <th>設定テンプレート</th>
      <th>説明</th>
    </tr>
    <tr>
      <td><code>IntGen</code></td>
      <td><code>"min:max"</code></td>
      <td><code>min</code> と <code>max</code> の間（両端を含む）の <code>Int</code> 値を生成します。<br/><br/>
          設定文字列が空の場合、<code>Int.MIN_VALUE</code> から 
          <code>Int.MAX_VALUE</code> までの全整数範囲を使用します。<br/><br/>
          例:
          <code>"1:3" -&gt; [1, 2, 3]</code></td>
    </tr>
    <tr>
      <td><code>StringGen</code></td>
      <td><code>"maxWordLength:alphabet"</code><br/><code>"maxWordLength"</code><br/><code>""</code></td>
      <td>指定された <code>alphabet</code> から最大 <code>maxWordLength</code> までのランダムな文字列値を生成します。
          デフォルトの <code>alphabet</code> は <code>[a-zA-Z\d _]</code> です。<br/>
          デフォルトの <code>maxWordLength</code> は <code>15</code> です。<br/><br/>
          例:
          <code-block lang="text">"2:abc" -> [
    "a", "b", "c",
    "aa", "bb", "cc",
    "ab", "bc", "ac",
    "ba", "cb", "ca"
]</code-block></td>
    </tr>
    <tr>
      <td><code>EnumGen</code></td>
      <td><code>"Enum.Const1,Enum.Const2,..."</code></td>
      <td>指定された enum 値のリストからランダムな値を生成します。<br/><br/>
          例:
          <code-block lang="text">"Enum.Const1,Enum.Const2" -> [
    Enum.Const1, 
    Enum.Const2
]</code-block></td>
    </tr>
    <tr>
      <td><code>BooleanGen</code></td>
      <td><code>""</code></td>
      <td><code>true</code> および <code>false</code> の値を生成します。特定の設定文字列は必要ありません。<br/><br/>
          例:
          <code>"" -&gt; [true, false]</code></td>
    </tr>
    <tr>
      <td><code>DoubleGen</code></td>
      <td><code>"start:step:end"</code><br/><code>"start:end"</code><br/><code>""</code></td>
      <td><code>start</code> から <code>end</code> までの <code>Double</code> 値を、<code>step</code> 刻みで生成します。<br/><br/> 
          デフォルトの <code>step</code> 値は <code>(end - start)/100</code> です。<br/><br/> 
          設定文字列が空の場合、<code>step = 0.1</code> で <code>Int.MIN_VALUE</code> から 
          <code>Int.MAX_VALUE</code> までの値を生成します。<br/><br/>
          例:
          <code>"0.0:0.1:1.0" -&gt; [0.0, 0.1, 0.2, ..., 0.9, 1.0]</code></td>
    </tr>
    <tr>
      <td><code>FloatGen</code></td>
      <td><code>"start:step:end"</code><br/><code>"start:end"</code><br/><code>""</code></td>
      <td><code>DoubleGen</code> と同様ですが、値が <code>Float</code> に変換されます。<br/><br/>
          例:
          <code>"0.0:0.1:1.0" -&gt; [0.0, 0.1, 0.2, ..., 0.9, 1.0]</code></td>
    </tr>
    <tr>
      <td><code>LongGen</code></td>
      <td><code>"min:max"</code></td>
      <td><code>IntGen</code> と同様ですが、値が <code>Long</code> に変換されます。<br/><br/>
          例:
          <code>"1:3" -&gt; [1, 2, 3]</code></td>
    </tr>
    <tr>
      <td><code>ShortGen</code></td>
      <td><code>"min:max"</code></td>
      <td><code>min</code> と <code>max</code> の間（両端を含む）の <code>Short</code> 値を生成します。<br/><br/>
          設定文字列が空の場合、<code>-32768</code> から <code>32767</code> までの short 整数の全範囲を使用します。<br/><br/>
          例:
          <code>"1:3" -&gt; [1, 2, 3]</code></td>
    </tr>
    <tr>
      <td><code>ByteGen</code></td>
      <td><code>"min:max"</code></td>
      <td><code>min</code> と <code>max</code> の間（両端を含む）の <code>Byte</code> 値を生成します。<br/><br/>
          設定文字列が空の場合、<code>-128</code> から 
          <code>127</code> までのバイトの全範囲を使用します。<br/><br/>
          例:
          <code>"1:3" -&gt; [1, 2, 3]</code></td>
    </tr>
    <tr>
      <td><code>ThreadIdGen</code></td>
      <td><code>""</code></td>
      <td>現在のスレッドの ID 番号を返します。特定の設定文字列は必要ありません。<br/><br/>
          例:
          <code>"" -&gt; [1, 2]</code></td>
    </tr>
</table>

## 次のステップ {id="what-s-next"}

Lincheck で[特定の操作を単一スレッドに制限する](lincheck-operation-execution-options.md)方法を学びます。

## 関連項目 {id="see-also"}

* [ノンブロッキング進行保証のチェック](lincheck-progress-guarantees.md)
* [アルゴリズムの逐次仕様の定義](lincheck-results-validation.md)