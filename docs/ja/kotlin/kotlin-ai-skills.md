[//]: # (title: Kotlin AI スキル)
<web-summary>Kotlin AI スキルとは何か、それがどのように AI エージェントを支援するか、そして利用可能なスキルをどこで見つけられるかを学びます。</web-summary>

Kotlin AI スキルは、AI エージェントが Kotlin 固有のタスクをより高い信頼性で実行できるように支援する、再利用可能な指示です。

スキルは、AI エージェントがタスクの実行を開始する前に必要なコンテキストを提供します。例えば、スキルによって関連する API を示したり、前提条件を定義したり、段階的なワークフローのガイダンスを提供したりできます。

Kotlin AI スキルは、エージェントがより正確な結果を生成するのを支援し、ユーザー自身がタスクを説明する時間を削減します。チームにおいては、スキルは一般的なタスクのための共通フレームワークも提供するため、誰もが一貫した結果を得られるようになります。

<a href="https://github.com/Kotlin/kotlin-agent-skills" as="button" mode="rock" icon="arrow-right" icon-position="right">Kotlin AI スキルを探索する</a>

Kotlin AI スキルは [Agent Skills 標準](https://agentskills.io/home) に準拠しているため、互換性のある AI エージェント（例えば、[Junie](https://www.jetbrains.com/junie/)、Claude Code、OpenAI Codex、Google Gemini、GitHub Copilot など）で使用できます。

## AI スキルのセットアップ {id="set-up-ai-skills"}

AI スキルのセットアップと使用方法について学びます。

* [ターミナル内のエージェントで使用する](https://github.com/Kotlin/kotlin-agent-skills#installation)
* IDE で使用する:
  * [IntelliJ IDEA](https://www.jetbrains.com/help/ai-assistant/agent-skills.html)
  * [Android Studio](https://developer.android.com/tools/agents/android-skills)

## サポートされているワークフロー {id="supported-workflows"}

さまざまな Kotlin 固有のシナリオで Kotlin AI スキルを使用できます。AI スキルが支援できるさまざまなタスクを確認してください。

<p></p> <!-- workaround for MRK057: Paragraph can only contain inline elements -->
<panels columns="2" id="kotlin-ai-skills">
    <panel>
        <title>Java ソースファイルを Kotlin に変換する</title>
        <p>動作を維持し、Kotlin 固有の規約を適用しながら、Java ソースファイルを慣用的な Kotlin に変換します。<br/>
        詳細は<a href="mixing-java-kotlin-intellij.md">チュートリアル</a>をご覧ください。</p>
        <a href="https://github.com/Kotlin/kotlin-agent-skills/tree/main/skills/kotlin-tooling-java-to-kotlin" as="button" icon="arrow-right" icon-position="right" id="kotlin-tooling-java-to-kotlin">AI スキル</a>
    </panel>
    <panel>
        <title>マルチプラットフォームプロジェクトを AGP 9 に移行する</title>
        <p>Kotlin Multiplatform プロジェクトを AGP 9 に移行し、AI エージェントに必要なプロジェクトおよび Gradle 設定の変更を適用させます。<br/>
        詳細は<a href="https://kotlinlang.org/docs/multiplatform/multiplatform-project-agp-9-migration.html">ガイド</a>をご覧ください。</p>
        <a href="https://github.com/Kotlin/kotlin-agent-skills/tree/main/skills/kotlin-tooling-agp9-migration" as="button" icon="arrow-right" icon-position="right" id="kotlin-tooling-agp9-migration">AI スキル</a>
    </panel>
    <panel>
        <title>JPA エンティティマッピングを設計する</title>
        <p>識別子、リレーションシップ、制約、フェッチ、一般的な ORM の落とし穴などを含め、Spring Data JPA および Hibernate 向けの信頼性の高い Kotlin エンティティを設計します。</p>
        <a href="https://github.com/Kotlin/kotlin-agent-skills/tree/main/skills/kotlin-backend-jpa-entity-mapping" as="button" icon="arrow-right" icon-position="right" id="kotlin-backend-jpa-entity-mapping">AI スキル</a>
    </panel>
    <panel>
        <title>CocoaPods から SwiftPM に移行する</title>
        <p>Kotlin Multiplatform プロジェクトを CocoaPods 依存関係から Swift Package Manager 依存関係に移行します。<br/>
         詳細は<a href="https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-spm-migration-ai.html">ガイド</a>をご覧ください。</p>
        <a href="https://github.com/Kotlin/kotlin-agent-skills/tree/main/skills/kotlin-tooling-cocoapods-spm-migration" as="button" icon="arrow-right" icon-position="right" id="kotlin-tooling-cocoapods-spm-migration">AI スキル</a>
    </panel>
    <panel>
        <title>immutable collections 0.5.x に移行する</title>
        <p>プロジェクトを <code>kotlinx.collections.immutable</code> ライブラリのバージョン <code>0.5.x</code> にアップデートし、非推奨となった永続コレクション操作を置き換えます。</p>
        <a href="https://github.com/Kotlin/kotlin-agent-skills/tree/main/skills/kotlin-tooling-immutable-collections-0-5-x-migration" as="button" icon="arrow-right" icon-position="right" id="kotlin-tooling-immutable-collections-0-5-x-migration">AI スキル</a>
    </panel>
    <panel>
        <title>Kotlin/Native のビルドパフォーマンスを向上させる</title>
        <p>Kotlin/Native および iOS の遅いビルドを診断し、コンパイル、リンク、キャッシュ、ターゲット、CI 設定に対する的を絞った変更の推奨事項を取得します。</p>
        <a href="https://github.com/Kotlin/kotlin-agent-skills/tree/main/skills/kotlin-tooling-native-build-performance" as="button" icon="arrow-right" icon-position="right" id="kotlin-tooling-native-build-performance">AI スキル</a>
    </panel>
    <panel>
        <title>Objective-C 相互運用から Swift export に移行する</title>
        <p>Kotlin Multiplatform プロジェクトを、Objective-C フレームワークを通じた相互運用から Swift export に移行します。</p>
        <a href="https://github.com/Kotlin/kotlin-agent-skills/tree/main/skills/kotlin-native-swift-export-migration" as="button" icon="arrow-right" icon-position="right" id="kotlin-native-swift-export-migration">AI スキル</a>
    </panel>
    <panel>
        <title>Gradle プロジェクトを Kotlin Toolchain に移行する</title>
        <p>設定、プラグイン、CI ワークフローを含め、Gradle ベースの Kotlin プロジェクト全体を <a href="https://kotlin-toolchain.org/latest/">Kotlin Toolchain</a> に移行します。</p>
        <a href="https://github.com/Kotlin/kotlin-agent-skills/tree/main/skills/kotlin-tooling-gradle-to-kotlin-toolchain-project" as="button" icon="arrow-right" icon-position="right" id="kotlin-tooling-gradle-to-kotlin-toolchain-project">AI スキル</a>
    </panel>
    <panel>
        <title>Gradle プラグインを Kotlin Toolchain プラグインに変換する</title>
        <p>既存の Gradle プラグインをローカルの Kotlin Toolchain プラグインとして再実装します。</p>
        <a href="https://github.com/Kotlin/kotlin-agent-skills/tree/main/skills/kotlin-tooling-gradle-to-kotlin-toolchain-plugin" as="button" icon="arrow-right" icon-position="right" id="kotlin-tooling-gradle-to-kotlin-toolchain-plugin">AI スキル</a>
    </panel>
    <panel>
        <title>Kotlin Toolchain でプロジェクトをビルドする</title>
        <p>Kotlin Toolchain を使用して、Kotlin および Java プロジェクトを作成、設定、ビルド、テスト、パッケージ化します。</p>
        <a href="https://github.com/Kotlin/kotlin-agent-skills/tree/main/skills/kotlin-tooling-kotlin-toolchain" as="button" icon="arrow-right" icon-position="right" id="kotlin-tooling-kotlin-toolchain">AI スキル</a>
    </panel>
    <panel>
        <title>Kotlin Toolchain プラグインを作成する</title>
        <p>カスタムビルドタスク、コード生成、検証、またはパッケージ化のためのローカルプラグインを作成します。</p>
        <a href="https://github.com/Kotlin/kotlin-agent-skills/tree/main/skills/kotlin-tooling-kotlin-toolchain-plugin-authoring" as="button" icon="arrow-right" icon-position="right" id="kotlin-tooling-kotlin-toolchain-plugin-authoring">AI スキル</a>
    </panel>
</panels>

## コントリビュートとフィードバックの共有 {id="contribute-and-share-feedback"}

Kotlin AI スキルはオープンソースです。利用可能なスキルをテストし、[問題を報告する](https://github.com/Kotlin/kotlin-agent-skills/issues/new) ことでフィードバックを共有してください。

新しいスキルをコントリビュートしたり、既存のスキルを改善したりすることもできます。詳細については、[コントリビューションガイドライン](https://github.com/Kotlin/kotlin-agent-skills/blob/main/CONTRIBUTING.md) を参照してください。

## サポートを受ける {id="get-support"}

質問がある場合や問題が発生した場合は、![Slack](slack.svg){width=25}{type="joined"} Slack でサポートを求めてください: [招待を受ける](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up)
そして `#ai` チャンネルで体験を共有してください。