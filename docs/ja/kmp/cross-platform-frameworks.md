<topic xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
       xsi:noNamespaceSchemaLocation="https://resources.jetbrains.com/writerside/1.0/topic.v2.xsd"
       id="cross-platform-frameworks" title="最も人気のあるクロスプラットフォームアプリ開発フレームワーク7選">
    <tldr>
        <p>
            本ページでは、7つのクロスプラットフォームアプリ開発フレームワークを比較します：Kotlin Multiplatform（Kotlinベース、Compose Multiplatformによる任意のUI共有が可能）、Flutter（Dartベース、カスタムUIレンダリング）、React Native（JavaScript、ネイティブUIコンポーネント）、Ionic（ネイティブコンテナ内でレンダリングされるWeb技術）、.NET MAUI（C#およびXAML）、Uno Platform（WinUI互換APIを備えたC#およびXAML）、NativeScript（JavaScriptまたはTypeScript、ネイティブUIコンポーネント）。
        </p>
    </tldr>
    <p>近年、クロスプラットフォームアプリ開発はモバイルアプリケーションを構築する最も人気のある手法の1つとなっています。
        クロスプラットフォーム（マルチプラットフォーム）アプローチを採用することで、開発者は異なるモバイルプラットフォーム上で同様に動作するアプリを作成できます。</p>
    <p>このGoogleトレンドのグラフが示すように、2010年から現在にかけて関心は着実に高まっています。</p>
    <img src="google-trends-cross-platform-new.png"
         alt="クロスプラットフォームアプリ開発への関心を示すGoogleトレンドのグラフ" width="700"/>
    <p>急速に進歩する<a href="cross-platform-mobile-development.topic">クロスプラットフォームモバイル開発</a>技術の人気が高まるにつれ、市場には多くの新しいツールが登場しています。
        選択肢が豊富にあるため、自身のニーズに最も適したものを選択するのは容易ではないかもしれません。
        適切なツールの選定を支援するために、優れたクロスプラットフォームアプリ開発フレームワークと、それらを魅力的なものにしている機能のリストをまとめました。
        また、本記事の最後には、ビジネス向けのマルチプラットフォーム開発フレームワークを選択する際に注意すべきいくつかの重要なポイントも掲載しています。</p>
    <chapter title="クロスプラットフォームアプリ開発フレームワークとは？"
             id="what-is-a-cross-platform-app-development-framework">
        <p>モバイルエンジニアは、クロスプラットフォームモバイル開発フレームワークを使用することで、単一のコードベースからAndroidやiOSなどの複数プラットフォーム向けにネイティブのような外観を持つアプリケーションを構築できます。コードの共有が可能な点は、ネイティブアプリ開発に対するこのアプローチの大きな利点の1つです。
            単一のコードベースを持つことで、モバイルエンジニアはOSごとにコードを書く手間を省いて時間を節約でき、開発プロセスを加速させることができます。</p>
    </chapter>
    <chapter title="人気のクロスプラットフォームアプリ開発フレームワーク"
             id="popular-cross-platform-app-development-frameworks">
        <p>このリストはすべてを網羅しているわけではなく、今日では市場に他にも多くの選択肢が存在します。認識しておくべき重要な点は、すべての人にとって理想的な「万能（one-size-fits-all）」のツールは存在しないということです。
            フレームワークの選定は、個別のプロジェクトや目標、ならびに本記事の最後で取り上げるその他の要素に大きく依存します。</p>
        <p>それでも、意思決定の出発点となるよう、クロスプラットフォームモバイル開発に最適なフレームワークをいくつか選び出しました。</p>
        <chapter title="Kotlin Multiplatform" id="kotlin-multiplatform">
            <p><a href="https://kotlinlang.org/multiplatform/">Kotlin Multiplatform（KMP）</a>は、ネイティブプログラミングの利点を維持しながらプラットフォーム間でコードを共有できる、JetBrainsによって構築されたオープンソース技術です。開発者は必要なだけコードを再利用し、必要に応じてネイティブコードを記述し、共有Kotlinコードを任意のプロジェクトにシームレスに統合できます。モダンで宣言型のクロスプラットフォームUIフレームワークである<a
                        href="https://www.jetbrains.com/lp/compose-multiplatform/">Compose Multiplatform</a>とKotlinを組み合わせることで、UIを含むアプリコードの最大100%を共有できます。</p>
            <p>
                <control>プログラミング言語:</control>
                Kotlin。
            </p>
            <p>
                <control>モバイルアプリの例:</control>
                Duolingo、McDonald's、Netflix、Forbes、9GAG、Cash App、Philips。<a
                    href="https://kotlinlang.org/case-studies/?type=multiplatform">Kotlin Multiplatformの導入事例をもっと見る</a>。
            </p>
            <p>
                <control>主な特徴:</control>
            </p>
            <list>
                <li><p>開発者は、必要に応じてネイティブコードを保持しながら、Android、iOS、Web、デスクトップ、サーバーサイドにわたってコードを再利用できます。</p></li>
                <li><p>Kotlin Multiplatformはあらゆるプロジェクトにシームレスに統合できます。開発者は、ネイティブ開発とクロスプラットフォーム開発の双方の利点を最大限に活かしながら、プラットフォーム固有のAPIを利用できます。</p></li>
                <li><p><a href="https://www.jetbrains.com/lp/compose-multiplatform/">Compose Multiplatform</a>により、開発者は完全なコード共有の柔軟性を手に入れ、ロジックとUIの両方を共有できます。
                </p></li>
                <li><p>すでにAndroid開発でKotlinを使用している場合、コードベースに新しい言語を導入する必要はありません。Kotlinのコードと専門知識を再利用できるため、他の技術と比較してKotlin Multiplatformへの移行リスクを低く抑えられます。</p></li>
            </list>
            <p>このクロスプラットフォームモバイル開発フレームワークは本リストの中で最も新しい部類に入りますが、成熟したコミュニティを持っています。2023年11月、JetBrainsはこれを安定版（Stable）に昇格させました。Google I/O 2024において、Googleは<a
                        href="https://android-developers.googleblog.com/2024/05/android-support-for-kotlin-multiplatform-to-share-business-logic-across-mobile-web-server-desktop.html">AndroidとiOS間でのビジネスロジックの共有にKotlin Multiplatformを使用することを公式にサポート</a>すると発表しました。定期的に更新される<a href="get-started.topic">ドキュメント</a>とコミュニティサポートにより、いつでも疑問に対する答えを見つけることができます。さらに、多くの<a
                        href="https://kotlinlang.org/case-studies/?type=multiplatform">グローバル企業やスタートアップが、ネイティブ同等のユーザー体験を提供するマルチプラットフォームアプリの開発にKotlin Multiplatformをすでに活用</a>しています。</p>
            <p><a href="https://www.jetbrains.com/help/kotlin-multiplatform-dev/get-started.html"><img
                    src="kmp-journey-start.svg" alt="Kotlin Multiplatformの旅を始めましょう" width="700"/></a></p>
        </chapter>
        <chapter title="Flutter" id="flutter">
            <p>Googleは2017年5月のGoogle I/OでFlutterをプレビュー公開し、2018年12月に安定版バージョン1.0をリリースしました
                （<a href="https://developers.googleblog.com/2018/12/flutter-10-googles-portable-ui-toolkit.html">Flutter 1.0: Google's Portable UI Toolkit</a>）。
                Flutterを使用すると、単一のコードベースからモバイル、Web、デスクトップアプリを構築できます。</p>
            <p>
                <control>プログラミング言語:</control>
                Dart。
            </p>
            <p>
                <control>モバイルアプリの例:</control>
                eBay Motors、Alibaba、Google Pay、ByteDanceのアプリ。
            </p>
            <p>
                <control>主な特徴:</control>
            </p>
            <list>
                <li><p>Flutterのホットリロード機能により、再コンパイルすることなくコードを変更してすぐにアプリケーションの変更内容を確認できます。</p></li>
                <li><p>Flutterは、デジタル体験の構築を支援するGoogleのデザインシステム「Material Design」をサポートしています。アプリ構築時には、見た目や動作に関する多様なウィジェットを利用できます。</p></li>
                <li><p>FlutterはWebブラウザ技術に依存しません。代わりに、ウィジェットを描画するための独自のレンダリングエンジンを備えています。</p></li>
            </list>
            <p>Flutterには世界中に比較的活発なユーザーコミュニティが存在し、多くの開発者に広く利用されています。
                <a href="https://insights.stackoverflow.com/trends?tags=flutter%2Creact-native">Stack Overflow Trends</a>によると、該当タグの使用数増加に基づき、Flutterの利用は時間とともに増加傾向にあります。</p>
            <note>
                <p>クロスプラットフォーム開発において最適な選択を行えるよう、それぞれの強みを理解するために<a href="kotlin-multiplatform-flutter.md">Kotlin MultiplatformとFlutterを詳しく比較</a>してください。</p>
            </note>
        </chapter>
        <chapter title="React Native" id="react-native">
            <p>Facebook（現Meta）は2015年3月にiOS向けReact Nativeをオープンソース化し
                （<a href="https://engineering.fb.com/2015/03/26/android/react-native-bringing-modern-web-techniques-to-mobile/">React Native: Bringing modern web techniques to mobile</a>）、
                続いて2015年9月にAndroidサポートを提供しました
                （<a href="https://engineering.fb.com/2015/09/14/developer-tools/react-native-for-android-how-we-built-the-first-cross-platform-react-native-app/">React Native for Android</a>）。
                これはFacebookのJavaScriptライブラリであるReactに基づいており、ネイティブレンダリングされるクロスプラットフォームモバイルアプリを構築できます。</p>
            <p>
                <control>プログラミング言語:</control>
                JavaScript。
            </p>
            <p>
                <control>モバイルアプリの例:</control>
                React Nativeは、MicrosoftのOffice、Skype、Xbox Game Pass、MetaのFacebook、デスクトップ版Messenger、Oculusなどで使用されています。詳細は<a href="https://reactnative.dev/showcase">React Nativeのショーケース</a>をご覧ください。
            </p>
            <p>
                <control>主な特徴:</control>
            </p>
            <list>
                <li><p>Fast Refresh機能により、開発者はReactコンポーネントの変更を即座に確認できます。</p></li>
                <li><p>React Nativeの強みの1つはUIへの注力です。ReactプリミティブがプラットフォームネイティブのUIコンポーネントとしてレンダリングされるため、カスタマイズ可能でレスポンシブなユーザーインターフェースを構築できます。</p></li>
                <li><p>バージョン0.62以降では、React NativeとモバイルアプリデバッガーFlipperの統合がデフォルトで有効になっています。FlipperはAndroid、iOS、React Nativeアプリのデバッグに使用され、ログビューア、インタラクティブなレイアウトインスペクター、ネットワークインスペクターなどのツールを提供します。</p></li>
            </list>
            <p>最も人気のあるクロスプラットフォームアプリ開発フレームワークの1つであるReact Nativeには、技術的知識を共有する大規模で強固な開発者コミュニティがあります。このコミュニティのおかげで、同フレームワークを使用したモバイルアプリ構築時に必要なサポートを得ることができます。</p>
        </chapter>
        <chapter title="Ionic" id="ionic">
            <p>Ionicは、2013年後半に最初のAlpha版を公開し
                （<a href="https://ionicframework.com/docs/v1/overview/">Ionic Framework v1 overview</a>）、続いて2015年5月に安定版v1.0をリリースしたオープンソースのモバイルUIツールキットです。Angular、React、Vueフレームワークとの統合により、HTML、CSS、JavaScriptなどのWeb技術を使用して単一のコードベースからクロスプラットフォームモバイルアプリケーションを構築するのを支援します。</p>
            <p>
                <control>プログラミング言語:</control>
                JavaScript。
            </p>
            <p>
                <control>モバイルアプリの例:</control>
                T-Mobile、BBC（子ども向け＆教育アプリ）、EA Games。
            </p>
            <p>
                <control>主な特徴:</control>
            </p>
            <list>
                <li><p>IonicはモバイルOS向けに特別に設計されたSaaS UIフレームワークに基づいており、アプリケーション構築のための多様なUIコンポーネントを提供します。</p></li>
                <li><p>Ionicフレームワークは、CordovaおよびCapacitorプラグインを使用して、カメラ、フラッシュライト、GPS、オーディオレコーダーなどのデバイス内蔵機能へのアクセスを提供します。</p></li>
                <li><p>Ionicには専用のコマンドラインインターフェース（Ionic CLI）があり、Ionicアプリケーションを構築するための定番ツールとして機能します。</p></li>
            </list>
            <p>Ionic Framework Forumでは活発なやり取りが常に行われており、コミュニティメンバー同士が知識を共有し、開発上の課題を克服し合っています。</p>
        </chapter>
        <chapter title=".NET MAUI" id="net-maui">
            <p>.NET Multi-platform App UI（.NET MAUI）は2022年5月23日に一般提供（General Availability）を開始した、Microsoftが所有するフレームワークです
                （<a href="https://devblogs.microsoft.com/dotnet/introducing-dotnet-maui-one-codebase-many-platforms/">Introducing .NET MAUI – One Codebase, Many Platforms</a>）。C#とXAMLを使用してネイティブなモバイルアプリおよびデスクトップアプリを作成できます。.NET MAUIは、Xamarinがサポートするプラットフォーム向けのネイティブコントロールを提供する機能の1つであったXamarin.Formsの進化版です。</p>
            <p>
                <control>プログラミング言語:</control>
                C#、XAML。
            </p>
            <p>
                <control>モバイルアプリの例:</control>
                NBC Sports Next、Escola Agil、Irth Solutions。
            </p>
            <p>
                <control>主な特徴:</control>
            </p>
            <list>
                <li><p>.NET MAUIは、GPS、加速度計、バッテリー状態、ネットワーク状態などのネイティブデバイス機能にアクセスするためのクロスプラットフォームAPIを提供します。</p></li>
                <li><p>マルチターゲティングを使用してAndroid、iOS、macOS、Windowsをターゲットにできる単一のプロジェクトシステムが用意されています。</p></li>
                <li><p>.NETホットリロードのサポートにより、開発者はアプリの実行中にマネージドソースコードを変更できます。</p></li>
            </list>
            <p>.NET MAUIは比較的新しいフレームワークですが、すでに開発者の間で支持を集めており、Stack OverflowやMicrosoft Q&amp;Aに活発なコミュニティが存在します。</p>
        </chapter>
        <chapter title="Uno Platform" id="uno-platform">
            <p>Uno Platformは、C#とXAMLを使用して単一の.NETコードベースからモバイル、デスクトップ、組み込み、WebAssemblyアプリを構築するためのオープンソースのテクノロジースタックです。WinUIおよびUWPプログラミングモデルをWindows以外のプラットフォームにもたらし、開発者が自身のスキルとコードを再利用できるようにします。</p>
            <p>
                <control>プログラミング言語:</control>
                C#、XAML。
            </p>
            <p>
                <control>アプリの例:</control>
                ToyotaおよびKahuaの移行アプリ、TradeZero、SkiaSharpベースのエンタープライズアプリケーション。
            </p>
            <p>
                <control>主な特徴:</control>
            </p>
            <list>
                <li><p>Uno Platformにより、開発者は単一のUIとビジネスロジック層をAndroid、iOS、WebAssembly（WASM）、macOS、Linux、Windowsなどのプラットフォーム間で共有しながら、ネイティブプラットフォームの機能にアクセスできます。単一のコードベースとプロジェクト構造をサポートし、WinUI互換APIを使用して同じアプリケーションを複数プラットフォーム上で実行するためのマルチターゲティングが使用されます。</p></li>
                <li><p>Uno Platform Studioは、Hot Designと呼ばれるビジュアルデザイナー、C#およびXAML向けのHot Reload、そしてAIコーディングエージェント用のMCPツールを提供します。</p></li>
            </list>
            <p>Uno Platformは強力なオープンソースコミュニティを有しており、特にすでに.NETエコシステムに投資しているチームによるエンタープライズ向けや基幹業務（LOB）アプリケーションで広く採用されています。</p>
        </chapter>
        <chapter title="NativeScript" id="nativescript">
            <p>NativeScriptは2014年6月にTelerikによって発表され
                （<a href="https://www.telerik.com/blogs/announcing-nativescript---cross-platform-framework-for-building-native-mobile-applications">Announcing NativeScript</a>）、
                2015年5月4日に最初の安定版1.0リリースに到達しました
                （<a href="https://blog.nativescript.org/nativescript-first-public-release/">NativeScript First Public Beta Release</a>）。NativeScriptを使用すると、JavaScriptや、TypeScriptのようなJavaScriptにトランスパイルされる言語、およびAngularやVue.jsといったフレームワークを使用してAndroidおよびiOSモバイルアプリを構築できます。</p>
            <p>
                <control>プログラミング言語:</control>
                JavaScript、TypeScript。
            </p>
            <p>
                <control>モバイルアプリの例:</control>
                Daily Nanny、Strudel、Breethe。
            </p>
            <p>
                <control>主な特徴:</control>
            </p>
            <list>
                <li><p>NativeScriptにより、開発者はネイティブのAndroidおよびiOS APIに容易にアクセスできます。</p></li>
                <li><p>このフレームワークはプラットフォームネイティブのUIをレンダリングします。NativeScriptで構築されたアプリは、WebView（Androidアプリケーションがアプリ内にWebコンテンツを表示できるようにするAndroid OSのシステムコンポーネント）に依存することなく、ネイティブデバイス上で直接動作します。</p></li>
                <li><p>NativeScriptは多様なプラグインと構築済みのアプリテンプレートを提供しており、サードパーティ製ソリューションの必要性を排除します。</p></li>
            </list>
            <p>NativeScriptはJavaScriptやAngularなどのよく知られたWeb技術に基づいているため、多くの開発者がこのフレームワークを選択しています。ただし、通常は中小企業やスタートアップで主に使用されています。</p>
        </chapter>
    </chapter>
    <chapter title="プロジェクトに適したクロスプラットフォームアプリ開発フレームワークをどのように選ぶべきか？"
             id="how-do-you-choose-the-right-cross-platform-app-development-framework-for-your-project">
        <p>上記で挙げたもの以外にもクロスプラットフォームフレームワークは存在し、今後も新しいツールが市場に登場し続けるでしょう。幅広い選択肢がある中で、次のプロジェクトに最適なツールをどのように見つければよいでしょうか？ 最初のステップは、プロジェクトの要件と目標を理解し、将来のアプリがどのような姿になるのかを明確にイメージすることです。次に、ビジネスに最適な選択を行えるよう、以下の重要な要素を考慮するとよいでしょう。</p>
        <chapter title="1. チームの専門知識" id="1-the-expertise-of-your-team">
            <p>クロスプラットフォームモバイル開発フレームワークごとに、ベースとなるプログラミング言語は異なります。フレームワークを採用する前に、どのようなスキルが必要かを確認し、モバイルエンジニアチームがそれを扱うための十分な知識と経験を持っているか確かめてください。</p>
            <p>たとえば、チームに優秀なJavaScript開発者が揃っており、新しい技術を導入するための十分なリソースがない場合は、React Nativeのようにその言語を使用するフレームワークを選択する価値があるかもしれません。</p>
        </chapter>
        <chapter title="2. ベンダーの信頼性とサポート" id="2-vendor-reliability-and-support">
            <p>フレームワークのメンテナーが長期にわたってサポートを継続してくれるかどうかを確認することは重要です。検討しているフレームワークを開発・サポートしている企業について詳しく調べ、それらを使用して構築されたモバイルアプリを確認してください。</p>
        </chapter>
        <chapter title="3. UIのカスタマイズ性" id="3-ui-customization">
            <p>将来のアプリにとってユーザーインターフェースがどれほど重要かに応じて、特定のフレームワークを使用してUIをどれだけ簡単にカスタマイズできるかを把握しておく必要があるかもしれません。たとえば、Kotlin Multiplatformは、JetBrainsによるモダンで宣言型のクロスプラットフォームUIフレームワークである<a href="https://www.jetbrains.com/lp/compose-multiplatform/">Compose Multiplatform</a>により、完全なコード共有の柔軟性を提供します。これはKotlinとJetpack Composeに基づいており、開発者はAndroid、iOS、Web、デスクトップ（JVM経由）間でUIを共有できます。</p>
            <p><a href="https://www.jetbrains.com/compose-multiplatform/"><img src="explore-compose.svg"
                                                                               alt="Compose Multiplatformを詳しく見る"
                                                                               width="700"/></a></p>
        </chapter>
        <chapter title="4. フレームワークの成熟度" id="4-framework-maturity">
            <p>候補となるフレームワークの公開APIやツールがどのくらいの頻度で変更されるかを調べてください。たとえば、ネイティブOSコンポーネントへの一部の変更が、内部的なクロスプラットフォームの挙動を損なうことがあります。モバイルアプリ開発フレームワークを使用する際に直面する可能性のある潜在的な課題を認識しておく方が賢明です。また、GitHubを閲覧して、そのフレームワークにどれだけのバグが存在し、それらのバグがどのように処理されているかを確認することもできます。</p>
        </chapter>
        <chapter title="5. フレームワークの機能・性能" id="5-framework-capabilities">
            <p>フレームワークにはそれぞれ固有の機能と制限があります。フレームワークがどのような機能やツールを提供しているかを把握することは、最適なソリューションを見極める上で不可欠です。コードアナライザーやユニットテストフレームワークは備わっているか？ アプリのビルド、デバッグ、テストをどれほど迅速かつ容易に行えるか？ といった点を確認しましょう。</p>
        </chapter>
        <chapter title="6. セキュリティ" id="6-security">
            <p>決済システムを含むバンキングアプリやEコマースアプリなど、ビジネスにとって極めて重要なモバイルアプリを構築する場合、セキュリティとプライバシーは特に重要です。<a
                        href="https://owasp.org/www-project-mobile-top-10/">OWASP Mobile Top 10</a>によると、モバイルアプリケーションにとって最も重大なセキュリティリスクには、安全でないデータストレージや認証・認可の不備などが含まれます。</p>
            <p>選択するマルチプラットフォームモバイル開発フレームワークが、必要なレベルのセキュリティを提供していることを確認する必要があります。これを行う1つの方法は、フレームワークの課題追跡システム（Issue Tracker）が一般公開されている場合、そこにあるセキュリティ関連のチケットを確認することです。</p>
        </chapter>
        <chapter title="7. 学習教材・リソース" id="7-educational-materials">
            <p>フレームワークに関する利用可能な学習リソースの量と質も、実際に使用したときの体験がどれほどスムーズなものになるかを把握するのに役立ちます。充実した公式<a href="get-started.topic">ドキュメント</a>、オンラインおよびオフラインのカンファレンス、学習コースなどは、必要なときに製品に関する重要な情報を十分に見つけられることを示す良い兆候です。</p>
            <p>たとえば、弊社では<a href="kmp-learning-resources.md">Kotlin Multiplatformの包括的な学習教材リスト</a>をまとめています。</p>
        </chapter>
    </chapter>
    <chapter title="まとめ" id="key-takeaways">
        <p>これらの要素を考慮せずに、個別のニーズに最も適したクロスプラットフォームモバイル開発フレームワークを選択することは困難です。将来のアプリケーションの要件を精査し、さまざまなフレームワークの機能と比較検討してください。そうすることで、高品質なアプリの提供を支援する適切なクロスプラットフォームソリューションを見つけることができます。</p>
    </chapter>
    <chapter title="よくある質問" id="frequently-asked-questions">
        <p>
            <control>Q: クロスプラットフォームアプリ開発フレームワークとは何ですか？</control>
        </p>
        <p>A: クロスプラットフォームアプリ開発フレームワークとは、共有コードを用いて複数のプラットフォーム向けにアプリを構築するためのツールとライブラリのセットです。必要に応じてプラットフォーム固有のコードを記述できるようにしながら、Android、iOS、デスクトップ、Webなどのプラットフォームをサポートします。</p>
        <p>
            <control>Q: なぜ複数のクロスプラットフォームアプリ開発フレームワークが存在するのですか？</control>
        </p>
        <p>A: プロジェクトによって要件が異なるため、複数のクロスプラットフォームアプリ開発フレームワークが存在します。これらのフレームワークは、ツーリング、サポートされるプラットフォーム、エコシステムの成熟度などの面でそれぞれ異なっています。</p>
        <p>
            <control>Q: クロスプラットフォームアプリ開発フレームワークが人気を集める要因は何ですか？</control>
        </p>
        <p>A: 強力なツーリング、わかりやすいドキュメント、信頼性の高いプラットフォームサポート、活発なコミュニティを提供することで、クロスプラットフォームアプリ開発フレームワークは人気を集めます。また、広く利用され、定期的にメンテナンスされているフレームワークは、長期にわたって人気を維持しやすくなります。</p>
        <p>
            <control>Q: クロスプラットフォームアプリ開発フレームワークはモバイルアプリ専用ですか？</control>
        </p>
        <p>A: いいえ。多くのクロスプラットフォームアプリ開発フレームワークは主にモバイルアプリ向けに使用されますが、そのアーキテクチャやサポートされるターゲットによっては、Webやデスクトップなどの追加プラットフォームをサポートできるものもあります。</p>
        <p>
            <control>Q: クロスプラットフォームアプリ開発フレームワークはネイティブプラットフォームの機能をサポートしていますか？</control>
        </p>
        <p>A: はい。ほとんどのクロスプラットフォームアプリ開発フレームワークは、プラットフォームAPI、プラグイン、またはブリッジメカニズムを通じて、ネイティブプラットフォームの機能へのアクセスを提供します。これにより、アプリケーションフレームワークは共通のコードを共有しながら、プラットフォーム固有の機能をサポートできます。</p>
        <p>
            <control>Q: 開発者はさまざまなクロスプラットフォームアプリ開発フレームワークをどのように評価すべきですか？</control>
        </p>
        <p>A: 開発者は、プラットフォームサポート、ツールの品質、エコシステムの成熟度、パフォーマンスの要件、および長期的な保守性に基づいてクロスプラットフォームアプリ開発フレームワークを評価すべきです。また、各アプリケーションフレームワークがネイティブAPIとどれだけ適切に統合できるか、チームのスキルやワークフローに適合しているかを考慮することも有益です。</p>
    </chapter>
</topic>