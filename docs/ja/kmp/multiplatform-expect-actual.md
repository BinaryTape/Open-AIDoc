[//]: # (title: expect宣言とactual宣言)

expect宣言とactual宣言を使用すると、Kotlin Multiplatformモジュールからプラットフォーム固有のAPIにアクセスできます。
共通コード内では、プラットフォームに依存しないAPIを提供できます。

> この記事では、expect宣言とactual宣言の言語メカニズムについて説明します。プラットフォーム固有のAPIを使用するさまざまな方法に関する一般的な推奨事項については、[プラットフォーム固有のAPIを使用する](multiplatform-connect-to-apis.md)を参照してください。
>
{style="tip"}

## expect宣言とactual宣言のルール {id="rules-for-expected-and-actual-declarations"}

expect宣言とactual宣言を定義するには、次のルールに従います。

1. 共通ソースセット（common source set）で、標準的なKotlinの構成要素を宣言します。これには、関数、プロパティ、クラス、インターフェース、列挙型（enum）、またはアノテーションを指定できます。
2. この構成要素に `expect` キーワードを付けます。これが *expect宣言（expected declaration）* です。これらの宣言は共通コード内で使用できますが、実装を含めることはできません。代わりに、プラットフォーム固有のコードがその実装を提供します。
3. 各プラットフォーム固有のソースセットで、同じパッケージ内に同じ構成要素を宣言し、`actual` キーワードを付けます。これが *actual宣言（actual declaration）* であり、通常はプラットフォーム固有のライブラリを使用した実装が含まれます。

特定のターゲット向けのコンパイル中に、コンパイラは検出した各 *actual* 宣言を、共通コード内の対応する *expect* 宣言と照合しようとします。コンパイラは以下を保証します。

* 共通ソースセット内のすべてのexpect宣言に対して、すべてのプラットフォーム固有ソースセットに対応するactual宣言が存在すること。
* expect宣言に実装が含まれていないこと。
* すべてのactual宣言が、対応するexpect宣言と同じパッケージ（例: `org.mygroup.myapp.MyType`）を共有していること。

異なるプラットフォーム向けの結果コードを生成する際、Kotlinコンパイラは互いに対応するexpect宣言とactual宣言をマージします。プラットフォームごとに、実際の実装を持つ1つの宣言を生成します。
共通コード内でexpect宣言を使用しているすべての箇所は、生成されたプラットフォームコード内で正しいactual宣言を呼び出します。

異なるターゲットプラットフォーム間で共有される中間ソースセット（intermediate source set）を使用する場合にも、actual宣言を宣言できます。
例えば、`iosArm64Main` と `iosSimulatorArm64Main` のプラットフォームソースセット間で共有される中間ソースセットとしての `iosMain` を考えてみましょう。通常、プラットフォームソースセットではなく `iosMain` のみがactual宣言を含みます。Kotlinコンパイラは、これらのactual宣言を使用して、対応するプラットフォーム向けの結果コードを生成します。

IDEは、以下のような一般的な問題の解決を支援します。

* 宣言の不足
* 実装が含まれているexpect宣言
* 宣言のシグネチャの不一致
* 異なるパッケージにある宣言

また、IDEを使用してexpect宣言からactual宣言へナビゲートすることもできます。ガターアイコンを選択してactual宣言を表示するか、[ショートカット](https://www.jetbrains.com/help/idea/navigating-through-the-source-code.html#go_to_implementation)を使用します。

![IDE navigation from expected to actual declarations](expect-actual-gutter.png){width=500}

## expect宣言とactual宣言を使用するさまざまなアプローチ {id="different-approaches-for-using-expected-and-actual-declarations"}

共通コード内でプラットフォームAPIを操作する方法を提供しながら、プラットフォームAPIへアクセスするという課題を解決するために、expect/actualメカニズムを使用するさまざまな選択肢を見ていきましょう。

ユーザーのログイン名と現在のプロセスIDを保持する `Identity` 型を実装する必要があるKotlin Multiplatformプロジェクトを考えてみます。このプロジェクトには、JVMおよびiOSなどのネイティブ環境でアプリケーションを動作させるための `commonMain`、`jvmMain`、`nativeMain` ソースセットがあります。

### expect関数とactual関数 {id="expected-and-actual-functions"}

共通ソースセットで宣言され、プラットフォームソースセットで異なる実装がなされる `Identity` 型とファクトリ関数 `buildIdentity()` を定義できます。

1. `commonMain` でシンプルな型を宣言し、ファクトリ関数をexpect宣言します。

   ```kotlin
   package identity

   class Identity(val userName: String, val processID: Long)
  
   expect fun buildIdentity(): Identity
   ```

2. `jvmMain` ソースセットで、標準のJavaライブラリを使用したソリューションを実装します。

   ```kotlin
   package identity
  
   import java.lang.System
   import java.lang.ProcessHandle

   actual fun buildIdentity() = Identity(
       System.getProperty("user.name") ?: "None",
       ProcessHandle.current().pid()
   )
   ```

3. `nativeMain` ソースセットで、ネイティブの依存関係を使用して [POSIX](https://en.wikipedia.org/wiki/POSIX) によるソリューションを実装します。

   ```kotlin
   package identity
  
   import kotlinx.cinterop.toKString
   import platform.posix.getlogin
   import platform.posix.getpid

   actual fun buildIdentity() = Identity(
       getlogin()?.toKString() ?: "None",
       getpid().toLong()
   )
   ```

  ここで、プラットフォーム関数はプラットフォーム固有の `Identity` インスタンスを返します。

> Kotlin 1.9.0以降、`getlogin()` および `getpid()` 関数の使用には `@OptIn` アノテーションが必要です。
>
{style="note"}

### インターフェースとexpect/actual関数 {id="interfaces-with-expected-and-actual-functions"}

ファクトリ関数が大きくなりすぎる場合は、共通の `Identity` インターフェースを使用し、異なるプラットフォームで異なる実装を行うことを検討してください。

`buildIdentity()` ファクトリ関数は `Identity` を返すべきですが、今回は共通インターフェースを実装したオブジェクトを返します。

1. `commonMain` で、`Identity` インターフェースと `buildIdentity()` ファクトリ関数を定義します。

   ```kotlin
   // commonMainソースセット内:
   expect fun buildIdentity(): Identity
   
   interface Identity {
       val userName: String
       val processID: Long
   }
   ```

2. expect宣言とactual宣言を追加で使用することなく、インターフェースのプラットフォーム固有の実装を作成します。

   ```kotlin
   // jvmMainソースセット内:
   actual fun buildIdentity(): Identity = JVMIdentity()

   class JVMIdentity(
       override val userName: String = System.getProperty("user.name") ?: "none",
       override val processID: Long = ProcessHandle.current().pid()
   ) : Identity
   ```

   ```kotlin
   // nativeMainソースセット内:
   actual fun buildIdentity(): Identity = NativeIdentity()
  
   class NativeIdentity(
       override val userName: String = getlogin()?.toKString() ?: "None",
       override val processID: Long = getpid().toLong()
   ) : Identity
   ```

これらのプラットフォーム関数は、プラットフォーム固有の `Identity` インスタンスを返し、これらは `JVMIdentity` および `NativeIdentity` プラットフォーム型として実装されています。

#### expectプロパティとactualプロパティ {id="expected-and-actual-properties"}

前の例を変更して、`Identity` を保持する `val` プロパティをexpect宣言することもできます。

このプロパティを `expect val` としてマークし、プラットフォームソースセットでactual化します。

```kotlin
// commonMainソースセット内:
expect val identity: Identity

interface Identity {
    val userName: String
    val processID: Long
}
```

```kotlin
// jvmMainソースセット内:
actual val identity: Identity = JVMIdentity()

class JVMIdentity(
    override val userName: String = System.getProperty("user.name") ?: "none",
    override val processID: Long = ProcessHandle.current().pid()
) : Identity
```

```kotlin
// nativeMainソースセット内:
actual val identity: Identity = NativeIdentity()

class NativeIdentity(
    override val userName: String = getlogin()?.toKString() ?: "None",
    override val processID: Long = getpid().toLong()
) : Identity
```

#### expectオブジェクトとactualオブジェクト {id="expected-and-actual-objects"}

各プラットフォームで `IdentityBuilder` がシングルトンであることが想定される場合、expectオブジェクトとして定義し、各プラットフォームでactual化できます。

```kotlin
// commonMainソースセット内:
expect object IdentityBuilder {
    fun build(): Identity
}

class Identity(
    val userName: String,
    val processID: Long
)
```

```kotlin
// jvmMainソースセット内:
actual object IdentityBuilder {
    actual fun build() = Identity(
        System.getProperty("user.name") ?: "none",
        ProcessHandle.current().pid()
    )
}
```

```kotlin
// nativeMainソースセット内:
actual object IdentityBuilder {
    actual fun build() = Identity(
        getlogin()?.toKString() ?: "None",
        getpid().toLong()
    )
}
```

#### 依存性の注入（DI）に関する推奨事項 {id="recommendations-on-dependency-injection"}

疎結合なアーキテクチャを作成するために、多くのKotlinプロジェクトでは依存性の注入（DI: Dependency Injection）フレームワークを採用しています。DIフレームワークを使用すると、現在の環境に基づいてコンポーネントに依存関係を注入できます。

例えば、テスト環境と本番環境、あるいはローカルでホストする場合とクラウドにデプロイする場合とで、異なる依存関係を注入できます。依存関係がインターフェースを介して表現されている限り、コンパイル時または実行時に任意の数の異なる実装を注入できます。

同じ原則が、依存関係がプラットフォーム固有である場合にも当てはまります。共通コードでは、コンポーネントは通常の [Kotlinインターフェース](https://kotlinlang.org/docs/interfaces.html) を使用してその依存関係を表現できます。その後、DIフレームワークを設定して、例えばJVMやiOSモジュールからプラットフォーム固有の実装を注入できます。

これは、DIフレームワークの設定内でのみexpect宣言とactual宣言が必要になることを意味します。例については、[プラットフォーム固有のAPIを使用する](multiplatform-connect-to-apis.md#dependency-injection-framework)を参照してください。

このアプローチにより、インターフェースとファクトリ関数を使用するだけでKotlin Multiplatformを導入できます。プロジェクト内の依存関係を管理するためにすでにDIフレームワークを使用している場合は、プラットフォームの依存関係を管理する際にも同じアプローチを使用することをお勧めします。

### expectクラスとactualクラス {id="expected-and-actual-classes"}

> expectクラスとactualクラスは[ベータ版（Beta）](supported-platforms.md#general-kotlin-stability-levels)です。
> ほぼ安定していますが、将来的に移行手順が必要になる可能性があります。
> 今後発生する変更が最小限に抑えられるよう最善を尽くします。
>
{style="warning"}

expectクラスとactualクラスを使用して同じソリューションを実装することもできます。

```kotlin
// commonMainソースセット内:
expect class Identity() {
    val userName: String
    val processID: Int
}
```

```kotlin
// jvmMainソースセット内:
actual class Identity {
    actual val userName: String = System.getProperty("user.name") ?: "None"
    actual val processID: Long = ProcessHandle.current().pid()
}
```

```kotlin
// nativeMainソースセット内:
actual class Identity {
    actual val userName: String = getlogin()?.toKString() ?: "None"
    actual val processID: Long = getpid().toLong()
}
```

このアプローチはデモ資料などで見たことがあるかもしれません。しかし、インターフェースで十分な単純なケースでクラスを使用することは*推奨されません*。

インターフェースを使用すれば、ターゲットプラットフォームごとに実装を1つだけに制限する必要がなくなります。また、テストでモック/フェイク実装に置き換えたり、単一のプラットフォーム上で複数の実装を提供したりすることがはるかに容易になります。

一般的なルールとして、expect宣言やactual宣言を使用する代わりに、可能な限り標準的な言語構成要素に依存するようにしてください。

expectクラスとactualクラスを使用することを選択した場合、Kotlinコンパイラはこの機能がベータ版であることについての警告を出力します。この警告を抑制するには、Gradleビルドファイルに次のコンパイラオプションを追加します。

```kotlin
kotlin {
    compilerOptions {
        // すべてのKotlinソースセットに適用される共通コンパイラオプション
        freeCompilerArgs.add("-Xexpect-actual-classes")
    }
}
```

#### プラットフォームクラスからの継承 {id="inheritance-from-platform-classes"}

クラスに `expect` キーワードを使用することが最善のアプローチとなる特別なケースもあります。例えば、JVM上にすでに `Identity` 型が存在しているとします。

```kotlin
open class Identity {
    val login: String = System.getProperty("user.name") ?: "none"
    val pid: Long = ProcessHandle.current().pid()
}
```

既存のコードベースやフレームワークに適合させるために、`Identity` 型の実装はこの型を継承してその機能を再利用できます。

1. この問題を解決するために、`expect` キーワードを使用して `commonMain` でクラスを宣言します。

   ```kotlin
   expect class CommonIdentity() {
       val userName: String
       val processID: Long
   }
   ```

2. `nativeMain` で、機能を実装するactual宣言を提供します。

   ```kotlin
   actual class CommonIdentity {
       actual val userName = getlogin()?.toKString() ?: "None"
       actual val processID = getpid().toLong()
   }
   ```

3. `jvmMain` で、プラットフォーム固有の基底クラスを継承するactual宣言を提供します。

   ```kotlin
   actual class CommonIdentity : Identity() {
       actual val userName = login
       actual val processID = pid
   }
   ```

ここで、`CommonIdentity` 型は自身の設計との互換性を保ちながら、JVM上の既存の型を活用しています。

#### フレームワークでの適用 {id="application-in-frameworks"}

フレームワークの作者にとっても、expect宣言とactual宣言は有用です。

上記の例がフレームワークの一部である場合、ユーザーは表示名を提供するために `CommonIdentity` から派生した型を作成する必要があります。

この場合、expect宣言は抽象クラスであり、抽象メソッドを宣言します。

```kotlin
// フレームワークのコードベースのcommonMain内:
expect abstract class CommonIdentity() {
    val userName: String
    val processID: Long
    abstract val displayName: String
}
```

同様に、actual実装も抽象クラスであり、`displayName` メソッドを宣言します。

```kotlin
// フレームワークのコードベースのnativeMain内:
actual abstract class CommonIdentity {
    actual val userName = getlogin()?.toKString() ?: "None"
    actual val processID = getpid().toLong()
    actual abstract val displayName: String
}
```

```kotlin
// フレームワークのコードベースのjvmMain内:
actual abstract class CommonIdentity : Identity() {
    actual val userName = login
    actual val processID = pid
    actual abstract val displayName: String
}
```

フレームワークのユーザーは、expect宣言を継承する共通コードを記述し、不足しているメソッドを自身で実装する必要があります。

```kotlin
// ユーザーのコードベースのcommonMain内:
class MyCommonIdentity : CommonIdentity() {
    override val displayName = "Admin"
}
```

<!-- A similar scheme works in any library that provides a common `ViewModel` for Android or iOS development. Such a library
typically provides an expected `CommonViewModel` class whose actual Android counterpart extends the `ViewModel` class
from the Android framework. See [Use platform-specific APIs](multiplatform-connect-to-apis.md#adapting-to-an-existing-hierarchy-using-expected-actual-classes)
for a detailed description of this example. -->

## 高度なユースケース {id="advanced-use-cases"}

expect宣言とactual宣言に関しては、いくつかの特殊なケースがあります。

### 型エイリアスを使用したactual宣言の充足 {id="using-type-aliases-to-satisfy-actual-declarations"}

actual宣言の実装をゼロから記述する必要はありません。サードパーティライブラリによって提供されるクラスなど、既存の型を使用できます。

その型がexpect宣言に関連付けられたすべての要件を満たしている限り、使用可能です。例えば、次の2つのexpect宣言を考えてみましょう。

```kotlin
expect enum class Month {
    JANUARY, FEBRUARY, MARCH, APRIL, MAY, JUNE, JULY,
    AUGUST, SEPTEMBER, OCTOBER, NOVEMBER, DECEMBER
}

expect class MyDate {
    fun getYear(): Int
    fun getMonth(): Month
    fun getDayOfMonth(): Int
}
```

JVMモジュール内では、1つ目のexpect宣言を実装するために `java.time.Month` 列挙型を、2つ目を実装するために `java.time.LocalDate` クラスを使用できます。しかし、これらの型に直接 `actual` キーワードを追加する方法はありません。

代わりに、[型エイリアス（typealias）](https://kotlinlang.org/docs/type-aliases.html) を使用してexpect宣言とプラットフォーム固有の型を接続できます。

```kotlin
actual typealias Month = java.time.Month
actual typealias MyDate = java.time.LocalDate
```

この場合、expect宣言と同じパッケージ内で `typealias` 宣言を定義し、参照されるクラスは別の場所で作成します。

> `LocalDate` 型は `Month` 列挙型を使用するため、共通コード内で両方をexpectクラスとして宣言する必要があります。
>
{style="note"}

<!-- See [Using platform-specific APIs](multiplatform-connect-to-apis.md#actualizing-an-interface-or-a-class-with-an-existing-platform-class-using-typealiases)
for an Android-specific example of this pattern. -->

### actual宣言における可視性の拡張 {id="expanded-visibility-in-actual-declarations"}

対応するexpect宣言よりも、actual実装の可視性（アクセス修飾子）を広げることができます。これは、APIを共通クライアントに対してパブリックとして公開したくない場合に便利です。

現在、Kotlinコンパイラは可視性の変更に対してエラーを出力します。actual型エイリアス宣言に `@Suppress("ACTUAL_WITHOUT_EXPECT")` を適用することで、このエラーを抑制できます。Kotlin 2.0以降、この制限は適用されなくなります。

例えば、共通ソースセットで次のexpect宣言を宣言した場合:

```kotlin
internal expect class Messenger {
    fun sendMessage(message: String)
}
```

プラットフォーム固有のソースセットで次のactual実装を使用することもできます。

```kotlin
@Suppress("ACTUAL_WITHOUT_EXPECT")
public actual typealias Messenger = MyMessenger
```

ここでは、internalなexpectクラスが、型エイリアスを使用して既存のpublicな `MyMessenger` によるactual実装を持っています。

### actual化における列挙型エントリの追加 {id="additional-enumeration-entries-on-actualization"}

共通ソースセットで列挙型が `expect` で宣言されている場合、各プラットフォームモジュールに対応する `actual` 宣言が必要です。これらの宣言には同じ列挙型定数が含まれている必要がありますが、追加の定数を含めることもできます。

これは、expect列挙型を既存のプラットフォーム列挙型でactual化する場合に便利です。例えば、共通ソースセット内の次の列挙型を考えてみましょう。

```kotlin
// commonMainソースセット内:
expect enum class Department { IT, HR, Sales }
```

プラットフォームソースセットで `Department` のactual宣言を提供する際、追加の定数を加えることができます。

```kotlin
// jvmMainソースセット内:
actual enum class Department { IT, HR, Sales, Legal }
```

```kotlin
// nativeMainソースセット内:
actual enum class Department { IT, HR, Sales, Marketing }
```

ただしこの場合、プラットフォームソースセット内のこれらの追加定数は、共通コード内の定数とは一致しません。そのため、コンパイラはすべての追加ケースを処理することを要求します。

`Department` に対する `when` 構文を実装する関数には、`else` 節が必要です。

```kotlin
// else 節が必要です:
fun matchOnDepartment(dept: Department) {
    when (dept) {
        Department.IT -> println("The IT Department")
        Department.HR -> println("The HR Department")
        Department.Sales -> println("The Sales Department")
        else -> println("Some other department")
    }
}
```

<!-- If you'd like to forbid adding new constants in the actual enum, please vote for this issue [TODO]. -->

### expectアノテーションクラス {id="expected-annotation-classes"}

expect宣言とactual宣言はアノテーションにも使用できます。例えば、各プラットフォームソースセットに対応するactual宣言が必要な `@XmlSerializable` アノテーションを宣言できます。

```kotlin
@Target(AnnotationTarget.CLASS)
@Retention(AnnotationRetention.RUNTIME)
expect annotation class XmlSerializable()

@XmlSerializable
class Person(val name: String, val age: Int)
```

特定のプラットフォーム上の既存の型を再利用すると役立つ場合があります。例えばJVMでは、[JAXB仕様](https://javaee.github.io/jaxb-v2/) の既存の型を使用してアノテーションを定義できます。

```kotlin
import javax.xml.bind.annotation.XmlRootElement

actual typealias XmlSerializable = XmlRootElement
```

アノテーションクラスで `expect` を使用する場合、追加の考慮事項があります。アノテーションはコードにメタデータを付加するために使用され、シグネチャの型としては現れません。アノテーションがまったく必要とされないプラットフォームでは、expectアノテーションに対応するactualクラスが存在することは必須ではありません。

アノテーションが使用されるプラットフォームでのみ `actual` 宣言を提供すれば十分です。この動作はデフォルトでは有効になっておらず、型に [`OptionalExpectation`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-optional-expectation/) をマークする必要があります。

上記で宣言した `@XmlSerializable` アノテーションに `OptionalExpectation` を追加します。

```kotlin
@OptIn(ExperimentalMultiplatform::class)
@Target(AnnotationTarget.CLASS)
@Retention(AnnotationRetention.RUNTIME)
@OptionalExpectation
expect annotation class XmlSerializable()
```

不要なプラットフォームでactual宣言が欠落していても、コンパイラはエラーを生成しません。

## 次のステップ {id="what-s-next"}

プラットフォーム固有のAPIを使用するさまざまなアプローチに関する一般的な推奨事項については、[プラットフォーム固有のAPIを使用する](multiplatform-connect-to-apis.md)を参照してください。