[//]: # (title: ライブラリ作者向けの後方互換性ガイドライン)

ライブラリを作成する最も一般的な動機は、より広いコミュニティに向けて機能を公開することです。
このコミュニティは、単一のチーム、企業、特定の業界、あるいはテクノロジープラットフォームである可能性があります。
どのような場合であっても、後方互換性（backward compatibility）は重要な考慮事項となります。
コミュニティが広くなればなるほど、ユーザーが誰であり、どのような制約の中で作業しているかを把握しにくくなるため、後方互換性の重要性はさらに高まります。

後方互換性は単一の概念ではなく、バイナリ、ソース、動作の各レベルで定義できます。
これらの種類についての詳細は、このセクションで解説します。

以下の点に注意してください。

* ソース互換性を維持したままバイナリ互換性を壊すことも、その逆も起こり得ます。
* ソース互換性を保証することは望ましいですが、極めて困難です。ライブラリの作者として、関数や型がライブラリのユーザーによって呼び出されたりインスタンス化されたりするあらゆる可能性を考慮する必要があります。
ソース互換性は通常、約束（promise）ではなく努力目標（aspiration）です。

このセクションの以降では、さまざまな種類の互換性を確保するために取ることができるアクションと利用可能なツールについて説明します。

## 互換性の種類 {initial-collapse-state="collapsed" collapsible="true" id="compatibility-types"}

**バイナリ互換性（Binary compatibility）**とは、ライブラリの新しいバージョンが、過去にコンパイルされたバージョンのライブラリをそのまま置き換えられることを意味します。
以前のバージョンのライブラリに対してコンパイルされたソフトウェアは、引き続き正常に動作する必要があります。

> バイナリ互換性の詳細については、[Binary compatibility validatorのREADME](https://github.com/Kotlin/binary-compatibility-validator?tab=readme-ov-file#what-makes-an-incompatible-change-to-the-public-binary-api)または[Evolving Java-based APIs](https://github.com/eclipse-platform/eclipse.platform/blob/master/docs/Evolving-Java-based-APIs-2.md)ドキュメントを参照してください。
>
{style="tip"}

**ソース互換性（Source compatibility）**とは、ライブラリを使用しているソースコードを一切変更することなく、ライブラリの新しいバージョンで古いバージョンを置き換えられることを意味します。ただし、このクライアントコードをコンパイルした出力結果は、ライブラリをコンパイルした出力結果と互換性がなくなっている可能性があるため、互換性を保証するには新しいバージョンのライブラリに対してクライアントコードを再ビルドする必要があります。

**動作互換性（Behavioral compatibility）**とは、バグ修正を除いて、ライブラリの新しいバージョンが既存の機能を変更しないことを意味します。同じ機能が関係し、それらは同じセマンティクスを持ちます。

## 互換性のある言語およびAPIバージョンを選択する {id="choose-compatible-language-and-api-versions"}

ライブラリを公開する際は、コンパイル時とランタイムの両方の互換性を考慮してください。

* [言語バージョン（language version）](compiler-reference.md#language-version-version)は、ライブラリを直接使用するコードをどのKotlinコンパイラバージョンでコンパイルできるかを決定します。
* [APIバージョン（API version）](compiler-reference.md#api-version-version)は、実行時に必要とされる最小のKotlin標準ライブラリバージョンを決定します。
  
ほとんどの場合、言語バージョンとAPIバージョンには同じものを使用します。

ライブラリにより新しい言語バージョンを設定すると、利用者はより新しいKotlinコンパイラバージョンを使用する必要があります。

* JVMでは、利用者は1つ前の言語バージョン以降の任意のコンパイラバージョンを使用できます。たとえば、ライブラリが言語バージョン2.2を使用している場合、利用者はコンパイラバージョン2.1.x、2.2.x以降を使用できます。
* 他のプラットフォームでは、利用者はライブラリに設定された言語バージョンと同じか、それ以降のコンパイラバージョンを使用できます。この要件により、コンパイラをすぐにアップグレードできない利用者が、ライブラリの新しいバージョンへのアップグレードを先送りせざるを得なくなる場合があります。

また、利用者はライブラリに設定されたAPIバージョンと同等以上のKotlin標準ライブラリバージョンを提供する必要があります。
GradleやIDEプラグインなど、ランタイム環境が利用者の管理下にない場合や新しい標準ライブラリバージョンの提供が困難な環境では、アップグレードがいっそう難しくなる可能性があります。

ライブラリに最も適した言語バージョンとAPIバージョンを選択してください。新しいバージョンを選択すると最新のKotlin機能を採用できますが、古いバージョンを選択するとより多くの利用者がライブラリを使用しやすくなります。最適な選択は、ライブラリのユースケースやライブラリに依存している利用者の数によって異なります。

## Binary compatibility validatorを使用する {id="use-the-binary-compatibility-validator"}

JetBrainsは、APIの異なるバージョン間でのバイナリ互換性を確保するために使用できる[Binary compatibility validator](https://github.com/Kotlin/binary-compatibility-validator)ツールを提供しています。

このツールはGradleプラグインとして実装されており、ビルドに2つのタスクを追加します。

* `apiDump`タスクは、APIを記述した人間が読める形式の`.api`ファイルを作成します。
* `apiCheck`タスクは、保存されたAPIの記述と、現在のビルドでコンパイルされたクラスを比較します。

`apiCheck`タスクは、標準のGradle `check`タスクによってビルド時に呼び出されます。
互換性が破られている場合、ビルドは失敗します。その時点で、手動で`apiDump`タスクを実行し、古いバージョンと新しいバージョンの差分を比較する必要があります。
変更内容に問題がなければ、VCS（バージョン管理システム）内にある既存の`.api`ファイルを更新できます。

このバリデータには、マルチプラットフォームライブラリによって生成された[KLibを検証するための実験的サポート](https://github.com/Kotlin/binary-compatibility-validator?tab=readme-ov-file#experimental-klib-abi-validation-support)もあります。

### Kotlin Gradleプラグインでのバイナリ互換性の検証 {id="binary-compatibility-validation-in-the-kotlin-gradle-plugin"}

<primary-label ref="experimental-general"/>

バージョン2.2.0以降、Kotlin Gradleプラグインはバイナリ互換性の検証をサポートしています。詳細については、[Kotlin Gradleプラグインでのバイナリ互換性の検証](gradle-binary-compatibility-validation.md)を参照してください。

## 戻り値の型を明示的に指定する {id="specify-return-types-explicitly"}

[Kotlinコーディングガイドライン](coding-conventions.md#coding-conventions-for-libraries)で説明されているように、API内の関数の戻り値の型およびプロパティの型は常に明示的に指定する必要があります。[Explicit APIモード](api-guidelines-simplicity.md#use-explicit-api-mode)に関するセクションも参照してください。

ライブラリの作者が`JsonDeserializer`を作成し、利便性のために拡張関数を使用してそれを`Int`型に関連付ける次の例を考えてみましょう。

```kotlin
class JsonDeserializer<T>(private val fromJson: (String) -> T) {
    fun deserialize(input: String): T {
        ...
    }
}

fun Int.defaultDeserializer() = JsonDeserializer { ... }
```

作者がこの実装を`JsonOrXmlDeserializer`に置き換えたとします。

```kotlin
class JsonOrXmlDeserializer<T>(
    private val fromJson: (String) -> T,
    private val fromXML: (String) -> T
) {
    fun deserialize(input: String): T {
        ...
    }
}

fun Int.defaultDeserializer() = JsonOrXmlDeserializer({ ... }, { ... })
```

XMLをデシリアライズする機能が追加されて既存の機能は引き続き動作しますが、これはバイナリ互換性を破壊します。

## 既存のAPI関数への引数の追加を避ける {id="avoid-adding-arguments-to-existing-api-functions"}

公開APIにデフォルト値を持たない引数を追加すると、呼び出し時により多くの情報を提供する必要が生じるため、バイナリ互換性とソース互換性の両方が壊れます。
しかし、[デフォルト引数](functions.md#parameters-with-default-values)を追加する場合であっても互換性が損なわれる可能性があります。

たとえば、`lib.kt`に次の関数があるとします。

```kotlin
fun fib() = … // 0を返す
```

そして、`client.kt`に次の関数があるとします。

```kotlin
fun main() {
    println(fib()) // 0を出力
}
```
これら2つのファイルをJVM上でコンパイルすると、出力として`LibKt.class`と`ClientKt.class`が生成されます。

ここで、フィボナッチ数列を表すように`fib`関数を再実装してコンパイルし、`fib(3)`が2を返し、`fib(4)`が3を返すようにしたとします。
既存の動作を維持するためにパラメータを追加し、そのデフォルト値を0に設定します。

```kotlin
fun fib(input: Int = 0) = … // フィボナッチ数を返す
```

これで`lib.kt`ファイルを再コンパイルする必要があります。このとき、`client.kt`ファイルは再コンパイルする必要がなく、関連するクラスファイルを次のように実行できると期待するかもしれません。

```shell
$ kotlin ClientKt.class
```

しかし、これを実行しようとすると、`NoSuchMethodError`が発生します。

```text
Exception in thread "main" java.lang.NoSuchMethodError: 'int LibKt.fib()'
       at LibKt.main(fib.kt:2)
       at LibKt.main(fib.kt)
       …
```

これは、Kotlin/JVMコンパイラによって生成されるバイトコード内のメソッドシグネチャが変更され、バイナリ互換性が壊れたためです。

ただし、ソース互換性は維持されています。両方のファイルを再コンパイルすれば、プログラムは以前と同じように実行されます。

### オーバーロードを使用してバイナリ互換性を維持する {initial-collapse-state="collapsed" collapsible="true" id="use-overloads-to-preserve-binary-compatibility"}

公開済みAPIにオプショナルなパラメータを追加する際、バイナリ互換性を維持するために[`@IntroducedAt`](java-to-kotlin-interop.md#overloads-generation)アノテーションを使用できます。

新しく追加するオプショナルなパラメータごとに、それが導入されたバージョンを指定してこのアノテーションを付与します。例：

```kotlin
fun fib(@IntroducedAt("1.1") input: Int = 0) = …
```

コンパイラはこの情報を使用して、対応する隠されたオーバーロードを生成します。

JVM向けのKotlinコードを記述する場合、デフォルト引数を持つ関数に[`@JvmOverloads`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin.jvm/-jvm-overloads/)アノテーションを使用してオーバーロードを生成することもできます。

> `@JvmOverloads`アノテーションは、Kotlinの呼び出し元に対するバイナリ互換性を維持しません。
> 公開済みAPIを変更する場合は、代わりに`@IntroducedAt`アノテーションを使用するか、手動でオーバーロードを追加してください。
>
{style="warning"}

また、デフォルト引数を持つ単一の関数を使用する代わりに、手動でオーバーロードを作成することもできます。
たとえば、`fib()`関数に`Int`型のパラメータを受け取らせたい場合は、別のオーバーロードを作成します。

```kotlin
fun fib() = … 
fun fib(input: Int) = …
```

## 戻り値の型の拡大や縮小を避ける {id="avoid-widening-or-narrowing-return-types"}

APIを進化させる際、関数の戻り値の型を拡大（widening）または縮小（narrowing）させたくなることがよくあります。
たとえば、APIの次期バージョンにおいて、戻り値の型を`List`から`Collection`へ、または`Collection`から`List`へ切り替えたくなる場合があります。

インデックスアクセスのサポートを求めるユーザーの要望に応えるために型を`List`へと縮小したい場合もあれば、逆に扱っているデータに自然な順序がないことに気づいて型を`Collection`へと拡大したい場合もあるでしょう。

戻り値の型を拡大すると互換性が壊れる理由は容易に理解できます。たとえば、`List`から`Collection`へ変換すると、インデックスアクセスを使用しているすべてのコードが壊れます。

一方、`Collection`から`List`へ戻り値の型を縮小するような変更であれば、互換性は維持されると思われるかもしれません。
残念ながら、ソース互換性は維持されるものの、バイナリ互換性は破壊されます。

`Library.kt`ファイルに次のようなデモ用の関数があるとします。

```kotlin
public fun demo(): Number = 3
```

そして、`Client.kt`にこの関数のクライアントコードがあるとします。

```kotlin
fun main() {
    println(demo()) // 3を出力
}
```

ここで、demoの戻り値の型を変更し、`Library.kt`のみを再コンパイルするシナリオを考えてみます。

```kotlin
fun demo(): Int = 3
```

クライアントを再実行すると、（JVM上では）次のエラーが発生します。

```text
Exception in thread "main" java.lang.NoSuchMethodError: 'java.lang.Number Library.demo()'
        at ClientKt.main(call.kt:2)
        at ClientKt.main(call.kt)
        …
```

これは、`main`メソッドから生成されたバイトコードに含まれる次の命令が原因で発生します。

```text
0: invokestatic  #12 // Method Library.demo:()Ljava/lang/Number;
```

JVMは`Number`を返すdemoという静的メソッドを呼び出そうとします。
しかし、このメソッドはもはや存在しないため、バイナリ互換性が壊れてしまったことになります。

## APIでデータクラスを使用することを避ける {id="avoid-using-data-classes-in-your-api"}

通常の開発においてデータクラスの強みとなるのは、自動生成される追加の関数群です。
しかしAPI設計においては、この強みが弱点となります。

たとえば、APIで次のデータクラスを使用しているとします。

```kotlin
data class User(
    val name: String,
    val email: String
)
```

後から、`active`というプロパティを追加したくなったとします。

```kotlin
data class User(
    val name: String,
    val email: String,
    val active: Boolean = true
)
```

これは2つの面でバイナリ互換性を破壊します。第一に、生成されるコンストラクタのシグネチャが変わります。
さらに、生成される`copy`メソッドのシグネチャも変更されます。

元のシグネチャ（Kotlin/JVM上）は次のようになります。

```text
public final User copy(java.lang.String, java.lang.String)
```

`active`プロパティを追加した後のシグネチャは次のようになります。

```text
public final User copy(java.lang.String, java.lang.String, boolean)
```

コンストラクタと同様に、これによってバイナリ互換性が破壊されます。

セカンダリコンストラクタを手動で記述し、`copy`メソッドをオーバーライドすることでこれらの問題を回避することは可能です。
しかし、それにかかる労力はデータクラスを使用する利便性を損なってしまいます。

データクラスに関するもう1つの問題は、コンストラクタ引数の順序を変更すると、分配宣言（destructuring）に使用される生成された`componentX`メソッドに影響が及ぶことです。仮にバイナリ互換性が壊れなかったとしても、順序を変更すれば動作互換性は確実に壊れます。

## アノテーションターゲットの変更を避ける {id="avoid-changing-annotation-targets"}

アノテーションを公開する場合、ライブラリの公開後に許可するターゲットを変更することは避けてください。ターゲットを変更すると、ユーザーが既存のコードを再コンパイルした際、同じアノテーションの適用方法に影響を与える可能性があります。

たとえば、アノテーションが`AnnotationTarget.FIELD`のみを宣言している場合、プロパティに対する修飾子のないアノテーションはそのバッキングフィールドに適用されます。

```kotlin
@Target(AnnotationTarget.FIELD)
annotation class Example

class User {
    @Example
    val name: String = ""
}
```

後から`AnnotationTarget.PROPERTY`を追加した場合、同じ修飾子のないアノテーションは代わりにプロパティそのものに適用されるようになります。

```kotlin
@Target(AnnotationTarget.PROPERTY, AnnotationTarget.FIELD)
annotation class Example

class User {
    @Example
    val name: String = ""
}
```

これは、[Kotlinコンパイラが`field`ターゲットよりも前に`property`ターゲットを選択する](annotations.md#defaults-when-no-use-site-targets-are-specified)ために発生します。`field`ターゲットは、`property`が適用できない場合にのみ使用されます。

これにより、生成された特定の要素上にアノテーションが存在することを期待しているツールやフレームワークの互換性が壊れる可能性があります。
特に、`property`ターゲットはJavaからは見えません。
JavaのリフレクションやJavaのアノテーションプロセッサがバッキングフィールド上のアノテーションを見つける必要がある場合、ユーザーは使用部位ターゲット（use-site target）の`field`を明示的に指定する必要があります。

```kotlin
class User {
    @field:Example
    val name: String = ""
}
```

## PublishedApiアノテーションを使用する際の考慮事項 {id="considerations-for-using-the-publishedapi-annotation"}

Kotlinでは、インライン関数をライブラリのAPIの一部にすることができます。これらの関数の呼び出しは、ユーザーが作成したクライアントコード内にインライン展開されます。これにより互換性の問題が生じる可能性があるため、これらの関数が公開APIではない宣言を呼び出すことは許可されていません。

インライン展開される公開関数からライブラリの内部APIを呼び出す必要がある場合は、対象の宣言に[`@PublishedApi`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-published-api/)を付与することで呼び出すことができます。
これにより、内部宣言への参照がコンパイルされたクライアントコード内に残るため、事実上公開された状態になります。
したがって、それらに変更を加える場合は、バイナリ互換性に影響を与える可能性があるため、公開宣言と同様に扱う必要があります。

## 現実的なアプローチでAPIを進化させる {id="evolve-apis-pragmatically"}

既存の宣言を削除または変更することにより、時間の経過とともにライブラリのAPIに破壊的変更を加える必要が生じる場合があります。
このセクションでは、そのようなケースに現実的（pragmatic）に対処する方法について説明します。

ユーザーがライブラリの新しいバージョンにアップグレードした際に、プロジェクトのソースコード内でライブラリのAPIに対する未解決の参照（unresolved references）が発生してはなりません。ライブラリの公開APIからすぐに何かを削除するのではなく、非推奨化サイクル（deprecation cycle）に従う必要があります。そうすることで、ユーザーに代替手段への移行期間を提供できます。

古い宣言には[`@Deprecated`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-deprecated/)アノテーションを使用して、それが置き換えられる予定であることを示します。このアノテーションのパラメータは、非推奨化に関する重要な詳細情報を提供します。

* `message`には、何が変更されるのか、およびその理由を説明する必要があります。
* 可能な限り`replaceWith`パラメータを使用して、新しいAPIへの自動移行を提供します。
* 非推奨レベル（deprecation level）を使用して、APIを段階的に非推奨にします。詳細については、[KotlinドキュメントのDeprecatedページ](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-deprecated/)を参照してください。

一般的に、非推奨化はまず警告を発し、次にエラーにし、その後に宣言を非表示にするという手順を踏む必要があります。
このプロセスは複数のマイナーリリースにわたって実施されるべきであり、ユーザーがプロジェクトに必要な変更を加えるための猶予期間を設けます。
APIの削除などの破壊的変更は、メジャーリリースでのみ行うべきです。
ライブラリによって異なるバージョニング戦略や非推奨化戦略を採用することもできますが、適切な期待値を持たせるために、それをユーザーに周知する必要があります。

詳細については、[Kotlin Evolution principles（Kotlinの進化原則）ドキュメント](kotlin-evolution-principles.md#libraries)や、KotlinConf 2023におけるLeonid Startsevによる講演「[Evolving your Kotlin API painlessly for clients](https://www.youtube.com/watch?v=cCgXtpVPO-o&t=1468s)」を参照してください。

## RequiresOptInメカニズムを使用する {id="use-the-requiresoptin-mechanism"}

Kotlin標準ライブラリは、APIの一部を使用する前にユーザーからの明示的な同意を要求するための[オプトインメカニズムを提供しています](opt-in-requirements.md)。
これは、それ自体に[`@RequiresOptIn`](https://kotlinlang.org/api/latest/jvm/stdlib/kotlin/-requires-opt-in/)が付与されたマーカーアノテーションを作成することに基づいています。
特にライブラリに新しいAPIを導入する際には、このメカニズムを使用して、ソース互換性や動作互換性に関する期待値をコントロールする必要があります。

このメカニズムを使用する場合は、以下のベストプラクティスに従うことを推奨します。

* オプトインメカニズムを使用して、APIの異なる部分に対して異なる保証を提供します。たとえば、機能を「_Preview_」、「_Experimental_」、「_Delicate_」としてマークすることができます。各カテゴリは、適切な警告メッセージとともに、ドキュメントや[KDocコメント](kotlin-doc.md)で明確に説明されるべきです。
* ライブラリが実験的APIを使用している場合は、その[アノテーションをライブラリ自身のユーザーへと伝播](opt-in-requirements.md#propagate-opt-in-requirements)させてください。これにより、まだ進化の途上にある依存関係が存在することをユーザーに確実に認識させることができます。
* ライブラリ内の既存の宣言を非推奨にするためにオプトインメカニズムを使用することは避けてください。代わりに、[現実的なアプローチでAPIを進化させる](#evolve-apis-pragmatically)セクションで説明されているように`@Deprecated`を使用してください。

## 次のステップ {id="what-s-next"}

まだ確認していない場合は、以下のページも参照することをお勧めします。

* 精神的負荷（mental complexity）を最小限に抑えるための戦略については、[精神的負荷の最小化](api-guidelines-minimizing-mental-complexity.md)ページをご覧ください。
* 効果的なドキュメンテーションの実践に関する詳細な概要については、[有益なドキュメンテーション](api-guidelines-informative-documentation.md)を参照してください。