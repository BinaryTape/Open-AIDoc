[//]: # (title: 데이터 분석을 위한 Kotlin 및 Java 라이브러리)

데이터 수집부터 모델 구축까지, Kotlin은 데이터 파이프라인의 다양한 작업을 원활하게 수행할 수 있도록 강력한 라이브러리를 제공합니다.

자체 라이브러리 외에도, Kotlin은 Java와 100% 상호 운용됩니다. 이러한 상호 운용성 덕분에 뛰어난 성능을 자랑하며 오랜 기간 검증된 전체 Java 라이브러리 생태계를 활용할 수 있습니다. 이러한 장점을 통해 Kotlin 데이터 프로젝트를 진행할 때 Kotlin 라이브러리와 Java 라이브러리를 모두 손쉽게 사용할 수 있습니다.

## Kotlin 라이브러리 {id="kotlin-libraries"}

### Kotlin DataFrame {id="kotlin-dataframe"}

[Kotlin DataFrame](https://kotlin.github.io/dataframe/home.html) 라이브러리를 사용하면 Kotlin 프로젝트에서 정형 데이터(structured data)를 다룰 수 있습니다. 데이터 생성 및 정제부터 심층 분석과 피처 엔지니어링(feature engineering)에 이르기까지, 이 라이브러리가 모두 지원합니다.

Kotlin DataFrame 라이브러리를 사용하면 다양한 파일 형식 및 데이터베이스를 다룰 수 있습니다.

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

Kotlin DataFrame을 사용하여 열 선택, 행 필터링 및 정렬, 값 변환, 계산된 열 추가, 데이터 그룹화 및 집계 작업을 수행할 수 있습니다. 변환 작업은 원본 데이터프레임을 보존하고 가능한 경우 기본 스토리지를 재사용하면서 새로운 데이터프레임을 반환합니다.

또한 Kotlin DataFrame은 Kotlin 컬렉션 및 데이터 클래스와 상호 운용되므로, 애플리케이션에서 이미 사용 중인 데이터를 바로 활용할 수 있습니다.

![Kotlin DataFrame](data-analysis-dataframe-example.png){width=700}

### Kandy {id="kandy"}

[Kandy](https://kotlin.github.io/kandy/welcome.html)는 막대 차트, 꺾은선 차트, 산점도(scatter plot) 및 기타 시각화를 위한 차트를 그릴 수 있는 강력하고 유연한 DSL을 제공하는 오픈 소스 Kotlin 라이브러리입니다. 하나의 플롯에 여러 레이어를 결합하고, 위치 및 색상과 같은 속성에 데이터를 매핑하며, 축, 범례, 제목, 툴팁을 커스터마이징할 수 있습니다.

이 라이브러리는 데이터를 시각화하기 위한 단순하고 관용적(idiomatic)이며, 가독성이 높고 타입 안전한(type-safe) 도구입니다. 또한 Kandy를 [Kotlin DataFrame](https://kotlin.github.io/dataframe/home.html)과 손쉽게 결합하여 동일한 Kotlin 워크플로 내에서 데이터를 준비하고 시각화할 수 있습니다.

![Kandy](data-analysis-kandy-example.png){width=700}

### Lets-Plot for Kotlin {id="lets-plot-for-kotlin"}

[Lets-Plot for Kotlin (LPK)](https://lets-plot.org/kotlin/get-started.html)은 [R의 ggplot2 라이브러리](https://ggplot2.tidyverse.org/)를 Kotlin으로 포팅한 멀티플랫폼 플로팅 라이브러리입니다. LPK는 기능이 풍부한 ggplot2 API를 Kotlin 생태계로 가져와, 정교한 데이터 시각화 기능이 필요한 과학자와 통계학자에게 적합합니다.

LPK는 [Kotlin/JS](js-overview.md), [JVM의 Swing](https://docs.oracle.com/javase/8/docs/technotes/guides/swing/), [JavaFX](https://openjfx.io/), [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/)을 포함한 다양한 플랫폼을 지원합니다. 또한 LPK는 [IntelliJ IDEA](https://www.jetbrains.com/idea/), [DataGrip](https://www.jetbrains.com/datagrip/), [DataSpell](https://www.jetbrains.com/dataspell/), [PyCharm](https://www.jetbrains.com/pycharm/)과 원활하게 연동됩니다.

### 기타 라이브러리 {id="other-libraries"}

<table>
  <tr>
    <td><strong>라이브러리</strong></td>
    <td><strong>용도</strong></td>
    <td><strong>주요 기능</strong></td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/jetbrains/kotlindl"><strong>KotlinDL</strong></a>
    </td>
    <td>
      <list>
        <li>모델 구축</li>
      </list>
    </td>
    <td>
      <list>
        <li>Kotlin으로 작성되었으며 <a href="https://keras.io/">Keras</a>에서 영감을 받은 딥러닝 API</li>
        <li>처음부터 딥러닝 모델을 학습시키거나 추론을 위해 기존 Keras 및 ONNX 모델 임포트</li>
        <li>사전 학습된 기존 모델을 작업에 맞게 조정하는 전이 학습(Transfer learning) 지원</li>
        <li><a href="https://developer.android.com/about">Android 플랫폼</a> 지원</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/Kotlin/multik"><strong>Multik</strong></a>
    </td>
    <td>
      <list>
        <li>데이터 정제 및 가공</li>
        <li>모델 구축</li>
      </list>
    </td>
    <td>
      <list>
        <li>다차원 배열에 대한 수학적 연산(선형대수, 통계, 산술 및 기타 계산)</li>
        <li>생성, 복사, 인덱싱, 슬라이싱 및 기타 배열 작업</li>
        <li>타입 및 차원 안전성, 교체 가능한 연산 엔진(JVM 또는 네이티브 코드로 실행)과 같은 장점을 지닌 Kotlin 관용적 라이브러리</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/mipt-npm/kmath"><strong>KMath</strong></a>
    </td>
    <td>
      <list>
        <li>데이터 정제 및 가공</li>
        <li>데이터 탐색 및 시각화</li>
        <li>모델 구축</li>
      </list>
    </td>
    <td>
      <list>
        <li><a href="https://kotlinlang.org/multiplatform/">Kotlin Multiplatform</a>(JVM, JS, Native, Wasm)에서 수학적 추상화를 다루기 위한 모듈형 라이브러리</li>
        <li>대수 구조, 수학 표현식, 히스토그램, 스트리밍 연산을 위한 API</li>
        <li><a href="https://github.com/eclipse/deeplearning4j/tree/master/nd4j">ND4J</a>, <a href="https://commons.apache.org/proper/commons-math/">Apache Commons Math</a>, <a href="https://github.com/Kotlin/multik">Multik</a> 등 기존 Java 및 Kotlin 라이브러리를 감싸는 상호 교체 가능한 래퍼(wrapper) 제공</li>
        <li>Python의 <a href="https://numpy.org/">NumPy</a>에서 영감을 받았으나 타입 안전성과 같은 추가 기능 제공</li>
      </list>
    </td>
  </tr>
</table>

## Java 라이브러리 {id="java-libraries"}

Kotlin은 Java와의 일급 상호 운용성을 제공하므로, Kotlin 코드에서 데이터 작업을 수행할 때 Java 라이브러리를 그대로 사용할 수 있습니다.
다음은 활용할 수 있는 라이브러리의 몇 가지 예시입니다.

<table>
  <tr>
    <td><strong>라이브러리</strong></td>
    <td><strong>용도</strong></td>
    <td><strong>주요 기능</strong></td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/jtablesaw/tablesaw"><strong>Tablesaw</strong></a>
    </td>
    <td>
      <list>
        <li>데이터 수집</li>
        <li>데이터 정제 및 가공</li>
        <li>데이터 탐색 및 시각화</li>
      </list>
    </td>
    <td>
      <list>
        <li>데이터 로드, 정제, 변환, 필터링 및 요약을 위한 도구</li>
        <li><a href="https://plotly.com/">Plot.ly</a>에서 영감을 받음</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://stanfordnlp.github.io/CoreNLP/"><strong>CoreNLP</strong></a>
    </td>
    <td>
      <list>
        <li>데이터 정제 및 가공</li>
      </list>
    </td>
    <td>
      <list>
        <li>자연어 처리 툴킷</li>
        <li>감성 분석, 인용문 귀속 등 텍스트에 대한 언어학적 주석(annotation) 제공</li>
        <li>8개 언어 지원</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/haifengl/smile"><strong>Smile</strong></a>
    </td>
    <td>
      <list>
        <li>데이터 정제 및 가공</li>
        <li>데이터 탐색 및 시각화</li>
        <li>모델 구축</li>
      </list>
    </td>
    <td>
      <list>
        <li>머신러닝 및 자연어 처리를 위해 바로 사용할 수 있는 알고리즘 제공</li>
        <li>선형대수, 그래프, 보간법(interpolation), 시각화 도구</li>
        <li>함수형 <a href="https://github.com/haifengl/smile/tree/master/kotlin">Kotlin API</a>, <a href="https://github.com/haifengl/smile/tree/master/scala">Scala API</a>, <a href="https://github.com/haifengl/smile/tree/master/clojure">Clojure API</a> 등 제공</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/eclipse/deeplearning4j/tree/master/nd4j"><strong>ND4J</strong></a>
    </td>
    <td>
      <list>
        <li>데이터 정제 및 가공</li>
        <li>모델 구축</li>
      </list>
    </td>
    <td>
      <list>
        <li>JVM용 행렬 수학 라이브러리</li>
        <li>500개 이상의 수학, 선형대수 및 딥러닝 연산 지원</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://commons.apache.org/proper/commons-math/"><strong>Apache Commons Math</strong></a>
    </td>
    <td>
      <list>
        <li>데이터 정제 및 가공</li>
        <li>모델 구축</li>
      </list>
    </td>
    <td>
      <list>
        <li>Java용 수학 및 통계 연산 라이브러리</li>
        <li>상관관계, 분포, 선형대수, 기하학 및 기타 연산</li>
        <li>머신러닝 모델</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://nm.dev/products/nmdev"><strong>NM Dev</strong></a>
    </td>
    <td>
      <list>
        <li>데이터 정제 및 가공</li>
        <li>모델 구축</li>
      </list>
    </td>
    <td>
      <list>
        <li>수치 알고리즘을 담은 Java 수학 라이브러리</li>
        <li>객체 지향적 수치해석 방법</li>
        <li>선형대수, 최적화, 통계, 미적분 및 기타 연산</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://opennlp.apache.org/"><strong>Apache OpenNLP</strong></a>
    </td>
    <td>
      <list>
        <li>데이터 정제 및 가공</li>
        <li>모델 구축</li>
      </list>
    </td>
    <td>
      <list>
        <li>자연어 텍스트 처리를 위한 머신러닝 기반 툴킷</li>
        <li>토큰화, 문장 분할, 품사 태깅 및 기타 작업 지원</li>
        <li>데이터 모델링 및 모델 검증을 위한 내장 도구 제공</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/HanSolo/charts"><strong>Charts</strong></a>
    </td>
    <td>
      <list>
        <li>데이터 탐색 및 시각화</li>
      </list>
    </td>
    <td>
      <list>
        <li>과학 차트 생성을 위한 <a href="https://openjfx.io/">JavaFX</a> 라이브러리</li>
        <li>로그 차트, 히트맵, 힘 기반 그래프(force-directed graph) 등 복잡한 차트 지원</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://deeplearning4j.konduit.ai"><strong>DeepLearning4J</strong></a>
    </td>
    <td>
      <list>
        <li>모델 구축</li>
      </list>
    </td>
    <td>
      <list>
        <li>Java용 딥러닝 라이브러리</li>
        <li>모델 임포트 및 재학습(<a href="https://pytorch.org/">PyTorch</a>, <a href="https://www.tensorflow.org/">TensorFlow</a>, <a href="https://keras.io/">Keras</a>)</li>
        <li>JVM 마이크로서비스 환경, 모바일 기기, IoT, <a href="https://spark.apache.org/">Apache Spark</a>에 배포 가능</li>
      </list>
    </td>
  </tr>
  <tr>
    <td>
      <a href="https://github.com/TimefoldAI/"><strong>Timefold</strong></a>
    </td>
    <td>
      <list>
        <li>모델 구축</li>
      </list>
    </td>
    <td>
      <list>
        <li>최적화 계획 문제를 해결하기 위한 솔버(solver) 유틸리티</li>
        <li>객체 지향 및 함수형 프로그래밍과 호환</li>
      </list>
    </td>
  </tr>
</table>