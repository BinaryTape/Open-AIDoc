<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd"
       id="programming-languages-cross-platform"
       title="クロスプラットフォームアプリケーション開発で人気のプログラミング言語">
<title>
    クロスプラットフォームアプリケーション開発で人気のプログラミング言語
</title>
<web-summary>クロスプラットフォーム開発に向けた言語選定の重要な考慮事項、人気テクノロジーの比較、実際の導入事例について解説します。
</web-summary>
<tldr>
    <p>チームのスキル、ターゲットプラットフォーム、UI要件、パフォーマンスのニーズに基づいて言語とフレームワークを選択してください：</p>
    <p><b>Kotlin:</b> アプリケーションロジックを共有し、Compose Multiplatform を使用してプラットフォーム間でUIも共有したい Kotlin エコシステムのチーム向け。</p>
    <p><b>JavaScript:</b> React Native や Ionic を使用してモバイル開発へと領域を広げたい、Webファーストのチーム向け。</p>
    <p><b>Dart:</b> Flutter を使用して、完全に共有され一貫してレンダリングされるUIを構築したいチーム向け。</p>
    <p><b>C#:</b> .NET MAUI を使用してエンタープライズ向けのデスクトップおよびモバイルアプリケーションを構築する、Microsoft および .NET チーム向け。</p>
    <p><b>C++:</b> パフォーマンスが極めて重要なアプリケーション、組み込みシステム、および複雑なレンダリング要件を持つデスクトップソフトウェア向け。</p>
</tldr>
<p>最近、<a href="cross-platform-mobile-development.topic">クロスプラットフォーム開発</a>（cross-platform development）という言葉を目にする機会が増えているのではないでしょうか。実際、ソフトウェア開発の世界においてクロスプラットフォームプログラミングの人気はますます高まっています。特にモバイルアプリの分野で顕著ですが、その用途はモバイルにとどまりません。企業が複数のデバイスやOSにまたがってより幅広いユーザー層にリーチしようとする中、開発者はプラットフォームの障壁を取り払う汎用性の高い言語やフレームワークに目を向けています。</p>
<p>クロスプラットフォーム開発を始めるにあたってどのプログラミング言語が最適か迷っているなら、本概要記事がインサイトや実際のユースケースを交えて適切な方向性を見出す手助けとなるはずです。</p>
<chapter title="クロスプラットフォーム開発を理解する" id="understanding-cross-platform-development">
    <p>クロスプラットフォームアプリケーション開発とは、iOS、Android、Windows、macOS、Webブラウザなど、複数のプラットフォームで動作するソフトウェアを単一のコードベースから作成する開発手法を指します。このアプローチは、特にモバイルアプリ需要の高まりを背景に、近年大きな人気を集めています。モバイルエンジニアは、プラットフォームごとに個別のアプリケーションを開発する代わりに、iOS と Android の間でソースコードの一部またはすべてを共有できます。</p>
    <p><a href="native-and-cross-platform.topic">ネイティブ開発とクロスプラットフォーム開発のメリットと制限事項</a>、およびこれら2つのアプローチの選び方について詳しく解説した専用ガイドも用意されています。クロスプラットフォーム開発の主なメリットは以下のとおりです：</p>
    <list type="decimal">
        <li>
            <p>
                <control>費用対効果（コスト効率）。</control>
                プラットフォームごとに個別のアプリを構築することは、時間とリソースの両面でコストがかかる可能性があります。クロスプラットフォーム開発では、一度コードを書けば複数のプラットフォームにデプロイできるため、開発コストを削減できます。
            </p>
        </li>
        <li>
            <p>
                <control>開発の迅速化。</control>
                単一のコードベースを作成・保守するだけで済むようになるため、開発プロセスを加速させることができます。
            </p>
        </li>
        <li>
            <p>
                <control>効率的かつ柔軟なコード共有。</control>
                最新のクロスプラットフォーム技術により、開発者はネイティブプログラミングの利点を維持しながら、複数のプラットフォーム間でコードを再利用できます。
            </p>
        </li>
        <li>
            <p>
                <control>プラットフォーム間での一貫したユーザー体験。</control>
                クロスプラットフォーム開発により、計算処理やワークフローなどの主要な動作で、必要に応じて異なるプラットフォーム間でも同じ結果が得られるようになります。これにより一貫性が維持され、デバイスやオペレーティングシステムに関係なく、ユーザーに同じ体験を提供できます。
            </p>
        </li>
    </list>
    <p>この記事では、クロスプラットフォーム開発で最も人気のあるプログラミング言語のいくつかを取り上げます。</p>
</chapter>
<chapter title="人気のクロスプラットフォームプログラミング言語、フレームワーク、テクノロジー"
         id="popular-cross-platform-programming-languages-frameworks-and-technologies">
    <p>この記事では、クロスプラットフォーム開発に適した実績のあるプログラミング言語に焦点を当てます。さまざまな目的に応じた多数の言語が存在しますが、本セクションでは、関連する統計やそれらをサポートするフレームワークとともに、クロスプラットフォーム開発で最も人気のあるプログラミング言語の概要を紹介します。</p>
    <p>
        <control>概要と人気度</control>
    </p>
    <table style="header-row">
        <tr>
            <td>言語</td>
            <td>初版登場年</td>
            <td>人気度（<a href="https://survey.stackoverflow.co/2025/technology/">Stack
                Overflow, 2025</a>）</td>
            <td>人気度（<a href="https://devecosystem-2025.jetbrains.com/">DevEco
                Report 2025</a>）</td>
        </tr>
        <tr>
            <td>JavaScript</td>
            <td>1995</td>
            <td>#1 (66%)</td>
            <td>#1 (61%)</td>
        </tr>
        <tr>
            <td>Dart</td>
            <td>2011</td>
            <td>#19 (5.9%)</td>
            <td>#16 (8%)</td>
        </tr>
        <tr>
            <td>Kotlin</td>
            <td>2011</td>
            <td>#15 (10.08%)</td>
            <td>#12 (18%)</td>
        </tr>
        <tr>
            <td>C#</td>
            <td>2000</td>
            <td>#8 (27.8%)</td>
            <td>#9 (21%)</td>
        </tr>
        <tr>
            <td>C++</td>
            <td>1985</td>
            <td>#9 (23.5%)</td>
            <td>#8 (25%)</td>
        </tr>
    </table>
    <p>
        <control>エコシステムとテクノロジー</control>
    </p>
    <table style="header-row">
        <tr>
            <td>言語</td>
            <td>エコシステム／ツール</td>
            <td>テクノロジー／フレームワーク</td>
        </tr>
        <tr>
            <td>JavaScript</td>
            <td>豊かなエコシステム、多数のライブラリ、活発なコミュニティ</td>
            <td>React Native、Ionic</td>
        </tr>
        <tr>
            <td>Dart</td>
            <td>成長中のエコシステム、Google によるサポート</td>
            <td>Flutter</td>
        </tr>
        <tr>
            <td>Kotlin</td>
            <td>拡大中のエコシステム、JetBrains による強力なサポート</td>
            <td>Kotlin Multiplatform</td>
        </tr>
        <tr>
            <td>C#</td>
            <td>Microsoft による強力なサポート、大規模なエコシステム</td>
            <td>.NET MAUI</td>
        </tr>
        <tr>
            <td>C++</td>
            <td>成熟したエコシステム、サードパーティ製ライブラリは比較的少なめ</td>
            <td>Qt</td>
        </tr>
    </table>
    <p>
        <control>JavaScript</control>
    </p>
    <p>JavaScript は、開発者が Web ページに複雑な機能を追加できるようにする広く使われているプログラミング言語です。React Native や Ionic といったフレームワークの登場により、クロスプラットフォームアプリ開発においても人気の選択肢となりました。JetBrains が実施した最新の<a href="https://devecosystem-2025.jetbrains.com/">Developer Ecosystem Survey（開発者エコシステムアンケート）</a>によると、開発者の 61% が JavaScript を使用しており、最も人気のあるプログラミング言語となっています。</p>
    <p>
        <control>Dart</control>
    </p>
    <p>Dart は、Google が 2011 年に発表したオブジェクト指向のクラスベースのプログラミング言語です。Dart は、単一のコードベースからマルチプラットフォームアプリケーションを構築するために Google が作成したオープンソースフレームワークである Flutter の基盤となっています。Dart は Flutter アプリを動かす言語とランタイムを提供します。</p>
    <p>
        <control>Kotlin</control>
    </p>
    <p>Kotlin は、JetBrains が開発したモダンで成熟したマルチプラットフォームプログラミング言語です。<a
            href="https://github.blog/news-insights/octoverse/octoverse-2024/#the-most-popular-programming-languages">Octoverse
        レポート</a>によると、2024 年に 5 番目に急速な成長を遂げた言語でした。簡潔で安全、Java やその他の言語との相互運用性があり、Google が Android アプリ開発に推奨する推奨言語でもあります。</p>
    <p><a href="https://www.jetbrains.com/kotlin-multiplatform/">Kotlin Multiplatform (KMP)</a> は、ネイティブプログラミングのメリットを維持したまま、さまざまなプラットフォーム向けのアプリケーションを作成し、それらの間で Kotlin コードを再利用できるようにする JetBrains のテクノロジーです。さらに、JetBrains は KMP と Jetpack Compose をベースにした、複数のプラットフォーム間で UI を共有するための宣言型フレームワークである Compose Multiplatform も提供しています。2024 年 5 月、Google は Android と iOS の間でビジネスロジックを共有するための <a
                href="https://android-developers.googleblog.com/2024/05/android-support-for-kotlin-multiplatform-to-share-business-logic-across-mobile-web-server-desktop.html">Kotlin Multiplatform に対する公式サポート</a>を発表しました。</p>
    <p><a href="https://www.jetbrains.com/kotlin-multiplatform/"><img src="discover-kmp.svg"
                                                                      alt="Kotlin Multiplatform を探索する"
                                                                      width="500" style="block"/></a></p>
    <p>
        <control>C#</control>
    </p>
    <p>C# は、Microsoft が開発したクロスプラットフォームの汎用プログラミング言語です。C# は .NET Framework において最も人気のある言語です。.NET MAUI は、Android、iOS、Mac、Windows 向けの単一の C# コードベースから、ネイティブでクロスプラットフォームなデスクトップおよびモバイルアプリを構築するためのフレームワークです。</p>
    <p>
        <control>C++</control>
    </p>
    <p>C++ は、C 言語の拡張として 1985 年に初めてリリースされた汎用プログラミング言語です。Qt は、モジュール化された C++ ライブラリクラス群を含み、アプリケーション開発向けの一連の API を提供するクロスプラットフォームソフトウェア開発フレームワークです。</p>
</chapter>
<chapter title="クロスプラットフォームプログラミング言語の選定における重要な要素"
         id="key-factors-in-selecting-a-cross-platform-programming-language">
    <p>現在利用可能なあらゆる言語、テクノロジー、ツールが存在する中で、特にクロスプラットフォーム開発の世界に足を踏み入れたばかりの場合、適切なものを選択するのは圧倒されるほど困難に思えるかもしれません。多様なクロスプラットフォームテクノロジーにはそれぞれ固有のメリット・デメリットがありますが、最終的には構築したいソフトウェアの目標と要件に帰着します。</p>
    <p>プロジェクトの言語やフレームワークを選択する際は、いくつかの重要な要素を念頭に置く必要があります。これらには、アプリケーションの種類、パフォーマンスや UX の要件、関連するツール群、および以下で詳しく説明するさまざまな考慮事項が含まれます。</p>
    <p>
        <control>1. アプリケーションの種類</control>
    </p>
    <p>プログラミング言語やフレームワークによって、Windows、macOS、Linux、iOS、Android、Webブラウザといった各プラットフォームでのサポート状況は異なります。特定のプラットフォームやプロジェクトにより適した言語が自然と決まってきます。</p>
    <p>
        <control>2. パフォーマンスと UX 要件</control>
    </p>
    <p>特定の種類のアプリケーションには明確なパフォーマンス要件やユーザー体験（UX）要件があり、これらは処理速度、応答性、メモリ使用量、CPU/GPU 消費量などのさまざまな基準で測定できます。将来のアプリケーションが満たすべき機能と、上記の基準における目標パラメータを考慮してください。</p>
    <tip>
        <p>たとえば、グラフィック処理が多用されるゲームアプリでは、GPU を効率的に活用できる言語が有利になる場合があります。一方、ビジネスアプリでは、データベース統合やネットワーク通信の容易さが優先される場合があります。</p>
    </tip>
    <p>
        <control>3. 既存のスキルセットと学習曲線</control>
    </p>
    <p>次のプロジェクトに向けてテクノロジーを選定する際、開発チームはこれまでの経験を考慮する必要があります。新しい言語やツールの導入にはトレーニングのための時間が必要であり、プロジェクトの遅延につながることもあります。学習曲線が急であればあるほど、チームが習熟するまでに時間がかかります。</p>
    <tip>
        <p>たとえば、チームが JavaScript の熟練開発者で構成されており、新しいテクノロジーを習得するリソースが不足している場合は、React Native のように JavaScript を活用するフレームワークを選択することが有益な場合があります。</p>
    </tip>
    <p>
        <control>4. 既存のユースケース</control>
    </p>
    <p>考慮すべきもう1つの重要な要素は、そのテクノロジーの実世界での採用実績です。特定のクロスプラットフォーム言語やフレームワークを正常に導入した企業のケーススタディを確認することで、それらのテクノロジーが本番環境でどのように機能するかについての貴重なインサイトが得られます。これにより、特定のテクノロジーがプロジェクトの目標に適しているかどうかを評価できます。Kotlin Multiplatform を活用してさまざまなプラットフォーム向けの本番対応アプリケーションを開発している企業の<a
                href="https://kotlinlang.org/case-studies/?type=multiplatform">導入事例</a>をご覧ください。</p>
    <p>たとえば、<a href="https://kotlinlang.org/case-studies/#mcdonalds-umain">マクドナルドのアプリを手掛ける Umain チーム</a>は、iOS と Android 間で共有の Kotlin コードベースを使用し、より統一されたモバイル開発アプローチへと移行しました。<a
                href="https://blog.jetbrains.com/kotlin/2021/01/philips-case-study-building-connectivity-platform-with-kotlin-multiplatform/">Philips は KMP を適用</a>してコネクテッドデバイス向けのクロスプラットフォーム SDK を実現し、Android と iOS の間で一貫した機能を提供しています。また、<a href="https://kotlinlang.org/case-studies/#9gag">9GAG などのメディアプラットフォームでは、アプリ間でコアコンテンツとデータロジックを共有するために KMP を使用</a>し、機能パリティ（機能の一致）と反復サイクルの高速化を確保しています。</p>
    <p><a href="https://kotlinlang.org/case-studies/?type=multiplatform"><img src="kmp-use-cases-1.svg"
                                                                              alt="Kotlin Multiplatform の実際のユースケースを見る"
                                                                              width="500" style="block"/></a></p>
    <p>
        <control>5. 言語のエコシステム</control>
    </p>
    <p>言語のエコシステムの成熟度も大きな役割を果たします。マルチプラットフォーム開発をサポートするツールやライブラリの入手しやすさと品質に注目してください。たとえば JavaScript には膨大な数のライブラリがあり、フロントエンドフレームワーク（React、Angular、Vue.js）、バックエンド開発（Express、NestJS）、その他幅広い機能をサポートしています。</p>
    <p>同様に Flutter にも、パッケージやプラグインとして知られる、急速に増加している大規模なライブラリ群が存在します。Kotlin Multiplatform は現時点ではライブラリの数が比較的少ないものの、そのエコシステムは急速に成長しており、世界中の多くの Kotlin 開発者によって言語自体も強化され続けています。<a href="https://klibs.io/">klibs.io</a> では、すでに利用可能な何千ものマルチプラットフォームライブラリの中から特定のライブラリを検索できます。
    </p>
    <p>
        <control>6. 人気度とコミュニティのサポート</control>
    </p>
    <p>プログラミング言語と関連テクノロジーの人気度およびコミュニティサポートを調査する価値があります。これは単にユーザー数やライブラリ数だけの問題ではありません。ユーザーやコントリビューターを含む言語コミュニティがどれほど活発で協力的であるかに注目してください。利用可能なブログ、ポッドキャスト、フォーラム、その他のリソースを探してみましょう。</p>
    <p>
        <control>7. ライセンスとベンダーの持続性</control>
    </p>
    <p>開発者は多くの場合、大規模なコミュニティや信頼できる組織によってサポートされている、オープンソースでベンダーに依存しない言語やフレームワークを求めます。オープンソースのエコシステム（Kotlin、JavaScript、Dart など）はロックインのリスクを軽減し、必要に応じてチームが独自にツールを保守・改善できるようにします。</p>
    <p>同時に、ベンダーのサポートも依然として重要です。Google、JetBrains、Meta などがサポートするフレームワークは、より迅速に進歩し、より頻繁にアップグレードを受けられます。これらの側面のバランスを取ることが不可欠です。優れたプロジェクトは通常、透明性の高いガバナンス、活発なコミュニティへの貢献、メンテナーからの長期的なコミットメントを兼ね備えており、チームに対して自らの技術的選択が今後何年にもわたって有効であり続けるという安心感を与えてくれます。</p>
</chapter>
<chapter title="言語・テクノロジー別のクイックレコメンデーション"
         id="how-to-choose-a-cross-platform-technology">
    <p>
        前節では、クロスプラットフォームプログラミング言語を選定する際に考慮すべき主な要素を説明しました。以下の表では、これらの基準を一般的なプロジェクト要件に適用し、各言語とクロスプラットフォーム機能を提供するテクノロジーまたはフレームワークをマッピングしています。
    </p>
    <p>
        これらの推奨事項は、チームの専門知識、ターゲットプラットフォーム、UI 戦略、パフォーマンス要件、導入の柔軟性、およびエコシステムの成熟度に基づいています。フレームワーク自体のより詳細な分析については、<a href="cross-platform-frameworks.topic">クロスプラットフォームフレームワークの比較</a>を参照してください。
    </p>
    <table style="header-row">
        <tr>
            <td>実現したいこと</td>
            <td>推奨される言語とテクノロジー</td>
            <td>選定理由</td>
        </tr>
        <tr>
            <td>ネイティブの Android および iOS UI を維持しながらビジネスロジックを共有する</td>
            <td>Kotlin（Kotlin Multiplatform 使用）</td>
            <td>
                iOS では SwiftUI または UIKit、Android ではネイティブ UI を維持しながら、アプリケーションロジックを共有できる。
            </td>
        </tr>
        <tr>
            <td>Kotlin を使用してアプリケーションロジックと UI の両方を共有する</td>
            <td>Kotlin Multiplatform（Compose Multiplatform 使用）</td>
            <td>
                共有の Kotlin コードベース内で、アプリケーションロジックと Compose UI を構築および保守できる。
            </td>
        </tr>
        <tr>
            <td>既存の React スキルセットをモバイル開発に再利用する</td>
            <td>JavaScript または TypeScript（React Native 使用）</td>
            <td>
                React と JavaScript の経験を活かしながら、アプリケーションロジックと UI コンポーネントを共有できる。
            </td>
        </tr>
        <tr>
            <td>Web テクノロジーを使用してハイブリッドアプリケーションを構築する</td>
            <td>JavaScript または TypeScript（Ionic 使用）</td>
            <td>
                HTML、CSS、JavaScript を再利用して、WebView 経由でレンダリングされるアプリケーションを構築できる。
            </td>
        </tr>
        <tr>
            <td>プラットフォーム間で完全に共有されたカスタム UI を構築する</td>
            <td>Dart（Flutter 使用）</td>
            <td>
                Flutter のウィジェットとレンダリングシステムを使用して、プラットフォーム間で一貫したインターフェースを提供できる。
            </td>
        </tr>
        <tr>
            <td>Microsoft エコシステム内でエンタープライズ向けデスクトップおよびモバイルアプリを構築する</td>
            <td>C#（.NET MAUI 使用）</td>
            <td>
                サポートされている各プラットフォームにわたって、既存の .NET スキル、ライブラリ、およびツールを再利用できる。
            </td>
        </tr>
        <tr>
            <td>パフォーマンスが極めて重要な組み込みまたは複雑なデスクトップソフトウェアを構築する</td>
            <td>C++（Qt 使用）</td>
            <td>
                低レベルのパフォーマンス制御と、成熟したクロスプラットフォームアプリケーションフレームワークを組み合わせることができる。
            </td>
        </tr>
    </table>
</chapter>
<chapter title="クロスプラットフォーム開発の未来" id="the-future-of-cross-platform-development">
    <p>クロスプラットフォーム開発の進化に伴い、いくつかの新たなトレンドがその将来に影響を与えており、単なるコード共有を超えて、よりスマートで柔軟なソリューションへと押し広げています。</p>
    <p>
        <control>WebAssembly と Server-Driven UI</control>
    </p>
    <p>顕著なトレンドの1つは WebAssembly（Wasm）の台頭です。これにより、（Rust や C++ などの言語で書かれた）ハイパフォーマンスなコードをブラウザ内で JavaScript と並行して実行できるようになります。これにより、プラットフォーム固有のコードに大きく依存することなく、プラットフォーム間でネイティブに近いパフォーマンスを提供する真にポータブルなアプリケーションが可能になります。同時に Server-Driven UI（サーバー駆動型UI）の人気も高まっており、開発者はバックエンドからアプリのインターフェースを動的に変更できるため、頻繁なクライアントアップデートの必要性を減らし、デバイス間の一貫性を高めることができます。</p>
    <p>
        <control>AI 支援によるコード生成</control>
    </p>
    <p>もう1つの重要なトレンドは、AI 支援によるコード生成です。大規模言語モデル（LLM）を活用したツールは、ボイラープレートの作成、クロスプラットフォーム抽象化の推奨、さらには言語間のコード変換を支援することで、開発をスピードアップさせます。これにより参入障壁が下がり、特に異なるプラットフォームをまたいで作業するチームのデリバリーが加速します。</p>
    <p>
        <control>クロスプラットフォームシステムにおける Rust と Go の台頭</control>
    </p>
    <p>クロスプラットフォームのバックエンドサービスやパフォーマンスが重視されるコンポーネントにおいて、Rust や Go などの言語の人気が高まっています。特に Rust はメモリ安全性と WebAssembly との親和性の高さで高く評価されており、一方 Go はそのシンプルさと並行処理モデルによって、大規模なクロスプラットフォームアプリケーションに最適です。</p>
    <p>
        <control>ローコードおよびノーコードの加速</control>
    </p>
    <p>現在、多くの企業がローコード／ノーコードプラットフォームを使用して、エンジニアリングの工数を最小限に抑えながら、クロスプラットフォームアプリケーションを迅速にプロトタイプ作成、あるいはリリースまで行っています。これらは大規模なプログラムの完全な開発プロセスに取って代わることはできませんが、よりシンプルなユースケースにおいて Time-to-Market（市場投入までの時間）を大幅に短縮します。</p>
    <p>全体として、クロスプラットフォーム開発の未来は、高パフォーマンス、自動化、そして汎用性の融合へと向かっています。これらのテクノロジーが進歩するにつれ、開発者はプラットフォーム固有の複雑さへの対応に費やす時間を減らしながら、プラットフォーム間でよりリッチで高速、かつ一貫性のあるユーザー体験を創出できるようになるでしょう。</p>
    <p><a href="https://www.jetbrains.com/kotlin-multiplatform/"><img src="see-kmp-in-action.svg"
                                                                      alt="Kotlin Multiplatform の実際の動作を見る"
                                                                      width="500" style="block"/></a></p>
    </chapter>
    <chapter title="よくある質問（FAQ）" id="frequently-asked-questions">
    <p>
        <control>Q: 最も人気のあるクロスプラットフォームプログラミング言語は何ですか？</control>
    </p>
    <p>A: Kotlin、JavaScript、Python、Java、C#、C++、Dart などが、最も人気のあるクロスプラットフォーム開発言語に挙げられます。これらの魅力は、堅牢なエコシステム、成熟したツール群、そして広範なコミュニティサポートにあり、Web、モバイル、デスクトップアプリを開発するための信頼性の高い選択肢となっています。</p>
    <p>
        <control>Q: Python はクロスプラットフォーム開発に適していますか？</control>
    </p>
    <p>はい、Python は適応性が高く、クロスプラットフォームのデスクトップアプリケーションやスクリプティングに最適です。Kivy などのフレームワークを使用すると、開発者は単一のコードベースで複数のプラットフォーム上で動作するアプリを作成できます。ただし、ネイティブモバイルアプリ開発では Kotlin、Swift、Dart などの言語の方が一般的であり、Python はあまり広く利用されていません。</p>
    <p>
        <control>Q: Kotlin、Flutter（Dart）、React Native（JavaScript）はどのように選べばよいですか？</control>
    </p>
    <p>適切な選択肢は、以下のいくつかの重要な要素によって決まります：</p>
    <list>
        <li><p>チームの専門知識 – チームメンバーがすでに理解している技術を活用して、立ち上げにかかる時間を短縮します。</p></li>
        <li><p>UI へのアプローチ – Flutter は高度にカスタマイズ可能な独自の UI を提供しますが、React Native はネイティブコンポーネントに依存します。比較すると、Kotlin Multiplatform はより高い柔軟性を提供します。開発者は、各プラットフォーム固有の完全なネイティブ UI を維持しながらビジネスロジックのみを共有することも、Compose Multiplatform を使用してロジックと UI の両方を共有することも選択できます。</p></li>
        <li><p>パフォーマンス要件 – Kotlin（ネイティブ Android 向け）は最高峰のパフォーマンスを提供し、Kotlin Multiplatform はパフォーマンスを犠牲にすることなくクロスプラットフォーム開発を可能にします。Flutter はそのレンダリングエンジンによって高いパフォーマンスを発揮しますが、React Native のパフォーマンスはブリッジ処理やアプリの複雑さによって左右される場合があります。</p></li>
        <li><p>コミュニティとエコシステム – エコシステムの規模は React Native が最大ですが、Kotlin Multiplatform と Flutter も急速に拡大しています。</p></li>
        <li><p>長期的なサポート – JavaScript が最大のエコシステムを誇る一方で、Kotlin Multiplatform と Flutter はそれぞれ JetBrains と Google による強力な支援を受けて急速に進化しています。</p></li>
    </list>
    <p>
        <control>Q: 単一の言語を使用して複数のプラットフォーム間でコードを再利用することは可能ですか？</control>
    </p>
    <p>A: はい、可能です。たとえば Kotlin Multiplatform では、ネイティブ開発の利点を維持しながら、Android、iOS、デスクトップ、Web、サーバー間でコードを共有できます。Compose Multiplatform を併用すれば、複数のプラットフォーム間で UI コードを共有し、コードの再利用性を最大化することも可能です。なお、ハードウェアアクセス、システム API、ディープな OS 統合などの一部のプラットフォーム依存の機能については、依然としてネイティブ実装やカスタムの expect/actual モジュールが必要となる場合があります。</p>
    </chapter>
</topic>