[//]: # (title: 用于数据分析的 Kotlin 与 Java 库)

从数据收集到模型构建，Kotlin 提供了强大的库来协助完成数据流水线中的各种任务。

除了自身的库之外，Kotlin 还与 Java 100% 互操作。这种互操作性有助于充分利用整个经过验证且性能卓越的 Java 库生态系统。得益于这一优势，你在开发 Kotlin 数据项目时可以轻松使用 Kotlin 库或 Java 库。

## Kotlin 库 {id="kotlin-libraries"}

### Kotlin DataFrame {id="kotlin-dataframe"}

[Kotlin DataFrame](https://kotlin.github.io/dataframe/home.html) 库允许你在 Kotlin 项目中操作结构化数据。从数据创建与清洗，到深度分析和特征工程，该库都能满足你的需求。

借助 Kotlin DataFrame 库，你可以处理各种文件格式和数据库：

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

使用 Kotlin DataFrame 可以选择列、筛选和排序列、转换值、添加计算列，以及对数据进行分组和聚合。转换操作会返回新的数据帧，同时保留原始数据帧，并在可能的情况下复用底层存储。

Kotlin DataFrame 还可与 Kotlin 集合及数据类互操作，因此你可以直接使用应用程序中已有的数据。

![Kotlin DataFrame](data-analysis-dataframe-example.png){width=700}

### Kandy {id="kandy"}

[Kandy](https://kotlin.github.io/kandy/welcome.html) 是一个开源的 Kotlin 库，它提供了一个强大且灵活的 DSL，用于绘制图表，例如柱状图、折线图、散点图以及其他可视化图表。你可以在单个绘图中组合多个图层，将数据映射到位置和颜色等属性，并自定义坐标轴、图例、标题和工具提示。

该库是一个简单、符合语言习惯、易读且类型安全的数据可视化工具。你还可以轻松地将 Kandy 与 [Kotlin DataFrame](https://kotlin.github.io/dataframe/home.html) 结合使用，在同一个 Kotlin 工作流中准备和可视化数据。

![Kandy](data-analysis-kandy-example.png){width=700}

### Lets-Plot for Kotlin {id="lets-plot-for-kotlin"}

[Lets-Plot for Kotlin (LPK)](https://lets-plot.org/kotlin/get-started.html) 是一个多平台绘图库，它将 [R 的 ggplot2 库](https://ggplot2.tidyverse.org/)移植到了 Kotlin。LPK 将功能丰富的 ggplot2 API 引入了 Kotlin 生态系统，非常适合需要高级数据可视化功能的科学家和统计学家。

LPK 面向多种平台，包括 [Kotlin/JS](js-overview.md)、[JVM 的 Swing](https://docs.oracle.com/javase/8/docs/technotes/guides/swing/)、[JavaFX](https://openjfx.io/) 和 [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/)。此外，LPK 还与 [IntelliJ IDEA](https://www.jetbrains.com/idea/)、[DataGrip](https://www.jetbrains.com/datagrip/)、[DataSpell](https://www.jetbrains.com/dataspell/) 和 [PyCharm](https://www.jetbrains.com/pycharm/) 无缝集成。

### 其他库 {id="other-libraries"}

<table>
  <tr>
    <td><strong>库</strong></td>
    <td><strong>用途</strong></td>
    <td><strong>特性</strong></td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/jetbrains/kotlindl"><strong>KotlinDL</strong></a>
    </td>
    <td>
      <list>
        <li>模型构建</li>
      </list>
    </td>
    <td>
      <list>
        <li>采用 Kotlin 编写并受 <a href="https://keras.io/">Keras</a> 启发的深度学习 API</li>
        <li>从零开始训练深度学习模型，或导入现有的 Keras 和 ONNX 模型进行推理</li>
        <li>迁移学习，以便根据你的任务调整现有的预训练模型</li>
        <li>支持 <a href="https://developer.android.com/about">Android 平台</a></li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/Kotlin/multik"><strong>Multik</strong></a>
    </td>
    <td>
      <list>
        <li>数据清洗与处理</li>
        <li>模型构建</li>
      </list>
    </td>
    <td>
      <list>
        <li>多维数组上的数学运算（线性代数、统计、算术和其他计算）</li>
        <li>创建、复制、索引、切片及其他数组操作</li>
        <li>符合 Kotlin 习惯的库，具有类型和维度安全等优势，以及可在 JVM 上或作为原生代码运行的可插拔计算引擎</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/mipt-npm/kmath"><strong>KMath</strong></a>
    </td>
    <td>
      <list>
        <li>数据清洗与处理</li>
        <li>数据探索与可视化</li>
        <li>模型构建</li>
      </list>
    </td>
    <td>
      <list>
        <li>用于在 <a href="https://kotlinlang.org/multiplatform/">Kotlin Multiplatform</a>（JVM、JS、Native 和 Wasm）中处理数学抽象的模块化库</li>
        <li>用于代数结构、数学表达式、直方图和流式操作的 API</li>
        <li>针对现有 Java 和 Kotlin 库的可互换包装器，包括 <a href="https://github.com/eclipse/deeplearning4j/tree/master/nd4j">ND4J</a>、<a href="https://commons.apache.org/proper/commons-math/">Apache Commons Math</a> 和 <a href="https://github.com/Kotlin/multik">Multik</a></li>
        <li>受 Python 的 <a href="https://numpy.org/">NumPy</a> 启发，但具备类型安全等其他附加特性</li>
      </list>
    </td>
  </tr>
</table>

## Java 库 {id="java-libraries"}

由于 Kotlin 提供了与 Java 的顶级互操作性，你可以在 Kotlin 代码中使用 Java 库来处理数据任务。以下是此类库的一些示例：

<table>
  <tr>
    <td><strong>库</strong></td>
    <td><strong>用途</strong></td>
    <td><strong>特性</strong></td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/jtablesaw/tablesaw"><strong>Tablesaw</strong></a>
    </td>
    <td>
      <list>
        <li>数据收集</li>
        <li>数据清洗与处理</li>
        <li>数据探索与可视化</li>
      </list>
    </td>
    <td>
      <list>
        <li>用于加载、清洗、转换、筛选和汇总数据的工具</li>
        <li>受 <a href="https://plotly.com/">Plot.ly</a> 启发</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://stanfordnlp.github.io/CoreNLP/"><strong>CoreNLP</strong></a>
    </td>
    <td>
      <list>
        <li>数据清洗与处理</li>
      </list>
    </td>
    <td>
      <list>
        <li>自然语言处理工具包</li>
        <li>针对文本的语言学注解，例如情感分析和引述归属</li>
        <li>支持八种语言</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/haifengl/smile"><strong>Smile</strong></a>
    </td>
    <td>
      <list>
        <li>数据清洗与处理</li>
        <li>数据探索与可视化</li>
        <li>模型构建</li>
      </list>
    </td>
    <td>
      <list>
        <li>用于机器学习和自然语言处理的现成算法</li>
        <li>线性代数、图、插值和可视化工具</li>
        <li>提供函数式 <a href="https://github.com/haifengl/smile/tree/master/kotlin">Kotlin API</a>、<a href="https://github.com/haifengl/smile/tree/master/scala">Scala API</a>、<a href="https://github.com/haifengl/smile/tree/master/clojure">Clojure API</a> 等</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/eclipse/deeplearning4j/tree/master/nd4j"><strong>ND4J</strong></a>
    </td>
    <td>
      <list>
        <li>数据清洗与处理</li>
        <li>模型构建</li>
      </list>
    </td>
    <td>
      <list>
        <li>适用于 JVM 的矩阵数学库</li>
        <li>超过 500 种数学、线性代数和深度学习运算</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://commons.apache.org/proper/commons-math/"><strong>Apache Commons Math</strong></a>
    </td>
    <td>
      <list>
        <li>数据清洗与处理</li>
        <li>模型构建</li>
      </list>
    </td>
    <td>
      <list>
        <li>适用于 Java 的数学和统计运算</li>
        <li>相关性、分布、线性代数、几何及其他运算</li>
        <li>机器学习模型</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://nm.dev/products/nmdev"><strong>NM Dev</strong></a>
    </td>
    <td>
      <list>
        <li>数据清洗与处理</li>
        <li>模型构建</li>
      </list>
    </td>
    <td>
      <list>
        <li>包含数值算法的 Java 数学库</li>
        <li>面向对象的数值方法</li>
        <li>线性代数、优化、统计、微积分及更多运算</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://opennlp.apache.org/"><strong>Apache OpenNLP</strong></a>
    </td>
    <td>
      <list>
        <li>数据清洗与处理</li>
        <li>模型构建</li>
      </list>
    </td>
    <td>
      <list>
        <li>基于机器学习的自然语言文本处理工具包</li>
        <li>分词、句子切分、词性标注及其他任务</li>
        <li>用于数据建模和模型验证的内置工具</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/HanSolo/charts"><strong>Charts</strong></a>
    </td>
    <td>
      <list>
        <li>数据探索与可视化</li>
      </list>
    </td>
    <td>
      <list>
        <li>用于科学图表的 <a href="https://openjfx.io/">JavaFX</a> 库</li>
        <li>复杂图表，例如对数图、热图和力导向图</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://deeplearning4j.konduit.ai"><strong>DeepLearning4J</strong></a>
    </td>
    <td>
      <list>
        <li>模型构建</li>
      </list>
    </td>
    <td>
      <list>
        <li>适用于 Java 的深度学习库</li>
        <li>导入并重新训练模型（<a href="https://pytorch.org/">Pytorch</a>、<a href="https://www.tensorflow.org/">Tensorflow</a>、<a href="https://keras.io/">Keras</a>）</li>
        <li>部署在 JVM 微服务环境、移动设备、物联网 (IoT) 以及 <a href="https://spark.apache.org/">Apache Spark</a> 中</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/TimefoldAI/"><strong>Timefold</strong></a>
    </td>
    <td>
      <list>
        <li>模型构建</li>
      </list>
    </td>
    <td>
      <list>
        <li>用于优化规划问题的求解器实用程序</li>
        <li>兼容面向对象编程和函数式编程</li>
      </list>
    </td>
  </tr>
</table>