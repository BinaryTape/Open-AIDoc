[//]: # (title: Kotlin Symbol Processing API)

<web-summary>Kotlin Symbol Processing（KSP）の概要、KSPがコンパイル時にコードを生成するシンボルプロセッサを実行する仕組み、およびKSPをサポートしている一般的なライブラリについて学びます。</web-summary>

Kotlin Symbol Processing（KSP）は、Kotlinのソースコード生成のためのフレームワークです。KSP APIを使用すると、ソースコードに関する静的情報を検査し、それに基づいて新しいコードを生成するプロセッサを作成できます。最も一般的なユースケースは、[アノテーション](annotations.md)に基づいたコード生成です。

KSPは、軽量なコンパイラプラグインの作成を簡素化することを目的としています。KSPで構築されたコンパイラプラグインは_シンボルプロセッサ_（symbol processor）、または単に_プロセッサ_（processor）と呼ばれます。KSPの明確に定義されたAPIはコンパイラの変更を隠蔽するため、プロセッサのメンテナンスに多くの労力を費やす必要がありません。ただし、このアプローチにはトレードオフが伴います。例えば、KSPベースのプロセッサは式や文を検査することはできず、ソースコードを変更することもできません。

KSPベースのプロセッサの代表的なユースケースには、以下のようなものがあります。

* 依存関係の注入（DI: Dependency Injection）([Dagger](https://dagger.dev/dev-guide/ksp))
* シリアライゼーション ([Moshi](https://github.com/square/moshi))
* データベース管理 ([Room](https://developer.android.com/training/data-storage/room))

初めてのKSPベースのプロセッサを作成する方法については、[KSP入門](ksp-quickstart.md)を参照してください。

## 要件 {id="requirements"}

最新のKSPバージョンである %kspVersion% は、以下の依存関係のバージョンをサポートしています。

| 依存関係                    | サポートされているバージョン                                                                                                                                      |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Kotlin Gradle plugin (KGP)  | 2.3.20–2.4.x                                                                                                                                                      |
| Android Gradle plugin (AGP) | 8.13.0 以降                                                                                                                                                       |
| Gradle                      | 8.13 以降。Androidプロジェクトの場合は、[AGPとGradleの互換性テーブル](https://developer.android.com/build/releases/about-agp#updating-gradle)も確認してください。 |
| JDK                         | 17 以降                                                                                                                                                           |

## コンパイル時におけるKSPの仕組み {id="how-ksp-works-during-compilation"}

KSPは、[Kotlinの文法](https://kotlinlang.org/grammar/)に基づいてKotlinのソースコードをシンボルの階層構造として表現します。プロセッサはこれらのシンボルを使用して、クラス、関数、プロパティ、型などの宣言を検査します。

> KSPは宣言と型情報をモデル化しますが、プロセッサに式や関数本体へのアクセスは提供しません。
>
{style="note"}

KSPはコンパイルプロセスに次のように組み込まれます。

1. KSPがプロセッサを読み込み、実行します。
2. プロセッサはKSPを使用してソースコードとその依存関係を解析します。シンボルや型を検査し、ソースファイルやリソースなどの新しいファイルを生成します。重要な点として、プロセッサは既存のファイルを変更することはできません。
3. Kotlinコンパイラが、元のソースコードと生成されたコードをまとめてコンパイルします。

KSPの詳細については、こちらの動画をご覧ください。

<video src="https://www.youtube.com/v/bv-VyGM3HCY" title="Kotlin Symbol Processing (KSP)"/>

## KSPがプロセッサを実行する仕組み {id="how-ksp-runs-a-processor"}

KSPは、`SymbolProcessor` インスタンスを作成するためのエントリポイントとして `SymbolProcessorProvider` の実装を使用します。

```kotlin
interface SymbolProcessorProvider {
    fun create(environment: SymbolProcessorEnvironment): SymbolProcessor
}
```

`SymbolProcessor` インターフェースには処理ロジックが含まれています。KSPは `process()` 関数を呼び出し、プロセッサがソースコード内のシンボルにアクセスするために使用する `Resolver` を提供します。

```kotlin
interface SymbolProcessor {
    fun process(resolver: Resolver): List<KSAnnotated>
    fun finish() {}
    fun onError() {}
}
```

プロセッサの実装と登録の手順については、[KSP入門](ksp-quickstart.md)を参照してください。

## サポートされているライブラリ {id="supported-libraries"}

以下の表は、一般的なライブラリとそれぞれのKSPサポート状況の一覧です。

| ライブラリ       | ステータス                                                                                                                 |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Room 2.x         | [公式サポート](https://developer.android.com/jetpack/androidx/releases/room#declaring_dependencies)                      |
| Room 3.x         | [公式サポート、KSP必須](https://developer.android.com/jetpack/androidx/releases/room3#declaring_dependencies)              |
| Moshi            | [公式サポート](https://github.com/square/moshi#codegen)                                                                   |
| RxHttp           | [公式サポート](https://github.com/liujingxing/rxhttp#required)                                                            |
| Kotshi           | [公式サポート](https://github.com/ansman/kotshi#download)                                                                 |
| Lyricist         | [公式サポート](https://github.com/adrielcafe/lyricist#import-to-your-project)                                             |
| Lich SavedState  | [公式サポート](https://github.com/line/lich/tree/master/savedstate#set-up)                                                |
| gRPC Dekorator   | [公式サポート](https://github.com/mottljan/grpc-dekorator#installation)                                                   |
| EasyAdapter      | [公式サポート](https://github.com/AmrDeveloper/EasyAdapter/blob/master/docs/install.md)                                   |
| Glide            | [公式サポート](https://bumptech.github.io/glide/doc/download-setup.html#kotlin---ksp)                                     |
| Micronaut        | [公式サポート](https://docs.micronaut.io/5.2.x/core/#core-ksp)                                                            |
| Epoxy            | [公式サポート](https://github.com/airbnb/epoxy#kotlin-with-ksp-recommended)                                               |
| Paris            | [公式サポート](https://github.com/airbnb/paris#installation)                                                              |
| Auto Dagger      | [公式サポート](https://auto-dagger.ansman.se/latest/getting-started/#installation)                                        |
| SealedX          | [公式サポート](https://github.com/skydoves/sealedx#1-enable-ksp-in-your-module)                                           |
| Ktorfit          | [公式サポート](https://foso.github.io/Ktorfit/installation/#gradle-plugins)                                               |
| Mockative        | [公式サポート](https://github.com/mockative/mockative#installation-for-multiplatform-projects)                            |
| Kotest           | [公式サポート](https://kotest.io/docs/framework/project-setup.html)                                                       |
| Dagger           | [公式サポート](https://dagger.dev/dev-guide/ksp)                                                                          |
| Hilt             | [公式サポート](https://dagger.dev/dev-guide/ksp)                                                                          |
| DeepLinkDispatch | [公式サポート](https://github.com/airbnb/DeepLinkDispatch#ksp)                                                            |
| Motif            | [Alpha](https://github.com/uber/motif/blob/main/CHANGELOG.md#040-alpha01)                                                 |
| Auto Factory     | [未サポート](https://github.com/google/auto/issues/982)                                                                    |
| Koin Annotations | [KSPプロセッサは非推奨となり、Koin Compiler Pluginが推奨されています](https://insert-koin.io/docs/setup/annotations-ksp/) |

## 関連項目 {id="see-also"}

* [プロジェクトにプロセッサを追加する、または独自にプロセッサを作成する方法](ksp-quickstart.md)について学ぶ。
* [KSPがソースコードをシンボルとして表現する方法と、型を解決するタイミング](ksp-kotlin-model.md)について学ぶ。
* [Kotlin MultiplatformプロジェクトでKSPを使用する方法](ksp-multiplatform.md)について学ぶ。
* [Javaのアノテーション処理APIに相当するKSPの機能](ksp-reference.md)を確認する。
* [アノテーションプロセッサをkaptからKSPへ移行する方法](ksp-kapt-migration.md)について学ぶ。
* KSPリポジトリ内の[サンプルプロジェクト](https://github.com/google/ksp/tree/main/examples)を確認する。