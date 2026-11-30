[//]: # (title: 本番環境における Kotlin および Compose Multiplatform: 実世界のユースケース)

<web-summary>実世界のプロジェクトにおいて、本番環境で Kotlin Multiplatform と Compose Multiplatform がどのように使用されているかをご確認ください。具体例とともに実践的なユースケースを探求します。</web-summary>

> 世界中の大小さまざまな企業が Compose Multiplatform とともに Kotlin Multiplatform (KMP) を採用する中、この技術はモダンなクロスプラットフォームアプリケーションを構築・スケールするための信頼できるソリューションとなっています。
> 
{style="note"}

## Kotlin Multiplatform を使用している企業・組織 {id="who-uses-kotlin-multiplatform"}

Kotlin Multiplatform は、Cash App、McDonald’s、Duolingo、Booking.com、Philips、Sony などの企業によって本番環境で使用されています。各チームは、ビジネスロジックの共有、クロスプラットフォーム SDK の構築、あるいはロジックと UI の両方の共有など、ニーズに応じてコードを共有する範囲を選択して活用しています。実際のプロジェクトで各企業がどのように適用しているかについては、[Kotlin Multiplatform 事例集](https://kotlinlang.org/case-studies/)をご覧ください。
既存のアプリへの統合やアプリロジックの共有から、新しいクロスプラットフォームアプリケーションの構築に至るまで、[Kotlin Multiplatform](https://www.jetbrains.com/kotlin-multiplatform/) は多くの企業に選ばれる技術となりました。これらのチームは、KMP がもたらすメリットを活かしてプロダクトの市場投入を加速させ、開発コストを削減しています。

また、Kotlin Multiplatform と Google の Jetpack Compose をベースにした宣言型 UI フレームワークである [Compose Multiplatform](https://www.jetbrains.com/compose-multiplatform/) を採用する企業も増えています。[iOS 向けの安定版（Stable）リリース](https://blog.jetbrains.com/kotlin/2025/05/compose-multiplatform-1-8-0-released-compose-multiplatform-for-ios-is-stable-and-production-ready/)により Compose Multiplatform がラインナップを完成させたことで、KMP はクロスプラットフォームモバイル開発における完全なソリューションとなりました。

採用が広がる中、本記事ではさまざまな業界やチーム体制において Kotlin Multiplatform が本番環境でどのように活用されているかを検証します。

## ビジネスおよびチームのタイプ別 Kotlin Multiplatform ユースケース {id="kotlin-multiplatform-use-cases-by-the-type-of-business-and-team"}

さまざまなチームがプロジェクトの多様なニーズに応えるために Kotlin Multiplatform をどのように適用しているか、いくつかの方法をご紹介します。

### 新規のグリーンフィールドプロジェクトを始めるスタートアップ {id="startups-starting-a-new-greenfield-project"}

スタートアップが次のグリーンフィールドプロジェクトに Kotlin Multiplatform の採用を検討すべき理由とは何でしょうか？

スタートアップは限られたリソースと厳しい締切の中で事業を展開することが多くあります。開発効率と費用対効果を最大化するために、共有コードベースを使用して複数のプラットフォームをターゲットにすることは大きなメリットとなります。特に、市場投入までのスピード（time-to-market）が極めて重要な初期段階のプロダクトや MVP ではなおさらです。

ロジックと UI の両方を共有したい企業にとって、Compose Multiplatform を組み合わせた Kotlin Multiplatform は理想的なソリューションを提供します。共有 UI から開発を始めて迅速なプロトタイピングを実現でき、ネイティブ UI と共有 UI を混在させることも可能です。これにより、Compose Multiplatform を伴う KMP はグリーンフィールドプロジェクトにとって理想的な選択肢となり、スタートアップがスピード、柔軟性、そして高品質なネイティブ体験のバランスを取るのに役立ちます。

**事例:**

* [Instabee](https://www.youtube.com/watch?v=YsQ-2lQYQ8M) は、Android アプリケーションのロジックと UI を Kotlin Multiplatform および Compose Multiplatform に移行しました。Android のコードベースを有効活用することで、同社は短期間で iOS アプリケーションをリリースすることができました。
* [Respawn Pro](https://youtu.be/LB5a2FRrT94?si=vgcJI-XoCrWree3u) は習慣追跡および生産性向上アプリを開発しています。同社の iOS アプリは Compose Multiplatform で構築されており、コードの 96% を Android と共有しています。

> [Kotlin Multiplatform と Flutter](https://www.jetbrains.com/help/kotlin-multiplatform-dev/kotlin-multiplatform-flutter.html) のどちらを選ぶか検討している場合は、両技術の比較概要をぜひご覧ください。
> 
{style="tip"}

### 中小規模のビジネス {id="small-and-medium-sized-businesses"}

Kotlin Multiplatform は、成熟したプロダクトを保守する小規模なモバイルチームをどのように支援できるでしょうか？

中小規模のビジネスでは、成熟した機能豊富なプロダクトを保守しながらも、チーム規模がコンパクトであることがよくあります。Kotlin Multiplatform を使用することで、ユーザーが期待するネイティブのルック＆フィール（look-and-feel）を維持しながら、コアロジックを共有できます。既存のコードベースを活用することで、これらのチームはユーザー体験を損なうことなく開発を加速できます。

また、KMP はクロスプラットフォーム機能を段階的に導入する柔軟なアプローチをサポートしています。これにより、既存のアプリを進化させたり新機能をローンチしたりするチームにとって特に効果的であり、開発期間の短縮、オーバーヘッドの削減、そして必要に応じたプラットフォーム固有のカスタマイズの維持を支援します。

**事例:**

* [Down Dog](https://kotlinlang.org/lp/multiplatform/case-studies/down-dog/?_gl=1*xdrptd*_gcl_au*ODIxNDk5NDA4LjE3MjEwNDg0OTY.*_ga*MTY1Nzk3NDc4MC4xNzA1NDc1NDcw*_ga_9J976DJZ68*MTcyNzg1MTIzNS4yMzcuMS4xNzI3ODUxNDM0LjU2LjAuMA..) は、スタジオのようなヨガ体験をモバイルデバイスにもたらすアプリに「最大限の Kotlin 共有（maximum shared Kotlin）」戦略を採用しています。同社は Kotlin Multiplatform を使用して、クライアントとサーバー間でさまざまなヘルパーを共有し、さらにクライアントコードの大部分も共有しています。チームはビューのみをネイティブに保つことで、アプリの開発スピードを大幅に向上させることに成功しました。
* [Doist](https://www.youtube.com/watch?v=z-o9MqN86eE) は、受賞歴のある ToDo リストアプリ「Todoist」で Kotlin Multiplatform を活用しました。チームは一貫した動作を保証し開発を効率化するために、Android と iOS の間で主要なロジックを共有しました。同社は社内ライブラリから始めて、段階的に KMP を導入しました。

### デバイス間で一貫したアプリケーションの動作を必要とする大企業 {id="enterprises-that-need-consistent-behavior-across-devices-for-their-applications"}

大企業は、既存の大規模なアプリケーションを書き直すことなく Kotlin Multiplatform を導入できるでしょうか？

大規模なアプリケーションは通常、広範なコードベースを持ち、常に新しい機能が追加されており、すべてのプラットフォームで同じように動作しなければならない複雑なビジネスロジックを抱えています。Kotlin Multiplatform は段階的な統合を提供し、チームが少しずつ採用できるようにします。また、開発者は既存の Kotlin スキルを再利用できるため、KMP の使用によって新たな技術スタックを導入する手間も省けます。

**事例:** [Duolingo](https://youtu.be/RJtiFt5pbfs)、[Booking.com](https://medium.com/booking-com-development/kotlin-multiplatform-in-production-two-real-world-use-cases-from-booking-com-46ffe13a773d)、[Sony](https://kotlinlang.org/case-studies/#sony)、[Bilibili](https://kotlinlang.org/case-studies/#bilibili)、[Forbes](https://www.forbes.com/sites/forbes-engineering/2023/11/13/forbes-mobile-app-shifts-to-kotlin-multiplatform/)、[McDonald's](https://medium.com/mcdonalds-technical-blog/mobile-multiplatform-development-at-mcdonalds-3b72c8d44ebc)、[Google Docs](https://www.youtube.com/watch?v=5lkZj4v4-ks)、[Philips](https://www.youtube.com/watch?v=hZPL8QqiLi8)、[VMware](https://medium.com/vmware-end-user-computing/adopting-a-cross-platform-strategy-for-mobile-apps-59495ffa23b0)、[Cash App](https://kotlinlang.org/lp/multiplatform/case-studies/cash-app)、[Wonder by Baidu](https://kotlinlang.org/lp/multiplatform/case-studies/baidu)。

> 「決済機能での初期テストが成功した後、McDonald's アプリケーション全体へと Kotlin Multiplatform を拡大しました。」
>
> — **Varsha Singh**、Umain の McDonald's アプリ担当プロジェクトマネージャー  
> [McDonald's のストーリーを読む](https://kotlinlang.org/case-studies/#mcdonalds-umain)

> 「Duolingo にとってエキサイティングな傾向の 1 つは、社内で Kotlin Multiplatform を使えば使うほど、リリースのスピードが上がっていると実感できることです。」
>
> — **John Rodriguez**、Duolingo クライアントプラットフォームチーム  
> [Duolingo のストーリー動画を見る](https://youtu.be/RJtiFt5pbfs)

[![KMP の成功事例から学ぶ](kmp-success-stories.svg){width="700"}{style="block"}](https://kotlinlang.org/case-studies/?type=multiplatform)

### エージェンシー（受託開発会社・コンサルティング企業） {id="agencies"}

多様なクライアントと仕事をするエージェンシーやコンサルティング会社は、幅広いプラットフォーム要件やビジネス目標に対応する必要があります。厳しい納期と限られたエンジニアリングチームで複数のプロジェクトを管理するチームにとって、Kotlin Multiplatform によるコード再利用性は特に価値があります。KMP を採用することで、エージェンシーは納品を加速し、プラットフォーム間で一貫したアプリの動作を維持できます。

**事例:**

* [Touchlab](https://touchlab.co/) は、Kotlin Multiplatform を用いたクロスプラットフォーム開発とアドバイザリー業務を専門としています。Touchlab はまた、Kotlin から公開される Swift API を強化する [SKIE](https://github.com/touchlab/SKIE) や、[Xcode 向け Kotlin プラグイン](https://github.com/touchlab/xcode-kotlin)など、iOS 開発体験を向上させるツールも開発しています。
* [IceRock](https://icerockdev.com/) は、クライアント向けのアプリ開発に Kotlin Multiplatform を使用しているアウトソーシング企業です。同社のアプリポートフォリオはさまざまなビジネス要件に対応しており、Kotlin Multiplatform の開発プロセスを強化するオープンソースの Kotlin Multiplatform ライブラリの大規模なコレクションによって補完されています。
* エンドツーエンドのデジタルプロダクトチームである [Mirego](https://kotlinlang.org/lp/multiplatform/case-studies/mirego/) は、Kotlin Multiplatform を使用して Web、iOS、tvOS、Android、Amazon Fire TV 上で同一のビジネスロジックを実行しています。KMP により、各プラットフォームの強みを最大限に引き出しながら、開発を効率化できています。

### 新しい市場へ拡大する企業 {id="companies-expanding-to-new-markets"}

一部の企業は、これまでターゲットにしていなかったプラットフォームでアプリをローンチして新しい市場に参入したいと考えています（例: iOS のみから Android も含めるように拡張する、またはその逆）。

KMP は、Android 上でネイティブのパフォーマンスと UI の柔軟性を維持しながら、既存の iOS コードや開発プラクティスを活用するのに役立ちます。プラットフォーム固有のユーザー体験を維持しつつ、既存の知識やコードを活用したい場合、KMP は理想的な長期的ソリューションとなり得ます。

**事例:** [Instabee](https://www.youtube.com/watch?v=YsQ-2lQYQ8M) は、Kotlin Multiplatform と Compose Multiplatform を使用して Android アプリのロジックと UI を移行しました。これにより、既存の Android コードベースの多くを再利用して、迅速に iOS 市場に参入することができました。

### ソフトウェア開発キット（SDK）を開発するチーム {id="teams-developing-software-development-kits-sdk"}

Kotlin Multiplatform を使用して、Android と iOS の両方に対応した SDK を構築できますか？

共有された Kotlin コードは、プラットフォーム固有のバイナリ（Android 用の JVM、iOS 用のネイティブ）にコンパイルされ、あらゆるプロジェクトにシームレスに統合されます。プラットフォーム固有の API を制限なく利用できる柔軟性を提供すると同時に、ネイティブ UI とクロスプラットフォーム UI の選択肢も提供します。これらの機能により、Kotlin Multiplatform はモバイル SDK の開発において優れた選択肢となります。利用者の視点からは、Kotlin Multiplatform SDK は通常のプラットフォーム固有の依存関係とまったく同様に機能しつつ、コード共有のメリットを享受できます。

**事例:** [Philips](https://www.youtube.com/watch?v=hZPL8QqiLi8) は、HealthSuite Digital Platform モバイル SDK で Kotlin Multiplatform を使用しており、新機能のより迅速な開発と、Android および iOS 開発者間のコラボレーションの向上を実現しています。

> 「すべてのビジネスロジックを共有コードに統合したことで、一度開発すればより多くの場所へデプロイできるようになりました。」
>
> — **Jeroen Brosens**、Philips ソフトウェアアーキテクト  
> [Philips のストーリーを探る](https://www.youtube.com/watch?v=hZPL8QqiLi8)
## 業界別の Kotlin Multiplatform ユースケース {id="kotlin-multiplatform-use-cases-by-industry"}

Kotlin Multiplatform の汎用性の高さは、本番環境で採用されている業界の幅広さからも明らかです。フィンテックから教育まで、Compose Multiplatform を伴う KMP は多種多様なアプリケーションで採用されています。以下に業界別の具体例をいくつか挙げます。

### 金融テクノロジー（Fintech） {id="financial-technology"}

なぜ Kotlin Multiplatform はフィンテックアプリケーションに有用なのでしょうか？

フィンテックアプリケーションには、多くの場合、複雑なビジネスロジック、セキュアなワークフロー、厳格なコンプライアンス要件が伴い、これらすべてをプラットフォーム間で一貫して実装する必要があります。Kotlin Multiplatform は、このコアロジックを 1 つのコードベースに統合し、プラットフォーム固有の不整合が生じるリスクを軽減します。これにより、ウォレットや決済などのアプリで不可欠となる、iOS と Android 間のより迅速な機能同等性（feature parity）の確保を実現します。

**事例:** [Cash App](https://kotlinlang.org/lp/multiplatform/case-studies/cash-app)、[Bitkey by Block](https://engineering.block.xyz/blog/how-bitkey-uses-cross-platform-development)、[Worldline](https://blog.worldline.tech/2022/01/26/kotlin_multiplatform.html)。

> 「私たちは Kotlin Multiplatform が提唱する『ビジネスロジックの共有、ネイティブ UI』というアイデアがとても気に入りました。」
>
> — **Alec Strong**、Cash App モバイル開発者  
> [Cash App の事例を読む](https://kotlinlang.org/case-studies/cash-app/)
### メディア・出版 {id="media-and-publishing"}

メディアやコンテンツ主導型のアプリは、迅速な機能展開、一貫したユーザー体験、そして各プラットフォーム向けに UI をカスタマイズできる柔軟性に依存しています。Kotlin Multiplatform により、チームはネイティブ UI に対する完全な制御を維持しながら、コンテンツフィードや発見セクションのコアロジックを共有できます。これにより、開発が加速し、コストのかかる重複作業が削減され、プラットフォーム間の一貫性が確保されます。

**事例:** [Forbes](https://www.forbes.com/sites/forbes-engineering/2023/11/13/forbes-mobile-app-shifts-to-kotlin-multiplatform/)、[9GAG](https://raymondctc.medium.com/adopting-kotlin-multiplatform-mobile-kmm-on-9gag-app-dfe526d9ce04)、[Kuaishou](https://medium.com/@xiang.j9501/case-studies-kuaiying-kotlin-multiplatform-mobile-268e325f8610)

### プロジェクト管理・生産性向上ツール {id="project-management-and-productivity"}

カレンダーの共有からリアルタイムのコラボレーションまで、生産性向上アプリにはすべてのプラットフォームで同一に動作しなければならない機能豊富な要件が求められます。Kotlin Multiplatform は、チームがこの複雑さを 1 つの共有コードベースに集約し、すべてのデバイスで一貫した機能と動作を保証できるように支援します。この柔軟性により、チームはアップデートをより迅速にリリースし、プラットフォーム間で統一されたユーザー体験を維持できます。

**事例:** [Wrike](https://www.youtube.com/watch?v=jhBmom8z3Qg)、[VMware](https://medium.com/vmware-end-user-computing/adopting-a-cross-platform-strategy-for-mobile-apps-59495ffa23b0)

### 交通・モビリティ {id="transportation-and-mobility"}

配車、デリバリー、モビリティの各プラットフォームは、ドライバー向け、利用者向け、加盟店向けの各アプリで共通機能を共有することで、Kotlin Multiplatform の恩恵を受けています。リアルタイム追跡、ルート最適化、アプリ内チャットなどのサービス用コアロジックを一度記述すれば、Android と iOS の両方で使用でき、すべてのユーザーに対して一貫した動作を保証できます。

**事例:** [Bolt](https://medium.com/vmware-end-user-computing/adopting-a-cross-platform-strategy-for-mobile-apps-59495ffa23b0)、[Feres](https://kotlinlang.org/case-studies/#case-study-feres)

### 教育テクノロジー（EdTech） {id="educational-technology"}
教育アプリケーションは、プラットフォーム間で学習動作の一貫性をどのように維持できるでしょうか？

教育アプリは、特に大規模かつ分散したユーザーをサポートする場合、モバイルと Web の両方でシームレスかつ一貫した学習体験を提供する必要があります。Kotlin Multiplatform を使用して学習アルゴリズムやクイズなどのビジネスロジックを一元化することで、教育アプリはあらゆるデバイスで均一な学習体験を提供できます。このコード共有はパフォーマンスと一貫性を大幅に向上させることができます。たとえば Quizlet は、共有コードを JavaScript から Kotlin に移行したことで、Android と iOS の両方のアプリで顕著な速度向上を実現しました。

**事例:** [Duolingo](https://youtu.be/RJtiFt5pbfs?si=mFpiN9SNs8m-jpFL)、[Quizlet](https://quizlet.com/blog/shared-code-kotlin-multiplatform)、[Chalk](https://kotlinlang.org/lp/multiplatform/case-studies/chalk/?_gl=1*1wxmdrv*_gcl_au*MTE5NzY3MzgyLjE3NDk3MDk0NjI.*FPAU*MTE5NzY3MzgyLjE3NDk3MDk0NjI.*_ga*MTM4NjAyOTM0NS4xNzM2ODUwMzA5*_ga_9J976DJZ68*czE3NTEwMjI5ODAkbzYwJGcxJHQxNzUxMDIzMTU2JGo1OCRsMCRoMA..)、[Memrise](https://engineering.memrise.com/kotlin-multiplatform-memrise-3764b5a4a0db)、[Physics Wallah](https://kotlinlang.org/case-studies/#case-study-physics-wallah)

### E コマース {id="e-commerce"}

クロスプラットフォームのショッピング体験を構築するには、共有ビジネスロジックと、決済、カメラアクセス、マップといったネイティブ機能とのバランスを取る必要があります。Compose Multiplatform を組み合わせた Kotlin Multiplatform を使用すると、チームは必要に応じてプラットフォーム固有のコンポーネントを使用しながら、ビジネスロジックと UI の両方をプラットフォーム間で共有できます。このハイブリッドアプローチにより、開発期間の短縮、一貫したユーザー体験、そして重要なネイティブ機能を統合するための柔軟性が保証されます。

**事例:** [Balary Market](https://kotlinlang.org/case-studies/#case-study-balary)、[Markaz](https://kotlinlang.org/case-studies/#case-study-markaz)

### ソーシャルネットワーキング・コミュニティ {id="social-networking-and-community"}

ソーシャルプラットフォームでは、コミュニティのアクティビティを維持し、デバイス間で接続し続けるために、タイムリーな機能提供と一貫したインタラクションが不可欠です。主要なインタラクションロジックには、メッセージング、通知、スケジューリングなどが含まれます。たとえば、ユーザーが地域のグループ、イベント、アクティビティを見つけられるサービスである Meetup は、KMP のおかげで新機能を同時にリリースできるようになりました。

**事例:** [Meetup](https://youtu.be/GtJBS7B3eyM?si=lNX3KMhSTCICFPxv)

### ヘルス＆ウェルネス {id="health-and-wellness"}

ヨガセッションのガイドであれ、デバイス間での健康データの同期であれ、ウェルネスアプリは応答性と信頼性の高いクロスプラットフォーム動作の両方に依存しています。これらのアプリでは、完全なネイティブ UI や、センサー、通知、ヘルスケア API などのプラットフォーム固有の連携を維持しながら、ワークアウトのロジックやデータ処理などのコア機能を共有する必要がしばしばあります。

**事例:** [Respawn Pro](https://youtu.be/LB5a2FRrT94?si=vgcJI-XoCrWree3u)、[Fast&amp;Fit](https://kotlinlang.org/case-studies/#case-study-fast-and-fit)、[Philips](https://www.youtube.com/watch?v=hZPL8QqiLi8)、[Down Dog](https://kotlinlang.org/lp/multiplatform/case-studies/down-dog)

### 郵便サービス {id="postal-services"}

一般的なユースケースではないかもしれませんが、Kotlin Multiplatform は創業 377 年の国立郵便事業者にも採用されています。ノルウェーの Posten Bring は、KMP を使用して数十のフロントエンドおよびバックエンドシステムにわたる複雑なビジネスロジックを統合し、ワークフローを合理化して新サービスのロールアウトに必要な期間を数か月から数日へと大幅に短縮しました。

**事例:** [Posten Bring](https://2024.javazone.no/program/a1d9aeac-ffc3-4b1d-ba08-a0568f415a02)

これらの例は、Kotlin Multiplatform がほぼすべての業界やアプリの種類で活用できることを示しています。フィンテックアプリ、モビリティソリューション、教育プラットフォームなどを構築する場合でも、Kotlin Multiplatform を使用すれば、ネイティブの体験を損なうことなく、プロジェクトにとって合理的な範囲でコードを柔軟に共有できます。また、本番環境でこの技術を使用している他の多くの企業を紹介している [KMP 事例集](https://kotlinlang.org/case-studies/?type=multiplatform)の広範なリストもご覧いただけます。

## よくある質問（FAQ） {id="frequently-asked-questions"}

### Kotlin Multiplatform は本番環境で何のために使用されていますか？ {id="what-is-kotlin-multiplatform-used-for-in-production"}

Kotlin Multiplatform は、Android、iOS、デスクトップ、Web プラットフォーム間でビジネスロジック、UI、コア機能を共有するために使用されます。フィンテック、教育、メディア、E コマースなどの業界の企業が、開発コストの削減と機能提供の迅速化のために採用しています。

### Kotlin Multiplatform はスタートアップに適していますか？ {id="is-kotlin-multiplatform-suitable-for-startups"}

はい。Kotlin Multiplatform により、スタートアップは共有コードベースから複数のプラットフォームをターゲットにできるため、市場投入までのスピードが極めて重要な MVP にとって特に価値があります。また、Kotlin Multiplatform と Compose Multiplatform を組み合わせることで UI の共有が可能になり、より迅速なプロトタイピングが実現します。

### 大企業は Kotlin Multiplatform を段階的に導入できますか？ {id="can-large-enterprises-adopt-kotlin-multiplatform-incrementally"}

はい。Kotlin Multiplatform は段階的な統合をサポートしています。チームは、既存のネイティブコードや UI を維持したまま、ビジネスロジック、ネットワーキング、データなどの単一レイヤーの共有から始めることができます。その後、アプリケーション全体を書き直すことなく、時間の経過とともに共有コードの量を拡大していくことができます。

Duolingo、Booking.com、Sony などの企業は、Kotlin Multiplatform を大規模で複雑なアプリケーションに問題なく統合しています。

### Kotlin Multiplatform を使用して SDK を構築できますか？ {id="can-kotlin-multiplatform-be-used-to-build-sdks"}

はい。共有された Kotlin コードはプラットフォーム固有のバイナリにコンパイルされ、各プラットフォーム上でネイティブの依存関係として統合されます。たとえば Philips は、HealthSuite Digital Platform モバイル SDK の開発に Kotlin Multiplatform を使用しています。

### Kotlin Multiplatform ではすべてのコードをプラットフォーム間で共有する必要がありますか？ {id="does-kotlin-multiplatform-require-sharing-all-code-across-platforms"}

いいえ。Kotlin Multiplatform では、コアビジネスロジックから UI 全体に至るまで、コードをどれだけ共有するかをチームが決定できます。また、プロジェクトの要件に基づいて、共有 UI とネイティブ UI を組み合わせることも可能です。

### Compose Multiplatform とは何ですか？また、Kotlin Multiplatform とどのように関係していますか？ {id="what-is-compose-multiplatform-and-how-does-it-relate-to-kotlin-multiplatform"}

Compose Multiplatform は、Kotlin Multiplatform を基盤とし、Google の Jetpack Compose をベースにした宣言型 UI フレームワークです。Android、iOS、デスクトップ、Web プラットフォーム間で UI コードを共有できるようにします。2025 年に iOS サポートが安定版（Stable）となり、Compose Multiplatform を伴う Kotlin Multiplatform はクロスプラットフォームモバイル開発のための完全なソリューションとなりました。

### エージェンシー（受託開発会社）は複数のクライアントプロジェクトにわたって Kotlin Multiplatform を使用できますか？ {id="can-agencies-use-kotlin-multiplatform-across-multiple-client-projects"}

はい。エージェンシーは、厳しい納期の中で作業しながら、プロジェクト間で Kotlin Multiplatform のコードを再利用できます。Touchlab、IceRock、Mirego などの企業は Kotlin Multiplatform 開発を専門としており、多様なクライアント案件でそれを活用しています。