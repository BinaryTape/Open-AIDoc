# Kotlin Multiplatform アプリケーション向けに TeamCity を設定する

<web-summary>Kotlin Multiplatform (KMP) 向けに TeamCity Cloud または On-Premises プロジェクトを設定する方法を学びます。
このチュートリアルでは、即座に編集可能な YAML 設定と直感的なビジュアルエディターをサポートする TeamCity パイプラインを使用します。</web-summary>

この記事では、KMP アプリケーションをビルド、テスト、およびデプロイするための [TeamCity](https://www.jetbrains.com/teamcity/?source=google&medium=cpc&campaign=EMEA_en_DE_TeamCity_Branded&term=jetbrains%20teamcity&content=771411250243&gad_source=1&gad_campaignid=12704027475&gbraid=0AAAAADloJzi5LQxd_2GSPDer8jKk00xHY&gclid=CjwKCAjwyMnNBhBNEiwA-Kcgu9u9Gprgz8eDZs4p-aG14ZSEn3A3JARU_VXxZaEFPMrxGydCbvNJdxoCmToQAvD_BwE) の設定方法について解説します。
TeamCity は、主要なすべての VCS プロバイダー（GitHub、GitLab、Bitbucket、Azure DevOps、Perforce など）をサポートし、ローカルエージェントとクラウドアージェントの両方を使用したスケーラビリティの高いハイブリッドワークフローを可能にします。さらに、高可用性を実現するマルチノード構成、高度なユーザー管理、課題トラッカーとの連携、AI アシスタントなどの強力な機能を備えています。

まずは [TeamCity の無料トライアル](https://www.jetbrains.com/teamcity/download/) をご利用ください。
主要なビルドツールや SDK が事前設定された JetBrains ホストのエージェントを備えた Cloud バージョンを選択するか、最大限の制御と無料の永久 Professional ライセンスを提供する TeamCity On-Premises を選択できます。

このチュートリアルは、[JetCaster KMP サンプル](https://github.com/kotlin-hands-on/jetcaster-kmp-migration/) をベースにしています。

## 新規プロジェクトの作成 {id="create-a-new-project"}

TeamCity のすべてのワークフローはプロジェクトから始まります。プロジェクトは、実際の CI/CD ルーチンを実行するビルド構成やパイプライン、クラウドエージェントを立ち上げるために使用されるクラウドプロファイルの保持、子オブジェクトとのパラメーターの共有などを行うエンティティを所有します。

> 詳細については、以下の TeamCity ドキュメント記事を参照してください。
> * [Project administrator guide](https://www.jetbrains.com/help/teamcity/project-administrator-guide.html#Steps%2C+Configurations+and+Projects)
> * [Create and edit projects](https://www.jetbrains.com/help/teamcity/creating-and-editing-projects.html#Create+New+Projects+in+Kotlin+DSL)
>
{style="tip"}

1. サイドナビゲーションバーのプラスボタンをクリックして、新規プロジェクトを開始します。
2. プロジェクト名を指定し、必要に応じて説明を入力します。
3. **Create** をクリックすると、TeamCity は実際のビルドタスクを実行するオブジェクトのタイプ（ビルド構成またはパイプライン）の選択を求めます。

   <img src="teamcity-kmp-projectselector.png" width="500" alt="Choose configurations or pipelines"/>

   <deflist type="medium">
   <def title="Build configuration">
   TeamCity の全機能をサポートし、設定を Kotlin DSL コードとして保存できるため、比類のないカスタマイズ性を提供します。ただし、より多くの経験と手動セットアップが必要になる場合があります。

   詳細情報: [Create and edit build configurations](https://www.jetbrains.com/help/teamcity/creating-and-editing-build-configurations.html)
   </def>
   <def title="Pipeline">
   ビジュアルエディター、編集可能な YAML 設定、アクセスしやすい設定項目を備えた直感的なデザインを提供します。
   パイプラインは、経験の浅いユーザーやシンプルなワークフロー向けに設計されています。
   TeamCity 2025.11 で導入されたパイプラインには、現在ビルド構成で利用可能な機能の一部がまだ含まれていません。

   詳細情報: [Create and edit pipelines](https://www.jetbrains.com/help/teamcity/create-and-edit-pipelines.html)
   </def>
   </deflist>

   このチュートリアルではパイプラインを選択します。設定がより簡単で、サンプルプロジェクトのビルドとテストに必要なすべての機能がサポートされているためです。

4. **Connect new repository** を選択し、今後のプロジェクトで再利用可能な GitHub への永続的な接続を作成する場合は **GitHub** を、特定のリポジトリ（サンプルの JetCaster アプリケーションまたはフォークした自身のリポジトリ）への限定的な接続を行う場合は **Any Git URL** を選択します。

5. TeamCity が対象リポジトリへのアクセスを確認すると、ブランチに関する情報を取得し、基本的なパイプラインの動作の指定を求められます。

   <img src="teamcity-kmp-pipelinesettings.png" width="450" alt="Basic pipeline settings"/>

   デフォルト設定のままにしておくことで、パイプラインがすべてのリポジトリブランチを追跡し、`main` をデフォルトブランチとして使用し、リポジトリに変更がコミットされるたびに新しい実行を自動的にトリガーするようになります。

## パイプラインジョブの追加 {id="add-pipeline-jobs"}

パイプラインの準備ができると、TeamCity はその設定ページに移動します。
左上隅のトグルを使用して、ビジュアルエディターとコードエディターを切り替えることができます。

<img src="teamcity-kmp-clientarea.png" width="450" alt="Main client area"/>

TeamCity のパイプラインは、順次実行されるビルドステップのコレクションであるジョブで構成されます。
ビルドステップは、特定の一連のアクションをカプセル化する TeamCity ルーチンの最小単位です。

TeamCity UI でジョブのタイルをクリックして設定を編集するか、ジョブの下にある暗い色の領域をクリックしてパイプライン全体のグローバル設定を変更します。

### 共通パイプライン設定 {id="common-pipeline-settings"}

このチュートリアルでは、グローバルなパイプラインオプションを設定する必要はありません。
パイプライン内のすべてのジョブに影響する設定（以下など）の詳細については、[こちらの記事](https://www.jetbrains.com/help/teamcity/pipeline-settings.html) を参照してください。

* **Auto-run pipelines** — リモートリポジトリに新しい変更がコミットされたとき（デフォルトで有効）、リポジトリに対してプルリクエストがオープンされたとき、または設定されたスケジュールに基づいて、パイプラインが自動的に実行されるように設定できます。
* **Repository** — 異なる VCS ホスティングプロバイダーからの複数のリポジトリをチェックアウトして処理できます。
* **Integrations** — 外部の NPM および Docker レジストリを接続できます。なお、パブリックな Docker Hub イメージ内でビルドステップを実行する場合、匿名プルに対する Docker Hub のレート制限を超える頻度でパイプラインを実行しない限り、対応するインテグレーションを設定する必要はありません。

### エージェント設定 {id="agent-settings"}

ビルドタスクは、ベアメタルまたはクラウドマシンにインストールされたビルドエージェントによって処理されます。
これらのマシンには、所定のビルドタスクに必要なすべてのツールがインストールされている必要があります。
たとえば、このパイプラインの Job 2 には Android SDK が必要であり、Job 3 ではアプリの iOS バージョンをビルドするために Xcode を使用します。

* TeamCity Cloud は、[幅広いビルドツールを備えた](https://www.jetbrains.com/help/teamcity/cloud/jetbrains-hosted-agents.html#Agent+Software) JetBrains ホストのエージェントを使用します。このチュートリアルでは、追加のエージェントを接続する必要はありません。
* TeamCity On-Premises を使用している場合は、すべてのジョブが少なくとも 1 つのエージェントで実行できることを確認する必要があります。詳細については、こちらの記事を参照してください: [Install and start TeamCity agents](https://www.jetbrains.com/help/teamcity/install-and-start-teamcity-agents.html)

このチュートリアルでは、ジョブに必要なツールがインストールされているエージェントにのみ割り当てられるよう、エージェント要件を指定します。

### 共通テストの実行 {id="run-shared-tests"}

YAML パイプラインエディターに切り替え、次のマークアップを貼り付けて最初のジョブを設定します。

```yaml
jobs:
  Job1:
    name: Run tests
    steps:
      - type: gradle
        use-gradle-wrapper: true
        name: Gradle test
        jdk-home: '%\env.JDK_17_0%'
        tasks: jvmTest
    files-publication:
      - path: '**/build/reports/tests/**/*'
        share-with-jobs: false
        publish-artifact: true
    allow-reuse: false
```

このジョブは、Java 17 を使用して `jvmTest` Gradle タスクを実行します。パスが `.../build/reports/tests/...` に一致するすべてのファイルを収集し、それらを `test-reports` フォルダー配下にまとめて、そのフォルダーをアーティファクトとして公開します。

また、**Optimizations | Parallel tests** ジョブオプションを有効にして、テストスイートをより小さなバッチに分割し、各バッチを個別のビルドエージェントで処理することもできます。
これにより実行時間全体を大幅に短縮できますが、消費するリソースは増加します。
並列テストを有効にするには、以下に示すようにパイプライン YAML を変更して `parallelism` 設定を含めます。

```yaml
    ...
    allow-reuse: false
    parallelism: 3
```

**Allow reuse** 最適化オプションは、パイプライン構成またはソースコードに変更が加えられていない場合に、TeamCity がタスクの再実行をスキップするかどうかを指定します。

詳細については、[Job settings](https://www.jetbrains.com/help/teamcity/job-settings.html) および [Gradle build step](https://www.jetbrains.com/help/teamcity/gradle.html) を参照してください。

### Android デバッグパッケージのビルド {id="build-the-android-debug-package"}

パイプライン YAML を以下のように変更します。

```yaml
jobs:
  Job1:
    name: Run tests
    ...
    Job2:
      name: Build Android
      steps:
        - type: gradle
          jdk-home: '%\env.JDK_17_0%'
          tasks: ':mobile:assembleDebug'
          use-gradle-wrapper: true
      files-publication:
        - path: mobile/build/outputs/apk/debug/*.apk
          share-with-jobs: false
          publish-artifact: true
      runs-on:
        self-hosted:
          - requirement: exists
            name: Android home
            parameter: env.ANDROID_HOME
      dependencies:
        - Job1
```

* `requirement` ブロックにより、このジョブは Android SDK がインストールされているエージェントにのみ割り当てられるようになります。
* `dependencies` セクションにより、このジョブは `Job1` が正常に終了した後にのみ開始されることが保証されます。

### iOS シミュレーターアプリケーションのビルド {id="build-the-ios-simulator-application"}

最後のステップとして、パイプライン YAML に次のマークアップを追加します。

```yaml
jobs:
  Job1:
    ...
  Job2:
    ...
  Job3:
    name: Build iOS
    steps:
      - type: script
        script-content: |-
          xcodebuild build \
            -project JetcasterMigration/JetcasterMigration.xcodeproj \
            -configuration Debug \
            -scheme JetcasterMigration \
            -sdk iphonesimulator \
            -derivedDataPath ./build \
            -verbose
    files-publication:
      - path: build/Build/Products/Debug-iphonesimulator/**/*
        share-with-jobs: false
        publish-artifact: true
    dependencies:
      - Job1
```

最初の 2 つのジョブとは異なり、**Build iOS** は汎用的な [コマンドラインビルドステップ (command-line build step)](https://www.jetbrains.com/help/teamcity/command-line.html) を使用します。これにより、コマンドを実行したり、エージェントマシンにインストールされている任意のツールを操作したりできます。

`dependencies` セクションは `Job1` への依存関係を指定しているため、**Build Android** と **Build iOS** の両方のジョブを並列で実行できますが、これらが開始されるのは `Job1` のテストルーチンが完了した後になります。

> ビルド構成を扱う場合、Script ビルドステップを専用の [Xcode Project ステップ](https://www.jetbrains.com/help/teamcity/xcode-project.html) に置き換えることができます。
>
{style="tip"}

## パイプラインの実行 {id="run-the-pipeline"}

右上隅にある **Save and Run** をクリックしてワークフローを開始します。
ジョブが完了すると、公開されたすべてのアーティファクトがビルドログの横にある **Artifacts** タブから利用できるようになります。

<img src="teamcity-kmp-artifacts.png" alt="TeamCity artifacts" width="450"/>

また、`Job1` には **Tests** タブが表示され、テスト結果を確認できます。

<img src="teamcity-kmp-tests.png" alt="TeamCity tests" width="450"/>

## 次のステップ {id="what-s-next"}

このサンプルをさらに改良して、より多くのメリットを得ることができます。

* **VCS 接続を使用したパイプラインの追加**
 
  [プロジェクトに新しいパイプラインを追加する](#create-a-new-project) 際、**Any Git URL** の代わりに **GitHub** を選択します。
  このアプローチを採用すると、今後の GitHub ベースのプロジェクトで VCS アクセスの設定を省略できるだけでなく、追加のパイプライン機能も利用できるようになります。

    * TeamCity から GitHub に直接 [実行ステータス（成功、失敗、実行中）を通知](https://www.jetbrains.com/help/teamcity/create-and-edit-pipelines.html#Publish+Run+Statuses+to+VCS) できます。
    * [**On new changes** トリガー](https://www.jetbrains.com/help/teamcity/pipeline-settings.html#On+New+Changes) および [**Repository** エントリ](https://www.jetbrains.com/help/teamcity/pipeline-settings.html#Repository) に **Pull requests** トグルが含まれるようになり、まだ安定版ブランチにコミットされていない変更を追跡してビルドできるようになります。

* **高度なビルド構成の探索**

  パイプラインから [ビルド構成](https://www.jetbrains.com/help/teamcity/configuring-general-settings.html) に切り替えることで、高度な機能にアクセスできます。

    * [ビルドチェーン](https://www.jetbrains.com/help/teamcity/build-chain.html) や [複合構成](https://www.jetbrains.com/help/teamcity/composite-build-configuration.html) を使用して、ワークフローの特定の部分を実行します。たとえば、**Build Android** をトリガーせずに **Test &rarr; Build iOS** を実行したり、テスト構成のみを単独で実行したりできます。
    * JetBrains 製の幅広いビルドステップ、コミュニティレシピ、および [GitHub releases](https://blog.jetbrains.com/teamcity/2025/09/teamcity-github-releases-plugin/) などのバンドルされていない外部ステップをフル活用できます。
    * [Kubernetes クラスター内にエージェントを展開](https://www.jetbrains.com/help/teamcity/setting-up-teamcity-for-kubernetes.html) したり、Kubernetes を [外部エグゼキューター](https://www.jetbrains.com/help/teamcity/kubernetes-executor.html) として使用したりできます。
    * [課題トラッカー](https://www.jetbrains.com/help/teamcity/integrating-teamcity-with-issue-tracker.html) や [シークレット保管庫 (secret vault)](https://www.jetbrains.com/help/teamcity/hashicorp-vault.html) との連携を設定できます。