[//]: # (title: 引數產生限制)
[//]: # (description: 了解如何在 Lincheck 中配置操作引數的產生。)

為了測試並行資料結構，Lincheck 會將各個操作隨機放置在不同的執行緒中，並使用隨機引數呼叫它們，藉此產生一組並行場景。

您可以限制操作引數的範圍，以增加發現並行錯誤的機會。例如，如果可能出現的鍵值範圍有限，雜湊表（hash map）中的並行操作就更有可能存取同一個鍵。這使 Lincheck 能夠更有效率地揭露競態條件（race condition）和其他並行錯誤。

若要限制 Lincheck 中產生引數值的範圍：

1. 使用 `@Param` 註解宣告引數產生器：

   ```kotlin
   ```
   { src="kotlinx-lincheck/ArgumentGenerationTest.kt" include-lines="27-28,39" }

   * `name` – 引數產生器的名稱。
   * `gen` – 產生器的[型別](#generator-types)。
   * `conf` – 產生器的配置字串。此處 Lincheck 會產生 1 到 2 的整數值。

   > Lincheck 為多種值型別提供了產生器。每種型別都使用不同的配置字串範本。
   >
   > 閱讀更多內容於[產生器型別](#generator-types)章節。
   { style = "tip" }

2. 使用 `@Param` 標註操作參數以套用限制：

   ```kotlin
   ```
   { src="kotlinx-lincheck/ArgumentGenerationTest.kt" include-symbol="MultiMapTest.add,MultiMapTest.get" }

設定好限制後，Lincheck 僅會使用指定範圍內的值來產生場景：

```text
| ---------------------------------- |
|    Thread 1     |     Thread 2     |
| ---------------------------------- |
| add(2, 0): void | add(2, -1): void |
| ---------------------------------- |
| get(2): [-1]    |                  |
| ---------------------------------- |
```

## 產生器型別 {id="generator-types"}

Lincheck 提供以下引數產生器型別：

<table>
    <tr>
      <th>產生器</th>
      <th>配置範本</th>
      <th>說明</th>
    </tr>
    <tr>
      <td><code>IntGen</code></td>
      <td><code>"min:max"</code></td>
      <td>產生介於 <code>min</code> 與 <code>max</code> 之間（含）的 <code>Int</code> 值。<br/><br/>
          如果配置字串為空，則使用從 <code>Int.MIN_VALUE</code> 到 
          <code>Int.MAX_VALUE</code> 的完整整數範圍。<br/><br/>
          範例：
          <code>"1:3" -&gt; [1, 2, 3]</code></td>
    </tr>
    <tr>
      <td><code>StringGen</code></td>
      <td><code>"maxWordLength:alphabet"</code><br/><code>"maxWordLength"</code><br/><code>""</code></td>
      <td>從提供的 <code>alphabet</code> 中產生長度最多為 <code>maxWordLength</code> 的隨機字串值。
          預設的 <code>alphabet</code> 為 <code>[a-zA-Z\d _]</code>。<br/>
          預設的 <code>maxWordLength</code> 為 <code>15</code>。<br/><br/>
          範例：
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
      <td>從指定的列舉值清單中產生隨機值。<br/><br/>
          範例：
          <code-block lang="text">"Enum.Const1,Enum.Const2" -> [
    Enum.Const1, 
    Enum.Const2
]</code-block></td>
    </tr>
    <tr>
      <td><code>BooleanGen</code></td>
      <td><code>""</code></td>
      <td>產生 <code>true</code> 與 <code>false</code> 值。不需要特定的配置字串。<br/><br/>
          範例：
          <code>"" -&gt; [true, false]</code></td>
    </tr>
    <tr>
      <td><code>DoubleGen</code></td>
      <td><code>"start:step:end"</code><br/><code>"start:end"</code><br/><code>""</code></td>
      <td>產生從 <code>start</code> 到 <code>end</code> 的 <code>Double</code> 值，每次遞增
          <code>step</code>。<br/><br/> 
          預設的 <code>step</code> 值為 <code>(end - start)/100</code>。<br/><br/> 
          如果配置字串為空，則產生從 <code>Int.MIN_VALUE</code> 到 
          <code>Int.MAX_VALUE</code> 的值，其中 <code>step = 0.1</code>。<br/><br/>
          範例：
          <code>"0.0:0.1:1.0" -&gt; [0.0, 0.1, 0.2, ..., 0.9, 1.0]</code></td>
    </tr>
    <tr>
      <td><code>FloatGen</code></td>
      <td><code>"start:step:end"</code><br/><code>"start:end"</code><br/><code>""</code></td>
      <td>與 <code>DoubleGen</code> 相同，但值會轉換為 <code>Float</code>。<br/><br/>
          範例：
          <code>"0.0:0.1:1.0" -&gt; [0.0, 0.1, 0.2, ..., 0.9, 1.0]</code></td>
    </tr>
    <tr>
      <td><code>LongGen</code></td>
      <td><code>"min:max"</code></td>
      <td>與 <code>IntGen</code> 相同，但值會轉換為 <code>Long</code>。<br/><br/>
          範例：
          <code>"1:3" -&gt; [1, 2, 3]</code></td>
    </tr>
    <tr>
      <td><code>ShortGen</code></td>
      <td><code>"min:max"</code></td>
      <td>產生介於 <code>min</code> 與 <code>max</code> 之間（含）的 <code>Short</code> 值。<br/><br/>
          如果配置字串為空，則使用從 <code>-32768</code> 
          到 <code>32767</code> 的完整短整數範圍。<br/><br/>
          範例：
          <code>"1:3" -&gt; [1, 2, 3]</code></td>
    </tr>
    <tr>
      <td><code>ByteGen</code></td>
      <td><code>"min:max"</code></td>
      <td>產生介於 <code>min</code> 與 <code>max</code> 之間（含）的 <code>Byte</code> 值。<br/><br/>
          如果配置字串為空，則使用從 <code>-128</code> 到 
          <code>127</code> 的完整位元組範圍。<br/><br/>
          範例：
          <code>"1:3" -&gt; [1, 2, 3]</code></td>
    </tr>
    <tr>
      <td><code>ThreadIdGen</code></td>
      <td><code>""</code></td>
      <td>傳回目前執行緒的 ID 號碼。不需要特定的配置字串。<br/><br/>
          範例：
          <code>"" -&gt; [1, 2]</code></td>
    </tr>
</table>

## 後續步驟 {id="what-s-next"}

了解如何在 Lincheck 中[將特定操作限制在單一執行緒](lincheck-operation-execution-options.md)。

## 另請參閱 {id="see-also"}

* [檢查非阻塞進度保證](lincheck-progress-guarantees.md)
* [定義演算法的循序規格](lincheck-results-validation.md)