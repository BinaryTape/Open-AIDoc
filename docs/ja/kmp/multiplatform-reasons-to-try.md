[//]: # (title: Kotlin Multiplatform を採用してプロジェクトを強化すべき 10 の理由)

<web-summary>プロジェクトで Kotlin Multiplatform を採用すべき 10 の理由をご紹介します。企業の実際の導入事例を確認し、マルチプラットフォーム開発でこのテクノロジーを活用し始めましょう。</web-summary>

今日の多様なテクノロジー環境において、開発者は開発時間を最適化し、ユーザーの生産性を向上させながら、さまざまなプラットフォームでシームレスに動作するアプリケーションを構築するという課題に直面しています。
Kotlin Multiplatform (KMP) は、ネイティブプログラミングの利点を維持しながら、プラットフォーム間でのコードの再利用を促進し、複数のプラットフォーム向けのアプリを作成できるようにするソリューションを提供します。

この記事では、開発者が既存または新規のプロジェクトで Kotlin Multiplatform の使用を検討すべき 10 の理由と、KMP が大きな注目を集め続けている理由を探ります。

**採用は着実に増加しています:** 直近 2 回の [Developer Ecosystem 調査](https://devecosystem-2025.jetbrains.com/) によると、Kotlin Multiplatform の利用率はわずか 1 年で 2 倍以上になり、2024 年の 7% から 2025 年には 18% へと増加しました。この急速な成長は、このテクノロジーの勢いの増大と、開発者が寄せている信頼の高さを浮き彫りにしています。

![直近 2 回の Developer Ecosystem 調査の回答者における KMP の利用率は、2024 年の 7% から 2025 年には 18% に増加](kmp-growth-deveco.svg){width=700}

## プロジェクトで Kotlin Multiplatform を試すべき理由 {id="why-you-should-try-kotlin-multiplatform-in-your-projects"}

開発をより効率化したいと考えている方にとっても、新しいテクノロジーを模索している方にとっても、この記事は役立つはずです。
開発の効率化、複数のプラットフォームのサポート、堅牢なツールエコシステムの提供など、Kotlin Multiplatform の実践的なメリットの数々を解説します。
また、実際の企業の事例研究も紹介します。

1. [Kotlin Multiplatform はコードの重複を防ぐのに役立つ](#1-kotlin-multiplatform-helps-you-avoid-code-duplication)
2. [Kotlin Multiplatform は幅広いプラットフォームをサポートしている](#2-kotlin-multiplatform-supports-an-extensive-list-of-platforms)
3. [Kotlin は簡素化されたコード共有メカニズムを提供する](#3-kotlin-provides-simplified-code-sharing-mechanisms)
4. [Kotlin Multiplatform は柔軟なマルチプラットフォーム開発を可能にする](#4-kotlin-multiplatform-allows-for-flexible-multiplatform-development)
5. [Kotlin Multiplatform ソリューションにより、UI コードを共有できる](#5-with-the-kotlin-multiplatform-solution-you-can-share-ui-code)
6. [Kotlin Multiplatform は既存および新規のプロジェクトで使用できる](#6-you-can-use-kotlin-multiplatform-in-existing-and-new-projects)
7. [Kotlin Multiplatform を使用すれば、段階的にコードの共有を始められる](#7-with-kotlin-multiplatform-you-can-start-sharing-your-code-gradually)
8. [Kotlin Multiplatform はすでに世界的な企業で採用されている](#8-kotlin-multiplatform-is-already-used-by-global-companies)
9. [Kotlin Multiplatform は強力なツールサポートを提供する](#9-kotlin-multiplatform-provides-powerful-tooling-support)
10. [Kotlin Multiplatform は大規模で協力的なコミュニティを誇る](#10-kotlin-multiplatform-boasts-a-large-and-supportive-community)

### 1. Kotlin Multiplatform はコードの重複を防ぐのに役立つ {id="1-kotlin-multiplatform-helps-you-avoid-code-duplication"}

中国最大の検索エンジンである [Baidu](https://kotlinlang.org/case-studies/baidu/) は、若年層をターゲットにしたアプリケーション *Wonder App* をリリースしました。
同社が従来のアプリ開発で直面していた課題には、以下のようなものがありました。

* アプリ体験の不整合: Android アプリと iOS アプリで動作が異なっていました。
* ビジネスロジックの検証にかかる高いコスト: 同じビジネスロジックを使用する iOS と Android の開発者の成果物を個別にチェックする必要があり、多大なコストが発生していました。
* アップグレードと保守の高コスト: ビジネスロジックの重複は複雑で時間がかかり、アプリのアップグレードと保守のコストを増大させていました。

Baidu チームは Kotlin Multiplatform を試すことを決定し、まずはデータ層（データモデル、RESTful API リクエスト、JSON データパース、キャッシュロジック）の統一から始めました。

その後、Kotlin Multiplatform でインターフェースロジックを統一できる Model-View-Intent (MVI) ユーザーインターフェースパターンの採用を決定しました。
また、低レベルのデータ、処理ロジック、UI 処理ロジックも共有しました。

この試みは非常に成功し、次のような結果をもたらしました。

* Android アプリと iOS アプリの間で一貫した体験を実現。
* 保守およびテストコストの削減。
* チーム内の生産性の大幅な向上。

Booking.com も[同様の課題に直面し](https://kotlinlang.org/case-studies/#booking)、Android と iOS の A/B テストロジックを単一の共有コードベースに統合するために KMP を採用することを決定しました。
Principal Android Developer である Diego Gómez Olvera 氏は次のように述べています。「KMP は iOS 上で優れたパフォーマンスを発揮し、私たちのチームにとって実現可能で長期的なソリューションであることが証明されました。」

[![Kotlin Multiplatform の実際のユースケースを見る](kmp-use-cases-1.svg){width="500"}](https://kotlinlang.org/case-studies/)

### 2. Kotlin Multiplatform は幅広いプラットフォームをサポートしている {id="2-kotlin-multiplatform-supports-an-extensive-list-of-platforms"}

Kotlin Multiplatform の主な利点の 1 つは、さまざまなプラットフォームにわたる広範なサポートであり、開発者にとって汎用性の高い選択肢となっています。
これらのプラットフォームには、Android、iOS、デスクトップ、Web (JavaScript および WebAssembly)、サーバー (Java Virtual Machine) が含まれます。

クイズを通じて学習と練習を支援する人気のエデュケーションプラットフォームである *Quizlet* も、Kotlin Multiplatform のメリットを浮き彫りにする[もう 1 つの事例](https://kotlinlang.org/case-studies/#quizlet)です。
このプラットフォームには月間約 5,000 万人のアクティブユーザーがおり、そのうち 1,000 万人が Android ユーザーです。このアプリは、Apple App Store の教育カテゴリでトップ 10 にランクインしています。

Quizlet チームは、JavaScript、React Native、C++、Rust、Go などのテクノロジーを試行しましたが、パフォーマンス、安定性、プラットフォーム間での実装の違いなど、さまざまな課題に直面しました。
最終的に、彼らは Android、iOS、Web 向けに Kotlin Multiplatform を選択しました。KMP の使用によって Quizlet チームが享受したメリットは以下のとおりです。

* オブジェクトのマーシャリング時における、より型安全な API。
* JavaScript と比較して、iOS で採点アルゴリズムが 25% 高速化。
* Android アプリのサイズが 18 MB から 10 MB に削減。
* 開発者体験の向上。
* Android、iOS、バックエンド、Web 開発者を含むチームメンバーによる、共有コードの記述に対する関心の高まり。

[![Kotlin Multiplatform を始める](get-started-with-kmp.svg){width="500"}](get-started.topic)

### 3. Kotlin は簡素化されたコード共有メカニズムを提供する {id="3-kotlin-provides-simplified-code-sharing-mechanisms"}

プログラミング言語の世界において、Kotlin はその実用的なアプローチで際立っており、以下の特徴を重視しています。

* **簡潔さよりも可読性**。簡潔なコードは魅力的ですが、Kotlin では明瞭さが最重要であると考えています。目標は単にコードを短くすることではなく、不要なボイラープレートを排除して可読性と保守性を高めることです。

* **単なる表現力よりもコードの再利用**。多くの問題を解決することだけではなく、パターンを特定して再利用可能なライブラリを作成することが重要です。既存のソリューションを活用し、共通点を抽出することで、Kotlin は開発者がコードの効率を最大化できるようにします。

* **独自性よりも相互運用性**。車輪の再発明をするのではなく、Kotlin は Java のような確立された言語との互換性を受け入れています。この[相互運用性](https://kotlinlang.org/docs/java-interop.html)により、広大な Java エコシステムとのシームレスな統合が可能になるだけでなく、過去の経験から得られた実績あるプラクティスや教訓の導入も容易になります。

* **健全性よりも安全性とツーリング**。Kotlin により、開発者はエラーを早期に検出し、プログラムが無効な状態に陥らないようにすることができます。コンパイル時や IDE でのコード記述時に問題を検出することで、Kotlin はソフトウェアの信頼性を高め、ランタイムエラーのリスクを最小限に抑えます。

重要なポイントは、Kotlin が可読性、再利用、相互運用性、安全性を重視している点であり、これが開発者にとって言語を魅力的な選択肢にし、生産性を向上させています。

### 4. Kotlin Multiplatform は柔軟なマルチプラットフォーム開発を可能にする {id="4-kotlin-multiplatform-allows-for-flexible-multiplatform-development"}

Kotlin Multiplatform を使用すれば、開発者はネイティブ開発かクロスプラットフォーム開発かの二者択一を迫られることはもうありません。何を共有し、何をネイティブで記述するかを選択できます。

Kotlin Multiplatform が登場する前は、開発者はすべてをネイティブで記述する必要がありました。

![Kotlin Multiplatform 登場前: すべてのコードをネイティブで記述](kmp-before-new.svg){width=700}

Kotlin Multiplatform では、プロジェクトに適したコード共有のレベルを選択できます。

1) [ロジックと UI の両方を共有](compose-multiplatform-new-project.md): 最大限の再利用と迅速なリリースを実現するために、Kotlin Multiplatform と [Compose Multiplatform](https://www.jetbrains.com/compose-multiplatform/) を組み合わせることで、ビジネスロジックやプレゼンテーションロジックだけでなく、ユーザーインターフェースコードも共有できます。これにより、必要に応じてプラットフォーム固有の API と連携しながら、Android、iOS、デスクトップ、Web にわたって統一されたコードベースを維持できます。このアプローチは開発の合理化を促進し、プラットフォーム間で一貫した動作を保証します。

2) [ネイティブ UI を維持しながらロジックを共有](multiplatform-upgrade-app.md): プラットフォーム固有の視覚的な動作や UX の忠実度を優先する場合は、データとビジネスロジックのみを共有することを選択できます。この構造により、各プラットフォームはネイティブ UI レイヤーを維持しながら、共通で一貫したロジック実装の恩恵を受けることができます。このアプローチは、既存の UI ワークフローを変更することなく重複を削減したいチームに適しています。

3) [ロジックのごく一部を共有](multiplatform-ktor-sqldelight.md): Kotlin Multiplatform は、バリデーション、ドメイン計算、認証フローなど、特定のロジックのサブセットを共有することで段階的に導入することもできます。このオプションは、大規模なアーキテクチャの変更を行わずに、プラットフォーム間の一貫性と安定性を向上させたい場合に適しています。

![Kotlin Multiplatform と Compose Multiplatform の場合: 開発者はビジネスロジック、プレゼンテーションロジック、さらには UI ロジックも共有可能](kmp-after-new.svg){width=700}

プラットフォーム固有のコードを除き、ほぼすべてのコードを共有できるようになりました。

### 5. Kotlin Multiplatform ソリューションにより、UI コードを共有できる {id="5-with-the-kotlin-multiplatform-solution-you-can-share-ui-code"}

JetBrains は、Kotlin と Jetpack Compose をベースにした、Android (Jetpack Compose 経由)、iOS、デスクトップ、Web (Beta) などの複数プラットフォーム間でユーザーインターフェースを共有するための宣言型フレームワークである [Compose Multiplatform](https://www.jetbrains.com/lp/compose-multiplatform/) を提供しています。
Compose Multiplatform for iOS は 2025 年 5 月に Stable（安定版）ステータスに達し、すべての主要な API が正式にプロダクションレディとなりました。

ソニーは、LinkBuds のコンパニオンアプリである Sony Sound Connect の UI を Android と iOS の間で共有するために [Compose Multiplatform を採用しました](https://kotlinlang.org/case-studies/#sony)。React Native からの切り替え後、コードベースの 94% が Kotlin に移行され、6 人のエンジニアが両プラットフォーム向けに継続的なリリースを管理しています。このアプリは世界中の何百万人ものユーザーに提供されており、[2026 年には iF デザイン賞を受賞しました](https://ifdesign.com/en/winner-ranking/project/sony-sound-connect/758473)。

Compose Multiplatform の公式サンプルとして [ImageViewer App](https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer) があり、Android、iOS、デスクトップ、Web 上で動作し、マップやカメラなどのネイティブコンポーネントとの連携を備えています。
また、スマートウォッチ用オペレーティングシステムである Wear OS 上でも動作する、コミュニティ製サンプルの [New York Times App](https://github.com/xxfast/NYTimes-KMP) クローンもあります。
その他の例については、こちらの [Kotlin Multiplatform および Compose Multiplatform サンプル一覧](multiplatform-samples.md)をご確認ください。

[![Compose Multiplatform を詳しく見る](explore-compose.svg){width="500"}](https://www.jetbrains.com/compose-multiplatform/)

### 6. Kotlin Multiplatform は既存および新規のプロジェクトで使用できる {id="6-you-can-use-kotlin-multiplatform-in-existing-and-new-projects"}

次の 2 つのシナリオを見てみましょう。

* **既存のプロジェクトで KMP を使用する**

  ここでも Baidu による Wonder App の例があります。チームにはすでに Android アプリと iOS アプリが存在しており、ロジックの統一を行いました。徐々により多くのライブラリとロジックを統合し始め、最終的にプラットフォーム間で共有される統一されたコードベースを実現しました。

* **新規プロジェクトで KMP を使用する**

  オンラインプラットフォームおよびソーシャルメディアウェブサイトの *9GAG* は、Flutter や React Native などのさまざまなテクノロジーを試行しましたが、最終的に [Kotlin Multiplatform を選択しました](https://kotlinlang.org/case-studies/#9gag)。これにより、両プラットフォーム間でアプリの動作を一致させることができました。彼らはまず Android アプリの作成から始め、その後、iOS 側の依存関係として Kotlin Multiplatform プロジェクトを利用しました。

### 7. Kotlin Multiplatform を使用すれば、段階的にコードの共有を始められる {id="7-with-kotlin-multiplatform-you-can-start-sharing-your-code-gradually"}

定数のようなシンプルな要素から始め、メールアドレスのバリデーションのような共通ユーティリティを徐々に移行していくなど、インクリメンタルに始めることができます。
また、トランザクション処理やユーザー認証などのビジネスロジックを記述または移行することもできます。

> Google チームと協力し、Jetcaster を例として使用して、すべてのコミットが動作可能な状態を表しているリポジトリを含む実践的な移行ガイドを作成しました。
> [Android から Kotlin Multiplatform へ段階的に移行する方法を見る](migrate-from-android.md)。
{style="note"}

### 8. Kotlin Multiplatform はすでに世界的な企業で採用されている {id="8-kotlin-multiplatform-is-already-used-by-global-companies"}

KMP はすでに世界中の多くの大企業で使用されており、Duolingo、Booking.com、ソニー、Google、Forbes、Philips、Cash App、Bilibili、Meetup など、多数の企業が含まれます。
彼らのストーリーはすべて[導入事例ページ](https://kotlinlang.org/case-studies/?type=multiplatform)で読むことができます。

2023 年 11 月、JetBrains は Kotlin Multiplatform が Stable になったことを発表し、このテクノロジーに対するより多くの企業やチームの関心を集めました。Google I/O 2024 において、Google は Android と iOS の間でビジネスロジックを共有するための [Kotlin Multiplatform の公式サポート](https://android-developers.googleblog.com/2024/05/android-support-for-kotlin-multiplatform-to-share-business-logic-across-mobile-web-server-desktop.html)を発表しました。

### 9. Kotlin Multiplatform は強力なツールサポートを提供する {id="9-kotlin-multiplatform-provides-powerful-tooling-support"}

Kotlin Multiplatform プロジェクトを扱う際には、強力なツールをすぐに活用できます。

* **IntelliJ IDEA**。[Kotlin Multiplatform IDE プラグイン](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)をインストールできます。このプラグインは、iOS アプリの基本的な起動およびデバッグ機能、事前環境チェック、その他の便利な KMP 機能を提供します。
* **Android Studio**。Android Studio も、Kotlin Multiplatform 開発のための安定したソリューションです。同じ Kotlin Multiplatform IDE プラグインをインストールすることで、基本的な iOS の起動およびデバッグサポート、事前環境チェック、追加のマルチプラットフォーム向けツールを利用できます。
* **Compose Hot Reload**: [Compose Hot Reload](compose-hot-reload.md) を使用すると、Compose Multiplatform プロジェクトの作業中に UI の変更を迅速にイテレーションおよび試行できます。現在は、デスクトップターゲットを含み、Java 21 以前と互換性のあるプロジェクトで利用可能です。

![Compose Hot Reload](compose-hot-reload.animated.gif){width=500 preview-src="compose-hot-reload.png"}

* **Xcode**。Apple の IDE は、Kotlin Multiplatform アプリの iOS 部分を作成するために使用できます。Xcode は iOS アプリ開発の標準であり、コーディング、デバッグ、設定のための豊富なツールを提供します。ただし、Xcode は Mac 専用です。

### 10. Kotlin Multiplatform は大規模で協力的なコミュニティを誇る {id="10-kotlin-multiplatform-boasts-a-large-and-supportive-community"}

Kotlin と Kotlin Multiplatform には、非常に協力的なコミュニティがあります。疑問に対する答えを見つけることができる場所をいくつか紹介します。

* [Kotlinlang Slack ワークスペース](https://slack-chats.kotlinlang.org/)。このワークスペースには約 60,000 人のメンバーがおり、[#multiplatform](https://slack-chats.kotlinlang.org/c/multiplatform)、[#compose](https://slack-chats.kotlinlang.org/c/compose)、[#compose-ios](https://slack-chats.kotlinlang.org/c/compose-ios) など、クロスプラットフォーム開発専用のチャンネルがいくつかあります。
* [Kotlin X](https://twitter.com/kotlin)。ここでは、数々のマルチプラットフォームのヒントを含む、迅速な専門家の知見や最新ニュースを見つけることができます。
* [Kotlin YouTube](https://www.youtube.com/channel/UCP7uiEZIqci43m22KDl0sNw)。この公式 YouTube チャンネルでは、実践的なチュートリアル、エキスパートによるライブ配信、視覚的に学びたい人向けの優れた教育コンテンツを提供しています。
* [Kodee's Kotlin Roundup](https://lp.jetbrains.com/subscribe-to-kotlin-news/)。ダイナミックな Kotlin および Kotlin Multiplatform エコシステムの最新情報を常に把握したい場合は、定期発行のニュースレターをご購読ください。

Kotlin Multiplatform のエコシステムは繁栄しています。世界中の多数の Kotlin 開発者によって熱心に育まれています。
コミュニティがこの拡大するエコシステムを把握できるよう、[klibs.io](http://klibs.io) では厳選された Kotlin Multiplatform ライブラリのディレクトリを提供しており、一般的なユースケース向けの信頼できるソリューションを容易に見つけられるようにしています。

以下は、年ごとに作成された Kotlin Multiplatform ライブラリの数を示す図です。

![年ごとに作成された Kotlin Multiplatform ライブラリの数](kmp-libs-over-years.png){width=700}

ご覧のとおり、2021 年に明らかな増加傾向が見られ、それ以降ライブラリの数は増え続けています。

## 他のクロスプラットフォーム技術ではなく Kotlin Multiplatform を選ぶ理由 {id="why-choose-kotlin-multiplatform-over-other-cross-platform-technologies"}

[さまざまなクロスプラットフォームソリューション](cross-platform-frameworks.topic)の中から選択する際は、それぞれのメリットとデメリットの両方を慎重に検討することが不可欠です。[React Native](kotlin-multiplatform-react-native.topic) や [Flutter](kotlin-multiplatform-flutter.md) など、他のテクノロジーと Kotlin Multiplatform の直接の比較も確認できます。

Kotlin Multiplatform が適切な選択肢となり得る主な理由は以下のとおりです。

* **優れたツーリング、使いやすさ**。Kotlin Multiplatform は Kotlin を活用しており、開発者に優れたツールと使いやすさを提供します。
* **ネイティブプログラミング**。ネイティブでの記述が容易です。[expected と actual の宣言](multiplatform-expect-actual.md)のおかげで、マルチプラットフォームアプリからプラットフォーム固有の API にアクセスできるようになります。
* **優れたクロスプラットフォームパフォーマンス**。Kotlin で記述された共有コードは、ターゲットごとに異なる出力形式（Android 用の Java バイトコード、iOS 用のネイティブバイナリ）にコンパイルされ、すべてのプラットフォームで良好なパフォーマンスを保証します。
* **AI を活用したコード生成**。共有コードとプラットフォーム固有コードにまたがる、より効率的なワークフローを支援する JetBrains のコーディングエージェント [Junie](https://www.jetbrains.com/junie/) を活用したコード生成により、マルチプラットフォーム開発を加速できます。

KMP を試すことをすでに決めている場合、最も早く始める方法は [Kotlin Multiplatform Wizard](https://kmp.jetbrains.com) を使用することです。これにより、選択したプラットフォームとターゲットで新しいプロジェクトを数分でセットアップできます。そこから最初のステップを踏み出すためのヒントをいくつか紹介します。

* **小さく始める**。小規模な共有コンポーネントや定数から始めて、Kotlin Multiplatform のワークフローと利点にチームを慣れさせます。
* **計画を立てる**。期待される成果と実装・分析手法を仮説立てた、明確な実験計画を作成します。共有コードに貢献するための役割を定義し、変更を効果的に配布するためのワークフローを確立します。
* **評価とふりかえりを実施する**。チームでふりかえりミーティングを実施して実験の成功度を評価し、課題や改善点を特定します。上手くいった場合は、範囲を広げてさらに多くのコードを共有するとよいでしょう。上手くいかなかった場合は、その実験が成功しなかった理由を理解する必要があります。

[![Kotlin Multiplatform の動作を見る！ 今すぐ始める](see-kmp-in-action.svg){width="500"}](https://www.jetbrains.com/help/kotlin-multiplatform-dev/get-started.html)

## 次のステップ {id="where-to-go-next"}

共有したいコードの量に応じて、Kotlin Multiplatform は 2 つの主要なアプローチをサポートしています。それぞれに、開始をサポートするためのチュートリアルが用意されています。

- [ロジックと UI の共有](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html) — Compose Multiplatform を使用して、共有ビジネスロジックと UI を備えたアプリを構築します。
- [ネイティブ UI を維持したロジックの共有](https://kotlinlang.org/docs/multiplatform/multiplatform-create-first-app.html) — 各プラットフォームでネイティブ UI を維持しながら、共有ビジネスロジックを備えたアプリを構築します。

既存のプロジェクトで作業している場合は、[Android から Kotlin Multiplatform へ段階的に移行する方法](https://kotlinlang.org/docs/multiplatform/migrate-from-android.html)を確認するか、[チームに Kotlin Multiplatform を導入するための詳細ガイド](https://kotlinlang.org/docs/multiplatform/multiplatform-introduce-your-team.html)をお読みください。
このように、Kotlin Multiplatform は、ネイティブプログラミングのメリットを維持しながら、コードを効果的に再利用し、ネイティブのような外観の UI を備えた高パフォーマンスなクロスプラットフォームアプリケーションを構築するために、すでに多くの巨大企業で成功裏に利用されています。

## よくある質問 {id="frequently-asked-questions"}

### Kotlin Multiplatform と Compose Multiplatform の違いは何ですか？ {id="what-s-the-difference-between-kotlin-multiplatform-and-compose-multiplatform"}

Kotlin Multiplatform は、ビジネスロジック、ネットワーキング、データモデルなどのコードを Android、iOS、デスクトップ、Web、およびサーバーサイドの各プラットフォーム間で共有できるようにする基盤となるテクノロジーです。Compose Multiplatform は、Kotlin Multiplatform 上に構築された個別のオプションの UI フレームワークであり、Jetpack Compose と同じ宣言型 API を使用して UI コードも共有できるようにします。

Compose Multiplatform を使用せずに Kotlin Multiplatform のみを利用し、各プラットフォームで完全にネイティブな UI を維持することも可能です。

### コードを共有すると、完全なネイティブ開発と比べてパフォーマンスが低下しますか？ {id="does-sharing-code-hurt-performance-compared-to-fully-native-development"}

いいえ。共有 Kotlin コードは、プラットフォーム固有のネイティブ形式（Android 用の Java バイトコード、iOS 用のネイティブバイナリ）にコンパイルされます。ランタイムブリッジやインタープリタは存在しないため、各プラットフォーム向けにネイティブで記述されたコードと同等のパフォーマンスが得られます。

### Kotlin Multiplatform を扱うには Swift や Objective-C の知識が必要ですか？ {id="do-i-need-to-know-swift-or-objective-c-to-work-with-kotlin-multiplatform"}

共有コードレイヤーに関しては必要ありません。共有モジュールはすべて Kotlin で記述されるため、Android 開発者は Swift を学ぶことなく貢献できます。iOS 開発者は、共有モジュールを通常のフレームワークとして利用し、通常どおり Swift でネイティブ UI を記述し続けます。

ただし、プラットフォーム固有の統合やプロジェクトの Xcode 側の作業のために、チーム内の誰かが iOS に精通している必要があります。責任分担に関する実践的なアドバイスについては、[チーム導入ガイド](https://kotlinlang.org/docs/multiplatform/multiplatform-introduce-your-team.html)を参照してください。

### Kotlin Multiplatform は実際のプロジェクトで使用できるほど成熟していますか？ {id="is-kotlin-multiplatform-mature-enough-to-use-in-real-projects"}

はい。Kotlin Multiplatform は 2023 年 11 月に Stable ステータスに達し、Compose Multiplatform for iOS は 2025 年 5 月に Stable になりました。開発者の利用率は 1 年間で 2 倍以上（2024 年の 7% から 2025 年には 18%）に増加しており、Duolingo、Booking.com、ソニー、Bilibili、Philips、Cash App、Baidu、Quizlet などの企業が長年にわたり本番環境で Kotlin Multiplatform を使用しています。