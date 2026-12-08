[//]: # (title: セキュリティ)

<show-structure depth="1"/>

私たちは自社製品にセキュリティ脆弱性が存在しないよう最善を尽くしています。脆弱性が混入するリスクを低減するために、以下のベストプラクティスに従うことをお勧めします：

* 常に最新の Kotlin リリースを使用してください。セキュリティ上の理由から、[Maven Central](https://central.sonatype.com/search?q=g:org.jetbrains.kotlin) で公開されているリリースには以下の PGP 鍵で署名しています：

  * キー ID: **kt-a@jetbrains.com**
  * フィンガープリント: **2FBA 29D0 8D2E 25EE 84C1 32C3 0729 A0AF F899 9A87**
  * 鍵サイズ: **RSA 3072**

* アプリケーションの依存関係の最新バージョンを使用してください。依存関係の特定のバージョンを使用する必要がある場合は、新しいセキュリティ脆弱性が発見されていないか定期的に確認してください。[GitHub のガイドライン](https://docs.github.com/en/code-security) に従うか、[CVE データベース](https://cve.mitre.org/cgi-bin/cvekey.cgi?keyword=kotlin) で既知の脆弱性を確認できます。

Kotlin 2.4.0 以降、JVM 向けの Kotlin 標準ライブラリには、各リリースラインに対して 18 か月のサポート期間が設けられています。言語リリース (2._x_._0_) とそれに続くツーリングリリース (2._x_._20_) は、同じリリースライン (2._x_) に属します。JVM 向け標準ライブラリにおけるセキュリティ脆弱性の対応方法について詳しくは、[標準ライブラリのセキュリティサポート](releases.md#standard-library-security-support) を参照してください。

私たちは、発見されたセキュリティ問題についての報告をいつでもお待ちしています。Kotlin で発見した脆弱性を報告するには、弊社の[課題トラッカー（Issue Tracker）](https://youtrack.jetbrains.com/newIssue?project=KT&c=Type%20Security%20Problem) に直接投稿するか、[メール](mailto:security@jetbrains.com) をお送りください。

弊社の協調的開示プロセスの仕組みについて詳しくは、[JetBrains Coordinated Disclosure Policy（JetBrains 協調的脆弱性開示ポリシー）](https://www.jetbrains.com/legal/docs/terms/coordinated-disclosure/) を参照してください。

## Kotlin セキュリティ FAQ: Kotlin アーティファクトにおける Protobuf の脆弱性 {id="kotlin-security-faq-protobuf-vulnerabilities-in-kotlin-artifacts"}
<!-- Separate when another entry added  -->

### なぜセキュリティスキャナーは Kotlin アーティファクト内の Protobuf の脆弱性を報告するのですか？ {id="why-do-security-scanners-report-protobuf-vulnerabilities-in-kotlin-artifacts"}

一部の Kotlin アーティファクトには、Kotlin が独自に変更した `protobuf-javalite` 2.6.1 のフォークがバンドルされています。その結果、セキュリティスキャナーがこの Protobuf バージョンに関連する CVE を報告することがあります。

これらの CVE のうち 2 つが Kotlin に影響します。どちらもクラスパス上に攻撃者が制御可能なクラスが存在することが悪用の条件であり、メタデータのパース処理が遅延してサービス運用妨害（DoS: denial of service）を引き起こす可能性があります。

一般的に報告されるその他の Protobuf CVE は、Kotlin が使用していないコードに影響するものか、または Kotlin のフォークですでに修正されているものです。

### 現在どの Protobuf CVE が Kotlin に影響しますか？ {id="which-protobuf-cves-currently-affect-kotlin"}

* [CVE-2022-3171](https://nvd.nist.gov/vuln/detail/CVE-2022-3171)
* [CVE-2022-3510](https://nvd.nist.gov/vuln/detail/CVE-2022-3510)

両方の脆弱性とも、クラスパス上に攻撃者が制御可能なクラスが存在することを必要とします。攻撃者は Protobuf パーサーにメタデータの解析で過度な時間を費やさせ、サービス運用妨害（DoS）を引き起こす可能性があります。

いずれの脆弱性も、データの破損、リモートコード実行、その他のセキュリティ侵害にはつながりません。

**回避策:** 信頼できないクラスを依存関係として使用することを避けてください。

### 報告されている Protobuf CVE のうち、現在 Kotlin に_影響しない_ものはどれですか？ {id="which-reported-protobuf-cves-don-t-currently-affect-kotlin"}

* [CVE-2024-7254](https://nvd.nist.gov/vuln/detail/CVE-2024-7254) は、Kotlin 2.3 において Kotlin の Protobuf フォークで修正されました（[KT-80597](https://youtrack.jetbrains.com/issue/KT-80597) を参照）。セキュリティスキャナーは、修正済みのコピーに対してもこの CVE を報告し続ける場合があります。一部のアーティファクトは、依然として影響を受ける古いバージョンの `kotlin-reflect` に依存しています。[他に既知の問題はありますか？](#are-there-any-other-known-problems) を参照してください。
* [CVE-2022-3509](https://nvd.nist.gov/vuln/detail/CVE-2022-3509) は Kotlin に影響しません。Kotlin が影響を受けるテキスト形式パーサー（text-format parser）を使用していないためです。
* [CVE-2021-22569](https://nvd.nist.gov/vuln/detail/CVE-2021-22569) は Kotlin に影響しません。`kotlin-compiler` および `kotlin-compiler-embeddable` アーティファクトにはテスト専用として完全な `protobuf-java` ライブラリがバンドルされていますが、コンパイラーのコードがそれに到達することはありません。
* [CVE-2015-5237](https://nvd.nist.gov/vuln/detail/CVE-2015-5237) および [CVE-2021-22570](https://nvd.nist.gov/vuln/detail/CVE-2021-22570) は C++ コードのみに影響するため、Kotlin には影響しません。

### なぜ Kotlin は Protobuf を新しいバージョンに更新できないのですか？ {id="why-can-t-kotlin-update-protobuf-to-a-newer-version"}

Protobuf を更新するには、互換性および実装面で大幅な変更が必要となります。技術的な詳細については、[KT-74258 の説明](https://youtrack.jetbrains.com/issue/KT-74258/IR-Bump-Protobuf-compiler-version#focus=Change-27-12595819.0-0) を参照してください。

長期的な計画として、コンパイラー、`kotlin-reflect`、および `kotlin-metadata-jvm` における Protobuf の依存関係を、Kotlin のユースケース向けに最適化されたカスタムジェネレーターで置き換える予定です。この取り組みに関する最新情報を確認するには、以下の YouTrack 課題をフォローしてください：

* [KT-80594: Implement a custom protobuf generator](https://youtrack.jetbrains.com/issue/KT-80594)
* [KT-80595: Implement an optimized protobuf generator for metadata](https://youtrack.jetbrains.com/issue/KT-80595)

### どの Kotlin アーティファクトに Protobuf がバンドルされていますか？ {id="which-kotlin-artifacts-bundle-protobuf"}

以下のアーティファクトに、Kotlin が独自に変更した `protobuf-javalite` 2.6.1 のフォークがバンドルされています：

* `kotlin-compiler`
* `kotlin-reflect`
* `kotlin-metadata-jvm`
* `kotlin-build-tools-impl`
* `kotlin-compiler-embeddable`
* `kotlin-klib-commonizer-embeddable`

`kotlin-compiler` および `kotlin-compiler-embeddable` アーティファクトには、テスト用として完全な `protobuf-java` ライブラリもバンドルされています。コンパイラーのコードがこのライブラリに到達することはありません。本番コードでは `protobuf-javalite` のみが使用されます。

### 他に既知の問題はありますか？ {id="are-there-any-other-known-problems"}

バージョン 2.4.21 や 2.5.0 を含むいくつかの Kotlin アーティファクトは、`kotlin-reflect:1.6.10` に依存しています。これらには `kotlin-compiler`、`kotlin-compiler-embeddable`、`kotlin-daemon`、`kotlin-main-kts`、およびスクリプティング関連のアーティファクトが含まれます。

このバージョンの `kotlin-reflect` は [CVE-2024-7254](https://nvd.nist.gov/vuln/detail/CVE-2024-7254) の影響を受けます。この脆弱性を悪用するには、クラスパス上に攻撃者が制御可能なクラスが存在する必要があります。

**回避策:** プロジェクトに Kotlin コンパイラーを組み込んでいる場合、または `kotlin-main-kts` や JSR-223 経由で Kotlin スクリプティングを使用している場合は、`kotlin-reflect` バージョン 2.3 以降への明示的な依存関係を追加してください。