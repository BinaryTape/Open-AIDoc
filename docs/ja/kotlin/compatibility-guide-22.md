[//]: # (title: Kotlin 2.2.x 互換性ガイド)

_[言語をモダンに保つ（Keeping the Language Modern）](kotlin-evolution-principles.md)_ と _[快適なアップデート（Comfortable Updates）](kotlin-evolution-principles.md)_ は、Kotlin言語設計における基本原則の一部です。前者は言語の進化を妨げる構文を削除すべきであるとし、後者はコードの移行を可能な限りスムーズにするために、その削除について事前に十分に周知すべきであるとしています。

言語の変更の多くは、アップデートの変更履歴（changelog）やコンパイラの警告など、他のチャネルを通じてすでに発表されていますが、本書ではそれらすべてをまとめ、Kotlin 2.1からKotlin 2.2への移行に関する完全なリファレンスを提供します。

## 基本用語 {id="basic-terms"}

本書では、いくつかの種類の互換性を導入します：

- _source（ソース）_: ソース非互換の変更は、以前は（エラーや警告なしで）正常にコンパイルできていたコードのコンパイルを停止させます
- _binary（バイナリ）_: 2つのバイナリアーティファクトを交換してもロードエラーやリンクエラーが発生しない場合、それらはバイナリ互換であるといいます
- _behavioral（動作）_: 変更を適用する前後で同じプログラムが異なる動作を示す場合、その変更は動作非互換であるといいます

これらの定義は純粋なKotlin（pure Kotlin）についてのみ規定されていることに留意してください。他の言語の観点（例えばJavaなど）から見たKotlinコードの互換性は、本書の対象外です。

## 言語 {id="language"}

### `-language-version` における 1.6 および 1.7 のサポート廃止 {id="drop-support-in-language-version-for-1-6-and-1-7"}

> **Issue**: [KT-71793](https://youtrack.jetbrains.com/issue/KT-71793)
>
> **コンポーネント**: コンパイラ
>
> **非互換の変更タイプ**: source
>
> **概要**: Kotlin 2.2以降、コンパイラは [`-language-version=1.6`](compiler-reference.md#language-version-version) または `-language-version=1.7` をサポートしなくなりました。
> これは、1.8より前の言語機能セットがサポートされなくなったことを意味します。ただし、言語自体はKotlin 1.0との完全な後方互換性を維持しています。
>
> **非推奨サイクル**:
>
> - 2.1.0: `-language-version` でバージョン1.6および1.7が使用された場合に警告を出力
> - 2.2.0: `-language-version` でバージョン1.8および1.9が使用された場合に警告を出力。バージョン1.6および1.7の警告をエラーに引き上げ

### アノテーション付きラムダでの invokedynamic をデフォルトで有効化 {id="enable-invokedynamic-for-annotated-lambdas-by-default"}

> **Issue**: [KTLC-278](https://youtrack.jetbrains.com/issue/KTLC-278)
>
> **コンポーネント**: コア言語
>
> **非互換の変更タイプ**: behavioral
>
> **概要**: アノテーションが付与されたラムダは、デフォルトで `LambdaMetafactory` を介した `invokedynamic` を使用するようになり、その動作がJavaのラムダと揃えられました。
> これは、生成されたラムダクラスからアノテーションを取得することに依存していたリフレクションベースのコードに影響します。
> 以前の動作に戻すには、`-Xindy-allow-annotated-lambdas=false` コンパイラオプションを使用してください。
>
> **非推奨サイクル**:
>
> - 2.2.0: アノテーション付きラムダに対する `invokedynamic` をデフォルトで有効化

### K2において展開後の型に変位を持つ型エイリアスのコンストラクタ呼び出しおよび継承を禁止 {id="prohibit-constructor-call-and-inheritance-on-type-aliases-with-variance-in-expanded-types-in-k2"}

> **Issue**: [KTLC-4](https://youtrack.jetbrains.com/issue/KTLC-4)
>
> **コンポーネント**: コア言語
>
> **非互換の変更タイプ**: source
>
> **概要**: `out` などの変位修飾子（variance modifier）を使用する型へと展開される型エイリアスを用いたコンストラクタ呼び出しおよび継承は、K2コンパイラでサポートされなくなりました。
> これにより、元の型を直接使用することは許可されないにもかかわらず、型エイリアスを介した同じ使用法が許可されていた不整合が解消されます。
> 移行するには、必要な場所で元の型を明示的に使用してください。
>
> **非推奨サイクル**:
>
> - 2.0.0: 変位修飾子を持つ型に展開される型エイリアスに対するコンストラクタ呼び出しまたはスーパータイプとしての使用に対して警告を出力
> - 2.2.0: 警告をエラーに引き上げ

### Kotlinのゲッターからの合成プロパティを禁止 {id="prohibit-synthetic-properties-from-kotlin-getters"}

> **Issue**: [KTLC-272](https://youtrack.jetbrains.com/issue/KTLC-272)
>
> **コンポーネント**: コア言語
>
> **非互換の変更タイプ**: source
>
> **概要**: Kotlinで定義されたゲッターに対する合成プロパティ（synthetic property）の生成が許可されなくなりました。
> これは、JavaクラスがKotlinクラスを継承している場合や、`java.util.LinkedHashSet` のようなマップされた型（mapped type）を扱う場合に影響します。
> 移行するには、プロパティアクセスを対応するゲッター関数の直接呼び出しに置き換えてください。
>
> **非推奨サイクル**:
>
> - 2.0.0: Kotlinのゲッターから作成された合成プロパティへのアクセスに対して警告を出力
> - 2.2.0: 警告をエラーに引き上げ

### JVMにおけるインターフェース関数のデフォルトメソッド生成の変更 {id="change-default-method-generation-for-interface-functions-on-jvm"}

> **Issue**: [KTLC-269](https://youtrack.jetbrains.com/issue/KTLC-269)
>
> **コンポーネント**: コア言語
>
> **非互換の変更タイプ**: binary
>
> **概要**: インターフェースで宣言された関数は、別段の設定がない限り、JVMのデフォルトメソッドへとコンパイルされるようになりました。
> これにより、無関係なスーパータイプが競合する実装を定義している場合に、Javaコードでコンパイルエラーが発生する可能性があります。
> この動作は、非推奨となった `-Xjvm-default` オプションに代わる、安定版の `-jvm-default` コンパイラオプションによって制御されます。
> デフォルト実装が `DefaultImpls` クラスおよびサブクラスにのみ生成される従来の動作に戻すには、`-jvm-default=disable` を使用してください。
>
> **非推奨サイクル**:
>
> - 2.2.0: `-jvm-default` コンパイラオプションがデフォルトで `enable` に設定

### アノテーションプロパティに対するフィールドターゲットのアノテーションを禁止 {id="forbid-field-targeted-annotations-on-annotation-properties"}

> **Issue**: [KTLC-7](https://youtrack.jetbrains.com/issue/KTLC-7)
>
> **コンポーネント**: コア言語
>
> **非互換の変更タイプ**: source
>
> **概要**: アノテーションのプロパティに対して、フィールドをターゲットとするアノテーション（field-targeted annotation）を付与することが許可されなくなりました。
> これらのアノテーションには観察可能な効果はありませんでしたが、この変更はそれらに依存していたカスタムIRプラグインに影響を与える可能性があります。
> 移行するには、プロパティからフィールドターゲットのアノテーションを削除してください。
>
> **非推奨サイクル**:
>
> - 2.1.0: アノテーションプロパティに対する `@JvmField` アノテーションを警告付きで非推奨化
> - 2.1.20: アノテーションプロパティに対するすべてのフィールドターゲットアノテーションに警告を出力
> - 2.2.0: 警告をエラーに引き上げ

### 型エイリアスにおける reified 型パラメータを禁止 {id="forbid-reified-type-parameters-in-type-aliases"}

> **Issue**: [KTLC-5](https://youtrack.jetbrains.com/issue/KTLC-5)
>
> **コンポーネント**: コア言語
>
> **非互換の変更タイプ**: source
>
> **概要**: 型エイリアスの型パラメータで `reified` 修飾子を使用することが許可されなくなりました。
> 実体化された型パラメータ（reified type parameter）はインライン関数でのみ有効であるため、型エイリアスで使用しても何の効果もありませんでした。
> 移行するには、`typealias` 宣言から `reified` 修飾子を削除してください。
>
> **非推奨サイクル**:
>
> - 2.1.0: 型エイリアス内の実体化された型パラメータに対して警告を出力
> - 2.2.0: 警告をエラーに引き上げ

### インライン値クラスに対する `Number` および `Comparable` の型チェックを修正 {id="correct-type-checks-on-inline-value-classes-for-number-and-comparable"}

> **Issue**: [KTLC-21](https://youtrack.jetbrains.com/issue/KTLC-21)
>
> **コンポーネント**: Kotlin/JVM
>
> **非互換の変更タイプ**: behavioral
>
> **概要**: インライン値クラス（inline value class）は、`is` および `as` チェックにおいて `java.lang.Number` や `java.lang.Comparable` の実装クラスとして扱われなくなりました。
> これまで、これらのチェックはボクシングされたインラインクラスに適用された際に誤った結果を返していました。
> 最適化はプリミティブ型およびそのラッパーにのみ適用されるようになりました。
>
> **非推奨サイクル**:
>
> - 2.2.0: 新しい動作を有効化

### 間接的な依存関係からのアクセスできないジェネリック型の使用を禁止 {id="prohibit-inaccessible-generic-types-from-indirect-dependencies"}

> **Issue**: [KTLC-3](https://youtrack.jetbrains.com/issue/KTLC-3)
>
> **コンポーネント**: コア言語
>
> **非互換の変更タイプ**: source
>
> **概要**: K2コンパイラは、コンパイラから参照できない間接的な依存関係の型を使用している場合にエラーを報告するようになりました。
> これは、依存関係の欠落により参照されている型が利用できない場合の、ラムダのパラメータやジェネリック型引数などのケースに影響します。
>
> **非推奨サイクル**:
>
> - 2.0.0: ラムダ内のアクセスできないジェネリック型およびアクセスできないジェネリック型引数の特定の使用法に対してエラーを報告。ラムダ内のアクセスできない非ジェネリック型、および式やスーパータイプの型におけるアクセスできない型引数に対して警告を出力
> - 2.1.0: ラムダ内のアクセスできない非ジェネリック型に対する警告をエラーに引き上げ
> - 2.2.0: 式の型におけるアクセスできない型引数に対する警告をエラーに引き上げ

### 型パラメータ境界に対する可視性チェックを強制 {id="enforce-visibility-checks-on-type-parameter-bounds"}

> **Issue**: [KTLC-274](https://youtrack.jetbrains.com/issue/KTLC-274)
>
> **コンポーネント**: コア言語
>
> **非互換の変更タイプ**: source
>
> **概要**: 関数やプロパティは、宣言自体よりも制限的な可視性を持つ型パラメータ境界を使用できなくなりました。
> これにより、以前はエラーなしでコンパイルできていたものの、場合によっては実行時障害やIR検証エラーを引き起こしていた、アクセス不可能な型が間接的に公開されるのを防ぎます。
>
> **非推奨サイクル**:
>
> - 2.1.0: 型パラメータに宣言の可視性スコープから見えない境界が指定されている場合に警告を出力
> - 2.2.0: 警告をエラーに引き上げ

### 非privateなインライン関数でprivateな型を公開した場合にエラーを報告 {id="report-errors-when-exposing-private-types-in-non-private-inline-functions"}

> **Issue**: [KT-70916](https://youtrack.jetbrains.com/issue/KT-70916)
>
> **コンポーネント**: コア言語
>
> **非互換の変更タイプ**: source
>
> **概要**: 非privateなインライン関数からprivateな型、関数、またはプロパティへのアクセスが許可されなくなりました。
> 移行するには、privateなエンティティの参照を避けるか、関数をprivateにするか、または `inline` 修飾子を削除してください。
> なお、`inline` を削除するとバイナリ互換性が損なわれることに注意してください。
>
> **非推奨サイクル**:
>
> - 2.2.0: 非privateなインライン関数からprivateな型またはメンバーにアクセスした場合にエラーを報告

### パラメータのデフォルト値として使用されるラムダ内での非ローカルリターンを禁止 {id="forbid-non-local-returns-in-lambdas-used-as-parameter-s-default-value"}

> **Issue**: [KTLC-286](https://youtrack.jetbrains.com/issue/KTLC-286)
>
> **コンポーネント**: コア言語
>
> **非互換の変更タイプ**: source
>
> **概要**: パラメータのデフォルト値として使用されるラムダ内での非ローカルリターン文（non-local return statement）が許可されなくなりました。
> このパターンは以前はコンパイル可能でしたが、実行時クラッシュを引き起こしていました。移行するには、非ローカルリターンを避けるようにラムダを書き直すか、ロジックをデフォルト値の外側に移動してください。
>
> **非推奨サイクル**:
>
> - 2.2.0: パラメータのデフォルト値として使用されるラムダ内での非ローカルリターンに対してエラーを報告

## 標準ライブラリ {id="standard-library"}

### `kotlin.native.Throws` の非推奨化 {id="deprecate-kotlin-native-throws"}

> **Issue**: [KT-72137](https://youtrack.jetbrains.com/issue/KT-72137)
>
> **コンポーネント**: Kotlin/Native
>
> **非互換の変更タイプ**: source
>
> **概要**: `kotlin.native.Throws` は非推奨になりました。代わりに共通の [`kotlin.Throws`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin/-throws/) アノテーションを使用してください。
>
> **非推奨サイクル**:
>
> - 1.9.0: `kotlin.native.Throws` の使用時に警告を出力
> - 2.2.0: 警告をエラーに引き上げ

### `AbstractDoubleTimeSource` の非推奨化 {id="deprecate-abstractdoubletimesource"}

> **Issue**: [KT-72137](https://youtrack.jetbrains.com/issue/KT-72137)
>
> **コンポーネント**: kotlin-stdlib
>
> **非互換の変更タイプ**: source
>
> **概要**: `AbstractDoubleTimeSource` は非推奨になりました。代わりに [`AbstractLongTimeSource`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlin.time/-abstract-long-time-source/) を使用してください。
>
> **非推奨サイクル**:
>
> - 1.8.20: `AbstractDoubleTimeSource` の使用時に警告を出力
> - 2.2.0: 警告をエラーに引き上げ

## ツール {id="tools"}

### `KotlinCompileTool` の `setSource()` 関数がソースを置換するように修正 {id="correct-setsource-function-in-kotlincompiletool-to-replace-sources"}

> **Issue**: [KT-59632](https://youtrack.jetbrains.com/issue/KT-59632)
>
> **コンポーネント**: Gradle
>
> **非互換の変更タイプ**: behavioral
>
> **概要**: [`KotlinCompileTool`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/#) インターフェースの [`setSource()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/set-source.html#) 関数は、設定されたソースに追加するのではなく、置換するようになりました。
> 既存のソースを置換せずに追加したい場合は、[`source()`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-kotlin-compile-tool/source.html#) 関数を使用してください。
>
> **非推奨サイクル**:
>
> - 2.2.0: 新しい動作を有効化

### `KotlinCompilationOutput#resourcesDirProvider` プロパティの非推奨化 {id="deprecate-kotlincompilationoutput-resourcesdirprovider-property"}

> **Issue**: [KT-70620](https://youtrack.jetbrains.com/issue/KT-70620)
>
> **コンポーネント**: Gradle
>
> **非互換の変更タイプ**: source
>
> **概要**: `KotlinCompilationOutput#resourcesDirProvider` プロパティは非推奨になりました。
> 追加のリソースディレクトリを追加するには、代わりにGradleビルドスクリプトで [`KotlinSourceSet.resources`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.plugin/-kotlin-source-set/resources.html) を使用してください。
>
> **非推奨サイクル**:
>
> - 2.1.0: `KotlinCompilationOutput#resourcesDirProvider` を警告付きで非推奨化
> - 2.2.0: 警告をエラーに引き上げ

### `BaseKapt.annotationProcessorOptionProviders` プロパティの非推奨化 {id="deprecate-basekapt-annotationprocessoroptionproviders-property"}

> **Issue**: [KT-58009](https://youtrack.jetbrains.com/issue/KT-58009)
>
> **コンポーネント**: Gradle
>
> **非互換の変更タイプ**: source
>
> **概要**: [`BaseKapt.annotationProcessorOptionProviders`](https://kotlinlang.org/api/kotlin-gradle-plugin/kotlin-gradle-plugin-api/org.jetbrains.kotlin.gradle.tasks/-base-kapt/annotation-processor-option-providers.html#) プロパティは、`MutableList<Any>` の代わりに `ListProperty<CommandLineArgumentProvider>` を受け取る `BaseKapt.annotationProcessorOptionsProviders` を優先して非推奨になりました。
> これにより、期待される要素の型が明確に定義され、ネストされたリストなどの不適切な要素の追加によって引き起こされる実行時障害を防ぎます。
> 現在のコードでリストを単一の要素として追加している場合は、`add()` 関数を `addAll()` 関数に置き換えてください。
>
> **非推奨サイクル**:
>
> - 2.2.0: APIで新しい型を強制

### `kotlin-android-extensions` プラグインの非推奨化 {id="deprecate-kotlin-android-extensions-plugin"}

> **Issue**: [KT-72341](https://youtrack.jetbrains.com/issue/KT-72341/)
>
> **コンポーネント**: Gradle
>
> **非互換の変更タイプ**: source
>
> **概要**: `kotlin-android-extensions` プラグインは非推奨になりました。代わりに、`Parcelable` 実装ジェネレータには独立したプラグインである [`kotlin-parcelize`](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.parcelize) を、合成ビュー（synthetic views）にはAndroid Jetpackの [ビューバインディング（view binding）](https://developer.android.com/topic/libraries/view-binding) を使用してください。
>
> **非推奨サイクル**:
>
> - 1.4.20: プラグインを非推奨化
> - 2.1.20: 構成エラーが導入され、プラグインのコードが実行されなくなる
> - 2.2.0: プラグインのコードを削除
> - 2.4.0: プラグインIDを削除

### `kotlinOptions` DSL の非推奨化 {id="deprecate-kotlinoptions-dsl"}

> **Issue**: [KT-54110](https://youtrack.jetbrains.com/issue/KT-54110)
>
> **コンポーネント**: Gradle
>
> **非互換の変更タイプ**: source
>
> **概要**: `kotlinOptions` DSLおよび関連する `KotlinCompile<KotlinOptions>` タスクインターフェースを介したコンパイラオプションの設定機能は、新しい `compilerOptions` DSLを優先して非推奨になりました。
> この非推奨化の一環として、`kotlinOptions` インターフェース内のすべてのプロパティも個別に非推奨としてマークされました。
> 移行するには、`compilerOptions` DSLを使用してコンパイラオプションを設定してください。移行の詳細な手順については、[`kotlinOptions {}` から `compilerOptions {}` への移行](gradle-compiler-options.md#migrate-from-kotlinoptions-to-compileroptions) を参照してください。
>
> **非推奨サイクル**:
>
> - 2.0.0: `kotlinOptions` DSLに対して警告を出力
> - 2.2.0: 警告をエラーに引き上げ、`kotlinOptions` 内のすべてのプロパティを非推奨化

### `kotlin.incremental.useClasspathSnapshot` プロパティの削除 {id="remove-kotlin-incremental-useclasspathsnapshot-property"}

> **Issue**: [KT-62963](https://youtrack.jetbrains.com/issue/KT-62963)
>
> **コンポーネント**: Gradle
>
> **非互換の変更タイプ**: source
>
> **概要**: `kotlin.incremental.useClasspathSnapshot` Gradleプロパティが削除されました。
> このプロパティは、Kotlin 1.8.20以降デフォルトで有効になっているクラスパスベースのアプローチに置き換えられた、非推奨のJVM履歴ベースのインクリメンタルコンパイルモードを制御していました。
>
> **非推奨サイクル**:
>
> - 2.0.20: `kotlin.incremental.useClasspathSnapshot` プロパティを警告付きで非推奨化
> - 2.2.0: プロパティを削除

### Kotlinスクリプティングの非推奨事項 {id="deprecations-to-kotlin-scripting"}

> **Issues**: [KT-71685](https://youtrack.jetbrains.com/issue/KT-71685), [KT-75632](https://youtrack.jetbrains.com/issue/KT-75632/), [KT-76196](https://youtrack.jetbrains.com/issue/KT-76196/).
>
> **コンポーネント**: スクリプティング
>
> **非互換の変更タイプ**: source
>
> **概要**: Kotlin 2.2.0では、以下に対するサポートが非推奨になります：
>   * REPL
>   * JSR-223: [JSR](https://jcp.org/en/jsr/detail?id=223) が **Withdrawn**（取り下げ）状態であるため。JSR-223の実装は言語バージョン1.9で引き続き動作しますが、将来的にK2コンパイラへ移行する予定はありません。
>   * `KotlinScriptMojo` Mavenプラグイン。使用し続けるとコンパイラ警告が表示されます。
>
> 詳細については、こちらの [ブログ記事](https://blog.jetbrains.com/kotlin/2024/11/state-of-kotlin-scripting-2024/) を参照してください。
>
> **非推奨サイクル**:
>
> - 2.1.0: `kotlinc` におけるREPLの使用を警告付きで非推奨化
> - 2.2.0: JSR-223を非推奨化（言語バージョン1.9に切り替えることでサポートを回復可能）。`KotlinScriptMojo` Mavenプラグインを非推奨化
> - 2.4.0: `KotlinScriptMojo` MavenプラグインによるKotlinスクリプトの実行を削除

### 曖昧さ解消分類子（disambiguation classifier）プロパティの非推奨化 {id="deprecate-disambiguation-classifier-properties"}

> **Issue**: [KT-58231](https://youtrack.jetbrains.com/issue/KT-58231)
>
> **コンポーネント**: Gradle
>
> **非互換の変更タイプ**: source
>
> **概要**: Kotlin Gradleプラグインがソースセット名およびIDEインポートの曖昧さを解消する方法を制御するために使用されていたオプションは、不要（obsolete）となりました。そのため、`KotlinTarget` インターフェースの以下のプロパティが非推奨になりました：
>
> * `useDisambiguationClassifierAsSourceSetNamePrefix`
> * `overrideDisambiguationClassifierOnIdeImport`
>
> **非推奨サイクル**:
>
> - 2.0.0: Gradleプロパティが使用された場合に警告を出力
> - 2.1.0: この警告をエラーに引き上げ
> - 2.2.0: Gradleプロパティを削除

### 共通化パラメータの非推奨化 {id="deprecate-commonization-parameters"}

> **Issue**: [KT-75161](https://youtrack.jetbrains.com/issue/KT-75161)
>
> **コンポーネント**: Gradle
>
> **非互換の変更タイプ**: source
>
> **概要**: 実験的な共通化モードのパラメータがKotlin Gradleプラグインで非推奨になりました。
> これらのパラメータは無効なコンパイルアーティファクトを生成し、それがキャッシュされる可能性があります。影響を受けるアーティファクトを削除するには：
>
> 1. `gradle.properties` ファイルから以下のオプションを削除します：
>
>    ```none
>    kotlin.mpp.enableOptimisticNumberCommonization
>    kotlin.mpp.enablePlatformIntegerCommonization
>    ```
>
> 2. `~/.konan/*/klib/commonized` ディレクトリ内の共通化キャッシュをクリアするか、以下のコマンドを実行します：
>
>    ```bash
>    ./gradlew cleanNativeDistributionCommonization
>    ```
>
> **非推奨サイクル**:
>
> - 2.2.0: 共通化パラメータをエラー付きで非推奨化
> - 2.2.20: 共通化パラメータを削除

### レガシーなメタデータコンパイルのサポートを非推奨化 {id="deprecate-support-for-legacy-metadata-compilation"}

> **Issue**: [KT-61817](https://youtrack.jetbrains.com/issue/KT-61817)
>
> **コンポーネント**: Gradle
>
> **非互換の変更タイプ**: source
>
> **概要**: 階層構造を設定し、共通ソースセットと中間ソースセットの間に中間ソースセットを作成するために使用されていたオプションは不要（obsolete）となりました。
> 以下のコンパイラオプションが削除されました：
> 
> * `isCompatibilityMetadataVariantEnabled`
> * `withGranularMetadata`
> * `isKotlinGranularMetadataEnabled`
>
> **非推奨サイクル**:
>
> - 2.2.0: Kotlin Gradleプラグインからコンパイラオプションを削除

### `KotlinCompilation.source` API の非推奨化 {id="deprecate-kotlincompilation-source-api"}

> **Issue**: [KT-64991](https://youtrack.jetbrains.com/issue/KT-64991)
>
> **コンポーネント**: Gradle
>
> **非互換の変更タイプ**: source
>
> **概要**: KotlinコンパイルにKotlinソースセットを直接追加することを許可していた `KotlinCompilation.source` APIへのアクセスが非推奨になりました。
>
> **非推奨サイクル**:
>
> - 1.9.0: `KotlinCompilation.source` の使用時に警告を出力
> - 1.9.20: この警告をエラーに引き上げ
> - 2.2.0: Kotlin Gradleプラグインから `KotlinCompilation.source` を削除。これを使用しようとすると、ビルドスクリプトのコンパイル中に「unresolved reference」エラーが発生します

### ターゲットプリセットAPIの非推奨化 {id="deprecate-target-presets-apis"}

> **Issue**: [KT-71698](https://youtrack.jetbrains.com/issue/KT-71698)
>
> **コンポーネント**: Gradle
>
> **非互換の変更タイプ**: source
>
> **概要**: Kotlin Multiplatformターゲットのターゲットプリセットは不要（obsolete）となりました。`jvm()` や `iosSimulatorArm64()` などのターゲットDSL関数が同じユースケースをカバーするようになりました。プリセット関連のすべてのAPIが非推奨になりました：
> 
> * `org.jetbrains.kotlin.gradle.dsl.KotlinMultiplatformExtension` の `presets` プロパティ
> * `org.jetbrains.kotlin.gradle.plugin.KotlinTargetPreset` インターフェースおよびそのすべての実装クラス
> * `fromPreset` オーバーロード
>
> **非推奨サイクル**:
>
> - 1.9.20: プリセット関連APIのあらゆる使用に対して警告を出力
> - 2.0.0: この警告をエラーに引き上げ
> - 2.2.0: Kotlin Gradleプラグインの公開APIからプリセット関連APIを削除。これを依然として使用しているソースコードは「unresolved reference」エラーで失敗し、バイナリ（例: Gradleプラグイン）は最新バージョンのKotlin Gradleプラグインに対して再コンパイルしない限り、リンクエラーで失敗する可能性があります

### Appleターゲットショートカットの非推奨化 {id="deprecate-apple-target-shortcuts"}

> **Issue**: [KT-70615](https://youtrack.jetbrains.com/issue/KT-70615)
>
> **コンポーネント**: Gradle
>
> **非互換の変更タイプ**: source
>
> **概要**: Kotlin Multiplatform DSLにおいて、`ios()`、`watchos()`、`tvos()` のターゲットショートカットが非推奨になりました。
> これらのショートカットは、Appleターゲット向けのソースセット階層を部分的に作成するために設計されたものでした。Kotlin Multiplatform Gradleプラグインには、組み込みの階層テンプレートが用意されるようになりました。ショートカットの代わりにターゲットのリストを指定すると、プラグインがそれらの中間ソースセットを自動的にセットアップします。
>
> **非推奨サイクル**:
>
> - 1.9.20: ターゲットショートカットが使用された場合に警告を出力。代わりにデフォルトの階層テンプレートがデフォルトで有効化
> - 2.1.0: ターゲットショートカットが使用された場合にエラーを報告
> - 2.2.0: Kotlin Multiplatform GradleプラグインからターゲットショートカットDSLを削除

### `publishAllLibraryVariants()` 関数の非推奨化 {id="deprecate-publishalllibraryvariants-function"}

> **Issue**: [KT-60623](https://youtrack.jetbrains.com/issue/KT-60623)
>
> **コンポーネント**: Gradle
>
> **非互換の変更タイプ**: source
>
> **概要**: `publishAllLibraryVariants()` 関数は非推奨になりました。これはAndroidターゲットのすべてのビルドバリアントを公開するために設計されたものでした。このアプローチは、特に複数のフレーバーやビルドタイプが使用されている場合に、バリアント解決で問題を引き起こす可能性があるため、現在は推奨されていません。代わりに、ビルドバリアントを指定する `publishLibraryVariants()` 関数を使用してください。
>
> **非推奨サイクル**:
>
> - 2.2.0: `publishAllLibraryVariants()` を非推奨化

### `android` ターゲットの非推奨化 {id="deprecate-android-target"}

> **Issue**: [KT-71608](https://youtrack.jetbrains.com/issue/KT-71608)
>
> **コンポーネント**: Gradle
>
> **非互換の変更タイプ**: source
>
> **概要**: 現在のKotlin DSLにおいて、`android` というターゲット名は非推奨になりました。代わりに `androidTarget` を使用してください。
>
> **非推奨サイクル**:
>
> - 1.9.0: Kotlin Multiplatformプロジェクトで `android` という名前が使用された場合に非推奨警告を導入
> - 2.1.0: この警告をエラーに引き上げ
> - 2.2.0: Kotlin Multiplatform Gradleプラグインから `android` ターゲットDSLを削除

### `CInteropProcess` における `konanVersion` の非推奨化 {id="deprecate-konanversion-in-cinteropprocess"}

> **Issue**: [KT-71069](https://youtrack.jetbrains.com/issue/KT-71069)
>
> **コンポーネント**: Gradle
>
> **非互換の変更タイプ**: source
>
> **概要**: `CInteropProcess` タスクの `konanVersion` プロパティは非推奨になりました。
> 代わりに `CInteropProcess.kotlinNativeVersion` を使用してください。
>
> **非推奨サイクル**:
>
> - 2.1.0: `konanVersion` プロパティが使用された場合に警告を出力
> - 2.2.0: この警告をエラーに引き上げ
> - 2.3.0: Kotlin Gradleプラグインから `konanVersion` プロパティを削除

### `CInteropProcess` における `destinationDir` の非推奨化 {id="deprecate-destinationdir-in-cinteropprocess"}

> **Issue**: [KT-71068](https://youtrack.jetbrains.com/issue/KT-71068)
>
> **コンポーネント**: Gradle
>
> **非互換の変更タイプ**: source
>
> **概要**: `CInteropProcess` タスクの `destinationDir` プロパティは非推奨になりました。
> 代わりに `CInteropProcess.destinationDirectory.set()` 関数を使用してください。
>
> **非推奨サイクル**:
>
> - 2.1.0: `destinationDir` プロパティが使用された場合に警告を出力
> - 2.2.0: この警告をエラーに引き上げ
> - 2.3.0: Kotlin Gradleプラグインから `destinationDir` プロパティを削除

### `kotlinArtifacts` API の非推奨化 {id="deprecate-kotlinartifacts-api"}

> **Issue**: [KT-74953](https://youtrack.jetbrains.com/issue/KT-74953)
>
> **コンポーネント**: Gradle
>
> **非互換の変更タイプ**: source
>
> **概要**: 実験的な `kotlinArtifacts` APIは非推奨になりました。[最終的なネイティブバイナリをビルドする](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html) には、Kotlin Gradleプラグインで利用可能な現在のDSLを使用してください。
> 移行に不十分な点がある場合は、[こちらのYouTrack課題](https://youtrack.jetbrains.com/issue/KT-74953) にコメントを残してください。
>
> **非推奨サイクル**:
>
> - 2.2.0: `kotlinArtifacts` APIが使用された場合に警告を出力
> - 2.3.0: この警告をエラーに引き上げ