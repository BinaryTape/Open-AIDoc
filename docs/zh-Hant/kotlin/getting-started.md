[//]: # (title: 開始使用 Kotlin)

<tldr>
<p>最新的 Kotlin 版本：<b><a href="%kotlinLatestWhatsnew%">%kotlinVersion%</a></b></p>
</tldr>

Kotlin 是一種現代化語言，簡潔、多平台，且能與 Java 及其他語言互通。

剛接觸 Kotlin 嗎？參加我們的導覽，直接在瀏覽器中學習基礎知識。

<a href="kotlin-tour-welcome.md" as="button" mode="classic" icon="arrow-right" icon-position="right">開始 Kotlin 導覽</a>

## 安裝 Kotlin {id="install-kotlin"}

每個 [IntelliJ IDEA](https://www.jetbrains.com/idea/download/) 與 [Android Studio](https://developer.android.com/studio) 版本中均已內建 Kotlin。
下載並安裝其中一個 IDE 即可開始使用 Kotlin。

## 選擇您的 Kotlin 使用案例 {id="choose-your-kotlin-use-case"}
 
<tabs>

<tab id="console" title="主控台">

在這裡，您將學習如何使用 Kotlin 開發主控台應用程式並建立單元測試。

1. **[使用 IntelliJ IDEA 專案精靈建立基本的 JVM 應用程式](jvm-get-started.md)。**

2. **[撰寫您的第一個單元測試](jvm-test-using-junit.md)。**

</tab>

<tab id="backend" title="後端">

在這裡，您將學習如何使用 Kotlin 伺服器端開發後端應用程式。

* **將 Kotlin 引進您的 Java 專案：**

  * [設定 Java 專案以搭配 Kotlin 運作](mixing-java-kotlin-intellij.md)
  * [將 Kotlin 測試新增至您的 Java Maven 專案](jvm-test-using-junit.md)

* **使用 Kotlin 從頭開始建立後端應用程式：**

  * [使用 Spring Boot 建立 RESTful Web 服務](jvm-get-started-spring-boot.md)
  * [使用 Ktor 建立 HTTP API](https://ktor.io/docs/creating-http-apis.html)

</tab>

<tab id="cross-platform-mobile" title="跨平台">

在這裡，您將學習如何使用 [Kotlin Multiplatform](https://kotlinlang.org/docs/multiplatform/get-started.html) 開發跨平台應用程式。

1. **[設定您的跨平台開發環境](https://kotlinlang.org/docs/multiplatform/quickstart.html)。**

2. **建立您的第一個 iOS 與 Android 應用程式：**

   * 從頭開始建立跨平台應用程式並：
     * [共享商業邏輯，同時保持原生 UI](https://kotlinlang.org/docs/multiplatform/multiplatform-create-first-app.html)
     * [共享商業邏輯與 UI](https://kotlinlang.org/docs/multiplatform/compose-multiplatform-create-first-app.html)
   * [讓現有的 Android 應用程式也能在 iOS 上運作](https://kotlinlang.org/docs/multiplatform/multiplatform-integrate-in-existing-app.html)
   * [使用 Ktor 與 SQLdelight 建立跨平台應用程式](https://kotlinlang.org/docs/multiplatform/multiplatform-ktor-sqldelight.html)

3. **探索[範例專案](https://kotlinlang.org/docs/multiplatform/multiplatform-samples.html)**。

</tab>

<tab id="android" title="Android">

若要開始使用 Kotlin 進行 Android 開發，請閱讀 [Google 關於在 Android 上開始使用 Kotlin 的建議](https://developer.android.com/kotlin/get-started)。

</tab>

<tab id="data-analysis" title="資料分析">

從建置資料管線到將機器學習模型投入生產環境，Kotlin 都是處理資料並充分發揮其價值的絕佳選擇。

1. **探索並試驗您的資料：**

   * [DataFrame](https://kotlin.github.io/dataframe/overview.html) – 用於資料分析與操作的程式庫。
   * [Kandy](https://kotlin.github.io/kandy/welcome.html) – 用於資料視覺化的繪圖工具。

2. **在 Twitter 上追蹤 Kotlin for Data Analysis：**[KotlinForData](http://twitter.com/KotlinForData)。

</tab>

</tabs>

## 取得支援 {id="get-support"}

如果您遇到任何困難或問題，請在 ![Slack](slack.svg){width=25}{type="joined"} Slack 中尋求協助：[取得邀請](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)，或在我們的[問題追蹤器](https://youtrack.jetbrains.com/issues/KT)中回報問題。

如果此頁面有任何遺漏或令人困惑之處，請[分享您的回饋](https://surveys.hotjar.com/d82e82b0-00d9-44a7-b793-0611bf6189df)。