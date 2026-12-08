[//]: # (title: CocoaPods Gradleプラグイン DSLリファレンス)

<tldr>

* Pod依存関係を追加する前に、[初期設定を完了](multiplatform-cocoapods-overview.md#set-up-an-environment-to-work-with-cocoapods)してください。
* [KotlinプロジェクトでさまざまなPod依存関係を設定したサンプルプロジェクト](https://github.com/Kotlin/kmp-with-cocoapods-multitarget-xcode-sample)を参照してください。
* [複数のターゲットを持つXcodeプロジェクトがKotlinライブラリに依存しているサンプルプロジェクト](https://github.com/Kotlin/kmp-with-cocoapods-multitarget-xcode-sample)を確認してください。

</tldr>
<show-structure for="chapter,procedure" depth="2"/>

Kotlin CocoaPods Gradleプラグインは、Podspecファイルを作成するためのツールです。これらのファイルは、Kotlinプロジェクトを[CocoaPods依存関係マネージャー](https://cocoapods.org/)と統合するために必要です。

このDSLリファレンスには、CocoaPods統合を設定する際に使用できる、Kotlin CocoaPods Gradleプラグインの主要なブロック、関数、プロパティが記載されています。

## プラグインの有効化 {id="enable-the-plugin"}

CocoaPodsプラグインを適用するには、`build.gradle(.kts)` ファイルに以下の行を追加します。

```kotlin
plugins {
   kotlin("multiplatform") version "%kotlinVersion%"
   kotlin("native.cocoapods") version "%kotlinVersion%"
}
```

プラグインのバージョンは[Kotlinのリリースバージョン](https://kotlinlang.org/docs/releases.html)と一致します。最新の安定バージョンは %kotlinVersion% です。

## `cocoapods {}` ブロック {id="cocoapods-block"}

`cocoapods {}` ブロックは、CocoaPods設定のトップレベルブロックです。これには、Podのバージョン、サマリー、ホームページなどの必須情報や、オプション機能を含むPodの全般的な情報が含まれています。

その内部では、以下のブロック、関数、プロパティを使用できます。

| **名前**                              | **説明**                                                                                                                                                                                                                         | 
|---------------------------------------|----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `version`                             | Podのバージョン。指定されていない場合、Gradleプロジェクトのバージョンが使用されます。これらのプロパティのいずれも設定されていない場合はエラーになります。                                                                      |
| `summary`                             | このプロジェクトからビルドされるPodの必須の説明（サマリー）。                                                                                                                                                                     |
| `homepage`                            | このプロジェクトからビルドされるPodのホームページへの必須のリンク。                                                                                                                                                             |
| `authors`                             | このプロジェクトからビルドされるPodの作成者を指定します。                                                                                                                                                                        |
| `podfile`                             | 既存のPodfileを設定します。                                                                                                                                                                                                      |
| `noPodspec()`                         | `cocoapods` セクションに対してPodspecファイルを生成しないようにプラグインを設定します。                                                                                                                                         |
| `name`                                | このプロジェクトからビルドされるPodの名前。指定しない場合はプロジェクト名が使用されます。                                                                                                                                         |
| `license`                             | このプロジェクトからビルドされるPodのライセンス、その種類、およびテキスト。                                                                                                                                                      |
| `framework`                           | frameworkブロックは、プラグインによって生成されるフレームワークを設定します。                                                                                                                                                    |
| `source`                              | このプロジェクトからビルドされるPodの場所。                                                                                                                                                                                      |
| `extraSpecAttributes`                 | `libraries` や `vendored_frameworks` などの他のPodspec属性を設定します。                                                                                                                                                         |
| `xcodeConfigurationToNativeBuildType` | カスタムXcode設定をNativeBuildTypeにマッピングします（"Debug" を `NativeBuildType.DEBUG` に、"Release" を `NativeBuildType.RELEASE` にマッピング）。                                                                              |
| `publishDir`                          | Pod公開用の出力ディレクトリを設定します。                                                                                                                                                                                        |
| `pods`                                | Pod依存関係のリストを返します。                                                                                                                                                                                                  |
| `pod()`                               | このプロジェクトからビルドされるPodにCocoaPods依存関係を追加します。                                                                                                                                                             |
| `specRepos`                           | `url()` を使用して仕様リポジトリを追加します。これは、プライベートPodを依存関係として使用する場合に必要です。詳細については、[CocoaPodsのドキュメント](https://guides.cocoapods.org/making/private-cocoapods.html)を参照してください。 |

### ターゲット {id="targets"}

| iOS                 | macOS        | tvOS                 | watchOS                 |
|---------------------|--------------|----------------------|-------------------------|
| `iosArm64`          | `macosArm64` | `tvosArm64`          | `watchosArm64`          |
| `iosSimulatorArm64` |              | `tvosSimulatorArm64` | `watchosSimulatorArm64` |
|                     |              |                      | `watchosDeviceArm64`    |

各ターゲットに対して、`deploymentTarget` プロパティを使用してPodライブラリの最小ターゲットバージョンを指定します。

適用されると、CocoaPodsはすべてのターゲットの出力バイナリとして `debug` と `release` の両方のフレームワークを追加します。

```kotlin
kotlin {
    iosArm64()
   
    cocoapods {
        version = "2.0"
        name = "MyCocoaPod"
        summary = "CocoaPods test library"
        homepage = "https://github.com/JetBrains/kotlin"
        
        extraSpecAttributes["vendored_frameworks"] = 'CustomFramework.xcframework'
        license = "{ :type => 'MIT', :text => 'License text'}"
        source = "{ :git => 'git@github.com:vkormushkin/kmmpodlibrary.git', :tag => '$version' }"
        authors = "Kotlin Dev"
        
        specRepos {
            url("https://github.com/Kotlin/kotlin-cocoapods-spec.git")
        }
        pod("example")
        
        xcodeConfigurationToNativeBuildType["CUSTOM_RELEASE"] = NativeBuildType.RELEASE
   }
}
```

### `framework {}` ブロック {id="framework-block"}

`framework {}` ブロックは `cocoapods` 内にネストされ、プロジェクトからビルドされるPodのフレームワークプロパティを設定します。

> `baseName` は必須フィールドであることに注意してください。
>
{style="note"}

| **名前**           | **説明**                                                                                | 
|--------------------|-----------------------------------------------------------------------------------------|
| `baseName`         | 必須のフレームワーク名。非推奨となった `frameworkName` の代わりにこのプロパティを使用してください。 |
| `isStatic`         | フレームワークのリンクタイプを定義します。デフォルトは動的（dynamic）です。             |
| `transitiveExport` | 依存関係のエクスポートを有効にします。                                                  |                                                      

```kotlin
kotlin {
    cocoapods {
        version = "2.0"
        framework {
            baseName = "MyFramework"
            isStatic = false
            export(project(":anotherKMMModule"))
            transitiveExport = true
        }
    }
}
```

## `pod()` 関数 {id="pod-function"}

`pod()` 関数の呼び出しは、このプロジェクトからビルドされるPodにCocoaPods依存関係を追加します。各依存関係には個別の関数呼び出しが必要です。

関数のパラメータでPodライブラリの名前を指定し、設定ブロックでライブラリの `version` や `source` などの追加パラメータ値を指定できます。

| **名前**                     | **説明**                                                                                                                                                                                                                                                           | 
|------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `version`                    | ライブラリのバージョン。最新バージョンのライブラリを使用する場合は、パラメータを省略します。                                                                                                                                                                       |
| `source`                     | 次のいずれかからPodを設定します: <list><li>`git()` を使用したGitリポジトリ。`git()` の後のブロックで、特定のコミットを使用する `commit`、特定のタグを使用する `tag`、リポジトリの特定のブランチを使用する `branch` を指定できます</li><li>`path()` を使用したローカルリポジトリ</li></list> |
| `packageName`                | パッケージ名を指定します。                                                                                                                                                                                                                                         |
| `extraOpts`                  | Podライブラリのオプションリストを指定します。例えば特定のフラグなど: <code-block lang="Kotlin" code="extraOpts = listOf(&quot;-compiler-option&quot;)"/>                                                                                                          |
| `linkOnly`                   | cinteropバインディングを生成せずに、動的フレームワークでPod依存関係を使用するようにCocoaPodsプラグインに指示します。静的フレームワークで使用した場合、このオプションはPod依存関係を完全に削除します。                                                          |
| `interopBindingDependencies` | 他のPodへの依存関係のリストを含みます。このリストは、新しいPodのKotlinバインディングをビルドする際に使用されます。                                                                                                                                                |
| `useInteropBindingFrom()`    | 依存関係として使用される既存のPodの名前を指定します。このPodは関数実行前に宣言されている必要があります。この関数は、新しいPodのバインディングをビルドする際に、既存のPodのKotlinバインディングを使用するようCocoaPodsプラグインに指示します。                  |

```kotlin
kotlin {
    iosArm64()
    
    cocoapods {
        version = "2.0"
        summary = "CocoaPods test library"
        homepage = "https://github.com/JetBrains/kotlin"
        ios.deploymentTarget = "16.0"
      
        pod("pod_dependency") {
            version = "1.0"
            extraOpts += listOf("-compiler-option")
            linkOnly = true
            source = path(project.file("../pod_dependency"))
        }
    }
}
```

## 次のステップ {id="what-s-next"}

* [Kotlin GradleプラグインリポジトリでKotlin DSLの完全な構文を確認する](https://github.com/JetBrains/kotlin/blob/master/libraries/tools/kotlin-gradle-plugin/src/common/kotlin/org/jetbrains/kotlin/gradle/targets/native/cocoapods/CocoapodsExtension.kt)
* [KotlinプロジェクトにPodライブラリへの依存関係を追加する](multiplatform-cocoapods-libraries.md)
* [KotlinプロジェクトとXcodeプロジェクト間の依存関係を設定する](multiplatform-cocoapods-xcode.md)