[//]: # (title: コンパイラープラグイン)

<snippet id="compiler-plugin-description">
コンパイラープラグインはコンパイルプロセスにフックし、コンパイラー自体を変更することなく、コンパイル中のコードを解析または変更します。例えば、コードにアノテーションを付加したり、他のフレームワークやAPIとの互換性を持たせるために新しいコードを生成したりできます。
</snippet>

このページでは、利用可能なKotlinコンパイラープラグインと、ユースケースに合うものがない場合の対処方法について説明します。

Kotlinチームは以下のコンパイラープラグインを保守・管理しています：

| プラグイン                                                                                     | 説明                                                                                                                                      |
|------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------|
| [All-open](all-open-plugin.md)                                                                 | アノテーションが付与されたクラスとそのメンバーを自動的に `open` にし、フレームワークが実行時にそれらを拡張できるようにします。            |
| [AtomicFU](https://github.com/Kotlin/kotlinx-atomicfu)                                         | アトミック操作を、ロックフリーな並行処理のための効率的でプラットフォーム固有の実装へと変換します。                                         |
| [DataFrame](https://kotlin.github.io/dataframe/compiler-plugin.html)                           | [`DataFrame`](https://kotlin.github.io/dataframe/home.html) を安全かつKotlinらしい方法で扱えるようにする、型付けされたAPIを生成します。   |
| [JPA](kotlin-jpa-plugin.md)                                                                    | JPAアノテーションが付与されたエンティティを `open` にし、引数なしコンストラクターを生成します。`all-open` と `no-arg` をラップしています。 |
| [`js-plain-objects`](https://github.com/JetBrains/kotlin/tree/master/plugins/js-plain-objects) | KotlinクラスをプレーンなJavaScriptオブジェクトとして公開し、JSツールやライブラリとの相互運用性を向上させます。                            |
| [`jvm-abi-gen`](https://github.com/JetBrains/kotlin/tree/master/plugins/jvm-abi-gen)           | Application Binary Interface（ABI）JARを生成します。                                                                                      |
| [kapt](kapt.md)                                                                                | Kotlinコードに対してJavaアノテーションプロセッサーを実行し、追加のソースファイルを生成します。                                           |
| [Lombok](lombok.md)                                                                            | Kotlinコードが、Javaソース内のLombokアノテーションによって生成されたコードを認識し、利用できるようにします。                             |
| [`no-arg`](no-arg-plugin.md)                                                                   | アノテーションが付与されたクラスに対して引数なしコンストラクターを生成し、それを必要とするフレームワークをサポートします。                   |
| [Power-assert](power-assert.md)                                                                | 式の各部分の詳細な値を表示することで、アサーション失敗時の出力を強化します。                                                              |
| [SAM with receiver](sam-with-receiver-plugin.md)                                               | SAMインターフェースでレシーバー付きラムダを使用できるようにし、よりDSLらしい構文を実現します。                                             |
| [Serialization](serialization.md)                                                              | リフレクションを使用せずにKotlinオブジェクトをシリアライズおよびデシリアライズするコードを生成します。                                    |
| [Spring](kotlin-spring-plugin.md)                                                              | Springアノテーションが付与されたクラスやメンバーを `open` にします。`all-open` を事前に設定したラッパーです。                             |

GoogleのAndroidチームは以下を保守・管理しています：

| プラグイン                                                                                  | 説明                                                                                                              |
|---------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------|
| [Compose compiler Gradle plugin](https://developer.android.com/develop/ui/compose/compiler) | ComposeコンパイラーをGradleと統合し、宣言型UI機能およびCompose固有の最適化を有効にします。                         |
| [Parcelize plugin](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.parcelize) | `Parcelable` の実装を自動生成し、Androidコンポーネント間でKotlinオブジェクトを受け渡しできるようにします。          |

これらのプラグインでカバーされていない方法でコンパイルプロセスをカスタマイズする必要がある場合は、まず [Kotlin Symbol Processing (KSP) API](ksp-overview.md) や [Android lint](https://developer.android.com/studio/write/lint) などの外部リンターが利用できるか確認してください。[Kotlin Slack](https://slack-chats.kotlinlang.org/c/compiler) を閲覧するか、[お問い合わせ](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up) いただき、ユースケースについて相談することもできます。

_それでも_ 必要なものが見つからない場合は、[カスタムコンパイラープラグインを作成](custom-compiler-plugins.md) できます。ただし、KotlinコンパイラープラグインAPIは **不安定（unstable）** であるため、このアプローチは最終手段としてのみ使用してください。カスタムコンパイラープラグインを作成した場合、コンパイラーの新しいリリースごとに破壊的変更が導入されるため、継続的なメンテナンスに多大な労力を費やす必要があります。