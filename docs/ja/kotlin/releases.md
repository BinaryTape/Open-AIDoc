[//]: # (title: Kotlinのリリースプロセス)

<web-summary>Kotlinリリースの種類、それぞれのアップデート方法、およびKotlinのリリース履歴について説明します。</web-summary>

<tldr>
    <p>最新のKotlinバージョン: <strong>%kotlinVersion%</strong></p>
    <p><a href="%kotlinLatestWhatsnew%">Kotlin 2.5.0の新機能</a>をご覧ください<!-- and find the bug fix details in the <a href="%kotlinLatestUrl%">changelog</a>-->。</p>
</tldr>

このページでは、Kotlinのリリースサイクルと提供されるリリースの種類について説明します。また、過去および今後のKotlinリリースの詳細、特定のリリースへアップデートする手順についても記載しています。

Kotlin 2.0.0以降、以下の種類のリリーを提供しています：

* _言語リリース（Language releases）_ (2._x_._0_): 言語に大幅な変更をもたらし、ツーリングのアップデートを含みます。6か月に1回リリースされます。
* _ツーリングリリース（Tooling releases）_ (2._x_._20_): 言語リリースの合間にリリースされ、ツーリングの更新、パフォーマンスの向上、バグ修正を含みます。対応する_言語リリース_の3か月後にリリースされます。
* _バグ修正リリース（Bug fix releases）_ (2._x_._yz_): _ツーリングリリース_のバグ修正を含みます。これらのリリースには決まったスケジュールはありません。

> たとえば、言語リリース2.2.0に対しては、ツーリングリリース2.2.20が1回、バグ修正リリース2.2.21が1回のみありました。
>
{style="tip"}

言語リリースおよびツーリングリリースのそれぞれについて、新機能が正式リリースされる前にお試しいただけるよう、いくつかのプレビュー（_EAP_）バージョンも提供しています。詳細については、[Kotlin Early Access Preview（EAP）への参加](eap.md)を参照してください。

> Kotlinの新しいリリースに関する通知を受け取りたい場合は、[Kotlinニュースレター](https://lp.jetbrains.com/subscribe-to-kotlin-news/)の購読、[XのKotlin公式アカウント](https://x.com/kotlin)のフォロー、または[Kotlin GitHubリポジトリ](https://github.com/JetBrains/kotlin)で **Watch | Custom | Releases** オプションを有効にしてください。
> 
{style="note"}

## 今後のKotlinリリース {id="upcoming-kotlin-releases"}

近日公開予定のKotlin安定版リリースの大まかなスケジュールは以下のとおりです：

* **2.5.20**: 2027年3月予定
* **2.6.0**: 2027年6月予定

## 新しいKotlinバージョンへのアップデート {id="update-to-a-new-kotlin-version"}

プロジェクトを新しいリリースにアップグレードするには、ビルドシステムでKotlinのバージョンを更新します。

### Gradle {id="gradle"}

Kotlin %kotlinVersion% にアップデートするには、`build.gradle(.kts)` ファイル内のKotlin Gradleプラグインのバージョンを変更します:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
plugins {
    // `<...>` をターゲット環境に適したプラグイン名に置き換えてください
    kotlin("<...>") version "%kotlinVersion%"
    // たとえば、ターゲット環境がJVMの場合:
    // kotlin("jvm") version "%kotlinVersion%"
    // ターゲットがKotlin Multiplatformの場合:
    // kotlin("multiplatform") version "%kotlinVersion%"
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
plugins {
    // `<...>` をターゲット環境に適したプラグイン名に置き換えてください
    id 'org.jetbrains.kotlin.<...>' version '%kotlinVersion%'
    // たとえば、ターゲット環境がJVMの場合: 
    // id 'org.jetbrains.kotlin.jvm' version '%kotlinVersion%'
    // ターゲットがKotlin Multiplatformの場合:
    // id 'org.jetbrains.kotlin.multiplatform' version '%kotlinVersion%'
}
```

</tab>
</tabs>

以前のKotlinバージョンで作成されたプロジェクトがある場合は、[kotlinxライブラリのバージョンも更新](gradle-configure-project.md#set-a-dependency-on-a-kotlinx-library)する必要があるかどうかを確認してください。

新しい言語リリースに移行する場合、Kotlinプラグインの移行ツールが役立ちます。

> プロジェクトでGradleを使用する方法の詳細については、[Gradleプロジェクトの構成](gradle-configure-project.md)を参照してください。
> 
{style="tip"}

### Maven {id="maven"}

Kotlin %kotlinVersion% にアップデートするには、`pom.xml` ファイル内のバージョンを変更します:

```xml
<properties>
    <kotlin.version>%kotlinVersion%</kotlin.version>
</properties>
```

あるいは、`pom.xml` ファイル内の `kotlin-maven-plugin` のバージョンを変更することもできます:

```xml
<plugins>
    <plugin>
        <groupId>org.jetbrains.kotlin</groupId>
        <artifactId>kotlin-maven-plugin</artifactId>
        <version>%kotlinVersion%</version>
    </plugin>
</plugins>
```

以前のKotlinバージョンで作成されたプロジェクトがある場合は、[kotlinxライブラリのバージョンも更新](maven-set-dependencies.md#dependency-on-a-kotlinx-library)する必要があるかどうかを確認してください。

> プロジェクトでMavenを使用する方法の詳細については、[Maven](maven.md)を参照してください。
>
{style="tip"}

## IDEサポート {id="ide-support"}

Kotlinは、[IntelliJ IDEA](https://www.jetbrains.com/idea/download/) および [Android Studio](https://developer.android.com/kotlin/get-started) で標準で完全にサポートされています。

## 標準ライブラリのセキュリティサポート {id="standard-library-security-support"}

Kotlin 2.4.0以降、JVM向けのKotlin標準ライブラリには各リリースラインごとに18か月のサポート期間が設けられています。
言語リリース（2._x_._0_）とそれに続くツーリングリリース（2._x_._20_）は、同じリリースライン（2._x_）に属します。

JVM向けのKotlin標準ライブラリに影響を与えるセキュリティ脆弱性が発見された場合、以下を同時に提供します:

* セキュリティ修正を含む、そのリリースラインの最新Kotlinリリースに基づくバグ修正リリース。
* アクティブなサポート期間内にあるすべてのリリースライン向けのバグ修正リリース。

たとえば、セキュリティ脆弱性が発見され、最新のKotlinリリースがKotlin 2.5.20である場合、Kotlin 2.5.20向けのバグ修正バージョンのみをリリースします。Kotlin 2.5.0向けのバグ修正バージョンはリリースされません。

以下の表は、すべてのKotlinリリースとそのサポート期間の一覧です:

<table>
    <tr>
        <th>Kotlinリリースライン</th>
        <th>リリース日</th>
        <th>サポート終了日</th>
        <th>最新リリース</th>
    </tr>
    <tr>
        <td><strong>2.5</strong>
        </td>
        <td>
            <p>2026年12月2日</p>
        </td>
        <td>
            <p>2028年6月2日</p>
        </td>
        <td>
            <p>2.5.0</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.4</strong>
        </td>
        <td>
            <p>2026年6月3日</p>
        </td>
        <td>
            <p>2027年12月3日</p>
        </td>
        <td>
            <p>2.4.21</p>
        </td>
    </tr>
</table>

> 発見したセキュリティ問題については、いつでもお知らせください。Kotlinで発見した問題を報告するには、[課題トラッカー](https://youtrack.jetbrains.com/newIssue?project=KT&c=Type%20Security%20Problem)に直接投稿するか、[メール](mailto:security@jetbrains.com)をお送りください。
> 
{style="tip"}

## リリース履歴 {id="release-history"}

以下の表は、過去のKotlinリリースの詳細を示しています:

> [KotlinのEarly Access Preview (EAP) バージョン](eap.md#build-details)を試すこともできます。
> 
{style="tip"}

<table>
    <tr>
        <th>ビルド情報</th>
        <th>ビルドのハイライト</th>
    </tr>
    <tr>
        <td><strong>2.5.0</strong>
            <p>リリース日: <strong>2026年12月2日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.5.0" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>安定版Kotlin/Wasm、新機能および安定化した言語機能、ツーリングのアップデート、各プラットフォーム向けのパフォーマンス改善、重要な修正を特徴とする言語リリース。</p>
            <p>Kotlin 2.5.0の詳細については、<a href="whatsnew25.md" target="_blank">Kotlin 2.5.0の新機能</a>をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.4.21</strong>
            <p>リリース日: <strong>2026年10月8日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.4.21" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 2.4.21のバグ修正リリース。</p>
            <p>詳細については、<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.4.21">変更履歴（changelog）</a>を参照してください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.4.20</strong>
            <p>リリース日: <strong>2026年9月7日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.4.20" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>新しい実験的および安定した機能、パフォーマンスの向上、バグ修正、ツーリングのアップデートを含むツーリングリリース。</p>
            <p>詳細については、<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.4.20">変更履歴（changelog）</a>を参照してください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.4.10</strong>
            <p>リリース日: <strong>2026年7月14日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.4.10" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 2.4.0のバグ修正リリース。</p>
            <p>詳細については、<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.4.10">変更履歴（changelog）</a>を参照してください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.4.0</strong>
            <p>リリース日: <strong>2026年6月3日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.4.0" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>新機能および安定化した言語機能、ツーリングのアップデート、各プラットフォーム向けのパフォーマンス改善、重要な修正を含む言語リリース。</p>
            <p>Kotlin 2.4.0の詳細については、<a href="whatsnew24.md" target="_blank">Kotlin 2.4.0の新機能</a>をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.3.21</strong>
            <p>リリース日: <strong>2026年4月23日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.3.21" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 2.3.20のバグ修正リリース。</p>
            <p>詳細については、<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.3.21">変更履歴（changelog）</a>を参照してください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.3.20</strong>
            <p>リリース日: <strong>2026年3月16日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.3.20" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>パフォーマンスの改善、バグ修正、ツーリングのアップデートを含むツーリングリリース。</p>
            <p>詳細については、<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.3.20">変更履歴（changelog）</a>を参照してください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.3.10</strong>
            <p>リリース日: <strong>2026年2月5日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.3.10" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>パフォーマンスの改善と、稀に発生する<a href="https://youtrack.jetbrains.com/issue/KT-83984"><code>kotlinx.serialization</code> での競合状態（race condition）</a>に対する重要な修正を含むKotlin 2.3.0のバグ修正リリース。</p>
            <p>詳細については、<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.3.10">変更履歴（changelog）</a>を参照してください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.3.0</strong>
            <p>リリース日: <strong>2025年12月16日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.3.0" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>新機能および安定化した言語機能、ツーリングのアップデート、各プラットフォーム向けのパフォーマンス改善、重要な修正を含む言語リリース。</p>
            <p>Kotlin 2.3.0の詳細については、<a href="whatsnew23.md" target="_blank">Kotlin 2.3.0の新機能</a>をご覧ください。</p>
        </td>
    </tr> 
    <tr>
        <td><strong>2.2.21</strong>
            <p>リリース日: <strong>2025年10月23日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.2.21" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Xcode 26のサポート、その他の改善およびバグ修正を含むバグ修正リリース。</p>
            <p>詳細については、<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.2.21">変更履歴（changelog）</a>を参照してください。</p>
    </td>
    </tr>
    <tr>
        <td><strong>2.2.20</strong>
            <p>リリース日: <strong>2025年9月10日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.2.20" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Web開発に関する重要な変更とその他の改善を含む、Kotlin 2.2.0向けのツーリングリリース。</p>
            <p>Kotlin 2.2.20の詳細については、<a href="whatsnew2220.md" target="_blank">Kotlin 2.2.20の新機能</a>をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.2.10</strong>
            <p>リリース日: <strong>2025年8月14日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.2.10" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 2.2.0のバグ修正リリース。</p>
            <p>詳細については、<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.2.10">変更履歴（changelog）</a>を参照してください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.2.0</strong>
            <p>リリース日: <strong>2025年6月23日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.2.0" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>新機能および安定化した言語機能、ツーリングのアップデート、各プラットフォーム向けのパフォーマンス改善、重要な修正を含む言語リリース。</p>
            <p>Kotlin 2.2.0の詳細については、<a href="whatsnew22.md" target="_blank">Kotlin 2.2.0の新機能</a>をご覧ください。</p>
        </td>
    </tr> 
    <tr>
        <td><strong>2.1.21</strong>
            <p>リリース日: <strong>2025年5月13日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.1.21" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 2.1.20のバグ修正リリース。</p>
            <p>詳細については、<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.1.21">変更履歴（changelog）</a>を参照してください。</p>
        </td>
    </tr> 
   <tr>
        <td><strong>2.1.20</strong>
            <p>リリース日: <strong>2025年3月20日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.1.20" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
           <p>新しい実験的機能、パフォーマンスの向上、バグ修正を含むKotlin 2.1.0向けのツーリングリリース。</p>
            <p>Kotlin 2.1.20の詳細については、<a href="whatsnew2120.md" target="_blank">Kotlin 2.1.20の新機能</a>をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.1.10</strong>
            <p>リリース日: <strong>2025年1月27日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.1.10" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 2.1.0のバグ修正リリース。</p>
            <p>詳細については、<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.1.10">変更履歴（changelog）</a>を参照してください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.1.0</strong>
            <p>リリース日: <strong>2024年11月27日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.1.0" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>新しい言語機能を導入した言語リリース。</p>
            <p>Kotlin 2.1.0の詳細については、<a href="whatsnew21.md" target="_blank">Kotlin 2.1.0の新機能</a>をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.0.21</strong>
            <p>リリース日: <strong>2024年10月10日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.0.21" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 2.0.20のバグ修正リリース。</p>
            <p>詳細については、<a href="https://github.com/JetBrains/kotlin/releases/tag/v2.0.21">変更履歴（changelog）</a>を参照してください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.0.20</strong>
            <p>リリース日: <strong>2024年8月22日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.0.20" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
           <p>パフォーマンスの改善とバグ修正を含むKotlin 2.0.0向けのツーリングリリース。Kotlin/Nativeのガベージコレクターでのコンカレントマーキング、Kotlin共通標準ライブラリでのUUIDサポート、Composeコンパイラの更新、Gradle 8.8までのサポートなどの機能も含まれます。
            </p>
            <p>Kotlin 2.0.20の詳細については、<a href="whatsnew2020.md" target="_blank">Kotlin 2.0.20の新機能</a>をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.0.10</strong>
            <p>リリース日: <strong>2024年8月6日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.0.10" target="_blank">Release on GitHub</a></p>
        </td>
        <td>
            <p>Kotlin 2.0.0のバグ修正リリース。</p>
            <p>Kotlin 2.0.0の詳細については、<a href="whatsnew20.md" target="_blank">Kotlin 2.0.0の新機能</a>をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>2.0.0</strong>
            <p>リリース日: <strong>2024年5月21日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v2.0.0" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>安定版Kotlin K2コンパイラを含む言語リリース。</p>
            <p>Kotlin 2.0.0の詳細については、<a href="whatsnew20.md" target="_blank">Kotlin 2.0.0の新機能</a>をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.9.25</strong>
            <p>リリース日: <strong>2024年7月19日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.9.25" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.9.20、1.9.21、1.9.22、1.9.23、および1.9.24のバグ修正リリース。</p>
            <p>Kotlin 1.9.20の詳細については、<a href="whatsnew1920.md" target="_blank">Kotlin 1.9.20の新機能</a>をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.9.24</strong>
            <p>リリース日: <strong>2024年5月7日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.9.24" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.9.20、1.9.21、1.9.22、および1.9.23のバグ修正リリース。</p>
            <p>Kotlin 1.9.20の詳細については、<a href="whatsnew1920.md" target="_blank">Kotlin 1.9.20の新機能</a>をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.9.23</strong>
            <p>リリース日: <strong>2024年3月7日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.9.23" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.9.20、1.9.21、および1.9.22のバグ修正リリース。</p>
            <p>Kotlin 1.9.20の詳細については、<a href="whatsnew1920.md" target="_blank">Kotlin 1.9.20の新機能</a>をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.9.22</strong>
            <p>リリース日: <strong>2023年12月21日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.9.22" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.9.20および1.9.21のバグ修正リリース。</p>
            <p>Kotlin 1.9.20の詳細については、<a href="whatsnew1920.md" target="_blank">Kotlin 1.9.20の新機能</a>をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.9.21</strong>
            <p>リリース日: <strong>2023年11月23日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.9.21" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.9.20のバグ修正リリース。</p>
            <p>Kotlin 1.9.20の詳細については、<a href="whatsnew1920.md" target="_blank">Kotlin 1.9.20の新機能</a>をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.9.20</strong>
            <p>リリース日: <strong>2023年11月1日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.9.20" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin K2コンパイラのベータ版と安定版Kotlin Multiplatformを含む機能リリース。</p>
            <p>詳細はこちら:</p>
            <list>
                <li><a href="whatsnew1920.md" target="_blank">Kotlin 1.9.20の新機能</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.9.10</strong>
            <p>リリース日: <strong>2023年8月23日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.9.10" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.9.0のバグ修正リリース。</p>
            <p>Kotlin 1.9.0の詳細については、<a href="whatsnew19.md" target="_blank">Kotlin 1.9.0の新機能</a>をご覧ください。</p>
            <note>Android Studio GiraffeおよびHedgehog向けには、今後のAndroid StudioアップデートでKotlinプラグイン1.9.10が提供されます。</note>
        </td>
    </tr>
    <tr>
        <td><strong>1.9.0</strong>
            <p>リリース日: <strong>2023年7月6日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.9.0" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin K2コンパイラの更新、新しいenum class values関数、オープンエンドの範囲用新演算子、Kotlin MultiplatformでのGradle構成キャッシュのプレビュー、Kotlin MultiplatformでのAndroidターゲットサポートの変更、Kotlin/Nativeでのカスタムメモリアロケーターのプレビューを含む機能リリース。
            </p>
            <p>詳細はこちら:</p>
            <list>
                <li><a href="whatsnew19.md" target="_blank">Kotlin 1.9.0の新機能</a></li>
                <li><a href="https://www.youtube.com/embed/fvwTZc-dxsM" target="_blank">What's new in Kotlin YouTube動画</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.8.22</strong>
            <p>リリース日: <strong>2023年6月8日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.8.22" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.8.20のバグ修正リリース。</p>
            <p>Kotlin 1.8.20の詳細については、<a href="whatsnew1820.md" target="_blank">Kotlin 1.8.20の新機能</a>をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.8.21</strong>
            <p>リリース日: <strong>2023年4月25日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.8.21" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.8.20のバグ修正リリース。</p>
            <p>Kotlin 1.8.20の詳細については、<a href="whatsnew1820.md" target="_blank">Kotlin 1.8.20の新機能</a>をご覧ください。</p>
            <note>Android Studio FlamingoおよびGiraffe向けには、今後のAndroid StudioアップデートでKotlinプラグイン1.8.21が提供されます。</note>
        </td>
    </tr>
    <tr>
        <td><strong>1.8.20</strong>
            <p>リリース日: <strong>2023年4月3日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.8.20" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin K2コンパイラの更新、標準ライブラリのAutoCloseableインターフェースとBase64エンコーディング、デフォルトで有効になった新しいJVMインクリメンタルコンパイル、新しいKotlin/Wasmコンパイラバックエンドを含む機能リリース。
            </p>
            <p>詳細はこちら:</p>
            <list>
                <li><a href="whatsnew1820.md" target="_blank">Kotlin 1.8.20の新機能</a></li>
                <li><a href="https://youtu.be/R1JpkpPzyBU" target="_blank">What's new in Kotlin YouTube動画</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.8.10</strong>
            <p>リリース日: <strong>2023年2月2日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.8.10" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.8.0のバグ修正リリース。</p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.8.0" target="_blank">Kotlin 1.8.0</a>の詳細をご覧ください。</p>
            <note>Android Studio Electric EelおよびFlamingo向けには、今後のAndroid StudioアップデートでKotlinプラグイン1.8.10が提供されます。</note>
        </td>
    </tr>
    <tr>
        <td><strong>1.8.0</strong>
            <p>リリース日: <strong>2022年12月28日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.8.0" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>kotlin-reflectのパフォーマンス向上、JVM向けのディレクトリ内容を再帰的にコピーまたは削除する新しい実験的関数、Objective-C/Swift相互運用の改善を含む機能リリース。</p>
            <p>詳細はこちら:</p>
            <list>
                <li><a href="whatsnew18.md" target="_blank">Kotlin 1.8.0の新機能</a></li>
                <li><a href="compatibility-guide-18.md" target="_blank">Kotlin 1.8.0の互換性ガイド</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.7.21</strong>
            <p>リリース日: <strong>2022年11月9日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.7.21" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.7.20のバグ修正リリース。</p>
            <p>Kotlin 1.7.20の詳細については、<a href="whatsnew1720.md" target="_blank">Kotlin 1.7.20の新機能</a>をご覧ください。</p>
            <note>Android Studio Dolphin、Electric Eel、およびFlamingo向けには、今後のAndroid StudioアップデートでKotlinプラグイン1.7.21が提供されます。</note>
        </td>
    </tr>
    <tr>
        <td><strong>1.7.20</strong>
            <p>リリース日: <strong>2022年9月29日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.7.20" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>新しい言語機能、Kotlin K2コンパイラでの複数のコンパイラプラグインのサポート、デフォルトで有効になった新しいKotlin/Nativeメモリマネージャー、Gradle 7.1のサポートを含むインクリメンタルリリース。
            </p>
            <p>詳細はこちら:</p>
            <list>
                <li><a href="whatsnew1720.md" target="_blank">Kotlin 1.7.20の新機能</a></li>
                <li><a href="https://youtu.be/OG9npowJgE8" target="_blank">What's new in Kotlin YouTube動画</a></li>
                <li><a href="compatibility-guide-1720.md" target="_blank">Kotlin 1.7.20の互換性ガイド</a></li>
            </list>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.7.20" target="_blank">Kotlin 1.7.20</a>の詳細をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.7.10</strong>
            <p>リリース日: <strong>2022年7月7日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.7.10" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.7.0のバグ修正リリース。</p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.7.0" target="_blank">Kotlin 1.7.0</a>の詳細をご覧ください。</p>
            <note>Android Studio Dolphin (213) およびAndroid Studio Electric Eel (221) 向けには、今後のAndroid StudioアップデートでKotlinプラグイン1.7.10が提供されます。</note>
        </td>
    </tr>
    <tr>
        <td><strong>1.7.0</strong>
            <p>リリース日: <strong>2022年6月9日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.7.0" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>JVM向けKotlin K2コンパイラのアルファ版、安定化した言語機能、パフォーマンスの向上、実験的APIの安定化などの漸進的な変更を含む機能リリース。</p>
            <p>詳細はこちら:</p>
            <list>
                <li><a href="whatsnew17.md" target="_blank">Kotlin 1.7.0の新機能</a></li>
                <li><a href="https://youtu.be/54WEfLKtCGk" target="_blank">What's new in Kotlin YouTube動画</a></li>
                <li><a href="compatibility-guide-17.md" target="_blank">Kotlin 1.7.0の互換性ガイド</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.6.21</strong>
            <p>リリース日: <strong>2022年4月20日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.6.21" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.6.20のバグ修正リリース。</p>
            <p><a href="whatsnew1620.md" target="_blank">Kotlin 1.6.20</a>の詳細をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.6.20</strong>
            <p>リリース日: <strong>2022年4月4日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.6.20" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>以下のようなさまざまな改善を含むインクリメンタルリリース:</p>
            <list>
                <li>コンテキストレシーバーのプロトタイプ</li>
                <li>関数型インターフェースのコンストラクタへの呼び出し可能参照</li>
                <li>Kotlin/Native: 新しいメモリマネージャーのパフォーマンス改善</li>
                <li>Multiplatform: デフォルトでの階層的プロジェクト構造</li>
                <li>Kotlin/JS: IRコンパイラの改善</li>
                <li>Gradle: コンパイラ実行戦略</li>
            </list>
            <p><a href="whatsnew1620.md" target="_blank">Kotlin 1.6.20</a>の詳細をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.6.10</strong>
            <p>リリース日: <strong>2021年12月14日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.6.10" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.6.0のバグ修正リリース。</p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.6.0" target="_blank">Kotlin 1.6.0</a>の詳細をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.6.0</strong>
            <p>リリース日: <strong>2021年11月16日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.6.0" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>新しい言語機能、パフォーマンスの向上、実験的APIの安定化などの漸進的な変更を含む機能リリース。</p>
            <p>詳細はこちら:</p>
            <list>
                <li><a href="https://blog.jetbrains.com/kotlin/2021/11/kotlin-1-6-0-is-released/" target="_blank">リリースブログ記事</a></li>
                <li><a href="whatsnew16.md" target="_blank">Kotlin 1.6.0の新機能</a></li>
                <li><a href="compatibility-guide-16.md" target="_blank">互換性ガイド</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.5.32</strong>
            <p>リリース日: <strong>2021年11月29日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.5.32" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.5.31のバグ修正リリース。</p>
            <p><a href="whatsnew1530.md" target="_blank">Kotlin 1.5.30</a>の詳細をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.5.31</strong>
            <p>リリース日: <strong>2021年9月20日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.5.31" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.5.30のバグ修正リリース。</p>
            <p><a href="whatsnew1530.md" target="_blank">Kotlin 1.5.30</a>の詳細をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.5.30</strong>
            <p>リリース日: <strong>2021年8月23日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.5.30" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>以下のようなさまざまな改善を含むインクリメンタルリリース:</p>
            <list>
                <li>JVMでのアノテーションクラスのインスタンス化</li>
                <li>オプトイン要求メカニズムと型推論の改善</li>
                <li>Kotlin/JS IRバックエンドのベータ版</li>
                <li>Apple Siliconターゲットのサポート</li>
                <li>CocoaPodsサポートの改善</li>
                <li>Gradle: Javaツールチェーンのサポートおよびデーモン構成の改善</li>
            </list>
            <p>詳細はこちら:</p>
            <list>
                <li><a href="https://blog.jetbrains.com/kotlin/2021/08/kotlin-1-5-30-released/" target="_blank">リリースブログ記事</a></li>
                <li><a href="whatsnew1530.md" target="_blank">Kotlin 1.5.30の新機能</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.5.21</strong>
            <p>リリース日: <strong>2021年7月13日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.5.21" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.5.20のバグ修正リリース。</p>
            <p><a href="whatsnew1520.md" target="_blank">Kotlin 1.5.20</a>の詳細をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.5.20</strong>
            <p>リリース日: <strong>2021年6月24日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.5.20" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>以下のようなさまざまな改善を含むインクリメンタルリリース:</p>
            <list>
                <li>JVMでデフォルトとなった <code>invokedynamic</code> による文字列結合</li>
                <li>Lombokのサポート改善およびJSpecifyのサポート</li>
                <li>Kotlin/Native: Objective-CヘッダーへのKDocエクスポートおよび同一配列内でのより高速な <code>Array.copyInto()</code></li>
                <li>Gradle: アノテーションプロセッサのクラスローダーのキャッシュおよび <code>--parallel</code> Gradleプロパティのサポート</li>
                <li>プラットフォーム間での標準ライブラリ関数の動作の統一</li>
            </list>
            <p>詳細はこちら:</p>
            <list>
                <li><a href="https://blog.jetbrains.com/kotlin/2021/06/kotlin-1-5-20-released/" target="_blank">リリースブログ記事</a></li>
                <li><a href="whatsnew1520.md" target="_blank">Kotlin 1.5.20の新機能</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.5.10</strong>
            <p>リリース日: <strong>2021年5月24日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.5.10" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.5.0のバグ修正リリース。</p>
            <p><a href="https://blog.jetbrains.com/kotlin/2021/05/kotlin-1-5-0-released/" target="_blank">Kotlin 1.5.0</a>の詳細をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.5.0</strong>
            <p>リリース日: <strong>2021年5月5日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.5.0" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>新しい言語機能、パフォーマンスの向上、実験的APIの安定化などの漸進的な変更を含む機能リリース。</p>
            <p>詳細はこちら:</p>
            <list>
                <li><a href="https://blog.jetbrains.com/kotlin/2021/05/kotlin-1-5-0-released/" target="_blank">リリースブログ記事</a></li>
                <li><a href="whatsnew15.md" target="_blank">Kotlin 1.5.0の新機能</a></li>
                <li><a href="compatibility-guide-15.md" target="_blank">互換性ガイド</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.4.32</strong>
            <p>リリース日: <strong>2021年3月22日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.4.32" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.4.30のバグ修正リリース。</p>
            <p><a href="whatsnew1430.md" target="_blank">Kotlin 1.4.30</a>の詳細をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.4.31</strong>
            <p>リリース日: <strong>2021年2月25日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.4.31" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.4.30のバグ修正リリース。</p>
            <p><a href="whatsnew1430.md" target="_blank">Kotlin 1.4.30</a>の詳細をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.4.30</strong>
            <p>リリース日: <strong>2021年2月3日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.4.30" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>以下のようなさまざまな改善を含むインクリメンタルリリース:</p>
            <list>
                <li>ベータ版となった新しいJVMバックエンド</li>
                <li>新しい言語機能のプレビュー</li>
                <li>Kotlin/Nativeのパフォーマンス改善</li>
                <li>標準ライブラリAPIの改善</li>
            </list>
            <p>詳細はこちら:</p>
            <list>
                <li><a href="https://blog.jetbrains.com/kotlin/2021/02/kotlin-1-4-30-released/" target="_blank">リリースブログ記事</a></li>
                <li><a href="whatsnew1430.md" target="_blank">Kotlin 1.4.30の新機能</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.4.21</strong>
            <p>リリース日: <strong>2020年12月7日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.4.21" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.4.20のバグ修正リリース。</p>
            <p><a href="whatsnew1420.md" target="_blank">Kotlin 1.4.20</a>の詳細をご覧ください。</p>
        </td>
    </tr>
    <tr>
        <td><strong>1.4.20</strong>
            <p>リリース日: <strong>2020年11月23日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.4.20" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>以下のようなさまざまな改善を含むインクリメンタルリリース:</p>
            <list>
                <li><code>invokedynamic</code> による文字列結合など、新しいJVM機能のサポート</li>
                <li>Kotlin Multiplatform Mobileプロジェクトのパフォーマンスと例外処理の改善</li>
                <li>JDK Path用の拡張機能: <code>Path("dir") / "file.txt"</code></li>
            </list>
            <p>詳細はこちら:</p>
            <list>
                <li><a href="https://blog.jetbrains.com/kotlin/2020/11/kotlin-1-4-20-released/" target="_blank">リリースブログ記事</a></li>
                <li><a href="whatsnew1420.md" target="_blank">Kotlin 1.4.20の新機能</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.4.10</strong>
            <p>リリース日: <strong>2020年9月7日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.4.10" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.4.0のバグ修正リリース。</p>
            <p><a href="https://blog.jetbrains.com/kotlin/2020/08/kotlin-1-4-released-with-a-focus-on-quality-and-performance/" target="_blank">Kotlin 1.4.0</a>の詳細をご覧ください。</p>
         </td>
    </tr>
    <tr>
        <td><strong>1.4.0</strong>
            <p> リリース日: <strong>2020年8月17日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.4.0" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>品質とパフォーマンスに焦点を当てた多くの機能と改善を含む機能リリース。</p>
            <p>詳細はこちら:</p>
            <list>
                <li><a href="https://blog.jetbrains.com/kotlin/2020/08/kotlin-1-4-released-with-a-focus-on-quality-and-performance/" target="_blank">リリースブログ記事</a></li>
                <li><a href="whatsnew14.md" target="_blank">Kotlin 1.4.0の新機能</a></li>
                <li><a href="compatibility-guide-14.md" target="_blank">互換性ガイド</a></li>
                <li><a href="whatsnew14.md#migrating-to-kotlin-1-4-0" target="_blank">Kotlin 1.4.0への移行</a></li>
            </list>
        </td>
    </tr>
    <tr>
        <td><strong>1.3.72</strong>
            <p> リリース日: <strong>2020年4月15日</strong></p>
            <p><a href="https://github.com/JetBrains/kotlin/releases/tag/v1.3.72" target="_blank">GitHubでのリリース</a></p>
        </td>
        <td>
            <p>Kotlin 1.3.70のバグ修正リリース。</p>
            <p><a href="https://blog.jetbrains.com/kotlin/2020/03/kotlin-1-3-70-released/" target="_blank">Kotlin 1.3.70</a>の詳細をご覧ください。</p>
        </td>
    </tr>
</table>