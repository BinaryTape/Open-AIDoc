[//]: # (title: マルチプラットフォームモバイル開発をチームに導入する方法)

<web-summary>スムーズかつ効率的な導入に向けた6つの推奨事項を参考に、マルチプラットフォームモバイルアプリ開発をチームへ導入する方法について学びます。</web-summary>

新しい技術やツールを組織に導入する際には、さまざまな課題が伴います。ワークフローを最適化・効率化するために、チームが[モバイルアプリ開発におけるマルチプラットフォームアプローチ](cross-platform-mobile-development.topic)を採用できるようにするにはどうすればよいでしょうか？ここでは、JetBrainsが開発したオープンソーステクノロジーであり、ネイティブプログラミングの利点を維持しながら[プラットフォーム間でコードを共有](https://kotlinlang.org/docs/multiplatform/multiplatform-share-on-platforms.html)できる[Kotlin Multiplatform（KMP）](https://www.jetbrains.com/kotlin-multiplatform/)をチームに効果的に紹介するための推奨事項とベストプラクティスを紹介します。

* [共感から始める](#start-with-empathy)
* [Kotlin Multiplatformの仕組みを説明する](#explain-how-kotlin-multiplatform-works)
* [導入事例を活用してマルチプラットフォーム開発の価値を示す](#use-case-studies-to-demonstrate-the-value-of-multiplatform-development)
* [サンプルプロジェクトを作成して実証する](#offer-proof-by-creating-a-sample-project)
* [チームからのマルチプラットフォーム開発に関する質問に備える](#prepare-for-questions-about-multiplatform-development-from-your-team)
* [適応期間中のチームをサポートする](#support-your-team-during-the-adaptation-period)

## 共感から始める {id="start-with-empathy"}

ソフトウェア開発はチームプレイであり、重要な決定を下すにはチームメンバー全員の賛同が必要です。いかなるクロスプラットフォーム技術の導入も、モバイルアプリケーションの開発プロセスに大きな影響を与えます。そのため、プロジェクトへのKotlin Multiplatformの導入を始める前に、まずは技術を紹介し、採用する価値があることをチームメンバーが納得できるように優しく導く必要があります。

プロジェクトに携わる人々を理解することが、統合を成功させるための第一歩です。マネージャーや上司は、可能な限り短い期間で最高品質の機能を提供することに責任を負っています。彼らにとって、新しい技術はリスクとなります。同僚たちもまた異なる視点を持っています。彼らは「ネイティブ」のテクノロジースタックを使用してアプリを構築してきた経験があります。UIやビジネスロジックの書き方、依存関係の扱い方、IDEでのコードのテストやデバッグ方法を熟知しており、言語にもすでに慣れ親しんでいます。異なるエコシステムへの移行は、常にコンフォートゾーンから抜け出すことを意味するため、どうしても不便に感じられるものです。

これらを踏まえ、Kotlin Multiplatformへの移行を提案する際は、多くの偏見に直面し、多くの質問に答える準備をしておいてください。その際は、チームが何を必要としているのかを決して見失わないようにしましょう。以下のアドバイスは、提案の準備に役立つはずです。

**要点:** Kotlin Multiplatformの導入を成功させるには、確立されたワークフローを変更する前に、Androidエンジニア、iOSエンジニア、技術リーダー、プロダクトステークホルダーの懸念事項を理解することから始まります。

## Kotlin Multiplatformの仕組みを説明する {id="explain-how-kotlin-multiplatform-works"}

この段階では、Kotlin Multiplatformを使用することでプロジェクトに価値がもたらされることを示し、クロスプラットフォームモバイルアプリケーションに対してチームが抱いているかもしれない偏見や疑問を解消する必要があります。

KMPはAlpha版のリリース以降、本番環境で広く使用されてきました。その結果、JetBrainsは広範なフィードバックを収集し、[Stable版（安定版）](https://blog.jetbrains.com/kotlin/2023/11/kotlin-multiplatform-stable/)でさらに優れた開発体験を提供できるようになりました。

* **すべてのiOSおよびAndroid機能を使用可能** – 共通コードでタスクを実行できない場合や、特定のネイティブ機能を使用したい場合はいつでも、[expect/actual](multiplatform-expect-actual.md)パターンを使用してシームレスにプラットフォーム固有のコードを記述できます。
* **妥協のないパフォーマンス** – Kotlinで記述された共通コードは、異なるターゲット向けに異なる出力フォーマットへコンパイルされます。Android向けにはJavaバイトコード、iOS向けには[ネイティブバイナリ](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)に変換されます。そのため、プラットフォーム上でこのコードを実行する際に追加のランタイムオーバーヘッドが発生せず、パフォーマンスは[ネイティブアプリ](native-and-cross-platform.topic)と同等になります。
* **レガシーコードとの互換性** – プロジェクトの規模がどれほど大きくても、既存のコードがKotlin Multiplatformの導入を妨げることはありません。いつでもクロスプラットフォームコードの作成を開始して、通常の依存関係としてiOSアプリやAndroidアプリに接続できます。また、すでに記述したコードを利用して、iOSと互換性を持つように修正することも可能です。

Kotlin Multiplatformは、プラットフォームチーム間のコラボレーションも向上させます。[KMP Survey Q2 2024](https://kotlinlang.org/docs/multiplatform/kmp-overview.html)によると、Kotlin Multiplatformの導入後にユーザーの55%がコラボレーションの向上を報告し、65%がパフォーマンスと品質の向上を報告しています。

テクノロジーが_どのように_機能するのかを説明できることは極めて重要です。なぜなら、まるで魔法に頼っているかのような主張を好む人はいないからです。不明な点があると、人は最悪の事態を想定してしまいがちです。そのため、「説明するまでもなく当たり前すぎる」と思い込む過ちを犯さないように注意してください。次のステップに進む前に、すべての基本概念を説明するようにしましょう。[マルチプラットフォームプログラミング](get-started.topic)に関するドキュメントは、この提案の準備に向けて知識を体系化するのに役立ちます。

**要点:** Kotlin Multiplatformを使用すると、チームはプラットフォームAPIへの直接アクセス、ネイティブパフォーマンス、および既存のAndroidおよびiOSのコードベースを維持しながら、段階的にコード共有を導入できます。

## 導入事例を活用してマルチプラットフォーム開発の価値を示す {id="use-case-studies-to-demonstrate-the-value-of-multiplatform-development"}

マルチプラットフォーム技術がどのように機能するかを理解することは必要ですが、それだけでは十分ではありません。チームはそれを使用するメリットを理解する必要があり、そのメリットの提示方法は自社のプロダクトに関連したものであるべきです。

この段階では、プロダクトでKotlin Multiplatformを使用することによる主なメリットを説明する必要があります。1つの方法は、すでにクロスプラットフォームモバイル開発の恩恵を受けている他社の事例を共有することです。これらのチーム、特に類似したプロダクト目標を持つチームの成功体験は、最終決定における重要な決定打となり得ます。

すでに本番環境でKotlin Multiplatformを使用しているさまざまな企業の事例を挙げることは、説得力のある主張を展開する上で大きな助けになります。

* **Booking.com**: 実験用ライブラリにKotlin Multiplatformを採用することで、Booking.comは重複した実装作業を削減しながら、AndroidとiOSの間で実験の挙動の一貫性を保っています。  
  [事例の詳細を読む](https://kotlinlang.org/case-studies/#booking)

* **Duolingo**: Kotlin Multiplatformは、Duolingoの開発スピードを加速させ、AndroidとiOSに一貫して機能をリリースするのを支援しています。  
  [事例の詳細を読む](https://kotlinlang.org/case-studies/#duolingo)

* **Sony**: Sonyは別々のネイティブ開発計画から、Compose Multiplatformと組み合わせたKotlin Multiplatformへと移行し、共有コンパニオンアプリケーションを構築しました。  
  [事例の詳細を読む](https://kotlinlang.org/case-studies/#sony)

* **McDonald's**: McDonald'sはグローバルモバイルアプリにKotlin Multiplatformを活用することで、プラットフォーム間で共有可能なコードベースを構築し、コードベースの重複の必要性を排除しました。  
  [事例の詳細を読む](https://kotlinlang.org/case-studies/#mcdonalds-umain)

* **Netflix**: Kotlin Multiplatformの力を借りて、Netflixは顧客のニーズに応えるために不可欠な、製品の信頼性と配信スピードを最適化しています。  
  [事例の詳細を読む](https://netflixtechblog.com/netflix-android-and-ios-studio-apps-kotlin-multiplatform-d6d4d8d25d23)

* **Forbes**: ロジックの80%以上をiOSとAndroidで共有することにより、Forbesはプラットフォーム固有のカスタマイズの柔軟性を維持しながら、両プラットフォームで新機能を同時に展開できるようになりました。  
  [事例の詳細を読む](https://www.forbes.com/sites/forbes-engineering/2023/11/13/forbes-mobile-app-shifts-to-kotlin-multiplatform/)

* **9GAG**: FlutterとReact Nativeの両方を試した後、9GAGは徐々にKotlin Multiplatformを採用しました。現在では、チームがより迅速に機能をリリースし、ユーザーに一貫した体験を提供するのに役立っています。  
  [事例の詳細を読む](https://raymondctc.medium.com/adopting-kotlin-multiplatform-mobile-kmm-on-9gag-app-dfe526d9ce04)

[![Kotlin Multiplatformの成功事例から学ぶ](kmp-success-stories.svg){width="700"}](https://www.jetbrains.com/help/kotlin-multiplatform-dev/case-studies.html)

**要点:** Booking.com、Duolingo、Sony、9GAGによる本番環境での導入事例は、理論上のメリットだけでなく、実世界の証拠に基づいてチームがKotlin Multiplatformを評価するのに役立ちます。

## サンプルプロジェクトを作成して実証する {id="offer-proof-by-creating-a-sample-project"}

理論も重要ですが、最終的には実践に移すことが最も重要です。提案の説得力を高め、マルチプラットフォームモバイルアプリ開発の可能性を示すための1つの選択肢として、ある程度時間を割いて[Kotlin Multiplatformで何かを作成](https://kotlinlang.org/docs/mpp-get-started.html)し、その成果を持ち寄ってチームで議論してみるという方法があります。プロトタイプは、ゼロから作成したテストプロジェクトのようなものでも構いません。アプリケーションに必要な機能が実証できるものを作成しましょう。
[KtorとSQLDelightを使用したマルチプラットフォームアプリの作成 – チュートリアル](multiplatform-ktor-sqldelight.md)が、このプロセスの優れた手引きとなります。

現在のプロジェクトで実験してみることで、より関連性の高い例を作成できる場合もあります。
Kotlinで実装された既存の機能を1つ取り上げてクロスプラットフォーム化することもできますし、既存のプロジェクト内に新しいMultiplatform Moduleを作成し、バックログの優先度が低い機能を選んで共通モジュールに実装してみることもできます。
[AndroidアプリケーションをiOSで動作させる – チュートリアル](multiplatform-integrate-in-existing-app.md)では、サンプルプロジェクトに基づいたステップバイステップのガイドを提供しています。

## チームからのマルチプラットフォーム開発に関する質問に備える {id="prepare-for-questions-about-multiplatform-development-from-your-team"}

どれほど詳細に提案を準備したとしても、チームからは多くの質問が出るはずです。注意深く耳を傾け、根気強くすべてに答えられるように努めましょう。質問の大半は、日常の開発業務でKotlinを見慣れていないiOSチーム側から寄せられることが予想されます。以下に挙げるよくある質問のリストが参考になるでしょう。

### Q: クロスプラットフォーム技術に基づくアプリケーションはApp Storeでリジェクトされる可能性があると聞きました。そのリスクを冒す価値はありますか？ {id="q-i-heard-applications-based-on-cross-platform-technologies-can-be-rejected-from-the-app-store-is-taking-this-risk-worth-it"}

A: Apple Storeには、アプリケーションの公開に関する厳格なガイドラインがあります。制限の1つとして、アプリはアプリの機能や特徴を導入または変更するコードをダウンロード、インストール、または実行してはならないとされています（[App Store Review Guideline 2.5.2](https://developer.apple.com/app-store/review/guidelines/#software-requirements)）。これは一部のクロスプラットフォーム技術には該当しますが、Kotlin Multiplatformには該当しません。共有Kotlinコードは[Kotlin/Native](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)によってネイティブバイナリにコンパイルされ、通常のiOSフレームワークとしてアプリにバンドルされるため、動的なコード実行の機能は提供されません。

### Q: マルチプラットフォームプロジェクトはGradleでビルドされますが、Gradleの学習コストは非常に高いです。これは、プロジェクトの設定を試行錯誤するのに多くの時間を費やさなければならなくなることを意味しますか？ {id="gradle-time-spent"}

A: 実際にはその必要はありません。Kotlinモバイルアプリケーションの構築に関する作業プロセスを編成する方法はさまざまです。まず、Androidエンジニアのみがビルドを担当し、iOSチームはコードを書くだけ、あるいは成果物のアーティファクトを利用するだけにすることもできます。また、Gradleを扱う必要があるタスクに取り組む際には、ワークショップを開催したりペアプログラミングを実践したりすることで、チームのGradleスキルを向上させることも可能です。[マルチプラットフォームプロジェクトのチームワークを編成するさまざまな方法](https://kotlinlang.org/docs/multiplatform/multiplatform-project-configuration.html)を確認し、チームに最も適したものを選択できます。

チームのAndroid側のみが共通コードを扱う場合、iOSエンジニアはKotlinを学ぶ必要さえありません。しかし、チームが全員で共通コードにコントリビュートする次の段階に進む準備ができた場合でも、その移行にはそれほど時間はかかりません。SwiftとKotlinの構文や機能の類似性により、共有Kotlinコードの読み書きを習得するために必要な作業は大幅に軽減されます。Kotlinの構文といくつかのイディオムに慣れるための一連のエクササイズである[Kotlin Koansをご自身で試してみて](https://play.kotlinlang.org/koans/overview)ください。

JetBrainsは、Amperの公式な進化形でありKotlinプロジェクトの統合エントリーポイントである[Kotlin Toolchain](https://kotlinlang.org/docs/multiplatform/kotlin-toolchain.html)を開発中です。これは、プロジェクトの作成、ビルド、実行、テスト、公開を行うための単一の`kotlin`コマンドを提供します。Kotlin Toolchainは現在Alpha版であり活発に開発が進められているため、本番のKotlin Multiplatformプロジェクトを設定する確立された選択肢としては、引き続きGradleが利用されています。

### Q: Kotlin Multiplatformは本番環境で使用できる準備ができていますか？ {id="q-is-kotlin-multiplatform-production-ready"}

A: はい。Kotlin Multiplatformは2023年11月より[Stable（安定版）](https://blog.jetbrains.com/kotlin/2023/11/kotlin-multiplatform-stable/)となっており、スタートアップからグローバル企業に至るまでの組織によって本番環境で使用されています。[Kotlin Multiplatformの導入事例](https://kotlinlang.org/case-studies/)には、Google、Duolingo、McDonald's、Booking.com、Philips、Sony、Cash App、Boltなどの企業が紹介されています。

チームは、選択したビジネスロジックを共有することで[Kotlin Multiplatformを段階的に導入](https://blog.jetbrains.com/kotlin/2026/04/helping-decision-makers-say-yes-to-kmp/)することも、Compose Multiplatformによる共有UIを含め、より広範に使用することもできます。さらに多くの[実際のKotlinおよびCompose Multiplatformのユースケース](https://kotlinlang.org/docs/multiplatform/use-cases-examples.html)をご覧ください。

### Q: iOSエンジニアがKotlin Multiplatformプロジェクトにコントリビュートするには、Kotlinを学ぶ必要がありますか？ {id="q-do-ios-developers-need-to-learn-kotlin-to-contribute-to-a-kotlin-multiplatform-project"}

A: 必ずしもそうではありません。AndroidまたはKotlinエンジニアが共通コードを保守し、iOSエンジニアは生成された共有モジュールを標準的なiOSフレームワークとして利用するようにプロジェクトをセットアップできます。チームが後からiOSエンジニアも共通コードに直接コントリビュートすべきだと判断した場合は、段階的にKotlinを学習できます。KotlinとSwiftには多くの言語概念や構文パターンに共通点があるため、移行は比較的容易です。

### Q: iOSエンジニアはKotlin MultiplatformとともにSwiftUIやUIKitを使い続けることができますか？ {id="q-can-ios-developers-continue-using-swiftui-or-uikit-with-kotlin-multiplatform"}

A: はい。[Kotlin Multiplatformでは、ネイティブiOS UIフレームワークを置き換える必要はありません](kmp-for-ios.topic#myth-adopting-kotlin-multiplatform-means-no-more-swift)。Kotlinでビジネスロジックやデータロジックを共有しながら、iOSインターフェースは完全にSwiftUIまたはUIKitで構築し続けることができます。UIも共有したいチームには、Compose Multiplatformを使用する選択肢もあります。

### Q: iOSエンジニアは共有Kotlinコードの問題をどのようにデバッグしますか？ {id="q-how-do-ios-developers-debug-problems-in-shared-kotlin-code"}

A: [Kotlin Multiplatformのツールは、iOSアプリケーションで使用される共有Kotlinコードのデバッグをサポートしています](kmp-for-ios.topic)。また、チームは共有モジュールの責任をどのように分散させるかも決定する必要があります。すべてのモバイルエンジニアが共有コードにコントリビュートするチームもあれば、最初はKotlinの経験がある開発者に所有権を割り当て、徐々にコントリビューターのグループを拡大していくチームもあります。

### Q: Kotlin Multiplatformを採用するということは、AndroidチームとiOSチームを統合することを意味しますか？ {id="q-does-adopting-kotlin-multiplatform-mean-combining-the-android-and-ios-teams"}

A: 必ずしもそうではありません。Kotlin Multiplatformはいくつかのコラボレーションモデルをサポートしています。プラットフォームチームは独立したままで特定のモジュールを共有することもできますし、開発者が徐々に共通コードの共同所有へと移行していくこともできます。適切なモデルは、既存のチーム構造や、プロジェクトがどれだけのコードを共有する予定であるかによって異なります。

### Q: アプリのビジネスロジックを実装するためのマルチプラットフォームライブラリが十分になく、ネイティブの代替手段を見つける方がはるかに簡単です。なぜKotlin Multiplatformを選ぶべきなのでしょうか？ {id="not-enough-libraries"}

A: Kotlin Multiplatformのエコシステムは活況を呈しており、世界中の多くのKotlin開発者によって育てられています。長年にわたるKMPライブラリの数の急速な増加をご覧ください。

![長年にわたるKotlin Multiplatformライブラリの数](kmp-libraries-over-years.png){width=700}

また、[Kotlin Multiplatformライブラリ](https://klibs.io/)を参照して、ターゲットプラットフォームをサポートし、ユースケースに適合するライブラリを見つけることもできます。

さらに、Kotlin Multiplatformオープンソースコミュニティに参加するiOSエンジニアにとっても絶好の機会です。iOSの経験に対する需要が高く、iOS特有のコントリビューションで認知を得る機会が豊富にあるためです。

チームがマルチプラットフォームモバイル開発を深く掘り下げるほど、より興味深く複雑な質問が出てくるでしょう。答えがわからなくても心配はいりません。Kotlin MultiplatformにはKotlin Slack上に大規模で協力的なコミュニティがあり、専用の[#multiplatform](https://slack-chats.kotlinlang.org/c/multiplatform)チャンネルでは、すでに利用している多くの開発者からサポートを受けることができます。また、チームから最も多く寄せられた質問を[私たちに共有](mailto:kotlin.multiplatform.feedback@kotlinlang.org)していただければ幸いです。この情報は、ドキュメントでどのようなトピックを取り上げる必要があるかを把握するのに役立ちます。

**要点:** iOS開発、Gradle、ツール群、ライブラリ、本番対応状況に関する懸念に早い段階で対処することで、Kotlin Multiplatform導入における共通の障壁を取り除くことができます。

## 適応期間中のチームをサポートする {id="support-your-team-during-the-adaptation-period"}

Kotlin Multiplatformの採用を決定した後、チームがこのテクノロジーを試行錯誤する適応期間に入ります。あなたの役割はまだ終わりではありません！チームメンバーへの継続的なサポートを提供することで、チームがテクノロジーを深く理解し、最初の成果を達成するまでにかかる時間を短縮できます。

この段階でチームをサポートするためのヒントをいくつか紹介します。

* 前の段階で質問された内容を「Kotlin Multiplatform: よくある質問（FAQ）」Wikiページにまとめ、チームと共有する。
* _#kotlin-multiplatform-support_ Slackチャンネルを作成し、そこで最もアクティブなユーザーになる。
* ポップコーンやピザを用意して、Kotlin Multiplatformに関する教育的またはインスピレーションを与える動画を視聴するカジュアルなチームビルディングイベントを開催する。おすすめの動画は以下の通りです。
   * [Getting Started With KMP: Build Apps for iOS and Android With Shared Logic and Native UIs](https://www.youtube.com/live/zE2LIAUisRI?si=V1cn1Pr-0Sjmjzeu) 
   * [Build Apps for iOS, Android, and Desktop With Compose Multiplatform](https://www.youtube.com/live/IGuVIRZzVTk?si=WFI3GelN7UDjfP97) 
   * [iOS Development With Kotlin Multiplatform: Tips and Tricks](https://www.youtube.com/watch?v=eFzy1BRtHps) 
   * [Kotlin Multiplatform for Teams by Kevin Galligan](https://www.youtube.com/watch?v=-tJvCOfJesk)

現実問題として、人々の気持ちや考えを1日や1週間で変えることはおそらくできないでしょう。しかし、忍耐強く同僚のニーズに気を配ることで、間違いなく成果がもたらされます。

JetBrainsチームは、[Kotlin Multiplatformの導入体験に関する皆様のストーリー](mailto:kotlin.multiplatform.feedback@kotlinlang.org)をお待ちしています。

_この記事の作成にご協力いただいた[Touchlabチーム](https://touchlab.co)に感謝いたします。_

## 次のステップ {id="next-steps"}

チームでKotlin Multiplatformを評価する準備ができたら、プロジェクトに最も適したパスを選択してください。

### Kotlin Toolchainを試す {id="try-kotlin-toolchain"}

[Kotlin Toolchain入門ガイド](kotlin-toolchain.md)に従って、最初のKotlin Multiplatformプロジェクトの設定、ビルド、実行を行ってください。

### Kotlin Multiplatformを試す {id="try-kotlin-multiplatform"}

最初のマルチプラットフォームアプリケーションを作成して実行する方法については、[Kotlin Multiplatformの基礎](get-started.topic)を参照してください。

### 既存のプロジェクトにKotlin Multiplatformを追加する {id="add-kotlin-multiplatform-to-an-existing-project"}

適切な機能やビジネスロジックの一部を共有コードに移行することから段階的に始めます。既存のアプリケーションを書き直すことなくKotlin Multiplatformを導入する方法については、[移行と統合のガイド](https://kotlinlang.org/docs/multiplatform/multiplatform-integrate-in-existing-app.html)に従ってください。

### ロジックとUIの両方を共有する {id="share-both-logic-and-ui"}

チームがアプリケーションロジックだけでなくユーザーインターフェースコードも共有したい場合は、[Compose Multiplatform](https://kotlinlang.org/docs/multiplatform/compose-multiplatform.html)をご確認ください。

### Kotlin Multiplatformがチームに適しているかを評価する {id="evaluate-whether-kotlin-multiplatform-is-right-for-your-team"}

チームがまだ導入を検討中の場合は、以下のリソースを参照してください。

* [Kotlin Multiplatformとは？](https://kotlinlang.org/docs/multiplatform/kmp-overview.html)
* [Kotlin Multiplatformを採用してプロジェクトを加速させる10の理由](https://kotlinlang.org/docs/multiplatform/multiplatform-reasons-to-try.html)
* [本番環境におけるKotlinおよびCompose Multiplatform: 実際のユースケース](https://kotlinlang.org/docs/multiplatform/use-cases-examples.html)
* [Kotlin Multiplatformの導入事例](https://kotlinlang.org/case-studies/)

## よくある質問 {id="frequently-asked-questions"}

### Q: 開発チームにKotlin Multiplatformを導入するにはどうすればよいですか？ {id="q-how-do-i-introduce-kotlin-multiplatform-to-my-development-team"}

**A:** まず、Kotlin Multiplatformがプロジェクトのどのような問題を解決できるかを特定することから始めます。コード共有の仕組みを説明し、類似した企業の事例を提示し、より広範な導入を提案する前に小さな概念実証（PoC）でアプローチを検証します。

### Q: チームはどのようにKotlin Multiplatformの導入を開始すべきですか？ {id="q-how-should-a-team-start-adopting-kotlin-multiplatform"}

**A:** ネットワーク処理、データハンドリング、バリデーション、プラットフォーム間で共有されるその他のビジネスロジックなど、既存プロジェクトの小さく明確に定義された部分から始めます。Kotlin Multiplatformは段階的な導入をサポートしているため、最初からアプリケーションを書き直したり、すべてのコードを共有したりする必要はありません。

### Q: 本番環境でKotlin Multiplatformを使用している企業はどこですか？ {id="q-which-companies-use-kotlin-multiplatform-in-production"}

**A:** Kotlin Multiplatformを使用している企業には、Google、Duolingo、McDonald's、Booking.com、Sony、Philips、Cash App、Bolt、9GAGなどがあり、幅広い業界やプロジェクトアーキテクチャにわたっています。その他の例については、[Kotlin Multiplatformの事例紹介](https://kotlinlang.org/case-studies/?type=multiplatform)ページをご覧ください。

### Q: チームがKotlin Multiplatformを試すことを決定した後、どこから始めるべきですか？ {id="q-where-should-i-start-after-my-team-decides-to-try-kotlin-multiplatform"}

**A:** [Kotlin Multiplatformクイックスタート](quickstart.md)から始めるか、小さな概念実証（PoC）アプリケーションを構築してください。既存のAndroidプロジェクトの場合は、[移行チュートリアル](https://kotlinlang.org/docs/multiplatform/multiplatform-integrate-in-existing-app.html)に従って、適切なロジックを段階的に共有モジュールへ移行してください。