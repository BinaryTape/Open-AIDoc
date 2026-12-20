[//]: # (title: セキュリティ)

<show-structure depth="1"/>

製品にセキュリティ脆弱性が存在しないよう、最善を尽くしています。脆弱性が混入するリスクを低減するために、アプリケーションの依存関係には最新バージョンを使用してください。依存関係の特定のバージョンを使用する必要がある場合は、[GitHub のガイドライン](https://docs.github.com/en/code-security)に従うか、[CVE データベース](https://cve.mitre.org/cgi-bin/cvekey.cgi?keyword=kotlin)で既知の脆弱性を参照してください。

セキュリティ上の問題を発見した場合は、弊社の[課題トラッカー](https://youtrack.jetbrains.com/newIssue?project=KT&c=Type%20Security%20Problem)に報告するか、[security@jetbrains.com](mailto:security@jetbrains.com) までメールをお送りください。責任ある開示（responsible disclosure）プロセスの仕組みについて詳しくは、[JetBrains Coordinated Disclosure Policy（協調的開示ポリシー）](https://www.jetbrains.com/legal/docs/terms/coordinated-disclosure/)を参照してください。

Kotlin および kotlinx ライブラリにおけるセキュリティ修正や影響を受けるバージョンに関する最新情報については、[Kotlin Security Newsletter](https://blog.jetbrains.com/kotlin/2026/11/introducing-the-kotlin-security-newsletter) を参照してください。

## Kotlin と標準ライブラリ {id="kotlin-and-standard-library"}

常に最新の Kotlin リリースを使用してください。セキュリティ上の目的から、[Maven Central](https://central.sonatype.com/search?q=g:org.jetbrains.kotlin) に公開されているリリースには以下の PGP 鍵で署名を行っています：

* UID: **Kotlin Release &lt;<kt-a@jetbrains.com>&gt;**
* Fingerprint: **2FBA 29D0 8D2E 25EE 84C1 32C3 0729 A0AF F899 9A87**
* Key size: **RSA 3072**

Kotlin 2.4.0 以降、JVM 向けの Kotlin 標準ライブラリには、各リリースラインに対して 18 か月のサポート期間が設けられています。言語リリース（2._x_._0_）とそれに続くツールリリース（2._x_._20_）は、同じリリースライン（2._x_）に属します。JVM 向け標準ライブラリにおけるセキュリティ脆弱性の対処方法について詳しくは、[標準ライブラリのセキュリティサポート](releases.md#standard-library-security-support)を参照してください。

## kotlinx ライブラリ {id="kotlinx-libraries"}

Kotlin 自体に加えて、[`kotlinx.coroutines`](https://github.com/kotlin/kotlinx.coroutines) や [`kotlinx.serialization`](https://github.com/Kotlin/kotlinx.serialization) などの kotlinx ライブラリを、`org.jetbrains.kotlinx` グループ ID のもとで [Maven Central](https://central.sonatype.com/search?q=g:org.jetbrains.kotlinx) に公開しています。これらのライブラリの最新バージョンには別の PGP 鍵で署名しており、公開鍵サーバーで利用可能です：

* UID: **Kotlin Libraries Release &lt;kt-libraries@jetbrains.com&gt;**
* Fingerprint: **BC90 0CD2 FC9A 9D90 6ECB A48B E382 2B59 020A 349D**
* Key size: **RSA 3072**

## Kotlin セキュリティ FAQ：Kotlin アーティファクトにおける Protobuf の脆弱性 {id="kotlin-security-faq-protobuf-vulnerabilities-in-kotlin-artifacts"}
<!-- Separate when another entry added  -->

### セキュリティスキャナーが Kotlin アーティファクトで Protobuf の脆弱性を報告するのはなぜですか？ {id="why-do-security-scanners-report-protobuf-vulnerabilities-in-kotlin-artifacts"}

一部の Kotlin アーティファクトには、Kotlin が修正した `protobuf-javalite` 2.6.1 のフォークが同梱されています。その結果、セキュリティスキャナーがこの Protobuf バージョンに関連する CVE を報告する場合があります。

これらの CVE のうち 2 つが Kotlin に影響します。どちらもクラスパス上に攻撃者が制御可能なクラスが存在することを前提としており、メタデータのパース処理が遅延してサービス運用妨害（DoS: denial of service）が発生する可能性があります。

よく報告されるその他の Protobuf CVE は、Kotlin が使用していないコードに影響するものか、あるいは Kotlin のフォークですでに修正されています。

### 現在 Kotlin に影響を与える Protobuf の CVE はどれですか？ {id="which-protobuf-cves-currently-affect-kotlin"}

* [CVE-2022-3171](https://nvd.nist.gov/vuln/detail/CVE-2022-3171)
* [CVE-2022-3510](https://nvd.nist.gov/vuln/detail/CVE-2022-3510)

どちらの脆弱性もクラスパス上に攻撃者が制御可能なクラスが存在することを前提とします。攻撃者は Protobuf パーサーに過度な時間をかけてメタデータをパースさせ、サービス運用妨害を引き起こすことができます。

いずれの脆弱性も、データの破損、リモートコード実行、その他のセキュリティ侵害にはつながりません。

**回避策：** 信頼できないクラスを依存関係として使用しないようにしてください。

### 報告されている Protobuf の CVE のうち、現在 Kotlin に影響を_与えない_ものはどれですか？ {id="which-reported-protobuf-cves-don-t-currently-affect-kotlin"}

* [CVE-2024-7254](https://nvd.nist.gov/vuln/detail/CVE-2024-7254) は、Kotlin 2.3 の Kotlin 向け Protobuf フォークで修正されました（[KT-80597](https://youtrack.jetbrains.com/issue/KT-80597) を参照）。セキュリティスキャナーは修正済みのコピーに対してもこの CVE を報告することがあります。また、一部のアーティファクトは影響を受ける古いバージョンの `kotlin-reflect` に依然として依存しています。[他に既知の問題はありますか？](#are-there-any-other-known-problems)を参照してください。
* [CVE-2022-3509](https://nvd.nist.gov/vuln/detail/CVE-2022-3509) は、影響を受けるテキスト形式パーサーを Kotlin が使用していないため、Kotlin には影響しません。
* [CVE-2021-22569](https://nvd.nist.gov/vuln/detail/CVE-2021-22569) は Kotlin に影響しません。`kotlin-compiler` および `kotlin-compiler-embeddable` アーティファクトはテスト目的でのみ完全な `protobuf-java` ライブラリを同梱しています。コンパイラーのコードからこのライブラリに到達することはできません。
* [CVE-2015-5237](https://nvd.nist.gov/vuln/detail/CVE-2015-5237) および [CVE-2021-22570](https://nvd.nist.gov/vuln/detail/CVE-2021-22570) は C++ コードのみに影響するため、Kotlin には影響しません。

### Kotlin が Protobuf を新しいバージョンに更新できないのはなぜですか？ {id="why-can-t-kotlin-update-protobuf-to-a-newer-version"}

Protobuf の更新には、互換性と実装に関する大幅な変更が必要です。技術的な詳細については、[KT-74258 での説明](https://youtrack.jetbrains.com/issue/KT-74258/IR-Bump-Protobuf-compiler-version#focus=Change-27-12595819.0-0)を参照してください。

長期的な計画としては、コンパイラー、`kotlin-reflect`、および `kotlin-metadata-jvm` における Protobuf 依存関係を、Kotlin のユースケースに合わせて最適化されたカスタムジェネレーターに置き換える予定です。この作業に関する最新情報については、以下の YouTrack 課題をフォローしてください：

* [KT-80594: Implement a custom protobuf generator](https://youtrack.jetbrains.com/issue/KT-80594)
* [KT-80595: Implement an optimized protobuf generator for metadata](https://youtrack.jetbrains.com/issue/KT-80595)

### Protobuf を同梱している Kotlin アーティファクトはどれですか？ {id="which-kotlin-artifacts-bundle-protobuf"}

以下のアーティファクトは、Kotlin が修正した `protobuf-javalite` 2.6.1 のフォークを同梱しています：

* `kotlin-compiler`
* `kotlin-reflect`
* `kotlin-metadata-jvm`
* `kotlin-build-tools-impl`
* `kotlin-compiler-embeddable`
* `kotlin-klib-commonizer-embeddable`

`kotlin-compiler` および `kotlin-compiler-embeddable` アーティファクトには、テスト用に完全な `protobuf-java` ライブラリも同梱されています。コンパイラーのコードからこのライブラリに到達することはできません。本番コードでは `protobuf-javalite` のみが使用されます。

### 他に既知の問題はありますか？ {id="are-there-any-other-known-problems"}

バージョン 2.4.21 や 2.5.0 を含む複数の Kotlin アーティファクトが `kotlin-reflect:1.6.10` に依存しています。これらには `kotlin-compiler`、`kotlin-compiler-embeddable`、`kotlin-daemon`、`kotlin-main-kts`、およびスクリプティングアーティファクトが含まれます。

このバージョンの `kotlin-reflect` は [CVE-2024-7254](https://nvd.nist.gov/vuln/detail/CVE-2024-7254) の影響を受けます。悪用にはクラスパス上に攻撃者が制御可能なクラスが存在することが必要です。

**回避策：** プロジェクトに Kotlin コンパイラーを組み込んでいる場合や、`kotlin-main-kts` もしくは JSR-223 を介して Kotlin スクリプティングを使用している場合は、`kotlin-reflect` バージョン 2.3 以降への明示的な依存関係を追加してください。