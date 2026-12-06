[//]: # (title: データ分析のためのKotlinおよびJavaライブラリ)

データ収集からモデル構築に至るまで、Kotlinはデータパイプラインにおけるさまざまなタスクを促進する堅牢なライブラリを提供しています。

独自のライブラリ群に加え、KotlinはJavaと100%の相互運用性を備えています。この相互運用性により、優れたパフォーマンスを誇る実績あるJavaライブラリのエコシステム全体を活用できます。この利点により、Kotlinでのデータプロジェクトに取り組む際、KotlinライブラリとJavaライブラリのどちらでも容易に使用できます。

## Kotlinライブラリ {id="kotlin-libraries"}

### Kotlin DataFrame {id="kotlin-dataframe"}

[Kotlin DataFrame](https://kotlin.github.io/dataframe/home.html)ライブラリを使用すると、Kotlinプロジェクトで構造化データを操作できます。データの作成やクリーニングから、詳細な分析、特徴量エンジニアリングに至るまで、このライブラリが幅広くカバーします。

Kotlin DataFrameライブラリを使用することで、さまざまなファイル形式やデータベースを扱うことができます：

* [JSON](https://kotlin.github.io/dataframe/json.html)
* [CSV / TSV](https://kotlin.github.io/dataframe/csv-tsv.html)
* [Excel](https://kotlin.github.io/dataframe/excel.html)
* [Apache Arrow](https://kotlin.github.io/dataframe/apachearrow.html)
* [Parquet](https://kotlin.github.io/dataframe/parquet.html)
* SQL:

  * [PostgreSQL](https://kotlin.github.io/dataframe/postgresql.html)
  * [MySQL](https://kotlin.github.io/dataframe/mysql.html)
  * [Microsoft SQL Server](https://kotlin.github.io/dataframe/microsoft-sql-server.html)
  * [SQLite](https://kotlin.github.io/dataframe/sqlite.html)
  * [H2](https://kotlin.github.io/dataframe/h2.html)
  * [MariaDB](https://kotlin.github.io/dataframe/mariadb.html)
  * [DuckDB](https://kotlin.github.io/dataframe/duckdb.html)

Kotlin DataFrameを使用して、列の選択、行のフィルタリングやソート、値の変換、計算列の追加、データのグループ化や集計などを行えます。変換処理は新しいデータフレームを返し、元のデータフレームを維持しつつ、可能な限り基盤となるストレージを再利用します。

また、Kotlin DataFrameはKotlinのコレクションやデータクラスとも相互運用できるため、アプリケーション内ですでに利用可能なデータをそのまま使用できます。

![Kotlin DataFrame](data-analysis-dataframe-example.png){width=700}

### Kandy {id="kandy"}

[Kandy](https://kotlin.github.io/kandy/welcome.html)は、棒グラフ、折れ線グラフ、散布図などのさまざまな可視化チャートを描画するための強力で柔軟なDSLを提供する、オープンソースのKotlinライブラリです。1つのプロットに複数のレイヤーを組み合わせたり、位置や色などのプロパティにデータをマッピングしたり、軸、凡例、タイトル、ツールチップをカスタマイズしたりできます。

このライブラリは、データを可視化するためのシンプルで慣用的な（idiomatic）、可読性が高くタイプセーフなツールです。また、Kandyと[Kotlin DataFrame](https://kotlin.github.io/dataframe/home.html)を簡単に組み合わせて、同じKotlinワークフロー内でデータの準備から可視化までを行うことができます。

![Kandy](data-analysis-kandy-example.png){width=700}

### Lets-Plot for Kotlin {id="lets-plot-for-kotlin"}

[Lets-Plot for Kotlin (LPK)](https://lets-plot.org/kotlin/get-started.html)は、[Rのggplot2ライブラリ](https://ggplot2.tidyverse.org/)をKotlinに移植したマルチプラットフォーム対応の描画ライブラリです。LPKは機能豊富なggplot2のAPIをKotlinエコシステムにもたらし、高度なデータ可視化機能を必要とする科学者や統計学者に適しています。

LPKは、[Kotlin/JS](js-overview.md)、[JVMのSwing](https://docs.oracle.com/javase/8/docs/technotes/guides/swing/)、[JavaFX](https://openjfx.io/)、[Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/)など、さまざまなプラットフォームをターゲットにしています。さらに、LPKは[IntelliJ IDEA](https://www.jetbrains.com/idea/)、[DataGrip](https://www.jetbrains.com/datagrip/)、[DataSpell](https://www.jetbrains.com/dataspell/)、[PyCharm](https://www.jetbrains.com/pycharm/)とシームレスに統合されています。

### その他のライブラリ {id="other-libraries"}

<table>
  <tr>
    <td><strong>ライブラリ</strong></td>
    <td><strong>用途</strong></td>
    <td><strong>機能・特徴</strong></td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/jetbrains/kotlindl"><strong>KotlinDL</strong></a>
    </td>
    <td>
      <list>
        <li>モデル構築</li>
      </list>
    </td>
    <td>
      <list>
        <li><a href="https://keras.io/">Keras</a>に着想を得た、Kotlinで記述されたディープラーニングAPI</li>
        <li>ディープラーニングモデルをゼロからトレーニング、または既存のKerasやONNXモデルをインポートして推論を実行</li>
        <li>既存の事前トレーニング済みモデルを独自のタスクに合わせて適応させる転移学習</li>
        <li><a href="https://developer.android.com/about">Androidプラットフォーム</a>のサポート</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/Kotlin/multik"><strong>Multik</strong></a>
    </td>
    <td>
      <list>
        <li>データのクリーニングと処理</li>
        <li>モデル構築</li>
      </list>
    </td>
    <td>
      <list>
        <li>多次元配列に対する数学的演算（線形代数、統計、算術、その他の計算）</li>
        <li>作成、コピー、インデックス参照、スライス、その他の配列操作</li>
        <li>型や次元の安全性、JVM上またはネイティブコードとして実行可能な切り替え可能な計算エンジンなどの利点を備えたKotlin慣用的なライブラリ</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/mipt-npm/kmath"><strong>KMath</strong></a>
    </td>
    <td>
      <list>
        <li>データのクリーニングと処理</li>
        <li>データの探索と可視化</li>
        <li>モデル構築</li>
      </list>
    </td>
    <td>
      <list>
        <li><a href="https://kotlinlang.org/multiplatform/">Kotlin Multiplatform</a>（JVM、JS、Native、Wasm）で数学的抽象化を扱うためのモジュラーライブラリ</li>
        <li>代数構造、数式、ヒストグラム、ストリーミング操作のためのAPI</li>
        <li><a href="https://github.com/eclipse/deeplearning4j/tree/master/nd4j">ND4J</a>、<a href="https://commons.apache.org/proper/commons-math/">Apache Commons Math</a>、<a href="https://github.com/Kotlin/multik">Multik</a>を含む既存のJavaおよびKotlinライブラリに対する互換ラッパー</li>
        <li>Pythonの<a href="https://numpy.org/">NumPy</a>に着想を得つつ、型安全性などの追加機能を備える</li>
      </list>
    </td>
  </tr>
</table>

## Javaライブラリ {id="java-libraries"}

KotlinはJavaとのファーストクラスの相互運用性を提供しているため、Kotlinコード内でデータタスクにJavaライブラリを使用できます。以下はそのようなライブラリの例です：

<table>
  <tr>
    <td><strong>ライブラリ</strong></td>
    <td><strong>用途</strong></td>
    <td><strong>機能・特徴</strong></td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/jtablesaw/tablesaw"><strong>Tablesaw</strong></a>
    </td>
    <td>
      <list>
        <li>データ収集</li>
        <li>データのクリーニングと処理</li>
        <li>データの探索と可視化</li>
      </list>
    </td>
    <td>
      <list>
        <li>データの読み込み、クリーニング、変換、フィルタリング、要約のためのツール</li>
        <li><a href="https://plotly.com/">Plot.ly</a>に着想を得た設計</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://stanfordnlp.github.io/CoreNLP/"><strong>CoreNLP</strong></a>
    </td>
    <td>
      <list>
        <li>データのクリーニングと処理</li>
      </list>
    </td>
    <td>
      <list>
        <li>自然言語処理ツールキット</li>
        <li>感情分析や引用の帰属判定など、テキストに対する言語学的アノテーション</li>
        <li>8言語のサポート</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/haifengl/smile"><strong>Smile</strong></a>
    </td>
    <td>
      <list>
        <li>データのクリーニングと処理</li>
        <li>データの探索と可視化</li>
        <li>モデル構築</li>
      </list>
    </td>
    <td>
      <list>
        <li>機械学習および自然言語処理のための既製アルゴリズム</li>
        <li>線形代数、グラフ、補間、可視化ツール</li>
        <li>関数型の<a href="https://github.com/haifengl/smile/tree/master/kotlin">Kotlin API</a>、<a href="https://github.com/haifengl/smile/tree/master/scala">Scala API</a>、<a href="https://github.com/haifengl/smile/tree/master/clojure">Clojure API</a>などを提供</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/eclipse/deeplearning4j/tree/master/nd4j"><strong>ND4J</strong></a>
    </td>
    <td>
      <list>
        <li>データのクリーニングと処理</li>
        <li>モデル構築</li>
      </list>
    </td>
    <td>
      <list>
        <li>JVM向けの行列計算ライブラリ</li>
        <li>500以上の数学、線形代数、ディープラーニング演算</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://commons.apache.org/proper/commons-math/"><strong>Apache Commons Math</strong></a>
    </td>
    <td>
      <list>
        <li>データのクリーニングと処理</li>
        <li>モデル構築</li>
      </list>
    </td>
    <td>
      <list>
        <li>Java向けの数学および統計演算ライブラリ</li>
        <li>相関、分布、線形代数、幾何学、その他の演算</li>
        <li>機械学習モデル</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://nm.dev/products/nmdev"><strong>NM Dev</strong></a>
    </td>
    <td>
      <list>
        <li>データのクリーニングと処理</li>
        <li>モデル構築</li>
      </list>
    </td>
    <td>
      <list>
        <li>数値アルゴリズムのJava数学ライブラリ</li>
        <li>オブジェクト指向の数値計算手法</li>
        <li>線形代数、最適化、統計、微積分などの演算</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://opennlp.apache.org/"><strong>Apache OpenNLP</strong></a>
    </td>
    <td>
      <list>
        <li>データのクリーニングと処理</li>
        <li>モデル構築</li>
      </list>
    </td>
    <td>
      <list>
        <li>自然言語テキスト処理のための機械学習ベースのツールキット</li>
        <li>トークン化、文分割、品詞タグ付けなどのタスク</li>
        <li>データモデリングとモデル検証のための組み込みツール</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/HanSolo/charts"><strong>Charts</strong></a>
    </td>
    <td>
      <list>
        <li>データの探索と可視化</li>
      </list>
    </td>
    <td>
      <list>
        <li>科学チャート向けの<a href="https://openjfx.io/">JavaFX</a>ライブラリ</li>
        <li>対数グラフ、ヒートマップ、力学モデルグラフ（force-directed graph）などの複雑なチャート</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://deeplearning4j.konduit.ai"><strong>DeepLearning4J</strong></a>
    </td>
    <td>
      <list>
        <li>モデル構築</li>
      </list>
    </td>
    <td>
      <list>
        <li>Java向けディープラーニングライブラリ</li>
        <li>モデルのインポートと再トレーニング（<a href="https://pytorch.org/">Pytorch</a>、<a href="https://www.tensorflow.org/">Tensorflow</a>、<a href="https://keras.io/">Keras</a>）</li>
        <li>JVMマイクロサービス環境、モバイルデバイス、IoT、<a href="https://spark.apache.org/">Apache Spark</a>へのデプロイ</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/TimefoldAI/"><strong>Timefold</strong></a>
    </td>
    <td>
      <list>
        <li>モデル構築</li>
      </list>
    </td>
    <td>
      <list>
        <li>最適化計画問題向けのソルバーユーティリティ</li>
        <li>オブジェクト指向プログラミングおよび関数型プログラミングに対応</li>
      </list>
    </td>
  </tr>
</table>