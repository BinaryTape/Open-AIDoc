[//]: # (title: Kotlin 2.4.x 互換性ガイド)

「_[言語をモダンに保つ](kotlin-evolution-principles.md)_」と「_[快適なアップデート](kotlin-evolution-principles.md)_」は、Kotlin言語設計における基本原則の一部です。前者は言語の進化を妨げる構成要素は削除されるべきであるとし、後者はコードの移行を可能な限りスムーズにするために、その削除について事前に十分な周知を行うべきであるとしています。

言語の変更点の多くは、アップデートのチェンジログやコンパイラの警告など、すでに他のチャネルを通じて発表されていますが、本書ではそれらすべてをまとめ、Kotlin 2.3からKotlin 2.4への移行のための完全なリファレンスを提供します。また、本書にはツール関連の変更に関する情報も含まれています。

## 基本用語 {id="basic-terms"}

本書では、いくつかの種類の互換性を導入しています。

- _source（ソース）_: ソース非互換の変更により、以前は問題なくコンパイルできていたコード（エラーや警告なし）がコンパイルできなくなります。
- _binary（バイナリ）_: 2つのバイナリアーティファクトを入れ替えてもロードエラーやリンケージエラーが発生しない場合、それらはバイナリ互換であるといいます。
- _behavioral（振る舞い）_: 変更を適用する前後で同じプログラムが異なる動作を示す場合、その変更は振る舞い非互換であるといいます。

これらの定義は純粋なKotlinに対してのみ与えられている点に注意してください。他の言語の観点（例えばJavaからなど）からのKotlinコードの互換性は、本書の対象外です。

## 言語 {id="language"}

### `-language-version=1.9` および K1 コンパイラのサポート終了 {id="drop-support-for-language-version-1-9-and-the-k1-compiler"}

> **Issue**: [KT-80590](https://youtrack.jetbrains.com/issue/KT-80590)
>
> **Component**: Compiler
>
> **Incompatible change type**: source
>
> **Short summary**: Kotlin 2.4以降、コンパイラは [`-language-version=1.9`](compiler-reference.md#language-version-version) をサポートしなくなりました。これに伴い、K1コンパイラのサポートも終了しました。
>
> **Deprecation cycle**:
>
> - 2.2.0: バージョン1.9で `-language-version` を使用した場合に警告を報告
> - 2.4.0: 警告をエラーに引き上げ

### Javaの型に対する柔軟な明示的nullable型引数の禁止 {id="prohibit-flexible-explicit-nullable-type-arguments-for-java-types"}

> **Issue**: [KTLC-284](https://youtrack.jetbrains.com/issue/KTLC-284)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: 以前は、KotlinからJava APIを呼び出す際に、明示的に指定されたnullable型引数が柔軟な型（flexible type）引数として扱われることがありました。Kotlin 2.4.0ではnullable型引数に対してこの動作が適用されなくなったため、型の安全性を損なう可能性や実行時に失敗する可能性のあるコードに対してコンパイラがエラーを報告するようになりました。
>
> **Deprecation cycle**:
>
> - 2.2.0: 柔軟な型として扱われる明示的に指定されたnullable型引数に対して警告を報告
> - 2.4.0: 警告をエラーに引き上げ

### 完全に互換性のない型に対する常にfalseとなる `is` チェックの禁止 {id="prohibit-always-false-is-checks-for-definitely-incompatible-types"}

> **Issue**: [KTLC-365](https://youtrack.jetbrains.com/issue/KTLC-365)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: チェックされる型同士に明らかに互換性がないため、常にfalseとなる無意味な `is` チェックをコンパイラが防止するようになりました。これにより、互換性のない型が関係する他の操作との一貫した動作が保たれます。
>
> **Deprecation cycle**:
>
> - 2.0.0: 明らかに互換性のない型に対する `is` チェックに対して警告を報告
> - 2.4.0: 警告をエラーに引き上げ

### インライン関数内でのより低い可視性を持つ型および宣言の公開禁止 {id="prohibit-exposing-types-and-declarations-with-lower-visibility-in-inline-functions"}

> **Issue**: [KTLC-283](https://youtrack.jetbrains.com/issue/KTLC-283)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: コンパイラは、インライン関数自体よりも低い可視性を持つ型や宣言をインライン関数が公開することを防止するようになりました。
>
> **Deprecation cycle**:
>
> - 2.3.0: インライン関数でより低い可視性を持つ型や宣言を公開している場合に警告を報告
> - 2.4.0: 警告をエラーに引き上げ

### アノテーションのデフォルト使用箇所ターゲット（use-site target）選択の変更 {id="change-default-use-site-target-selection-for-annotations"}

> **Issue**: [KTLC-391](https://youtrack.jetbrains.com/issue/KTLC-391)
>
> **Component**: Core language
>
> **Incompatible change type**: binary
>
> **Short summary**: Kotlin 2.4.0では、アノテーションをパラメータ、プロパティ、フィールドへ伝播させるデフォルトルールが更新されました。これにより、再コンパイル後のアノテーション処理、リフレクション、およびバイナリメタデータに影響を与える可能性があります。使用箇所ターゲットを指定しない場合、コンパイラは適用可能であれば `param` と `property` を使用し、`field` は `property` が適用できない場合にのみ使用するようになりました。
>
> `@Annotation` の代わりに `@param:Annotation` のように、使用箇所ターゲットを明示的に指定することができます。プロジェクト全体で以前のデフォルトルールを使用するには、ビルドファイルに `-Xannotation-default-target=first-only` を追加してください。
>  
> **Deprecation cycle**:
>
> - 2.2.0: 新しいデフォルトルールによって選択される使用箇所ターゲットが変更される場合に警告を報告
> - 2.4.0: 新しいデフォルトルールを有効化

### アクセス不可能な型への暗黙的な参照の禁止 {id="forbid-implicit-references-to-inaccessible-types"}

> **Issue**: [KTLC-384](https://youtrack.jetbrains.com/issue/KTLC-384)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: 間接的な依存関係からアクセス不可能な型を暗黙的に参照する宣言を使用すると、エラーが発生するようになりました。
> 
> 移行するには、アクセス不可能な型を宣言しているモジュールへの明示的な依存関係を追加するか、その型を公開しないように中間のAPIを更新してください。
> 
> **Deprecation cycle**:
>
> - 2.3.0: アクセス不可能な型への暗黙的な参照に対して警告を報告
> - 2.4.0: 警告をエラーに引き上げ

### Jakartaのnull可能性アノテーションの強制 {id="enforce-jakarta-nullability-annotations"}

> **Issue**: [KTLC-285](https://youtrack.jetbrains.com/issue/KTLC-285)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: [`jakarta.annotation.Nullable`](https://jakarta.ee/specifications/annotations/2.1/apidocs/jakarta.annotation/jakarta/annotation/nullable) または [`jakarta.annotation.Nonnull`](https://jakarta.ee/specifications/annotations/2.1/apidocs/jakarta.annotation/jakarta/annotation/nonnull) を使用しているJava宣言について、コンパイラはKotlin側で宣言されたnull可能性（nullability）を強制するようになりました。これらのアノテーションによってnullableとしてマークされたJava宣言を非nullのKotlin型に代入すると、コンパイラはエラーを報告します。
>
> **Deprecation cycle**:
>
> - 2.2.0: Jakarta null可能性アノテーションが付与されたJava宣言におけるnull可能性の不一致に対して警告を報告
> - 2.4.0: 警告をエラーに引き上げ

### 呼び出し可能参照の修飾子における誤った位置の型引数の報告 {id="report-misplaced-type-arguments-in-callable-reference-qualifiers"}

> **Issue**: [KTLC-388](https://youtrack.jetbrains.com/issue/KTLC-388)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: コンパイラは呼び出し可能参照（callable reference）の左辺をチェックし、内部クラス（inner class）が修飾子の誤った部分に型引数を含んでいる場合にエラーを報告するようになりました。
> 
> 移行するには、各型引数がそれを宣言しているクラスに属するように参照を更新してください。たとえば、`Inner<String, Int>::toString` の代わりに完全な型 `Outer<Int>.Inner<String>::toString` と記述します。
>
> **Deprecation cycle**:
>
> - 2.4.0: 呼び出し可能参照の左辺にある型引数が修飾子の別の部分に属している場合に警告を報告
> - 2.5.0: 警告をエラーに引き上げ

### nullableな上限境界を持つ具現化された型パラメータからのクラスリテラルに対するエラーの報告 {id="report-errors-for-class-literals-from-reified-type-parameters-with-nullable-upper-bounds"}

> **Issue**: [KTLC-370](https://youtrack.jetbrains.com/issue/KTLC-370)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: nullableな上限境界を持つ具現化された（reified）型パラメータに由来する型の式に対して `::class` を使用した場合、コンパイラはエラーを報告するようになりました。そのような式で `::class` を使用する場合は、明示的なnullチェックまたは `!!` 演算子を使用して、まず値を非nullにしてください。
>
> **Deprecation cycle**:
>
> - 2.3.0: nullableな上限境界を持つ具現化された型パラメータに由来する型の式に `::class` が使用された場合に警告を報告
> - 2.4.0: 警告をエラーに引き上げ

### 無名オブジェクト内での宣言前の初期化の禁止 {id="prohibit-initialization-before-declarations-in-anonymous-objects"}

> **Issue**: [KTLC-290](https://youtrack.jetbrains.com/issue/KTLC-290)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: 無名オブジェクトの `init` ブロック内でプロパティを宣言する前にそのプロパティを初期化すると、Kotlinはエラーを報告するようになりました。
> 
> **Deprecation cycle**:
>
> - 2.2.20: 無名オブジェクトの `init` ブロックがプロパティの宣言前にプロパティを初期化している場合に警告を報告
> - 2.4.0: 警告をエラーに引き上げ

### 非抽象Java sealedクラスを使用する `when` 式に対する網羅性の強制 {id="enforce-exhaustiveness-for-when-expressions-with-non-abstract-java-sealed-classes"}

> **Issue**: [KTLC-366](https://youtrack.jetbrains.com/issue/KTLC-366)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: Kotlinは網羅性をより厳密にチェックするようになり、非抽象Java sealedクラスを含む `when` 式を使用する場合に、`else` 分岐またはそのsealedクラス自体に一致する分岐を要求するようになりました。以前は、Java sealedクラス自体を直接インスタンス化できる場合でも、Kotlinはそのような `when` 式を網羅的（exhaustive）として扱うことがありました。
>
> **Deprecation cycle**:
>
> - 2.3.0: 非抽象Java sealedクラスを使用する網羅的でない `when` 式に対して警告を報告
> - 2.4.0: 警告をエラーに引き上げ

### パラメータが多すぎる `getValue()` および `setValue()` 関数への `operator` 修飾子の禁止 {id="prohibit-operator-modifier-on-getvalue-and-setvalue-functions-with-too-many-parameters"}

> **Issue**: [KTLC-289](https://youtrack.jetbrains.com/issue/KTLC-289)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: [`getValue()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.properties/-read-only-property/get-value.html) または [`setValue()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.properties/-read-write-property/set-value.html) 関数に `operator` 修飾子を付与する際、コンパイラはそれらが必要な数の値パラメータを持っているかをチェックするようになりました。`getValue()` 関数は値パラメータを正確に2つ、`setValue()` 関数は正確に3つ持たなければなりません。移行するには、`operator` 修飾子を削除するか、関数のシグネチャを変更してください。
>
> **Deprecation cycle**:
>
> - 2.2.20: 値パラメータが多すぎる `operator` `getValue()` および `setValue()` 関数に対して警告を報告
> - 2.4.0: 警告をエラーに引き上げ

### ジェネリック呼び出しにおける矛盾した型引数の禁止 {id="prohibit-inconsistent-type-arguments-in-generic-calls"}

> **Issue**: [KTLC-373](https://youtrack.jetbrains.com/issue/KTLC-373)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: ジェネリック呼び出しで型引数を指定する際、ある型引数が別の型引数に依存する上限境界の制約に違反している場合、コンパイラはエラーを報告するようになりました。型パラメータ同士が相互に依存している場合は、それらの制約に一致する型引数を使用してください（例: `Container<Alpha, BetaKey>()` ではなく `Container<Alpha, AlphaKey>()` を使用する）。
>
> **Deprecation cycle**:
>
> - 2.3.0: ジェネリック呼び出し内の明示的な型引数が型パラメータ間の上限境界制約に違反している場合に警告を報告
> - 2.4.0: 警告をエラーに引き上げ

### `javaClass` プロパティへの参照の非推奨化 {id="deprecate-references-to-the-javaclass-property"}

> **Issue**: [KTLC-375](https://youtrack.jetbrains.com/issue/KTLC-375)
>
> **Component**: Kotlin/JVM
>
> **Incompatible change type**: source
>
> **Short summary**: Kotlin 2.4.0では、`::class.java` との混同を減らすため、[`javaClass`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.jvm/java-class.html) プロパティへのプロパティ参照が非推奨になりました。オブジェクトの実行時Javaクラスを取得するには `.javaClass` を使用し、Javaクラスの参照を取得するには `::class.java` を使用してください。
>
> **Deprecation cycle**:
>
> - 2.4.0: `javaClass` プロパティへのプロパティ参照に対して警告を報告

### オプトインが必要な暗黙的なenumコンストラクタ呼び出しに対するエラーの報告 {id="report-errors-for-implicit-enum-constructor-calls-that-require-opt-in"}

> **Issue**: [KTLC-359](https://youtrack.jetbrains.com/issue/KTLC-359)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: enumエントリがオプトインを必要とするenumプライマリコンストラクタを暗黙的に呼び出している場合、Kotlinはエラーを報告するようになりました。移行するには、enumクラスまたはそのコンストラクタを呼び出す各enumエントリに `@OptIn` を追加してください。
>
> **Deprecation cycle**:
>
> - 2.2.20: enumエントリがオプトインを必要とするenumプライマリコンストラクタを暗黙的に呼び出している場合に警告を報告
> - 2.4.0: 警告をエラーに引き上げ

### enumエントリに対する `inline` 修飾子の禁止 {id="forbid-inline-modifier-on-enum-entries"}

> **Issue**: [KTLC-361](https://youtrack.jetbrains.com/issue/KTLC-361)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: enumエントリに `inline` 修飾子を使用すると、Kotlinはエラーを報告するようになりました。
>
> **Deprecation cycle**:
>
> - 2.3.0: enumエントリに `inline` 修飾子が使用された場合に警告を報告
> - 2.4.0: 警告をエラーに引き上げ

### アノテーション呼び出しおよびパラメータデフォルト値以外での配列リテラルの禁止 {id="prohibit-array-literals-outside-annotation-calls-and-parameter-defaults"}

> **Issue**: [KTLC-369](https://youtrack.jetbrains.com/issue/KTLC-369)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: アノテーション呼び出しおよびアノテーションパラメータのデフォルト値以外で配列リテラルを使用すると、エラーが発生するようになりました。移行するには、`arrayOf(...)` を使用してください（例: `Roles(["admin", "user"])` ではなく `Roles(arrayOf("admin", "user"))` を使用する）。
> 
> **Deprecation cycle**:
>
> - 2.3.0: アノテーション呼び出しおよびアノテーションパラメータのデフォルト値以外での配列リテラルに対して警告を報告
> - 2.4.0: 警告をエラーに引き上げ

### CLIコンパイラモードにおける `_root_ide_package_` の禁止 {id="prohibit-root-ide-package-in-cli-compiler-mode"}

> **Issue**: [KTLC-378](https://youtrack.jetbrains.com/issue/KTLC-378)
>
> **Component**: Compiler
>
> **Incompatible change type**: source
>
> **Short summary**: CLIコンパイラモードでIDE専用の `_root_ide_package_` 修飾子を使用すると、エラーが発生するようになりました。
>
> **Deprecation cycle**:
>
> - 2.3.20: CLIコンパイラモードでの `_root_ide_package_` 参照に対して警告を報告
> - 2.4.0: 警告をエラーに引き上げ

### vararg変換を伴う関数参照の等価性の修正 {id="correct-equality-for-function-references-with-vararg-conversions"}

> **Issue**: [KTLC-385](https://youtrack.jetbrains.com/issue/KTLC-385)
>
> **Component**: Kotlin/JVM
>
> **Incompatible change type**: behavioral
>
> **Short summary**: Kotlin/JVMは、異なる変換を伴う関数参照を非等価として扱うようになりました。以前は、同じ関数参照が別の変換も使用している場合、Kotlin/JVMは等価性チェックにおいてvararg（可変長引数）変換を無視していたため、一方のみがvararg変換を使用している場合でも `getDefault(::foo) == getDefaultAndVararg(::foo)` が `true` を返すことがありました。
>
> **Deprecation cycle**:
>
> - 2.4.0: 新しい動作を導入

### コンパニオンオブジェクトへのアクセスに対するオプトインの強制 {id="enforce-opt-in-for-companion-object-access"}

> **Issue**: [KTLC-386](https://youtrack.jetbrains.com/issue/KTLC-386)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: クラス名参照がオプトインを必要とするコンパニオンオブジェクトに解決される場合、Kotlinはオプトインエラーを報告するようになりました。例えば、`C` がオプトインアノテーションでマークされたコンパニオンオブジェクトに解決される場合、`val p = C` にはオプトインが必要です。
>
> **Deprecation cycle**:
>
> - 2.3.20: コンパニオンオブジェクトへのアクセスにオプトインが必要な場合に警告を報告
> - 2.4.0: `ERROR` レベルのオプトイン要件に対して警告をエラーに引き上げ

### ネストされたジェネリック引数を持つスーパータイプからの型不一致の報告 {id="report-type-mismatches-from-supertypes-with-nested-generic-arguments"}

> **Issue**: [KTLC-372](https://youtrack.jetbrains.com/issue/KTLC-372)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: ネストされたジェネリック引数を持つスーパータイプが関与する型の不一致をコンパイラが検出した場合、Kotlinはエラーを報告するようになりました。以前はコンパイラがこの不一致を見逃すことがあり、後から `ClassCastException` で失敗していました。移行するには、レシーバーのジェネリック型に一致する型引数を使用するか、明示的な型引数を削除してコンパイラが推論できるようにしてください。
>
> **Deprecation cycle**:
>
> - 2.4.0: ネストされたジェネリック引数を持つスーパータイプが関与する型の不一致に対してエラーを報告

### アクセス不可能な宣言を含む推論された型の禁止 {id="prohibit-inferred-types-with-inaccessible-declarations"}

> **Issue**: [KTLC-363](https://youtrack.jetbrains.com/issue/KTLC-363)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: 現在のスコープでアクセス不可能な宣言を含む推論された型を使用すると、エラーが発生するようになりました。
>
> **Deprecation cycle**:
>
> - 2.3.0: 推論された型に現在のスコープでアクセス不可能な宣言が含まれている場合に警告を報告
> - 2.4.0: 警告をエラーに引き上げ

## 標準ライブラリ {id="standard-library"}

### `kotlin.io.readLine()` 関数の非推奨化 {id="deprecate-kotlin-io-readline-function"}

> **Issue**: [KTLC-394](https://youtrack.jetbrains.com/issue/KTLC-394)
>
> **Component**: kotlin-stdlib
>
> **Incompatible change type**: source
>
> **Short summary**: [`kotlin.io.readLine()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io/read-line.html) 関数は非推奨となりました。`readLine()!!` の代わりに [`readln()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io/readln.html) 関数を使用し、`readLine()` の代わりに [`readlnOrNull()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io/readln-or-null.html) 関数を使用してください。
>
> **Deprecation cycle**:
>
> - 2.4.0: `kotlin.io.readLine()` の使用時に警告を報告

### `AbstractCoroutineContextKey` および関連APIの非推奨化 {id="deprecate-abstractcoroutinecontextkey-and-related-apis"}

> **Issue**: [KT-84970](https://youtrack.jetbrains.com/issue/KT-84970)
>
> **Component**: kotlin-stdlib
>
> **Incompatible change type**: source
>
> **Short summary**: [`AbstractCoroutineContextKey`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.coroutines/-abstract-coroutine-context-key/) クラスおよびその関連APIは、Kotlin 1.3以降実験的（experimental）でしたが、エラーが発生しやすいことが判明しました。この理由から、このクラスおよび関連する [`getPolymorphicElement()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.coroutines/get-polymorphic-element.html) と [`minusPolymorphicKey()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.coroutines/minus-polymorphic-key.html) 関数は非推奨となりました。
>
> **Deprecation cycle**:
>
> - 2.4.0: 非推奨となったAPIの使用時に警告を報告

### 無限の境界に対する `Random.nextDouble()` のコントラクト変更 {id="change-random-nextdouble-contract-for-infinite-bounds"}

> **Issue**: [KT-84368](https://youtrack.jetbrains.com/issue/KT-84368)
>
> **Component**: kotlin-stdlib
>
> **Incompatible change type**: behavioral
>
> **Short summary**: ドキュメントに記載されている [`Random.nextDouble(until)`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.random/-random/next-double.html) のコントラクト（仕様）において、`until` 境界が有限であることが求められるようになりました。代わりに有限の境界を使用してください。
>
> **Deprecation cycle**:
>
> - 2.4.0: 新しい動作を有効化

## ツール {id="tools"}

### レガシーKotlin/JSコンパイラタイプ選択APIの非推奨化 {id="deprecate-legacy-kotlin-js-compiler-type-selection-apis"}

> **Issue**: [KT-64275](https://youtrack.jetbrains.com/issue/KT-64275), [KT-84753](https://youtrack.jetbrains.com/issue/KT-84753)
>
> **Component**: Gradle
>
> **Incompatible change type**: source
>
> **Short summary**: Kotlin 2.4.0では、レガシーKotlin/JSコンパイラタイプの選択に関連する非推奨のGradle APIが削除されました。
> 
> さらに、`KotlinJsCompilerType` 列挙型およびコンパイラタイプパラメータを持つ `KotlinProjectExtension.js()` オーバーロードが非推奨となりました。移行するには、`js()` ターゲット宣言からコンパイラタイプの引数を削除し、代わりに `js {}` ブロックを使用してください。
>
> **Deprecation cycle**:
>
> - 1.8.0: レガシーKotlin/JSコンパイラタイプの定数を非推奨化
> - 2.4.0: 非推奨のレガシーコンパイラタイプAPIを削除し、`KotlinJsCompilerType` またはコンパイラタイプパラメータを持つ `KotlinProjectExtension.js()` オーバーロードの使用時に警告を報告

### Kotlin Android拡張における `sourceSets` の非推奨化 {id="deprecate-sourcesets-in-the-kotlin-android-extension"}

> **Issue**: [KT-74451](https://youtrack.jetbrains.com/issue/KT-74451), [KT-88380](https://youtrack.jetbrains.com/issue/KT-88380)
>
> **Component**: Gradle
>
> **Incompatible change type**: source
>
> **Short summary**: `KotlinAndroidExtension` インターフェースおよび `KotlinAndroidProjectExtension` クラスの `sourceSets` プロパティが非推奨となりました。移行するには、代わりにAndroid Gradleプラグインの `android { sourceSets { ... } }` ブロックを通じてソースセットを設定してください。また、`KotlinAndroidProjectExtension` の `sourceSets {}` 関数も `ERROR` レベルで非推奨となりました。移行するには、[Android Gradleプラグインの組み込みKotlinサポート（built-in Kotlin）](https://developer.android.com/build/migrate-to-built-in-kotlin)を使用してください。
>
> **Deprecation cycle**:
>
> - 2.4.0: `KotlinAndroidProjectExtension` から `sourceSets` にアクセスした場合に警告を報告
> - 2.5.0: 警告をエラーに引き上げ

### Kotlin/Native Appleフレームワーク用のconsumable configurationsの削除 {id="remove-consumable-configurations-for-kotlin-native-apple-frameworks"}

> **Issue**: [KT-74503](https://youtrack.jetbrains.com/issue/KT-74503), [KT-82230](https://youtrack.jetbrains.com/issue/KT-82230)
>
> **Component**: Gradle
>
> **Incompatible change type**: source
>
> **Short summary**: Kotlin 2.4.0では、Kotlin/Native Appleフレームワークを発信アーティファクト（outgoing artifacts）として公開する、生成されたconsumableなGradle configurations（消費可能な構成）が削除されました。
>
> **Deprecation cycle**:
>
> - 2.4.0: Kotlin/Native Appleフレームワーク用のconsumable configurationsを削除

### Kotlin Gradleプラグインから非推奨のタスク、コンパイル、DSL APIを削除 {id="remove-deprecated-task-compilation-and-dsl-apis-from-the-kotlin-gradle-plugin"}

> **Issue**: [KT-85509](https://youtrack.jetbrains.com/issue/KT-85509)
>
> **Component**: Gradle
>
> **Incompatible change type**: source
>
> **Short summary**: Kotlin 2.4.0では、Kotlin Gradleプラグインの以下の非推奨APIが削除されました。
>
> コンパイルタスク設定API:
>   * `KotlinJvmCompile.parentKotlinOptions`
>   * `KotlinJvmCompile.moduleName`
>   * `KotlinJvmFactory.createKotlinJvmOptions()`
>   * `KotlinCompile` および `Kotlin2JsCompile` タスクの `BaseKotlinCompile.moduleName`
> 
> Kotlin Multiplatform階層およびターゲットAPI:
>   * `DeprecatedKotlinTargetHierarchyDsl`
>   * `KotlinMultiplatformExtension.targetHierarchy`
>   * `KotlinTargetComponent.sourcesArtifacts`
>   * `KotlinTarget.sourceSets`
>   * `KotlinHierarchyBuilder.withoutCompilations()`
>   * `KotlinHierarchyBuilder.filterCompilations()`
>   * `KotlinHierarchyBuilder.withWasm()`
>   * `KotlinCompilation.defaultSourceSetName`
> 
> KotlinコンパイルタスクAPI:
>   * `KotlinCompilation.compileKotlinTaskProvider`
>   * `KotlinCompilation.compileKotlinTask`
>
> Kotlin依存関係ハンドラーAPI:
>   * `KotlinDependencyHandler.enforcedPlatform()`
>   * `KotlinDependencyHandler.platform()`
> その他の非推奨タスクおよび拡張API:
>   * `KaptExtension.processors`
>   * `KotlinTest.excludes`
>   * `KotlinTest.fileResolver`
>   * `KotlinTest.execHandleFactory`
>   * `IncrementalSyncTask.destinationDir`
>
> 移行するには、これらのAPIの使用を取りやめ、非推奨診断で提案されている代替手段を使用してください。
>
> **Deprecation cycle**:
>
> - 2.4.0: 非推奨のAPIを削除

### 縮小されたクラスパススナップショットの明示的設定の非推奨化 {id="deprecate-explicit-shrunk-classpath-snapshot-configuration"}

> **Issue**: [KT-75837](https://youtrack.jetbrains.com/issue/KT-75837), [KT-83937](https://youtrack.jetbrains.com/issue/KT-83937)
>
> **Component**: Build tools API 
>
> **Incompatible change type**: source, behavioral
>
> **Short summary**: `JvmSnapshotBasedIncrementalCompilationConfiguration` の設定パラメータ `shrunkClasspathSnapshot` が非推奨となりました。縮小されたクラスパススナップショット（shrunk classpath snapshot）は内部のインクリメンタルコンパイルキャッシュであるため、コンパイラがインクリメンタルコンパイラメタデータの `workingDirectory` の下で自動的に作成および管理するようになりました。移行するには、`shrunkClasspathSnapshot` プロパティに値を渡す代わりに、`shrunkClasspathSnapshot` を受け取らない `snapshotBasedIcConfigurationBuilder()` または `.snapshotBasedIcConfiguration()` オーバーロードを使用して、自動管理されるスナップショットファイルを利用してください。
>
> **Deprecation cycle**:
>
> - 2.4.0: `shrunkClasspathSnapshot` の使用時に警告を報告
> - 2.5.0: 警告をエラーに引き上げ。`shrunkClasspathSnapshot` を提供またはアクセスするコードはコンパイルできなくなります

### 重複したABI検証Gradle DSL要素の削除 {id="remove-redundant-abi-validation-gradle-dsl-elements"}

> **Issue**: [KT-80685](https://youtrack.jetbrains.com/issue/KT-80685)
>
> **Component**: Gradle
>
> **Incompatible change type**: source
>
> **Short summary**: Kotlin 2.4.0では、[ABI検証（ABI validation）](gradle-binary-compatibility-validation.md)のGradle DSLが簡素化され、冗長な設定項目が削除されました。移行するには、`abiValidation { legacyDump { ... } }` の代わりに `abiValidation {}` で直接レポート設定を行い、`abiValidation { klib { enabled = ... } }` を削除し、`klib.keepUnsupportedTargets` の代わりに `keepLocallyUnsupportedTargets` を使用してください。
>
> **Deprecation cycle**:
>
> - 2.4.0: 冗長なABI検証DSL要素を削除

### 廃止されたComposeコンパイラGradleプラグインオプションの非推奨化 {id="deprecate-obsolete-compose-compiler-gradle-plugin-options"}

> **Issue**: [KT-85343](https://youtrack.jetbrains.com/issue/KT-85343), [KT-85345](https://youtrack.jetbrains.com/issue/KT-85345)
>
> **Component**: Gradle
>
> **Incompatible change type**: source, binary
>
> **Short summary**: Kotlin 2.4.0では、以下の非推奨となったComposeコンパイラGradleプラグインのオプションを使用すると、エラーが報告されるようになりました。
>
> * `generateFunctionKeyMetaClasses`
> * `enableIntrinsicRemember`
> * `enableNonSkippingGroupOptimization`
> * `enableStrongSkippingMode`
> * `stabilityConfigurationFile`
> * `ComposeFeatureFlag.StrongSkipping`
> * `ComposeFeatureFlag.IntrinsicRemember`
>
> 非推奨の機能オプションの代わりに `featureFlags` を使用し、`stabilityConfigurationFile` の代わりに `stabilityConfigurationFiles` を使用してください。また、`ComposeFeatureFlag.StrongSkipping` および `ComposeFeatureFlag.IntrinsicRemember` オプションはデフォルトで有効になったため、設定から削除してください。
>
> **Deprecation cycle**:
>
> - 2.0.20: `enableIntrinsicRemember`、`enableNonSkippingGroupOptimization`、`enableStrongSkippingMode` に対して警告を報告
> - 2.1.0: `stabilityConfigurationFile` に対して警告を報告
> - 2.4.0: 警告をエラーに引き上げ
> - 2.5.0: `ComposeFeatureFlag.StrongSkipping` および `ComposeFeatureFlag.IntrinsicRemember` オプションを削除

### `ComposeFeatureFlag.OptimizeNonSkippingGroups` および `ComposeFeatureFlag.PausableComposition` オプションの非推奨化 {id="deprecate-the-composefeatureflag-optimizenonskippinggroups-and-composefeatureflag-pausablecomposition-options"}

> **Issue**: [KT-85343](https://youtrack.jetbrains.com/issue/KT-85343), [KT-85345](https://youtrack.jetbrains.com/issue/KT-85345)
>
> **Component**: Gradle
>
> **Incompatible change type**: source, binary
>
> **Short summary**: ComposeコンパイラGradleプラグインの `ComposeFeatureFlag.OptimizeNonSkippingGroups` および `ComposeFeatureFlag.PausableComposition` オプションは、これらの機能がデフォルトで有効になったため非推奨となりました。これらを設定から削除してください。
>
> **Deprecation cycle**:
>
> - 2.4.0: `ComposeFeatureFlag.OptimizeNonSkippingGroups` および `ComposeFeatureFlag.PausableComposition` の使用時に警告を報告
> - 2.5.0: 警告をエラーに引き上げ

### 廃止されたKotlin/Native GradleタスクAPIに対するエラーの報告 {id="report-errors-for-obsolete-kotlin-native-gradle-task-apis"}

> **Issue**: [KT-85510](https://youtrack.jetbrains.com/issue/KT-85510), [KT-88813](https://youtrack.jetbrains.com/issue/KT-88813)
>
> **Component**: Gradle
>
> **Incompatible change type**: source, binary
>
> **Short summary**: 以下の非推奨となったKotlin/Native GradleタスクAPIを使用すると、エラーが報告されるようになりました。
>
> `AbstractKotlinNativeCompile` のプロパティ:
>
> * `additionalCompilerOptions`
> * `languageSettings`
> * `progressiveMode`
>
> `KotlinNativeCompile` のプロパティ:
>
> * `moduleName`
> * `konanDataDir`
> * `konanHome`
> * `languageVersion`
> * `apiVersion`
> * `enabledLanguageFeatures`
> * `optInAnnotationsInUse`
> * `additionalCompilerOptions`
>
> `CInteropProcess` のプロパティ:
>
> * `outputFile`
> * `konanDataDir`
> * `konanHome`
> * `defFile`
>
> `KotlinNativeLink` のプロパティ:
>
> * `languageSettings`
> * `additionalCompilerOptions`
> * `konanDataDir`
> * `konanHome`
>
> さらに、`KotlinNativeLink.compilation` プロパティが削除されました。
>
> **Deprecation cycle**:
>
> - 2.4.0: 非推奨のKotlin/Native GradleタスクAPIに対してエラーを報告、`KotlinNativeLink.compilation` プロパティを削除
> - 2.5.0: 非推奨のKotlin/Native GradleタスクAPIを削除、または提示されている場合は `ReplaceWith` の提案に従って移行

### コンパイラ引数の値の大文字小文字の不一致に対する警告の報告 {id="report-warnings-for-case-mismatches-in-compiler-argument-values"}

> **Issue**: [KT-86059](https://youtrack.jetbrains.com/issue/KT-86059)
>
> **Component**: Build tools API
>
> **Incompatible change type**: source
>
> **Short summary**: 固定の値セットを受け取るコンパイラ引数は、以前は大文字小文字の扱いが一貫していませんでした（任意のケースを受け付けるものもあれば、完全一致を要求するものもありました）。[Build tools API](build-tools-api.md) では、これらの値に対して任意の大文字小文字を受け付けるようになりましたが、警告（例: `Case mismatch for -module-kind: expected 'commonjs', got 'CommonJS'`）を報告するようになりました。移行するには、[コンパイラリファレンス](compiler-reference.md)に記載されている引数の大文字小文字を使用してください。
>
> **Deprecation cycle**:
>
> - 2.4.20: コンパイラ引数の値の大文字小文字が期待される値と一致しない場合に警告を報告