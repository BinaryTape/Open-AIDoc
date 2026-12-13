<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
   xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd"
   id="cross-platform-mobile-development"
   title="クロスプラットフォームモバイル開発とは？"
   help-id="cross-platform-mobile-development">
<web-summary>クロスプラットフォームモバイル開発の定義、フレームワーク比較（Kotlin Multiplatform、Flutter、React Native）、導入事例などを詳しく解説します。</web-summary>
<tldr>
    <p>クロスプラットフォームモバイル開発では、単一のコードベースから iOS および Android 向けのアプリを構築します。</p>
    <p>共有ロジックを一度書くだけで済むため、開発チームは開発スピードを上げ、両方のプラットフォームで新機能を同時にリリースできます。</p>
    <p>パフォーマンスはフレームワークや UI をどの程度共有するかによって左右されます。最新のツールはネイティブプラットフォームの機能への直接アクセスを提供できますが、それらの機能を利用するには追加の作業が必要になる場合があります。</p>
</tldr>
<p>今日、多くの企業が複数のプラットフォーム（特に Android と iOS の両方）に向けたモバイルアプリの構築という課題に直面しています。そのため、クロスプラットフォームモバイル開発ソリューションが、最も人気のあるソフトウェア開発トレンドの 1 つとして台頭してきました。</p>
<p>最近の<a href="https://42matters.com/stats">アプリマーケットプレイスのデータ</a>によると、Google Play ストアには 230 万本以上、Apple App Store には約 220 万本のアプリが存在し、Android と iOS が引き続き<a href="https://gs.statcounter.com/os-market-share/mobile/worldwide">世界中のモバイルアプリの配信と利用シェア</a>を独占しています。</p>
<p>Android と iOS 両方のユーザーにリーチできるモバイルアプリを作成するにはどうすればよいでしょうか？ この記事では、クロスプラットフォーム（マルチプラットフォーム）モバイル開発アプローチを選択するモバイルエンジニアがますます増えている理由を解説します。</p>
<chapter title="クロスプラットフォームモバイル開発：定義とソリューション" id="cross-platform-mobile-development-definition-and-solutions">
    <p>クロスプラットフォームモバイル開発（マルチプラットフォームモバイル開発とも呼ばれます）は、単一の共有コードベースを使用して複数のプラットフォーム向けにアプリケーションを構築できるアプローチです。完全に分離された 2 つのネイティブアプリを開発・保守する代わりに、エンジニアはプラットフォーム間で再利用可能な共通コードを作成します。</p>
    <p>最新の<a href="cross-platform-frameworks.topic">クロスプラットフォームフレームワーク</a>を使用すると、開発者はアプリのロジックの大半を一度書くだけで Android と iOS の両方で共有できるため、重複作業を大幅に削減し、デリバリーを加速させることができます。例えば、<a href="kmp-overview.md">Kotlin Multiplatform</a> を使用すると、すべてのビジネスロジックを再利用でき、Compose Multiplatform を組み合わせることで UI コードさえもプラットフォーム間で共有可能です。</p>
    <p><a href="https://kotlinlang.org/multiplatform/"><img src="discover-kmp.svg" alt="Kotlin Multiplatform を知る" width="600"/></a></p>
    <p>この高度なコード共有は、プラットフォーム間での一貫したユーザーエクスペリエンスの確保、重複する開発作業の削減、長期的なメンテナンスコストの低減に役立ちます。同時に、最新のフレームワークでは、必要に応じてネイティブ API やプラットフォーム固有の機能へのアクセスを維持することも可能です。</p>
    <p>コードの再利用とネイティブの統合を両立させることで、クロスプラットフォーム開発は、Android と iOS の両方のユーザーへ効率的にリーチすることを目指す企業にとってバランスの取れたソリューションを提供します。</p>
    <chapter title="主要な定義" id="key-definitions">
        <deflist>
            <def title="プログレッシブウェブアプリ（PWA）">
                <a href="https://web.dev/explore/progressive-web-apps">プログレッシブウェブアプリ（PWA: Progressive Web App）</a>は、モバイルアプリのようにインストールして使用できるウェブアプリケーションですが、アプリストアではなくブラウザを通じてアクセスします。PWA はデバイスのすべての機能にネイティブにアクセスできるわけではありません。
            </def>
            <def title="ハイブリッドアプリ">
                ネイティブのシェル内部に HTML、CSS、JavaScript を埋め込むことで、ネイティブ技術とウェブ技術を組み合わせたアプリケーションです。
            </def>
            <def title="Kotlin Multiplatform (KMP)">
                ネイティブ開発の利点を維持しながら、Android、iOS、デスクトップ、ウェブ、サーバー間でコードを共有できるようにするクロスプラットフォーム技術です。
            </def>
            <def title="Compose Multiplatform">
                Kotlin Multiplatform 上に構築された宣言型 UI フレームワークで、ビジネスロジックに加えてプラットフォーム間で UI コードを共有できるようにします。Kotlin Multiplatform 単体では UI は共有されず、UI の共有には Compose Multiplatform が必要です。
            </def>
        </deflist>
    </chapter>
    <chapter title="モバイルアプリを構築するさまざまな方法" id="different-approaches-to-mobile-app-development">
        <p>クロスプラットフォームソリューションは、過去 10 年間で大きく進化しました。Apache Cordova や Ionic などの初期のハイブリッドツールは、ウェブベースのコードをプラットフォーム間で共有できるようにしましたが、パフォーマンスが限られ、ユーザーエクスペリエンスが劣ることがよくありました。Kotlin Multiplatform や Flutter のような最新のコンパイル型フレームワークは、ネイティブプラットフォームの機能への深いアクセスを提供しながら、幅広いコード再利用とネイティブに近いパフォーマンスを実現します。</p>
        <p>Android と iOS の両方向けにアプリケーションを作成するには、主に以下のようなアプローチがあります。</p>
          <list type="none">
              <li><a href="#1-separate-native-apps-for-each-operating-system">OS ごとの個別ネイティブアプリ</a></li>
              <li><a href="#2-progressive-web-apps-pwas">プログレッシブウェブアプリ（PWA）</a></li>
              <li><a href="#3-cross-platform-apps">クロスプラットフォームアプリ</a></li>
              <li><a href="#4-hybrid-apps">ハイブリッドアプリ</a></li>
          </list>
        <chapter title="1. OS ごとの個別ネイティブアプリ" id="1-separate-native-apps-for-each-operating-system">
            <p>ネイティブアプリを作成する場合、開発者は特定のオペレーティングシステム向けにアプリケーションを構築し、1 つのプラットフォーム向けに特別に設計されたツールと言語（Android の場合は Kotlin または Java、iOS の場合は Swift または Objective-C）を使用します。</p>
            <p>これらのツールや言語を使用すると、特定の OS の機能に完全にアクセスでき、直感的なインターフェースを持つ応答性の高いアプリを作成できます。しかし、Android と iOS の両方のユーザーにリーチしたい場合は別々のアプリケーションを作成する必要があり、これには多大な時間と労力がかかります。</p>
        </chapter>
        <chapter title="2. プログレッシブウェブアプリ（PWA）" id="2-progressive-web-apps-pwas">
            <p>プログレッシブウェブアプリは、モバイルアプリの機能とウェブ開発で使用されるソリューションを組み合わせたものです。大まかに言えば、ウェブサイトとモバイルアプリケーションのハイブリッドを提供します。開発者は JavaScript、HTML、CSS、WebAssembly などのウェブ技術を使用して PWA を構築します。</p>
            <p>ウェブアプリケーションは個別のパッケージングや配信を必要とせず、オンラインで公開できます。PC、スマートフォン、タブレットのブラウザからアクセスでき、Google Play や App Store 経由でインストールする必要がありません。</p>
            <p>ここでの欠点は、アプリの使用中に連絡先、カレンダー、電話などのデバイスの全機能を利用できないため、ユーザーエクスペリエンスが制限される点です。アプリのパフォーマンスの面でも、ネイティブアプリに軍配が上がります。</p>
        </chapter>
        <chapter title="3. クロスプラットフォームアプリ" id="3-cross-platform-apps">
            <p>前述のとおり、マルチプラットフォームアプリは異なるモバイルプラットフォーム上で同等に動作するように設計されています。クロスプラットフォームフレームワークを使用すると、このようなアプリを開発する目的で共有可能かつ再利用可能なコードを作成できます。</p>
            <p>このアプローチには、時間とコストの両面で効率的であるなど、いくつかのメリットがあります。クロスプラットフォームモバイル開発のメリットとデメリットについては、後のセクションで詳しく説明します。</p>
        </chapter>
        <chapter title="4. ハイブリッドアプリ" id="4-hybrid-apps">
            <p>ウェブサイトやフォーラムを閲覧していると、「<emphasis>クロスプラットフォームモバイル開発</emphasis>」と「<emphasis>ハイブリッドモバイル開発</emphasis>」という用語が同義で使われているのを目にすることがあるかもしれません。しかし、これらを同じものとして扱うのは完全に正確とは言えません。</p>
            <p>クロスプラットフォームアプリの場合、モバイルエンジニアは一度コードを書けば、それを異なるプラットフォーム上で再利用できます。一方、ハイブリッドアプリ開発はネイティブ技術とウェブ技術を組み合わせるアプローチです。HTML、CSS、JavaScript などのウェブ開発言語で書かれたコードをネイティブアプリ内に埋め込む必要があります。これらは Ionic Capacitor や Apache Cordova などのフレームワークを利用し、追加のプラグインを使ってプラットフォームのネイティブ機能にアクセスします。</p>
            <p>クロスプラットフォーム開発とハイブリッド開発の唯一の共通点は、コードを共有できる点です。パフォーマンスの観点では、ハイブリッドアプリはネイティブアプリと同等ではありません。また、ハイブリッドアプリは単一のコードベースを展開するため、特定の OS に固有の機能が他の OS ではうまく機能しない場合があります。</p>
        </chapter>
    </chapter>
    <chapter title="ネイティブかクロスプラットフォームか：どちらを選ぶべきか？" id="native-or-cross-platform-app-development-a-longstanding-debate">
        <p><a href="native-and-cross-platform.topic">ネイティブ開発とクロスプラットフォーム開発を巡る議論</a>は、技術コミュニティにおいて長年続いています。どちらの技術も絶えず進化しており、それぞれに独自の利点と制限があります。</p>
        <p>専門家の中には、依然としてマルチプラットフォームソリューションよりもネイティブモバイル開発を好む人もおり、ネイティブアプリの優れたパフォーマンスと優れたユーザーエクスペリエンスを最も重要なメリットとして挙げています。</p>
        <p>しかし、現代の多くの企業は、Android と iOS の両方でより迅速に機能をリリースする必要があります。ここで役立つのが、Kotlin Multiplatform のようなクロスプラットフォーム開発技術です。Duolingo などの企業は、すでに<a href="https://youtu.be/RJtiFt5pbfs?si=jNBydHcHPw-IIEVZ">その成果を実感しています</a>。同社のクライアントプラットフォームチームの John Rodriguez 氏は次のように述べています。</p>
        <note>
            <p>Duolingo にとって刺激的なトレンドの 1 つは、社内で Kotlin Multiplatform を使えば使うほど、リリースのスピードが上がっていることに気づいたことです。何事も一度学んでしまえば、本当に得意になるものです。[…] 今でははるかに大きな自信が生まれ、そのノウハウが蓄積されています。</p>
        </note>
        <p><a href="https://kotlinlang.org/case-studies/?type=multiplatform"><img src="kmp-use-cases-1.svg" alt="Kotlin Multiplatform の導入事例を見る" width="600"/></a></p>
    </chapter>
</chapter>
<chapter title="クロスプラットフォームモバイル開発は適しているか？" id="is-cross-platform-mobile-development-right-for-you">
    <p>クロスプラットフォーム開発は、技術的な理由だけでなく、ビジネス上のメリットからも選ばれることがよくあります。プラットフォーム間でコードを共有することで、開発作業の重複を減らし、機能のデリバリーを加速させ、長期的なメンテナンスを簡素化できます。</p>
    <chapter title="クロスプラットフォームモバイル開発のメリット" id="benefits-of-cross-platform-mobile-development">
        <p>企業が他の選択肢ではなくこのアプローチを選ぶ理由は数多くあります。</p>
          <list type="none">
              <li><a href="#1-reusable-code">コードの再利用性</a></li>
              <li><a href="#2-time-savings">時間の節約</a></li>
              <li><a href="#3-effective-resource-management">効率的なリソース管理</a></li>
              <li><a href="#4-attractive-opportunities-for-developers">開発者にとって魅力的な機会</a></li>
              <li><a href="#5-opportunity-to-reach-wider-audiences">より幅広いユーザーへのリーチ機会</a></li>
              <li><a href="#6-quicker-time-to-market-and-customization">市場投入までの期間短縮とカスタマイズ性</a></li>
          </list>
        <chapter title="1. コードの再利用性" id="1-reusable-code">
            <p>クロスプラットフォームプログラミングを使用すると、モバイルエンジニアは OS ごとに新しいコードを書く必要がありません。単一のコードベースを使用することで、API コール、データストレージ、データのシリアライズ、アナリティクスの実装といった反復的なタスクに費やす時間を削減できます。</p>
            <p>Kotlin Multiplatform のような技術を使用すると、アプリのデータ層、ビジネス層、プレゼンテーション層を一度だけ実装すれば済みます。あるいは、KMP を段階的に導入することも可能です。フィルタリングやソートなど、頻繁に変更され同期がずれやすいロジックの一部を選択してクロスプラットフォーム化し、共有モジュールとしてプロジェクトに接続することができます。</p>
            <p>JetBrains では定期的に Kotlin Multiplatform のアンケートを実施し、異なるプラットフォーム間でコードのどの部分を共有しているかをコミュニティメンバーに質問しています。</p>
            <img src="survey-results-q1-q2-22.png" alt="Kotlin Multiplatform ユーザーがプラットフォーム間で共有できるコード部分" width="700"/>
        </chapter>
        <chapter title="2. 時間の節約" id="2-time-savings">
            <p>アプリケーションロジックの大部分をプラットフォーム間で共有できるため、重複する機能の開発を削減できます。これにより開発工数が減り、両方のプラットフォームへ新機能をより迅速にリリースできるようになります。</p>
        </chapter>
        <chapter title="3. 効率的なリソース管理" id="3-effective-resource-management">
            <p>コードベースを 1 つにまとめることで、チームはリソースをより効率的に管理できます。Android と iOS で個別のコードベースと開発ワークフローを維持する代わりに、共有コンポーネント上で共同作業を行い、作業の重複ではなくプロダクト機能の構築に集中できます。</p>
        </chapter>
        <chapter title="4. 開発者にとって魅力的な機会" id="4-attractive-opportunities-for-developers">
            <p>多くのモバイルエンジニアは、最新のクロスプラットフォーム技術をプロダクトの技術スタックにおける魅力的な要素と見なしています。JSON パースなどの反復的でルーチンなタスクばかりを行っていると、開発者は仕事に退屈してしまうことがあります。しかし、新しい技術やタスクは、仕事に対する情熱、モチベーション、喜びを取り戻すことができます。このように、最新の技術スタックを持つことは、モバイル開発チームの採用を容易にし、エンゲージメントや意欲を長く維持することにもつながります。</p>
        </chapter>
        <chapter title="5. より幅広いユーザーへのリーチ機会" id="5-opportunity-to-reach-wider-audiences">
            <p>特定のプラットフォームに絞り込む必要はありません。アプリが複数のオペレーティングシステムと互換性を持つため、Android と iOS の両方のユーザー層のニーズを満たし、リーチを最大化できます。</p>
        </chapter>
        <chapter title="6. 市場投入までの期間短縮とカスタマイズ性" id="6-quicker-time-to-market-and-customization">
            <p>プラットフォームごとに異なるアプリを構築する必要がないため、プロダクトの開発とローンチを大幅に迅速化できます。さらに、アプリケーションのカスタマイズや改修が必要になった場合でも、コードベースの特定の部分に小さな変更を加えるだけで済むため作業が容易になります。これにより、ユーザーからのフィードバックにも迅速に対応できるようになります。</p>
        </chapter>
    </chapter>
    <chapter title="クロスプラットフォーム開発アプローチの課題" id="challenges-of-a-cross-platform-development-approach">
        <p>すべてのソリューションには独自の限界があります。技術コミュニティの一部では、クロスプラットフォームプログラミングのパフォーマンスに関する課題が依然として議論されています。さらに、プロジェクトリードは、開発プロセスの最適化に集中するあまり、アプリのユーザーエクスペリエンスに悪影響が及ぶのではないかと懸念する場合があります。</p>
        <p>しかし、基盤となる技術の進歩に伴い、クロスプラットフォームソリューションはますます安定し、適応性と柔軟性を備えたものになってきています。</p>
        <p>もう 1 つよく挙げられる懸念は、マルチプラットフォーム開発では各プラットフォームのネイティブ機能をシームレスにサポートできないのではないかという点です。しかし、Kotlin Multiplatform では、Kotlin の <a href="multiplatform-expect-actual.md">expect / actual 宣言</a>を使用して、マルチプラットフォームアプリからプラットフォーム固有の API にアクセスできます。expect / actual 宣言を使用すると、共通コード内で複数のプラットフォームにわたって同じ関数を呼び出せることを「期待（expect）」し、その「実際の実装（actual）」を提供できます。Kotlin は Java や Objective-C / Swift との相互運用性を持つため、この実際の実装から任意のプラットフォーム固有ライブラリとやり取りできます。</p>
        <p>最新のマルチプラットフォームフレームワークは進化を続けており、ネイティブと遜色のないユーザー体験を構築できるようになっています。適切に書かれたアプリケーションであれば、ユーザーがその違いに気づくことはありません。ただし、プロダクトの品質は、選択するクロスプラットフォームアプリ開発ツールに大きく依存します。</p>
    </chapter>
</chapter>
<chapter title="クロスプラットフォームフレームワークの比較" id="cross-platform-framework-comparison">
    <p>いくつかのフレームワークを使用することで、開発者は共有コードベースを利用してクロスプラットフォームモバイルアプリケーションを構築できます。これらはすべて Android と iOS の開発間での重複作業を削減することを目指していますが、プログラミング言語、レンダリング手法、パフォーマンス特性、エコシステムの成熟度には違いがあります。</p>
    <p>以下の概要では、今日最も広く利用されているいくつかのクロスプラットフォームフレームワークを比較しています。</p>
    <table style="both">
        <tr>
            <td width="160"></td>
            <td width="50"><b>言語</b></td>
            <td width="230"><b>プラットフォーム間のコード共有</b></td>
            <td width="140"><b>コミュニティの成熟度</b></td>
            <td width="130"><b>採用事例</b></td>
        </tr>
        <tr>
            <td><b>Kotlin Multiplatform</b></td>
            <td>Kotlin</td>
            <td>
                ビジネスロジックと UI を柔軟に
                プラットフォーム間で共有しつつ、
                必要に応じてネイティブプラットフォームの
                コードを維持。
            </td>
            <td>急速に成長中</td>
            <td>
                Duolingo、McDonald's、
                Forbes、Philips、
                H&amp;M、Bolt
            </td>
        </tr>
        <tr>
            <td><b>Flutter</b></td>
            <td>Dart</td>
            <td>
                単一の Dart コードベース内で、
                アプリケーションロジックと UI の
                大半を共有。
            </td>
            <td>大規模で成熟</td>
            <td>
                eBay Motors、Alibaba、
                Google Pay、
                ByteDance の各アプリ
            </td>
        </tr>
        <tr>
            <td><b>React Native</b></td>
            <td>
                JavaScript、
                TypeScript
            </td>
            <td>
                個別の機能から
                完全なアプリケーションまで、
                ビジネスロジックと UI コンポーネントを
                プラットフォーム間で共有。
            </td>
            <td>大規模で成熟</td>
            <td>
                Microsoft Office、Teams、
                Xbox Game Pass、
                Facebook、Instagram
            </td>
        </tr>
        <tr>
            <td><b>.NET MAUI</b></td>
            <td>C#、XAML</td>
            <td>
                単一の C# コードベース内で、
                ビジネスロジックと UI を
                プラットフォーム間で共有。
            </td>
            <td>確立されている</td>
            <td>
                NBC Sports Next、
                Escola Agil、
                Azure App
            </td>
        </tr>
        <tr>
            <td><b>Ionic</b></td>
            <td>JavaScript</td>
            <td>
                単一のウェブベースコードベースを通じて
                アプリロジックと UI の大半を共有し、
                プラグイン経由でネイティブ機能にアクセス。
            </td>
            <td>成熟</td>
            <td>
                T-Mobile、
                BBC（子ども向けアプリ）、
                EA Games
            </td>
        </tr>
        <tr>
            <td><b>NativeScript</b></td>
            <td>
                JavaScript、
                TypeScript
            </td>
            <td>
                単一の JavaScript または
                TypeScript コードベース内で、
                アプリロジックと UI の大半を
                プラットフォーム間で共有。
            </td>
            <td>確立されている</td>
            <td>
                Daily Nanny、
                Groov、Breethe
            </td>
        </tr>
    </table>
    <p><a href="cross-platform-frameworks.topic">最も人気のあるクロスプラットフォーム技術</a>の詳細な概要もあわせてご確認ください。</p>
    <p><b>Kotlin Multiplatform</b></p>
    <p>Kotlin Multiplatform を使用すると、Kotlin を使ってプラットフォーム間でアプリケーションロジックを共有できます。Compose Multiplatform を使用すれば、必要に応じてネイティブ API と連携しながら、UI を含むアプリケーションコードの最大 100% を共有可能です。このアプローチにより、開発チームはネイティブ機能を維持したまま、単一のコードベースから Android、iOS、デスクトップ、ウェブ向けのアプリケーションを構築できます。</p>
    <p><a href="get-started.topic"><img src="get-started-with-kmp.svg" alt="Kotlin Multiplatform を始める" width="600"/></a></p>
    <p><b>Flutter</b></p>
    <p>Flutter は Google が開発したクロスプラットフォームフレームワークで、Dart プログラミング言語と独自のレンダリングエンジンを使用します。UI レンダリング層を直接制御するため、Flutter はさまざまなプラットフォーム間で一貫したビジュアルと優れたパフォーマンスを提供できます。<a href="kotlin-multiplatform-flutter.md">Kotlin Multiplatform と Flutter</a> の詳細な比較を確認し、それぞれの機能をより深く理解した上で、クロスプラットフォームプロジェクトに最適な選択肢を見極めてください。</p>
    <p><b>React Native</b></p>
    <p>React Native を使用すると、開発者は JavaScript と React ライブラリを使用してモバイルアプリを構築できます。JavaScript ランタイム経由でロジックを実行しながらネイティブ UI コンポーネントをレンダリングするため、ウェブ開発の経験があるチームに人気があります。プロダクトやチームに適した選択肢を見つけるために、<a href="kotlin-multiplatform-react-native.topic">Kotlin Multiplatform と React Native</a> の概要もご覧ください。</p>
    <p><b>.NET MAUI</b></p>
    <p>.NET MAUI は、C# と .NET エコシステムを使用してネイティブのモバイルおよびデスクトップアプリケーションを構築するための Microsoft のクロスプラットフォームフレームワークです。単一のコードベースから Android、iOS、macOS、Windows をターゲットにすることができ、Visual Studio などのツールと緊密に統合されています。</p>
    <p><b>Ionic</b></p>
    <p>Ionic は、HTML、CSS、JavaScript などのウェブ技術を使用するハイブリッドモバイルフレームワークです。アプリケーションは WebView 内で実行され、プラグインやネイティブブリッジを通じてデバイス機能にアクセスするため、強力なウェブ開発バックグラウンドを持つチームに適した選択肢です。</p>
    <p><b>NativeScript</b></p>
    <p>NativeScript は、JavaScript または TypeScript を使用してネイティブモバイルアプリを構築するためのオープンソースフレームワークです。本物のネイティブ UI コンポーネントをレンダリングし、プラットフォーム API への直接アクセスを提供することで、ネイティブのパフォーマンスとユーザー体験を備えたクロスプラットフォームアプリを構築できます。</p>
</chapter>
<chapter title="Kotlin Multiplatform の実世界での導入事例" id="real-world-kotlin-multiplatform-examples">
    <p>Duolingo、McDonald's、Netflix、9GAG、VMware、Cash App、Philips をはじめとする多くの大企業が、ネイティブのパフォーマンスとプラットフォーム固有のユーザー体験を維持しながらこれらの効率性の恩恵を受けるために、<a href="use-cases-examples.md">Kotlin Multiplatform の採用を増やしています</a>。既存の Kotlin コードの重要で特定の部分を共有してアプリの安定性を向上させる選択をする企業もあれば、アプリの品質を落とさずにコードの再利用性を最大化することを目指し、各プラットフォームでネイティブ UI を維持しながら、モバイル、デスクトップ、ウェブ、TV にわたってすべてのアプリケーションロジックを共有する企業もあります。このアプローチの利点は、すでに導入している企業のストーリーからも明らかです。</p>
    <p><b>Duolingo</b></p>
    <p>Duolingo は、モバイルプラットフォーム全体での開発を加速させるために Kotlin Multiplatform を使用しています。同社は 176 か国の 4,000 万人以上のデイリーアクティブユーザーに向けて Android と iOS の両方で毎週アップデートをリリースしており、Kotlin Multiplatform がプラットフォーム全体での迅速な機能提供に大きく役立っているとチームは報告しています。<a href="https://youtu.be/RJtiFt5pbfs?si=b8mndETdH-tplZQA">動画（全編）を見る</a>。</p>
    <p><b>McDonald’s</b></p>
    <p>McDonald's アプリを手掛ける Umain チームは、当初決済機能のために Kotlin Multiplatform を導入し、後にモバイルアプリケーション全体へと展開しました。共有 Kotlin コードを導入した後、クラッシュの減少とプラットフォーム全体でのパフォーマンス向上が報告されています。また、この移行によって、分離されていた Android チームと iOS チームが、より統合されたモバイル開発チームへと移行するのにも役立ちました。<a href="https://youtu.be/uCkYZ-PvCmw?si=eLG2rmq5Hw3yvt0i">動画（全編）を見る</a>。</p>
    <p><b>Forbes</b></p>
    <p>iOS と Android の間でロジックの 80% 以上を共有することにより、Forbes は特定のプラットフォームに応じた柔軟な機能カスタマイズを維持しながら、両方のプラットフォームで新機能を同時に展開できるようになりました。これにより、チームはより迅速にイノベーションを起こし、市場のニーズに対応できています。<a href="https://www.forbes.com/sites/forbes-engineering/2023/11/13/forbes-mobile-app-shifts-to-kotlin-multiplatform/">記事全文を読む</a>。</p>
    <p><a href="https://kotlinlang.org/case-studies/?type=multiplatform"><img src="kmp-use-cases-1.svg" alt="Kotlin Multiplatform の導入事例を見る" width="600"/></a></p>
    <p><a href="multiplatform-reasons-to-try.md">開発者が既存または新規のプロジェクトで Kotlin Multiplatform の使用を検討すべき理由</a>と、なぜそれが支持され続けているのかについてもご覧いただけます。</p>
</chapter>
<chapter title="よくある質問" id="frequently-asked-questions">
    <p><b>Q: クロスプラットフォームモバイル開発とは何ですか？</b></p>
    <p>A: クロスプラットフォームモバイル開発（クロスプラットフォームアプリ開発とも呼ばれます）は、1 つのコードベースを使用して複数のオペレーティングシステム（iOS や Android など）で動作するアプリケーションを構築できるアプローチです。プラットフォーム間でコードを共有することで、開発者はコストを削減し、市場投入までの時間を短縮できます。</p>
    <p><b>Q: クロスプラットフォームフレームワークはどのように選べばよいですか？</b></p>
    <p>A: チームのスキル、プロジェクトの要件、および長期的なプロダクトの目標に基づいてクロスプラットフォームフレームワークを選択してください。例えば、Kotlin Multiplatform は、特に Compose Multiplatform を使用して UI コードを共有する場合、パフォーマンス、保守性、およびネイティブのルック＆フィールを重視するチームにとって特に魅力的です。React Native は、特に迅速なプロトタイピングを行う場合、JavaScript と React の経験があるチームに好まれることがよくあります。.NET MAUI は、.NET エコシステムで作業する開発者にとって強力な選択肢です。</p>
    <p><b>Q: Kotlin Multiplatform と Compose Multiplatform の違いは何ですか？</b></p>
    <p>A: <a href="https://kotlinlang.org/multiplatform/">Kotlin Multiplatform</a> は、Android、iOS、デスクトップ、ウェブ、サーバーを含む複数のプラットフォーム間でコードを共有できるようにするコア技術です。開発者が望まない限りネイティブ UI を置き換えることなく、コードの再利用に焦点を当てています。<a href="https://kotlinlang.org/compose-multiplatform/">Compose Multiplatform</a> は、Kotlin Multiplatform 上に構築されたオプションの UI フレームワークです。Android の Jetpack Compose に似た最新の宣言型アプローチを使用して、プラットフォーム間でユーザーインターフェースを共有できます。単一のコードベースから Android、iOS、デスクトップ、ウェブ向けの視覚的に魅力的でレスポンシブな UI を構築するために使用できます。</p>
    <p><b>Q: 最も人気のあるモバイル開発フレームワークは何ですか？</b></p>
    <p>A: クロスプラットフォームモバイルアプリ開発で人気のあるフレームワークには、Kotlin Multiplatform、Flutter、React Native、.NET MAUI などがあります。<a href="cross-platform-frameworks.topic">最も人気のあるクロスプラットフォーム技術の概要</a>をチェックして、ニーズに最適なものを見つけてください。</p>
    <p>チームへの新しいマルチプラットフォーム技術の導入に関してサポートが必要な場合は、ガイド『<a href="multiplatform-introduce-your-team.md"><i>チームにマルチプラットフォーム開発を導入する方法</i></a>』を参照することをお勧めします。</p>
    <p><a href="get-started.topic"><img src="get-started-with-kmp.svg" alt="Kotlin Multiplatform を始める" width="600"/></a></p>
</chapter>
<chapter title="まとめ" id="conclusion">
    <p>クロスプラットフォーム開発ソリューションが進化し続けるにつれて、その制約はもたらされるメリットに比べて目立たなくなってきています。市場には多様な技術が存在し、それぞれが異なるワークフローや要件に適しています。この記事で取り上げた各ツールは、クロスプラットフォームを試そうと考えているチームに対して広範なサポートを提供しています。</p>
    <p>最終的には、特定のビジネスニーズ、目的、タスクを慎重に検討し、アプリで達成したい明確な目標を設定することが、最適なソリューションを見極めるのに役立ちます。</p>
</chapter>
</topic>