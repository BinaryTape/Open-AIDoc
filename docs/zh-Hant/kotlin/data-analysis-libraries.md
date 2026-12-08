[//]: # (title: 用於資料分析的 Kotlin 與 Java 程式庫)

從資料收集到模型建置，Kotlin 提供了強大的程式庫，以協助完成資料管線中的各項任務。

除了本身的程式庫之外，Kotlin 還能與 Java 100% 互通。這種互通性有助於充分利用整個經過時間考驗、且具備卓越效能的 Java 程式庫生態系統。有了這項優勢，你在處理 Kotlin 資料專案時，可以輕鬆選擇使用 Kotlin 或 Java 的程式庫。

## Kotlin 程式庫 {id="kotlin-libraries"}

### Kotlin DataFrame {id="kotlin-dataframe"}

[Kotlin DataFrame](https://kotlin.github.io/dataframe/home.html) 程式庫讓你能處理 Kotlin 專案中的結構化資料。從資料建立與清理，到深入分析和特徵工程，這個程式庫都能滿足你的需求。

透過 Kotlin DataFrame 程式庫，你可以處理多種不同的檔案格式與資料庫：

* [JSON](https://kotlin.github.io/dataframe/json.html)
* [CSV / TSV](https://kotlin.github.io/dataframe/csv-tsv.html)
* [Excel](https://kotlin.github.io/dataframe/excel.html)
* [Apache Arrow](https://kotlin.github.io/dataframe/apachearrow.html)
* [Parquet](https://kotlin.github.io/dataframe/parquet.html)
* SQL：

  * [PostgreSQL](https://kotlin.github.io/dataframe/postgresql.html)
  * [MySQL](https://kotlin.github.io/dataframe/mysql.html)
  * [Microsoft SQL Server](https://kotlin.github.io/dataframe/microsoft-sql-server.html)
  * [SQLite](https://kotlin.github.io/dataframe/sqlite.html)
  * [H2](https://kotlin.github.io/dataframe/h2.html)
  * [MariaDB](https://kotlin.github.io/dataframe/mariadb.html)
  * [DuckDB](https://kotlin.github.io/dataframe/duckdb.html)

使用 Kotlin DataFrame 可以選取欄位、篩選和排序資料列、轉換數值、新增計算欄，以及對資料進行分組與聚合。轉換操作會傳回新的資料框，同時保留原始資料框，並盡可能重複使用底層存儲。

Kotlin DataFrame 還能與 Kotlin 集合及資料類別互通，因此你可以直接使用應用程式中現有的資料。

![Kotlin DataFrame](data-analysis-dataframe-example.png){width=700}

### Kandy {id="kandy"}

[Kandy](https://kotlin.github.io/kandy/welcome.html) 是一個開源的 Kotlin 程式庫，提供了強大且具彈性的 DSL 來繪製圖表，例如長條圖、折線圖、散佈圖及其他視覺化呈現。你可以在一張圖表中結合多個圖層、將資料對應到位置與顏色等屬性，並自訂座標軸、圖例、標題與工具提示。

這個程式庫是一個簡潔、符合習慣寫法（idiomatic）、具備高可讀性且型別安全的資料視覺化工具。你也可以輕鬆地將 Kandy 與 [Kotlin DataFrame](https://kotlin.github.io/dataframe/home.html) 結合，在同一個 Kotlin 工作流程中完成資料準備與視覺化。

![Kandy](data-analysis-kandy-example.png){width=700}

### Lets-Plot for Kotlin {id="lets-plot-for-kotlin"}

[Lets-Plot for Kotlin (LPK)](https://lets-plot.org/kotlin/get-started.html) 是一個多平台的繪圖程式庫，將 [R 的 ggplot2 程式庫](https://ggplot2.tidyverse.org/)移植到了 Kotlin。LPK 為 Kotlin 生態系統帶來了功能豐富的 ggplot2 API，非常適合需要複雜資料視覺化能力的科學家與統計學者。

LPK 支援多種目標平台，包括 [Kotlin/JS](js-overview.md)、[JVM 的 Swing](https://docs.oracle.com/javase/8/docs/technotes/guides/swing/)、[JavaFX](https://openjfx.io/) 以及 [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/)。此外，LPK 還與 [IntelliJ IDEA](https://www.jetbrains.com/idea/)、[DataGrip](https://www.jetbrains.com/datagrip/)、[DataSpell](https://www.jetbrains.com/dataspell/) 及 [PyCharm](https://www.jetbrains.com/pycharm/) 無縫整合。

### 其他程式庫 {id="other-libraries"}

<table>
  <tr>
    <td><strong>程式庫</strong></td>
    <td><strong>用途</strong></td>
    <td><strong>特性</strong></td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/jetbrains/kotlindl"><strong>KotlinDL</strong></a>
    </td>
    <td>
      <list>
        <li>模型建置</li>
      </list>
    </td>
    <td>
      <list>
        <li>以 Kotlin 編寫、受 <a href="https://keras.io/">Keras</a> 啟發的深度學習 API</li>
        <li>從頭開始訓練深度學習模型，或匯入現有的 Keras 與 ONNX 模型進行推論</li>
        <li>利用遷移學習，依據你的任務量身調整現有的預訓練模型</li>
        <li>支援 <a href="https://developer.android.com/about">Android 平台</a></li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/Kotlin/multik"><strong>Multik</strong></a>
    </td>
    <td>
      <list>
        <li>資料清理與處理</li>
        <li>模型建置</li>
      </list>
    </td>
    <td>
      <list>
        <li>針對多維陣列的數學運算（線性代數、統計、算術運算及其他計算）</li>
        <li>建立、複製、索引、切片及其他陣列操作</li>
        <li>符合 Kotlin 習慣寫法的程式庫，具備型別與維度安全、可抽換的計算引擎等優勢，可在 JVM 上或作為原生程式碼執行</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/mipt-npm/kmath"><strong>KMath</strong></a>
    </td>
    <td>
      <list>
        <li>資料清理與處理</li>
        <li>資料探索與視覺化</li>
        <li>模型建置</li>
      </list>
    </td>
    <td>
      <list>
        <li>用於在 <a href="https://kotlinlang.org/multiplatform/">Kotlin Multiplatform</a>（JVM、JS、Native 與 Wasm）中處理數學抽象概念的模組化程式庫</li>
        <li>提供代數結構、數學運算式、長條圖（直方圖）與串流操作的 API</li>
        <li>針對現有 Java 與 Kotlin 程式庫的可替換包裝函式，包括 <a href="https://github.com/eclipse/deeplearning4j/tree/master/nd4j">ND4J</a>、<a href="https://commons.apache.org/proper/commons-math/">Apache Commons Math</a> 及 <a href="https://github.com/Kotlin/multik">Multik</a></li>
        <li>受到 Python 的 <a href="https://numpy.org/">NumPy</a> 啟發，但具備型別安全等其他額外特性</li>
      </list>
    </td>
  </tr>
</table>

## Java 程式庫 {id="java-libraries"}

由於 Kotlin 提供與 Java 的頂級互通性，你可以在 Kotlin 程式碼中使用 Java 程式庫來處理資料任務。以下是此類程式庫的一些範例：

<table>
  <tr>
    <td><strong>程式庫</strong></td>
    <td><strong>用途</strong></td>
    <td><strong>特性</strong></td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/jtablesaw/tablesaw"><strong>Tablesaw</strong></a>
    </td>
    <td>
      <list>
        <li>資料收集</li>
        <li>資料清理與處理</li>
        <li>資料探索與視覺化</li>
      </list>
    </td>
    <td>
      <list>
        <li>用於載入、清理、轉換、篩選及匯總資料的工具</li>
        <li>受到 <a href="https://plotly.com/">Plot.ly</a> 啟發</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://stanfordnlp.github.io/CoreNLP/"><strong>CoreNLP</strong></a>
    </td>
    <td>
      <list>
        <li>資料清理與處理</li>
      </list>
    </td>
    <td>
      <list>
        <li>自然語言處理工具套件</li>
        <li>文字的語言學標註，例如情感分析與引語歸屬</li>
        <li>支援八種語言</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/haifengl/smile"><strong>Smile</strong></a>
    </td>
    <td>
      <list>
        <li>資料清理與處理</li>
        <li>資料探索與視覺化</li>
        <li>模型建置</li>
      </list>
    </td>
    <td>
      <list>
        <li>現成的機器學習與自然語言處理演算法</li>
        <li>線性代數、圖形、內插與視覺化工具</li>
        <li>提供函數式 <a href="https://github.com/haifengl/smile/tree/master/kotlin">Kotlin API</a>、<a href="https://github.com/haifengl/smile/tree/master/scala">Scala API</a>、<a href="https://github.com/haifengl/smile/tree/master/clojure">Clojure API</a> 等</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/eclipse/deeplearning4j/tree/master/nd4j"><strong>ND4J</strong></a>
    </td>
    <td>
      <list>
        <li>資料清理與處理</li>
        <li>模型建置</li>
      </list>
    </td>
    <td>
      <list>
        <li>適用於 JVM 的矩陣數學程式庫</li>
        <li>超過 500 種數學、線性代數與深度學習運算</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://commons.apache.org/proper/commons-math/"><strong>Apache Commons Math</strong></a>
    </td>
    <td>
      <list>
        <li>資料清理與處理</li>
        <li>模型建置</li>
      </list>
    </td>
    <td>
      <list>
        <li>適用於 Java 的數學與統計運算</li>
        <li>相關性、分佈、線性代數、幾何及其他運算</li>
        <li>機器學習模型</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://nm.dev/products/nmdev"><strong>NM Dev</strong></a>
    </td>
    <td>
      <list>
        <li>資料清理與處理</li>
        <li>模型建置</li>
      </list>
    </td>
    <td>
      <list>
        <li>包含數值演算法的 Java 數學程式庫</li>
        <li>物件導向數值方法</li>
        <li>線性代數、最佳化、統計、微積分及更多運算</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://opennlp.apache.org/"><strong>Apache OpenNLP</strong></a>
    </td>
    <td>
      <list>
        <li>資料清理與處理</li>
        <li>模型建置</li>
      </list>
    </td>
    <td>
      <list>
        <li>基於機器學習的自然語言文字處理工具套件</li>
        <li>語彙基元化（Tokenization）、句子分割、詞性標註及其他任務</li>
        <li>內建資料建模與模型驗證工具</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/HanSolo/charts"><strong>Charts</strong></a>
    </td>
    <td>
      <list>
        <li>資料探索與視覺化</li>
      </list>
    </td>
    <td>
      <list>
        <li>用於科學圖表的 <a href="https://openjfx.io/">JavaFX</a> 程式庫</li>
        <li>複雜圖表，如對數圖、熱力圖與力導向圖</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://deeplearning4j.konduit.ai"><strong>DeepLearning4J</strong></a>
    </td>
    <td>
      <list>
        <li>模型建置</li>
      </list>
    </td>
    <td>
      <list>
        <li>適用於 Java 的深度學習程式庫</li>
        <li>匯入並重新訓練模型（<a href="https://pytorch.org/">Pytorch</a>、<a href="https://www.tensorflow.org/">Tensorflow</a>、<a href="https://keras.io/">Keras</a>）</li>
        <li>部署於 JVM 微服務環境、行動裝置、物聯網（IoT）及 <a href="https://spark.apache.org/">Apache Spark</a></li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/TimefoldAI/"><strong>Timefold</strong></a>
    </td>
    <td>
      <list>
        <li>模型建置</li>
      </list>
    </td>
    <td>
      <list>
        <li>用於最佳化規劃問題的求解器公用程式</li>
        <li>與物件導向及函數式程式設計相容</li>
      </list>
    </td>
  </tr>
</table>