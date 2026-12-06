[//]: # (title: Lombok 編譯器外掛程式)
<primary-label ref="alpha"/>

Kotlin Lombok 編譯器外掛程式允許在同一個 Java/Kotlin 混合模組中，由 Kotlin 程式碼產生並使用 Java 的 Lombok 宣告。除了 Java 程式碼之外，該外掛程式還能處理套用至 Kotlin 類別且受支援的註解。

Kotlin Lombok 編譯器外掛程式無法取代 [Lombok](https://projectlombok.org/) 程式庫，但該外掛程式有助於讓它在 Java/Kotlin 混合專案中正常運作。使用此外掛程式時，您仍需要像往常一樣[設定 Lombok 程式庫](#configure-lombok)。

## 受支援的註解 {id="supported-annotations"}

Java 與 Kotlin 中支援的註解組合有所不同：

| Java                                                                     | Kotlin                                                                               |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| `@EqualsAndHashCode`                                                     | [`@EqualsAndHashCode`](#equals-and-hash-codes)                                       |
| `@ToString`                                                              | [`@ToString`](#string-representations)                                               |
| `@NoArgsConstructor`, `@RequiredArgsConstructor`, `@AllArgsConstructor`  | [`@NoArgsConstructor`](#constructors)                                                |
| 來自 `lombok.extern` 套件的 `@Slf4j`、`@Log` 與其他註解                  | [來自 `lombok.extern` 套件的 `@Slf4j`、`@Log` 與其他註解](#loggers)                 |
| `@Data`                                                                  | `@Data`                                                                              |
| `@Getter`, `@Setter`                                                     |                                                                                      |
| `@Builder`, `@SuperBuilder`                                              |                                                                                      |
| 來自 `lombok.experimental` 套件的 `@Accessors`                           |                                                                                      |
| `@With`                                                                  |                                                                                      |
| `@Value`                                                                 |                                                                                      |

如果您將外掛程式僅支援於 Java 類別上的註解套用到 Kotlin 類別，編譯器將回報警告，且外掛程式不會為其產生任何宣告。

## 套用外掛程式 {id="apply-the-plugin"}

請在每個包含帶有 Lombok 註解之原始碼的模組中套用此外掛程式。僅呼叫所產生宣告的模組不需要此外掛程式，因為這些宣告已經存在於該模組已編譯的類別中。

### Gradle {id="gradle"}

在 `build.gradle(.kts)` 檔案中套用 `kotlin-plugin-lombok` Gradle 外掛程式：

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

請參閱此[展示 Lombok 編譯器外掛程式實際使用範例的測試專案](https://github.com/kotlin-hands-on/kotlin-lombok-examples/tree/master/kotlin_lombok_gradle/nokapt)。

如果您使用 [Lombok 設定檔](#configure-lombok) `lombok.config`，請在 `build.gradle(.kts)` 檔案中設定該檔案的路徑，以便外掛程式能夠找到它。該路徑必須相對於模組目錄：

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

請參閱此[展示 Lombok 編譯器外掛程式與 `lombok.config` 實際使用範例的測試專案](https://github.com/kotlin-hands-on/kotlin-lombok-examples/tree/master/kotlin_lombok_gradle/withconfig)。

### Maven {id="maven"}

若要使用 Lombok 編譯器外掛程式，請將外掛程式 `lombok` 加入到 `compilerPlugins` 區塊，並將相依項 `kotlin-maven-lombok` 加入到 `dependencies` 區塊。

如果您使用 [Lombok 設定檔](#configure-lombok) `lombok.config`，請在 `pom.xml` 檔案的 `pluginOptions` 中為外掛程式提供其路徑：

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

請參閱此[展示 Lombok 編譯器外掛程式與 `lombok.config` 實際使用範例的測試專案](https://github.com/kotlin-hands-on/kotlin-lombok-examples/tree/master/kotlin_lombok_maven/nokapt)。

### 命令列編譯器 {id="command-line-compiler"}

Lombok 編譯器外掛程式的 JAR 檔可在 Kotlin 編譯器的二進制發行套件中取得。您可以透過 `kotlinc` 的 `Xplugin` 選項提供其 JAR 檔路徑來掛載外掛程式：

```bash
-Xplugin=$KOTLIN_HOME/lib/lombok-compiler-plugin.jar
```

如果您使用 [Lombok 設定檔](#configure-lombok) `lombok.config`，請將 `<PATH_TO_CONFIG_FILE>` 替換為您的 `lombok.config` 路徑：

```bash
# 外掛程式選項格式為："-P plugin:<plugin id>:<key>=<value>"。
# 選項可以重複。

-P plugin:org.jetbrains.kotlin.lombok:config=<PATH_TO_CONFIG_FILE>
```

## 設定 Lombok {id="configure-lombok"}

外掛程式會讀取 [`lombok.config` 檔案](https://projectlombok.org/features/configuration)，並利用它使 Lombok 為 Java 程式碼產生的宣告可供 Kotlin 程式碼使用。該外掛程式支援影響這些宣告的設定鍵，以及回報 Lombok 註解使用情況的設定鍵。

例如，將 `lombok.fieldDefaults.defaultPrivate` 鍵新增至 `lombok.config`，可將每個沒有明確可見性修飾詞的欄位設為 `private`：

```none
lombok.fieldDefaults.defaultPrivate = true
```

透過此鍵，Lombok 外掛程式會將 private 可見性套用至每個欄位，因此 Kotlin 程式碼會使用產生的存取子，而不是直接存取該欄位：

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

    // 呼叫產生的 setter
    message.id = 123
}
```

## 在 Kotlin 類別上使用 Lombok 註解 {id="use-lombok-annotations-on-kotlin-classes"}

除了 Java 宣告之外，該外掛程式還會處理您套用到 Kotlin 類別上的 Lombok 註解，並為其產生相應的宣告。Lombok 在 Java 中會將其中某些宣告產生為 static 成員。由於 Kotlin 沒有 static 成員，外掛程式會在被註解類別的 companion object 中產生它們。

> 如果被註解的類別已經包含名為 `Companion` 的巢狀類別，外掛程式將無法產生 companion object。在這種情況下，編譯器會回報警告。
> 
{style="note"}

### 記錄器 (Loggers) {id="loggers"}

Lombok 外掛程式支援來自 `lombok.extern` 套件的以下記錄器註解：

* `@Slf4j`
* `@Log`
* `@CommonsLog`
* `@Flogger`
* `@JBossLog`
* `@Log4j`
* `@Log4j2`
* `@XSlf4j`

它們會在被註解類別的 companion object 中產生一個記錄器屬性。外掛程式會以被註解的類別命名該記錄器，而不是以其 companion object 命名：

```kotlin
import lombok.extern.slf4j.Slf4j

@Slf4j
class Message {
    fun send() {
        // 使用以 Message 類別命名的記錄器
        log.info("Sending a message")
    }
}
```

若要為記錄器使用其他名稱，請設定註解的 `topic` 引數：

```kotlin
import lombok.extern.java.Log

@Log(topic = "messages")
class Message
```

記錄器註解接受定義所產生屬性可見性的 [`access` 引數](#access-levels)。

如果被註解的類別具有與產生的記錄器同名的屬性，編譯器將回報警告。您無法將記錄器註解套用至 companion object。

此外掛程式還支援用於設定所產生屬性的 [Lombok 設定鍵](#configure-lombok)：

* `lombok.log.fieldName` 設定所產生屬性的名稱。
* `lombok.log.fieldIsStatic` 定義外掛程式產生屬性的位置：在預設值 `true` 下，該屬性屬於被註解類別的 companion object；設定為 `false` 時，它將成為類別本身的屬性。

### 建構函式 {id="constructors"}

`@NoArgsConstructor` 註解會為被註解的類別產生一個無參數的建構函式。如果您設定了 `staticName` 引數，外掛程式還會在 companion object 中產生具有此名稱的工廠函式：

```kotlin
import lombok.NoArgsConstructor

@NoArgsConstructor(force = true)
class Message(val id: Int, val text: String)

@NoArgsConstructor(staticName = "make", force = true)
class Note(val id: Int, val text: String)

fun main() {
    // 呼叫產生的建構函式
    val message = Message()

    // 呼叫產生的工廠函式
    val note = Note.make()
}
```

`force = true` 引數允許產生的建構函式將屬性保留為未賦值狀態。外掛程式會為它們指派 JVM 預設值，即數值為 `0`、`Boolean` 為 `false`，參考型別為 `null`。屬性初始設定式與 `init` 區塊不會執行，因此具有不可為 null 型別的屬性在建構函式返回後可能會持有 `null`：

```kotlin
import lombok.NoArgsConstructor

@NoArgsConstructor(force = true)
class Message(val id: Int, val text: String) {
    init {
        println("Creating a message")
    }
}

fun main() {
    // 不會印出任何內容：init 區塊未執行
    val message = Message()

    println(message.id)
    // 0
}
```

`@NoArgsConstructor` 註解也接受定義所產生建構函式可見性的 [`access` 引數](#access-levels)。

在以下情況下，您無法套用 `@NoArgsConstructor`：

* 在介面上。該註解不會生效：外掛程式不產生任何內容，編譯器會回報警告。
* 在 value class 或內部類別 (inner class) 上。編譯器會回報錯誤。
* 在已宣告無參數建構函式的類別上。同樣地，若 `staticName` 中的名稱與類別或其 companion object 中的函式衝突時亦然。
* 在其基底類別沒有無參數建構函式的類別上。編譯器會回報錯誤。

此外掛程式還支援追蹤您專案中何處使用了建構函式註解的 [Lombok 設定鍵](#configure-lombok)：

* `lombok.noArgsConstructor.flagUsage`
* `lombok.anyConstructor.flagUsage`

透過這些鍵，編譯器會根據鍵值，針對對應註解的每次使用回報警告或錯誤。

### 字串表示法 {id="string-representations"}

`@ToString` 註解會產生一個 `toString()` 函式，該函式返回被註解類別的名稱及其屬性的名稱與值：

```kotlin
import lombok.ToString

@ToString
class Message(val id: Int, val text: String)

fun main() {
    println(Message(1, "Hello"))
    // Message(id=1, text=Hello)
}
```

產生的函式僅使用具有支援欄位的屬性，因此會跳過僅具有自訂 getter 的屬性。

就像 Java 中的 Lombok 一樣，產生的函式會依內容印出陣列型別的屬性，包含巢狀陣列：

```kotlin
import lombok.ToString

@ToString
class Message(val tags: Array<String>)

fun main() {
    println(Message(arrayOf("news", "sports")))
    // Message(tags=[news, sports])
}
```

若要選擇產生的函式所使用的屬性，請使用 `@ToString.Include` 或 `@ToString.Exclude` 標註它們：

```kotlin
import lombok.ToString

@ToString
class Message(val id: Int, @ToString.Exclude val text: String)

fun main() {
    println(Message(1, "Hello"))
    // Message(id=1)
}
```

產生的函式也會跳過名稱以 `$` 開頭的屬性，如同 Java 中的 Lombok。若要納入此類屬性：

* 使用 `@ToString.Include` 註解標記它們。
* 將註解的 `onlyExplicitlyIncluded` 引數設為 `true`，以僅使用帶有 `@ToString.Include` 的屬性。

在這些情況下，`@ToString.Exclude` 註解是多餘的，編譯器會回報警告。

您無法將 `@ToString` 套用至其基底類別將 `toString()` 宣告為 `final` 的類別。在這種情況下，編譯器會回報錯誤。

### Equals 與雜湊碼 {id="equals-and-hash-codes"}

外掛程式為標註了 `@EqualsAndHashCode` 的類別所產生的 `hashCode()` 函式遵循與 Java 中 Lombok 相同的演算法。具有 `null` 值的屬性會為產生的雜湊碼貢獻一個專用常數，因此具有 `null` 屬性的執行個體不會與屬性雜湊碼為 `0` 的執行個體（例如等於 `0` 的 `Int` 或空字串）共用相同的雜湊碼：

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

產生的函式會依內容比較陣列型別的屬性，正如 Java 中的 Lombok 所做的一樣。這使得 `@EqualsAndHashCode` 在資料類別 (data class) 上非常有用，因為資料類別的 `equals()` 函式僅依參照比較陣列：

```kotlin
import lombok.EqualsAndHashCode

@EqualsAndHashCode
data class Message(val tags: Array<String>)

fun main() {
    println(Message(arrayOf("news")) == Message(arrayOf("news"))) // true
}
```

如同 Java 中的 Lombok，外掛程式會為每個標有 `@EqualsAndHashCode` 且可被子類別繼承或已經有父型別的類別，在 `equals()` 與 `hashCode()` 旁產生一個 `canEqual()` 函式：

* `open`、`abstract` 與 `sealed` 類別。
* 具有除 `Any` 以外之父型別的類別。

產生的 `equals()` 函式會在另一個執行個體上呼叫 `canEqual()`，因此基底類別不會接受不認同它的子類別，並且雙向比較的結果是一致的：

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

`callSuper = true` 引數使產生的函式將基底類別納入考量。如果您標註了一個具有除 `Any` 以外之父型別的類別，且未明確設定 `callSuper`，編譯器將回報警告。在沒有此類父型別的類別上，`callSuper = true` 則會產生錯誤，因為沒有內容可以呼叫。

若要選擇產生的函式所使用的屬性，請使用 `@EqualsAndHashCode.Include` 或 `@EqualsAndHashCode.Exclude` 標註它們。如同 Java 中的 Lombok，產生的函式會跳過名稱以 `$` 開頭的屬性。若要使用此類屬性：

* 使用 `@EqualsAndHashCode.Include` 標記它們。
* 將註解的 `onlyExplicitlyIncluded` 引數設為 `true`，以僅使用帶有 `@EqualsAndHashCode.Include` 的屬性。

在這種情況下，`@EqualsAndHashCode.Exclude` 註解是多餘的，編譯器會回報警告。

在以下情況下，您無法套用 `@EqualsAndHashCode`：

* 在 enum 類別上，因為 `java.lang.Enum` 將 `equals()` 與 `hashCode()` 宣告為 `final`。該註解不會生效：外掛程式不產生任何內容，編譯器會回報警告。
* 在其基底類別將 `equals()` 或 `hashCode()` 宣告為 `final` 的類別上。編譯器會回報錯誤。
* 在具名物件或 companion object 上，因為它們只有單一執行個體。該註解不會生效：外掛程式不產生任何內容，編譯器會回報警告。

> 如果標註了 `@EqualsAndHashCode` 的類別已經宣告了 `equals()` 或 `hashCode()`，編譯器將回報錯誤且不產生這兩個函式。在相同情況下，Java 中的 Lombok 僅會回報警告。
>
> 若要自行編寫這些函式，請從類別中移除該註解。
> 
{style="note"}

### 存取層級 {id="access-levels"}

諸如 `@Log` 與 `@NoArgsConstructor` 等 Lombok 註解可接受定義所產生宣告之可見性的存取層級。在 Kotlin 類別上，外掛程式會將 `AccessLevel.PROTECTED` 對應至 Kotlin 的 `protected` 可見性，因此產生的宣告僅在被註解類別及其子類別內部可見：

```kotlin
import lombok.AccessLevel
import lombok.extern.java.Log

@Log(access = AccessLevel.PROTECTED)
open class Message {
    fun send() {
        // 在類別內部使用記錄器
        log.info("Sending a message")
    }
}

fun main() {
    // 錯誤：記錄器為 protected，在此處不可見
    Message.log.info("Sending a message")
}
```

在 Java 中，`AccessLevel.PROTECTED` 也允許來自同一個套件的存取。外掛程式會針對為 Java 類別產生的宣告保留此行為。

Kotlin 沒有套件私有 (package-private) 可見性，因此 Kotlin 類別不支援 `AccessLevel.MODULE` 與 `AccessLevel.PACKAGE`。如果您使用它們，編譯器會回報 `UNSUPPORTED_ACCESS_LEVEL` 錯誤。

### 多個註解 {id="multiple-annotations"}

您可以在同一個 Kotlin 類別上套用多個 Lombok 註解，包括各自向 companion object 提供宣告的註解：

```kotlin
import lombok.AccessLevel
import lombok.NoArgsConstructor
import lombok.extern.java.Log

@Log(access = AccessLevel.PUBLIC)
@NoArgsConstructor(staticName = "make", force = true)
class Message(val id: Int, val text: String)

fun main() {
    // 使用由 @Log 產生的記錄器
    Message.log.info("Creating a message")

    // 使用由 @NoArgsConstructor 產生的工廠方法
    val message = Message.make()

    println(message.id) // 0
}
```

在此範例中，`@Log` 與 `@NoArgsConstructor` 都會在 `Message` 類別的 companion object 中產生宣告，而外掛程式會產生一個包含這兩者的單一 companion object。

## 與 kapt 搭配使用 {id="using-with-kapt"}

預設情況下，[kapt](kapt.md) 編譯器外掛程式會執行所有註解處理器並停用 javac 的註解處理。若要讓 [Lombok](https://projectlombok.org/) 與 kapt 一同執行，請設定 kapt 以維持 javac 註解處理器的運作。

如果您使用 Gradle，請在 `build.gradle(.kts)` 檔案中新增此選項：

```groovy
kapt {
    keepJavacAnnotationProcessors = true
}
```

在 Maven 中，請使用以下設定以透過 Java 編譯器啟動 Lombok：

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

如果註解處理器不相依於 Lombok 產生的程式碼，Lombok 編譯器外掛程式即可與 [kapt](kapt.md) 正常協同運作。

瀏覽實際使用 kapt 與 Lombok 編譯器外掛程式的測試專案範例：

* 使用 [Gradle](https://github.com/JetBrains/kotlin/tree/master/libraries/tools/kotlin-gradle-plugin-integration-tests/src/test/resources/testProject/lombokProject/yeskapt)。
* 使用 [Maven](https://github.com/kotlin-hands-on/kotlin-lombok-examples/tree/master/kotlin_lombok_maven/yeskapt)。

## 後續步驟 {id="what-s-next"}

如需更多關於 Lombok 程式庫設定的資訊，請參閱[官方文件](https://projectlombok.org/features/configuration)。