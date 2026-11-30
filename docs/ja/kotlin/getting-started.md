[//]: # (title: Kotlin を始めよう)

<tldr>
<p>Kotlin の最新リリース: <b><a href="%kotlinLatestWhatsnew%">%kotlinVersion%</a></b></p>
</tldr>

Kotlin は、簡潔でマルチプラットフォームに対応し、Java やその他の言語と相互運用可能なモダンな言語です。

Kotlin は初めてですか？ ブラウザ上で直接基礎を学べるツアーを体験してみましょう。

<a href="kotlin-tour-welcome.md" as="button" mode="classic" icon="arrow-right" icon-position="right">Kotlin ツアーを開始する</a>

## Kotlin のインストール {id="install-kotlin"}

Kotlin は、[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) および [Android Studio](https://developer.android.com/studio) の各リリースに含まれています。
Kotlin の使用を開始するには、これらのいずれかの IDE をダウンロードしてインストールしてください。

## Kotlin のユースケースを選択 {id="choose-your-kotlin-use-case"}
 
<tabs>

<tab id="console" title="コンソール">

ここでは、Kotlin を使用したコンソールアプリケーションの開発とユニットテストの作成方法について説明します。

1. **[IntelliJ IDEA のプロジェクトウィザードで基本的な JVM アプリケーションを作成する](jvm-get-started.md)**

2. **[初めてのユニットテストを作成する](jvm-test-using-junit.md)**

</tab>

<tab id="backend" title="バックエンド">

ここでは、Kotlin サーバーサイドを使用したバックエンドアプリケーションの開発方法について説明します。

* **既存の Java プロジェクトへの Kotlin の導入:**

  * [Java プロジェクトで Kotlin が動作するように設定する](mixing-java-kotlin-intellij.md)
  * [Java の Maven プロジェクトに Kotlin のテストを追加する](jvm-test-using-junit.md)

* **Kotlin を使ってゼロからバックエンドアプリを作成する:**

  * [Spring Boot で RESTful Web サービスを作成する](jvm-get-started-spring-boot.md)
  * [Ktor で HTTP API を作成する](https://ktor.io/docs/creating-http-apis.html)

</tab>

<tab id="cross-platform-mobile" title="クロスプラットフォーム">

ここでは、[Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) を使用したクロスプラットフォームアプリケーションの開発方法について説明します。

1. **[クロスプラットフォーム開発環境をセットアップする](https://kotlinlang.org/docs/multiplatform/quickstart.html)**

2. **iOS および Android 向けの最初のアプリケーションを作成する:**

   * クロスプラットフォームアプリケーションをゼロから作成する:
     * [UI はネイティブのままビジネスロジックを共有する](https://kotlinlang.org/docs/multiplatform/multiplatform-create-first-app.html)
     * [ビジネスロジックと UI の両方を共有する](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html)
   * [既存の Android アプリケーションを iOS でも動作するようにする](https://kotlinlang.org/docs/multiplatform/multiplatform-integrate-in-existing-app.html)
   * [Ktor と SQLDelight を使用してクロスプラットフォームアプリケーションを作成する](https://kotlinlang.org/docs/multiplatform/multiplatform-ktor-sqldelight.html)

3. **[サンプルプロジェクト](https://kotlinlang.org/docs/multiplatform/multiplatform-samples.html) を確認する**

</tab>

<tab id="android" title="Android">

Android 開発で Kotlin を使い始めるには、[Android での Kotlin の利用開始に関する Google の推奨事項](https://developer.android.com/kotlin/get-started) をご覧ください。

</tab>

<tab id="data-analysis" title="データ分析">

データパイプラインの構築から機械学習モデルの本番環境への適用まで、Kotlin はデータを扱い、その価値を最大限に引き出すための優れた選択肢です。

1. **データを探索・実験する:**

   * [DataFrame](https://kotlin.github.io/dataframe/overview.html) – データ分析およびデータ操作のためのライブラリ。
   * [Kandy](https://kotlin.github.io/kandy/welcome.html) – データ可視化のためのプロットツール。

2. **Twitter で Kotlin for Data Analysis をフォローする:** [KotlinForData](http://twitter.com/KotlinForData)

</tab>

</tabs>

## サポートを受ける {id="get-support"}

何か問題や困ったことがあれば、![Slack](slack.svg){width=25}{type="joined"} Slack で質問するか（[招待を受ける](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)）、[課題トラッカー](https://youtrack.jetbrains.com/issues/KT) で問題を報告してください。

このページに不足している情報やわかりにくい点がありましたら、[フィードバックをお寄せください](https://surveys.hotjar.com/d82e82b0-00d9-44a7-b793-0611bf6189df)。