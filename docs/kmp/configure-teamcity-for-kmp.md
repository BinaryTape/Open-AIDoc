# 为 Kotlin Multiplatform 应用程序配置 TeamCity

<web-summary>了解如何为 Kotlin Multiplatform (KMP) 配置 TeamCity Cloud 或 On-Premises 项目。
本教程使用支持实时 YAML 配置编辑和直观可视化编辑器的 TeamCity 流水线。</web-summary>

本文介绍如何配置 [TeamCity](https://www.jetbrains.com/teamcity/?source=google&medium=cpc&campaign=EMEA_en_DE_TeamCity_Branded&term=jetbrains%20teamcity&content=771411250243&gad_source=1&gad_campaignid=12704027475&gbraid=0AAAAADloJzi5LQxd_2GSPDer8jKk00xHY&gclid=CjwKCAjwyMnNBhBNEiwA-Kcgu9u9Gprgz8eDZs4p-aG14ZSEn3A3JARU_VXxZaEFPMrxGydCbvNJdxoCmToQAvD_BwE)
来构建、测试和部署您的 KMP 应用程序。
TeamCity 支持所有主流版本控制提供商（GitHub、GitLab、Bitbucket、Azure DevOps、Perforce 等），
支持使用本地和云端代理的高可扩展混合工作流，并包含多节点高可用性设置、高级用户管理、问题跟踪器集成以及 AI 助手等强大功能。

获取您的 [TeamCity 免费试用版](https://www.jetbrains.com/teamcity/download/)：
选择预配置了主流构建工具和 SDK 的 JetBrains 托管代理的 Cloud 版本，
或选择 TeamCity On-Premises 以获得最大控制权和免费的永久 Professional 许可证。

本教程基于 [JetCaster KMP 示例](https://github.com/kotlin-hands-on/jetcaster-kmp-migration/)。

## 创建新项目 {id="create-a-new-project"}

每个 TeamCity 工作流都始于一个项目。项目拥有诸如构建配置和流水线等实体，
它们运行实际的 CI/CD 例程、存储用于启动云代理的云配置集、与子对象共享参数等。

> 有关更多信息，请参阅以下 TeamCity 文档文章：
> * [项目管理员指南](https://www.jetbrains.com/help/teamcity/project-administrator-guide.html#Steps%2C+Configurations+and+Projects)
> * [创建和编辑项目](https://www.jetbrains.com/help/teamcity/creating-and-editing-projects.html#Create+New+Projects+in+Kotlin+DSL)
>
{style="tip"}

1. 点击侧边导航栏中的加号按钮以启动新项目。
2. 指定项目名称，并可选择提供描述。
3. 点击 **Create** 后，TeamCity 将要求您选择执行实际构建任务的对象类型：
   构建配置或流水线。

   <img src="teamcity-kmp-projectselector.png" width="500" alt="Choose configurations or pipelines"/>

   <deflist type="medium">
   <def title="Build configuration">
   支持 TeamCity 的完整功能，允许您将配置设置存储为 Kotlin DSL 代码，
   并提供无与伦比的自定义能力。但是，它可能需要更多经验和手动设置。

   详细了解：[创建和编辑构建配置](https://www.jetbrains.com/help/teamcity/creating-and-editing-build-configurations.html)。
   </def>
   <def title="Pipeline">
   提供带有可视化编辑器的直观设计、可编辑的 YAML 配置以及易于访问的设置。
   流水线专为经验较少的用户和更简单的工作流而设计。
   流水线于 TeamCity 2025.11 中引入，目前缺少构建配置中可用的某些功能。

   详细了解：[创建和编辑流水线](https://www.jetbrains.com/help/teamcity/create-and-edit-pipelines.html)。
   </def>
   </deflist>

   在本教程中，请选择流水线，因为它们更易于配置，并且支持构建和测试示例项目所需的所有功能。

4. 选择 **Connect new repository**，然后选择 **GitHub**（创建可复用于未来项目的 GitHub 永久连接）
   或 **Any Git URL**（用于与特定仓库建立受限连接，例如示例 JetCaster 应用程序或您的个人复刻）。

5. 在 TeamCity 验证其可以访问所需的仓库后，它会检索有关分支的信息，并要求您指定基本的流水线行为。

   <img src="teamcity-kmp-pipelinesettings.png" width="450" alt="Basic pipeline settings"/>

   保留默认设置，以允许流水线跟踪所有仓库分支，使用 `main` 作为默认分支，
   并在每次向仓库提交更改时自动触发新运行。

## 添加流水线作业 {id="add-pipeline-jobs"}

流水线准备就绪后，TeamCity 将引导您前往其设置页面。
您可以使用左上角的切换开关在可视化编辑器和代码编辑器之间切换。

<img src="teamcity-kmp-clientarea.png" width="450" alt="Main client area"/>

TeamCity 流水线由作业（job）组成，作业是连续执行的构建步骤的集合。
构建步骤是封装了一组特定操作的 TeamCity 例程的最小单元。

在 TeamCity UI 中，点击作业卡片以编辑其设置，或点击作业下方的较深色区域以修改全局流水线设置。

### 通用流水线设置 {id="common-pipeline-settings"}

本教程不需要设置任何全局流水线选项。
有关影响流水线中所有作业的设置，请参阅[本文](https://www.jetbrains.com/help/teamcity/pipeline-settings.html)，例如：

* **Auto-run pipelines** — 允许您将流水线配置为在每次向远程仓库提交新更改时自动运行（默认启用）、在为仓库创建拉取请求时自动运行，或按设定的计划运行。
* **Repository** — 允许您检出并处理来自不同版本控制托管服务的多个仓库。
* **Integrations** — 允许您连接外部 NPM 和 Docker 注册表。请注意，如果您计划在公共 Docker Hub 镜像内运行构建步骤，
  除非流水线运行足够频繁以致超过 Docker Hub 针对匿名拉取的速率限制，否则无需配置相应的集成。

### 代理设置 {id="agent-settings"}

构建任务由安装在裸机或云计算机上的构建代理处理。
这些计算机必须安装给定构建任务所需的所有工具。
例如，该流水线中的 Job 2 需要 Android SDK，而 Job 3 则使用 Xcode 构建应用程序的 iOS 版本。

* TeamCity Cloud 使用预装了[多种构建工具](https://www.jetbrains.com/help/teamcity/cloud/jetbrains-hosted-agents.html#Agent+Software)的 JetBrains 托管代理。
  对于本教程，您无需连接任何额外的代理。
* 如果您使用的是 TeamCity On-Premises，则需要确保每个作业都可以在至少一个代理上运行。
  有关更多详细信息，请参阅本文：[安装并启动 TeamCity 代理](https://www.jetbrains.com/help/teamcity/install-and-start-teamcity-agents.html)。

在本教程中，各个作业指定了代理要求，以确保它们仅分配给安装了必要工具的代理。

### 运行共享测试 {id="run-shared-tests"}

切换到 YAML 流水线编辑器并粘贴以下标记以设置第一个作业：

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

该作业使用 Java 17 运行 `jvmTest` Gradle 任务。它会收集路径匹配 `.../build/reports/tests/...` 的所有文件，
将它们归组在 `test-reports` 文件夹下，并将该文件夹作为构件发布。

您还可以启用 **Optimizations | Parallel tests** 作业选项，将测试套件拆分为较小的批次，
并在单独的构建代理上处理每个批次。
这可以显著缩短总运行持续时间，但会使用更多资源。
要启用并行测试，请修改流水线 YAML 以包含如下所示的 `parallelism` 设置：

```yaml
    ...
    allow-reuse: false
    parallelism: 3
```

**Allow reuse** 优化选项指定在流水线配置或源代码未发生任何更改的情况下，TeamCity 是否应跳过重新运行任务。

有关更多信息，请参阅[作业设置](https://www.jetbrains.com/help/teamcity/job-settings.html)和 [Gradle 构建步骤](https://www.jetbrains.com/help/teamcity/gradle.html)。

### 构建 Android 调试包 {id="build-the-android-debug-package"}

按如下方式修改流水线 YAML：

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

* `requirement` 块确保此作业仅分配给安装了 Android SDK 的代理。
* `dependencies` 部分确保此作业仅在 `Job1` 成功完成后才开始。

### 构建 iOS 模拟器应用程序 {id="build-the-ios-simulator-application"}

对于最后一步，向流水线 YAML 添加以下标记：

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

与前两个作业不同，**Build iOS** 使用通用的[命令行构建步骤](https://www.jetbrains.com/help/teamcity/command-line.html)，
它允许您运行命令或与代理计算机上安装的任何工具进行交互。

`dependencies` 部分指定了对 `Job1` 的依赖，这意味着 **Build Android** 和 **Build iOS** 作业可以并行运行，
但仅在 `Job1` 的测试例程完成后才会启动。

> 在使用构建配置时，您可以用专门的 [Xcode Project 步骤](https://www.jetbrains.com/help/teamcity/xcode-project.html)替换 Script 构建步骤。
>
{style="tip"}

## 运行流水线 {id="run-the-pipeline"}

点击右上角的 **Save and Run** 以启动工作流。
作业完成后，其发布的任何构建工件都可以在构建日志旁的 **Artifacts** 标签页中查看。

<img src="teamcity-kmp-artifacts.png" alt="TeamCity artifacts" width="450"/>

`Job1` 还将显示 **Tests** 标签页，允许您检查测试结果。

<img src="teamcity-kmp-tests.png" alt="TeamCity tests" width="450"/>

## 后续步骤 {id="what-s-next"}

您可以继续修改此示例以获得更多优势：

* **使用版本控制连接添加流水线**
 
  在[向项目添加新流水线](#create-a-new-project)时，选择 **GitHub** 而不是 **Any Git URL**。
  这种方法不仅允许您为未来的 GitHub 项目跳过配置版本控制访问权限，
  还可以解锁额外的流水线功能：

    * TeamCity 可以直接向 GitHub [发布运行状态](https://www.jetbrains.com/help/teamcity/create-and-edit-pipelines.html#Publish+Run+Statuses+to+VCS)（成功、失败或运行中）。
    * [**On new changes** 触发器](https://www.jetbrains.com/help/teamcity/pipeline-settings.html#On+New+Changes)和 [**Repository** 条目](https://www.jetbrains.com/help/teamcity/pipeline-settings.html#Repository)将包含一个 **Pull requests** 开关，
      允许您跟踪和构建尚未提交到稳定分支的更改。

* **探索高级构建配置**

  从流水线切换到[构建配置](https://www.jetbrains.com/help/teamcity/configuring-general-settings.html)以访问高级功能：

    * 使用[构建链](https://www.jetbrains.com/help/teamcity/build-chain.html)和[复合构建配置](https://www.jetbrains.com/help/teamcity/composite-build-configuration.html)来运行工作流的特定部分。
      例如，运行 **Test &rarr; Build iOS** 而不触发 **Build Android**，或者单独运行测试配置。
    * 尽享 JetBrains 精心打造的完整构建步骤系列、社区方案以及像 [GitHub releases](https://blog.jetbrains.com/teamcity/2025/09/teamcity-github-releases-plugin/) 这样的独立步骤。
    * 将您的[代理部署在 Kubernetes 集群中](https://www.jetbrains.com/help/teamcity/setting-up-teamcity-for-kubernetes.html)，或者将其用作[外部执行程序](https://www.jetbrains.com/help/teamcity/kubernetes-executor.html)。
    * 设置与[问题跟踪器](https://www.jetbrains.com/help/teamcity/integrating-teamcity-with-issue-tracker.html)和[密钥库](https://www.jetbrains.com/help/teamcity/hashicorp-vault.html)的集成。