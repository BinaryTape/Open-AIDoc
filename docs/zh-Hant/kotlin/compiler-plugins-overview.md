[//]: # (title: 編譯器外掛程式)

<snippet id="compiler-plugin-description">
編譯器外掛程式會掛入編譯流程，在編譯程式碼時對其進行分析或變更，而不需要修改編譯器本身。例如，它們可以為程式碼加上註解或產生新程式碼，使其能與其他架構或 API 相容。
</snippet>

本頁將介紹可供使用的 Kotlin 編譯器外掛程式，以及如果它們都不符合你的使用案例時該怎麼做。

Kotlin 團隊維護以下編譯器外掛程式：

| 外掛程式 | 說明 |
|------------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------------------------------|
| [All-open](all-open-plugin.md)                                                                 | 自動將加上註解的類別及其成員設為 `open`，以便架構能在執行階段擴充它們。 |
| [AtomicFU](https://github.com/Kotlin/kotlinx-atomicfu)                                         | 將不可部分完成的操作 (atomic operations) 轉換為高效且特定於平台的實作，以實現無鎖並行 (lock-free concurrency)。 |
| [DataFrame](https://kotlin.github.io/dataframe/compiler-plugin.html)                           | 產生具型別的 API，讓你能以安全且符合 Kotlin 慣用語的方式使用 [`DataFrame`](https://kotlin.github.io/dataframe/home.html)。 |
| [JPA](kotlin-jpa-plugin.md)                                                                    | 將加上 JPA 註解的實體設為 `open`，並為其產生零引數建構函式；包裝了 `all-open` 與 `no-arg`。 |
| [`js-plain-objects`](https://github.com/JetBrains/kotlin/tree/master/plugins/js-plain-objects) | 將 Kotlin 類別公開為一般 JavaScript 物件，以提升與 JS 工具和程式庫的互通性。 |
| [`jvm-abi-gen`](https://github.com/JetBrains/kotlin/tree/master/plugins/jvm-abi-gen)           | 產生應用程式二進位介面 (ABI) JAR 檔。 |
| [kapt](kapt.md)                                                                                | 在 Kotlin 程式碼上執行 Java 註解處理器並產生額外的原始程式碼檔案。 |
| [Lombok](lombok.md)                                                                            | 讓 Kotlin 程式碼能夠辨識並使用 Java 原始碼中由 Lombok 註解產生的程式碼。 |
| [`no-arg`](no-arg-plugin.md)                                                                   | 為加上註解的類別產生無引數建構函式，以支援需要此類建構函式的架構。 |
| [Power-assert](power-assert.md)                                                                | 透過顯示運算式各部分的詳細值來增強判斷提示失敗時的詳細資訊。 |
| [SAM with receiver](sam-with-receiver-plugin.md)                                               | 允許 SAM 介面使用帶有接收者的 Lambda，實現更貼近 DSL 的語法。 |
| [Serialization](serialization.md)                                                              | 產生無需反射即可序列化與反序列化 Kotlin 物件的程式碼。 |
| [Spring](kotlin-spring-plugin.md)                                                              | 將加上 Spring 註解的類別與成員設為 `open`；這是基於 `all-open` 的預先設定包裝函式。 |

Google 的 Android 團隊維護：

| 外掛程式 | 說明 |
|---------------------------------------------------------------------------------------------|-------------------------------------------------------------------------------------------------------------------|
| [Compose compiler Gradle plugin](https://developer.android.com/develop/ui/compose/compiler) | 將 Compose 編譯器與 Gradle 整合，以啟用宣告式 UI 功能和 Compose 專屬的最佳化。 |
| [Parcelize plugin](https://plugins.gradle.org/plugin/org.jetbrains.kotlin.plugin.parcelize) | 自動產生 `Parcelable` 實作，讓你能輕鬆在 Android 元件之間傳遞 Kotlin 物件。 |

如果你需要調整編譯流程，但這些外掛程式無法滿足需求，請先確認是否可以使用 [Kotlin Symbol Processing (KSP) API](ksp-overview.md) 或外部 linter（例如 [Android lint](https://developer.android.com/studio/write/lint)）。
你可以瀏覽我們的 [Kotlin Slack](https://slack-chats.kotlinlang.org/c/compiler) 或[聯絡我們](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)，針對你的使用案例尋求建議。

如果你_仍然_找不到符合需求的解決方案，可以[建立自訂編譯器外掛程式](custom-compiler-plugins.md)。請僅將此方法作為最後手段，因為 Kotlin 編譯器外掛程式 API 仍**不穩定**。如果你建立了自訂編譯器外掛程式，則需要投入大量的持續心力來維護它，因為每個編譯器新版本都會引入中斷性變更 (breaking changes)。