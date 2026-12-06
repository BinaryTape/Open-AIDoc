[//]: # (title: Kotlin 發布流程)

<web-summary>了解不同類型的 Kotlin 發布版本、如何更新至各版本，以及 Kotlin 的發布歷程記錄。</web-summary>

<tldr>
    <p>最新的 Kotlin 版本：<strong>%kotlinVersion%</strong></p>
    <p>請參閱 <a href="%kotlinLatestWhatsnew%">Kotlin 2.5.0 的新功能</a><!-- 並在 <a href="%kotlinLatestUrl%">changelog</a> 中尋找錯誤修正的詳細資訊 -->。</p>
</tldr>

本頁面介紹了 Kotlin 的發布週期以及我們發布的不同版本類型。其中還包含有關過去和即將發布的 Kotlin 版本的詳細資訊，以及如何更新至特定版本的說明。

從 Kotlin 2.0.0 開始，我們發布以下類型的版本：

* _語言版本_（2._x_._0_）：帶來語言方面的重大變更，並包含工具更新。每 6 個月發布一次。
* _工具版本_（2._x_._20_）：在各語言版本之間發布，包含工具更新、效能改進和錯誤修正。在對應的_語言版本_發布後 3 個月發布。
* _錯誤修正版本_（2._x_._yz_）：包含針對_工具版本_的錯誤修正。此類版本沒有固定的發布排程。

> 例如，對於語言版本 2.2.0，僅有一個工具版本 2.2.20 和一個錯誤修正版本 2.2.21。
>
{style="tip"}

對於每個語言和工具版本，我們還會發布數個預覽（_EAP_）版本，供您在功能正式發布前搶先試用。若要了解更多資訊，請參閱[參與 Kotlin 早期體驗計劃 (EAP)](eap.md)。

> 如果您希望收到新 Kotlin 版本的通知，請訂閱 [Kotlin 電子報](https://lp.jetbrains.com/subscribe-to-kotlin-news/)、在 X 上追蹤 [Kotlin](https://x.com/kotlin)，或在 [Kotlin GitHub 存儲庫](https://github.com/JetBrains/kotlin)上啟用 **Watch | Custom | Releases** 選項。
> 
{style="note"}

## 即將發布的 Kotlin 版本 {id="upcoming-kotlin-releases"}

以下是即將發布的 Kotlin 穩定版本之大致排程：

* **2.5.20**：預計於 2027 年 3 月發布
* **2.6.0**：預計於 2027 年 6 月發布

## 更新至新的 Kotlin 版本 {id="update-to-a-new-kotlin-version"}

若要將您的專案升級至新版本，請在建構系統中更新 Kotlin 版本。

### Gradle {id="gradle"}

若要更新至 Kotlin %kotlinVersion%，請在 `build.gradle(.kts)` 檔案中變更 Kotlin Gradle 外掛程式的版本：

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    // Replace `<...>` with the plugin name appropriate for your target environment
    kotlin("<...>") version "%kotlinVersion%"
    // For example, if your target environment is JVM:
    // kotlin("jvm") version "%kotlinVersion%"
    // If your target is Kotlin Multiplatform:
    // kotlin("multiplatform") version "%kotlinVersion%"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    // Replace `<...>` with the plugin name appropriate for your target environment
    id 'org.jetbrains.kotlin.<...>' version '%kotlinVersion%'
    // For example, if your target environment is JVM: 
    // id 'org.jetbrains.kotlin.jvm' version '%kotlinVersion%'
    // If your target is Kotlin Multiplatform:
    // id 'org.jetbrains.kotlin.multiplatform' version '%kotlinVersion%'
}
```

</tab>
</tabs>

如果您有使用舊版 Kotlin 建立的專案，請檢查是否也需要[更新任何 kotlinx 程式庫的版本](gradle-configure-project.md#set-a-dependency-on-a-kotlinx-library)。

如果您正在遷移至新的語言版本，Kotlin 外掛程式的遷移工具將協助您完成此流程。

> 若要進一步了解如何在專案中使用 Gradle，請參閱[設定 Gradle 專案](gradle-configure-project.md)。
> 
{style="tip"}

### Maven {id="maven"}

若要更新至 Kotlin %kotlinVersion%，請變更 `pom.xml` 檔案中的版本：

```xml
<properties>
    <kotlin.version>%kotlinVersion%</kotlin.version>
</properties>
```

或者，您也可以變更 `pom.xml` 檔案中 `kotlin-maven-plugin` 的版本：

```xml
<plugins>
    <plugin>
        <groupId>org.jetbrains.kotlin</groupId>
        <artifactId>kotlin-maven-plugin</artifactId>
        <version>%kotlinVersion%</version>
    </plugin>
</plugins>
```

如果您有使用舊版 Kotlin 建立的專案，請檢查是否也需要[更新任何 kotlinx 程式庫的版本](maven-set-dependencies.md#dependency-on-a-kotlinx-library)。

> 若要進一步了解如何在專案中使用 Maven，請參閱 [Maven](maven.md)。
>
{style="tip"}

## IDE 支援 {id="ide-support"}

Kotlin 在 [IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 和 [Android Studio](https://developer.android.com/kotlin/get-started) 中均提供完整的開箱即用支援。

## 標準函式庫安全支援 {id="standard-library-security-support"}

從 Kotlin 2.4.0 開始，適用於 JVM 的 Kotlin 標準函式庫為每個產品線提供 18 個月的支援週期。語言版本（2._x_._0_）與後續的工具版本（2._x_._20_）屬於同一個產品線（2._x_）。

如果我們發現影響適用於 JVM 之 Kotlin 標準函式庫的安全性弱點，我們將同時提供：

* 以該產品線中最新的 Kotlin 版本為基礎、包含安全修正的錯誤修正版本。
* 處於有效支援週期內的每個產品線之錯誤修正版本。

例如，如果我們發現安全漏洞且最新的 Kotlin 版本為 Kotlin 2.5.20，我們將僅發布 Kotlin 2.5.20 的錯誤修正版本。我們不會針對 Kotlin 2.5.0 發布錯誤修正版本。

下表列出所有 Kotlin 版本及其支援週期：

<table>
    <tr>
        <th>Kotlin 產品線</th>
        <th>發布日期</th>
        <th>停止支援日期</th>
        <th>最新版本</th>
    </tr>
    <tr>
        <td><strong>2.5</strong>
        </td>
        <td>
            <p>2026 年 12 月 2 日</p>
        </td>
        <td>
            <p>2028 年 6 月 2 日</p>
        </td>
        <td>
            <p>2.5.0</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.4</strong>
        </td>
        <td>
            <p>2026 年 6 月 3 日</p>
        </td>
        <td>
            <p>2027 年 12 月 3 日</p>
        </td>
        <td>
            <p>2.4.21</p>
        </td>
    </tr>
</table>

> 我們始終樂於傾聽您發現的任何安全性問題。若要回報您在 Kotlin 中發現的問題，請直接在我們的[問題追蹤器](https://youtrack.jetbrains.com/newIssue?project=KT&c=Type%20Security%20Problem)發布訊息，或向我們發送[電子郵件](mailto:security@jetbrains.com)。
> 
{style="tip"}

## 發布歷程記錄 {id="release-history"}

下表列出了以往 Kotlin 版本的詳細資訊：

> 您也可以嘗試使用 [Kotlin 的早期體驗計劃 (EAP) 版本](eap.md#build-details)。
> 
{style="tip"}

<table>
    <tr>
        <th>組建資訊</th>
        <th>組建重點</th>
    </tr>
    <tr>
        <td><strong>2.5.0</strong>
            <p>發布日期：<strong>2026 年 12 月 2 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.5.0" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個語言版本，主打穩定的 Kotlin/Wasm、全新及穩定的語言特性、工具更新、不同平台的效能改進，以及重大修正。</p>
            <p>在 <a href="whatsnew25.md" target="_blank">Kotlin 2.5.0 的新功能</a>中進一步了解 Kotlin 2.5.0。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.4.21</strong>
            <p>發布日期：<strong>2026 年 10 月 8 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.4.21" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 2.4.21 的錯誤修正版本。</p>
            <p>如需更多詳細資訊，請參閱 <a href="https://github.com/JetBrains/kotlin/releases/tag/v2.4.21">changelog</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.4.20</strong>
            <p>發布日期：<strong>2026 年 9 月 7 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.4.20" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個工具版本，包含全新實驗性和穩定的功能、效能改進、錯誤修正和工具更新。</p>
            <p>如需更多詳細資訊，請參閱 <a href="https://github.com/JetBrains/kotlin/releases/tag/v2.4.20">changelog</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.4.10</strong>
            <p>發布日期：<strong>2026 年 7 月 14 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.4.10" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 2.4.0 的錯誤修正版本。</p>
            <p>如需更多詳細資訊，請參閱 <a href="https://github.com/JetBrains/kotlin/releases/tag/v2.4.10">changelog</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.4.0</strong>
            <p>發布日期：<strong>2026 年 6 月 3 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.4.0" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個語言版本，包含全新及穩定的語言特性、工具更新、不同平台的效能改進，以及重大修正。</p>
            <p>在 <a href="whatsnew24.md" target="_blank">Kotlin 2.4.0 的新功能</a>中進一步了解 Kotlin 2.4.0。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.3.21</strong>
            <p>發布日期：<strong>2026 年 4 月 23 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.3.21" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 2.3.20 的錯誤修正版本。</p>
            <p>如需更多詳細資訊，請參閱 <a href="https://github.com/JetBrains/kotlin/releases/tag/v2.3.21">changelog</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.3.20</strong>
            <p>發布日期：<strong>2026 年 3 月 16 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.3.20" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個工具版本，包含效能改進、錯誤修正和工具更新。</p>
            <p>如需更多詳細資訊，請參閱 <a href="https://github.com/JetBrains/kotlin/releases/tag/v2.3.20">changelog</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.3.10</strong>
            <p>發布日期：<strong>2026 年 2 月 5 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.3.10" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 2.3.0 的錯誤修正版本，包含效能改進以及針對罕見之 <a href="https://youtrack.jetbrains.com/issue/KT-83984"><code>kotlinx.serialization</code> 資料競爭</a>問題的重大修正。</p>
            <p>如需更多詳細資訊，請參閱 <a href="https://github.com/JetBrains/kotlin/releases/tag/v2.3.10">changelog</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.3.0</strong>
            <p>發布日期：<strong>2025 年 12 月 16 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.3.0" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個語言版本，包含全新及穩定的語言特性、工具更新、不同平台的效能改進，以及重大修正。</p>
            <p>在 <a href="whatsnew23.md" target="_blank">Kotlin 2.3.0 的新功能</a>中進一步了解 Kotlin 2.3.0。</p>
        </td>
    </tr> 
    <tr>
        <td><strong>2.2.21</strong>
            <p>發布日期：<strong>2025 年 10 月 23 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.2.21" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個錯誤修正版本，包含對 Xcode 26 的支援，以及其他改進和錯誤修正。</p>
            <p>如需更多詳細資訊，請參閱 <a href="https://github.com/JetBrains/kotlin/releases/tag/v2.2.21">changelog</a>。</p>
    </td>
    </tr>
    <tr>
        <td><strong>2.2.20</strong>
            <p>發布日期：<strong>2025 年 9 月 10 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.2.20" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 2.2.0 的工具版本，包含對 Web 開發的重要變更及其他改進。</p>
            <p>在 <a href="whatsnew2220.md" target="_blank">Kotlin 2.2.20 的新功能</a>中進一步了解 Kotlin 2.2.20。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.2.10</strong>
            <p>發布日期：<strong>2025 年 8 月 14 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.2.10" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 2.2.0 的錯誤修正版本。</p>
            <p>如需更多詳細資訊，請參閱 <a href="https://github.com/JetBrains/kotlin/releases/tag/v2.2.10">changelog</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.2.0</strong>
            <p>發布日期：<strong>2025 年 6 月 23 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.2.0" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個語言版本，包含全新及穩定的語言特性、工具更新、不同平台的效能改進，以及重大修正。</p>
            <p>在 <a href="whatsnew22.md" target="_blank">Kotlin 2.2.0 的新功能</a>中進一步了解 Kotlin 2.2.0。</p>
        </td>
    </tr> 
    <tr>
        <td><strong>2.1.21</strong>
            <p>發布日期：<strong>2025 年 5 月 13 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.1.21" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 2.1.20 的錯誤修正版本。</p>
            <p>如需更多詳細資訊，請參閱 <a href="https://github.com/JetBrains/kotlin/releases/tag/v2.1.21">changelog</a>。</p>
        </td>
    </tr> 
   <tr>
        <td><strong>2.1.20</strong>
            <p>發布日期：<strong>2025 年 3 月 20 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.1.20" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
           <p>Kotlin 2.1.0 的工具版本，包含全新實驗性功能、效能改進和錯誤修正。</p>
            <p>在 <a href="whatsnew2120.md" target="_blank">Kotlin 2.1.20 的新功能</a>中進一步了解 Kotlin 2.1.20。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.1.10</strong>
            <p>發布日期：<strong>2025 年 1 月 27 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.1.10" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 2.1.0 的錯誤修正版本。</p>
            <p>如需更多詳細資訊，請參閱 <a href="https://github.com/JetBrains/kotlin/releases/tag/v2.1.10">changelog</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.1.0</strong>
            <p>發布日期：<strong>2024 年 11 月 27 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.1.0" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>引進全新語言特性的語言版本。</p>
            <p>在 <a href="whatsnew21.md" target="_blank">Kotlin 2.1.0 的新功能</a>中進一步了解 Kotlin 2.1.0。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.0.21</strong>
            <p>發布日期：<strong>2024 年 10 月 10 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.0.21" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 2.0.20 的錯誤修正版本。</p>
            <p>如需更多詳細資訊，請參閱 <a href="https://github.com/JetBrains/kotlin/releases/tag/v2.0.21">changelog</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.0.20</strong>
            <p>發布日期：<strong>2024 年 8 月 22 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.0.20" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
           <p>Kotlin 2.0.0 的工具版本，包含效能改進和錯誤修正。功能還包含 Kotlin/Native 垃圾收集器中的並行標記、Kotlin 通用標準函式庫中的 UUID 支援、Compose 編譯器更新，以及最高支援至 Gradle 8.8。
            </p>
            <p>在 <a href="whatsnew2020.md" target="_blank">Kotlin 2.0.20 的新功能</a>中進一步了解 Kotlin 2.0.20。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.0.10</strong>
            <p>發布日期：<strong>2024 年 8 月 6 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.0.10" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 2.0.0 的錯誤修正版本。</p>
            <p>在 <a href="whatsnew20.md" target="_blank">Kotlin 2.0.0 的新功能</a>中進一步了解 Kotlin 2.0.0。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.0.0</strong>
            <p>發布日期：<strong>2024 年 5 月 21 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.0.0" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>隨附穩定版 Kotlin K2 編譯器的語言版本。</p>
            <p>在 <a href="whatsnew20.md" target="_blank">Kotlin 2.0.0 的新功能</a>中進一步了解 Kotlin 2.0.0。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.9.25</strong>
            <p>發布日期：<strong>2024 年 7 月 19 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.9.25" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.9.20、1.9.21、1.9.22、1.9.23 和 1.9.24 的錯誤修正版本。</p>
            <p>在 <a href="whatsnew1920.md" target="_blank">Kotlin 1.9.20 的新功能</a>中進一步了解 Kotlin 1.9.20。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.9.24</strong>
            <p>發布日期：<strong>2024 年 5 月 7 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.9.24" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.9.20、1.9.21、1.9.22 和 1.9.23 的錯誤修正版本。</p>
            <p>在 <a href="whatsnew1920.md" target="_blank">Kotlin 1.9.20 的新功能</a>中進一步了解 Kotlin 1.9.20。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.9.23</strong>
            <p>發布日期：<strong>2024 年 3 月 7 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.9.23" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.9.20、1.9.21 和 1.9.22 的錯誤修正版本。</p>
            <p>在 <a href="whatsnew1920.md" target="_blank">Kotlin 1.9.20 的新功能</a>中進一步了解 Kotlin 1.9.20。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.9.22</strong>
            <p>發布日期：<strong>2023 年 12 月 21 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.9.22" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.9.20 和 1.9.21 的錯誤修正版本。</p>
            <p>在 <a href="whatsnew1920.md" target="_blank">Kotlin 1.9.20 的新功能</a>中進一步了解 Kotlin 1.9.20。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.9.21</strong>
            <p>發布日期：<strong>2023 年 11 月 23 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.9.21" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.9.20 的錯誤修正版本。</p>
            <p>在 <a href="whatsnew1920.md" target="_blank">Kotlin 1.9.20 的新功能</a>中進一步了解 Kotlin 1.9.20。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.9.20</strong>
            <p>發布日期：<strong>2023 年 11 月 1 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.9.20" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個功能版本，包含處於 Beta 階段的 Kotlin K2 編譯器和穩定的 Kotlin Multiplatform。</p>
            <p>進一步了解：</p>
            <list>
                <li><a href="whatsnew1920.md" target="_blank">Kotlin 1.9.20 的新功能</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.9.10</strong>
            <p>發布日期：<strong>2023 年 8 月 23 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.9.10" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.9.0 的錯誤修正版本。</p>
            <p>在 <a href="whatsnew19.md" target="_blank">Kotlin 1.9.0 的新功能</a>中進一步了解 Kotlin 1.9.0。</p>
            <note>針對 Android Studio Giraffe 和 Hedgehog，Kotlin 外掛程式 1.9.10 將隨即將推出的 Android Studio 更新一同提供。</note>
        </td>
    </tr>
    <tr>
        <td><strong>1.9.0</strong>
            <p>發布日期：<strong>2023 年 7 月 6 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.9.0" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個功能版本，包含 Kotlin K2 編譯器更新、全新的列舉類別 values 函式、
                用於開放區間的新運算子、Kotlin Multiplatform 中 Gradle 設定快取的預覽、
                Kotlin Multiplatform 中 Android 目標支援的變更，以及 Kotlin/Native 中自訂記憶體配置器的預覽。
            </p>
            <p>進一步了解：</p>
            <list>
                <li><a href="whatsnew19.md" target="_blank">Kotlin 1.9.0 的新功能</a></li>
                <li><a href="https://www.youtube.com/embed/fvwTZc-dxsM" target="_blank">Kotlin 新功能 YouTube 影片</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.8.22</strong>
            <p>發布日期：<strong>2023 年 6 月 8 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.8.22" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.8.20 的錯誤修正版本。</p>
            <p>在 <a href="whatsnew1820.md" target="_blank">Kotlin 1.8.20 的新功能</a>中進一步了解 Kotlin 1.8.20。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.8.21</strong>
            <p>發布日期：<strong>2023 年 4 月 25 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.8.21" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.8.20 的錯誤修正版本。</p>
            <p>在 <a href="whatsnew1820.md" target="_blank">Kotlin 1.8.20 的新功能</a>中進一步了解 Kotlin 1.8.20。</p>
            <note>針對 Android Studio Flamingo 和 Giraffe，Kotlin 外掛程式 1.8.21 將隨即將推出的 Android Studio 更新一同提供。</note>
        </td>
    </tr>
    <tr>
        <td><strong>1.8.20</strong>
            <p>發布日期：<strong>2023 年 4 月 3 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.8.20" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個功能版本，包含 Kotlin K2 編譯器更新、AutoCloseable 介面、stdlib 中的 Base64 編碼支援、
                預設啟用的全新 JVM 增量編譯，以及全新的 Kotlin/Wasm 編譯器後端。
            </p>
            <p>進一步了解：</p>
            <list>
                <li><a href="whatsnew1820.md" target="_blank">Kotlin 1.8.20 的新功能</a></li>
                <li><a href="https://youtu.be/R1JpkpPzyBU" target="_blank">Kotlin 新功能 YouTube 影片</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.8.10</strong>
            <p>發布日期：<strong>2023 年 2 月 2 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.8.10" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.8.0 的錯誤修正版本。</p>
            <p>進一步了解 <a href="https://github.com/JetBrains/kotlin/releases/tag/v1.8.0" target="_blank">Kotlin 1.8.0</a>。</p>
            <note>針對 Android Studio Electric Eel 和 Flamingo，Kotlin 外掛程式 1.8.10 將隨即將推出的 Android Studio 更新一同提供。</note>
        </td>
    </tr>
    <tr>
        <td><strong>1.8.0</strong>
            <p>發布日期：<strong>2022 年 12 月 28 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.8.0" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個功能版本，提升了 kotlin-reflect 效能、新增適用於 JVM 的遞迴複製或刪除目錄內容實驗性函式，並改善了 Objective-C/Swift 互通性。</p>
            <p>進一步了解：</p>
            <list>
                <li><a href="whatsnew18.md" target="_blank">Kotlin 1.8.0 的新功能</a></li>
                <li><a href="compatibility-guide-18.md" target="_blank">Kotlin 1.8.0 相容性指南</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.7.21</strong>
            <p>發布日期：<strong>2022 年 11 月 9 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.7.21" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.7.20 的錯誤修正版本。</p>
            <p>在 <a href="whatsnew1720.md" target="_blank">Kotlin 1.7.20 的新功能</a>中進一步了解 Kotlin 1.7.20。</p>
            <note>針對 Android Studio Dolphin、Electric Eel 和 Flamingo，Kotlin 外掛程式 1.7.21 將隨即將推出的 Android Studio 更新一同提供。</note>
        </td>
    </tr>
    <tr>
        <td><strong>1.7.20</strong>
            <p>發布日期：<strong>2022 年 9 月 29 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.7.20" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個增量版本，包含全新語言特性、Kotlin K2 編譯器對數個編譯器外掛程式的支援、
                預設啟用的全新 Kotlin/Native 記憶體管理器，以及對 Gradle 7.1 的支援。
            </p>
            <p>進一步了解：</p>
            <list>
                <li><a href="whatsnew1720.md" target="_blank">Kotlin 1.7.20 的新功能</a></li>
                <li><a href="https://youtu.be/OG9npowJgE8" target="_blank">Kotlin 新功能 YouTube 影片</a></li>
                <li><a href="compatibility-guide-1720.md" target="_blank">Kotlin 1.7.20 相容性指南</a></li>
            </list>
            <p>進一步了解 <a href="https://github.com/JetBrains/kotlin/releases/tag/v1.7.20" target="_blank">Kotlin 1.7.20</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.7.10</strong>
            <p>發布日期：<strong>2022 年 7 月 7 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.7.10" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.7.0 的錯誤修正版本。</p>
            <p>進一步了解 <a href="https://github.com/JetBrains/kotlin/releases/tag/v1.7.0" target="_blank">Kotlin 1.7.0</a>。</p>
            <note>針對 Android Studio Dolphin (213) 和 Android Studio Electric Eel (221)，Kotlin 外掛程式 1.7.10 將隨即將推出的 Android Studio 更新一同提供。</note>
        </td>
    </tr>
    <tr>
        <td><strong>1.7.0</strong>
            <p>發布日期：<strong>2022 年 6 月 9 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.7.0" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個功能版本，包含適用於 JVM 且處於 Alpha 階段的 Kotlin K2 編譯器、穩定的語言特性、效能改進，以及穩定實驗性 API 等漸進式變更。</p>
            <p>進一步了解：</p>
            <list>
                <li><a href="whatsnew17.md" target="_blank">Kotlin 1.7.0 的新功能</a></li>
                <li><a href="https://youtu.be/54WEfLKtCGk" target="_blank">Kotlin 新功能 YouTube 影片</a></li>
                <li><a href="compatibility-guide-17.md" target="_blank">Kotlin 1.7.0 相容性指南</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.6.21</strong>
            <p>發布日期：<strong>2022 年 4 月 20 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.6.21" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.6.20 的錯誤修正版本。</p>
            <p>進一步了解 <a href="whatsnew1620.md" target="_blank">Kotlin 1.6.20</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.6.20</strong>
            <p>發布日期：<strong>2022 年 4 月 4 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.6.20" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個增量版本，帶來各項改進，例如：</p>
            <list>
                <li>上下文接收者原型</li>
                <li>對函式介面建構函式的可呼叫參照</li>
                <li>Kotlin/Native：全新記憶體管理器的效能改進</li>
                <li>Multiplatform：預設採用階層式專案結構</li>
                <li>Kotlin/JS：IR 編譯器改進</li>
                <li>Gradle：編譯器執行策略</li>
            </list>
            <p>進一步了解 <a href="whatsnew1620.md" target="_blank">Kotlin 1.6.20</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.6.10</strong>
            <p>發布日期：<strong>2021 年 12 月 14 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.6.10" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.6.0 的錯誤修正版本。</p>
            <p>進一步了解 <a href="https://github.com/JetBrains/kotlin/releases/tag/v1.6.0" target="_blank">Kotlin 1.6.0</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.6.0</strong>
            <p>發布日期：<strong>2021 年 11 月 16 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.6.0" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個功能版本，包含全新語言特性、效能改進，以及穩定實驗性 API 等漸進式變更。</p>
            <p>進一步了解：</p>
            <list>
                <li><a href="https://blog.jetbrains.com/kotlin/2021/11/kotlin-1-6-0-is-released/" target="_blank">發布部落格文章</a></li>
                <li><a href="whatsnew16.md" target="_blank">Kotlin 1.6.0 的新功能</a></li>
                <li><a href="compatibility-guide-16.md" target="_blank">相容性指南</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.5.32</strong>
            <p>發布日期：<strong>2021 年 11 月 29 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.5.32" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.5.31 的錯誤修正版本。</p>
            <p>進一步了解 <a href="whatsnew1530.md" target="_blank">Kotlin 1.5.30</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.5.31</strong>
            <p>發布日期：<strong>2021 年 9 月 20 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.5.31" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.5.30 的錯誤修正版本。</p>
            <p>進一步了解 <a href="whatsnew1530.md" target="_blank">Kotlin 1.5.30</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.5.30</strong>
            <p>發布日期：<strong>2021 年 8 月 23 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.5.30" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個增量版本，帶來各項改進，例如：</p>
            <list>
                <li>在 JVM 上具現化註解類別</li>
                <li>改進選擇加入要求機制與型別推論</li>
                <li>處於 Beta 階段的 Kotlin/JS IR 後端</li>
                <li>支援 Apple 晶片目標</li>
                <li>改進 CocoaPods 支援</li>
                <li>Gradle：Java 工具鏈支援與改進的 daemon 配置</li>
            </list>
            <p>進一步了解：</p>
            <list>
                <li><a href="https://blog.jetbrains.com/kotlin/2021/08/kotlin-1-5-30-released/" target="_blank">發布部落格文章</a></li>
                <li><a href="whatsnew1530.md" target="_blank">Kotlin 1.5.30 的新功能</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.5.21</strong>
            <p>發布日期：<strong>2021 年 7 月 13 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.5.21" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.5.20 的錯誤修正版本。</p>
            <p>進一步了解 <a href="whatsnew1520.md" target="_blank">Kotlin 1.5.20</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.5.20</strong>
            <p>發布日期：<strong>2021 年 6 月 24 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.5.20" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個增量版本，帶來各項改進，例如：</p>
            <list>
                <li>JVM 上預設透過 <code>invokedynamic</code> 進行字串連接</li>
                <li>改進對 Lombok 的支援並支援 JSpecify</li>
                <li>Kotlin/Native：將 KDoc 匯出至 Objective-C 標頭，並加快單一陣列內的 <code>Array.copyInto()</code> 速度</li>
                <li>Gradle：快取註解處理器的類別載入器，並支援 <code>--parallel</code> Gradle 屬性</li>
                <li>統一跨平台的 stdlib 函式行為</li>
            </list>
            <p>進一步了解：</p>
            <list>
                <li><a href="https://blog.jetbrains.com/kotlin/2021/06/kotlin-1-5-20-released/" target="_blank">發布部落格文章</a></li>
                <li><a href="whatsnew1520.md" target="_blank">Kotlin 1.5.20 的新功能</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.5.10</strong>
            <p>發布日期：<strong>2021 年 5 月 24 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.5.10" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.5.0 的錯誤修正版本。</p>
            <p>進一步了解 <a href="https://blog.jetbrains.com/kotlin/2021/05/kotlin-1-5-0-released/" target="_blank">Kotlin 1.5.0</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.5.0</strong>
            <p>發布日期：<strong>2021 年 5 月 5 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.5.0" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個功能版本，包含全新語言特性、效能改進，以及穩定實驗性 API 等漸進式變更。</p>
            <p>進一步了解：</p>
            <list>
                <li><a href="https://blog.jetbrains.com/kotlin/2021/05/kotlin-1-5-0-released/" target="_blank">發布部落格文章</a></li>
                <li><a href="whatsnew15.md" target="_blank">Kotlin 1.5.0 的新功能</a></li>
                <li><a href="compatibility-guide-15.md" target="_blank">相容性指南</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.4.32</strong>
            <p>發布日期：<strong>2021 年 3 月 22 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.4.32" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.4.30 的錯誤修正版本。</p>
            <p>進一步了解 <a href="whatsnew1430.md" target="_blank">Kotlin 1.4.30</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.4.31</strong>
            <p>發布日期：<strong>2021 年 2 月 25 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.4.31" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.4.30 的錯誤修正版本。</p>
            <p>進一步了解 <a href="whatsnew1430.md" target="_blank">Kotlin 1.4.30</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.4.30</strong>
            <p>發布日期：<strong>2021 年 2 月 3 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.4.30" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個增量版本，帶來各項改進，例如：</p>
            <list>
                <li>全新 JVM 後端，目前處於 Beta 階段</li>
                <li>全新語言特性的預覽</li>
                <li>改進 Kotlin/Native 效能</li>
                <li>標準函式庫 API 改進</li>
            </list>
            <p>進一步了解：</p>
            <list>
                <li><a href="https://blog.jetbrains.com/kotlin/2021/02/kotlin-1-4-30-released/" target="_blank">發布部落格文章</a></li>
                <li><a href="whatsnew1430.md" target="_blank">Kotlin 1.4.30 的新功能</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.4.21</strong>
            <p>發布日期：<strong>2020 年 12 月 7 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.4.21" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.4.20 的錯誤修正版本。</p>
            <p>進一步了解 <a href="whatsnew1420.md" target="_blank">Kotlin 1.4.20</a>。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.4.20</strong>
            <p>發布日期：<strong>2020 年 11 月 23 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.4.20" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個增量版本，帶來各項改進，例如：</p>
            <list>
                <li>支援全新 JVM 特性，例如透過 <code>invokedynamic</code> 進行字串連接</li>
                <li>改進 Kotlin Multiplatform Mobile 專案的效能與例外處理</li>
                <li>JDK Path 擴充功能：<code>Path("dir") / "file.txt"</code></li>
            </list>
            <p>進一步了解：</p>
            <list>
                <li><a href="https://blog.jetbrains.com/kotlin/2020/11/kotlin-1-4-20-released/" target="_blank">發布部落格文章</a></li>
                <li><a href="whatsnew1420.md" target="_blank">Kotlin 1.4.20 的新功能</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.4.10</strong>
            <p>發布日期：<strong>2020 年 9 月 7 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.4.10" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.4.0 的錯誤修正版本。</p>
            <p>進一步了解 <a href="https://blog.jetbrains.com/kotlin/2020/08/kotlin-1-4-released-with-a-focus-on-quality-and-performance/" target="_blank">Kotlin 1.4.0</a>。</p>
         </td>
    </tr>
    <tr>
        <td><strong>1.4.0</strong>
            <p>發布日期：<strong>2020 年 8 月 17 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.4.0" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>一個功能版本，包含許多功能和改進，主要聚焦於品質和效能。</p>
            <p>進一步了解：</p>
            <list>
                <li><a href="https://blog.jetbrains.com/kotlin/2020/08/kotlin-1-4-released-with-a-focus-on-quality-and-performance/" target="_blank">發布部落格文章</a></li>
                <li><a href="whatsnew14.md" target="_blank">Kotlin 1.4.0 的新功能</a></li>
                <li><a href="compatibility-guide-14.md" target="_blank">相容性指南</a></li>
                <li><a href="whatsnew14.md#migrating-to-kotlin-1-4-0" target="_blank">遷移至 Kotlin 1.4.0</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.3.72</strong>
            <p>發布日期：<strong>2020 年 4 月 15 日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.3.72" target="_blank">GitHub 上的發布說明</a></p>
        </td>
        <td>
            <p>Kotlin 1.3.70 的錯誤修正版本。</p>
            <p>進一步了解 <a href="https://blog.jetbrains.com/kotlin/2020/03/kotlin-1-3-70-released/" target="_blank">Kotlin 1.3.70</a>。</p>
        </td>
    </tr>
</table>