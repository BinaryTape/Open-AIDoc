[//]: # (title: Kotlin 2.5.x 互換性ガイド)

_[言語をモダンに保つ（Keeping the Language Modern）](kotlin-evolution-principles.md)_ および _[快適なアップデート（Comfortable Updates）](kotlin-evolution-principles.md)_ は、Kotlin言語設計における基本原則の一部です。前者は言語の進化を妨げる構文を削除すべきであるとし、後者はコードの移行を可能な限りスムーズにするために、そのような削除については事前に十分周知されるべきであるとしています。

言語の変更点の多くは、アップデートの変更履歴やコンパイラの警告など、他のチャネルを通じてすでに発表されていますが、本ドキュメントではそれらすべてをまとめ、Kotlin 2.4 から Kotlin 2.5 への完全な移行リファレンスを提供します。また、本ドキュメントにはツール関連の変更に関する情報も含まれています。

## 基本用語 {id="basic-terms"}

本ドキュメントでは、いくつかの種類の互換性を定義します。

- _ソース（source）_: ソース非互換の変更により、以前は問題なく（エラーや警告なしで）コンパイルできていたコードがコンパイルできなくなります。
- _バイナリ（binary）_: 2つのバイナリアーティファクトを入れ替えてもロードエラーやリンケージエラーが発生しない場合、それらはバイナリ互換であると見なされます。
- _振る舞い（behavioral）_: 変更を適用する前後で同じプログラムが異なる振る舞いを示す場合、振る舞い非互換であると見なされます。

これらの定義は純粋なKotlinに対してのみ適用されることに注意してください。他の言語の観点（例えば Java など）からのKotlinコードの互換性は、本ドキュメントの対象外です。

## 言語（Language） {id="language"}

<!--
### Title {id="title"}

> **Issue**: [KT-NNNNN](https://youtrack.jetbrains.com/issue/KT-NNNNN)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**:
>
> **Deprecation cycle**:
>
> - 2.4.0: report a warning
> - 2.5.0: raise the warning to an error
-->

### 明示的非null許容型およびフレキシブル型における型の変異性競合をエラーとして報告 {id="report-type-variance-conflicts-in-definitely-non-nullable-and-flexible-types"}

> **Issue**: [KTLC-392](https://youtrack.jetbrains.com/issue/KTLC-392)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: `T & Any` などの[明示的非null許容型（definitely non-nullable type）](generics.md#definitely-non-nullable-types)の内部で、宣言された変異性（variance）と矛盾する位置に型パラメータが使用されている場合、コンパイラが変異性の競合エラーを報告するようになりました。また、Javaの呼び出しから推論された `T!` 型のようなフレキシブル型（flexible type）内部での変異性の競合に対しても、コンパイラはこのエラーを報告します。これまではコンパイラがこれらの型をチェックしていなかったため、誤って変異性の制約に違反してしまう可能性がありました。
>
> **Deprecation cycle**:
>
> - 2.5.0: 明示的非null許容型およびフレキシブル型における型の変異性競合をエラーとして報告

### `toString()`、`equals()`、`hashCode()` という名前の関数の継承実装の競合を報告 {id="report-conflicting-inherited-implementations-of-functions-named-tostring-equals-or-hashcode"}

> **Issue**: [KTLC-415](https://youtrack.jetbrains.com/issue/KTLC-415)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: クラスが複数の委譲インターフェースを介して共通のスーパーインターフェースから同じ関数を継承する場合、そのクラスには該当関数の実装が複数存在することになるため、コンパイラはエラーを報告します。以前は、拡張レシーバやコンテキストパラメータを持つ `toString()`、`equals()`、`hashCode()` という名前の関数について、コンパイラがそれらを `Any` の対応する関数として扱っていたため、このエラーを報告していませんでした。移行するには、クラス内でその関数を明示的にオーバーライドしてください。
>
> **Deprecation cycle**:
>
> - 2.5.0: そのような関数の継承実装の競合をエラーとして報告

### 等価性チェック後の不健全な非nullスマートキャストを無効化 {id="disable-unsound-non-null-smart-casts-after-equality-checks"}

> **Issue**: [KTLC-410](https://youtrack.jetbrains.com/issue/KTLC-410)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: 等価性（`==`）または同一性（`===`）のチェック後、もう一方のオペランドがnull許容の上限境界を持つ型パラメータ型やJava由来のフレキシブル型であった場合、コンパイラがnull許容オペランドを非null型にスマートキャストすることがありました。これらのスマートキャストは不健全（unsound）であり、実行時に `NullPointerException` を引き起こす可能性がありました。
>
> 型パラメータは非nullの上限境界を持つ場合にのみ非nullとして扱われ、フレキシブル型はnull許容として扱われるようになりました。その結果、これらのスマートキャストに依存していたコードはコンパイルできなくなります。移行するには、明示的なnullチェックを追加するか、関連するJava宣言に `@NotNull` をアノテーションしてください。
>
> **Deprecation cycle**:
>
> - 2.5.0: 不健全なスマートキャストを無効化

### `expect` および `actual` アノテーション解決後の式に対する重複アノテーションを報告 {id="report-repeated-annotations-on-expressions-after-expect-and-actual-annotation-resolution"}

> **Issue**: [KTLC-409](https://youtrack.jetbrains.com/issue/KTLC-409)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: マルチプラットフォームプロジェクトにおいて、同一の式に付与された2つのアノテーションが、特定のプラットフォーム上で同じ非繰り返しアノテーションクラスに解決される場合、コンパイラは `REPEATED_ANNOTATION` エラーを報告するようになりました。例えば、`expect annotation class` が、すでに同じ式に適用されている別のアノテーションクラスへの `typealias` 宣言によって actual 化された場合にこれが発生します。
>
> **Deprecation cycle**:
>
> - 2.5.0: `expect` および `actual` アノテーション解決後に重複することになる式上のアノテーションをエラーとして報告

### 境界のない具象化された型パラメータに対するクラスリテラルの型を変更 {id="change-the-type-of-class-literals-for-unbounded-reified-type-parameters"}

> **Issue**: [KTLC-360](https://youtrack.jetbrains.com/issue/KTLC-360)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: 非nullの上限境界を持たない具象化された（reified）型パラメータ `T` に対して、`T::class` 式の型が `KClass<T>` から `KClass<T & Any>` に変更されます。以前の型は `KClass` 型パラメータの上限境界に違反していました。[`.java`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.jvm/java.html) 拡張プロパティのシグネチャも `KClass<T & Any>.java: Class<T>` に変更されます。
>
> `T::class` の動作は変わりませんが、まれなケースとして、新しい型によって型の不一致が発生したり、コンパイラが異なるオーバーロードを選択したりする可能性があります。例えば、`T::class.java` を明示的な型のない変数に代入すると、変数の型は `Class<T>` ではなく `Class<T & Any>` になります。移行するには、`val c: Class<T> = T::class.java` のように期待される型を明示的に指定するか、呼び出される関数の型引数を明示的に指定してください。
>
> **Deprecation cycle**:
>
> - 2.5.0: 境界のない具象化された型パラメータのクラスリテラルに対して新しい型を導入

### `!!` 演算子適用後も交差型の上限境界を維持 {id="preserve-upper-bounds-of-intersection-types-after-the-operator"}

> **Issue**: [KTLC-405](https://youtrack.jetbrains.com/issue/KTLC-405)
>
> **Component**: Core language
>
> **Incompatible change type**: source, binary
>
> **Short summary**: Kotlin は、上限境界を持つ交差型（intersection type）である式に対して [not-null アサーション演算子 `!!`](null-safety.md#not-null-assertion-operator) を使用した場合の型推論を修正しました。以前はコンパイラが上限境界を保持していなかったため、`fun <T : Number> select(vararg t: T): T?` に対して、`select(1.0, 1L)!!` の型は `Number` ではなく `Any` に近似されていました。
>
> その結果、明示的な型を持たない宣言は、より正確な型を取得できるようになります。これにより、既存のコードで型の不一致が発生したり、再コンパイル後に公開宣言のシグネチャが変更されたりする可能性があります。以前の型を維持したい場合は、型を明示的に指定してください。
>
> **Deprecation cycle**:
>
> - 2.5.0: 新しい動作を有効化

### ローカル宣言の前の `error` を修飾子として構文解析 {id="parse-error-before-local-declarations-as-a-modifier"}

> **Issue**: [KTLC-420](https://youtrack.jetbrains.com/issue/KTLC-420)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: [リッチエラーのプロポーザル（rich errors proposal）](https://github.com/Kotlin/KEEP/blob/main/proposals/KEEP-0462-rich-errors.md) により、ソフトキーワード修飾子として `error` が導入されます。Kotlin 2.5.0 以降、スタンドアロンの `error` 式の直後にローカルクラスまたはローカル関数の宣言が続く場合、パーサーは `error class NoData` のように、`error` をその宣言の修飾子として扱います。その結果、ローカル宣言の直前でスタンドアロンの `error` 式を使用しているコードはコンパイルできなくなります。
>
> **Deprecation cycle**:
>
> - 2.5.0: ローカル宣言の前の `error` を修飾子として構文解析

### コンパイル時定数評価によって生成される NaN 値を正規化 {id="normalize-nan-values-produced-by-compile-time-constant-evaluation"}

> **Issue**: [KTLC-419](https://youtrack.jetbrains.com/issue/KTLC-419)
>
> **Component**: Core language
>
> **Incompatible change type**: behavioral
>
> **Short summary**: 例えば `const val` プロパティの初期化子やアノテーション引数などでコンパイラが定数式を評価して `NaN` になる場合、常に標準の `Float.NaN` または `Double.NaN` のビットパターンを生成するようになりました。以前は、そのような `NaN` 値のビットパターンはコードがコンパイルされたプラットフォームに依存していました。この変更は、`.toRawBits()` 関数などを通じて `NaN` 値の正確なビットパターンに依存しているコードにのみ影響します。
>
> 以前の動作を使用するには、コンパイラオプション `-Xdo-not-normalize-nan-values-in-const-context` を追加してください。
>
> **Deprecation cycle**:
>
> - 2.5.0: 新しい動作を有効化

### コンストラクタ呼び出しにおけるアクセス不能な型の暗黙的な使用を禁止 {id="prohibit-implicit-usages-of-inaccessible-types-in-constructor-calls"}

> **Issue**: [KTLC-398](https://youtrack.jetbrains.com/issue/KTLC-398)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: コンストラクタ呼び出しが、コンパイラから利用できない間接的な依存関係にある型を暗黙的に使用している場合、コンパイラはエラーを報告するようになりました。例えば、自モジュールが依存していないモジュールの `Missing` クラスを `Middle` クラスが継承している場合、`Middle()` の呼び出しはエラーになります。以前はこのようなコードもコンパイル可能でしたが、推論される型が推移的依存関係の存在に左右され、不整合が生じる可能性がありました。移行するには、アクセス不能な型を宣言しているモジュールへの明示的な依存関係を追加してください。
>
> この変更は、アクセス不能な型への他の暗黙的な参照に対する同様の変更に続くものです。詳細については、[KTLC-384](compatibility-guide-24.md#forbid-implicit-references-to-inaccessible-types) を参照してください。
>
> **Deprecation cycle**:
>
> - 2.2.0: コンストラクタ呼び出しにおけるアクセス不能な型の暗黙的な使用に対して警告を報告
> - 2.5.0: 警告をエラーに引き上げ

### 型演算子および型パラメータ境界における上限境界違反を報告 {id="report-upper-bound-violations-in-type-operators-and-type-parameter-bounds"}

> **Issue**: [KTLC-358](https://youtrack.jetbrains.com/issue/KTLC-358)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: コンパイラは、`as` および `is` 型演算子内の型、ならびに `where` 節を含む型パラメータ境界に対して、`UPPER_BOUND_VIOLATED` エラーを報告するようになりました。以前はコンパイラがこれらの違反を報告していなかったため、無効な型や `ClassCastException` などの実行時例外が発生する可能性がありました。例えば、`interface Consumer<T : Consumer<T>>` に対して、`Any` は `Consumer<Any>` のサブタイプではないため、`Impl() as Consumer<Any>` というキャストはエラーになります。
>
> **Deprecation cycle**:
>
> - 2.3.0: 型演算子および型パラメータ境界における上限境界違反に対して警告を報告
> - 2.5.0: 警告をエラーに引き上げ

### enum エントリおよびプライマリコンストラクタプロパティでの `external` 修飾子を禁止 {id="forbid-external-modifier-on-enum-entries-and-primary-constructor-properties"}

> **Issue**: [KTLC-389](https://youtrack.jetbrains.com/issue/KTLC-389)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: Kotlin はどのプラットフォームでも `external` プロパティをサポートしていません。しかし、コンパイラは enum エントリおよびプライマリコンストラクタで宣言されたプロパティにおいて `external` 修飾子を許可していました。そのようなコードは実行時に失敗するか、`external` 修飾子が無視されていました。現在、これらのケースで `external` 修飾子を使用すると、コンパイラはエラーを報告します。移行するには、`external` 修飾子を削除してください。
>
> **Deprecation cycle**:
>
> - 2.4.0: enum エントリおよびプライマリコンストラクタプロパティで `external` 修飾子が使用された場合に警告を報告
> - 2.5.0: 警告をエラーに引き上げ

### 呼び出し可能参照の左辺における競合する射影を禁止 {id="prohibit-conflicting-projections-in-the-left-hand-side-of-callable-references"}

> **Issue**: [KTLC-393](https://youtrack.jetbrains.com/issue/KTLC-393)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: コンパイラは、型参照と同様の方法で、呼び出し可能参照（callable reference）の左辺にある射影（projection）をチェックするようになりました。射影が対応する型パラメータの宣言された変異性と競合する場合、エラーを報告します。例えば、`interface Out<out X>` に対する `Out<in CharSequence>::func` の参照はエラーになります。以前は、このようなコードもコンパイル可能でしたが、コンパイラバックエンドで失敗するか、エラー型が生成されていました。移行するには、射影を削除するか、`*` に置き換えてください。
>
> **Deprecation cycle**:
>
> - 2.4.0: 呼び出し可能参照の左辺にある冗長な射影に対して警告を報告し、競合する射影に対して非推奨の警告を報告
> - 2.5.0: 競合する射影に対する非推奨の警告をエラーに引き上げ

### インポート時の外部クラスの非推奨を報告 {id="report-deprecations-of-outer-classes-in-imports"}

> **Issue**: [KTLC-397](https://youtrack.jetbrains.com/issue/KTLC-397)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: ネストされた宣言をインポートする際、外部クラス（outer class）が非推奨になっている場合、コンパイラがその非推奨を報告するようになりました。例えば、`C` クラスが非推奨である場合、コンパイラは `import my.C.Companion.a` に対して非推奨を報告します。以前は、コンパイラはこのようなケースで非推奨を報告していませんでした。
>
> **Deprecation cycle**:
>
> - 2.4.20: 欠落していた非推奨を報告。`ERROR` または `HIDDEN` レベルの非推奨に対して警告を報告
> - 2.5.0: `ERROR` および `HIDDEN` レベルの非推奨をエラーとして報告

### 修飾子のパッケージ部分に対するアノテーション、型引数、および括弧を禁止 {id="prohibit-annotations-type-arguments-and-parentheses-on-package-parts-of-qualifiers"}

> **Issue**: [KTLC-396](https://youtrack.jetbrains.com/issue/KTLC-396)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: 修飾された式のパッケージ部分に対してアノテーション、型引数、または括弧を使用した場合（例: `part1<Int>.part2.foo()` や `(@MyAnnotation part1.part2).foo()`）、コンパイラはエラーを報告するようになりました。パッケージは型引数やアノテーションを持つことができず、式としても使用できないため、このような構文には効果がありませんでした。移行するには、それらを削除してください。
>
> **Deprecation cycle**:
>
> - 2.4.20: 修飾子のパッケージ部分に対するアノテーション、型引数、および括弧に対して警告を報告
> - 2.5.0: 警告をエラーに引き上げ

### 型パラメータの上限境界を介した再帰的なインラインバリュークラスを禁止 {id="prohibit-recursive-inline-value-classes-through-type-parameter-upper-bounds"}

> **Issue**: [KTLC-401](https://youtrack.jetbrains.com/issue/KTLC-401)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: Kotlin は、`value class Rec(val x: Rec)` のように、基礎となる型が再帰的であるインラインバリュークラスをすでに禁止しています。コンパイラは、`value class V<T : V<T>>(val value: T)` のように、型パラメータの上限境界を介して再帰が発生する場合にもエラーを報告するようになりました。以前は、このような宣言はバックエンドによって動作が異なり、JVM では動作しましたが、Kotlin/Native ではコンパイルが終了しなくなる原因となっていました。
>
> **Deprecation cycle**:
>
> - 2.4.20: 型パラメータの上限境界を介して再帰的になっているインラインバリュークラスに対して警告を報告
> - 2.5.0: 警告をエラーに引き上げ

### デリゲート、複合代入、および呼び出し可能参照におけるコンパニオンオブジェクトへのアクセスに対する非推奨およびオプトインのエラーを報告 {id="report-deprecation-and-opt-in-errors-for-companion-object-access-in-delegates-augmented-assignments-and-callable-references"}

> **Issue**: [KTLC-408](https://youtrack.jetbrains.com/issue/KTLC-408)
>
> **Component**: Core language
>
> **Incompatible change type**: source
>
> **Short summary**: クラス名がそのコンパニオンオブジェクトを暗黙的に参照している場合、コンパニオンオブジェクトが非推奨であるかオプトインが必要であれば、コンパイラは非推奨およびオプトインのエラーを報告します。
> 
> 以前は、`val x by C` などのプロパティデリゲート内、`C += ""` などの複合代入の左辺、あるいは `C::foo` などの一部の呼び出し可能参照の左辺でこのようなアクセスが発生した場合、コンパイラはこれらのエラーを報告していませんでした。
>
> **Deprecation cycle**:
>
> - 2.4.20: そのようなコンパニオンオブジェクトアクセスに対して非推奨の警告を報告
> - 2.5.0: 非推奨およびオプトインのエラーを報告

### `-language-version=2.0` のサポートを廃止 {id="drop-support-for-language-version-2-0"}

> **Issue**: [KT-86132](https://youtrack.jetbrains.com/issue/KT-86132)
>
> **Component**: Compiler
>
> **Incompatible change type**: source
>
> **Short summary**: Kotlin 2.5.0 では、コンパイラオプション `-language-version=2.0` のサポートが削除されます。
>
> **Deprecation cycle**:
>
> - 2.3.0: バージョン 2.0 で `-language-version` を使用した場合に警告を報告
> - 2.5.0: 警告をエラーに引き上げ

### `-language-version=2.1` のサポートを廃止 {id="drop-support-for-language-version-2-1"}

> **Issue**: [KT-86132](https://youtrack.jetbrains.com/issue/KT-86132)
>
> **Component**: Compiler
>
> **Incompatible change type**: source
>
> **Short summary**: Kotlin 2.5.0 では、コンパイラオプション `-language-version=2.1` のサポートが削除されます。
>
> **Deprecation cycle**:
>
> - 2.4.0: バージョン 2.1 で `-language-version` を使用した場合に警告を報告
> - 2.5.0: 警告をエラーに引き上げ

### `-language-version=2.2` のサポートを廃止予定 {id="drop-support-for-language-version-2-2"}
>
> **Issue**: [KT-86131](https://youtrack.jetbrains.com/issue/KT-86131)
>
> **Component**: Compiler
>
> **Incompatible change type**: source
>
> **Short summary**: Kotlin 2.5.0 では、コンパイラオプション `-language-version=2.2` の非推奨サイクルが開始されます。
>
> **Deprecation cycle**:
>
> - 2.5.0: バージョン 2.2 で `-language-version` を使用した場合に警告を報告

### `@Unmodifiable` および `@UnmodifiableView` でアノテーションされた Java 宣言に対して読み取り専用コレクション型を強制 {id="enforce-read-only-collection-types-for-java-declarations-annotated-with-unmodifiable-and-unmodifiableview"}

> **Issue**: [KTLC-377](https://youtrack.jetbrains.com/issue/KTLC-377)
>
> **Component**: Kotlin/JVM
>
> **Incompatible change type**: source
>
> **Short summary**: Kotlin は、`org.jetbrains.annotations.Unmodifiable` または `org.jetbrains.annotations.UnmodifiableView` でアノテーションされた Java 宣言のコレクション型を、`MutableList` ではなく `List` のように読み取り専用として扱うようになりました。その結果、ミュータブルなコレクションが期待される場所にそのようなコレクションを渡したり、そのコレクションに対してミューテーション（変更）関数を呼び出したりすると、コンパイラはエラーを報告します。以前はこのようなコードもコンパイルできましたが、実行時に例外がスローされる可能性がありました。
>
> **Deprecation cycle**:
>
> - 2.3.20: `@Unmodifiable` および `@UnmodifiableView` アノテーションに基づく可変性の不一致に対して警告を報告
> - 2.5.0: 警告をエラーに引き上げ

### Kotlin/Native の `-generate-worker-test-runner` を非推奨化 {id="deprecate-generate-worker-test-runner-in-kotlin-native"}

> **Issue**: [KT-61582](https://youtrack.jetbrains.com/issue/KT-61582)
>
> **Component**: Kotlin/Native
>
> **Incompatible change type**: behavioral
>
> **Short summary**: メインスレッドの代わりに別のワーカースレッドで `kotlin.test` のテストを実行する Kotlin/Native コンパイラオプション `-generate-worker-test-runner`（または `-trw`）は非推奨になりました。移行するには、このオプションを削除してデフォルトのメインスレッドテストランナーを利用するか、テストを別のスレッドで実行する必要がある場合は、旧来の `Worker` API を直接使用してください。
>
> **Deprecation cycle**:
>
> - 2.5.0: `-generate-worker-test-runner`（`-trw`）を使用した場合に警告を報告

### Kotlin/Native における先行的な `GlobalData` 初期化を削除 {id="remove-eager-globaldata-initialization-in-kotlin-native"}

> **Issue**: [KT-80005](https://youtrack.jetbrains.com/issue/KT-80005)
>
> **Component**: Kotlin/Native
>
> **Incompatible change type**: behavioral
>
> **Short summary**: Kotlin/Native ランタイムにおける先行的な（eager）`GlobalData` 初期化（Kotlinへの最初のアクセス時ではなく、プログラムの起動時にランタイムを初期化する機能）のサポートが削除され、それを有効にするバイナリオプションは非推奨になりました。移行するには、プロジェクト設定からこのオプションを削除してください。
>
> **Deprecation cycle**:
>
> - 2.3.0: オプションを `true` に設定した場合に警告を報告
> - 2.5.0: 警告をエラーに引き上げ

### Android NDK ターゲットを非推奨化 {id="deprecate-android-ndk-targets"}

> **Issue**: [KT-87873](https://youtrack.jetbrains.com/issue/KT-87873)
>
> **Component**: Kotlin/Native
>
> **Incompatible change type**: source
>
> **Short summary**: Android NDK ターゲット（`androidNativeArm32`、`androidNativeArm64`、`androidNativeX86`、`androidNativeX64`）は、積極的にメンテナンスされなくなったため非推奨になりました。
>
> **Deprecation cycle**:
>
> - 2.5.0: Android NDK ターゲットが宣言されている場合に警告を報告

## 標準ライブラリ（Standard library） {id="standard-library"}

### 範囲（Range）とプログレッション（Progression）の等価性を対称的に変更 {id="make-equality-of-ranges-and-progressions-symmetric"}

> **Issue**: [KTLC-421](https://youtrack.jetbrains.com/issue/KTLC-421), [KT-48530](https://youtrack.jetbrains.com/issue/KT-48530)
>
> **Component**: kotlin-stdlib
>
> **Incompatible change type**: behavioral
>
> **Short summary**: 以前は、境界が同じでステップが 1 のプログレッションと範囲を比較すると、オペランドの順序によって異なる結果が返されていました。`1..2 == 1..2 step 1` は `false` を返し、`1..2 step 1 == 1..2` は `true` を返していました。
>
> Kotlin 2.5.0 以降、反復可能な範囲（`CharRange`、`IntRange`、`LongRange`、`UIntRange`、`ULongRange`）は親であるプログレッションクラスの `equals()` および `hashCode()` の実装を使用するようになり、どちらの比較でも `true` が返されるようになります。これにより、範囲とプログレッションの両方を含む set や map の内容が変わる可能性があります。また、範囲の `hashCode()` の値も変更されます。
>
> **Deprecation cycle**:
>
> - 2.5.0: 新しい動作を有効化

### `StringBuilder.append(obj: Any?)` 拡張関数を非推奨化 {id="deprecate-stringbuilder-append-obj-any-extension-function"}

> **Issue**: [KTLC-395](https://youtrack.jetbrains.com/issue/KTLC-395)
>
> **Component**: kotlin-stdlib
>
> **Incompatible change type**: source
>
> **Short summary**: `StringBuilder.append(obj: Any?)` 拡張関数は非推奨になりました。代わりに `StringBuilder.append(value: Any?)` メンバ関数を使用してください。名前付き引数なしの呼び出しはすでにメンバ関数に解決されるため、この変更は `.append(obj = value)` のようにパラメータ名を明示的に指定している呼び出しにのみ影響します。移行するには、呼び出しからパラメータ名を削除してください。
>
> **Deprecation cycle**:
>
> - 1.3.70: `StringBuilder.append(obj: Any?)` 拡張関数を使用した場合に警告を報告
> - 2.5.0: 警告をエラーに引き上げ

## ツール（Tools） {id="tools"}

### 必要とされるランタイム JDK の最小バージョンを JDK 17 以降に引き上げ {id="raise-the-minimum-required-runtime-jdk-version-to-jdk-17-or-later"}

> **Issue**: [KT-88173](https://youtrack.jetbrains.com/issue/KT-88173)
>
> **Component**: Compiler
>
> **Incompatible change type**: source
>
> **Short summary**: Kotlin 2.5.0 以降、Kotlin コンパイラ（`kotlinc`、および Gradle や Maven ビルドにおける Kotlin コンパイル）を実行するために必要なランタイム JDK の最小バージョンが JDK 8 から JDK 17 に引き上げられます。
>
> 移行するには、ビルドツールまたはコンパイラを JDK 17 以降で実行してください:
> * Gradle: `org.gradle.java.home` プロパティを設定（`-Dorg.gradle.java.home` または `gradle.properties` 経由）するか、`JAVA_HOME` を設定するか、`PATH` に JDK 17 を追加します。`jvmToolchain()` は `-jdk-home` とデフォルトの `-jvm-target` のみを設定し、Gradle デーモンの実行に使用される JDK は設定しないことに注意してください。
> * Maven: `JAVA_HOME` を設定するか、`PATH` に JDK 17 を追加します。`jdkToolchain` および `maven-toolchains-plugin` は、Maven プロセスで使用されるランタイム JDK を変更しないことに注意してください。
> * コマンドライン（`kotlinc`）: `JAVA_HOME` を設定するか、`PATH` に JDK 17 を追加します。
>
> ランタイム JDK をアップグレードしても、生成されるバイトコードのバージョン（`jvmTarget` / `-jvm-target`）やコンパイルクラスパス（`-jdk-home`）には影響しません。
>
> 17 より前の JDK でコンパイラを実行すると、コンパイルエラーが発生するようになります。Gradle の `compilerOptions.freeCompilerArgs`、Maven の `<args>`、または直接 `kotlinc` にコンパイラオプション `-Xallow-pre-17-runtime-jdk` を渡すことで、一時的にエラーを抑制できます。
>
> **Deprecation cycle**:
>
> - 2.5.0-Beta1: 17 より前の JDK で Kotlin コンパイラを実行した場合に警告を報告
> - 2.5.0-Beta2: 警告をエラーに引き上げ（`-Xallow-pre-17-runtime-jdk` で一時的に抑制可能）
> - 2.5.20-Beta1: 最小ランタイムバージョンとして JDK 17 以降を必須とし、`-Xallow-pre-17-runtime-jdk` を非推奨化

### `kotlin.mpp.freeCompilerArgsForSourceSet` Gradle プロパティを非推奨化 {id="deprecate-kotlin-mpp-freecompilerargsforsourceset-gradle-property"}

> **Issue**: [KT-86611](https://youtrack.jetbrains.com/issue/KT-86611)
>
> **Component**: Gradle
>
> **Incompatible change type**: source
>
> **Short summary**: 指定された Kotlin Multiplatform ソースセットに Kotlin コンパイラ引数を文字列として渡す `kotlin.mpp.freeCompilerArgsForSourceSet.<source-set-name>` Gradle プロパティは非推奨になりました。代わりに [`compilerOptions.freeCompilerArgs`](gradle-compiler-options.md) DSL を使用してください。Gradle プロパティを介してコンパイラ引数を構成する必要がある場合は、ビルドスクリプト内で独自のプロパティを `compilerOptions.freeCompilerArgs` DSL に接続してください。
>
> **Deprecation cycle**:
>
> - 2.5.0: `kotlin.mpp.freeCompilerArgsForSourceSet` Gradle プロパティを使用した場合に警告を報告

### Wasm JS ターゲット宣言から `ExperimentalWasmDsl` アノテーションを削除 {id="remove-the-experimentalwasmdsl-annotation-from-wasm-js-target-declarations"}

> **Issue**: [KT-87562](https://youtrack.jetbrains.com/issue/KT-87562)
>
> **Component**: Gradle
>
> **Incompatible change type**: source
>
> **Short summary**: Kotlin/Wasm の安定化の一環として、`wasmJs` ターゲットに関連する Kotlin Gradle プラグインの宣言に `@ExperimentalWasmDsl` アノテーションが付与されなくなりました。これらを使用するためにオプトインする必要はなくなりました。
>
> **Deprecation cycle**:
>
> - 2.5.0: `wasmJs` ターゲットに関連する宣言から `@ExperimentalWasmDsl` アノテーションを削除

### Kotlin Gradle プラグインが複数回ロードされた場合にエラーを報告 {id="report-an-error-when-the-kotlin-gradle-plugin-is-loaded-multiple-times"}

> **Issue**: [KT-30276](https://youtrack.jetbrains.com/issue/KT-30276), [KT-61225](https://youtrack.jetbrains.com/issue/KT-61225)
>
> **Component**: Gradle
>
> **Incompatible change type**: behavioral
>
> **Short summary**: ビルド内の複数のサブプロジェクトやクラスローダーをまたいで Kotlin Gradle プラグインが複数回ロードされた場合、エラーが報告されビルドが失敗するようになりました。
>
> エラーを回避するには、例えばルートプロジェクトの `plugins {}` ブロック（または `buildSrc` / コンベンションプラグイン）でバージョンと `apply false` を指定してプラグインを宣言し、サブプロジェクトでは明示的なプラグインバージョンの指定を省略するなどして、プラグインが共通の親クラスローダーで一度だけロードされるようにしてください。
>
> **Deprecation cycle**:
>
> - 1.3.30: Kotlin Gradle プラグインが複数回ロードされた場合に警告を報告
> - 2.5.0: 警告をエラーに引き上げ

### `implementationMetadataConfigurationName` プロパティを非推奨化 {id="deprecate-implementationmetadataconfigurationname-property"}

> **Issue**: [KT-55312](https://youtrack.jetbrains.com/issue/KT-55312), [KT-80897](https://youtrack.jetbrains.com/issue/KT-80897)
>
> **Component**: Gradle
>
> **Incompatible change type**: source
>
> **Short summary**: `KotlinSourceSet` インターフェースの `implementationMetadataConfigurationName` プロパティは非推奨になりました。
>
> **Deprecation cycle**:
>
> - 1.8.20: `implementationMetadataConfigurationName` プロパティを使用した場合に警告を報告
> - 2.2.0: 警告をエラーに引き上げ
> - 2.3.0: プロパティを非表示化
> - 2.5.0: プロパティを削除

### `wasm()` ターゲットを非推奨化 {id="deprecate-wasm-target"}

> **Issue**: [KT-89510](https://youtrack.jetbrains.com/issue/KT-89510)
>
> **Component**: Gradle
>
> **Incompatible change type**: source
>
> **Short summary**: `wasm()` ターゲット関数は非推奨になりました。代わりに `wasmJs()` ターゲットを使用してください。
>
> **Deprecation cycle**:
>
> - 2.0.0: `wasm()` ターゲットを使用した場合に警告を報告
> - 2.2.0: 警告をエラーに引き上げ
> - 2.5.0: `wasm()` ターゲット関数を削除

### `NodeJsRootExtension` 内のプロパティを非推奨化 {id="deprecate-properties-in-nodejsrootextension"}

> **Issue**: [KT-89508](https://youtrack.jetbrains.com/issue/KT-89508)
>
> **Component**: Gradle
>
> **Incompatible change type**: source
>
> **Short summary**: `NodeJsRootExtension` エクステンション内のプロパティは非推奨になりました。代わりに `NodeJsEnvSpec` および `WasmNodeJsEnvSpec` エクステンションを使用してください。ルートプロジェクトで構成される `NodeJsRootExtension` とは異なり、これらのエクステンションはプロジェクトごとに構成されます。
>
> **Deprecation cycle**:
>
> - 2.0.0: `NodeJsRootExtension` プロパティを使用した場合に警告を報告
> - 2.2.0: 警告をエラーに引き上げ
> - 2.5.0: 非推奨のプロパティを削除

### Binaryen 関連の宣言を非推奨化 {id="deprecate-binaryen-declarations"}

> **Issue**: [KT-89509](https://youtrack.jetbrains.com/issue/KT-89509), [KT-84258](https://youtrack.jetbrains.com/issue/KT-84258)
>
> **Component**: Gradle
>
> **Incompatible change type**: source
>
> **Short summary**: Kotlin Gradle プラグイン内の以下の Binaryen 関連の宣言は非推奨になりました:
>
> * `inputFileProperty`
> * `outputFileName`
> * `outputFileProperty`
> * `binaryenArgs`
>
> 代わりに、プロジェクトごとに構成される `BinaryenEnvSpec` エクステンションを使用してください。
>
> **Deprecation cycle**:
>
> - 2.0.0: Binaryen 宣言を使用した場合に警告を報告
> - 2.2.0: 警告をエラーに引き上げ
> - 2.5.0: 非推奨の宣言を削除

### 公開された `KotlinJsIrTarget` コンストラクタを非推奨化 {id="deprecate-public-kotlinjsirtarget-constructor"}

> **Issue**: [KT-86112](https://youtrack.jetbrains.com/issue/KT-86112)
>
> **Component**: Gradle
>
> **Incompatible change type**: source
>
> **Short summary**: 公開されている `KotlinJsIrTarget(project: Project, platformType: KotlinPlatformType, isMpp: Boolean)` コンストラクタは非推奨になりました。Kotlin Gradle プラグインが内部で作成するため、`KotlinJsIrTarget` のインスタンスを手動で作成する必要はありません。
>
> **Deprecation cycle**:
>
> - 2.4.20: 公開された `KotlinJsIrTarget` コンストラクタを使用した場合に警告を報告
> - 2.5.0: 警告をエラーに引き上げ

### `services` パラメータを持つ `resolveRootProject()` 関数を非推奨化 {id="deprecate-resolverootproject-function-with-the-services-parameter"}

> **Issue**: [KT-84740](https://youtrack.jetbrains.com/issue/KT-84740)
>
> **Component**: Gradle
>
> **Incompatible change type**: source
>
> **Short summary**: `NpmApiExecution` インターフェース内の、未使用の `services: ServiceRegistry` パラメータを持つ `resolveRootProject()` 関数のオーバーロードは非推奨になりました。移行するには、非推奨の `ReplaceWith` 引数で提案されている `resolveRootProject(logger, nodeJs, packageManagerEnvironment, cliArgs)` オーバーロードを使用してください。
>
> **Deprecation cycle**:
>
> - 2.4.0: `services` パラメータを持つ `resolveRootProject()` を使用した場合に警告を報告
> - 2.5.0: 警告をエラーに引き上げ

### Build tools API を使用しない Kotlin/JVM コンパイルのレガシーモードを削除 {id="remove-the-legacy-mode-for-kotlin-jvm-compilation-without-the-build-tools-api"}

> **Issue**: [KT-85434](https://youtrack.jetbrains.com/issue/KT-85434)
>
> **Component**: Gradle
>
> **Incompatible change type**: behavioral
>
> **Short summary**: Kotlin Gradle プラグインは [Build tools API](build-tools-api.md) への移行を継続しており、Kotlin コンパイラを呼び出す古い方法を廃止します。Kotlin Gradle プラグインは、すべての Kotlin/JVM コンパイルを Build tools API 経由で実行するようになりました。`kotlin.compiler.runViaBuildToolsApi` Gradle プロパティは効果を持たなくなったため、`gradle.properties` ファイルから削除できます。この変更により、その他にビルドに影響が及ぶことはありません。
>
> **Deprecation cycle**:
>
> - 2.4.0: 警告を報告
> - 2.5.0: Build tools API を使用しない Kotlin/JVM コンパイルのレガシーモードを削除

### Build tools API のコンパイラ引数における `contains()` 関数を非推奨化 {id="deprecate-contains-function-in-build-tools-api-compiler-arguments"}

> **Issue**: [KT-85448](https://youtrack.jetbrains.com/issue/KT-85448)
>
> **Component**: Build tools API
>
> **Incompatible change type**: source, behavioral
>
> **Short summary**: `JvmCompilerArguments` などの [Build tools API](build-tools-api.md) コンパイラ引数クラスで `contains()` 関数を呼び出すことは非推奨になりました。Kotlin 2.3.20 以降、すべてのコンパイラ引数にデフォルト値が設定されているため、この関数は常に `true` を返し、引数が存在するかどうかを確認するのは冗長です。移行するには、この関数の呼び出しを削除してください。
>
> **Deprecation cycle**:
>
> - 2.4.0: `contains()` 関数を使用した場合に警告を報告
> - 2.5.0: 警告をエラーに引き上げ

### `applyArgumentStrings()` および `applyCommandLineArguments()` におけるサポートされていないコンパイラ引数を禁止 {id="prohibit-unsupported-compiler-arguments-in-applyargumentstrings-and-applycommandlinearguments"}

> **Issue**: [KT-85439](https://youtrack.jetbrains.com/issue/KT-85439), [KT-85464](https://youtrack.jetbrains.com/issue/KT-85464)
>
> **Component**: Build tools API
>
> **Incompatible change type**: behavioral
>
> **Short summary**: Build tools API では、`applyArgumentStrings()` 関数を介して一部の Kotlin コンパイラ引数を渡すことができなくなりました。この制限は、`applyArgumentStrings()` を置き換える `applyCommandLineArguments()` 関数にも同様に適用されます。これらの引数は、Build tools API 自体が管理する構成と競合するか、Build tools API がサポートしていない機能を表しています:
>
> * `-Xenable-incremental-compilation`
> * `-Xrepl`
> * `-d`
> * `-expression` およびその短縮形 `-e`
> * `-include-runtime`
> * `-Xbuild-file` およびその非推奨の名前 `-module`
>
> これらの引数のいずれかを `applyArgumentStrings()` に渡すと、コンパイルが失敗します。コンパイラのバージョンと引数の検証が行われるタイミングに応じて、Build tools API は `CompilerArgumentsParseException` をスローするか、コンパイル実行時に解析エラーを報告します。この変更は Build tools API にのみ影響します。対応するオプションは、Kotlin コマンドラインコンパイラでは引き続き使用可能です。
>
> 移行方法:
>
> * `-Xenable-incremental-compilation` を `JvmCompilationOperation.INCREMENTAL_COMPILATION` 構成オプションに置き換えます。
> * `-d` を `JvmPlatformToolchain.jvmCompilationOperationBuilder()` 関数の `destinationDirectory` パラメータに置き換えます。
> * Build tools API はこれらの機能をサポートしていないため、`applyArgumentStrings()` の呼び出しから `-Xrepl`、`-expression`（`-e`）、`-include-runtime`、`-Xbuild-file`（`-module`）を削除します。
>
> **Deprecation cycle**:
>
> - 2.4.0: これらの引数が `applyArgumentStrings()` に渡された場合に警告を報告
> - 2.5.0: 警告をエラーに引き上げ

### `JvmSnapshotBasedIncrementalCompilationConfiguration` から `MONOTONOUS_INCREMENTAL_COMPILE_SET_EXPANSION` オプションを削除 {id="remove-monotonous-incremental-compile-set-expansion-option-from-jvmsnapshotbasedincrementalcompilationconfiguration"}

> **Issue**: [KT-88776](https://youtrack.jetbrains.com/issue/KT-88776)
>
> **Component**: Build tools API
>
> **Incompatible change type**: source, behavioral
>
> **Short summary**: 実験的な `JvmSnapshotBasedIncrementalCompilationConfiguration.MONOTONOUS_INCREMENTAL_COMPILE_SET_EXPANSION` オプションは非推奨となり、削除されました。代わりに `BaseIncrementalCompilationConfiguration.MONOTONOUS_INCREMENTAL_COMPILE_SET_EXPANSION` を使用してください。
>
> **Deprecation cycle**:
>
> - 2.4.0: `JvmSnapshotBasedIncrementalCompilationConfiguration.MONOTONOUS_INCREMENTAL_COMPILE_SET_EXPANSION` を使用した場合に警告を報告
> - 2.5.0: オプションを削除

### `applyArgumentStrings()` 関数を非推奨化 {id="deprecate-applyargumentstrings-function"}

> **Issue**: [KT-86169](https://youtrack.jetbrains.com/issue/KT-86169)
>
> **Component**: Build tools API
>
> **Incompatible change type**: source
>
> **Short summary**: Build tools API の `applyArgumentStrings()` 関数は、その動作が安全でなく直感的でないため（以前に設定された値を暗黙のうちにデフォルト値にリセットしてしまうため）、非推奨になりました。代わりに新しい `applyCommandLineArguments()` 関数を使用してください。この関数は明示的に指定した値のみを設定し、他のオプションには影響を与えません。
>
> **Deprecation cycle**:
>
> - 2.5.0: `applyArgumentStrings()` 関数を使用した場合に警告を報告