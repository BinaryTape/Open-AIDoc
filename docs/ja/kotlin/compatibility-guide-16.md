[//]: # (title: Kotlin 1.6.x 互換性ガイド)

_[言語をモダンに保つ（Keeping the Language Modern）](kotlin-evolution-principles.md)_ と _[快適なアップデート（Comfortable Updates）](kotlin-evolution-principles.md)_ は、Kotlin言語設計における基本原則の一部です。前者は言語の進化を妨げる構文を削除すべきであるとし、後者はコードの移行を可能な限りスムーズにするために、その削除について事前によく周知されるべきであるとしています。

言語の変更のほとんどは、アップデートの変更履歴やコンパイラの警告など他のチャネルを通じてすでに発表されていますが、本書ではそれらすべてをまとめ、Kotlin 1.5からKotlin 1.6への移行のための完全なリファレンスを提供します。

## 基本用語 {id="basic-terms"}

本文書では、いくつかの種類の互換性を導入します：

- _source_（ソース）：ソース非互換の変更により、以前は問題なく（エラーや警告なしで）コンパイルできていたコードがコンパイルできなくなります
- _binary_（バイナリ）：2つのバイナリアーティファクトを交換してもロードエラーやリンケージエラーが発生しない場合、それらはバイナリ互換であるといいます
- _behavioral_（振る舞い）：変更の適用前後で同じプログラムが異なる動作を示す場合、その変更は振る舞い非互換であるといいます

これらの定義は純粋なKotlinに対してのみ適用されることに注意してください。他の言語の観点（例えばJava）からのKotlinコードの互換性は、本文書の対象外です。

## 言語 {id="language"}

### enum、sealed、Boolean を対象とする when 文をデフォルトで網羅的にする {id="make-when-statements-with-enum-sealed-and-boolean-subjects-exhaustive-by-default"}

> **課題**: [KT-47709](https://youtrack.jetbrains.com/issue/KT-47709)
>
> **コンポーネント**: コア言語
>
> **非互換変更のタイプ**: source
>
> **概要**: Kotlin 1.6 では、enum、sealed、または Boolean のサブジェクトを持つ `when` 文が網羅的（exhaustive）でない場合に警告を出します
>
> **非推奨サイクル**:
>
> - 1.6.0: enum、sealed、または Boolean のサブジェクトを持つ `when` 文が網羅的でない場合に警告を導入（プログレッシブモードではエラー）
> - 1.7.0: この警告をエラーに引き上げ

### when-with-subject における紛らわしい文法を非推奨にする {id="deprecate-confusing-grammar-in-when-with-subject"}

> **課題**: [KT-48385](https://youtrack.jetbrains.com/issue/KT-48385)
>
> **コンポーネント**: コア言語
>
> **非互換変更のタイプ**: source
>
> **概要**: Kotlin 1.6 では、`when` の条件式におけるいくつかの紛らわしい文法構文を非推奨にします
>
> **非推奨サイクル**:
>
> - 1.6.20: 影響を受ける式に対して非推奨の警告を導入
> - 1.8.0: この警告をエラーに引き上げ
> - &gt;= 1.8: 非推奨となった一部の構文を新しい言語機能のために再利用

### コンパニオンおよびネストされたオブジェクトのスーパークラスのコンストラクタ呼び出しにおける、外側のクラスメンバーへのアクセスを禁止する {id="prohibit-access-to-class-members-in-the-super-constructor-call-of-its-companion-and-nested-objects"}

> **課題**: [KT-25289](https://youtrack.jetbrains.com/issue/KT-25289)
>
> **コンポーネント**: コア言語
>
> **非互換変更のタイプ**: source
>
> **概要**: Kotlin 1.6 では、コンパニオンオブジェクトや通常のオブジェクトのスーパークラスのコンストラクタ呼び出しの引数において、その引数のレシーバが外側の宣言を参照している場合にエラーを報告します
>
> **非推奨サイクル**:
>
> - 1.5.20: 問題のある引数に対して警告を導入
> - 1.6.0: この警告をエラーに引き上げ。
>  `-XXLanguage:-ProhibitSelfCallsInNestedObjects` を使用して、一時的に 1.6 より前の動作に戻すことが可能

### 型の Null 許容性拡張の改善 {id="type-nullability-enhancement-improvements"}

> **課題**: [KT-48623](https://youtrack.jetbrains.com/issue/KT-48623)
>
> **コンポーネント**: Kotlin/JVM
>
> **非互換変更のタイプ**: source
>
> **概要**: Kotlin 1.7 では、Java コード内の型の Null 許容性アノテーションの読み込みおよび解釈方法を変更します
>
> **非推奨サイクル**:
>
> - 1.4.30: より正確な型の Null 許容性によってエラーが発生する可能性があるケースに対して警告を導入
> - 1.7.0: Java 型のより正確な Null 許容性を推論。
>   `-XXLanguage:-TypeEnhancementImprovementsInStrictMode` を使用して、一時的に 1.7 より前の動作に戻すことが可能

### 異なる数値型間の暗黙の型変換を防止する {id="prevent-implicit-coercions-between-different-numeric-types"}

> **課題**: [KT-48645](https://youtrack.jetbrains.com/issue/KT-48645)
>
> **コンポーネント**: Kotlin/JVM
>
> **非互換変更のタイプ**: behavioral
>
> **概要**: Kotlin では、意味論的にその型へのダウンキャストのみが必要とされる場合に、数値をプリミティブ数値型へ自動変換することを回避します
>
> **非推奨サイクル**:
>
> - < 1.5.30: 影響を受けるすべてのケースで古い動作を維持
> - 1.5.30: 生成されたプロパティデリゲートアクセサにおけるダウンキャストの動作を修正。
>   `-Xuse-old-backend` を使用して、一時的に 1.5.30 の修正前の動作に戻すことが可能
> - &gt;= 1.6.20: 影響を受ける他のケースにおけるダウンキャストの動作を修正

### コンテナアノテーションが JLS に違反するリピータブル（反復可能）アノテーションクラスの宣言を禁止する {id="prohibit-declarations-of-repeatable-annotation-classes-whose-container-annotation-violates-jls"}

> **課題**: [KT-47928](https://youtrack.jetbrains.com/issue/KT-47928)
>
> **コンポーネント**: Kotlin/JVM
>
> **非互換変更のタイプ**: source
>
> **概要**: Kotlin 1.6 では、リピータブルアノテーションのコンテナアノテーションが [JLS 9.6.3](https://docs.oracle.com/javase/specs/jls/se16/html/jls-9.html#jls-9.6.3) と同じ要件（配列型の value メソッド、保持ポリシー（retention）、ターゲット（target））を満たしているかをチェックします
>
> **非推奨サイクル**:
>
> - 1.5.30: JLS の要件に違反しているリピータブルコンテナアノテーションの宣言に対して警告を導入（プログレッシブモードではエラー）
> - 1.6.0: この警告をエラーに引き上げ。
>   `-XXLanguage:-RepeatableAnnotationContainerConstraints` を使用して、一時的にエラー報告を無効化することが可能

### リピータブルアノテーションクラス内で Container という名前のネストされたクラスを宣言することを禁止する {id="prohibit-declaring-a-nested-class-named-container-in-a-repeatable-annotation-class"}

> **課題**: [KT-47971](https://youtrack.jetbrains.com/issue/KT-47971)
>
> **コンポーネント**: Kotlin/JVM
>
> **非互換変更のタイプ**: source
>
> **概要**: Kotlin 1.6 では、Kotlin で宣言されたリピータブルアノテーションに、予約された名前である `Container` というネストされたクラスが存在しないかをチェックします
>
> **非推奨サイクル**:
>
> - 1.5.30: Kotlin のリピータブルアノテーションクラス内の `Container` という名前のネストされたクラスに対して警告を導入（プログレッシブモードではエラー）
> - 1.6.0: この警告をエラーに引き上げ。
>   `-XXLanguage:-RepeatableAnnotationContainerConstraints` を使用して、一時的にエラー報告を無効化することが可能

### プライマリコンストラクタ内でインターフェースのプロパティをオーバーライドするプロパティに対する @JvmField を禁止する {id="prohibit-jvmfield-on-a-property-in-the-primary-constructor-that-overrides-an-interface-property"}

> **課題**: [KT-32753](https://youtrack.jetbrains.com/issue/KT-32753)
>
> **コンポーネント**: Kotlin/JVM
>
> **非互換変更のタイプ**: source
>
> **概要**: Kotlin 1.6 では、インターフェースのプロパティをオーバーライドする、プライマリコンストラクタで宣言されたプロパティに `@JvmField` アノテーションを付与することを禁止します
>
> **非推奨サイクル**:
>
> - 1.5.20: プライマリコンストラクタ内のそのようなプロパティに対する `@JvmField` アノテーションに警告を導入
> - 1.6.0: この警告をエラーに引き上げ。
>   `-XXLanguage:-ProhibitJvmFieldOnOverrideFromInterfaceInPrimaryConstructor` を使用して、一時的にエラー報告を無効化することが可能

### コンパイラオプション -Xjvm-default の enable モードおよび compatibility モードを非推奨にする {id="deprecate-the-enable-and-the-compatibility-modes-of-the-compiler-option-xjvm-default"}

> **課題**: [KT-46329](https://youtrack.jetbrains.com/issue/KT-46329)
>
> **コンポーネント**: Kotlin/JVM
>
> **非互換変更のタイプ**: source
>
> **概要**: Kotlin 1.6.20 では、`-Xjvm-default` コンパイラオプションの `enable` および `compatibility` モードの使用について警告を出します
>
> **非推奨サイクル**:
>
> - 1.6.20: `-Xjvm-default` コンパイラオプションの `enable` および `compatibility` モードに対して警告を導入
> - &gt;= 1.8.0: この警告をエラーに引き上げ

### public-abi インライン関数からの super 呼び出しを禁止する {id="prohibit-super-calls-from-public-abi-inline-functions"}

> **課題**: [KT-45379](https://youtrack.jetbrains.com/issue/KT-45379)
>
> **コンポーネント**: コア言語
>
> **非互換変更のタイプ**: source
>
> **概要**: Kotlin 1.6 では、public または protected のインライン関数およびプロパティから `super` 修飾子付きの関数を呼び出すことを禁止します
>
> **非推奨サイクル**:
>
> - 1.5.0: public または protected のインライン関数またはプロパティアクセサからの super 呼び出しに対して警告を導入
> - 1.6.0: この警告をエラーに引き上げ。
>   `-XXLanguage:-ProhibitSuperCallsFromPublicInline` を使用して、一時的にエラー報告を無効化することが可能

### public インライン関数からの protected コンストラクタ呼び出しを禁止する {id="prohibit-protected-constructor-calls-from-public-inline-functions"}

> **課題**: [KT-48860](https://youtrack.jetbrains.com/issue/KT-48860)
>
> **コンポーネント**: コア言語
>
> **非互換変更のタイプ**: source
>
> **概要**: Kotlin 1.6 では、public または protected のインライン関数およびプロパティから protected コンストラクタを呼び出すことを禁止します
>
> **非推奨サイクル**:
>
> - 1.4.30: public または protected のインライン関数またはプロパティアクセサからの protected コンストラクタ呼び出しに対して警告を導入
> - 1.6.0: この警告をエラーに引き上げ。
>   `-XXLanguage:-ProhibitProtectedConstructorCallFromPublicInline` を使用して、一時的にエラー報告を無効化することが可能

### ファイル内プライベート型からプライベートなネストされた型を公開することを禁止する {id="prohibit-exposing-private-nested-types-from-private-in-file-types"}

> **課題**: [KT-20094](https://youtrack.jetbrains.com/issue/KT-20094)
>
> **コンポーネント**: コア言語
>
> **非互換変更のタイプ**: source
>
> **概要**: Kotlin 1.6 では、ファイル内プライベート（private-in-file）型から、プライベートなネストされた型やインナークラスを公開することを禁止します
>
> **非推奨サイクル**:
>
> - 1.5.0: ファイル内プライベート型から公開されているプライベート型に対して警告を導入
> - 1.6.0: この警告をエラーに引き上げ。
>   `-XXLanguage:-PrivateInFileEffectiveVisibility` を使用して、一時的にエラー報告を無効化することが可能

### 型に対するアノテーションにおいてアノテーションターゲットが解析されないいくつかのケースの修正 {id="annotation-target-is-not-analyzed-in-several-cases-for-annotations-on-a-type"}

> **課題**: [KT-28449](https://youtrack.jetbrains.com/issue/KT-28449)
>
> **コンポーネント**: コア言語
>
> **非互換変更のタイプ**: source
>
> **概要**: Kotlin 1.6 では、型に対して適用可能であるべきではないアノテーションを型に付与することを許可しなくなります
>
> **非推奨サイクル**:
>
> - 1.5.20: プログレッシブモードでエラーを導入
> - 1.6.0: エラーを導入。
>   `-XXLanguage:-ProperCheckAnnotationsTargetInTypeUsePositions` を使用して、一時的にエラー報告を無効化することが可能

### 末尾のラムダを持つ suspend という名前の関数の呼び出しを禁止する {id="prohibit-calls-to-functions-named-suspend-with-a-trailing-lambda"}

> **課題**: [KT-22562](https://youtrack.jetbrains.com/issue/KT-22562)
>
> **コンポーネント**: コア言語
>
> **非互換変更のタイプ**: source
>
> **概要**: Kotlin 1.6 では、関数型の単一の引数が末尾のラムダ（trailing lambda）として渡される、`suspend` という名前の関数の呼び出しを許可しなくなります
>
> **非推奨サイクル**:
>
> - 1.3.0: このような関数呼び出しに対して警告を導入
> - 1.6.0: この警告をエラーに引き上げ
> - &gt;= 1.7.0: 言語文法に変更を導入し、`{` の前の `suspend` がキーワードとして解析されるように変更

## 標準ライブラリ {id="standard-library"}

### minus/removeAll/retainAll における脆弱な contains 最適化を削除 {id="remove-brittle-contains-optimization-in-minus-removeall-retainall"}

> **課題**: [KT-45438](https://youtrack.jetbrains.com/issue/KT-45438)
>
> **コンポーネント**: kotlin-stdlib
>
> **非互換変更のタイプ**: behavioral
>
> **概要**: Kotlin 1.6 では、コレクション/イテラブル/配列/シーケンスから複数の要素を削除する関数および演算子の引数に対して、セット（Set）への変換を実行しなくなります。
>
> **非推奨サイクル**:
>
> - < 1.6: 古い動作：場合によって引数がセットに変換される
> - 1.6.0: 関数の引数がコレクションである場合、`Set` に変換されなくなります。コレクションでない場合は、代わりに `List` に変換されることがあります。  
> JVM 上では、システムプロパティ `kotlin.collections.convert_arg_to_set_in_removeAll=true` を設定することで、一時的に古い動作に戻すことができます
> - &gt;= 1.7: 上記のシステムプロパティは効果を持たなくなります

### Random.nextLong における値生成アルゴリズムの変更 {id="change-value-generation-algorithm-in-random-nextlong"}

> **課題**: [KT-47304](https://youtrack.jetbrains.com/issue/KT-47304)
>
> **コンポーネント**: kotlin-stdlib
>
> **非互換変更のタイプ**: behavioral
>
> **概要**: Kotlin 1.6 では、指定された範囲外の値を生成しないようにするため、`Random.nextLong` 関数における値生成アルゴリズムを変更します。
>
> **非推奨サイクル**:
>
> - 1.6.0: 動作を即座に修正

### コレクションの min および max 関数の戻り値の型を段階的に非 Null 許容（non-nullable）に変更 {id="gradually-change-the-return-type-of-collection-min-and-max-functions-to-non-nullable"}

> **課題**: [KT-38854](https://youtrack.jetbrains.com/issue/KT-38854)
>
> **コンポーネント**: kotlin-stdlib
>
> **非互換変更のタイプ**: source
>
> **概要**: Kotlin 1.7 では、コレクションの `min` および `max` 関数の戻り値の型が非 Null 許容に変更されます
>
> **非推奨サイクル**:
>
> - 1.4.0: 同義語として `...OrNull` 関数を導入し、影響を受ける API を非推奨化（詳細は課題を参照）
> - 1.5.0: 影響を受ける API の非推奨レベルをエラーに引き上げ
> - 1.6.0: 非推奨となった関数をパブリック API から隠蔽
> - &gt;= 1.7: 影響を受ける API を非 Null 許容の戻り値型で再導入

### 浮動小数点配列の関数を非推奨化: contains, indexOf, lastIndexOf {id="deprecate-floating-point-array-functions-contains-indexof-lastindexof"}

> **課題**: [KT-28753](https://youtrack.jetbrains.com/issue/KT-28753)
>
> **コンポーネント**: kotlin-stdlib
>
> **非互換変更のタイプ**: source
>
> **概要**: Kotlin では、全順序（total order）ではなく IEEE-754 の順序を使用して値を比較する浮動小数点配列の関数 `contains`、`indexOf`、`lastIndexOf` を非推奨にします
>
> **非推奨サイクル**:
>
> - 1.4.0: 影響を受ける関数を警告付きで非推奨化
> - 1.6.0: 非推奨レベルをエラーに引き上げ
> - &gt;= 1.7: 非推奨となった関数をパブリック API から隠蔽

### kotlin.dom および kotlin.browser パッケージの宣言を kotlinx.* へ移行 {id="migrate-declarations-from-kotlin-dom-and-kotlin-browser-packages-to-kotlinx"}

> **課題**: [KT-39330](https://youtrack.jetbrains.com/issue/KT-39330)
>
> **コンポーネント**: kotlin-stdlib (JS)
>
> **非互換変更のタイプ**: source
>
> **概要**: stdlib からの分離に備えて、`kotlin.dom` および `kotlin.browser` パッケージの宣言が対応する `kotlinx.*` パッケージに移動されます
>
> **非推奨サイクル**:
>
> - 1.4.0: `kotlinx.dom` および `kotlinx.browser` パッケージに代替 API を導入
> - 1.4.0: `kotlin.dom` および `kotlin.browser` パッケージの API を非推奨にし、上記の新しい API を代替として提示
> - 1.6.0: 非推奨レベルをエラーに引き上げ
> - &gt;= 1.7: 非推奨となった関数を stdlib から削除
> - &gt;= 1.7: kotlinx.* パッケージの API を別のライブラリに移動

### Kotlin/JS において Regex.replace 関数を非インライン化 {id="make-regex-replace-function-not-inline-in-kotlin-js"}

> **課題**: [KT-27738](https://youtrack.jetbrains.com/issue/KT-27738)
>
> **コンポーネント**: kotlin-stdlib (JS)
>
> **非互換変更のタイプ**: source
>
> **概要**: 関数型の `transform` パラメータを持つ `Regex.replace` 関数は、Kotlin/JS においてインラインではなくなります
>
> **非推奨サイクル**:
>
> - 1.6.0: 影響を受ける関数から `inline` 修飾子を削除

### 置換文字列にグループ参照が含まれる場合の JVM と JS における Regex.replace 関数の動作の相違 {id="different-behavior-of-the-regex-replace-function-in-jvm-and-js-when-replacement-string-contains-group-reference"}

> **課題**: [KT-28378](https://youtrack.jetbrains.com/issue/KT-28378)
>
> **コンポーネント**: kotlin-stdlib (JS)
>
> **非互換変更のタイプ**: behavioral
>
> **概要**: 置換パターン文字列を受け取る Kotlin/JS の `Regex.replace` 関数は、そのパターンの構文について Kotlin/JVM と同じ構文に従うようになります
>
> **非推奨サイクル**:
>
> - 1.6.0: Kotlin/JS stdlib の `Regex.replace` における置換パターンの処理を変更

### JS の Regex において Unicode ケースフォールディングを使用する {id="use-the-unicode-case-folding-in-js-regex"}

> **課題**: [KT-45928](https://youtrack.jetbrains.com/issue/KT-45928)
>
> **コンポーネント**: kotlin-stdlib (JS)
>
> **非互換変更のタイプ**: behavioral
>
> **概要**: Kotlin/JS の `Regex` クラスは、Unicode ルールに従って文字を検索および比較するために、基盤となる JS 正規表現エンジンを呼び出す際に [`unicode`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/RegExp/unicode) フラグを使用するようになります。
> これにより、JS 環境に対する特定のバージョン要件が発生し、正規表現パターン文字列内の不要なエスケープに対してより厳密な検証が行われるようになります。
>
> **非推奨サイクル**:
>
> - 1.5.0: JS の `Regex` クラスのほとんどの関数で Unicode ケースフォールディングを有効化
> - 1.6.0: `Regex.replaceFirst` 関数で Unicode ケースフォールディングを有効化

### 一部の JS 専用 API を非推奨化 {id="deprecate-some-js-only-api"}

> **課題**: [KT-48587](https://youtrack.jetbrains.com/issue/KT-48587)
>
> **コンポーネント**: kotlin-stdlib (JS)
>
> **非互換変更のタイプ**: source
>
> **概要**: stdlib 内の多数の JS 専用関数が、削除を前提として非推奨になります。これには、`String.concat(String)`、`String.match(regex: String)`、`String.matches(regex: String)`、および比較関数を受け取る配列の `sort` 関数（例えば `Array<out T>.sort(comparison: (a: T, b: T) -> Int)`）が含まれます
>
> **非推奨サイクル**:
>
> - 1.6.0: 影響を受ける関数を警告付きで非推奨化
> - 1.7.0: 非推奨レベルをエラーに引き上げ
> - 1.8.0: 非推奨となった関数をパブリック API から削除

### Kotlin/JS のクラスのパブリック API から実装固有および相互運用固有の関数を隠蔽 {id="hide-implementation-and-interop-specific-functions-from-the-public-api-of-classes-in-kotlin-js"}

> **課題**: [KT-48587](https://youtrack.jetbrains.com/issue/KT-48587)
>
> **コンポーネント**: kotlin-stdlib (JS)
>
> **非互換変更のタイプ**: source, binary
>
> **概要**: `HashMap.createEntrySet` および `AbstactMutableCollection.toJSON` 関数の可視性が internal に変更されます
>
> **非推奨サイクル**:
>
> - 1.6.0: これらの関数を internal に変更し、パブリック API から削除

## ツール {id="tools"}

### KotlinGradleSubplugin クラスを非推奨化 {id="deprecate-kotlingradlesubplugin-class"}

> **課題**: [KT-48830](https://youtrack.jetbrains.com/issue/KT-48830)
>
> **コンポーネント**: Gradle
>
> **非互換変更のタイプ**: source
>
> **概要**: `KotlinGradleSubplugin` クラスは非推奨となり、代わりに `KotlinCompilerPluginSupportPlugin` が推奨されます
>
> **非推奨サイクル**:
>
> - 1.6.0: 非推奨レベルをエラーに引き上げ
> - &gt;= 1.7.0: 非推奨となったクラスを削除

### ビルドオプション kotlin.useFallbackCompilerSearch を削除 {id="remove-kotlin-usefallbackcompilersearch-build-option"}

> **課題**: [KT-46719](https://youtrack.jetbrains.com/issue/KT-46719)
>
> **コンポーネント**: Gradle
>
> **非互換変更のタイプ**: source
>
> **概要**: 非推奨となっていたビルドオプション 'kotlin.useFallbackCompilerSearch' を削除
>
> **非推奨サイクル**:
>
> - 1.5.0: 非推奨レベルを警告に引き上げ
> - 1.6.0: 非推奨となったオプションを削除

### いくつかのコンパイラオプションを削除 {id="remove-several-compiler-options"}

> **課題**: [KT-48847](https://youtrack.jetbrains.com/issue/KT-48847)
>
> **コンポーネント**: Gradle
>
> **非互換変更のタイプ**: source
>
> **概要**: 非推奨となっていたコンパイラオプション `noReflect` および `includeRuntime` を削除
>
> **非推奨サイクル**:
>
> - 1.5.0: 非推奨レベルをエラーに引き上げ
> - 1.6.0: 非推奨となったオプションを削除

### コンパイラオプション useIR を非推奨化 {id="deprecate-useir-compiler-option"}

> **課題**: [KT-48847](https://youtrack.jetbrains.com/issue/KT-48847)
>
> **コンポーネント**: Gradle
>
> **非互換変更のタイプ**: source
>
> **概要**: 非推奨となっていたコンパイラオプション `useIR` を非表示化
>
> **非推奨サイクル**:
>
> - 1.5.0: 非推奨レベルを警告に引き上げ
> - 1.6.0: オプションを非表示化
> - &gt;= 1.7.0: 非推奨となったオプションを削除

### Gradle プロパティ kapt.use.worker.api を非推奨化 {id="deprecate-kapt-use-worker-api-gradle-property"}

> **課題**: [KT-48826](https://youtrack.jetbrains.com/issue/KT-48826)
>
> **コンポーネント**: Gradle
>
> **非互換変更のタイプ**: source
>
> **概要**: Gradle Workers API を介して kapt を実行できるようにしていたプロパティ `kapt.use.worker.api` を非推奨化（デフォルト: true）
>
> **非推奨サイクル**:
>
> - 1.6.20: 非推奨レベルを警告に引き上げ
> - &gt;= 1.8.0: このプロパティを削除

### Gradle プロパティ kotlin.parallel.tasks.in.project を削除 {id="remove-kotlin-parallel-tasks-in-project-gradle-property"}

> **課題**: [KT-46406](https://youtrack.jetbrains.com/issue/KT-46406)
>
> **コンポーネント**: Gradle
>
> **非互換変更のタイプ**: source
>
> **概要**: `kotlin.parallel.tasks.in.project` プロパティを削除
>
> **非推奨サイクル**:
>
> - 1.5.20: 非推奨レベルを警告に引き上げ
> - 1.6.20: このプロパティを削除

### Gradle DSL オプション kotlin.experimental.coroutines および Gradle プロパティ kotlin.coroutines を非推奨化 {id="deprecate-kotlin-experimental-coroutines-gradle-dsl-option-and-kotlin-coroutines-gradle-property"}

> **課題**: [KT-50369](https://youtrack.jetbrains.com/issue/KT-50369)
>
> **コンポーネント**: Gradle
>
> **非互換変更のタイプ**: source
>
> **概要**: Gradle DSL オプション `kotlin.experimental.coroutines` およびプロパティ `kotlin.coroutines` を非推奨化
>
> **非推奨サイクル**:
>
> - 1.6.20: 非推奨レベルを警告に引き上げ
> - &gt;= 1.7.0: この DSL オプションとプロパティを削除