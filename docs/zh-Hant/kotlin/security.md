[//]: # (title: 安全性)

<show-structure depth="1"/>

我們盡全力確保產品沒有安全性弱點。為了降低引入弱點的風險，請使用應用程式相依性的最新版本。如果您需要使用特定版本的相依性，請遵循 [GitHub 的指引](https://docs.github.com/en/code-security)或在 [CVE 資料庫](https://cve.mitre.org/cgi-bin/cvekey.cgi?keyword=kotlin)中瀏覽已知的弱點。

如果您發現安全性問題，請回報至我們的[問題追蹤器](https://youtrack.jetbrains.com/newIssue?project=KT&c=Type%20Security%20Problem)或傳送電子郵件至 [security@jetbrains.com](mailto:security@jetbrains.com)。如需進一步了解我們協調揭露流程的運作方式，請參閱 [JetBrains 協調披露政策](https://www.jetbrains.com/legal/docs/terms/coordinated-disclosure/)。

如需有關 Kotlin 與 kotlinx 程式庫中安全性修正與受影響版本的最新消息，請參閱 [Kotlin 安全性電子報](https://blog.jetbrains.com/kotlin/2026/11/introducing-the-kotlin-security-newsletter)。

## Kotlin 與標準函式庫 {id="kotlin-and-standard-library"}

請一律使用最新的 Kotlin 版本。為了安全性起見，我們發布在 [Maven Central](https://central.sonatype.com/search?q=g:org.jetbrains.kotlin) 上的版本皆使用以下 PGP 金鑰進行簽署：

* UID：**Kotlin Release &lt;<kt-a@jetbrains.com>&gt;**
* 指紋：**2FBA 29D0 8D2E 25EE 84C1 32C3 0729 A0AF F899 9A87**
* 金鑰大小：**RSA 3072**

從 Kotlin 2.4.0 開始，JVM 平台的 Kotlin 標準函式庫針對每個發行版本系列提供 18 個月的支援週期。語言版本 (2._x_._0_) 及後續的工具版本 (2._x_._20_) 屬於同一個版本系列 (2._x_)。若要進一步了解我們如何處理 JVM 標準函式庫中的安全性弱點，請參閱[標準函式庫安全性支援](releases.md#standard-library-security-support)。

## kotlinx 程式庫 {id="kotlinx-libraries"}

除了 Kotlin 本身之外，我們還在 [Maven Central](https://central.sonatype.com/search?q=g:org.jetbrains.kotlinx) 的 `org.jetbrains.kotlinx` 群組 ID 下發布 kotlinx 程式庫，例如 [`kotlinx.coroutines`](https://github.com/kotlin/kotlinx.coroutines) 與 [`kotlinx.serialization`](https://github.com/Kotlin/kotlinx.serialization)。我們使用獨立的 PGP 金鑰簽署這些程式庫的最新版本，該金鑰可在公開金鑰伺服器上取得：

* UID：**Kotlin Libraries Release &lt;kt-libraries@jetbrains.com&gt;**
* 指紋：**BC90 0CD2 FC9A 9D90 6ECB A48B E382 2B59 020A 349D**
* 金鑰大小：**RSA 3072**

## Kotlin 安全性常見問題：Kotlin 構件中的 Protobuf 弱點 {id="kotlin-security-faq-protobuf-vulnerabilities-in-kotlin-artifacts"}
<!-- Separate when another entry added  -->

### 為什麼安全性掃描工具會回報 Kotlin 構件中的 Protobuf 弱點？ {id="why-do-security-scanners-report-protobuf-vulnerabilities-in-kotlin-artifacts"}

某些 Kotlin 構件打包了 Kotlin 修改過的 `protobuf-javalite` 2.6.1 分支。因此，安全性掃描工具可能會回報與此 Protobuf 版本關聯的 CVE。

其中有兩個 CVE 會影響 Kotlin。兩者皆需要攻擊者控制類別路徑 (classpath) 上的類別，且可能會拖慢元資料剖析速度，進而導致阻斷服務。

其他常被回報的 Protobuf CVE 則影響 Kotlin 未使用的程式碼，或已在 Kotlin 的分支中獲得修復。

### 哪些 Protobuf CVE 目前會影響 Kotlin？ {id="which-protobuf-cves-currently-affect-kotlin"}

* [CVE-2022-3171](https://nvd.nist.gov/vuln/detail/CVE-2022-3171)
* [CVE-2022-3510](https://nvd.nist.gov/vuln/detail/CVE-2022-3510)

這兩個弱點都需要類別路徑上存在受攻擊者控制的類別。攻擊者可導致 Protobuf 剖析器花費過多時間剖析元資料，進而造成阻斷服務。

這兩個弱點都不會導致資料損毀、遠端程式碼執行或其他類型的安全性危害。

**因應措施：** 避免將不受信任的類別作為相依性使用。

### 哪些被回報的 Protobuf CVE 目前「不」影響 Kotlin？ {id="which-reported-protobuf-cves-don-t-currently-affect-kotlin"}

* [CVE-2024-7254](https://nvd.nist.gov/vuln/detail/CVE-2024-7254) 已在 Kotlin 2.3 的 Kotlin Protobuf 分支中修復（請參閱 [KT-80597](https://youtrack.jetbrains.com/issue/KT-80597)）。安全性掃描工具可能仍會針對已修復的複本回報此 CVE。某些構件仍相依於受影響的舊版 `kotlin-reflect`。請參閱[是否還有其他已知問題？](#are-there-any-other-known-problems)。
* [CVE-2022-3509](https://nvd.nist.gov/vuln/detail/CVE-2022-3509) 不影響 Kotlin，因為 Kotlin 並未使用受影響的文字格式剖析器。
* [CVE-2021-22569](https://nvd.nist.gov/vuln/detail/CVE-2021-22569) 不影響 Kotlin。`kotlin-compiler` 與 `kotlin-compiler-embeddable` 構件僅在測試中打包了完整的 `protobuf-java` 程式庫。編譯器程式碼無法存取它。
* [CVE-2015-5237](https://nvd.nist.gov/vuln/detail/CVE-2015-5237) 與 [CVE-2021-22570](https://nvd.nist.gov/vuln/detail/CVE-2021-22570) 僅影響 C++ 程式碼，因此不會影響 Kotlin。

### 為什麼 Kotlin 不能將 Protobuf 更新至較新版本？ {id="why-can-t-kotlin-update-protobuf-to-a-newer-version"}

更新 Protobuf 需要重大的相容性與實作變更。技術細節請參閱 [KT-74258 中的說明](https://youtrack.jetbrains.com/issue/KT-74258/IR-Bump-Protobuf-compiler-version#focus=Change-27-12595819.0-0)。

長期的計畫是將編譯器、`kotlin-reflect` 及 `kotlin-metadata-jvm` 中的 Protobuf 相依性，替換為針對 Kotlin 使用案例最佳化的自訂產生器。追蹤以下 YouTrack 問題以獲取這項工作的最新進展：

* [KT-80594：實作自訂 protobuf 產生器](https://youtrack.jetbrains.com/issue/KT-80594)
* [KT-80595：實作針對元資料最佳化的 protobuf 產生器](https://youtrack.jetbrains.com/issue/KT-80595)

### 哪些 Kotlin 構件打包了 Protobuf？ {id="which-kotlin-artifacts-bundle-protobuf"}

以下構件打包了 Kotlin 修改過的 `protobuf-javalite` 2.6.1 分支：

* `kotlin-compiler`
* `kotlin-reflect`
* `kotlin-metadata-jvm`
* `kotlin-build-tools-impl`
* `kotlin-compiler-embeddable`
* `kotlin-klib-commonizer-embeddable`

`kotlin-compiler` 與 `kotlin-compiler-embeddable` 構件也打包了用於測試的完整 `protobuf-java` 程式庫。編譯器程式碼無法存取該程式庫。生產環境程式碼僅使用 `protobuf-javalite`。

### 是否還有其他已知問題？ {id="are-there-any-other-known-problems"}

包含版本 2.4.21 與 2.5.0 在內的多個 Kotlin 構件相依於 `kotlin-reflect:1.6.10`。其中包括 `kotlin-compiler`、`kotlin-compiler-embeddable`、`kotlin-daemon`、`kotlin-main-kts` 以及指令碼構件。

此版本的 `kotlin-reflect` 受到 [CVE-2024-7254](https://nvd.nist.gov/vuln/detail/CVE-2024-7254) 影響。利用此弱點需要在類別路徑上存在受攻擊者控制的類別。

**因應措施：** 如果您的專案嵌入了 Kotlin 編譯器，或透過 `kotlin-main-kts` 或 JSR-223 使用 Kotlin 指令碼，請明確加入對 `kotlin-reflect` 2.3 或更新版本的相依性。