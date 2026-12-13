[//]: # (title: Kotlin Multiplatform 範例)
<show-structure for="none"/>

這是一份精選的專案清單，旨在展示 Kotlin Multiplatform 強大且獨特的應用。

> 我們目前不接受對此頁面的貢獻。
> 若想將你的專案作為 Kotlin Multiplatform 範例進行展示，請在 GitHub 上使用 [kotlin-multiplatform-sample](https://github.com/topics/kotlin-multiplatform-sample) 主題（topic）。
> 請參閱 [GitHub 文件](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics#adding-topics-to-your-repository)
以了解如何讓你的專案出現在主題中。
>
{style="note"}

某些專案透過使用 Compose Multiplatform 作為使用者介面，幾乎共用了所有程式碼。
其他專案則在使用者介面中使用原生程式碼，例如僅共用資料模型與演算法。
若要建立全新屬於你自己的 Kotlin Multiplatform 應用程式，我們建議使用 [Web 精靈](https://kmp.jetbrains.com)。

你可以在 GitHub 上透過 [kotlin-multiplatform-sample](https://github.com/topics/kotlin-multiplatform-sample) 主題找到更多範例專案。
若想探索整個生態系統，請查看 [kotlin-multiplatform](https://github.com/topics/kotlin-multiplatform) 主題。

### JetBrains 官方範例 {id="jetbrains-official-samples"}

<table>
    
<tr>
<td>名稱</td>
        <td>說明</td>
        <td>共用內容</td>
        <td>值得關注的程式庫</td>
        <td>使用者介面</td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/JetBrains/kotlinconf-app">KotlinConf 官方應用程式</a></strong>
        </td>
        <td><a href="https://kotlinconf.com/">KotlinConf</a> 的伴隨應用程式。
            適用於 Android、iOS、桌面與 Web 的用戶端應用程式採用 Compose Multiplatform 構建共用 UI。
            後端應用程式由 <a href="https://ktor.io/">Ktor</a> 伺服器端架構
            與 <a href="https://www.jetbrains.com/help/exposed/home.html">Exposed</a> 資料庫程式庫提供支援。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>模型</li>
                <li>網路</li>
                <li>資料儲存</li>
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
                <li>Android 上的 Jetpack Compose</li>
                <li>iOS、桌面與 Web 上的 Compose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer">Image Viewer</a></strong>
        </td>
        <td>一款用於拍攝、檢視和儲存圖片的應用程式。包含對地圖的支援。使用 Compose
            Multiplatform 構建 UI。於 <a href="https://www.youtube.com/watch?v=FWVi4aV36d8">KotlinConf 2023</a> 上介紹。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>模型</li>
                <li>網路</li>
                <li>動畫</li>
                <li>資料儲存</li>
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
                <li>Android 上的 Jetpack Compose</li>
                <li>iOS、桌面與 Web 上的 Compose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/JetBrains/compose-multiplatform/tree/master/examples/chat">Chat</a></strong>
        </td>
        <td>示範如何在 SwiftUI 介面中嵌入 Compose Multiplatform 元件。使用案例為線上即時通訊。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>模型</li>
                <li>網路</li>
            </list>
        </td>
        <td/>
        <td>
            <list>
                <li>Android 上的 Jetpack Compose</li>
                <li>iOS、桌面與 Web 上的 Compose Multiplatform</li>
                <li>iOS 上的 SwiftUI</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/kotlin-hands-on/jetcaster-kmp-migration">Jetcaster Multiplatform</a></strong>
        </td>
        <td>將 Compose 範例 <a href="https://github.com/android/compose-samples/tree/main/Jetcaster">Jetcaster</a> 應用程式
            轉為多平台版本，在原始 Android 版本的基礎上新增了 iOS 和桌面目標。
            UI 已遷移為使用 Compose Multiplatform，且數個程式庫已替換為其多平台版本
            或替代方案。
            遷移的考量與流程詳見
            <a href="https://kotlinlang.org/docs/multiplatform/migrate-from-android.html">Jetcaster 遷移教學</a>。
        </td>
        <td>
            <list>
                <li>模型</li>
                <li>網路</li>
                <li>UI</li>
                <li>資料儲存</li>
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
                <li>Android、iOS 與桌面上的 Compose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/Kotlin/kmm-production-sample">KMM RSS Reader</a></strong>
        </td>
        <td>一款用於讀取 RSS 摘要的範例應用程式，旨在展示 Kotlin Multiplatform 如何在
            生產環境中運用。UI 採用原生方式實作，但有一個實驗性分支展示了 Compose
            Multiplatform 如何在 iOS 和桌面上使用。網路功能透過
            <a href="https://ktor.io/docs/create-client.html">Ktor HTTP 用戶端</a>達成，而 XML 剖析則
            採用原生實作。使用 Redux 架構來共用 UI 狀態。
        </td>
        <td>
            <list>
                <li>模型</li>
                <li>網路</li>
                <li>UI 狀態</li>
                <li>資料儲存</li>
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
                <li>Android 上的 Jetpack Compose</li>
                <li>iOS 與桌面上的 Compose Multiplatform（位於實驗性分支）</li>
                <li>iOS 上的 SwiftUI</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/Kotlin/kmm-basic-sample">Kotlin Multiplatform 範例</a></strong>
        </td>
        <td>一款簡易的計算機應用程式。展示如何使用 expected 和 actual 宣告來整合 Kotlin 與原生程式碼。
        </td>
        <td><p>演算法</p></td>
        <td/>
        <td>
            <list>
                <li>Android 上的 Jetpack Compose</li>
                <li>SwiftUI</li>
            </list>
        </td>
</tr>

</table>

### 推薦範例 {id="recommended-samples"}

<table>
    
<tr>
<td>名稱</td>
        <td>說明</td>
        <td>共用內容</td>
        <td>值得關注的程式庫</td>
        <td>使用者介面</td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/joreilly/Confetti">Confetti</a></strong>
        </td>
        <td>展示 Kotlin Multiplatform 和 Compose Multiplatform 諸多不同層面的範例。使用案例為
            抓取並顯示研討會議程資訊的應用程式。包含對
            Wear 和 Auto 平台的支援。使用 GraphQL 進行用戶端與伺服器端的通訊。該架構在
            <a href="https://www.youtube.com/watch?v=uATlWUBSx8Q">KotlinConf 2023</a> 上有深入討論。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>模型</li>
                <li>網路</li>
                <li>資料儲存</li>
                <li>導覽</li>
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
                <li>Android、Auto 與 Wear 上的 Jetpack Compose</li>
                <li>iOS、桌面與 Web 上的 Compose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/joreilly/PeopleInSpace">People In Space</a></strong>
        </td>
        <td>展示 Kotlin Multiplatform 可運行的眾多不同平台。使用案例為顯示
            目前在太空中的人數以及國際太空站的位置。
        </td>
        <td>
            <list>
                <li>模型</li>
                <li>網路</li>
                <li>資料儲存</li>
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
                <li>Android 與 Wear OS 上的 Jetpack Compose</li>
                <li>iOS、桌面與 Web 上的 Compose Multiplatform</li>
                <li>iOS 與 macOS 上的 SwiftUI</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/touchlab/DroidconKotlin">Sessionize / Droidcon</a></strong>
        </td>
        <td>一款使用 Sessionize API 檢視 Droidcon 活動議程的應用程式。可客製化用於
            任何將演講存放在 Sessionize 的活動。與 Firebase 整合，因此需要 Firebase 帳戶才能執行。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>模型</li>
                <li>網路</li>
                <li>資料儲存</li>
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
                <li>Android 上的 Jetpack Compose</li>
                <li>iOS 上的 Compose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/touchlab/KaMPKit">KaMPKit</a></strong>
        </td>
        <td>一套用於 Kotlin Multiplatform 開發的程式碼與工具集合。旨在展示建置
            Kotlin Multiplatform 應用程式時的程式庫、架構選擇與最佳實務。使用案例為
            下載並顯示犬種資訊。於此<a href="https://www.youtube.com/watch?v=EJVq_QWaWXE">影片教學</a>中介紹。
        </td>
        <td>
            <list>
                <li>模型</li>
                <li>網路</li>
                <li>ViewModel</li>
                <li>資料儲存</li>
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
                <li>Android 上的 Jetpack Compose</li>
                <li>iOS 上的 SwiftUI</li>
            </list>
        </td>
</tr>

</table>

### 其他社群範例 {id="other-community-samples"}

<table>
    
<tr>
<td>名稱</td>
        <td>說明</td>
        <td>共用內容</td>
        <td>值得關注的程式庫</td>
        <td>使用者介面</td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/xxfast/NYTimes-KMP">NYTimes KMP</a></strong>
        </td>
        <td>基於 Compose Multiplatform 的紐約時報應用程式版本。允許使用者瀏覽和閱讀
            文章。請注意，若要建置與執行該應用程式，你需要取得<a href="https://developer.nytimes.com/">紐約時報的 API 金鑰</a>。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>模型</li>
                <li>網路</li>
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
                <li>Android 與 Wear 上的 Jetpack Compose</li>
                <li>iOS、桌面與 Web 上的 Compose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/JoelKanyi/FocusBloom">Focus Bloom</a></strong>
        </td>
        <td>一款生產力與時間管理應用程式。允許使用者排定任務，並針對其成果提供回饋。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>模型</li>
                <li>動畫</li>
                <li>資料儲存</li>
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
                <li>Android、iOS 與桌面上的 Compose Multiplatform</li>
            </list>
        </td>
</tr>

<tr>
<td>
            <strong><a href="https://github.com/razaghimahdi/Shopping-By-KMP">Shopping By KMP</a></strong>
        </td>
        <td>一款全端、跨平台應用程式，使用 Jetpack Compose Multiplatform 構建 UI 並搭配 Ktor 後端伺服器。
            該應用程式讓使用者能夠在 Android、iOS、Web、桌面、Android Automotive 與 Android TV 上瀏覽、搜尋和購買購物目錄中的商品，全部由整合的 Kotlin 後端與 MySQL 資料庫驅動。
        </td>
        <td>
            <list>
                <li>模型與 API DTO</li>
                <li>網路</li>
                <li>資料儲存</li>
                <li>UI 與 UI 狀態</li>
                <li>ViewModel</li>
                <li>動畫</li>
                <li>導覽</li>
                <li>使用案例</li>
                <li>單元測試與 UI 測試</li>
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
                <li>Android、iOS、Web、桌面、Automotive 與 Android TV 上的 Compose Multiplatform</li>
                <li>Ktor Server API 作為後端</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/SEAbdulbasit/recipe-app">Recipe App</a></strong>
        </td>
        <td>一款用於檢視食譜的示範應用程式。展示了動畫的運用。</td>
        <td>
            <list>
                <li>UI</li>
                <li>模型</li>
                <li>資料儲存</li>
            </list>
        </td>
        <td><p><code>kotlinx-coroutines</code></p></td>
        <td>
            <list>
                <li>Android 上的 Jetpack Compose</li>
                <li>iOS、桌面與 Web 上的 Compose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/dbaroncelli/D-KMP-sample">D-KMP-sample</a></strong>
        </td>
        <td>針對 <a href="https://danielebaroncelli.medium.com/d-kmp-sample-now-leverages-ios-16-navigation-cebbb81ba2e7">Declarative UIs with Kotlin MultiPlatform 架構</a>的範例應用程式。使用案例為擷取並顯示不同國家的疫苗接種統計資料。
        </td>
        <td>
            <list>
                <li>網路</li>
                <li>資料儲存</li>
                <li>ViewModel</li>
                <li>導覽</li>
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
                <li>Android 上的 Jetpack Compose</li>
                <li>iOS 上的 SwiftUI</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/VictorKabata/Notflix">Notflix</a></strong>
        </td>
        <td>一款讀取 <a href="https://www.themoviedb.org/">The Movie Database</a> 資料以
            顯示當前熱門、即將上映與流行電影及電視節目的應用程式。需要向
            The Movie Database 建立 API 金鑰。
        </td>
        <td>
            <list>
                <li>模型</li>
                <li>網路</li>
                <li>快取</li>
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
                <li>Android 上的 Jetpack Compose</li>
                <li>iOS 上的 SwiftUI</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/msasikanth/twine">Twine - RSS Reader</a></strong>
        </td>
        <td>Twine 是一款使用 Kotlin 和 Compose Multiplatform 構建的多平台 RSS 閱讀器應用程式。它具有良好的
            使用者介面與體驗來瀏覽摘要，並支援 Material 3 基於內容的動態佈景主題。
        </td>
        <td>
            <list>
                <li>模型</li>
                <li>網路</li>
                <li>資料儲存</li>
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
                <li>Android 與 iOS 上的 Compose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/SEAbdulbasit/MusicApp-KMP">Music App KMP</a></strong>
        </td>
        <td>一款展示如何在不同平台上與原生 API（如 MediaPlayer）互動的應用程式。它使用
            Spotify API 來擷取資料。
        </td>
        <td>
            <list>
                <li>模型</li>
                <li>網路</li>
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
                <li>Android、iOS、桌面與 Web 上的 Compose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/fethij/Rijksmuseum">Rijksmuseum</a></strong>
        </td>
        <td>Rijksmuseum 是一款多模組的 Kotlin 與 Compose Multiplatform 應用程式，提供身歷其境的方式來探索
            阿姆斯特丹著名國家博物館（Rijksmuseum）的藝術收藏。它利用 Rijksmuseum API 擷取並
            顯示各種藝術品的詳細資訊，包括圖片和說明。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>模型</li>
                <li>網路</li>
                <li>導覽</li>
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
                <li>Android、iOS、桌面與 Web 上的 Compose Multiplatform</li>
            </list>
        </td>
</tr>

</table>