[//]: # (title: Gradleのベストプラクティス)

[Gradle](https://docs.gradle.org/current/userguide/userguide.html) は、ビルドプロセスの自動化と管理のために多くのKotlinプロジェクトで使用されているビルドシステムです。

Gradleを最大限に活用することは、ビルドの管理や待機時間を減らし、コーディングにより多くの時間を費やすために不可欠です。ここでは、プロジェクトの**整理（organizing）**と**最適化（optimizing）**という2つの主要な領域に分けたベストプラクティスを紹介します。

## 整理 {id="organize"}

このセクションでは、明確さ、保守性、およびスケーラビリティを向上させるためのGradleプロジェクトの構造化について説明します。

### Kotlin DSLを使用する {id="use-kotlin-dsl"}

従来のGroovy DSLの代わりにKotlin DSLを使用してください。別の言語を学ぶ必要がなくなり、厳格な型付け（strict typing）のメリットを享受できます。厳格な型付けにより、IDEはリファクタリングや自動補完をより適切にサポートできるようになり、開発がより効率的になります。

詳細については、[GradleのKotlin DSL入門（Kotlin DSL primer）](https://docs.gradle.org/current/userguide/kotlin_dsl.html) を参照してください。

Kotlin DSLがGradleビルドのデフォルトになったことについてのGradleの[ブログ記事](https://blog.gradle.org/kotlin-dsl-is-now-the-default-for-new-gradle-builds)をご覧ください。

### バージョンカタログを使用する {id="use-a-version-catalog"}

依存関係の管理を一元化するために、`libs.versions.toml` ファイルでバージョンカタログ（version catalog）を使用します。これにより、プロジェクト全体でバージョン、ライブラリ、プラグインを一貫して定義および再利用できます。

```toml
[versions]
kotlinxCoroutines = "%coroutinesVersion%"

[libraries]
kotlinxCoroutines = { module = "org.jetbrains.kotlinx:kotlinx-coroutines-core", version.ref = "kotlinxCoroutines" }
```

そして、`build.gradle.kts` ファイルに以下の依存関係を追加します。

```kotlin
dependencies {
    implementation(libs.kotlinxCoroutines)
}
```

詳細については、Gradleドキュメントの[依存関係管理の基本（Dependency management basics）](https://docs.gradle.org/current/userguide/dependency_management_basics.html#version_catalog)を参照してください。

### Conventionプラグインを使用する {id="use-convention-plugins"}

<primary-label ref="advanced"/>

Conventionプラグイン（規約プラグイン）を使用して、複数のビルドファイル間で共通のビルドロジックをカプセル化し、再利用します。共有設定をプラグインに移行することで、ビルドスクリプトの簡素化とモジュール化に役立ちます。

初期セットアップには時間がかかる場合がありますが、一度完了すればメンテナンスや新しいビルドロジックの追加が容易になります。

詳細については、Gradleドキュメントの[Convention plugins](https://docs.gradle.org/current/userguide/plugins.html#sec:convention_plugins)を参照してください。

## 最適化 {id="optimize"}

このセクションでは、Gradleビルドのパフォーマンスと効率を向上させるための戦略を提供します。

### ローカルビルドキャッシュを使用する {id="use-local-build-cache"}

他のビルドによって生成された出力を再利用することで時間を節約するために、ローカルビルドキャッシュを使用します。ビルドキャッシュは、すでに作成された過去の任意のビルドから出力を取得できます。

詳細については、Gradleドキュメントの[Build cache](https://docs.gradle.org/current/userguide/build_cache.html)を参照してください。

### Configurationキャッシュを使用する {id="use-configuration-cache"}

> Configurationキャッシュ（configuration cache）は、まだすべてのGradleコアプラグインをサポートしているわけではありません。最新情報については、Gradleの[サポート対象プラグイン一覧](https://docs.gradle.org/current/userguide/configuration_cache_status.html#config_cache:plugins:core)を参照してください。
>
{style="note"}

Configurationキャッシュを使用すると、設定フェーズ（configuration phase）の結果をキャッシュして以降のビルドで再利用することにより、ビルドパフォーマンスを大幅に向上させることができます。Gradleがビルド構成や関連する依存関係に変更を検出しなかった場合、設定フェーズはスキップされます。

また、Configurationキャッシュにより、単一プロジェクト内の独立したタスクの並列実行が可能になり、ビルドパフォーマンスがさらに向上します。さらに、`org.gradle.parallel` プロパティが暗黙的に有効になり、異なるプロジェクト間のタスクを[並列に実行](https://docs.gradle.org/current/userguide/performance.html#sec:enable_parallel_execution)できるようになります。

Configurationキャッシュの詳細については、[Gradleのドキュメント](https://docs.gradle.org/current/userguide/configuration_cache.html)を参照してください。

### 複数ターゲットのビルド時間を改善する {id="improve-build-times-for-multiple-targets"}

マルチプラットフォームプロジェクトに複数のターゲットが含まれている場合、`build` や `assemble` などのタスクによってターゲットごとに同じコードが複数回コンパイルされ、コンパイル時間が長くなることがあります。

特定のプラットフォームをアクティブに開発およびテストしている場合は、代わりに該当する `linkDebug*` タスクを実行してください。

詳細については、[コンパイル時間を改善するためのヒント](native-improving-compilation-time.md#gradle-configuration)を参照してください。

### kaptからKSPへ移行する {id="migrate-from-kapt-to-ksp"}

[kapt](kapt.md) コンパイラプラグインに依存しているライブラリを使用している場合は、代わりに [Kotlin Symbol Processing (KSP) API](ksp-overview.md) の使用に切り替えられるか確認してください。KSP APIは、アノテーション処理時間を短縮することでビルドパフォーマンスを向上させます。KSPは中間Javaスタブを生成することなくソースコードを直接処理するため、kaptよりも高速で効率的です。

移行手順のガイダンスについては、[移行ガイド](ksp-kapt-migration.md)を参照してください。

### モジュール化を活用する {id="use-modularization"}

<primary-label ref="advanced"/>

> モジュール化のメリットが得られるのは中規模から大規模のプロジェクトに限られます。マイクロサービスアーキテクチャに基づいたプロジェクトにはメリットをもたらしません。
>
{style="note"}

モジュール化されたプロジェクト構造を使用して、ビルド速度を向上させ、並行開発を容易にします。プロジェクトを1つのルートプロジェクトと1つ以上のサブプロジェクトで構成します。変更がサブプロジェクトの1つだけに影響する場合、Gradleはその特定のサブプロジェクトのみを再ビルドします。

```none
.
└── root-project/
    ├── settings.gradle.kts
    ├── app subproject/
    │   └── build.gradle.kts
    └── lib subproject/
        └── build.gradle.kts
```

詳細については、Gradleドキュメントの[Structuring projects with Gradle](https://docs.gradle.org/current/userguide/multi_project_builds.html)を参照してください。

### CI/CDをセットアップする {id="set-up-ci-cd"}
<primary-label ref="advanced"/>

インクリメンタルビルド（増分ビルド）と依存関係のキャッシュを活用してビルド時間を大幅に短縮するために、CI/CDプロセスをセットアップします。これらのメリットを得るには、永続ストレージを追加するか、リモートビルドキャッシュを使用します。[GitHub](https://github.com/features/actions)などの一部のプロバイダーはこのサービスをほぼ設定不要ですぐに利用できる形で提供しているため、このプロセスに多くの時間を費やす必要はありません。

継続的インテグレーション（CI）システムでのGradleの使用方法については、Gradleのコミュニティクックブックである[Using Gradle with Continuous Integration systems](https://cookbook.gradle.org/ci/)をご覧ください。

### リモートビルドキャッシュを使用する {id="use-remote-build-cache"}
<primary-label ref="advanced"/>

[ローカルビルドキャッシュ](#use-local-build-cache)と同様に、リモートビルドキャッシュは他のビルドからの出力を再利用することで時間を節約するのに役立ちます。直前のビルドだけでなく、誰かが過去に実行したあらゆるビルドからタスクの出力を取得できます。

リモートビルドキャッシュは、キャッシュサーバーを使用してビルド間でタスクの出力を共有します。たとえば、CI/CDサーバーがある開発環境では、サーバー上のすべてのビルドによってリモートキャッシュにデータが取り込まれます。新しい機能の開発を開始するためにメインブランチをチェックアウトした際、即座にインクリメンタルビルドを利用できます。

ただし、インターネット接続が遅い場合、キャッシュされた結果を転送する方がローカルでタスクを実行するよりも遅くなる可能性がある点に留意してください。

詳細については、Gradleドキュメントの[Build cache](https://docs.gradle.org/current/userguide/build_cache.html)を参照してください。