[//]: # (title: I/O ソースを使用した JSON のシリアライズ)
<primary-label ref="experimental-general"/>

Kotlin シリアライゼーションは、JVM ストリームや [`kotlinx-io`](https://github.com/Kotlin/kotlinx-io) または [Okio](https://square.github.io/okio/) の Source および Sink を操作するための API を提供しています。

これらの API を使用すると、中間の文字列を作成することなく、I/O ソースから直接 JSON をシリアライズおよびデシリアライズできます。
これらの API は UTF-8 エンコーディングを使用し、無効な JSON データに対しては `SerializationException` を、I/O 障害に対しては `IOException` をスローします。

I/O リソースを扱う際は、リソースリークを防ぐために適切にクローズすることが重要です。
これは `.use()` 関数を使用することで行え、操作が完了したときにリソースが自動的にクローズされます。

## JVM 出力ストリームへの JSON シリアライズ {id="serialize-json-to-jvm-output-streams"}

JVM の [`OutputStream`](https://docs.oracle.com/javase/8/docs/api/java/io/OutputStream.html) に JSON を直接シリアライズするには、[`.encodeToStream()`](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-json/kotlinx.serialization.json/encode-to-stream.html) 拡張関数を使用します:

```kotlin
// シリアライゼーションライブラリから宣言をインポート
import kotlinx.serialization.*
import kotlinx.serialization.json.*
import java.io.FileOutputStream

@Serializable
data class Project(val name: String, val stars: Int)

fun main() {
    val project = Project("kotlinx.serialization", 9000)
    
    // project.json ファイル用の OutputStream を作成
    FileOutputStream("project.json").use { output ->
        
        // project インスタンスを OutputStream にシリアライズ
        Json.encodeToStream(project, output)
    }
}
```

この例では、`Project` の JSON 表現が `project.json` ファイルにシリアライズされます。

## JVM 入力ストリームからの JSON デシリアライズ {id="deserialize-json-from-jvm-input-streams"}

JVM の [`InputStream`](https://docs.oracle.com/javase/8/docs/api/java/io/InputStream.html) から JSON を直接デシリアライズするには、[`.decodeFromStream()`](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-json/kotlinx.serialization.json/decode-from-stream.html) 拡張関数を使用します:

```kotlin
// シリアライゼーションライブラリから宣言をインポート
import kotlinx.serialization.*
import kotlinx.serialization.json.*
import java.io.FileInputStream

@Serializable
data class Project(val name: String, val stars: Int)

fun main() {
    // InputStream をオープン
    FileInputStream("project.json").use { input ->

        // InputStream の JSON コンテンツを Project インスタンスにデシリアライズ
        val project = Json.decodeFromStream<Project>(input)

        // デシリアライズされた Project インスタンスを出力
        println(project)
    }
}
```

この例では、入力ストリームの JSON コンテンツが単一の `Project` インスタンスにデシリアライズされます。

入力にトップレベルの JSON 配列として、あるいは空白で区切られた複数の JSON オブジェクトが含まれている場合は、[`.decodeToSequence()`](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-json/kotlinx.serialization.json/decode-to-sequence.html) を使用して要素を遅延処理（lazy processing）できます。
これにより、パースされた値を順次処理できるようになります。例えば以下のようになります:

```kotlin
// シリアライゼーションライブラリから宣言をインポート
import kotlinx.serialization.*
import kotlinx.serialization.json.*
import java.io.FileInputStream

@Serializable
data class Project(val name: String, val stars: Int)

fun main() {
    // Project オブジェクトの JSON 配列を含む projects.json ファイル用の InputStream をオープン
    FileInputStream("projects.json").use { input ->

        // InputStream から各 Project を遅延デシリアライズ
        val projects = Json.decodeToSequence<Project>(input)

        // 要素を 1 つずつ処理
        for (project in projects) {
            println(project)
        }
    }
}
```

> `.decodeToSequence()` によって返されるシーケンスは、基盤となるストリームに関連付けられているため、1 回しか反復処理（iterate）できません。
> 
> シーケンスが完全に評価される前に基盤となるストリームがクローズされた場合、シーケンスへのアクセスによって例外が発生することがあります。
> 
{style="note"}

## kotlinx-io と Okio による JSON シリアライゼーション {id="json-serialization-with-kotlinx-io-and-okio"}

JVM ストリームに加えて、[`kotlinx-io`](https://github.com/Kotlin/kotlinx-io) ライブラリ（現在は [Alpha](components-stability.md#stability-levels-explained)）の `kotlinx.io.Sink` や `kotlinx.io.Source`、[Okio](https://square.github.io/okio/) ライブラリの `okio.BufferedSink` や `okio.BufferedSource` などの I/O 型を使用して JSON を扱うこともできます。

以下の `Json` 拡張関数を使用することで、これらの I/O 型を介して JSON を直接読み書きできます:

* [`.encodeToSink()`](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-json-io/kotlinx.serialization.json.io/encode-to-sink.html) および [`.encodeToBufferedSink()`](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-json-okio/kotlinx.serialization.json.okio/encode-to-buffered-sink.html): `kotlinx.io.Sink` または `okio.BufferedSink` に JSON を書き込みます。
* [`.decodeFromSource()`](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-json-io/kotlinx.serialization.json.io/decode-from-source.html) および [`.decodeFromBufferedSource()`](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-json-okio/kotlinx.serialization.json.okio/decode-from-buffered-source.html): `kotlinx.io.Source` または `okio.BufferedSource` から単一の JSON 値を読み込みます。
* [`.decodeSourceToSequence()`](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-json-io/kotlinx.serialization.json.io/decode-source-to-sequence.html) および [`.decodeBufferedSourceToSequence()`](https://kotlinlang.org/api/kotlinx.serialization/kotlinx-serialization-json-okio/kotlinx.serialization.json.okio/decode-buffered-source-to-sequence.html): 複数の JSON 値を `Sequence<T>` として遅延デコードします。

次のセクションでは、これらの API で `kotlinx-io` の型を使用する例を紹介します。  
Okio の型も、対応する `okio.BufferedSink` および `okio.BufferedSource` API を使用して同様に扱うことができます。

### kotlinx-io と Okio の依存関係を追加する {id="add-dependencies-for-kotlinx-io-and-okio"}

`kotlinx-io` または Okio の型で拡張関数を使用するには、対応する依存関係を追加します:

#### `kotlinx-io` の依存関係を追加する {id="add-dependencies-for-kotlinx-io"}

<tabs group="build-script">
<tab title="Gradle" group-key="gradle">

```kotlin
// build.gradle(.kts)
dependencies {
    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json-io:%serializationVersion%")
    implementation("org.jetbrains.kotlinx:kotlinx-io-core:%kotlinxIoVersion%")
}
```

</tab>

<tab title="Maven" group-key="maven">

```xml
<!-- pom.xml -->
<dependencies>
    <dependency>
        <groupId>org.jetbrains.kotlinx</groupId>
        <artifactId>kotlinx-serialization-json-io</artifactId>
        <version>%serializationVersion%</version>
    </dependency>
    <dependency>
        <groupId>org.jetbrains.kotlinx</groupId>
        <artifactId>kotlinx-io-core</artifactId>
        <version>%kotlinxIoVersion%</version>
    </dependency>
</dependencies>
```
</tab>
</tabs>

#### Okio の依存関係を追加する {id="add-dependencies-for-okio"}

<tabs group="build-script">

<tab title="Gradle" group-key="gradle">

```kotlin
// build.gradle(.kts)
dependencies {
    implementation("org.jetbrains.kotlinx:kotlinx-serialization-json-okio:%serializationVersion%")
    implementation("com.squareup.okio:okio:%okioVersion%")
}
```

</tab>

<tab title="Maven" group-key="maven">

```xml
<!-- pom.xml -->
<dependencies>
    <dependency>
        <groupId>org.jetbrains.kotlinx</groupId>
        <artifactId>kotlinx-serialization-json-okio</artifactId>
        <version>%serializationVersion%</version>
    </dependency>
    <dependency>
        <groupId>com.squareup.okio</groupId>
        <artifactId>okio</artifactId>
        <version>%okioVersion%</version>
    </dependency>
</dependencies>
```

</tab>
</tabs>

### Sink への JSON シリアライズ {id="serialize-json-to-sinks"}

JSON を `Sink` にシリアライズするには、`.encodeToSink()` 関数を使用します:

```kotlin
// シリアライゼーションライブラリから宣言をインポート
import kotlinx.serialization.*
import kotlinx.serialization.json.*

// kotlinx-io の型および JSON I/O サポートの宣言をインポート
import kotlinx.serialization.json.io.*
import kotlinx.io.*
import kotlinx.io.files.*

@Serializable
data class Project(val name: String, val stars: Int)

@OptIn(ExperimentalSerializationApi::class)
fun main() {
    val project = Project("kotlinx.serialization", 9000)

    // project.json ファイル用の Sink を作成
    val path = Path("project.json")
    SystemFileSystem.sink(path).buffered().use { sink: Sink ->

        // Project インスタンスを直接 Sink にシリアライズ
        Json.encodeToSink(project, sink)
    }
}
```

### Source からの JSON デシリアライズ {id="deserialize-json-from-sources"}

JSON を `Source` からデシリアライズするには、`.decodeFromSource()` 関数を使用します:

```kotlin
// シリアライゼーションライブラリから宣言をインポート
import kotlinx.serialization.*
import kotlinx.serialization.json.*

// kotlinx-io の型および JSON I/O サポートの宣言をインポート
import kotlinx.serialization.json.io.*
import kotlinx.io.*
import kotlinx.io.files.*

@Serializable
data class Project(val name: String, val stars: Int)

@OptIn(ExperimentalSerializationApi::class)
fun main() {
    // project.json ファイル用の Source をオープン
    val path = Path("project.json")
    SystemFileSystem.source(path).buffered().use { source: Source ->

        // Project インスタンスを Source から直接デシリアライズ
        val project = Json.decodeFromSource<Project>(source)

        println(project)
    }
}
```

入力に巨大な JSON 配列や複数のトップレベル JSON オブジェクトが含まれている場合は、`.decodeSourceToSequence()` 関数を使用して `Source` を遅延デコードされる `Sequence<T>` に変換できます。

```kotlin
// シリアライゼーションライブラリから宣言をインポート
import kotlinx.serialization.*
import kotlinx.serialization.json.*

// kotlinx-io の型および JSON I/O サポートの宣言をインポート
import kotlinx.serialization.json.io.*
import kotlinx.io.*
import kotlinx.io.files.*

@Serializable
data class Project(val name: String, val stars: Int)

@OptIn(ExperimentalSerializationApi::class)
fun main() {
    // 複数の JSON オブジェクトを含む projects.json ファイル用の Source をオープン
    val path = Path("projects.json")
    SystemFileSystem.source(path).buffered().use { source: Source ->

        // Source から読み込まれるたびに各 Project を遅延デシリアライズ
        val projects: Sequence<Project> = Json.decodeSourceToSequence(source)

        for (project in projects) {
            println(project)
        }
    }
}
```

> `.decodeSourceToSequence()` によって返されるシーケンスは、基盤となる `Source` に関連付けられているため、1 回しか反復処理できません。
> 
> シーケンスが完全に評価される前に基盤となる Source がクローズされた場合、シーケンスへのアクセスによって例外が発生することがあります。
> 
{style="note"}

## 次のステップ {id="what-s-next"}

* シリアライズおよびデシリアライズのさまざまなユースケースに対応するための [Json インスタンスのカスタマイズ](serialization-json-configuration.md) について学ぶ。
* パースまたはシリアライズされる前の JSON データを操作および処理するための [高度な JSON 要素の取り扱い](serialization-json-elements.md) を調べる。
* データをより詳細に制御するための [シリアライズおよびデシリアライズ中の JSON 変換](serialization-transform-json.md) について確認する。