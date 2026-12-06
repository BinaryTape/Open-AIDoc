[//]: # (title: Kotlin 2.3.x 互換性ガイド)

_[言語の現代性の維持 (Keeping the Language Modern)](kotlin-evolution-principles.md)_ と _[快適なアップデート (Comfortable Updates)](kotlin-evolution-principles.md)_ は、Kotlin 言語設計における基本原則の一部です。前者は言語の進化を妨げる構文を取り除くべきであるとし、後者はコードの移行を可能な限りスムーズにするために、その削除について事前によく周知すべきであるとしています。

言語の変更のほとんどは、アップデートの変更履歴やコンパイラの警告など他の手段を通じてすでに発表されていますが、このドキュメントではそれらをすべてまとめ、Kotlin 2.2 から Kotlin 2.3 への移行のための完全なリファレンスを提供します。また、このドキュメントにはツール関連の変更に関する情報も含まれています。

## 基本用語 {id="basic-terms"}

このドキュメントでは、いくつかの種類の互換性を紹介します：

- _ソース (source)_: ソース非互換の変更により、以前は問題なく（エラーや警告なしで）コンパイルできていたコードがコンパイルできなくなります。
- _バイナリ (binary)_: 2つのバイナリアーティファクトを入れ替えてもロードやリンクのエラーが発生しない場合、それらはバイナリ互換であると言います。
- _動作 (behavioral)_: 変更を適用する前後で同一のプログラムが異なる動作を示す場合、その変更は動作非互換であると言います。

これらの定義は純粋な Kotlin に対してのみ与えられている点に注意してください。他の言語の観点（例えば Java からなど）における Kotlin コードの互換性は、このドキュメントの対象外です。

## 言語 {id="language"}

### `-language-version` における 1.8 および 1.9 のサポートを終了 {id="drop-support-in-language-version-for-1-8-and-1-9"}

> **課題**: [KT-76343](https://youtrack.jetbrains.com/issue/KT-76343)、[KT-76344](https://youtrack.jetbrains.com/issue/KT-76344)
>
> **コンポーネント**: コンパイラ
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: Kotlin 2.3 以降、コンパイラは [`-language-version=1.8`](compiler-reference.md#language-version-version) をサポートしなくなりました。また、非 JVM プラットフォームに対する `-language-version=1.9` のサポートも削除されました。
>
> **非推奨化サイクル**:
>
> - 2.2.0: バージョン 1.8 および 1.9 を指定して `-language-version` を使用した場合に警告を出力
> - 2.3.0: すべてのプラットフォームにおいてバージョン 1.8、および非 JVM プラットフォームにおいてバージョン 1.9 を指定した `-language-version` の警告をエラーに格上げ

### 型エイリアスを伴う推論された型に対する上限境界制約違反エラーの報告 {id="report-upper-bound-constraint-violation-errors-for-inferred-types-with-typealiases"}

> **課題**: [KTLC-287](https://youtrack.jetbrains.com/issue/KTLC-287)
>
> **コンポーネント**: コア言語
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: 以前は、推論された型の上限境界制約違反に関するエラーをコンパイラが出力していませんでした。Kotlin 2.3.0 でこれが修正され、すべての型パラメータにわたって一貫してエラーが報告されるようになりました。
>
> **非推奨化サイクル**:
>
> - 2.2.20: 暗黙的な型引数による境界違反に対して非推奨警告を出力
> - 2.3.0: 暗黙的な型引数に対する `UPPER_BOUND_VIOLATED` の警告をエラーに格上げ

### `inline` および `crossinline` ラムダに対する `@JvmSerializableLambda` アノテーションの禁止 {id="prohibit-jvmserializablelambda-annotation-on-inline-and-crossinline-lambdas"}

> **課題**: [KTLC-9](https://youtrack.jetbrains.com/issue/KTLC-9)
>
> **コンポーネント**: コア言語
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: `@JvmSerializableLambda` アノテーションを `inline` または `crossinline` ラムダに適用できなくなりました。これらのラムダはシリアライズ可能ではないため、`@JvmSerializableLambda` を適用しても効果がありませんでした。
>
> **非推奨化サイクル**:
>
> - 2.1.20: `inline` および `crossinline` ラムダに `@JvmSerializableLambda` が適用された場合に警告を出力
> - 2.3.0: 警告をエラーに格上げ。この変更はプログレッシブモードで有効化可能

### ジェネリックシグネチャが一致しない場合の Java クラスへの Kotlin インターフェース委譲の禁止 {id="prohibit-delegating-a-kotlin-interface-to-a-java-class-when-the-generic-signatures-don-t-match"}

> **課題**: [KTLC-267](https://youtrack.jetbrains.com/issue/KTLC-267)
>
> **コンポーネント**: コア言語
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: Kotlin 2.3.0 では、ジェネリックなインターフェースメソッドを非ジェネリックなオーバーライドで実装している Java クラスへの委譲が禁止されます。以前は、この動作を許可していたことで実行時に型の不一致や `ClassCastException` が報告されていました。この変更により、エラーが実行時からコンパイル時に移行します。
>
> **非推奨化サイクル**:
>
> - 2.1.20: 警告を出力
> - 2.3.0: 警告をエラーに格上げ

### 明示的な戻り値の型を持たない式本体の関数における `return` 使用の非推奨化 {id="deprecate-use-of-return-in-expression-bodied-functions-without-explicit-return-type"}

> **課題**: [KTLC-288](https://youtrack.jetbrains.com/issue/KTLC-288)
>
> **コンポーネント**: コア言語
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: 関数の戻り値の型が明示的に宣言されていない場合に、式本体の内部で `return` を使用することが非推奨になりました。
>
> **非推奨化サイクル**:
>
> - 2.3.0: 警告を出力
> - 2.5.0: 警告をエラーに格上げ

### 型エイリアスを介して導入された null 許容スーパータイプからの継承の禁止 {id="prohibit-inheritance-from-nullable-supertypes-introduced-via-typealias"}

> **課題**: [KTLC-279](https://youtrack.jetbrains.com/issue/KTLC-279)
>
> **コンポーネント**: コア言語
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: null 許容型エイリアスからの継承を試みた際にエラーが報告されるようになりました。これは、直接の null 許容スーパータイプを処理する既存の動作と一貫性があります。
>
> **非推奨化サイクル**:
>
> - 2.2.0: 警告を出力
> - 2.3.0: 警告をエラーに格上げ

### トップレベルラムダと呼び出し引数のジェネリックシグネチャ生成の統一 {id="unify-generic-signature-generation-for-top-level-lambdas-and-call-arguments"}

> **課題**: [KTLC-277](https://youtrack.jetbrains.com/issue/KTLC-277)
>
> **コンポーネント**: リフレクション
>
> **互換性のない変更の種類**: 動作
>
> **簡単な要約**: Kotlin 2.3.0 では、呼び出し引数として渡されるラムダに対して使用されるものと同じ型チェックロジックがトップレベルラムダにも使用され、両方のケースで一貫したジェネリックシグネチャの生成が保証されます。
>
> **非推奨化サイクル**:
>
> - 2.3.0: 新しい動作を導入。プログレッシブモードには適用されません

### 実体化された型パラメータが交差型として推論されることの禁止 {id="prohibit-reified-type-parameters-from-being-inferred-as-intersection-types"}

> **課題**: [KTLC-13](https://youtrack.jetbrains.com/issue/KTLC-13)
>
> **コンポーネント**: コア言語
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: 実体化された（reified）型パラメータが交差型（intersection type）に推論される状況は、実行時の誤った動作につながる可能性があるため、Kotlin 2.3.0 では禁止されます。
>
> **非推奨化サイクル**:
>
> - 2.1.0: 実体化された型パラメータが交差型として推論された場合に警告を出力
> - 2.3.0: 警告をエラーに格上げ

### 型パラメータ境界を介した可視性の低い型の公開の禁止 {id="prohibit-exposing-less-visible-types-through-type-parameter-bounds"}

> **課題**: [KTLC-275](https://youtrack.jetbrains.com/issue/KTLC-275)
>
> **コンポーネント**: コア言語
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: Kotlin 2.3.0 では、関数や宣言自体よりも制限された可視性を持つ型を公開する型パラメータ境界の使用が禁止され、関数に対するルールがすでにクラスに適用されているルールと整合するようになります。
>
> **非推奨化サイクル**:
>
> - 2.1.0: 問題のある型パラメータ境界に対して警告を出力
> - 2.3.0: 警告をエラーに格上げ

## 標準ライブラリ {id="standard-library"}

### Char から数値への変換の非推奨化と、明示的な digit および code API の導入 {id="deprecate-char-to-number-conversions-and-introduce-explicit-digit-and-code-apis"}

> **課題**: [KTLC-321](https://youtrack.jetbrains.com/issue/KTLC-321)
>
> **コンポーネント**: kotlin-stdlib
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: Kotlin 2.3.0 では、数値型に対する `Char.toX()` および `X.toChar()` 変換が非推奨になり、文字のコード値や数字の値にアクセスするための新しい明示的な API が導入されます。
>
> **非推奨化サイクル**:
>
> - 1.4.30: 実験的（Experimental）として新しい関数を導入
> - 1.5.0: 新しい関数を安定版（Stable）に昇格。古い関数に対して代替案を提示する警告を出力
> - 2.3.0: 警告をエラーに格上げ

### `Number.toChar()` 関数の非推奨化 {id="deprecate-number-tochar-function"}

> **課題**: [KT-56822](https://youtrack.jetbrains.com/issue/KT-56822)
>
> **コンポーネント**: kotlin-stdlib
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: `Number.toChar()` 関数は非推奨になりました。代わりに `toInt().toChar()` または `Char` コンストラクタを使用してください。
>
> **非推奨化サイクル**:
>
> - 1.9.0: `Number.toChar()` 関数を使用した場合に警告を出力
> - 2.3.0: 警告をエラーに格上げ

### `String.subSequence(start, end)` 関数の非推奨化 {id="deprecate-string-subsequence-start-end-function"}

> **課題**: [KTLC-282](https://youtrack.jetbrains.com/issue/KTLC-282)
>
> **コンポーネント**: kotlin-stdlib
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: `String.subSequence(start, end)` 関数は非推奨になりました。代わりに [`String.subSequence(startIndex, endIndex)`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-string/sub-sequence.html) 関数を使用してください。
>
> **非推奨化サイクル**:
>
> - 1.0: `String.subSequence(start, end)` を使用した場合に警告を出力
> - 2.3.0: 警告をエラーに格上げ

### `kotlin.io.createTempDirectory()` および `kotlin.io.createTempFile()` 関数の非推奨化 {id="deprecate-kotlin-io-createtempdirectory-and-kotlin-io-createtempfile-functions"}

> **課題**: [KTLC-281](https://youtrack.jetbrains.com/issue/KTLC-281)
>
> **コンポーネント**: kotlin-stdlib
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: `kotlin.io.createTempDirectory()` および `kotlin.io.createTempFile()` 関数は非推奨になりました。代わりに [`kotlin.io.path.createTempDirectory()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.path/create-temp-directory.html) および [`kotlin.io.path.createTempFile()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.io.path/create-temp-file.html) 関数を使用してください。
>
> **非推奨化サイクル**:
>
> - 1.4.20: `kotlin.io.createTempDirectory()` および `kotlin.io.createTempFile()` 関数を使用した場合に警告を出力
> - 2.3.0: 警告をエラーに格上げ

### `InputStream.readBytes(Int)` 関数の非公開化（Hide） {id="hide-inputstream-readbytes-int-function"}

> **課題**: [KTLC-280](https://youtrack.jetbrains.com/issue/KTLC-280)
>
> **コンポーネント**: kotlin-stdlib
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: 長期間非推奨とされていた `InputStream.readBytes(estimatedSize: Int = DEFAULT_BUFFER_SIZE): ByteArray` 関数が非公開（Hidden）になりました。
>
> **非推奨化サイクル**:
>
> - 1.3.0: 警告を出力
> - 1.5.0: 警告をエラーに格上げ
> - 2.3.0: 関数を非公開化

### Kotlin/Native のスタックトレース出力の他プラットフォームとの統一 {id="unify-kotlin-native-stack-trace-printing-with-other-platforms"}

> **課題**: [KT-81431](https://youtrack.jetbrains.com/issue/KT-81431)
>
> **コンポーネント**: Kotlin/Native
>
> **互換性のない変更の種類**: 動作
>
> **簡単な要約**: 例外のスタックトレースをフォーマットする際、同一の例外原因（cause）がすでに出力されている場合は、重複する原因が出力されなくなりました。
>
> **非推奨化サイクル**:
>
> - 2.3.20: Kotlin/Native の例外スタックトレースのフォーマットを他の Kotlin プラットフォームと統一

### `Iterable<T>.intersect()` および `Iterable<T>.subtract()` の動作の修正 {id="correct-iterable-t-intersect-and-iterable-t-subtract-behavior"}

> **課題**: [KTLC-268](https://youtrack.jetbrains.com/issue/KTLC-268)
>
> **コンポーネント**: kotlin-stdlib
>
> **互換性のない変更の種類**: 動作
>
> **簡単な要約**: [`Iterable<T>.intersect()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/intersect.html) および [`Iterable<T>.subtract()`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.collections/subtract.html) 関数は、各レシーバー要素を結果セットに追加する前に所属関係（membership）をテストするようになりました。結果セットは `Any::equals` を使用して要素を比較するため、引数のコレクションが参照の等価性を使用している場合（例えば `IdentityHashMap.keys` など）でも正しい結果が保証されます。
>
> **非推奨化サイクル**:
>
> - 2.3.0: 新しい動作を有効化

## ツール {id="tools"}

### `kotlin-dsl` と `kotlin("jvm")` プラグインを併用した際のサポート外 KGP バージョン警告 {id="unsupported-kgp-version-warning-when-using-kotlin-dsl-and-kotlin-jvm-plugins"}

> **課題**: [KT-79851](https://youtrack.jetbrains.com/issue/KT-79851)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: 動作
>
> **簡単な要約**: Kotlin 2.3 では、Gradle プロジェクトで `kotlin-dsl` **および** `kotlin("jvm")` プラグインの両方を使用している場合、サポートされていない Kotlin Gradle プラグイン（KGP）バージョンに関する Gradle の警告が表示されることがあります。
>
> **移行手順**:
> 
> 一般的に、同じ Gradle プロジェクト内で `kotlin-dsl` プラグインと `kotlin("jvm")` プラグインの両方を使用することは推奨されません。この構成はサポートされていません。
> 
> 規約プラグイン（convention plugins）、プリコンパイル済みスクリプトプラグイン、またはその他の未公開のビルドロジックについては、次の3つの選択肢があります：
> 
> 1. `kotlin("jvm")` プラグインを明示的に適用しない。代わりに、`kotlin-dsl` プラグインに互換性のある KGP バージョンを自動的に提供させます。
> 2. `kotlin("jvm")` プラグインを明示的に適用したい場合は、[`embeddedKotlinVersion`](https://docs.gradle.org/current/kotlin-dsl/gradle/org.gradle.kotlin.dsl/embedded-kotlin-version.html) 定数を使用して埋め込み Kotlin バージョンを指定します。
>
>     埋め込みの Kotlin および言語バージョンをアップグレードするには、Gradle バージョンを更新してください。互換性のある Gradle バージョンは Gradle の [Kotlin の互換性ノート (Compatibility Notes for Kotlin)](https://docs.gradle.org/current/userguide/compatibility.html#kotlin) で確認できます。
> 
> 3. `kotlin-dsl` プラグインを使用しない。これは、特定の Gradle バージョンに関連付けられていないバイナリプラグインにより適している場合があります。
>
> 最後の手段として、プロジェクトで言語バージョン 2.1 以上を使用するように設定することで、`kotlin-dsl` プラグインの競合する動作をオーバーライドできます。ただし、これを行うことは強く推奨されません。
> 
> 移行中に問題が発生した場合は、公式 [Slack](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up) の #gradle チャンネルでサポートを求めてください。
> 
> **非推奨化サイクル**:
>
> - 2.3.0: `kotlin-dsl` プラグインがコンパイラの互換性のない言語または API バージョンとともに使用されていることを検出する診断を導入

### `kotlin-android` プラグインの非推奨化 {id="deprecate-kotlin-android-plugin"}

> **課題**: [KT-81199](https://youtrack.jetbrains.com/issue/KT-81199)、[KT-88622](https://youtrack.jetbrains.com/issue/KT-88622)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: Kotlin 2.3.0 では、Android Gradle プラグイン（AGP）バージョン 9.0.0 以降を使用している場合、`org.jetbrains.kotlin.android` プラグインが非推奨になります。AGP 9.0.0 以降、[AGP は Kotlin の組み込みサポートを提供している](https://kotl.in/gradle/agp-built-in-kotlin)ため、`kotlin-android` プラグインは不要になりました。
>
> Kotlin 2.5.0 以降、`org.jetbrains.kotlin.android` プラグイン、または `com.android.library` プラグインと一緒に `org.jetbrains.kotlin.multiplatform` プラグインを適用すると、Kotlin Gradle プラグインは AGP のバージョンに関係なく非推奨警告を出力します。移行するには、[プロジェクトを AGP 9.0 以降に更新してください](https://kotl.in/agp9-blog)。
>
> **非推奨化サイクル**:
>
> - 2.3.0: AGP バージョン 9.0.0 以降で `kotlin-android` プラグインが使用され、かつ Gradle プロパティ `android.builtInKotlin` と `android.newDsl=false` の両方が `false` に設定されている場合に警告を出力
> - 2.5.0: すべての AGP バージョンで警告を出力

### `testApi` コンフィギュレーションの非推奨化 {id="deprecate-testapi-configuration"}

> **課題**: [KT-63285](https://youtrack.jetbrains.com/issue/KT-63285)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: Kotlin 2.3.0 では `testApi` コンフィギュレーションが非推奨になりました。このコンフィギュレーションはテスト依存関係とソースを他のモジュールに公開していましたが、Gradle はこの動作をサポートしていません。
> 
> **移行の選択肢**:
> `testApi()` のすべてのインスタンスを `testImplementation()` に置き換えてください。他のバリアントでも同様に行います。例えば、`kotlin.sourceSets.commonTest.dependencies.api()` を `kotlin.sourceSets.commonTest.dependencies.implementation()` に置き換えます。
> 
> Kotlin/JVM プロジェクトの場合は、代わりに Gradle の [テストフィクスチャ (test fixtures)](https://docs.gradle.org/current/userguide/java_testing.html#sec:java_test_fixtures) の使用を検討してください。マルチプラットフォームプロジェクトでのテストフィクスチャのサポートを希望される場合は、[YouTrack](https://youtrack.jetbrains.com/issue/KT-63142) でユースケースを共有してください。
> 
> **非推奨化サイクル**:
>
> - 2.3.0: 警告を出力

### `createTestExecutionSpec()` 関数の非推奨化 {id="deprecate-createtestexecutionspec-function"}

> **課題**: [KT-75449](https://youtrack.jetbrains.com/issue/KT-75449)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: Kotlin 2.3.0 では、`KotlinJsTestFramework` インターフェースの `createTestExecutionSpec()` 関数は使用されなくなったため非推奨になります。
>
> **非推奨化サイクル**:
>
> - 2.2.20: 警告を出力
> - 2.3.0: 警告をエラーに格上げ
> - 2.4.0: 関数を削除

### `closureTo()`、`createResultSet()`、および `KotlinToolingVersionOrNull()` 関数の削除 {id="remove-closureto-createresultset-and-kotlintoolingversionornull-functions"}

> **課題**: [KT-64273](https://youtrack.jetbrains.com/issue/KT-64273)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: Kotlin 2.3.0 では、使用されなくなったため `closure` DSL から `closureTo()`、`createResultSet()` 関数が削除されます。さらに、`KotlinToolingVersionOrNull()` 関数も削除されます。代わりに `KotlinToolingVersion()` 関数を使用してください。
>
> **非推奨化サイクル**:
> 
> - 1.7.20: エラーを出力
> - 2.3.0: 関数を削除

### `ExtrasProperty` API の非推奨化 {id="deprecate-the-extrasproperty-api"}

> **課題**: [KT-74915](https://youtrack.jetbrains.com/issue/KT-74915)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: Kotlin 2.0.0 から非推奨となっていた `ExtrasProperty` API は、Kotlin 2.3.0 で内部化（internal 化）されました。代替として Gradle の [`ExtraPropertiesExtension`](https://docs.gradle.org/current/dsl/org.gradle.api.plugins.ExtraPropertiesExtension.html) API を使用してください。
> 
> **非推奨化サイクル**:
>
> - 2.0.0: 警告を出力
> - 2.1.0: 警告をエラーに格上げ
> - 2.3.0: API を internal に変更

### `KotlinCompilation` における `HasKotlinDependencies` の非推奨化 {id="deprecate-haskotlindependencies-in-kotlincompilation"}

> **課題**: [KT-67290](https://youtrack.jetbrains.com/issue/KT-67290)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: Kotlin 2.3.0 では、[`KotlinCompilation`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-compilation/) 内の `HasKotlinDependencies` インターフェースが非推奨になりました。依存関係関連の API は、代わりに [`KotlinSourceSet`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/) インターフェースを介して公開されるようになります。
>
> **非推奨化サイクル**:
>
> - 2.3.0: 警告を出力

### npm および Yarn パッケージマネージャの内部関数とプロパティの非推奨化 {id="deprecate-npm-and-yarn-package-manager-internal-functions-and-properties"}

> **課題**: [KT-81009](https://youtrack.jetbrains.com/issue/KT-81009)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: npm および Yarn パッケージマネージャに関連する以下の関数とプロパティが非推奨になりました：
> 
> * `CompositeDependency.dependencyName`、`CompositeDependency.dependencyVersion`、`CompositeDependency.includedBuildDir`
> * `KotlinNpmInstallTask.Companion.NAME`
> * `LockCopyTask.Companion.STORE_PACKAGE_LOCK_NAME`、`LockCopyTask.Companion.RESTORE_PACKAGE_LOCK_NAME`、`LockCopyTask.Companion.UPGRADE_PACKAGE_LOCK`
> * `Npm.npmExec()`
> * `NpmProject.require()`、`NpmProject.useTool()`
> * `PublicPackageJsonTask.jsIrCompilation`
> * `YarnBasics.yarnExec()`
> * `YarnPlugin.Companion.STORE_YARN_LOCK_NAME`、`YarnPlugin.Companion.RESTORE_YARN_LOCK_NAME`、`YarnPlugin.Companion.UPGRADE_YARN_LOCK`
> * `YarnSetupTask.Companion.NAME`
>
> **非推奨化サイクル**:
>
> - 2.2.0 および 2.2.20: これらの関数またはプロパティを使用した場合に警告を出力
> - 2.3.0: 警告をエラーに格上げ
> - 2.4.0: 関数とプロパティを削除

### PhantomJS のサポートの非推奨化 {id="deprecate-support-for-phantomjs"}

> **課題**: [KT-76019](https://youtrack.jetbrains.com/issue/KT-76019)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: PhantomJS がメンテナンスされなくなったため、Kotlin 2.3.0 では `NpmVersions` API の `karmaPhantomjsLauncher` プロパティが非推奨になります。
> 
> **非推奨化サイクル**:
>
> - 2.3.0: 警告を出力

### テスト実行または JavaScript ランタイムをセットアップするクラスのサブクラス化の禁止 {id="prohibit-subclassing-of-classes-that-set-up-test-runs-or-javascript-runtime"}

> **課題**: [KT-75869](https://youtrack.jetbrains.com/issue/KT-75869)、[KT-81007](https://youtrack.jetbrains.com/issue/KT-81007)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: Kotlin 2.3.0 では、以下のクラスのサブクラス化が禁止されます：
> * `KotlinTest`
> * `KotlinNativeTest`
> * `KotlinJsTest`
> * `KotlinJsIrTarget`
> * `KotlinNodeJsIr`
> * `KotlinD8Ir`
> * `KotlinKarma`
> * `KotlinMocha`
> * `KotlinWebpack`
> * `TypeScriptValidationTask`
> * `YarnRootExtension`
> 
> これらのクラスは、元々サブクラス化されることを意図していませんでした。サブクラス化のすべてのユースケースは、Kotlin Gradle プラグイン DSL が提供する設定ブロックによってカバーされるはずです。これらのタスクの既存の API がテスト実行や JavaScript ランタイムのセットアップの要件を満たさない場合は、[YouTrack](https://youtrack.jetbrains.com/issue/KT-75869) でフィードバックを共有してください。
>
> **非推奨化サイクル**:
>
> - 2.2.0: これらのクラスからサブクラスを作成するコードに対して警告を出力
> - 2.3.0: 警告をエラーに格上げ
> - 2.4.0: API を削除

### `ExperimentalWasmDsl` アノテーションクラスの非推奨化 {id="deprecate-experimentalwasmdsl-annotation-class"}

> **課題**: [KT-81005](https://youtrack.jetbrains.com/issue/KT-81005)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: 機能が `kotlin-plugin-annotations` モジュールに移動したため、`ExperimentalWasmDsl` アノテーションクラスは非推奨になりました。
>
> **非推奨化サイクル**:
>
> - 2.0.20: 警告を出力
> - 2.3.0: 警告をエラーに格上げ
> - 2.4.0: アノテーションクラスを削除

### `ExperimentalDceDsl` アノテーションクラスの非推奨化 {id="deprecate-experimentaldcedsl-annotation-class"}

> **課題**: [KT-81008](https://youtrack.jetbrains.com/issue/KT-81008)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: `ExperimentalDceDsl` アノテーションクラスは使用されなくなったため、非推奨になりました。
>
> **非推奨化サイクル**:
>
> - 2.2.0: 警告を出力
> - 2.3.0: 警告をエラーに格上げ
> - 2.4.0: アノテーションクラスを削除

### JavaScript ユーティリティの非推奨化 {id="deprecate-javascript-utilities"}

> **課題**: [KT-81010](https://youtrack.jetbrains.com/issue/KT-81010)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: 以下の関数およびプロパティは内部でのみ使用されているため、非推奨になりました：
> * `JsIrBinary.generateTs`
> * `KotlinJsIrLink.mode`
> * `NodeJsSetupTask.Companion.NAME`
> * `Appendable.appendConfigsFromDir()`
> * `ByteArray.toHex()`
> * `FileHasher.calculateDirHash()`
> * `String.jsQuoted()`
>
> **非推奨化サイクル**:
>
> - 2.2.0: `KotlinJsIrLink.mode` プロパティが使用された場合に警告を出力
> - 2.2.0: `NodeJsSetupTask.Companion.NAME` プロパティおよび関数が使用された場合に警告を出力
> - 2.2.20: `JsIrBinary.generateTs` プロパティが使用された場合に警告を出力
> - 2.3.0: 警告をエラーに格上げ
> - 2.4.0: API を削除

### 移行された D8 および Binaryen プロパティの非推奨化 {id="deprecate-migrated-d8-and-binaryen-properties"}

> **課題**: [KT-81006](https://youtrack.jetbrains.com/issue/KT-81006)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: `org.jetbrains.kotlin.gradle.targets.js` パッケージから `org.jetbrains.kotlin.gradle.targets.wasm` パッケージに移行されたため、以下のプロパティは非推奨になりました：
> 
> * `binaryen.BinaryenEnvSpec`
> * `binaryen.BinaryenExtension`
> * `binaryen.BinaryenPlugin`
> * `binaryen.BinaryenRootPlugin`
> * `BinaryenSetupTask.Companion.NAME`
> * `d8.D8EnvSpec`
> * `d8.D8Plugin`
> * `D8SetupTask.Companion.NAME`
>
> **非推奨化サイクル**:
>
> - 2.2.0: 警告を出力
> - 2.3.0: 警告をエラーに格上げ
> - 2.4.0: プロパティを削除

### `NodeJsExec` DSL における `create()` 関数の非推奨化 {id="deprecate-create-function-in-nodejsexec-dsl"}

> **課題**: [KT-81004](https://youtrack.jetbrains.com/issue/KT-81004)、[KT-85179](https://youtrack.jetbrains.com/issue/KT-85179)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース、バイナリ
>
> **簡単な要約**: `NodeJsExec` DSL のコンパニオンオブジェクト内の `create()` 関数は非推奨になりました。代わりに `register()` 関数を使用してください。
>
> **非推奨化サイクル**:
>
> - 2.1.20: 警告を出力
> - 2.3.0: 警告をエラーに格上げ
> - 2.4.0: 関数を非公開化（Hide）
> - 2.5.0: 関数を削除

### `kotlinOptions` DSL のプロパティの非推奨化 {id="deprecate-properties-in-kotlinoptions-dsl"}

> **課題**: [KT-76720](https://youtrack.jetbrains.com/issue/KT-76720)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: `kotlinOptions` DSL および関連する `KotlinCompile<KotlinOptions>` タスクインターフェースを介したコンパイラオプションの設定機能は、Kotlin 2.2.0 以降、新しい `compilerOptions` DSL を支持して非推奨となっています。Kotlin 2.3.0 では、`kotlinOptions` インターフェースのすべてのプロパティについて非推奨化サイクルを継続します。移行するには、`compilerOptions` DSL を使用してコンパイラオプションを設定してください。移行のガイダンスについては、[`kotlinOptions {}` から `compilerOptions {}` への移行](gradle-compiler-options.md#migrate-from-kotlinoptions-to-compileroptions) を参照してください。
>
> **非推奨化サイクル**:
>
> - 2.0.0: `kotlinOptions` DSL に対して警告を出力
> - 2.2.0: 警告をエラーに格上げし、`kotlinOptions` のすべてのプロパティを非推奨化
> - 2.3.0: `kotlinOptions` のすべてのプロパティに対して警告をエラーに格上げ

### `kotlinArtifacts` API の非推奨化 {id="deprecate-kotlinartifacts-api"}

> **課題**: [KT-77066](https://youtrack.jetbrains.com/issue/KT-77066)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: 実験的な `kotlinArtifacts` API は非推奨になりました。[最終的な Native バイナリをビルドする](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)には、Kotlin Gradle プラグインで利用可能な現在の DSL を使用してください。移行に不十分な点がある場合は、[この YouTrack 課題](https://youtrack.jetbrains.com/issue/KT-74953)にコメントを残してください。
>
> **非推奨化サイクル**:
>
> - 2.2.0: `kotlinArtifacts` API が使用された場合に警告を出力
> - 2.3.0: この警告をエラーに格上げ
> - 2.4.0: API を削除

### `kotlin.mpp.resourcesResolutionStrategy` Gradle プロパティの削除 {id="remove-kotlin-mpp-resourcesresolutionstrategy-gradle-property"}

> **課題**: [KT-74955](https://youtrack.jetbrains.com/issue/KT-74955)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: 以前、`kotlin.mpp.resourcesResolutionStrategy` Gradle プロパティは使用されていなかったため非推奨とされていました。Kotlin 2.3.0 では、この Gradle プロパティは完全に削除されます。
>
> **非推奨化サイクル**:
>
> - 2.2.0: 設定時（configuration-time）の診断を出力
> - 2.3.0: Gradle プロパティを削除

### マルチプラットフォーム IDE インポートの古いモードの非推奨化 {id="deprecated-old-mode-of-multiplatform-ide-import"}

> **課題**: [KT-61127](https://youtrack.jetbrains.com/issue/KT-61127)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: Kotlin 2.3.0 より前は、マルチプラットフォーム IDE インポートの複数のモードがサポートされていました。現在、古いモードは非推奨となり、利用できるモードは1つのみとなりました。以前は、`kotlin.mpp.import.enableKgpDependencyResolution=false` Gradle プロパティを使用して古いモードを有効にしていました。このプロパティを使用すると、非推奨警告がトリガーされるようになります。
>
> **非推奨化サイクル**:
>
> - 2.3.0: `kotlin.mpp.import.enableKgpDependencyResolution=false` Gradle プロパティが使用された場合に警告を出力

### 正確なコンパイルバックアップを無効化するプロパティの削除 {id="remove-properties-to-disable-precise-compilation-backup"}

> **課題**: [KT-81038](https://youtrack.jetbrains.com/issue/KT-81038)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: Kotlin 1.9.0 では、正確なコンパイルバックアップ（precise compilation backup）と呼ばれるインクリメンタルコンパイルの実験的な最適化が導入されました。テストの成功を受け、この最適化は Kotlin 2.0.0 でデフォルトで有効になりました。Kotlin 2.3.0 では、この最適化をオプトアウトするための `kotlin.compiler.preciseCompilationResultsBackup` および `kotlin.compiler.keepIncrementalCompilationCachesInMemory` Gradle プロパティが削除されます。
>
> **非推奨化サイクル**:
>
> - 2.1.20: 警告を出力
> - 2.3.0: プロパティを削除

### `CInteropProcess` における `destinationDir` の非推奨化 {id="deprecate-destinationdir-in-cinteropprocess"}

> **課題**: [KT-74910](https://youtrack.jetbrains.com/issue/KT-74910)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: `CInteropProcess` タスクの `destinationDir` プロパティは非推奨になりました。代わりに `CInteropProcess.destinationDirectory.set()` 関数を使用してください。
>
> **非推奨化サイクル**:
>
> - 2.1.0: `destinationDir` プロパティが使用された場合に警告を出力
> - 2.2.0: この警告をエラーに格上げ
> - 2.3.0: `destinationDir` プロパティを非公開化（Hide）

### `CInteropProcess` における `konanVersion` の非推奨化 {id="deprecate-konanversion-in-cinteropprocess"}

> **課題**: [KT-74911](https://youtrack.jetbrains.com/issue/KT-74911)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: `CInteropProcess` タスクの `konanVersion` プロパティは非推奨になりました。代わりに `CInteropProcess.kotlinNativeVersion` を使用してください。
>
> **非推奨化サイクル**:
>
> - 2.1.0: `konanVersion` プロパティが使用された場合に警告を出力
> - 2.2.0: この警告をエラーに格上げ
> - 2.3.0: `konanVersion` プロパティを非公開化（Hide）

### `KotlinCompile.classpathSnapshotProperties` プロパティの削除 {id="remove-kotlincompile-classpathsnapshotproperties-properties"}

> **課題**: [KT-76177](https://youtrack.jetbrains.com/issue/KT-76177)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: `kotlin.incremental.useClasspathSnapshot` Gradle プロパティは Kotlin 2.2.0 で削除されました。Kotlin 2.3.0 では、以下のプロパティも削除されます：
> * `KotlinCompile.classpathSnapshotProperties.useClasspathSnapshot`
> * `KotlinCompile.classpathSnapshotProperties.classpath`
>
> **非推奨化サイクル**:
>
> - 2.0.20: `kotlin.incremental.useClasspathSnapshot` プロパティを警告付きで非推奨化
> - 2.2.0: `kotlin.incremental.useClasspathSnapshot` プロパティを削除
> - 2.3.0: `KotlinCompile.classpathSnapshotProperties.useClasspathSnapshot` および `KotlinCompile.classpathSnapshotProperties.classpath` プロパティを削除

### `getPluginArtifactForNative()` 関数の非推奨化 {id="deprecate-getpluginartifactfornative-function"}

> **課題**: [KT-78870](https://youtrack.jetbrains.com/issue/KT-78870)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: Kotlin 2.2.20 において、[`getPluginArtifactForNative()` 関数は非推奨になりました](whatsnew2220.md#reduced-size-of-kotlin-native-distribution)。代わりに [`getPluginArtifact()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-compiler-plugin-support-plugin/get-plugin-artifact.html) 関数を使用してください。
>
> **非推奨化サイクル**:
>
> - 2.2.20: 警告を出力
> - 2.3.0: 警告をエラーに格上げ
> - 2.4.0: 関数を削除

### 生成されたすべてのソースを登録するアプローチの変更 {id="change-the-approach-to-registering-all-generated-sources"}

> **課題**: [KT-45161](https://youtrack.jetbrains.com/issue/KT-45161)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: Kotlin 2.3.0 では、Gradle プロジェクトで[生成されたソースを登録](gradle-configure-project.md#register-generated-sources)できる新しい[実験的（Experimental）](components-stability.md#stability-levels-explained)な API が [`KotlinSourceSet`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/) インターフェースに導入されました。以前は、生成されたすべてのソースにアクセスするために [`kotlin`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/kotlin.html) プロパティを使用できました。Kotlin 2.3.0 以降、プラグインやビルドロジックで生成されたすべてのソースへのアクセスが必要な場合は、代わりに [`allKotlinSources`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/all-kotlin-sources.html) プロパティを使用してください。
>
> **移行のアドバイス**:
> * 生成されたソースを登録するには、[`generatedKotlin`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/generated-kotlin.html) プロパティを使用してください。
> * 生成されていないソースを含むすべてのソースにアクセスするには、[`allKotlinSources`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/all-kotlin-sources.html) プロパティを使用してください。

### `kotlin.publishJvmEnvironmentAttribute` プロパティの非推奨化 {id="deprecate-kotlin-publishjvmenvironmentattribute-property"}

> **課題**: [KT-83678](https://youtrack.jetbrains.com/issue/KT-83678)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: Kotlin 2.3.20 では、`kotlin.publishJvmEnvironmentAttribute` プロパティが非推奨になりました。このプロパティは、マルチプラットフォームライブラリに対する `org.gradle.jvm.environment` 属性の発行を無効にすることを許可していました。Kotlin 2.0.20 以降、標準的な依存関係解決を保証するために、`org.gradle.jvm.environment` はデフォルトで発行されます。
>
> **非推奨化サイクル**:
>
> - 2.3.20: 警告を出力
> - 2.4.0: プロパティを削除

### `CleanableStore` インターフェースおよび `CleanDataTask` クラスの非推奨化 {id="deprecate-cleanablestore-interface-and-cleandatatask-class"}

> **課題**: [KT-78104](https://youtrack.jetbrains.com/issue/KT-78104)、[KT-77241](https://youtrack.jetbrains.com/issue/KT-77241)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース、バイナリ、動作
>
> **簡単な要約**: `CleanableStore` インターフェース、`CleanDataTask` クラス、および `DownloadableFile` クラスは、使用されなくなったため非推奨になりました。
>
> その結果、次の Gradle タスクも削除されます：`yarnKotlinClean`、`binaryenKotlinClean`、`d8KotlinClean`、`wasmtimeKotlinClean`、`nodeKotlinClean`。
>
> **非推奨化サイクル**:
>
> - 2.3.20: 警告を出力
> - 2.4.20: 警告をエラーに格上げ
> - 2.5.0: クラス、インターフェース、および関連する Gradle タスクを削除

### `kotlin.kmp.isolated-projects.support` Gradle プロパティの非推奨化 {id="deprecate-kotlin-kmp-isolated-projects-support-gradle-property"}

> **課題**: [KT-79257](https://youtrack.jetbrains.com/issue/KT-79257)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: マルチプラットフォームプロジェクトはデフォルトで Isolated Projects と互換性があり、他の選択肢がないため、`kotlin.kmp.isolated-projects.support` Gradle プロパティは非推奨になりました。
>
> **非推奨化サイクル**:
>
> - 2.3.20: 警告を出力

### `kotlin.mpp.enableKotlinToolingMetadataArtifact` Gradle プロパティの非推奨化 {id="deprecate-kotlin-mpp-enablekotlintoolingmetadataartifact-gradle-property"}

> **課題**: [KT-79924](https://youtrack.jetbrains.com/issue/KT-79924)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: マルチプラットフォームプロジェクト向けに `kotlin-tooling-metadata.json` アーティファクトが常に生成されるようになったため、`kotlin.mpp.enableKotlinToolingMetadataArtifact` Gradle プロパティは非推奨になりました。
>
> **非推奨化サイクル**:
>
> - 2.3.20: 警告を出力
> - 2.4.0: サポートを削除

### `LanguageSettings.enableLanguageFeature` DSL の非推奨化 {id="deprecate-languagesettings-enablelanguagefeature-dsl"}

> **課題**: [KT-82323](https://youtrack.jetbrains.com/issue/KT-82323)、[KT-82847](https://youtrack.jetbrains.com/issue/KT-82847)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: `LanguageSettings.enableLanguageFeature` DSL は Kotlin コンパイラのテストのみを目的とした内部コンパイラ設定を公開していたため、この DSL は非推奨になりました。
>
> **非推奨化サイクル**:
>
> - 2.3.20: `LanguageSettings.enableLanguageFeature` を使用した場合に警告を出力
> - 2.4.0: 警告をエラーに格上げ

### "アウトオブプロセス (out of process)" コンパイラ実行戦略の非推奨化 {id="deprecate-out-of-process-compiler-execution-strategy"}

> **課題**: [KT-83125](https://youtrack.jetbrains.com/issue/KT-83125)
>
> **コンポーネント**: Gradle
>
> **互換性のない変更の種類**: ソース
>
> **簡単な要約**: "アウトオブプロセス (out of process)" [コンパイラ実行戦略](compiler-execution-strategy.md)は [Build tools API](build-tools-api.md) でサポートされておらず、利用可能な戦略の中で最も低速です。Kotlin 2.3.20 では、この戦略は "デーモン (daemon)" および "インプロセス (in process)" コンパイラ実行戦略を支持して非推奨になりました。
>
> **非推奨化サイクル**:
>
> - 2.3.20: 警告を出力
> - 2.4.0: "アウトオブプロセス" コンパイラ実行戦略を削除

## ビルドツールの削除 {id="build-tool-removal"}

### Ant のサポートの削除 {id="remove-support-for-ant"}

> **課題**: [KT-75875](https://youtrack.jetbrains.com/issue/KT-75875)
>
> **コンポーネント**: Ant
>
> **簡単な要約**: Kotlin 2.3.0 では、ビルドツールとしての Ant のサポートが削除されました。代わりに [Gradle](gradle.md) または [Maven](maven.md) を使用してください。
>
> **非推奨化サイクル**:
>
> - 2.2.0: 警告を出力
> - 2.3.0: サポートを削除