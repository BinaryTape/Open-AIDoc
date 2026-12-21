[//]: # (title: 安全)

<show-structure depth="1"/>

我们尽最大努力确保产品不存在安全漏洞。为了降低引入安全漏洞的风险，请使用应用程序依赖项的最新版本。如果您需要使用依赖项的特定版本，请遵循 [GitHub 指南](https://docs.github.com/en/code-security)或在 [CVE 数据库](https://cve.mitre.org/cgi-bin/cvekey.cgi?keyword=kotlin)中浏览已知漏洞。

如果您发现了安全问题，请向我们的[问题跟踪器](https://youtrack.jetbrains.com/newIssue?project=KT&c=Type%20Security%20Problem)报告，或发送电子邮件至 [security@jetbrains.com](mailto:security@jetbrains.com)。有关负责任披露流程运作方式的更多信息，请参阅 [JetBrains 协同披露政策](https://www.jetbrains.com/legal/docs/terms/coordinated-disclosure/)。

有关 Kotlin 和 kotlinx 库中安全修复及受影响版本的最新动态，请参阅 [Kotlin 安全时讯](https://blog.jetbrains.com/kotlin/2026/11/introducing-the-kotlin-security-newsletter)。

## Kotlin 与标准库 {id="kotlin-and-standard-library"}

请始终使用最新的 Kotlin 版本。出于安全目的，我们使用以下 PGP 密钥对发布在 [Maven Central](https://central.sonatype.com/search?q=g:org.jetbrains.kotlin) 上的版本进行签名：

* UID: **Kotlin Release &lt;<kt-a@jetbrains.com>&gt;**
* Fingerprint: **2FBA 29D0 8D2E 25EE 84C1 32C3 0729 A0AF F899 9A87**
* Key size: **RSA 3072**

从 Kotlin 2.4.0 开始，面向 JVM 的 Kotlin 标准库对每个版本线提供 18 个月的支持周期。语言版本（2._x_._0_）和随后的工具版本（2._x_._20_）属于同一版本线（2._x_）。要了解更多关于我们如何处理 JVM 标准库中安全漏洞的信息，请参阅[标准库安全支持](releases.md#standard-library-security-support)。

## kotlinx 库 {id="kotlinx-libraries"}

除了 Kotlin 本身之外，我们还将 kotlinx 库（例如 [`kotlinx.coroutines`](https://github.com/kotlin/kotlinx.coroutines) 和 [`kotlinx.serialization`](https://github.com/Kotlin/kotlinx.serialization)）以 `org.jetbrains.kotlinx` Group ID 发布到 [Maven Central](https://central.sonatype.com/search?q=g:org.jetbrains.kotlinx)。我们使用单独的 PGP 密钥对这些库的最新版本进行签名，该密钥可在公共密钥服务器上获取：

* UID: **Kotlin Libraries Release &lt;kt-libraries@jetbrains.com&gt;**
* Fingerprint: **BC90 0CD2 FC9A 9D90 6ECB A48B E382 2B59 020A 349D**
* Key size: **RSA 3072**

## Kotlin 安全常见问题：Kotlin 工件中的 Protobuf 漏洞 {id="kotlin-security-faq-protobuf-vulnerabilities-in-kotlin-artifacts"}
<!-- Separate when another entry added  -->

### 为什么安全扫描器会报告 Kotlin 工件中的 Protobuf 漏洞？ {id="why-do-security-scanners-report-protobuf-vulnerabilities-in-kotlin-artifacts"}

某些 Kotlin 工件捆绑了 Kotlin 修改后的 `protobuf-javalite` 2.6.1 复刻版本。因此，安全扫描器可能会报告与此 Protobuf 版本关联的 CVE。

其中有两个 CVE 会影响 Kotlin。两者都需要类路径上存在受攻击者控制的类，并且可能减慢元数据解析速度，从而导致拒绝服务。

其他经常被报告的 Protobuf CVE 影响的代码 Kotlin 并未使用，或者已在 Kotlin 的复刻中修复。

### 目前哪些 Protobuf CVE 会影响 Kotlin？ {id="which-protobuf-cves-currently-affect-kotlin"}

* [CVE-2022-3171](https://nvd.nist.gov/vuln/detail/CVE-2022-3171)
* [CVE-2022-3510](https://nvd.nist.gov/vuln/detail/CVE-2022-3510)

这两个漏洞都需要类路径上存在受攻击者控制的类。攻击者可导致 Protobuf 解析器在解析元数据时耗费过多时间，从而引发拒绝服务。

这两个漏洞均不会导致数据损坏、远程代码执行或其他类型的安全破坏。

**变通方案：** 避免将不受信任的类用作依赖项。

### 目前报告的哪些 Protobuf CVE _不_ 影响 Kotlin？ {id="which-reported-protobuf-cves-don-t-currently-affect-kotlin"}

* [CVE-2024-7254](https://nvd.nist.gov/vuln/detail/CVE-2024-7254) 已在 Kotlin 2.3 的 Kotlin Protobuf 复刻中修复（参见 [KT-80597](https://youtrack.jetbrains.com/issue/KT-80597)）。安全扫描器仍可能会针对已修复的副本报告此 CVE。某些工件仍依赖受影响的旧版 `kotlin-reflect`。请参阅[还有其他已知问题吗？](#are-there-any-other-known-problems)。
* [CVE-2022-3509](https://nvd.nist.gov/vuln/detail/CVE-2022-3509) 不影响 Kotlin，因为 Kotlin 未使用受影响的文本格式解析器。
* [CVE-2021-22569](https://nvd.nist.gov/vuln/detail/CVE-2021-22569) 不影响 Kotlin。`kotlin-compiler` 和 `kotlin-compiler-embeddable` 工件仅在测试中捆绑了完整的 `protobuf-java` 库。编译器代码无法访问该库。
* [CVE-2015-5237](https://nvd.nist.gov/vuln/detail/CVE-2015-5237) 和 [CVE-2021-22570](https://nvd.nist.gov/vuln/detail/CVE-2021-22570) 仅影响 C++ 代码，因此不影响 Kotlin。

### 为什么 Kotlin 不能将 Protobuf 更新到更新的版本？ {id="why-can-t-kotlin-update-protobuf-to-a-newer-version"}

更新 Protobuf 需要进行重大的兼容性和实现层面的更改。有关技术细节，请参阅 [KT-74258 中的说明](https://youtrack.jetbrains.com/issue/KT-74258/IR-Bump-Protobuf-compiler-version#focus=Change-27-12595819.0-0)。

长期计划是将编译器、`kotlin-reflect` 和 `kotlin-metadata-jvm` 中的 Protobuf 依赖项替换为针对 Kotlin 用例优化的自定义生成器。关注以下 YouTrack 问题以获取此项工作的最新进展：

* [KT-80594：实现自定义 protobuf 生成器](https://youtrack.jetbrains.com/issue/KT-80594)
* [KT-80595：实现针对元数据优化的 protobuf 生成器](https://youtrack.jetbrains.com/issue/KT-80595)

### 哪些 Kotlin 工件捆绑了 Protobuf？ {id="which-kotlin-artifacts-bundle-protobuf"}

以下工件捆绑了 Kotlin 修改后的 `protobuf-javalite` 2.6.1 复刻版本：

* `kotlin-compiler`
* `kotlin-reflect`
* `kotlin-metadata-jvm`
* `kotlin-build-tools-impl`
* `kotlin-compiler-embeddable`
* `kotlin-klib-commonizer-embeddable`

`kotlin-compiler` 和 `kotlin-compiler-embeddable` 工件还捆绑了用于测试的完整 `protobuf-java` 库。编译器代码无法访问此库。生产代码仅使用 `protobuf-javalite`。

### 还有其他已知问题吗？ {id="are-there-any-other-known-problems"}

包括 2.4.21 和 2.5.0 在内的多个 Kotlin 工件均依赖 `kotlin-reflect:1.6.10`。其中包括 `kotlin-compiler`、`kotlin-compiler-embeddable`、`kotlin-daemon`、`kotlin-main-kts` 以及脚本工件。

该版本的 `kotlin-reflect` 受到 [CVE-2024-7254](https://nvd.nist.gov/vuln/detail/CVE-2024-7254) 的影响。利用该漏洞需要类路径上存在受攻击者控制的类。

**变通方案：** 如果您的项目嵌入了 Kotlin 编译器，或者通过 `kotlin-main-kts` 或 JSR-223 使用了 Kotlin 脚本，请添加对 2.3 或更高版本 `kotlin-reflect` 的显式依赖项。