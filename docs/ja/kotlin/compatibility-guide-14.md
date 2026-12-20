[//]: # (title: Kotlin 1.4.x 互換性ガイド)

_[言語をモダンに保つこと](kotlin-evolution-principles.md)_ と _[快適なアップデート](kotlin-evolution-principles.md)_ は、Kotlin 言語設計における基本原則の一部です。前者は言語の進化を妨げる構成要素は削除されるべきであると述べており、後者はコードの移行を可能な限りスムーズにするために、そのような削除は事前に十分に周知されるべきであると述べています。

言語の変更のほとんどは、アップデートの変更履歴やコンパイラの警告など他のチャネルを通じてすでに発表されていますが、このドキュメントではそれらをすべてまとめ、Kotlin 1.3 から Kotlin 1.4 への移行に関する完全なリファレンスを提供します。

## 基本用語 {id="basic-terms"}

このドキュメントでは、いくつかの種類の互換性を紹介します：

- _ソース（source）_: ソース非互換の変更により、以前は問題なくコンパイルできていた（エラーや警告がなかった）コードがコンパイルできなくなります
- _バイナリ（binary）_: 2つのバイナリアーティファクトを入れ替えてもロードエラーやリンクエラーが発生しない場合、それらはバイナリ互換であると言われます
- _振る舞い（behavioral）_: 変更を適用する前後で同じプログラムが異なる動作を示す場合、その変更は振る舞い非互換であると言われます

これらの定義は純粋な Kotlin に対してのみ与えられている点に注意してください。他の言語の観点（例えば Java など）からの Kotlin コードの互換性は、このドキュメントの対象外です。

## 言語と標準ライブラリ（stdlib） {id="language-and-stdlib"}

### in 中置演算子と ConcurrentHashMap における予期しない動作 {id="unexpected-behavior-with-in-infix-operator-and-concurrenthashmap"}

> **課題**: [KT-18053](https://youtrack.jetbrains.com/issue/KT-18053)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 では、Java で記述された `java.util.Map` の実装クラスに由来する自動演算子 `contains` が禁止されます
> 
> **非推奨サイクル**:
> 
> - < 1.4: 呼び出し側で問題のある演算子に対して警告を導入
> - &gt;= 1.4: この警告をエラーに引き上げ、
>  `-XXLanguage:-ProhibitConcurrentHashMapContains` を使用して一時的に 1.4 より前の動作に戻すことが可能

### public なインラインメンバー内での protected メンバーへのアクセスの禁止 {id="prohibit-access-to-protected-members-inside-public-inline-members"}

> **課題**: [KT-21178](https://youtrack.jetbrains.com/issue/KT-21178)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 では、public なインラインメンバーから protected メンバーへのアクセスが禁止されます。
> 
> **非推奨サイクル**:
> 
> - < 1.4: 問題のあるケースに対して呼び出し側で警告を導入
> - 1.4: この警告をエラーに引き上げ、
>  `-XXLanguage:-ProhibitProtectedCallFromInline` を使用して一時的に 1.4 より前の動作に戻すことが可能

### 暗黙のレシーバーを持つ呼び出しでのコントラクト {id="contracts-on-calls-with-implicit-receivers"}

> **課題**: [KT-28672](https://youtrack.jetbrains.com/issue/KT-28672)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: 振る舞い
> 
> **概要**: 1.4 では、暗黙のレシーバーを持つ呼び出しにおいてコントラクトからのスマートキャストが利用可能になります
> 
> **非推奨サイクル**: 
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
>  `-XXLanguage:-ContractsOnCallsWithImplicitReceiver` を使用して一時的に 1.4 より前の動作に戻すことが可能

### 浮動小数点数比較の不整合な動作 {id="inconsistent-behavior-of-floating-point-number-comparisons"}

> **課題**: [KT-22723](https://youtrack.jetbrains.com/issue/KT-22723)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: 振る舞い
> 
> **概要**: Kotlin 1.4 以降、Kotlin コンパイラは浮動小数点数の比較に IEEE 754 標準を使用します
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
>  `-XXLanguage:-ProperIeee754Comparisons` を使用して一時的に 1.4 より前の動作に戻すことが可能

### ジェネリックラムダ内の最後の式でスマートキャストが効かない {id="no-smart-cast-on-the-last-expression-in-a-generic-lambda"}

> **課題**: [KT-15020](https://youtrack.jetbrains.com/issue/KT-15020)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: 振る舞い
> 
> **概要**: 1.4 以降、ラムダ内の最後の式に対するスマートキャストが正しく適用されるようになります
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
> `-XXLanguage:-NewInference` を使用して一時的に 1.4 より前の動作に戻すことが可能。なお、このフラグを使用するといくつかの新しい言語機能も無効化されます。

### 結果を Unit に強制変換する際にラムダ引数の順序に依存しないように変更 {id="do-not-depend-on-the-order-of-lambda-arguments-to-coerce-result-to-unit"}

> **課題**: [KT-36045](https://youtrack.jetbrains.com/issue/KT-36045)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 以降、ラムダの引数は `Unit` への暗黙の強制変換なしに個別に解決されます
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
> `-XXLanguage:-NewInference` を使用して一時的に 1.4 より前の動作に戻すことが可能。なお、このフラグを使用するといくつかの新しい言語機能も無効化されます。

### raw 型と整数リテラル型の間での誤った共通スーパータイプが不健全なコードを引き起こす {id="wrong-common-supertype-between-raw-and-integer-literal-type-leads-to-unsound-code"}

> **課題**: [KT-35681](https://youtrack.jetbrains.com/issue/KT-35681)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 以降、raw な `Comparable` 型と整数リテラル型との間の共通スーパータイプがより具体的に（more specific）なります
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
> `-XXLanguage:-NewInference` を使用して一時的に 1.4 より前の動作に戻すことが可能。なお、このフラグを使用するといくつかの新しい言語機能も無効化されます。

### 複数の等しい型変数が異なる型でインスタンス化されることによる型安全性の問題 {id="type-safety-problem-because-several-equal-type-variables-are-instantiated-with-a-different-types"}

> **課題**: [KT-35679](https://youtrack.jetbrains.com/issue/KT-35679)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 以降、Kotlin コンパイラは等しい型変数を異なる型でインスタンス化することを禁止します
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
> `-XXLanguage:-NewInference` を使用して一時的に 1.4 より前の動作に戻すことが可能。なお、このフラグを使用するといくつかの新しい言語機能も無効化されます。

### 交差型の誤ったサブタイピングによる型安全性の問題 {id="type-safety-problem-because-of-incorrect-subtyping-for-intersection-types"}

> **課題**: [KT-22474](https://youtrack.jetbrains.com/issue/KT-22474)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 では、交差型（intersection types）のサブタイピングが改良され、より正しく動作するようになります
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
> `-XXLanguage:-NewInference` を使用して一時的に 1.4 より前の動作に戻すことが可能。なお、このフラグを使用するといくつかの新しい言語機能も無効化されます。

### ラムダ内の空の when 式で型の不一致が発生しない {id="no-type-mismatch-with-an-empty-when-expression-inside-lambda"}

> **課題**: [KT-17995](https://youtrack.jetbrains.com/issue/KT-17995)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 以降、ラムダの最後の式として使用された空の `when` 式に対して型の不一致（type mismatch）が発生するようになります
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
> `-XXLanguage:-NewInference` を使用して一時的に 1.4 より前の動作に戻すことが可能。なお、このフラグを使用するといくつかの新しい言語機能も無効化されます。

### 早期リターンがあり、戻り値の候補の1つに整数リテラルが含まれるラムダの戻り値の型が Any と推論される {id="return-type-any-inferred-for-lambda-with-early-return-with-integer-literal-in-one-of-possible-return-values"}

> **課題**: [KT-20226](https://youtrack.jetbrains.com/issue/KT-20226)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 以降、早期リターン（early return）が存在する場合のラムダから返される整数型がより具体的に推論されるようになります
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
> `-XXLanguage:-NewInference` を使用して一時的に 1.4 より前の動作に戻すことが可能。なお、このフラグを使用するといくつかの新しい言語機能も無効化されます。

### 再帰的な型を持つスター投影の適切なキャプチャ {id="proper-capturing-of-star-projections-with-recursive-types"}

> **課題**: [KT-33012](https://youtrack.jetbrains.com/issue/KT-33012)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 以降、再帰的な型に対するキャプチャがより正しく動作するようになるため、より多くの候補が適用可能になります
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
> `-XXLanguage:-NewInference` を使用して一時的に 1.4 より前の動作に戻すことが可能。なお、このフラグを使用するといくつかの新しい言語機能も無効化されます。

### 完全な型（non-proper type）と柔軟な型（flexible type）による共通スーパータイプ計算が誤った結果を引き起こす {id="common-supertype-calculation-with-non-proper-type-and-flexible-one-leads-to-incorrect-results"}

> **課題**: [KT-37054](https://youtrack.jetbrains.com/issue/KT-37054)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: 振る舞い
> 
> **概要**: Kotlin 1.4 以降、柔軟な型同士の共通スーパータイプがより具体的になり、実行時エラーから保護されます
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
> `-XXLanguage:-NewInference` を使用して一時的に 1.4 より前の動作に戻すことが可能。なお、このフラグを使用するといくつかの新しい言語機能も無効化されます。

### null許容型引数に対するキャプチャ変換の欠如による型安全性の問題 {id="type-safety-problem-because-of-lack-of-captured-conversion-against-nullable-type-argument"}

> **課題**: [KT-35487](https://youtrack.jetbrains.com/issue/KT-35487)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 以降、キャプチャされた型と null 許容型との間のサブタイピングがより正確になり、実行時エラーから保護されます
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
> `-XXLanguage:-NewInference` を使用して一時的に 1.4 より前の動作に戻すことが可能。なお、このフラグを使用するといくつかの新しい言語機能も無効化されます。

### 非チェックキャスト後における共変型の交差型の保持 {id="preserve-intersection-type-for-covariant-types-after-unchecked-cast"}
 
> **課題**: [KT-37280](https://youtrack.jetbrains.com/issue/KT-37280)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 以降、共変型の非チェックキャスト（unchecked cast）では、非チェックキャストの型ではなく、スマートキャストのための交差型が生成されます。
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
> `-XXLanguage:-NewInference` を使用して一時的に 1.4 より前の動作に戻すことが可能。なお、このフラグを使用するといくつかの新しい言語機能も無効化されます。

### this 式の使用によるビルダー推論からの型変数の漏落 {id="type-variable-leaks-from-builder-inference-because-of-using-this-expression"}
 
> **課題**: [KT-32126](https://youtrack.jetbrains.com/issue/KT-32126)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 以降、他に適切な制約がない場合、`sequence {}` のようなビルダー関数内での `this` の使用は禁止されます
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
> `-XXLanguage:-NewInference` を使用して一時的に 1.4 より前の動作に戻すことが可能。なお、このフラグを使用するといくつかの新しい言語機能も無効化されます。

### null許容型引数を持つ反変型に対する誤ったオーバーロード解決 {id="wrong-overload-resolution-for-contravariant-types-with-nullable-type-arguments"}
 
> **課題**: [KT-31670](https://youtrack.jetbrains.com/issue/KT-31670)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 以降、反変の型引数を取る関数の2つのオーバーロードが型の null 許容性のみで異なる場合（`In<T>` と `In<T?>` など）、null 許容型の方がより具体的であるとみなされます。
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
> `-XXLanguage:-NewInference` を使用して一時的に 1.4 より前の動作に戻すことが可能。なお、このフラグを使用するといくつかの新しい言語機能も無効化されます。

### 非ネストの再帰的制約を伴うビルダー推論 {id="builder-inference-with-non-nested-recursive-constraints"}
 
> **課題**: [KT-34975](https://youtrack.jetbrains.com/issue/KT-34975)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 以降、渡されたラムダ内の再帰的制約に依存する型を持つ `sequence {}` などのビルダー関数は、コンパイラエラーを引き起こします。
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
> `-XXLanguage:-NewInference` を使用して一時的に 1.4 より前の動作に戻すことが可能。なお、このフラグを使用するといくつかの新しい言語機能も無効化されます。

### 早期の型変数固定による矛盾した制約システムの発生 {id="eager-type-variable-fixation-leads-to-a-contradictory-constraint-system"}
 
> **課題**: [KT-25175](https://youtrack.jetbrains.com/issue/KT-25175)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 以降、特定のケースにおいて型推論が過度に早期に決定（eager fixation）を行わなくなり、矛盾のない制約システムを見つけられるようになります。
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
> `-XXLanguage:-NewInference` を使用して一時的に 1.4 より前の動作に戻すことが可能。なお、このフラグを使用するといくつかの新しい言語機能も無効化されます。

### open な関数での tailrec 修飾子の禁止 {id="prohibit-tailrec-modifier-on-open-functions"}

> **課題**: [KT-18541](https://youtrack.jetbrains.com/issue/KT-18541)
> 
> **コンポーネント**: コア言語
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 以降、関数に `open` と `tailrec` 修飾子を同時に持たせることはできなくなります。
> 
> **非推奨サイクル**:
> 
> - < 1.4: `open` と `tailrec` 修飾子が両方付いている関数に対して警告を報告（プログレッシブモードではエラー）。
> - &gt;= 1.4: この警告をエラーに引き上げます。

### コンパニオンオブジェクトの INSTANCE フィールドがコンパニオンオブジェクトクラス自体よりも可視性が高い問題 {id="the-instance-field-of-a-companion-object-more-visible-than-the-companion-object-class-itself"}

> **課題**: [KT-11567](https://youtrack.jetbrains.com/issue/KT-11567)
> 
> **コンポーネント**: Kotlin/JVM
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 以降、コンパニオンオブジェクトが private である場合、その `INSTANCE` フィールドも private になります
> 
> **非推奨サイクル**:
> 
> - < 1.4: コンパイラは非推奨フラグ付きでオブジェクトの `INSTANCE` を生成
> - &gt;= 1.4: コンパニオンオブジェクトの `INSTANCE` フィールドが適切な可視性を持つようになります

### return の前に挿入された外側の finally ブロックが、finally のない内側の try ブロックの catch 区間から除外されない {id="outer-finally-block-inserted-before-return-is-not-excluded-from-the-catch-interval-of-the-inner-try-block-without-finally"}

> **課題**: [KT-31923](https://youtrack.jetbrains.com/issue/KT-31923)
> 
> **コンポーネント**: Kotlin/JVM
> 
> **非互換変更の種類**: 振る舞い
> 
> **概要**: Kotlin 1.4 以降、ネストされた `try/catch` ブロックに対して catch 区間が適切に計算されるようになります
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
>  `-XXLanguage:-ProperFinally` を使用して一時的に 1.4 より前の動作に戻すことが可能

### 共変およびジェネリクス特化のオーバーライドの戻り値の型位置で、インラインクラスのボックス化バージョンを使用 {id="use-the-boxed-version-of-an-inline-class-in-return-type-position-for-covariant-and-generic-specialized-overrides"}

> **課題**: [KT-30419](https://youtrack.jetbrains.com/issue/KT-30419)
> 
> **コンポーネント**: Kotlin/JVM
> 
> **非互換変更の種類**: 振る舞い
> 
> **概要**: Kotlin 1.4 以降、共変オーバーライドおよびジェネリクス特化オーバーライドを使用する関数は、インラインクラスのボックス化された値を返します
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更されました

### Kotlin インターフェースへの委譲を使用する際に JVM バイトコードでチェック例外を宣言しないように変更 {id="do-not-declare-checked-exceptions-in-jvm-bytecode-when-using-delegation-to-kotlin-interfaces"}

> **課題**: [KT-35834](https://youtrack.jetbrains.com/issue/KT-35834)
> 
> **コンポーネント**: Kotlin/JVM
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 では、Kotlin インターフェースへの委譲中にチェック例外を生成しなくなります
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
>  `-XXLanguage:-DoNotGenerateThrowsForDelegatedKotlinMembers` を使用して一時的に 1.4 より前の動作に戻すことが可能

### 引数が別の配列にラップされるのを防ぐため、単一の可変長引数（vararg）パラメータを持つメソッドへのシグネチャポリモーフィック呼び出しの動作を変更 {id="changed-behavior-of-signature-polymorphic-calls-to-methods-with-a-single-vararg-parameter-to-avoid-wrapping-the-argument-into-another-array"}

> **課題**: [KT-35469](https://youtrack.jetbrains.com/issue/KT-35469)
> 
> **コンポーネント**: Kotlin/JVM
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 では、シグネチャポリモーフィック（signature-polymorphic）な呼び出しにおいて引数を別の配列にラップしなくなります
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更されました

### KClass がジェネリックパラメータとして使用されている際のアノテーション内の誤ったジェネリクスシグネチャ {id="incorrect-generic-signature-in-annotations-when-kclass-is-used-as-a-generic-parameter"}

> **課題**: [KT-35207](https://youtrack.jetbrains.com/issue/KT-35207)
> 
> **コンポーネント**: Kotlin/JVM
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 では、KClass がジェネリックパラメータとして使用されている場合のアノテーション内の誤った型マッピングが修正されます
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更されました

### シグネチャポリモーフィック呼び出しでのスプレッド演算子の禁止 {id="forbid-spread-operator-in-signature-polymorphic-calls"}

> **課題**: [KT-35226](https://youtrack.jetbrains.com/issue/KT-35226)
> 
> **コンポーネント**: Kotlin/JVM
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 では、シグネチャポリモーフィックな呼び出しでのスプレッド演算子（*）の使用が禁止されます
> 
> **非推奨サイクル**:
> 
> - < 1.4: シグネチャポリモーフィックな呼び出しでのスプレッド演算子の使用に対して警告を報告
> - &gt;= 1.5: この警告をエラーに引き上げ、
> `-XXLanguage:-ProhibitSpreadOnSignaturePolymorphicCall` を使用して一時的に 1.4 より前の動作に戻すことが可能

### 末尾再帰最適化された関数におけるデフォルト値の初期化順序の変更 {id="change-initialization-order-of-default-values-for-tail-recursive-optimized-functions"}

> **課題**: [KT-31540](https://youtrack.jetbrains.com/issue/KT-31540)
> 
> **コンポーネント**: Kotlin/JVM
> 
> **非互換変更の種類**: 振る舞い
> 
> **概要**: Kotlin 1.4 以降、末尾再帰関数の初期化順序は通常の関数と同じになります
> 
> **非推奨サイクル**:
> 
> - < 1.4: 問題のある関数について宣言側で警告を報告
> - &gt;= 1.4: 動作が変更され、
>  `-XXLanguage:-ProperComputationOrderOfTailrecDefaultParameters` を使用して一時的に 1.4 より前の動作に戻すことが可能

### const でない val に対して ConstantValue 属性を生成しないように変更 {id="do-not-generate-constantvalue-attribute-for-non-const-vals"}

> **課題**: [KT-16615](https://youtrack.jetbrains.com/issue/KT-16615)
> 
> **コンポーネント**: Kotlin/JVM
> 
> **非互換変更の種類**: 振る舞い
> 
> **概要**: Kotlin 1.4 以降、コンパイラは `const` でない `val` に対して `ConstantValue` 属性を生成しなくなります
> 
> **非推奨サイクル**:
> 
> - < 1.4: IntelliJ IDEA のインスペクションを通じて警告を報告
> - &gt;= 1.4: 動作が変更され、
>  `-XXLanguage:-NoConstantValueAttributeForNonConstVals` を使用して一時的に 1.4 より前の動作に戻すことが可能

### open なメソッド上の @JvmOverloads に対して生成されるオーバーロードを final に変更 {id="generated-overloads-for-jvmoverloads-on-open-methods-should-be-final"}

> **課題**: [KT-33240](https://youtrack.jetbrains.com/issue/KT-33240)
> 
> **コンポーネント**: Kotlin/JVM
> 
> **非互換変更の種類**: ソース
> 
> **概要**: `@JvmOverloads` を持つ関数に対して生成されるオーバーロードは、`final` として生成されるようになります
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更され、
>  `-XXLanguage:-GenerateJvmOverloadsAsFinal` を使用して一時的に 1.4 より前の動作に戻すことが可能

### kotlin.Result を返すラムダがアンボックス化された値ではなくボックス化された値を返すように変更 {id="lambdas-returning-kotlin-result-now-return-boxed-value-instead-of-unboxed"}

> **課題**: [KT-39198](https://youtrack.jetbrains.com/issue/KT-39198)
> 
> **コンポーネント**: Kotlin/JVM
> 
> **非互換変更の種類**: 振る舞い
> 
> **概要**: Kotlin 1.4 以降、`kotlin.Result` 型の値を返すラムダは、アンボックス化された値ではなくボックス化された値を返すようになります
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更されました

### null チェックによる例外の統一 {id="unify-exceptions-from-null-checks"}

> **課題**: [KT-22275](https://youtrack.jetbrains.com/issue/KT-22275)
> 
> **コンポーネント**: Kotlin/JVM
> 
> **非互換変更の種類**: 振る舞い
> 
> **概要**: Kotlin 1.4 以降、すべての実行時 null チェックは `java.lang.NullPointerException` をスローするようになります
> 
> **非推奨サイクル**:
> 
> - < 1.4: 実行時 null チェックは、`KotlinNullPointerException`、`IllegalStateException`、`IllegalArgumentException`、`TypeCastException` など、異なる例外をスローします
> - &gt;= 1.4: すべての実行時 null チェックが `java.lang.NullPointerException` をスローするようになります。
>   `-Xno-unified-null-checks` を使用して一時的に 1.4 より前の動作に戻すことが可能です

### 配列/リストの操作 contains、indexOf、lastIndexOf における浮動小数点値の比較: IEEE 754 か全順序か {id="comparing-floating-point-values-in-array-list-operations-contains-indexof-lastindexof-ieee-754-or-total-order"}

> **課題**: [KT-28753](https://youtrack.jetbrains.com/issue/KT-28753)
> 
> **コンポーネント**: kotlin-stdlib (JVM)
> 
> **非互換変更の種類**: 振る舞い
> 
> **概要**: `Double/FloatArray.asList()` から返される `List` 実装は、全順序（total order）の同等性を使用するように `contains`、`indexOf`、および `lastIndexOf` を実装します
> 
> **非推奨サイクル**: 
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更されました

### コレクションの min および max 関数の戻り値の型を段階的に非 null 許容へと変更 {id="gradually-change-the-return-type-of-collection-min-and-max-functions-to-non-nullable"}

> **課題**: [KT-38854](https://youtrack.jetbrains.com/issue/KT-38854)
> 
> **コンポーネント**: kotlin-stdlib (JVM)
> 
> **非互換変更の種類**: ソース
> 
> **概要**: コレクションの `min` および `max` 関数の戻り値の型は、1.6 で非 null 許容（non-nullable）に変更されます
> 
> **非推奨サイクル**:
> 
> - 1.4: 同義語として `...OrNull` 関数を導入し、影響を受ける API を非推奨化（詳細は課題を参照）
> - 1.5.x: 影響を受ける API の非推奨レベルをエラーに引き上げ
> - &gt;=1.6: 影響を受ける API を非 null 許容の戻り値の型で再導入

### appendLine の推奨に伴う appendln の非推奨化 {id="deprecate-appendln-in-favor-of-appendline"}

> **課題**: [KT-38754](https://youtrack.jetbrains.com/issue/KT-38754)
> 
> **コンポーネント**: kotlin-stdlib (JVM)
> 
> **非互換変更の種類**: ソース
> 
> **概要**: `StringBuilder.appendLine()` が推奨され、`StringBuilder.appendln()` は非推奨になります
> 
> **非推奨サイクル**:
> 
> - 1.4: `appendln` の代替として `appendLine` 関数を導入し、`appendln` を非推奨化
> - &gt;=1.5: 非推奨レベルをエラーに引き上げ

### 浮動小数点型から Short および Byte への変換の非推奨化 {id="deprecate-conversions-of-floating-point-types-to-short-and-byte"}

> **課題**: [KT-30360](https://youtrack.jetbrains.com/issue/KT-30360)
> 
> **コンポーネント**: kotlin-stdlib (JVM)
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 以降、浮動小数点型から `Short` および `Byte` への変換は非推奨になります
> 
> **非推奨サイクル**:
> 
> - 1.4: `Double.toShort()/toByte()` および `Float.toShort()/toByte()` を非推奨にし、代替案を提示
> - &gt;=1.5: 非推奨レベルをエラーに引き上げ

### 無効な startIndex に対する Regex.findAll のフェイルファスト化 {id="fail-fast-in-regex-findall-on-an-invalid-startindex"}

> **課題**: [KT-28356](https://youtrack.jetbrains.com/issue/KT-28356)
> 
> **コンポーネント**: kotlin-stdlib
> 
> **非互換変更の種類**: 振る舞い
> 
> **概要**: Kotlin 1.4 以降、`findAll` は `findAll` に入った時点で `startIndex` が入力文字シーケンスの有効な位置インデックスの範囲内にあるかをチェックし、範囲外であれば `IndexOutOfBoundsException` をスローするように改善されます
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更されました

### 非推奨の kotlin.coroutines.experimental の削除 {id="remove-deprecated-kotlin-coroutines-experimental"}

> **課題**: [KT-36083](https://youtrack.jetbrains.com/issue/KT-36083)
> 
> **コンポーネント**: kotlin-stdlib
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 以降、非推奨だった `kotlin.coroutines.experimental` API が標準ライブラリ（stdlib）から削除されます
> 
> **非推奨サイクル**:
> 
> - < 1.4: `kotlin.coroutines.experimental` は `ERROR` レベルで非推奨
> - &gt;= 1.4: `kotlin.coroutines.experimental` が標準ライブラリから削除。JVM では別の互換性アーティファクトが提供されます（詳細は課題を参照）。

### 非推奨の mod 演算子の削除 {id="remove-deprecated-mod-operator"}

> **課題**: [KT-26654](https://youtrack.jetbrains.com/issue/KT-26654)
> 
> **コンポーネント**: kotlin-stdlib
> 
> **非互換変更の種類**: ソース
> 
> **概要**: Kotlin 1.4 以降、数値型の `mod` 演算子が標準ライブラリから削除されます
> 
> **非推奨サイクル**:
> 
> - < 1.4: `mod` は `ERROR` レベルで非推奨
> - &gt;= 1.4: `mod` は標準ライブラリから削除

### Throwable.addSuppressed メンバーを非表示にし、代わりに拡張関数を優先 {id="hide-throwable-addsuppressed-member-and-prefer-extension-instead"}

> **課題**: [KT-38777](https://youtrack.jetbrains.com/issue/KT-38777)
> 
> **コンポーネント**: kotlin-stdlib
> 
> **非互換変更の種類**: 振る舞い
> 
> **概要**: `Throwable.addSuppressed()` メンバー関数よりも、`Throwable.addSuppressed()` 拡張関数が優先されるようになります
> 
> **非推奨サイクル**:
> 
> - < 1.4: 以前の動作（詳細は課題を参照）
> - &gt;= 1.4: 動作が変更されました

### capitalize が二重音字をタイトルケースに変換するように変更 {id="capitalize-should-convert-digraphs-to-title-case"}

> **課題**: [KT-38817](https://youtrack.jetbrains.com/issue/KT-38817)
> 
> **コンポーネント**: kotlin-stdlib
> 
> **非互換変更の種類**: 振る舞い
> 
> **概要**: `String.capitalize()` 関数は、[セルボ・クロアチア語のガイ式ラテン文字（Gaj's Latin alphabet）](https://en.wikipedia.org/wiki/Gaj%27s_Latin_alphabet)の二重音字（digraphs）をタイトルケース（`Ǆ` ではなく `ǅ`）にキャピタライズするようになります
> 
> **非推奨サイクル**:
> 
> - < 1.4: 二重音字が大文字（`Ǆ`）にキャピタライズされる
> - &gt;= 1.4: 二重音字がタイトルケース（`ǅ`）にキャピタライズされる

## ツール {id="tools"}

### Windows 上で区切り文字を含むコンパイラ引数は二重引用符で囲む必要がある {id="compiler-arguments-with-delimiter-characters-must-be-passed-in-double-quotes-on-windows"}

> **課題**: [KT-41309](https://youtrack.jetbrains.com/issue/KT-41309)
> 
> **コンポーネント**: CLI
> 
> **非互換変更の種類**: 振る舞い
> 
> **概要**: Windows 上において、区切り文字（空白、`=`、`;`、`,`）を含む `kotlinc.bat` の引数は、二重引用符（`"`）で囲む必要があります
> 
> **非推奨サイクル**:
> 
> - < 1.4: すべてのコンパイラ引数は引用符なしで渡される
> - &gt;= 1.4: 区切り文字（空白、`=`、`;`、`,`）を含むコンパイラ引数は二重引用符（`"`）を必要とします

### KAPT: プロパティに対して生成される合成 $annotations() メソッドの名前が変更 {id="kapt-names-of-synthetic-annotations-methods-for-properties-have-changed"}

> **課題**: [KT-36926](https://youtrack.jetbrains.com/issue/KT-36926)
> 
> **コンポーネント**: KAPT
> 
> **非互換変更の種類**: 振る舞い
> 
> **概要**: KAPT によってプロパティに対して生成される合成 `$annotations()` メソッドの名前が 1.4 で変更されました
> 
> **非推奨サイクル**:
> 
> - < 1.4: プロパティに対する合成 `$annotations()` メソッドの名前は、テンプレート `<propertyName>@annotations()` に従う
> - &gt;= 1.4: プロパティに対する合成 `$annotations()` メソッドの名前に `get` プレフィックスが含まれるようになる: `get<PropertyName>@annotations()`