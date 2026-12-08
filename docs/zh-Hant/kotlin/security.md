[//]: # (title: 安全性)

<show-structure depth="1"/>

我們竭盡所能確保我們的產品沒有安全性弱點。為了降低引入弱點的風險，您可以遵循以下最佳實務：

* 請始終使用最新的 Kotlin 版本。出於安全考量，我們在 [Maven Central](https://central.sonatype.com/search?q=g:org.jetbrains.kotlin) 上發佈的版本均使用以下 PGP 金鑰進行簽署：

  * 金鑰 ID：**kt-a@jetbrains.com**
  * 指紋：**2FBA 29D0 8D2E 25EE 84C1 32C3 0729 A0AF F899 9A87**
  * 金鑰大小：**RSA 3072**

* 使用應用程式相依性的最新版本。如果您需要使用特定版本的相依性，請定期檢查是否發現了任何新的安全性弱點。您可以遵循 [GitHub 指南](https://docs.github.com/en/code-security) 或在 [CVE 資料庫](https://cve.mitre.org/cgi-bin/cvekey.cgi?keyword=kotlin) 中瀏覽已知的弱點。

從 Kotlin 2.4.0 開始，適用於 JVM 的 Kotlin 標準函式庫針對每個發佈版本線提供 18 個月的支援週期。
語言版本（2._x_._0_）與後續的工具版本（2._x_._20_）屬於同一個版本線（2._x_）。
若要進一步了解我們如何處理適用於 JVM 的標準函式庫中的安全性弱點，請參閱[標準函式庫安全支援](releases.md#standard-library-security-support)。

我們隨時歡迎您回報所發現的任何安全問題。若要回報您在 Kotlin 中發現的弱點，請直接在我們的[問題追蹤器](https://youtrack.jetbrains.com/newIssue?project=KT&c=Type%20Security%20Problem)發佈訊息，或傳送[電子郵件](mailto:security@jetbrains.com)給我們。

如需關於我們負責任揭露流程如何運作的詳細資訊，請參閱 [JetBrains 協調披露政策](https://www.jetbrains.com/legal/docs/terms/coordinated-disclosure/)。

## Kotlin 安全性常見問題：Kotlin 構件中的 Protobuf 弱點 {id="kotlin-security-faq-protobuf-vulnerabilities-in-kotlin-artifacts"}
<!-- Separate when another entry added  -->

### 為什麼安全性掃描工具會回報 Kotlin 構件中的 Protobuf 弱點？ {id="why-do-security-scanners-report-protobuf-vulnerabilities-in-kotlin-artifacts"}

某些 Kotlin 構件內嵌了 Kotlin 修改後的 `protobuf-javalite` 2.6.1 分支。因此，安全性掃描工具可能會回報與此 Protobuf 版本相關的 CVE。

其中有兩個 CVE 會影響 Kotlin。這兩者都需要類別路徑 (classpath) 上存在攻擊者控制的類別，且可能會拖慢元資料剖析速度，進而導致阻斷服務。

其他常被回報的 Protobuf CVE 影響的是 Kotlin 未使用的程式碼，或已在 Kotlin 的分支中修復。

### 目前有哪些 Protobuf CVE 會影響 Kotlin？ {id="which-protobuf-cves-currently-affect-kotlin"}

* [CVE-2022-3171](https://nvd.nist.gov/vuln/detail/CVE-2022-3171)
* [CVE-2022-3510](https://nvd.nist.gov/vuln/detail/CVE-2022-3510)

這兩個弱點都需要類別路徑 (classpath) 上存在攻擊者控制的類別。攻擊者可能會使 Protobuf 剖析器耗費過多時間剖析元資料，導致阻斷服務。

這兩個弱點都不會導致資料損毀、遠端程式碼執行或其他類型的安全危害。

**暫時因應措施：** 避免使用不受信任的類別作為相依性。

### 目前有哪些已回報的 Protobuf CVE _不會_ 影響 Kotlin？ {id="which-reported-protobuf-cves-don-t-currently-affect-kotlin"}

* [CVE-2024-7254](https://nvd.nist.gov/vuln/detail/CVE-2024-7254) 已在 Kotlin 2.3 中的 Kotlin Protobuf 分支中修復（請參閱 [KT-80597](https://youtrack.jetbrains.com/issue/KT-80597)）。安全性掃描工具可能仍會針對已修復的複本回報此 CVE。某些構件仍相依於受影響的較舊版本 `kotlin-reflect`。請參閱[還有其他已知問題嗎？](#are-there-any-other-known-problems)。
* [CVE-2022-3509](https://nvd.nist.gov/vuln/detail/CVE-2022-3509) 不會影響 Kotlin，因為 Kotlin 未使用受影響的文字格式剖析器。
* [CVE-2021-22569](https://nvd.nist.gov/vuln/detail/CVE-2021-22569) 不會影響 Kotlin。`kotlin-compiler` 和 `kotlin-compiler-embeddable` 構件僅出於測試目的打包完整的 `protobuf-java` 程式庫。編譯器程式碼無法存取它。
* [CVE-2015-5237](https://nvd.nist.gov/vuln/detail/CVE-2015-5237) 與 [CVE-2021-22570](https://nvd.nist.gov/vuln/detail/CVE-2021-22570) 僅影響 C++ 程式碼，因此不會影響 Kotlin。

### 為什麼 Kotlin 不能將 Protobuf 更新至較新版本？ {id="why-can-t-kotlin-update-protobuf-to-a-newer-version"}

更新 Protobuf 需要大幅調整相容性與實作。如需技術細節，請參閱 [KT-74258 中的說明](https://youtrack.jetbrains.com/issue/KT-74258/IR-Bump-Protobuf-compiler-version#focus=Change-27-12595819.0-0)。

長期的計畫是使用針對 Kotlin 使用案例最佳化的自訂產生器，取代編譯器、`kotlin-reflect` 和 `kotlin-metadata-jvm` 中的 Protobuf 相依性。追蹤以下 YouTrack 問題以取得此項工作的最新動態：

* [KT-80594: Implement a custom protobuf generator](https://youtrack.jetbrains.com/issue/KT-80594)
* [KT-80595: Implement an optimized protobuf generator for metadata](https://youtrack.jetbrains.com/issue/KT-80595)

### 哪些 Kotlin 構件內嵌了 Protobuf？ {id="which-kotlin-artifacts-bundle-protobuf"}

以下構件內嵌了 Kotlin 修改後的 `protobuf-javalite` 2.6.1 分支：

* `kotlin-compiler`
* `kotlin-reflect`
* `kotlin-metadata-jvm`
* `kotlin-build-tools-impl`
* `kotlin-compiler-embeddable`
* `kotlin-klib-commonizer-embeddable`

`kotlin-compiler` 和 `kotlin-compiler-embeddable` 構件還打包了用於測試的完整 `protobuf-java` 程式庫。編譯器程式碼無法存取此程式庫。正式環境程式碼僅使用 `protobuf-javalite`。

### 還有其他已知問題嗎？ {id="are-there-any-other-known-problems"}

多個 Kotlin 構件（包含 2.4.21 和 2.5.0 版本）相依於 `kotlin-reflect:1.6.10`。這些包括 `kotlin-compiler`、`kotlin-compiler-embeddable`、`kotlin-daemon`、`kotlin-main-kts` 以及指令碼構件。

此版本的 `kotlin-reflect` 會受到 [CVE-2024-7254](https://nvd.nist.gov/vuln/detail/CVE-2024-7254) 的影響。若要利用此弱點，需要類別路徑 (classpath) 上存在受攻擊者控制的類別。

**暫時因應措施：** 如果您的專案嵌入了 Kotlin 編譯器，或者透過 `kotlin-main-kts` 或 JSR-223 使用 Kotlin 指令碼，請明確新增對 2.3 或更新版本 `kotlin-reflect` 的相依性。