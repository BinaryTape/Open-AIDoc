[//]: # (title: Kotlin Multiplatform 示例)
<show-structure for="none"/>

这是一份精选项目列表，旨在展示 Kotlin Multiplatform 稳定而独特的应用场景。

> 我们目前不接受对此页面的贡献。
> 如需将您的项目作为 Kotlin Multiplatform 示例进行展示，请在 GitHub 上使用 [kotlin-multiplatform-sample](https://github.com/topics/kotlin-multiplatform-sample) 主题 (topic)。
> 请参阅 [GitHub 文档](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics#adding-topics-to-your-repository)
了解如何为您的项目添加主题。
>
{style="note"}

有些项目使用 Compose Multiplatform 实现用户界面，并共享了几乎所有代码。
另一些项目则使用原生代码实现用户界面，仅共享数据模型和算法等内容。
如需创建全新的 Kotlin Multiplatform 应用程序，建议使用 [Web 向导](https://kmp.jetbrains.com)。

您可以在 GitHub 上通过 [kotlin-multiplatform-sample](https://github.com/topics/kotlin-multiplatform-sample) 主题找到更多示例项目。
如需探索整个生态系统，请查看 [kotlin-multiplatform](https://github.com/topics/kotlin-multiplatform) 主题。

### JetBrains 官方示例 {id="jetbrains-official-samples"}

<table>
    
<tr>
<td>名称</td>
        <td>描述</td>
        <td>共享内容</td>
        <td>值得关注的库</td>
        <td>用户界面</td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/JetBrains/kotlinconf-app">官方 KotlinConf 应用程序</a></strong>
        </td>
        <td>面向 <a href="https://kotlinconf.com/">KotlinConf</a> 的配套应用。
            适用于 Android、iOS、桌面和 Web 的客户端应用程序基于 Compose Multiplatform 构建并使用共享 UI。
            后端应用程序由 <a href="https://ktor.io/">Ktor</a> 服务器端框架和 <a href="https://www.jetbrains.com/help/exposed/home.html">Exposed</a> 数据库库提供支持。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>Model</li>
                <li>网络</li>
                <li>数据存储</li>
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
                <li>Android 端使用 Jetpack Compose</li>
                <li>iOS、桌面端和 Web 端使用 Compose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/JetBrains/compose-multiplatform/tree/master/examples/imageviewer">Image Viewer</a></strong>
        </td>
        <td>一款用于拍摄、查看和存储照片的应用程序。包含对地图的支持。使用 Compose Multiplatform 构建 UI。首次亮相于 <a href="https://www.youtube.com/watch?v=FWVi4aV36d8">KotlinConf 2023</a>。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>Model</li>
                <li>网络</li>
                <li>动画</li>
                <li>数据存储</li>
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
                <li>Android 端使用 Jetpack Compose</li>
                <li>iOS、桌面端和 Web 端使用 Compose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/JetBrains/compose-multiplatform/tree/master/examples/chat">Chat</a></strong>
        </td>
        <td>演示如何将 Compose Multiplatform 组件嵌入到 SwiftUI 界面中。用例为在线即时消息通信。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>Model</li>
                <li>网络</li>
            </list>
        </td>
        <td/>
        <td>
            <list>
                <li>Android 端使用 Jetpack Compose</li>
                <li>iOS、桌面端和 Web 端使用 Compose Multiplatform</li>
                <li>iOS 端使用 SwiftUI</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/kotlin-hands-on/jetcaster-kmp-migration">Jetcaster Multiplatform</a></strong>
        </td>
        <td>将 Compose 示例应用 <a href="https://github.com/android/compose-samples/tree/main/Jetcaster">Jetcaster</a> 改造为多平台应用，在原 Android 版本的基础上增加了 iOS 和桌面端目标。
            UI 迁移为使用 Compose Multiplatform，多个库也被替换为对应的多平台版本或替代方案。
            迁移思路和流程已在 <a href="https://kotlinlang.org/docs/multiplatform/migrate-from-android.html">Jetcaster 迁移教程</a>中进行了说明。
        </td>
        <td>
            <list>
                <li>Model</li>
                <li>网络</li>
                <li>UI</li>
                <li>数据存储</li>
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
                <li>Android、iOS 和桌面端均使用 Compose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/Kotlin/kmm-production-sample">KMM RSS Reader</a></strong>
        </td>
        <td>一个用于订阅 RSS 源的示例应用程序，旨在展示如何在生产环境中使用 Kotlin Multiplatform。UI 采用原生方式实现，但也提供了一个实验性分支，展示如何在 iOS 和桌面端使用 Compose Multiplatform。网络通信通过 <a href="https://ktor.io/docs/create-client.html">Ktor HTTP 客户端</a>实现，XML 解析则由原生代码处理。采用 Redux 架构共享 UI 状态。
        </td>
        <td>
            <list>
                <li>Model</li>
                <li>网络</li>
                <li>UI 状态</li>
                <li>数据存储</li>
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
                <li>Android 端使用 Jetpack Compose</li>
                <li>iOS 和桌面端使用 Compose Multiplatform（位于实验性分支）</li>
                <li>iOS 端使用 SwiftUI</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/Kotlin/kmm-basic-sample">Kotlin Multiplatform Sample</a></strong>
        </td>
        <td>一个简单的计算器应用程序。演示如何通过预期声明与实际声明 (expected and actual declarations) 集成 Kotlin 与原生代码。
        </td>
        <td><p>算法</p></td>
        <td/>
        <td>
            <list>
                <li>Android 端使用 Jetpack Compose</li>
                <li>SwiftUI</li>
            </list>
        </td>
</tr>

</table>

### 推荐示例 {id="recommended-samples"}

<table>
    
<tr>
<td>名称</td>
        <td>描述</td>
        <td>共享内容</td>
        <td>值得关注的库</td>
        <td>用户界面</td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/joreilly/Confetti">Confetti</a></strong>
        </td>
        <td>展示了 Kotlin Multiplatform 和 Compose Multiplatform 的诸多不同方面。用例为一款用于获取和展示会议日程信息的应用程序。支持 Wear 和 Auto 平台。客户端与服务器之间使用 GraphQL 通信。其架构在 <a href="https://www.youtube.com/watch?v=uATlWUBSx8Q">KotlinConf 2023</a> 上有深入探讨。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>Model</li>
                <li>网络</li>
                <li>数据存储</li>
                <li>导航</li>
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
                <li>Android、Auto 和 Wear 端使用 Jetpack Compose</li>
                <li>iOS、桌面端和 Web 端使用 Compose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/joreilly/PeopleInSpace">People In Space</a></strong>
        </td>
        <td>展示 Kotlin Multiplatform 可以运行的众多不同平台。用例为展示当前在太空中的宇航员人数以及国际空间站的位置。
        </td>
        <td>
            <list>
                <li>Model</li>
                <li>网络</li>
                <li>数据存储</li>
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
                <li>Android 和 Wear OS 端使用 Jetpack Compose</li>
                <li>iOS、桌面端和 Web 端使用 Compose Multiplatform</li>
                <li>iOS 和 macOS 端使用 SwiftUI</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/touchlab/DroidconKotlin">Sessionize / Droidcon</a></strong>
        </td>
        <td>一款使用 Sessionize API 查看 Droidcon 活动日程的应用程序。可自定义用于任何在 Sessionize 中存储演讲信息的活动。集成了 Firebase，因此运行需要 Firebase 帐户。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>Model</li>
                <li>网络</li>
                <li>数据存储</li>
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
                <li>Android 端使用 Jetpack Compose</li>
                <li>iOS 端使用 Compose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/touchlab/KaMPKit">KaMPKit</a></strong>
        </td>
        <td>一组用于 Kotlin Multiplatform 开发的代码和工具。旨在展示构建 Kotlin Multiplatform 应用程序时的库选择、架构考量和最佳做法。用例为下载并展示关于犬类品种的信息。在<a href="https://www.youtube.com/watch?v=EJVq_QWaWXE">视频教程</a>中进行了介绍。
        </td>
        <td>
            <list>
                <li>Model</li>
                <li>网络</li>
                <li>ViewModel</li>
                <li>数据存储</li>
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
                <li>Android 端使用 Jetpack Compose</li>
                <li>iOS 端使用 SwiftUI</li>
            </list>
        </td>
</tr>

</table>

### 其他社区示例 {id="other-community-samples"}

<table>
    
<tr>
<td>名称</td>
        <td>描述</td>
        <td>共享内容</td>
        <td>值得关注的库</td>
        <td>用户界面</td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/xxfast/NYTimes-KMP">NYTimes KMP</a></strong>
        </td>
        <td>基于 Compose Multiplatform 构建的《纽约时报》应用程序版本。允许用户浏览和阅读文章。请注意，要构建和运行该应用程序，您需要获取一个来自<a href="https://developer.nytimes.com/">纽约时报的 API 密钥</a>。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>Model</li>
                <li>网络</li>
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
                <li>Android 和 Wear 端使用 Jetpack Compose</li>
                <li>iOS、桌面端和 Web 端使用 Compose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/JoelKanyi/FocusBloom">Focus Bloom</a></strong>
        </td>
        <td>一款效率与时间管理应用程序。允许用户安排任务并针对完成情况提供反馈。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>Model</li>
                <li>动画</li>
                <li>数据存储</li>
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
                <li>Android、iOS 和桌面端均使用 Compose Multiplatform</li>
            </list>
        </td>
</tr>

<tr>
<td>
            <strong><a href="https://github.com/razaghimahdi/Shopping-By-KMP">Shopping By KMP</a></strong>
        </td>
        <td>一款全栈、跨平台应用程序，UI 采用 Jetpack Compose Multiplatform 构建，后端采用 Ktor 服务器。
            该应用程序支持用户在 Android、iOS、Web、桌面端、Android Automotive 和 Android TV 上浏览、搜索和购买商品目录中的产品，全部由集成的 Kotlin 后端和 MySQL 数据库提供支持。
        </td>
        <td>
            <list>
                <li>Model 和 API DTO</li>
                <li>网络</li>
                <li>数据存储</li>
                <li>UI 和 UI 状态</li>
                <li>ViewModel</li>
                <li>动画</li>
                <li>导航</li>
                <li>用例</li>
                <li>单元测试和 UI 测试</li>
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
                <li>Android、iOS、Web、桌面端、车机 (automotive) 和 Android TV 端使用 Compose Multiplatform</li>
                <li>后端采用 Ktor Server API</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/SEAbdulbasit/recipe-app">Recipe App</a></strong>
        </td>
        <td>一款用于查看烹饪食谱的演示应用程序。展示了动画的使用。</td>
        <td>
            <list>
                <li>UI</li>
                <li>Model</li>
                <li>数据存储</li>
            </list>
        </td>
        <td><p><code>kotlinx-coroutines</code></p></td>
        <td>
            <list>
                <li>Android 端使用 Jetpack Compose</li>
                <li>iOS、桌面端和 Web 端使用 Compose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/dbaroncelli/D-KMP-sample">D-KMP-sample</a></strong>
        </td>
        <td>针对<a href="https://danielebaroncelli.medium.com/d-kmp-sample-now-leverages-ios-16-navigation-cebbb81ba2e7">基于 Kotlin MultiPlatform 的声明式 UI 架构</a>的示例应用程序。用例为检索并展示不同国家/地区的疫苗接种统计数据。
        </td>
        <td>
            <list>
                <li>网络</li>
                <li>数据存储</li>
                <li>ViewModel</li>
                <li>导航</li>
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
                <li>Android 端使用 Jetpack Compose</li>
                <li>iOS 端使用 SwiftUI</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/VictorKabata/Notflix">Notflix</a></strong>
        </td>
        <td>一款使用来自 <a href="https://www.themoviedb.org/">The Movie Database</a> 的数据来展示当前趋势、即将上映以及热门电影和电视剧的应用程序。需要您在 The Movie Database 创建 API 密钥。
        </td>
        <td>
            <list>
                <li>Model</li>
                <li>网络</li>
                <li>缓存</li>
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
                <li>Android 端使用 Jetpack Compose</li>
                <li>iOS 端使用 SwiftUI</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/msasikanth/twine">Twine - RSS Reader</a></strong>
        </td>
        <td>Twine 是一款使用 Kotlin 和 Compose Multiplatform 构建的多平台 RSS 阅读器应用。它具有美观的用户界面和浏览订阅源的体验，并支持 Material 3 基于内容生成的动态主题。
        </td>
        <td>
            <list>
                <li>Model</li>
                <li>网络</li>
                <li>数据存储</li>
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
                <li>Android 和 iOS 端均使用 Compose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/SEAbdulbasit/MusicApp-KMP">Music App KMP</a></strong>
        </td>
        <td>一款展示如何在不同平台上与原生 API（如 MediaPlayer）进行交互的应用程序。它使用 Spotify API 获取数据。
        </td>
        <td>
            <list>
                <li>Model</li>
                <li>网络</li>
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
                <li>Android、iOS、桌面端和 Web 端均使用 Compose Multiplatform</li>
            </list>
        </td>
</tr>

    
<tr>
<td>
            <strong><a href="https://github.com/fethij/Rijksmuseum">Rijksmuseum</a></strong>
        </td>
        <td>Rijksmuseum 是一款多模块的 Kotlin 和 Compose Multiplatform 应用，提供沉浸式方式来探索阿姆斯特丹著名国立博物馆的艺术收藏。它利用 Rijksmuseum API 获取并展示各类艺术品的详细信息，包括图片和描述。
        </td>
        <td>
            <list>
                <li>UI</li>
                <li>Model</li>
                <li>网络</li>
                <li>导航</li>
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
                <li>Android、iOS、桌面端和 Web 端均使用 Compose Multiplatform</li>
            </list>
        </td>
</tr>

</table>