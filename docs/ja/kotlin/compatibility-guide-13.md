[//]: # (title: Kotlin 1.3.x 互換性ガイド)

_[言語をモダンに保つこと](kotlin-evolution-principles.md)_ と _[快適なアップデート](kotlin-evolution-principles.md)_ は、Kotlin言語設計における基本原則の一部です。前者は言語の進化を妨げる言語構造は削除されるべきであるとし、後者はコードの移行を可能な限りスムーズにするために、その削除について事前によく周知されるべきであるとしています。

言語の変更のほとんどは、アップデートの変更履歴やコンパイラの警告など他の手段を通じてすでに告知されていますが、このドキュメントではそれらすべてをまとめ、Kotlin 1.2 から Kotlin 1.3 への移行に関する完全なリファレンスを提供します。

## 基本用語 {id="basic-terms"}

本書では、いくつかの種類の互換性を導入します：

- *ソース*: ソース非互換の変更は、以前は問題なく（エラーや警告なしで）コンパイルできていたコードのコンパイルを失敗させるようになります。
- *バイナリ*: 2つのバイナリアーティファクトは、それらを置き換えてもロードエラーやリンクエラーが発生しない場合、バイナリ互換であると言われます。
- *動作*: まったく同じプログラムが変更の適用前後で異なる挙動を示す場合、その変更は動作非互換であると言われます。

これらの定義は純粋なKotlinのみを対象としていることに留意してください。
他言語（Javaなど）の観点からのKotlinコードの互換性は、本書の対象外です。

## 互換性のない変更 {id="incompatible-changes"}

### &lt;clinit&gt; 呼び出しに関するコンストラクタ引数の評価順序 {id="evaluation-order-of-constructor-arguments-regarding-lt-clinit-gt-call"}

> **Issue**: [KT-19532](https://youtrack.jetbrains.com/issue/KT-19532)
>
> **コンポーネント**: Kotlin/JVM
>
> **非互換変更の種類**: 動作 (behavioral)
>
> **概要**: クラス初期化に関する評価順序が1.3で変更されました
>
> **非推奨サイクル**: 
>
> - <1.3: 以前の動作（詳細はIssueを参照）
> - &gt;= 1.3: 動作が変更されました。`-Xnormalize-constructor-calls=disable` を使用して一時的に1.3より前の動作に戻すことができます。このフラグのサポートは次のメジャーリリースで削除される予定です。

### アノテーションのコンストラクタパラメータにおける getter ターゲットのアノテーションの欠落 {id="missing-getter-targeted-annotations-on-annotation-constructor-parameters"}

> **Issue**: [KT-25287](https://youtrack.jetbrains.com/issue/KT-25287)
>
> **コンポーネント**: Kotlin/JVM
>
> **非互換変更の種類**: 動作 (behavioral)
>
> **概要**: アノテーションのコンストラクタパラメータに対する getter ターゲットのアノテーションが、1.3ではクラスファイルに適切に出力されるようになります
>
> **非推奨サイクル**: 
>
> - <1.3: アノテーションのコンストラクタパラメータに対する getter ターゲットのアノテーションは適用されません
> - &gt;=1.3: アノテーションのコンストラクタパラメータに対する getter ターゲットのアノテーションが適切に適用され、生成されたコードに出力されます

### クラスコンストラクタの @get: アノテーションにおけるエラーの欠落 {id="missing-errors-in-class-constructor-s-get-annotations"}

> **Issue**: [KT-19628](https://youtrack.jetbrains.com/issue/KT-19628)
>
> **コンポーネント**: コア言語
>
> **非互換変更の種類**: ソース (Source)
>
> **概要**: getter ターゲットのアノテーションにおけるエラーが1.3で適切に報告されるようになります
>
> **非推奨サイクル**:
>
> - <1.2: getter ターゲットのアノテーションにおけるコンパイルエラーが報告されず、不正なコードが正常にコンパイルされていました。
> - 1.2.x: ツールによってのみエラーが報告され、コンパイラは警告なしでそのようなコードを引き続きコンパイルします
> - &gt;=1.3: コンパイラによってもエラーが報告されるようになり、エラーのあるコードは拒絶されます

### @NotNull でアノテーションされた Java 型へのアクセス時の Nullability アサーション {id="nullability-assertions-on-access-to-java-types-annotated-with-notnull"}

> **Issue**: [KT-20830](https://youtrack.jetbrains.com/issue/KT-20830)
>
> **コンポーネント**: Kotlin/JVM
>
> **非互換変更の種類**: 動作 (Behavioral)
>
> **概要**: not-null アノテーションが付与された Java 型に対する Nullability アサーションがより積極的に生成されるようになり、ここに `null` を渡すコードはより早い段階で失敗するようになります。
>
> **非推奨サイクル**:
>
> - <1.3: 型推論が関与している場合、コンパイラがそのようなアサーションを見落とすことがあり、バイナリに対するコンパイル中に潜在的な `null` の伝播を許容していました（詳細はIssueを参照）。
> - &gt;=1.3: コンパイラは見落とされていたアサーションを生成します。これにより、ここに（誤って）`null` を渡していたコードはより早い段階で失敗する可能性があります。  
 `-XXLanguage:-StrictJavaNullabilityAssertions` を使用して一時的に1.3より前の動作に戻すことができます。このフラグのサポートは次のメジャーリリースで削除されます。

### enum メンバーに対する不健全なスマートキャスト {id="unsound-smartcasts-on-enum-members"}

> **Issue**: [KT-20772](https://youtrack.jetbrains.com/issue/KT-20772)
>
> **コンポーネント**: コア言語
>
> **非互換変更の種類**: ソース (Source)
>
> **概要**: ある enum エントリのメンバーに対するスマートキャストは、その enum エントリのみに正しく適用されるようになります
>
> **非推奨サイクル**:
>
> - <1.3: ある enum エントリのメンバーに対するスマートキャストが、他の enum エントリの同じメンバーに対する不健全なスマートキャストを引き起こす可能性がありました。
> - &gt;=1.3: スマートキャストはその1つの enum エントリのメンバーにのみ適切に適用されます。   
`-XXLanguage:-SoundSmartcastForEnumEntries` により一時的に古い動作に戻すことができます。このフラグのサポートは次のメジャーリリースで削除されます。

### getter 内での val バッキングフィールドへの再代入 {id="val-backing-field-reassignment-in-getter"}

> **Issue**: [KT-16681](https://youtrack.jetbrains.com/issue/KT-16681)
>
> **コンポーネント**: コア言語
>
> **非互換変更の種類**: ソース (Source)
>
> **概要**: `val` プロパティの getter 内でそのバッキングフィールドへ再代入することが禁止されました
>
> **非推奨サイクル**:
>
> - <1.2: Kotlinコンパイラは `val` の getter 内でバッキングフィールドを変更することを許可していました。これはKotlinのセマンティクスに違反するだけでなく、`final` フィールドに再代入するという不正な挙動のJVMバイトコードを生成していました。
> - 1.2.X: `val` のバッキングフィールドに再代入するコードに対して非推奨の警告が報告されます
> - &gt;=1.3: 非推奨の警告がエラーに引き上げられます

### 反復処理される for ループの前での配列のキャプチャ {id="array-capturing-before-the-for-loop-where-it-is-iterated"}

> **Issue**: [KT-21354](https://youtrack.jetbrains.com/issue/KT-21354)
>
> **コンポーネント**: Kotlin/JVM
>
> **非互換変更の種類**: ソース (Source)
>
> **概要**: for ループの範囲指定内の式がローカル変数であり、それがループ本体内で更新される場合、この変更がループの実行に影響を与えていました。これは、範囲（range）、文字列、コレクションなど、他のコンテナに対する反復処理と矛盾していました。
>
> **非推奨サイクル**:
> 
> - <1.2: 前述のコードパターンは問題なくコンパイルされますが、ローカル変数への更新がループの実行に影響します
> - 1.2.X: for ループの範囲式が、ループ本体内で代入されている配列型のローカル変数である場合に、非推奨の警告が報告されます
> - 1.3: 他のコンテナと整合性を保つよう、このような場合の動作が変更されます

### enum エントリ内のネストされた分類子 (Nested classifiers) {id="nested-classifiers-in-enum-entries"}

> **Issue**: [KT-16310](https://youtrack.jetbrains.com/issue/KT-16310)
>
> **コンポーネント**: コア言語
>
> **非互換変更の種類**: ソース (Source)
>
> **概要**: Kotlin 1.3 以降、enum エントリ内のネストされた分類子（クラス、オブジェクト、インターフェース、アノテーションクラス、enum クラス）は禁止されます
>
> **非推奨サイクル**:
>
> - <1.2: enum エントリ内のネストされた分類子は問題なくコンパイルされますが、実行時に例外が発生して失敗する可能性があります
> - 1.2.X: ネストされた分類子に対して非推奨の警告が報告されます
> - &gt;=1.3: 非推奨の警告がエラーに引き上げられます

### データクラスによる copy のオーバーライド {id="data-class-overriding-copy"}

> **Issue**: [KT-19618](https://youtrack.jetbrains.com/issue/KT-19618)
>
> **コンポーネント**: コア言語
>
> **非互換変更の種類**: ソース (Source)
>
> **概要**: Kotlin 1.3 以降、データクラスが `copy()` をオーバーライドすることは禁止されます
>
> **非推奨サイクル**:
>
> - <1.2: `copy()` をオーバーライドするデータクラスは問題なくコンパイルされますが、実行時に失敗したり奇妙な動作を示したりする可能性があります
> - 1.2.X: `copy()` をオーバーライドするデータクラスに対して非推奨の警告が報告されます
> - &gt;=1.3: 非推奨の警告がエラーに引き上げられます

### 外部クラスのジェネリック型パラメータをキャプチャする Throwable を継承したインナークラス {id="inner-classes-inheriting-throwable-that-capture-generic-parameters-from-the-outer-class"}

> **Issue**: [KT-17981](https://youtrack.jetbrains.com/issue/KT-17981)
>
> **コンポーネント**: コア言語
>
> **非互換変更の種類**: ソース (Source)
>
> **概要**: Kotlin 1.3 以降、インナークラスが `Throwable` を継承することは許可されません
>
> **非推奨サイクル**:
>
> - <1.2: `Throwable` を継承するインナークラスは問題なくコンパイルされます。そのようなインナークラスがたまたまジェネリック型パラメータをキャプチャしていた場合、実行時に失敗する奇妙なコードパターンにつながる可能性がありました。
> - 1.2.X: `Throwable` を継承するインナークラスに対して非推奨の警告が報告されます
> - &gt;=1.3: 非推奨の警告がエラーに引き上げられます

### コンパニオンオブジェクトを伴う複雑なクラス階層に関する可視性ルール {id="visibility-rules-regarding-complex-class-hierarchies-with-companion-objects"}

> **Issue**: [KT-21515](https://youtrack.jetbrains.com/issue/KT-21515), [KT-25333](https://youtrack.jetbrains.com/issue/KT-25333)
>
> **コンポーネント**: コア言語
>
> **非互換変更の種類**: ソース (Source)
>
> **概要**: Kotlin 1.3 以降、コンパニオンオブジェクトやネストされた分類子が関与する複雑なクラス階層において、短い名前による可視性のルールがより厳格になります。   
>
> **非推奨サイクル**:
>
> - <1.2: 以前の可視性ルール（詳細はIssueを参照）
> - 1.2.X: アクセスできなくなる予定の短い名前に対して非推奨の警告が報告されます。ツールは完全修飾名を追加することによる自動移行を提案します。  
> - &gt;=1.3: 非推奨の警告がエラーに引き上げられます。該当するコードには完全修飾子または明示的なインポートを追加する必要があります

### 定数ではない vararg アノテーションパラメータ {id="non-constant-vararg-annotation-parameters"}

> **Issue**: [KT-23153](https://youtrack.jetbrains.com/issue/KT-23153)
>
> **コンポーネント**: コア言語
>
> **非互換変更の種類**: ソース (Source)
>
> **概要**: Kotlin 1.3 以降、定数ではない値を vararg アノテーションパラメータとして設定することは禁止されます   
>
> **非推奨サイクル**:
>
> - <1.2: コンパイラは vararg アノテーションパラメータに非定数値を受け渡すことを許可していましたが、実際にはバイトコード生成中にその値が破棄され、直感的でない動作につながっていました
> - 1.2.X: そのようなコードパターンに対して非推奨の警告が報告されます
> - &gt;=1.3: 非推奨の警告がエラーに引き上げられます

### ローカルアノテーションクラス {id="local-annotation-classes"}

> **Issue**: [KT-23277](https://youtrack.jetbrains.com/issue/KT-23277)
>
> **コンポーネント**: コア言語
>
> **非互換変更の種類**: ソース (Source)
>
> **概要**: Kotlin 1.3 以降、ローカルアノテーションクラスはサポートされません
>
> **非推奨サイクル**:
>
> - <1.2: コンパイラはローカルアノテーションクラスを正常にコンパイルしていました
> - 1.2.X: ローカルアノテーションクラスに対して非推奨の警告が報告されます
> - &gt;=1.3: 非推奨の警告がエラーに引き上げられます

### ローカル委任プロパティに対するスマートキャスト {id="smartcasts-on-local-delegated-properties"}

> **Issue**: [KT-22517](https://youtrack.jetbrains.com/issue/KT-22517)
>
> **コンポーネント**: コア言語
>
> **非互換変更の種類**: ソース (Source)
>
> **概要**: Kotlin 1.3 以降、ローカル委任プロパティに対するスマートキャストは許可されません
>
> **非推奨サイクル**:
>
> - <1.2: コンパイラはローカル委任プロパティのスマートキャストを許可していましたが、行儀の悪いデリゲートの場合に不健全なスマートキャストにつながる可能性がありました
> - 1.2.X: ローカル委任プロパティに対するスマートキャストが非推奨として報告されます（コンパイラが警告を出します）
> - &gt;=1.3: 非推奨の警告がエラーに引き上げられます

### mod 演算子の規約 {id="mod-operator-convention"}

> **Issue**: [KT-24197](https://youtrack.jetbrains.com/issue/KT-24197)
>
> **コンポーネント**: コア言語
>
> **非互換変更の種類**: ソース (Source)
>
> **概要**: Kotlin 1.3 以降、`mod` 演算子の宣言およびその宣言に解決される呼び出しは禁止されます 
>
> **非推奨サイクル**:
>
> - 1.1.X, 1.2.X: `operator mod` の宣言およびそれに解決される呼び出しに対して警告が報告されます
> - 1.3.X: 警告はエラーに引き上げられますが、`operator mod` 宣言への解決は引き続き許可されます
> - 1.4.X: `operator mod` への呼び出しの解決が完全に行われなくなります

### 名前付き引数形式での vararg への単一要素の受け渡し {id="passing-single-element-to-vararg-in-named-form"}

> **Issue**: [KT-20588](https://youtrack.jetbrains.com/issue/KT-20588)、[KT-20589](https://youtrack.jetbrains.com/issue/KT-20589)。[KT-20171](https://youtrack.jetbrains.com/issue/KT-20171) も参照
>
> **コンポーネント**: コア言語
>
> **非互換変更の種類**: ソース (Source)
>
> **概要**: Kotlin 1.3 では、vararg に単一要素を代入することは非推奨となり、スプレッド演算子と配列構築の組み合わせに置き換える必要があります。    
>
> **非推奨サイクル**:
>
> - <1.2: 名前付き引数形式で1つの値要素を vararg に代入することは正常にコンパイルされ、配列への*単一*要素の代入として扱われていたため、vararg に配列を渡す際に直感的でない動作を引き起こしていました
> - 1.2.X: そのような代入に対して非推奨の警告が報告され、ユーザーにはスプレッド演算子と配列構築の組み合わせに切り替えることが推奨されます
> - 1.3.X: 警告がエラーに引き上げられます
> - &gt;= 1.4: vararg への単一要素代入のセマンティクスが変更され、配列の代入が配列のスプレッドの代入と同等になります 

### ターゲットが EXPRESSION のアノテーションの保持期間 (Retention) {id="retention-of-annotations-with-target-expression"}

> **Issue**: [KT-13762](https://youtrack.jetbrains.com/issue/KT-13762)
>
> **コンポーネント**: コア言語
>
> **非互換変更の種類**: ソース (Source)
>
> **概要**: Kotlin 1.3 以降、ターゲットが `EXPRESSION` のアノテーションには `SOURCE` の保持期間 (retention) のみが許可されます
>
> **非推奨サイクル**:
>
> - <1.2: ターゲットが `EXPRESSION` で保持期間が `SOURCE` 以外のアノテーションも許可されていましたが、使用箇所では暗黙的に無視されていました
> - 1.2.X: そのようなアノテーションの宣言に対して非推奨の警告が報告されます 
> - &gt;=1.3: 警告がエラーに引き上げられます

### ターゲットが PARAMETER のアノテーションをパラメータの型に適用できないように変更 {id="annotations-with-target-parameter-shouldn-t-be-applicable-to-parameter-s-type"}

> **Issue**: [KT-9580](https://youtrack.jetbrains.com/issue/KT-9580)
>
> **コンポーネント**: コア言語
>
> **非互換変更の種類**: ソース (Source)
>
> **概要**: Kotlin 1.3 以降、ターゲットが `PARAMETER` のアノテーションがパラメータの型に適用された場合、誤ったアノテーションターゲットに関するエラーが適切に報告されるようになります 
>
> **非推奨サイクル**:
>
> - <1.2: 前述のコードパターンは問題なくコンパイルされていました。アノテーションは暗黙的に無視され、バイトコード内には存在しませんでした
> - 1.2.X: そのような使用に対して非推奨の警告が報告されます
> - &gt;=1.3: 警告がエラーに引き上げられます

### Array.copyOfRange はインデックスが範囲外の場合、戻り値の配列を拡張するのではなく例外をスローするように変更 {id="array-copyofrange-throws-an-exception-when-indices-are-out-of-bounds-instead-of-enlarging-the-returned-array"}

> **Issue**: [KT-19489](https://youtrack.jetbrains.com/issue/KT-19489)
>
> **コンポーネント**: kotlin-stdlib (JVM)
>
> **非互換変更の種類**: 動作 (Behavioral)
>
> **概要**: Kotlin 1.3 以降、コピーされる範囲の排他終端を表す `Array.copyOfRange` の `toIndex` 引数が配列のサイズを超えていないことを確認し、超えている場合は `IllegalArgumentException` をスローするようになります。 
>
> **非推奨サイクル**:
>
> - <1.3: `Array.copyOfRange` の呼び出しにおいて `toIndex` が配列サイズより大きい場合、範囲内の不足要素が `null` で埋められ、Kotlinの型システムの健全性を損なっていました。 
> - &gt;=1.3: `toIndex` が配列の範囲内にあるかチェックし、範囲外であれば例外をスローします

### Int.MIN_VALUE および Long.MIN_VALUE の step を持つ Int および Long の Progression を禁止し、インスタンス化を不許可に変更 {id="progressions-of-ints-and-longs-with-a-step-of-int-min-value-and-long-min-value-are-outlawed-and-won-t-be-allowed-to-be-instantiated"}

> **Issue**: [KT-17176](https://youtrack.jetbrains.com/issue/KT-17176)
>
> **コンポーネント**: kotlin-stdlib (JVM)
>
> **非互換変更の種類**: 動作 (Behavioral)
>
> **概要**: Kotlin 1.3 以降、整数数列（Progression）の step の値としてその整数型（`Long` または `Int`）の負の最小値を持つことが禁止されます。これにより、`IntProgression.fromClosedRange(0, 1, step = Int.MIN_VALUE)` を呼び出すと `IllegalArgumentException` がスローされます 
>
> **非推奨サイクル**:
>
> - <1.3: `Int.MIN_VALUE` の step を持つ `IntProgression` を作成することが可能でしたが、これは `[0, -2147483648]` という2つの値を生成し、直感的でない動作となっていました 
> - &gt;=1.3: step がその整数型の負の最小値である場合、`IllegalArgumentException` をスローします

### 非常に長いシーケンスに対する操作でのインデックスオーバーフローのチェック {id="check-for-index-overflow-in-operations-on-very-long-sequences"}

> **Issue**: [KT-16097](https://youtrack.jetbrains.com/issue/KT-16097)
>
> **コンポーネント**: kotlin-stdlib (JVM)
>
> **非互換変更の種類**: 動作 (Behavioral)
>
> **概要**: Kotlin 1.3 以降、長いシーケンスに対して `index` や `count` などのメソッドがオーバーフローしないことが確認されるようになります。影響を受けるメソッドの完全なリストについてはIssueを参照してください。 
>
> **非推奨サイクル**:
>
> - <1.3: 非常に長いシーケンスに対してそのようなメソッドを呼び出すと、整数のオーバーフローにより負の結果が生成される可能性がありました 
> - &gt;=1.3: そのようなメソッドでのオーバーフローを検出し、直ちに例外をスローします

### 空のマッチを行う正規表現による split の結果をプラットフォーム間で統一 {id="unify-split-by-an-empty-match-regex-result-across-the-platforms"}

> **Issue**: [KT-21049](https://youtrack.jetbrains.com/issue/KT-21049)
>
> **コンポーネント**: kotlin-stdlib (JVM)
>
> **非互換変更の種類**: 動作 (Behavioral)
>
> **概要**: Kotlin 1.3 以降、空マッチの正規表現による `split` メソッドの動作がすべてのプラットフォーム間で統一されます 
>
> **非推奨サイクル**:
>
> - <1.3: 前述の呼び出しの動作は、JS、JRE 6、JRE 7 と JRE 8+ の間で異なっていました
> - &gt;=1.3: プラットフォーム間で動作が統一されます

### コンパイラ配布物内の非推奨アーティファクトの廃止 {id="discontinued-deprecated-artifacts-in-the-compiler-distribution"}

> **Issue**: [KT-23799](https://youtrack.jetbrains.com/issue/KT-23799)
>
> **コンポーネント**: その他
>
> **非互換変更の種類**: バイナリ (Binary)
>
> **概要**: Kotlin 1.3 では、以下の非推奨バイナリアーティファクトが廃止されます：
> - `kotlin-runtime`: 代わりに `kotlin-stdlib` を使用してください
> - `kotlin-stdlib-jre7/8`: 代わりに `kotlin-stdlib-jdk7/8` を使用してください
> - コンパイラ配布物内の `kotlin-jslib`: 代わりに `kotlin-stdlib-js` を使用してください
>
> **非推奨サイクル**:
>
> - 1.2.X: これらのアーティファクトは非推奨としてマークされ、コンパイラはそれらの使用に対して警告を報告しました
> - &gt;=1.3: アーティファクトが廃止されます

### stdlib 内のアノテーション {id="annotations-in-stdlib"}

> **Issue**: [KT-21784](https://youtrack.jetbrains.com/issue/KT-21784)
>
> **コンポーネント**: kotlin-stdlib (JVM)
>
> **非互換変更の種類**: バイナリ (Binary)
>
> **概要**: Kotlin 1.3 では、`org.jetbrains.annotations` パッケージのアノテーションが stdlib から削除され、コンパイラに付属する別のアーティファクト（`annotations-13.0.jar` および `mutability-annotations-compat.jar`）に移動されます
>
> **非推奨サイクル**:
>
> - <1.3: アノテーションは stdlib アーティファクトに同梱されていました
> - &gt;=1.3: アノテーションは別個のアーティファクトとして提供されます