[//]: # (title: Kotlin を始めよう)

<tldr>
<p>最新の Kotlin リリース: <b><a href="%kotlinLatestWhatsnew%">%kotlinVersion%</a></b></p>
</tldr>

Kotlin は、簡潔でマルチプラットフォームに対応し、Java やその他の言語と相互運用可能なモダンな言語です。

Kotlin は初めてですか？ブラウザ上で直接基礎を学べるツアーに参加してみましょう。

<a href="kotlin-tour-welcome.md" as="button" mode="classic" icon="arrow-right" icon-position="right">Kotlin ツアーを開始する</a>

## Kotlin のインストール {id="install-kotlin"}

Kotlin は、[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) および [Android Studio](https://developer.android.com/studio) の各リリースに含まれています。
これらの IDE のいずれかをダウンロードしてインストールすることで、Kotlin の使用を開始できます。

## Kotlin のユースケースを選択する {id="choose-your-kotlin-use-case"}
 
<tabs>

<tab id="console" title="Console">

ここでは、Kotlin を使用してコンソールアプリケーションを開発し、単体テストを作成する方法を学びます。

1. **[IntelliJ IDEA のプロジェクトウィザードで基本的な JVM アプリケーションを作成する](jvm-get-started.md)。**

2. **[最初の単体テストを作成する](jvm-test-using-junit.md)。**

</tab>

<tab id="backend" title="Backend">

ここでは、Kotlin サーバーサイドを使用したバックエンドアプリケーションの開発方法を学びます。

* **Java プロジェクトへの Kotlin の導入:**

  * [Kotlin で動作するように Java プロジェクトを設定する](mixing-java-kotlin-intellij.md)
  * [Java Maven プロジェクトに Kotlin テストを追加する](jvm-test-using-junit.md)

* **Kotlin でバックエンドアプリをゼロから作成する:**

  * [Spring Boot を使用した RESTful Web サービスの作成](jvm-get-started-spring-boot.md)
  * [Ktor を使用した HTTP API の作成](https://ktor.io/docs/creating-http-apis.html)

</tab>

<tab id="cross-platform-mobile" title="Cross-platform">

ここでは、[Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) を使用してクロスプラットフォームアプリケーションを開発する方法を学びます。

1. **[クロスプラットフォーム開発環境をセットアップする](https://kotlinlang.org/docs/multiplatform/quickstart.html)。**

2. **iOS および Android 向けの最初のアプリケーションを作成する:**

   * ゼロからクロスプラットフォームアプリケーションを作成する:
     * [UI をネイティブに保ちながらビジネスロジックを共有する](https://kotlinlang.org/docs/multiplatform/multiplatform-create-first-app.html)
     * [ビジネスロジックと UI を共有する](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html)
   * [既存の Android アプリケーションを iOS で動作させる](https://kotlinlang.org/docs/multiplatform/multiplatform-integrate-in-existing-app.html)
   * [Ktor と SQLdelight を使用してクロスプラットフォームアプリケーションを作成する](https://kotlinlang.org/docs/multiplatform/multiplatform-ktor-sqldelight.html)

3. **[サンプルプロジェクト](https://kotlinlang.org/docs/multiplatform/multiplatform-samples.html)を確認する**。

</tab>

<tab id="android" title="Android">

Android 開発で Kotlin の使用を開始するには、[Android での Kotlin 入門に関する Google の推奨ドキュメント](https://developer.android.com/kotlin/get-started)をお読みください。

</tab>
</tabs>

## サポートを受ける {id="get-support"}

何か困ったことや問題が発生した場合は、![Slack](slack.svg){width=25}{type="joined"} Slack で質問するか（[招待を受ける](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)）、[課題トラッカー](https://youtrack.jetbrains.com/issues/KT)に問題を報告してください。

このページで不足している点やわかりにくい点がありましたら、[フィードバックをお寄せください](https://surveys.hotjar.com/d82e82b0-00d9-44a7-b793-0611bf6189df)。