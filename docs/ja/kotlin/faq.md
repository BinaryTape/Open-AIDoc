[//]: # (title: FAQ)

<web-summary>Kotlin は、JetBrains によって開発された簡潔なマルチプラットフォームプログラミング言語です。</web-summary>

### Kotlin とは何ですか？ {id="what-is-kotlin"}

Kotlin は、JVM、Android、JavaScript、Wasm、および Native をターゲットとするオープンソースの静的型付けプログラミング言語です。 
[JetBrains](https://www.jetbrains.com) によって開発されています。プロジェクトは 2010 年に開始され、ごく初期からオープンソースとして公開されていました。
最初の公式 1.0 リリースは 2016 年 2 月でした。 

### Kotlin の現在のバージョンは何ですか？ {id="what-is-the-current-version-of-kotlin"}

現在リリースされているバージョンは %kotlinVersion%（%kotlinReleaseDate% 公開）です。  
詳細については [GitHub](https://github.com/jetbrains/kotlin) をご覧ください。

### Kotlin は無料ですか？ {id="is-kotlin-free"}

はい。Kotlin は無料であり、これまでも無料でしたし、今後も無料であり続けます。Apache 2.0 ライセンスの下で開発されており、ソースコードは [GitHub](https://github.com/jetbrains/kotlin) で入手できます。

### Kotlin はオブジェクト指向言語ですか、それとも関数型言語ですか？ {id="is-kotlin-an-object-oriented-language-or-a-functional-one"}

Kotlin はオブジェクト指向と関数型の両方の言語構造を持っています。OO（オブジェクト指向）と FP（関数型プログラミング）の両方のスタイルで使用することも、両方の要素を混在させて使用することもできます。
高階関数、関数型、ラムダ式などの機能をファーストクラスでサポートしているため、関数型プログラミングを実践または探求している場合にも、Kotlin は優れた選択肢となります。

### Java プログラミング言語と比較して、Kotlin にはどのような利点がありますか？ {id="what-advantages-does-kotlin-give-me-over-the-java-programming-language"}

Kotlin はより簡潔です。大まかな見積もりでは、コード行数をおよそ 40% 削減できるとされています。
また、型安全性も向上しています。たとえば、非 null 許容型（non-nullable types）のサポートにより、アプリケーションで NPE（NullPointerException）が発生するリスクが低減されます。
さらに、スマートキャスト、高階関数、拡張関数、レシーバ付きラムダなどの機能により、表現力豊かなコードを作成できるだけでなく、DSL の構築も容易になります。
 
### Kotlin は Java プログラミング言語と互換性がありますか？ {id="is-kotlin-compatible-with-the-java-programming-language"}

はい。Kotlin は Java プログラミング言語と 100% 相互運用可能であり、既存のコードベースが Kotlin と適切に連携できるように重点が置かれています。[Java から Kotlin コードを呼び出す](java-to-kotlin-interop.md)ことも、[Kotlin から Java コードを呼び出す](java-interop.md)ことも容易です。これにより、導入がはるかに簡単かつ低リスクになります。また、[IDE に組み込まれた自動 Java-to-Kotlin コンバーター](mixing-java-kotlin-intellij.md#convert-java-files-to-kotlin)も用意されており、既存コードの移行を簡素化できます。

### Kotlin は何に使用できますか？ {id="what-can-i-use-kotlin-for"}

Kotlin は、バックエンド、クライアントサイド Web、Android、マルチプラットフォームライブラリなど、あらゆる種類の開発に使用できます。
Kotlin/Native の開発に伴い、組み込みシステム、macOS、iOS などの他のプラットフォームもサポートされています。
モバイルやサーバーサイドのアプリケーション、JavaScript や JavaFX を使用したクライアントサイド、データサイエンスなど、Kotlin は幅広い用途で利用されています。

### Android 開発に Kotlin を使用できますか？ {id="can-i-use-kotlin-for-android-development"}

はい。Kotlin は Android のファーストクラス言語としてサポートされています。Basecamp や Pinterest など、すでに何百ものアプリケーションが Android で Kotlin を使用しています。詳細については、[Android 開発のリソース](android-overview.md)をご覧ください。

### バックエンド開発に Kotlin を使用できますか？ {id="can-i-use-kotlin-for-backend-development"}

はい。Kotlin は JVM と 100% 互換性があるため、Spring Boot、vert.x、JSF などの既存のフレームワークをどれでも使用できます。さらに、[Ktor](https://github.com/kotlin/ktor) のように Kotlin で書かれた専用フレームワークもあります。
詳細については、[バックエンド開発の概要](server-overview.md)をご覧ください。

### Web 開発に Kotlin を使用できますか？ {id="can-i-use-kotlin-for-web-development"}

はい。バックエンド Web 開発では、Kotlin は [Ktor](https://ktor.io/) や [Spring](https://spring.io/) などのフレームワークとうまく連携し、効率的にサーバーサイドアプリケーションを構築できます。さらに、クライアントサイド Web 開発には Kotlin/Wasm を使用できます。
詳しくは [Kotlin/Wasm 入門](wasm-get-started.md)をご覧ください。

### デスクトップ開発に Kotlin を使用できますか？ {id="can-i-use-kotlin-for-desktop-development"}

はい。JavaFX、Swing など、任意の Java UI フレームワークを使用できます。
また、[TornadoFX](https://github.com/edvin/tornadofx) などの Kotlin 専用フレームワークもあります。

### ネイティブ開発に Kotlin を使用できますか？ {id="can-i-use-kotlin-for-native-development"}

はい。Kotlin/Native が Kotlin の一部として利用可能です。Kotlin を VM なしで実行できるネイティブコードにコンパイルします。
一般的なデスクトップおよびモバイルプラットフォーム、さらには一部の IoT デバイスでも試すことができます。
詳細については、[Kotlin/Native のドキュメント](native-overview.md)をご覧ください。

### Kotlin をサポートしている IDE は何ですか？ {id="what-ides-support-kotlin"}

Kotlin は、JetBrains が開発した公式 Kotlin プラグインを通じて、[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) および [Android Studio](https://developer.android.com/kotlin/get-started) で最初から完全にサポートされています。
また、Kotlin Language Server をベースにした公式の [Visual Studio Code 向け Kotlin by JetBrains 拡張機能](kotlin-lsp.md#kotlin-in-visual-studio-code)（現在 [Alpha](components-stability.md#stability-levels-explained) 段階）をインストールすることもできます。

その他の IDE やコードエディターでは、コミュニティがサポートするプラグインのみが提供されています。

ブラウザ上で Kotlin コードを記述、実行、共有できる [Kotlin Playground](https://play.kotlinlang.org) もお試しいただけます。
さらに、アプリケーションのコンパイルと実行を直接サポートする[コマンドラインコンパイラ](command-line.md)も利用可能です。
  
### Kotlin をサポートしているビルドツールは何ですか？ {id="what-build-tools-support-kotlin"}

JVM サイドでの主なビルドツールには、[Gradle](gradle.md) や [Maven](maven.md) があります。
クライアントサイド JavaScript をターゲットとするビルドツールも利用可能です。

### Kotlin は何にコンパイルされますか？ {id="what-does-kotlin-compile-down-to"}

JVM をターゲットとする場合、Kotlin は Java 互換のバイトコードを生成します。

JavaScript をターゲットとする場合、Kotlin は設定されたターゲットに応じて ES5、ES2015、または ES2020 のコードを生成できます。
生成されたコードは、AMD や CommonJS などのモジュールシステムと互換性があります。

Native をターゲットとする場合、Kotlin は（LLVM を介して）プラットフォーム固有のコードを生成します。

### Kotlin はどのバージョンの JVM をターゲットにしていますか？ {id="which-versions-of-jvm-does-kotlin-target"}

Kotlin では、実行対象の JVM バージョンを選択できます。デフォルトでは、Kotlin/JVM コンパイラは Java 8 互換のバイトコードを生成します。
新しいバージョンの Java で利用可能な最適化を活用したい場合は、ターゲットとする Java バージョンを 9 から 28 の間で明示的に指定できます。ただし、その場合、生成されたバイトコードはそれより古いバージョンでは実行できない可能性があることに注意してください。
[Kotlin 1.5](whatsnew15.md#new-default-jvm-target-1-8) 以降、コンパイラは Java 8 未満のバージョンと互換性のあるバイトコードの生成をサポートしていません。

### Kotlin は難しいですか？ {id="is-kotlin-hard"}

Kotlin は、Java、C#、JavaScript、Scala、Groovy などの既存の言語からインスピレーションを受けています。Kotlin を学びやすく設計し、誰でもすぐに使い始めて数日で Kotlin を読み書きできるように配慮されています。
慣用的な Kotlin（idiomatic Kotlin）の習得や、より高度な機能の利用にはもう少し時間がかかるかもしれませんが、全体として複雑な言語ではありません。  
詳細については、[学習資料](learning-materials-overview.md)をご覧ください。
 
### どのような企業が Kotlin を使用していますか？ {id="what-companies-are-using-kotlin"}
 
Kotlin を使用している企業は多すぎてリストしきれませんが、ブログ記事、GitHub リポジトリ、講演などを通じて Kotlin の使用を公に公表している代表的な企業には、[Square](https://medium.com/square-corner-blog/square-open-source-loves-kotlin-c57c21710a17)、[Pinterest](https://www.youtube.com/watch?v=mDpnc45WwlI)、[Basecamp](https://signalvnoise.com/svn3/using-kotlin-to-make-android-apis-fun-again/) などがあります。
 
### 誰が Kotlin を開発していますか？ {id="who-develops-kotlin"}

Kotlin は、[JetBrains（現在のチーム規模は 100 名以上）](https://www.jetbrains.com/)のエンジニアチームによって開発されています。
リード言語デザイナーは Michail Zarečenskij です。コアチームに加えて、GitHub 上には 250 名を超える外部コントリビューターも存在します。

### Kotlin について詳しく学ぶにはどこに行けばよいですか？ {id="where-can-i-learn-more-about-kotlin"}

まずは[公式ウェブサイト](https://kotlinlang.org)から始めるのが最適です。
Kotlin を使い始めるには、[公式 IDE](kotlin-ide.md) のいずれかをインストールするか、[オンラインで試す](https://play.kotlinlang.org)ことができます。

### Kotlin に関する書籍はありますか？ {id="are-there-any-books-on-kotlin"}

Kotlin に関する書籍は数多く出版されています。そのうちのいくつかはレビュー済みで、入門用として推奨できる書籍が [書籍](books.md) ページにリストされています。その他の書籍については、[kotlin.link](https://kotlin.link/) にあるコミュニティ管理のリストをご覧ください。

### Kotlin のオンラインコースはありますか？ {id="are-any-online-courses-available-for-kotlin"}

JetBrains Academy の [Kotlin Core トラック](https://hyperskill.org/tracks?category=4&utm_source=jbkotlin_hs&utm_medium=referral&utm_campaign=kotlinlang-docs&utm_content=button_1&utm_term=22.03.23)を利用すれば、実際に動作するアプリケーションを作成しながら、Kotlin のすべての基礎を学ぶことができます。

受講できるその他のコース例:
* Kevin Jones 氏による [Pluralsight コース: Getting Started with Kotlin](https://www.pluralsight.com/courses/kotlin-getting-started)
* Hadi Hariri 氏による [O'Reilly コース: Introduction to Kotlin Programming](https://www.oreilly.com/library/view/introduction-to-kotlin/9781491964125/)

また、公式 [YouTube チャンネル](https://www.youtube.com/c/Kotlin) でも他のチュートリアルやコンテンツをご覧いただけます。

### Kotlin にはコミュニティがありますか？ {id="does-kotlin-have-a-community"}

はい！Kotlin には非常に活気のあるコミュニティがあります。Kotlin 開発者は、[Kotlin フォーラム](https://discuss.kotlinlang.org)、[StackOverflow](https://stackoverflow.com/questions/tagged/kotlin)、そしてより活発には [Kotlin Slack](https://slack.kotlinlang.org)（2020 年 4 月時点で約 30,000 人のメンバー）に集まっています。

### Kotlin のイベントはありますか？ {id="are-there-kotlin-events"}
 
はい！Kotlin に特化したユーザーグループやミートアップが数多く存在します。[ウェブサイトに一覧](https://kotlinlang.org/user-groups/user-group-list.html)が掲載されています。
さらに、コミュニティ主催の [Kotlin Nights](kotlin-night-guidelines.md) イベントが世界各地で開催されています。

### Kotlin のカンファレンスはありますか？ {id="is-there-a-kotlin-conference"}

はい！[KotlinConf](https://kotlinconf.com/) は JetBrains が主催する年次カンファレンスで、世界中から開発者、熱狂的なファン、エキスパートが集まり、Kotlin に関する知識や経験を共有します。

技術セッションやワークショップに加えて、KotlinConf ではネットワーキングの機会、コミュニティとの交流、ソーシャルイベントも提供され、参加者は仲間の Kotliner とつながり、アイデアを交換できます。
Kotlin エコシステム内でのコラボレーションとコミュニティ形成を促進するためのプラットフォームとして機能しています。

また、Kotlin は世界各地のさまざまなカンファレンスでも取り上げられています。
[今後の講演一覧はウェブサイト](https://kotlinlang.org/community/talks.html?time=upcoming)でご確認いただけます。

### Kotlin はソーシャルメディアにアカウントがありますか？ {id="is-kotlin-on-social-media"}

はい。 
[Kotlin YouTube チャンネル](https://www.youtube.com/c/Kotlin)をチャンネル登録し、[Twitter](https://twitter.com/kotlin) または [Bluesky](https://bsky.app/profile/kotlinlang.org) で Kotlin をフォローしてください。

### 他に Kotlin のオンラインリソースはありますか？ {id="any-other-online-kotlin-resources"}

ウェブサイトには、コミュニティメンバーによる [Kotlin Digests](https://kotlin.link)、[ニュースレター](http://kotlinweekly.net)、[ポッドキャスト](https://talkingkotlin.com)など、多数の[オンラインリソース](https://kotlinlang.org/community/)が掲載されています。

### 高解像度の Kotlin ロゴはどこで入手できますか？ {id="where-can-i-get-an-hd-kotlin-logo"}

ロゴは[こちら](https://resources.jetbrains.com/storage/products/kotlin/docs/kotlin_logos.zip)からダウンロードできます。
ロゴを使用する際は、アーカイブ内の `guidelines.pdf` に記載された簡単なルールおよび [Kotlin ブランド使用ガイドライン](https://kotlinfoundation.org/guidelines/)に従ってください。

詳細については、[Kotlin ブランドアセット](kotlin-brand-assets.md)に関するページをご覧ください。