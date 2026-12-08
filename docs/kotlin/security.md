[//]: # (title: 安全性)

<show-structure depth="1"/>

我们竭尽全力确保产品不存在安全漏洞。为降低引入漏洞的风险，您可以遵循以下最佳做法：

* 始终使用最新的 Kotlin 版本。出于安全考量，我们发布在 [Maven Central](https://central.sonatype.com/search?q=g:org.jetbrains.kotlin) 上的版本均使用以下 PGP 密钥签名：

  * 密钥 ID：**kt-a@jetbrains.com**
  * 指纹：**2FBA 29D0 8D2E 25EE 84C1 32C3 0729 A0AF F899 9A87**
  * 密钥大小：**RSA 3072**

* 使用应用程序依赖项的最新版本。如果您需要使用依赖项的特定版本，请定期检查是否发现了新的安全漏洞。您可以遵循 [GitHub 的指南](https://docs.github.com/en/code-security)，或在 [CVE 数据库](https://cve.mitre.org/cgi-bin/cvekey.cgi?keyword=kotlin) 中浏览已知漏洞。

从 Kotlin 2.4.0 开始，面向 JVM 的 Kotlin 标准库对每个发布系列都有 18 个月的支持期。语言版本（2._x_._0_）和随后的工具链版本（2._x_._20_）属于同一发布系列（2._x_）。要详细了解我们如何处理面向 JVM 的标准库中的安全漏洞，请参阅[标准库安全支持](releases.md#standard-library-security-support)。

我们随时乐于听取您发现的任何安全问题。若要报告在 Kotlin 中发现的漏洞，请直接向我们的[问题跟踪器](https://youtrack.jetbrains.com/newIssue?project=KT&c=Type%20Security%20Problem)提交内容，或向我们发送[电子邮件](mailto:security@jetbrains.com)。

有关我们的负责任披露流程运作方式的更多信息，请参阅 [JetBrains 协同披露政策](https://www.jetbrains.com/legal/docs/terms/coordinated-disclosure/)。

## Kotlin 安全性常见问题解答：Kotlin 工件中的 Protobuf 漏洞 {id="kotlin-security-faq-protobuf-vulnerabilities-in-kotlin-artifacts"}
<!-- Separate when another entry added  -->

### 为什么安全扫描工具会报告 Kotlin 工件中的 Protobuf 漏洞？ {id="why-do-security-scanners-report-protobuf-vulnerabilities-in-kotlin-artifacts"}

部分 Kotlin 工件捆绑了 Kotlin 修改后的 `protobuf-javalite` 2.6.1 复刻。因此，安全扫描工具可能会报告与该 Protobuf 版本关联的 CVE。

其中有两个 CVE 会影响 Kotlin。两者都需要类路径（classpath）上存在攻击者可控制的类，并且可能降低元数据解析速度，从而导致拒绝服务。

其他常被报告的 Protobuf CVE 影响的是 Kotlin 并未使用的代码，或者已在 Kotlin 的复刻中得到修复。

### 当前哪些 Protobuf CVE 会影响 Kotlin？ {id="which-protobuf-cves-currently-affect-kotlin"}

* [CVE-2022-3171](https://nvd.nist.gov/vuln/detail/CVE-2022-3171)
* [CVE-2022-3510](https://nvd.nist.gov/vuln/detail/CVE-2022-3510)

这两个漏洞都需要类路径上存在攻击者可控制的类。攻击者可导致 Protobuf 解析器耗费过多时间解析元数据，从而造成拒绝服务。

这两个漏洞都不会导致数据损坏、远程代码执行或其他类型的安全威胁。

**变通方案：**避免使用不受信任的类作为依赖项。

### 目前哪些被报告的 Protobuf CVE _不会_ 影响 Kotlin？ {id="which-reported-protobuf-cves-don-t-currently-affect-kotlin"}

* [CVE-2024-7254](https://nvd.nist.gov/vuln/detail/CVE-2024-7254) 已在 Kotlin 2.3 中于 Kotlin 的 Protobuf 复刻中修复（请参阅 [KT-80597](https://youtrack.jetbrains.com/issue/KT-80597)）。安全扫描工具可能仍会针对已修复的副本报告此 CVE。某些工件仍依赖受影响的旧版 `kotlin-reflect`。请参阅[是否还有其他已知问题？](#are-there-any-other-known-problems)。
* [CVE-2022-3509](https://nvd.nist.gov/vuln/detail/CVE-2022-3509) 不会影响 Kotlin，因为 Kotlin 并未使用受影响的文本格式解析器。
* [CVE-2021-22569](https://nvd.nist.gov/vuln/detail/CVE-2021-22569) 不会影响 Kotlin。`kotlin-compiler` 和 `kotlin-compiler-embeddable` 工件捆绑完整的 `protobuf-java` 库仅用于测试。编译器代码无法访问该库。
* [CVE-2015-5237](https://nvd.nist.gov/vuln/detail/CVE-2015-5237) 和 [CVE-2021-22570](https://nvd.nist.gov/vuln/detail/CVE-2021-22570) 仅影响 C++ 代码，因此不会影响 Kotlin。

### 为什么 Kotlin 无法将 Protobuf 升级到更高版本？ {id="why-can-t-kotlin-update-protobuf-to-a-newer-version"}

升级 Protobuf 需要进行重大的兼容性和实现更改。有关技术细节，请参阅 [KT-74258 中的说明](https://youtrack.jetbrains.com/issue/KT-74258/IR-Bump-Protobuf-compiler-version#focus=Change-27-12595819.0-0)。

长期方案是用针对 Kotlin 用例进行优化的自定义生成器，替换编译器、`kotlin-reflect` 和 `kotlin-metadata-jvm` 中的 Protobuf 依赖项。关注以下 YouTrack 问题即可获取关于此项工作的最新动态：

* [KT-80594: Implement a custom protobuf generator](https://youtrack.jetbrains.com/issue/KT-80594)
* [KT-80595: Implement an optimized protobuf generator for metadata](https://youtrack.jetbrains.com/issue/KT-80595)

### 哪些 Kotlin 工件捆绑了 Protobuf？ {id="which-kotlin-artifacts-bundle-protobuf"}

以下工件捆绑了 Kotlin 修改后的 `protobuf-javalite` 2.6.1 复刻：

* `kotlin-compiler`
* `kotlin-reflect`
* `kotlin-metadata-jvm`
* `kotlin-build-tools-impl`
* `kotlin-compiler-embeddable`
* `kotlin-klib-commonizer-embeddable`

`kotlin-compiler` 和 `kotlin-compiler-embeddable` 工件还捆绑了完整的 `protobuf-java` 库仅用于测试。编译器代码无法访问该库。生产代码仅使用 `protobuf-javalite`。

### 是否还有其他已知问题？ {id="are-there-any-other-known-problems"}

包括 2.4.21 和 2.5.0 版本在内的若干 Kotlin 工件均依赖 `kotlin-reflect:1.6.10`。这些工件包括 `kotlin-compiler`、`kotlin-compiler-embeddable`、`kotlin-daemon`、`kotlin-main-kts` 以及脚本工件。

该版本的 `kotlin-reflect` 受 [CVE-2024-7254](https://nvd.nist.gov/vuln/detail/CVE-2024-7254) 影响。实施攻击需要类路径上存在攻击者可控制的类。

**变通方案：**如果您的项目嵌入了 Kotlin 编译器，或通过 `kotlin-main-kts` 或 JSR-223 使用 Kotlin 脚本，请显式添加对 2.3 或更高版本的 `kotlin-reflect` 的依赖项。