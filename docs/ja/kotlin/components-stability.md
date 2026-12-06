[//]: # (title: Kotlinコンポーネントの安定性)

<web-summary>KotlinにおけるExperimental、Alpha、Beta、Stableの意味を理解し、コンパイラ、ライブラリ、ビルドツールの安定性を確認します。</web-summary>

Kotlin言語とツールセットは、JVM、JS、Nativeターゲット向けのコンパイラ、標準ライブラリ、各種付随ツールなど、多くのコンポーネントに分かれています。
これらのコンポーネントの多くは**Stable**（安定）として正式にリリースされており、これは[「快適なアップデート」と「言語をモダンに保つ」という原則](kotlin-evolution-principles.md)に従って、後方互換性を保ちながら進化してきたことを意味します。

「フィードバックループ」の原則に従い、コミュニティが試せるように多くの機能を早期にリリースしているため、まだ**Stable**としてリリースされていないコンポーネントも多数あります。
それらの中にはごく初期段階のものもあれば、より成熟したものもあります。
各コンポーネントがどの程度の速度で進化しているか、また採用時にユーザーが負うリスクのレベルに応じて、**Experimental**、**Alpha**、または**Beta**とマークしています。

## 安定性レベルの説明 {id="stability-levels-explained"}

以下は、これらの安定性レベルとその意味に関するクイックガイドです。

**Experimental**は「トイプロジェクト（実験的なプロジェクト）でのみ試してください」を意味します：
* アイデアとその実現可能性をテストしている段階です。一部のユーザーに試してもらい、フィードバックを共有してほしいと考えています。スコープは最小限であり、機能はいつでも変更または削除される可能性があります。安定性や互換性は保証されません。

**Alpha**は「これが本番環境で使用可能（プロダクションレディ）になるべきかをテストしている」ことを意味します：
* これを製品化することを意図しており、最終的な形を決定するためにユーザー価値と市場適合性を検証しています。機能セットはまだ不完全であり、破壊的変更（breaking changes）が予想されます。仮説が成り立たない場合、機能を大幅に変更または提供を終了する可能性があります。

**Beta**は「使用可能であり、移行の問題を最小限に抑えるよう最善を尽くします」を意味します：
* ほぼ完成しており、現在ユーザーからのフィードバックが特に重要です。
* ただし、100%完成しているわけではないため、（ユーザー自身のフィードバックに基づくものも含め）変更の可能性があります。
* スムーズにアップデートできるよう、事前に非推奨（deprecation）警告に注意してください。

_Experimental_、_Alpha_、_Beta_を総称して**プレスタブル（pre-stable）**レベルと呼びます。

<a name="stable"/>

**Stable**は「最も保守的なシナリオでも使用できます」を意味します：
* 完成しています。厳格な[後方互換性ルール](https://kotlinfoundation.org/language-committee-guidelines/)に従って進化させていきます。

安定性レベルは、コンポーネントがいつStableとしてリリースされるかを示すものではないことに注意してください。同様に、リリース前にコンポーネントがどれだけ変更されるかを示すものでもありません。コンポーネントがどの程度の速度で変化しているか、そしてアップデートによる問題のリスクがどの程度あるかを示しているに過ぎません。

## KotlinコンポーネントのGitHubバッジ {id="github-badges-for-kotlin-components"}

[Kotlin GitHub organization](https://github.com/Kotlin)では、Kotlin関連のさまざまなプロジェクトがホストされています。
フルタイムで開発しているものもあれば、サイドプロジェクトもあります。

各Kotlinプロジェクトには、その安定性とサポート状況を説明する2つのGitHubバッジがあります：

* **Stability**（安定性）ステータス。各プロジェクトがどれほどの速さで進化しているか、および採用時にユーザーが負うリスクがどの程度かを示します。安定性ステータスは、[Kotlin言語機能およびそのコンポーネントの安定性レベル](#stability-levels-explained)と完全に一致しています：
    * ![Experimental stability level](https://kotl.in/badges/experimental.svg){type="joined"} は**Experimental**を表します
    * ![Alpha stability level](https://kotl.in/badges/alpha.svg){type="joined"} は**Alpha**を表します
    * ![Beta stability level](https://kotl.in/badges/beta.svg){type="joined"} は**Beta**を表します
    * ![Stable stability level](https://kotl.in/badges/stable.svg){type="joined"} は**Stable**を表します

* **Support**（サポート）ステータス。プロジェクトを維持し、ユーザーの問題解決を支援するというJetBrainsのコミットメントを示します。サポートレベルは、すべてのJetBrains製品で統一されています。  
  [詳細については、JetBrains Open Sourceのドキュメントを参照してください](https://github.com/JetBrains#jetbrains-on-github)。

## サブコンポーネントの安定性 {id="stability-of-subcomponents"}

安定したコンポーネントであっても、実験的なサブコンポーネントが含まれている場合があります。例えば：
* 安定したコンパイラに実験的な機能が含まれている場合
* 安定したAPIに実験的なクラスや関数が含まれている場合
* 安定したコマンドラインツールに実験的なオプションが含まれている場合

どのサブコンポーネントが**Stable**ではないかを正確に文書化するよう努めています。
また、可能な限りユーザーに警告し、安定版としてリリースされていない機能を誤って使用しないよう、明示的なオプトインを求めるよう最善を尽くしています。

## Kotlinコンポーネントの現在の安定性 {id="current-stability-of-kotlin-components"}

> デフォルトでは、すべての新しいコンポーネントはExperimentalステータスになります。
>
{style="note"}

### Kotlinコンパイラ {id="kotlin-compiler"}

| **コンポーネント**                                                   | **ステータス** | **ステータス適用バージョン** | **コメント** |
|---------------------------------------------------------------------|------------|--------------------------|--------------|
| Kotlin/JVM                                                          | Stable     | 1.0.0                    |              |
| Kotlin/Native                                                       | Stable     | 1.9.0                    |              |
| Kotlin/JS                                                           | Stable     | 1.3.0                    |              |
| Kotlin/Wasm                                                         | Stable     | 2.5.0                    |              |
| [Analysis API](https://kotlin.github.io/analysis-api/index_md.html) | Stable     |                          |              |

### コアコンパイラプラグイン {id="core-compiler-plugins"}

| **コンポーネント**                                | **ステータス**   | **ステータス適用バージョン** | **コメント** |
|--------------------------------------------------|--------------|--------------------------|--------------|
| [All-open](all-open-plugin.md)                   | Stable       | 1.3.0                    |              |
| [No-arg](no-arg-plugin.md)                       | Stable       | 1.3.0                    |              |
| [SAM-with-receiver](sam-with-receiver-plugin.md) | Stable       | 1.3.0                    |              |
| [kapt](kapt.md)                                  | Stable       | 1.3.0                    |              |
| [Lombok](lombok.md)                              | Alpha        | 2.3.20                   |              |
| [Power-assert](power-assert.md)                  | Experimental | 2.0.0                    |              |

### Kotlinライブラリ {id="kotlin-libraries"}

| **コンポーネント**            | **ステータス** | **ステータス適用バージョン** | **コメント** |
|-------------------------------|------------|--------------------------|--------------|
| kotlin-stdlib (JVM)           | Stable     | 1.0.0                    |              |
| kotlinx-coroutines            | Stable     | 1.3.0                    |              |
| kotlinx-serialization         | Stable     | 1.0.0                    |              |
| kotlin-metadata-jvm           | Stable     | 2.0.0                    |              |
| kotlin-reflect (JVM)          | Beta       | 1.0.0                    |              |
| kotlinx-datetime              | Alpha      | 0.2.0                    |              |
| kotlinx-io                    | Alpha      | 0.2.0                    |              |
| kotlinx-collections-immutable | Alpha      | 0.3.5                    |              |

### Kotlin Multiplatform {id="kotlin-multiplatform"}

| **コンポーネント**              | **ステータス** | **ステータス適用バージョン** | **コメント**                                                                                                                         |
|---------------------------------|------------|--------------------------|--------------------------------------------------------------------------------------------------------------------------------------|
| Kotlin Multiplatform            | Stable     | 1.9.20                   |                                                                                                                                      |
| Kotlin Multiplatform IDEプラグイン | Stable     | 0.9                      | [言語とは別にバージョン管理](https://www.jetbrains.com/help/kotlin-multiplatform-dev/multiplatform-plugin-releases.html)               |

### Kotlin/Native {id="kotlin-native"}

| **コンポーネント**                           | **ステータス** | **ステータス適用バージョン** | **コメント**                                                                                                                  |
|----------------------------------------------|------------|--------------------------|-------------------------------------------------------------------------------------------------------------------------------|
| Kotlin/Native Runtime                        | Stable     | 1.9.20                   |                                                                                                                               |
| Kotlin/Native interop with C and Objective-C | Beta       | 1.3.0                    | [CおよびObjective-Cライブラリのインポートの安定性](native-lib-import-stability.md#stability-of-c-and-objective-c-library-import) |
| klibバイナリ                                 | Stable     | 1.9.20                   | cinterop klibは含まれません（下記参照）                                                                                       |
| cinterop klibバイナリ                        | Beta       | 1.3.0                    | [CおよびObjective-Cライブラリのインポートの安定性](native-lib-import-stability.md#stability-of-c-and-objective-c-library-import) |
| CocoaPods連携                                | Stable     | 1.9.20                   |                                                                                                                               |
| Swift export                                 | Beta       | 2.5.0                    |                                                                                                                               |

各種ターゲットのサポートレベルの詳細については、[](native-target-support.md)を参照してください。

### ビルドツール {id="build-tools"}

| **コンポーネント**                                  | **ステータス** | **ステータス適用バージョン** | **コメント**                                                                                                                                                      |
|-----------------------------------------------------|------------|--------------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| [Kotlin Gradleプラグイン](gradle-configure-project.md) | Stable     | 1.1.1                    | [Kotlin Multiplatform Gradleプラグイン](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#id-and-version)はKotlin 1.9.20以降安定しています。 |
| [Kotlin Mavenプラグイン](maven-configure-project.md)   | Stable     | 1.0.0                    |                                                                                                                                                                   |

### Build Tools API (BTA) {id="build-tools-api-bta"}

| **コンポーネント** | **ステータス** | **ステータス適用バージョン** | **コメント** |
|---------------|------------|--------------------------|--------------|
| BTA for JVM   | Beta       | 2.4.20                   |              |
| BTA for JS    | Alpha      | 2.4.20                   |              |
| BTA for Wasm  | Alpha      | 2.4.20                   |              |

> Build Tools APIは現在Kotlin/Nativeをサポートしていません。
> 
{style="note"}

### 言語ツール {id="language-tools"}

| **コンポーネント**                    | **ステータス**   | **ステータス適用バージョン** | **コメント**                                   |
|---------------------------------------|--------------|--------------------------|------------------------------------------------|
| スクリプティングの構文とセマンティクス | Alpha        | 1.2.0                    |                                                |
| スクリプティング組み込みおよび拡張API | Beta         | 1.5.0                    |                                                |
| スクリプティングのIDEサポート         | Beta         |                          | IntelliJ IDEA 2023.1以降で利用可能             |
| CLIスクリプティング                   | Alpha        | 1.2.0                    |                                                |

## 言語機能と設計提案 {id="language-features-and-design-proposals"}

言語機能と新しい設計提案については、[](kotlin-language-features-and-proposals.md)を参照してください。