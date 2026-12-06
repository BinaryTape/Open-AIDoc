[//]: # (title: Lombokコンパイラプラグイン)
<primary-label ref="alpha"/>

Kotlin Lombokコンパイラプラグインを使用すると、同一のJava/Kotlin混在モジュール内で、KotlinコードからJavaのLombok宣言を生成および使用できるようになります。Javaコードに加えて、このプラグインはKotlinクラスに適用されたサポート対象のアノテーションも処理します。

Kotlin Lombokコンパイラプラグインは[Lombok](https://projectlombok.org/)ライブラリを置き換えるものではありませんが、混在するJava/KotlinプロジェクトでLombokが動作するのを支援します。このプラグインを使用する場合でも、通常通り[Lombokライブラリを設定](#configure-lombok)する必要があります。

## サポートされているアノテーション {id="supported-annotations"}

JavaとKotlinでサポートされているアノテーションのセットは異なります:

| Java                                                                     | Kotlin                                                                               |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `@EqualsAndHashCode`                                                     | [`@EqualsAndHashCode`](#equals-and-hash-codes)                                       |
| `@ToString`                                                              | [`@ToString`](#string-representations)                                               |
| `@NoArgsConstructor`, `@RequiredArgsConstructor`, `@AllArgsConstructor`  | [`@NoArgsConstructor`](#constructors)                                                |
| `@Slf4j`, `@Log`, and other annotations from the `lombok.extern` package | [`@Slf4j`, `@Log`, and other annotations from the `lombok.extern` package](#loggers) |
| `@Data`                                                                  | `@Data`                                                                              |
| `@Getter`, `@Setter`                                                     |                                                                                      |
| `@Builder`, `@SuperBuilder`                                              |                                                                                      |
| `@Accessors` from the `lombok.experimental` package                      |                                                                                      |
| `@With`                                                                  |                                                                                      |
| `@Value`                                                                 |                                                                                      |

プラグインがJavaクラスでのみサポートしているアノテーションをKotlinクラスに適用した場合、コンパイラは警告を出力し、プラグインはそのアノテーションに対する宣言を生成しません。

## プラグインの適用 {id="apply-the-plugin"}

Lombokアノテーションを含むソースがあるすべてのモジュールにプラグインを適用します。生成された宣言を呼び出すだけのモジュールにはプラグインは不要です。これらの宣言はすでにそのモジュールのコンパイル済みクラス内に存在しているためです。

### Gradle {id="gradle"}

`build.gradle(.kts)` ファイルで `kotlin-plugin-lombok` Gradleプラグインを適用します:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    kotlin("plugin.lombok") version "%kotlinVersion%"
    id("io.freefair.lombok") version "%lombokVersion%"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    id 'org.jetbrains.kotlin.plugin.lombok' version '%kotlinVersion%'
    id 'io.freefair.lombok' version '%lombokVersion%'
}
```

</tab>
</tabs>

[Lombokコンパイラプラグインの使用例を含むテストプロジェクト](https://github.com/kotlin-hands-on/kotlin-lombok-examples/tree/master/kotlin_lombok_gradle/nokapt)を参照してください。

[Lombok設定ファイル](#configure-lombok) `lombok.config` を使用する場合は、プラグインが見つけられるように `build.gradle(.kts)` ファイルでそのファイルのパスを設定します。パスはモジュールのディレクトリからの相対パスである必要があります:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
kotlinLombok {
    lombokConfigurationFile(file("lombok.config"))
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
kotlinLombok {
    lombokConfigurationFile file("lombok.config")
}
```

</tab>
</tabs>

[Lombokコンパイラプラグインと `lombok.config` の使用例を含むテストプロジェクト](https://github.com/kotlin-hands-on/kotlin-lombok-examples/tree/master/kotlin_lombok_gradle/withconfig)を参照してください。

### Maven {id="maven"}

Lombokコンパイラプラグインを使用するには、`compilerPlugins` セクションにプラグイン `lombok` を追加し、`dependencies` セクションに依存関係 `kotlin-maven-lombok` を追加します。

[Lombok設定ファイル](#configure-lombok) `lombok.config` を使用する場合は、`pom.xml` ファイルの `pluginOptions` でプラグインにそのパスを指定します:

```xml
<plugin>
    <groupId>org.jetbrains.kotlin</groupId>
    <artifactId>kotlin-maven-plugin</artifactId>
    <version>${kotlin.version}</version>
    <configuration>
        <compilerPlugins>
            <plugin>lombok</plugin>
        </compilerPlugins>
        <pluginOptions>
            <option>lombok:config=${project.basedir}/lombok.config</option>
        </pluginOptions>
    </configuration>
    <dependencies>
        <dependency>
            <groupId>org.jetbrains.kotlin</groupId>
            <artifactId>kotlin-maven-lombok</artifactId>
            <version>${kotlin.version}</version>
        </dependency>
        <dependency>
            <groupId>org.projectlombok</groupId>
            <artifactId>lombok</artifactId>
            <version>1.18.42</version>
            <scope>provided</scope>
        </dependency>
    </dependencies>
</plugin>
```

[Lombokコンパイラプラグインと `lombok.config` の使用例を含むテストプロジェクト](https://github.com/kotlin-hands-on/kotlin-lombok-examples/tree/master/kotlin_lombok_maven/nokapt)を参照してください。

### コマンドラインコンパイラ {id="command-line-compiler"}

LombokコンパイラプラグインのJARは、Kotlinコンパイラのバイナリ配布物に含まれています。`Xplugin` kotlincオプションを使用してJARファイルへのパスを指定することで、プラグインを組み込むことができます:

```bash
-Xplugin=$KOTLIN_HOME/lib/lombok-compiler-plugin.jar
```

[Lombok設定ファイル](#configure-lombok) `lombok.config` を使用する場合は、`<PATH_TO_CONFIG_FILE>` を `lombok.config` へのパスに置き換えてください:

```bash
# プラグインオプションの形式: "-P plugin:<plugin id>:<key>=<value>"
# オプションは複数回指定可能。

-P plugin:org.jetbrains.kotlin.lombok:config=<PATH_TO_CONFIG_FILE>
```

## Lombokの設定 {id="configure-lombok"}

プラグインは [`lombok.config` ファイル](https://projectlombok.org/features/configuration) を読み込み、LombokがJavaコード向けに生成した宣言をKotlinコードから利用できるようにするために使用します。このプラグインは、それらの宣言に影響を与える設定キーや、Lombokアノテーションの使用状況を報告するキーをサポートしています。

例えば、明示的な可視性修飾子のないすべてのフィールドを `private` にするには、`lombok.fieldDefaults.defaultPrivate` キーを `lombok.config` に追加します:

```none
lombok.fieldDefaults.defaultPrivate = true
```

このキーを設定すると、Lombokプラグインはすべてのフィールドに private な可視性を適用するため、Kotlinコードはフィールドに直接アクセスする代わりに生成されたアクセサを使用します:

```java
// MessageDto.java
@Getter
@Setter
public class MessageDto {
    int id = 0;
}
```

```kotlin
// Main.kt
fun main() {
    val message = MessageDto()

    // 生成されたセッターを呼び出す
    message.id = 123
}
```

## KotlinクラスでのLombokアノテーションの使用 {id="use-lombok-annotations-on-kotlin-classes"}

Javaの宣言だけでなく、プラグインはKotlinクラスに適用されたLombokアノテーションも処理し、それに対応する宣言を生成します。LombokはJavaではこれらの一部の宣言をstaticメンバーとして生成します。Kotlinにはstaticメンバーがないため、プラグインはアノテーションが付与されたクラスのコンパニオンオブジェクト内にそれらを生成します。

> アノテーションが付与されたクラスにすでに `Companion` という名前のネストされたクラスが含まれている場合、プラグインはコンパニオンオブジェクトを生成できません。この場合、コンパイラは警告を出力します。
> 
{style="note"}

### ロガー {id="loggers"}

Lombokプラグインは、`lombok.extern` パッケージの以下のロガーアノテーションをサポートしています:

* `@Slf4j`
* `@Log`
* `@CommonsLog`
* `@Flogger`
* `@JBossLog`
* `@Log4j`
* `@Log4j2`
* `@XSlf4j`

これらは、アノテーションが付与されたクラスのコンパニオンオブジェクト内にロガープロパティを生成します。プラグインは、コンパニオンオブジェクトではなくアノテーションが付与されたクラスに基づいてロガーに名前を付けます:

```kotlin
import lombok.extern.slf4j.Slf4j

@Slf4j
class Message {
    fun send() {
        // Messageクラスにちなんで名付けられたロガーを使用する
        log.info("Sending a message")
    }
}
```

ロガーに別の名前を使用するには、アノテーションの `topic` 引数を設定します:

```kotlin
import lombok.extern.java.Log

@Log(topic = "messages")
class Message
```

ロガーアノテーションは、生成されるプロパティの可視性を定義する [`access` 引数](#access-levels) を受け入れます。

アノテーションが付与されたクラスに生成されたロガーと同じ名前のプロパティがある場合、コンパイラは警告を出力します。ロガーアノテーションをコンパニオンオブジェクトに適用することはできません。

プラグインは、生成されるプロパティを設定する [Lombok設定キー](#configure-lombok) もサポートしています:

* `lombok.log.fieldName` は、生成されるプロパティの名前を設定します。
* `lombok.log.fieldIsStatic` は、プラグインがプロパティをどこに生成するかを定義します。デフォルト値の `true` ではプロパティはアノテーションが付与されたクラスのコンパニオンオブジェクトに属し、`false` の場合はクラス自体のプロパティになります。

### コンストラクタ {id="constructors"}

`@NoArgsConstructor` アノテーションは、アノテーションが付与されたクラスに対してパラメータなしのコンストラクタを生成します。`staticName` 引数を設定すると、プラグインはその名前を持つファクトリ関数もコンパニオンオブジェクト内に生成します:

```kotlin
import lombok.NoArgsConstructor

@NoArgsConstructor(force = true)
class Message(val id: Int, val text: String)

@NoArgsConstructor(staticName = "make", force = true)
class Note(val id: Int, val text: String)

fun main() {
    // 生成されたコンストラクタを呼び出す
    val message = Message()

    // 生成されたファクトリ関数を呼び出す
    val note = Note.make()
}
```

`force = true` 引数を指定すると、生成されたコンストラクタがプロパティに値を設定しないままにできます。プラグインはそれらにデフォルトのJVM値、すなわち数値には `0`、`Boolean` には `false`、参照型には `null` を代入します。プロパティ初期化子や `init` ブロックは実行されないため、コンストラクタの復帰後に非null（non-nullable）型のプロパティが `null` を保持する可能性があります:

```kotlin
import lombok.NoArgsConstructor

@NoArgsConstructor(force = true)
class Message(val id: Int, val text: String) {
    init {
        println("Creating a message")
    }
}

fun main() {
    // 何も出力されない: initブロックは実行されない
    val message = Message()

    println(message.id)
    // 0
}
```

`@NoArgsConstructor` アノテーションは、生成されるコンストラクタの可視性を定義する [`access` 引数](#access-levels) も受け入れます。

次のようなケースでは `@NoArgsConstructor` を適用できません:

* インターフェース上。アノテーションには何の効果もありません。プラグインは何も生成せず、コンパイラは警告を出力します。
* valueクラスやインナークラス上。コンパイラはエラーを出力します。
* パラメータなしのコンストラクタがすでに宣言されているクラス上。同様に、`staticName` で指定された名前がクラス内またはそのコンパニオンオブジェクト内の関数と競合する場合。
* スーパークラスにパラメータなしのコンストラクタが存在しないクラス上。コンパイラはエラーを出力します。

プラグインは、プロジェクト内でコンストラクタアノテーションがどこで使用されているかを追跡する [Lombok設定キー](#configure-lombok) もサポートしています:

* `lombok.noArgsConstructor.flagUsage`
* `lombok.anyConstructor.flagUsage`

これらのキーを使用すると、コンパイラはキーの値に応じて、対応するアノテーションが使用されるたびに警告またはエラーを出力します。

### 文字列表現 {id="string-representations"}

`@ToString` アノテーションは、アノテーションが付与されたクラスの名前とともに、そのプロパティの名前と値を返す `toString()` 関数を生成します:

```kotlin
import lombok.ToString

@ToString
class Message(val id: Int, val text: String)

fun main() {
    println(Message(1, "Hello"))
    // Message(id=1, text=Hello)
}
```

生成された関数はバッキングフィールド（backing field）を持つプロパティのみを使用するため、カスタムゲッターのみを持つプロパティはスキップされます。

JavaのLombokと同様に、生成された関数は配列型のプロパティをネストされた配列も含めて内容ごとに（content）出力します:

```kotlin
import lombok.ToString

@ToString
class Message(val tags: Array<String>)

fun main() {
    println(Message(arrayOf("news", "sports")))
    // Message(tags=[news, sports])
}
```

生成された関数で使用するプロパティを選択するには、それらに `@ToString.Include` または `@ToString.Exclude` アノテーションを付与します:

```kotlin
import lombok.ToString

@ToString
class Message(val id: Int, @ToString.Exclude val text: String)

fun main() {
    println(Message(1, "Hello"))
    // Message(id=1)
}
```

生成された関数は、JavaのLombokと同様に、名前が `$` で始まるプロパティもスキップします。そのようなプロパティを含めるには:

* それらに `@ToString.Include` アノテーションを付与します。
* アノテーションの `onlyExplicitlyIncluded` 引数を `true` に設定して、`@ToString.Include` が付与されたプロパティのみを使用するようにします。

これらのケースでは、`@ToString.Exclude` アノテーションは冗長となり、コンパイラは警告を出力します。

スーパークラスが `toString()` を `final` として宣言しているクラスには `@ToString` を適用できません。この場合、コンパイラはエラーを出力します。

### 等価性とハッシュコード {id="equals-and-hash-codes"}

`@EqualsAndHashCode` でアノテーションされたクラスに対してプラグインが生成する `hashCode()` 関数は、JavaのLombokと同じアルゴリズムに従います。`null` 値を持つプロパティは結果のハッシュコードに専用の定数を寄与させるため、`null` プロパティを持つインスタンスは、プロパティのハッシュコードが `0` であるインスタンス（例えば、値が `0` の `Int` や空文字列など）とハッシュコードを共有しません:

```kotlin
import lombok.EqualsAndHashCode

@EqualsAndHashCode
class Message(val id: Int?)

fun main() {
    val withoutId = Message(null)
    val withZeroId = Message(0)

    println(withoutId == withZeroId) // false
    println(withoutId.hashCode() == withZeroId.hashCode()) // false
}
```

生成された関数は、JavaのLombokと同様に、配列型のプロパティを内容で比較します。これにより、`equals()` 関数が配列を参照でのみ比較するデータクラスにおいて、`@EqualsAndHashCode` は有用になります:

```kotlin
import lombok.EqualsAndHashCode

@EqualsAndHashCode
data class Message(val tags: Array<String>)

fun main() {
    println(Message(arrayOf("news")) == Message(arrayOf("news"))) // true
}
```

JavaのLombokと同様に、プラグインはサブクラスが拡張できるクラス、またはすでにスーパータイプを持つ、`@EqualsAndHashCode` でアノテーションされたすべてのクラスに対して、`equals()` および `hashCode()` と並んで `canEqual()` 関数を生成します:

* `open`、`abstract`、および `sealed` クラス。
* `Any` 以外のスーパータイプを持つクラス。

生成された `equals()` 関数はもう一方のインスタンスの `canEqual()` を呼び出すため、スーパークラスは自身を受け入れないサブクラスを受け入れることはなく、双方向で比較しても同じ結果が得られます:

```kotlin
import lombok.EqualsAndHashCode

@EqualsAndHashCode
open class Message(val id: Int)

@EqualsAndHashCode(callSuper = true)
class TextMessage(id: Int, val text: String) : Message(id)

fun main() {
    val message = Message(1)
    val textMessage = TextMessage(1, "Hello")

    println(message == textMessage) // false
    println(textMessage == message) // false
}
```

`callSuper = true` 引数を指定すると、生成された関数がスーパークラスを考慮するようになります。`Any` 以外のスーパータイプを持つクラスにアノテーションを付与し、`callSuper` を明示的に設定しない場合、コンパイラは警告を出力します。そのようなスーパータイプを持たないクラスでは、呼び出すものがないため `callSuper = true` はエラーになります。

生成された関数で使用するプロパティを選択するには、それらに `@EqualsAndHashCode.Include` または `@EqualsAndHashCode.Exclude` アノテーションを付与します。JavaのLombokと同様に、生成された関数は名前が `$` で始まるプロパティをスキップします。そのようなプロパティを使用するには:

* それらに `@EqualsAndHashCode.Include` を付与します。
* アノテーションの `onlyExplicitlyIncluded` 引数を `true` に設定して、`@EqualsAndHashCode.Include` が付与されたプロパティのみを使用するようにします。

そのような場合、`@EqualsAndHashCode.Exclude` アノテーションは冗長となり、コンパイラは警告を出力します。

次のようなケースでは `@EqualsAndHashCode` を適用できません:

* enumクラス上。`java.lang.Enum` が `equals()` と `hashCode()` を `final` として宣言しているためです。アノテーションには何の効果もありません。プラグインは何も生成せず、コンパイラは警告を出力します。
* スーパークラスが `equals()` または `hashCode()` を `final` として宣言しているクラス上。コンパイラはエラーを出力します。
* 名前付きオブジェクトまたはコンパニオンオブジェクト上（インスタンスが1つしかないため）。アノテーションには何の効果もありません。プラグインは何も生成せず、コンパイラは警告を出力します。

> `@EqualsAndHashCode` でアノテーションされたクラスがすでに `equals()` または `hashCode()` を宣言している場合、コンパイラはエラーを出力し、どちらの関数も生成しません。JavaのLombokでは同じケースで警告を出力します。
>
> これらの関数を独自に記述する場合は、クラスからアノテーションを削除してください。
> 
{style="note"}

### アクセスレベル {id="access-levels"}

`@Log` や `@NoArgsConstructor` などのLombokアノテーションは、生成される宣言の可視性を定義するアクセスレベルを受け入れます。Kotlinクラスでは、プラグインは `AccessLevel.PROTECTED` をKotlinの `protected` 可視性にマッピングするため、生成された宣言はアノテーションが付与されたクラスおよびそのサブクラスの内部でのみ参照可能になります:

```kotlin
import lombok.AccessLevel
import lombok.extern.java.Log

@Log(access = AccessLevel.PROTECTED)
open class Message {
    fun send() {
        // クラス内部でロガーを使用する
        log.info("Sending a message")
    }
}

fun main() {
    // エラー: ロガーはprotectedであり、ここでは参照できない
    Message.log.info("Sending a message")
}
```

Javaでは、`AccessLevel.PROTECTED` は同一パッケージからのアクセスも許可します。プラグインはJavaクラス用に生成された宣言に対してこの挙動を維持します。

Kotlinにはパッケージプライベート（package-private）の可視性がないため、Kotlinクラスでは `AccessLevel.MODULE` および `AccessLevel.PACKAGE` はサポートされていません。これらを使用すると、コンパイラは `UNSUPPORTED_ACCESS_LEVEL` エラーを出力します。

### 複数のアノテーション {id="multiple-annotations"}

同一のKotlinクラスに複数のLombokアノテーションを適用できます。これには、それぞれがコンパニオンオブジェクトに宣言を追加するアノテーションも含まれます:

```kotlin
import lombok.AccessLevel
import lombok.NoArgsConstructor
import lombok.extern.java.Log

@Log(access = AccessLevel.PUBLIC)
@NoArgsConstructor(staticName = "make", force = true)
class Message(val id: Int, val text: String)

fun main() {
    // @Logによって生成されたロガーを使用する
    Message.log.info("Creating a message")

    // @NoArgsConstructorによって生成されたファクトリメソッドを使用する
    val message = Message.make()

    println(message.id) // 0
}
```

この例では、`@Log` と `@NoArgsConstructor` の両方が `Message` クラスのコンパニオンオブジェクト内に宣言を生成し、プラグインは両方を含む単一のコンパニオンオブジェクトを生成します。

## kaptとの併用 {id="using-with-kapt"}

デフォルトでは、[kapt](kapt.md) コンパイラプラグインはすべてのアノテーションプロセッサを実行し、javacによるアノテーション処理を無効化します。[Lombok](https://projectlombok.org/) をkaptと一緒に実行するには、javacのアノテーションプロセッサが動作し続けるようにkaptを設定してください。

Gradleを使用している場合は、`build.gradle(.kts)` ファイルにオプションを追加します:

```groovy
kapt {
    keepJavacAnnotationProcessors = true
}
```

Mavenでは、以下の設定を使用してJavaのコンパイラでLombokを実行します:

```xml
<plugin>
    <groupId>org.apache.maven.plugins</groupId>
    <artifactId>maven-compiler-plugin</artifactId>
    <version>3.5.1</version>
    <configuration>
        <source>1.8</source>
        <target>1.8</target>
        <annotationProcessorPaths>
            <annotationProcessorPath>
                <groupId>org.projectlombok</groupId>
                <artifactId>lombok</artifactId>
                <version>${lombok.version}</version>
            </annotationProcessorPath>
        </annotationProcessorPaths>
    </configuration>
</plugin>    
```

アノテーションプロセッサがLombokによって生成されたコードに依存していない場合、Lombokコンパイラプラグインは [kapt](kapt.md) と正しく連携して動作します。

kaptとLombokコンパイラプラグインの使用例については、テストプロジェクトを確認してください:

* [Gradle](https://github.com/JetBrains/kotlin/tree/master/libraries/tools/kotlin-gradle-plugin-integration-tests/src/test/resources/testProject/lombokProject/yeskapt) を使用する場合。
* [Maven](https://github.com/kotlin-hands-on/kotlin-lombok-examples/tree/master/kotlin_lombok_maven/yeskapt) を使用する場合。

## 次のステップ {id="what-s-next"}

Lombokライブラリの設定に関する詳細については、[公式ドキュメント](https://projectlombok.org/features/configuration) を参照してください。