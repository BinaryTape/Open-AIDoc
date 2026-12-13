[//]: # (title: Kotlin Multiplatformのサンプル)
<show-structure for="none"/>

これは、Kotlin Multiplatformの堅牢でユニークな応用例を紹介することを目的とした、厳選されたプロジェクトのリストです。

> 現在、このページへのコントリビューションは受け付けていません。
> ご自身のプロジェクトをKotlin Multiplatformのサンプルとして掲載したい場合は、GitHubで[kotlin-multiplatform-sample](https://github.com/topics/kotlin-multiplatform-sample)トピックを使用してください。
> トピックにプロジェクトを追加する方法については、[GitHubのドキュメント](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics#adding-topics-to-your-repository)を参照してください。
>
{style="note"}

プロジェクトによっては、ユーザーインターフェースにCompose Multiplatformを使用してコードのほぼすべてを共有しているものもあります。
また、ユーザーインターフェースにはネイティブコードを使用し、データモデルやアルゴリズムのみを共有しているプロジェクトもあります。
完全に新しいKotlin Multiplatformアプリケーションを作成する場合は、[Webウィザード](https://kmp.jetbrains.com)を使用することをお勧めします。

GitHubの[kotlin-multiplatform-sample](https://github.com/topics/kotlin-multiplatform-sample)トピックから、さらに多くのサンプルプロジェクトを見つけることができます。
エコシステム全体を探索するには、[kotlin-multiplatform](https://github.com/topics/kotlin-multiplatform)トピックを確認してください。

### JetBrains公式サンプル {id="jetbrains-official-samples"}

<table>
    
<tr>
<td>名前</td>
        <td>説明</td>
        <td>共有されている内容</td>
        <td>主なライブラリ</td>
        <td>ユーザーインターフェース</td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/JetBrains/kotlinconf-app">KotlinConf公式アプリケーション</a></strong>
        </td>
        <td><a href="https://kotlinconf.com/">KotlinConf</a>のコンパニオンアプリケーションです。
            Android、iOS、デスクトップ、Web用のクライアントアプリケーションは、Compose Multiplatformによる共通UIで構築されています。
            バックエンドアプリケーションは、<a href="https://ktor.io/">Ktor</a>サーバーサイドフレームワーク
            と<a href="https://www.jetbrains.com/help/exposed/home.html">Exposed</a>データベースライブラリによって動作しています。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>モデル</li>
                <li>ネットワーキング</li>
                <li>データストレージ</li>
            </list>
        </td>
        <td>
            <list>
                <li><code>kotlinx-serialization</code></li>
                <li><code>kotlinx-datetime</code></li>
                <li><code>kotlinx-coroutines</code></li>
                <li><code>ktor-client</code></li>
                <li><code>ktor-server</code></li>
                <li><code>multiplatform-settings</code></li>
            </list>
        </td>
        <td>
            <list>
                <li>Android上のJetpack Compose</li>
                <li>iOS、デスクトップ、Web上のCompose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer">Image Viewer</a></strong>
        </td>
        <td>写真の撮影、表示、保存を行うアプリケーションです。マップのサポートを含みます。UIにはCompose
            Multiplatformを使用しています。<a href="https://www.youtube.com/watch?v=FWVi4aV36d8">KotlinConf 2023</a>で紹介されました。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>モデル</li>
                <li>ネットワーキング</li>
                <li>アニメーション</li>
                <li>データストレージ</li>
            </list>
        </td>
        <td>
            <list>
                <li><code>kotlinx-serialization</code></li>
                <li><code>kotlinx-datetime</code></li>
                <li><code>kotlinx-coroutines</code></li>
                <li><code>play-services-maps</code></li>
                <li><code>play-services-locations</code></li>
                <li><code>android-maps-compose</code></li>
                <li><code>accompanist-permissions</code></li>
            </list>
        </td>
        <td>
            <list>
                <li>Android上のJetpack Compose</li>
                <li>iOS、デスクトップ、Web上のCompose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/JetBrains/compose-multiplatform/tree/master/examples/chat">Chat</a></strong>
        </td>
        <td>SwiftUIインターフェース内にCompose Multiplatformコンポーネントを埋め込む方法のデモンストレーションです。オンラインメッセージングをユースケースとしています。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>モデル</li>
                <li>ネットワーキング</li>
            </list>
        </td>
        <td/>
        <td>
            <list>
                <li>Android上のJetpack Compose</li>
                <li>iOS、デスクトップ、Web上のCompose Multiplatform</li>
                <li>iOS上のSwiftUI</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/kotlin-hands-on/jetcaster-kmp-migration">Jetcaster Multiplatform</a></strong>
        </td>
        <td>Composeのサンプルアプリである<a href="https://github.com/android/compose-samples/tree/main/Jetcaster">Jetcaster</a>をマルチプラットフォーム化したもので、元のAndroidバージョンにiOSおよびデスクトップターゲットが追加されています。
            UIはCompose Multiplatformを使用するように移行され、いくつかのライブラリはマルチプラットフォーム版や代替ライブラリに置き換えられています。
            移行の理由とプロセスは
            <a href="https://kotlinlang.org/docs/multiplatform/migrate-from-android.html">Jetcaster移行チュートリアル</a>で説明されています。
        </td>
        <td>
            <list>
                <li>モデル</li>
                <li>ネットワーキング</li>
                <li>UI</li>
                <li>データストレージ</li>
            </list>
        </td>
        <td>
            <list>
                <li><code>coil</code></li>
                <li><code>koin</code></li>
                <li><code>kotlinx-coroutines</code></li>
                <li><code>kotlinx-datetime</code></li>
                <li><code>kotlin-test</code></li>
                <li><code>ktor-client</code></li>
                <li>Room</li>
            </list>
        </td>
        <td>
            <list>
                <li>Android、iOS、デスクトップ上のCompose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/Kotlin/kmm-production-sample">KMM RSS Reader</a></strong>
        </td>
        <td>Kotlin Multiplatformを本番環境でどのように活用できるかを示すために設計された、RSSフィード購読用サンプルアプリケーションです。UIはネイティブで実装されていますが、iOSやデスクトップでCompose
            Multiplatformをどのように使用できるかを示す実験的（experimental）ブランチもあります。ネットワーキングには
            <a href="https://ktor.io/docs/create-client.html">Ktor HTTPクライアント</a>を使用し、XML解析はネイティブで実装されています。UI状態（UI State）の共有にはReduxアーキテクチャが採用されています。
        </td>
        <td>
            <list>
                <li>モデル</li>
                <li>ネットワーキング</li>
                <li>UI状態</li>
                <li>データストレージ</li>
            </list>
        </td>
        <td>
            <list>
                <li><code>kotlinx-serialization</code></li>
                <li><code>kotlinx-coroutines</code></li>
                <li><code>ktor-client</code></li>
                <li><code>voyager</code></li>
                <li><code>coil</code></li>
                <li><code>multiplatform-settings</code></li>
                <li><code>napier</code></li>
                <li>SQLDelight</li>
            </list>
        </td>
        <td>
            <list>
                <li>Android上のJetpack Compose</li>
                <li>iOSおよびデスクトップ上のCompose Multiplatform（実験的ブランチ）</li>
                <li>iOS上のSwiftUI</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/Kotlin/kmm-basic-sample">Kotlin Multiplatform Sample</a></strong>
        </td>
        <td>シンプルな計算機アプリケーションです。expected宣言とactual宣言を使用してKotlinとネイティブコードを統合する方法を示しています。
        </td>
        <td><p>アルゴリズム</p></td>
        <td/>
        <td>
            <list>
                <li>Android上のJetpack Compose</li>
                <li>SwiftUI</li>
            </list>
        </td>
</tr>

</table>

### おすすめのサンプル {id="recommended-samples"}

<table>
    
<tr>
<td>名前</td>
        <td>説明</td>
        <td>共有されている内容</td>
        <td>主なライブラリ</td>
        <td>ユーザーインターフェース</td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/joreilly/Confetti">Confetti</a></strong>
        </td>
        <td>Kotlin MultiplatformとCompose Multiplatformの多岐にわたる側面を紹介するショーケースです。カンファレンスのスケジュール情報を取得・表示するアプリケーションをユースケースとしています。WearおよびAutoプラットフォームのサポートを含みます。クライアント・サーバー間の通信にGraphQLを使用しています。アーキテクチャについては<a href="https://www.youtube.com/watch?v=uATlWUBSx8Q">KotlinConf 2023</a>で詳しく解説されています。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>モデル</li>
                <li>ネットワーキング</li>
                <li>データストレージ</li>
                <li>ナビゲーション</li>
            </list>
        </td>
        <td>
            <list>
                <li><code>kotlinx-serialization</code></li>
                <li><code>kotlinx-datetime</code></li>
                <li><code>kotlinx-coroutines</code></li>
                <li><code>decompose</code></li>
                <li><code>koin</code></li>
                <li><code>jsonpathkt-kotlinx</code></li>
                <li><code>horologist</code></li>
                <li><code>google-cloud</code></li>
                <li><code>firebase</code></li>
                <li><code>bare-graphql</code></li>
                <li><code>apollo</code></li>
                <li><code>accompanist</code></li>
            </list>
        </td>
        <td>
            <list>
                <li>Android、Auto、Wear上のJetpack Compose</li>
                <li>iOS、デスクトップ、Web上のCompose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/joreilly/PeopleInSpace">People In Space</a></strong>
        </td>
        <td>Kotlin Multiplatformを実行できる多様なプラットフォームを紹介するショーケースです。現在宇宙に滞在している人の数と国際宇宙ステーションの位置を表示することをユースケースとしています。
        </td>
        <td>
            <list>
                <li>モデル</li>
                <li>ネットワーキング</li>
                <li>データストレージ</li>
            </list>
        </td>
        <td>
            <list>
                <li><code>kotlinx-serialization</code></li>
                <li><code>kotlinx-coroutines</code></li>
                <li><code>kotlinx-datetime</code></li>
                <li><code>ktor-client</code></li>
                <li><code>koin</code></li>
                <li><code>multiplatform-settings</code></li>
                <li>SQLDelight</li>
            </list>
        </td>
        <td>
            <list>
                <li>AndroidおよびWear OS上のJetpack Compose</li>
                <li>iOS、デスクトップ、Web上のCompose Multiplatform</li>
                <li>iOSおよびmacOS上のSwiftUI</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/touchlab/DroidconKotlin">Sessionize / Droidcon</a></strong>
        </td>
        <td>Sessionize APIを使用してDroidconイベントのアジェンダを閲覧するためのアプリケーションです。Sessionizeにトーク情報を保存しているあらゆるイベント向けにカスタマイズできます。Firebaseと統合されているため、実行にはFirebaseアカウントが必要です。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>モデル</li>
                <li>ネットワーキング</li>
                <li>データストレージ</li>
            </list>
        </td>
        <td>
            <list>
                <li><code>kotlinx-coroutines</code></li>
                <li><code>kotlinx-datetime</code></li>
                <li><code>ktor-client</code></li>
                <li><code>koin</code></li>
                <li><code>multiplatform-settings</code></li>
                <li><code>firebase</code></li>
                <li><code>kermit</code></li>
                <li><code>accompanist</code></li>
                <li><code>hyperdrive-multiplatformx</code></li>
                <li>SQLDelight</li>
            </list>
        </td>
        <td>
            <list>
                <li>Android上のJetpack Compose</li>
                <li>iOS上のCompose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/touchlab/KaMPKit">KaMPKit</a></strong>
        </td>
        <td>Kotlin Multiplatform開発用のコードおよびツールのコレクションです。Kotlin Multiplatformアプリケーションを構築する際のライブラリ、アーキテクチャの選択、ベストプラクティスを紹介するために設計されています。犬の品種に関する情報をダウンロードして表示することをユースケースとしています。この<a href="https://www.youtube.com/watch?v=EJVq_QWaWXE">動画チュートリアル</a>で紹介されました。
        </td>
        <td>
            <list>
                <li>モデル</li>
                <li>ネットワーキング</li>
                <li>ViewModel</li>
                <li>データストレージ</li>
            </list>
        </td>
        <td>
            <list>
                <li><code>ktor-client</code></li>
                <li><code>koin</code></li>
                <li><code>multiplatform-settings</code></li>
                <li><code>kermit</code></li>
                <li>SQLDelight</li>
            </list>
        </td>
        <td>
            <list>
                <li>Android上のJetpack Compose</li>
                <li>iOS上のSwiftUI</li>
            </list>
        </td>
</tr>

</table>

### その他のコミュニティサンプル {id="other-community-samples"}

<table>
    
<tr>
<td>名前</td>
        <td>説明</td>
        <td>共有されている内容</td>
        <td>主なライブラリ</td>
        <td>ユーザーインターフェース</td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/xxfast/NYTimes-KMP">NYTimes KMP</a></strong>
        </td>
        <td>Compose MultiplatformをベースにしたNew York Timesアプリケーションのバージョンです。ユーザーが記事をブラウズして読むことができます。なお、アプリケーションのビルドと実行には<a href="https://developer.nytimes.com/">New York TimesのAPIキー</a>が必要です。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>モデル</li>
                <li>ネットワーキング</li>
            </list>
        </td>
        <td>
            <list>
                <li><code>kotlinx-serialization</code></li>
                <li><code>kotlinx-datetime</code></li>
                <li><code>kotlinx-coroutines</code></li>
                <li><code>ktor-client</code></li>
                <li><code>molecule</code></li>
                <li><code>decompose</code></li>
                <li><code>horologist</code></li>
            </list>
        </td>
        <td>
            <list>
                <li>AndroidおよびWear上のJetpack Compose</li>
                <li>iOS、デスクトップ、Web上のCompose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/JoelKanyi/FocusBloom">Focus Bloom</a></strong>
        </td>
        <td>生産性および時間管理アプリケーションです。ユーザーがタスクをスケジュールでき、達成状況に関するフィードバックを提供します。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>モデル</li>
                <li>アニメーション</li>
                <li>データストレージ</li>
            </list>
        </td>
        <td>
            <list>
                <li><code>kotlinx.serialization</code></li>
                <li><code>kotlinx.coroutines</code></li>
                <li><code>kotlinx.datetime</code></li>
                <li><code>koin</code></li>
                <li><code>navigation-compose</code></li>
                <li><code>multiplatform-settings</code></li>
                <li>SQLDelight</li>
            </list>
        </td>
        <td>
            <list>
                <li>Android、iOS、デスクトップ上のCompose Multiplatform</li>
            </list>
        </td>
</tr>

<tr>
<td>
            <strong><a href="https://github.com/razaghimahdi/Shopping-By-KMP">Shopping By KMP</a></strong>
        </td>
        <td>UIにJetpack Compose Multiplatform、バックエンドにKtorサーバーを使用して構築されたフルスタックのクロスプラットフォームアプリケーションです。 
            統合されたKotlinバックエンドとMySQLデータベースによって動作し、Android、iOS、Web、デスクトップ、Android Automotive、Android TV上でショッピングカタログの商品の閲覧、検索、購入が可能です。
        </td>
        <td>
            <list>
                <li>モデルとAPI DTO</li>
                <li>ネットワーキング</li>
                <li>データストレージ</li>
                <li>UIとUI状態</li>
                <li>ViewModel</li>
                <li>アニメーション</li>
                <li>ナビゲーション</li>
                <li>ユースケース</li>
                <li>ユニットテストおよびUIテスト</li>
            </list>
        </td>
        <td>
            <list>
                <li><code>kotlinx-coroutines</code></li>
                <li><code>kotlinx-serialization</code></li>
                <li><code>ktor-client</code></li>
                <li><code>ktor-server</code></li>
                <li><code>exposed</code></li>
                <li><code>koin</code></li>
                <li><code>coil3</code></li>
                <li><code>datastore</code></li>
                <li><code>google-map</code></li>
                <li><code>navigation-compose</code></li>
                <li><code>kotest</code></li>
            </list>
        </td>
        <td>
            <list>
                <li>Android、iOS、Web、デスクトップ、Automotive、Android TV上のCompose Multiplatform</li>
                <li>バックエンドとしてのKtor Server API</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/SEAbdulbasit/recipe-app">Recipe App</a></strong>
        </td>
        <td>レシピを閲覧するためのデモアプリケーションです。アニメーションの活用例を紹介しています。</td>
        <td>
            <list>
                <li>UI</li>
                <li>モデル</li>
                <li>データストレージ</li>
            </list>
        </td>
        <td><p><code>kotlinx-coroutines</code></p></td>
        <td>
            <list>
                <li>Android上のJetpack Compose</li>
                <li>iOS、デスクトップ、Web上のCompose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/dbaroncelli/D-KMP-sample">D-KMP-sample</a></strong>
        </td>
        <td><a href="https://danielebaroncelli.medium.com/d-kmp-sample-now-leverages-ios-16-navigation-cebbb81ba2e7">Declarative UIs with Kotlin MultiPlatformアーキテクチャ</a>のサンプルアプリケーションです。各国のワクチン接種統計を取得・表示することをユースケースとしています。
        </td>
        <td>
            <list>
                <li>ネットワーキング</li>
                <li>データストレージ</li>
                <li>ViewModel</li>
                <li>ナビゲーション</li>
            </list>
        </td>
        <td>
            <list>
                <li><code>ktor-client</code></li>
                <li><code>multiplatform-settings</code></li>
                <li>SQLDelight</li>
            </list>
        </td>
        <td>
            <list>
                <li>Android上のJetpack Compose</li>
                <li>iOS上のSwiftUI</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/VictorKabata/Notflix">Notflix</a></strong>
        </td>
        <td><a href="https://www.themoviedb.org/">The Movie Database</a>のデータを利用して、現在のトレンド、近日公開、人気の映画やテレビ番組を表示するアプリケーションです。The Movie DatabaseでAPIキーを作成する必要があります。
        </td>
        <td>
            <list>
                <li>モデル</li>
                <li>ネットワーキング</li>
                <li>キャッシング</li>
                <li>ViewModel</li>
            </list>
        </td>
        <td>
            <list>
                <li><code>kotlinx-coroutines</code></li>
                <li><code>kotlinx-serialization</code></li>
                <li><code>kotlinx-datetime</code></li>
                <li><code>ktor-client</code></li>
                <li><code>multiplatform-settings</code></li>
                <li><code>napier</code></li>
            </list>
        </td>
        <td>
            <list>
                <li>Android上のJetpack Compose</li>
                <li>iOS上のSwiftUI</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/msasikanth/twine">Twine - RSS Reader</a></strong>
        </td>
        <td>Twineは、KotlinとCompose Multiplatformを使用して構築されたマルチプラットフォームRSSリーダーアプリです。フィードをブラウズするための優れたユーザーインターフェースと体験を備えており、Material 3のコンテンツに基づく動的カラーテーマ（ダイナミックテーマ）をサポートしています。
        </td>
        <td>
            <list>
                <li>モデル</li>
                <li>ネットワーキング</li>
                <li>データストレージ</li>
                <li>UI</li>
            </list>
        </td>
        <td>
            <list>
                <li><code>kotlinx-coroutines</code></li>
                <li><code>kotlinx-serialization</code></li>
                <li><code>kotlinx-datetime</code></li>
                <li><code>ktor-client</code></li>
                <li><code>napier</code></li>
                <li><code>decompose</code></li>
            </list>
        </td>
        <td>
            <list>
                <li>AndroidおよびiOS上のCompose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/SEAbdulbasit/MusicApp-KMP">Music App KMP</a></strong>
        </td>
        <td>各プラットフォームでMediaPlayerなどのネイティブAPIと連携する方法を紹介するアプリケーションです。データの取得にはSpotify APIを使用しています。
        </td>
        <td>
            <list>
                <li>モデル</li>
                <li>ネットワーキング</li>
                <li>UI</li>
            </list>
        </td>
        <td>
            <list>
                <li><code>kotlinx-coroutines</code></li>
                <li><code>kotlinx-serialization</code></li>
                <li><code>ktor-client</code></li>
                <li><code>decompose</code></li>
            </list>
        </td>
        <td>
            <list>
                <li>Android、iOS、デスクトップ、Web上のCompose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/fethij/Rijksmuseum">Rijksmuseum</a></strong>
        </td>
        <td>Rijksmuseumは、アムステルダムにある有名なアムステルダム国立美術館の美術コレクションを没入感ある形で探索できるマルチモジュールKotlin / Compose Multiplatformアプリです。Rijksmuseum APIを利用して、画像や解説を含むさまざまな美術作品の詳細情報を取得・表示します。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>モデル</li>
                <li>ネットワーキング</li>
                <li>ナビゲーション</li>
                <li>ViewModel</li>
            </list>
        </td>
        <td>
            <list>
                <li><code>kotlinx-coroutines</code></li>
                <li><code>kotlinx-serialization</code></li>
                <li><code>ktor-client</code></li>
                <li><code>koin</code></li>
                <li><code>navigation-compose</code></li>
                <li><code>Coil</code></li>
                <li><code>Jetpack ViewModel</code></li>
            </list>
        </td>
        <td>
            <list>
                <li>Android、iOS、デスクトップ、Web上のCompose Multiplatform</li>
            </list>
        </td>
</tr>

</table>