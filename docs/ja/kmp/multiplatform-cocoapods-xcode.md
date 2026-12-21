[//]: # (title: Kotlin プロジェクトを CocoaPods の依存関係として使用する)

<tldr>

* Pod の依存関係を追加する前に、[初期設定を完了](multiplatform-cocoapods-overview.md#set-up-an-environment-to-work-with-cocoapods)してください。
* サンプルプロジェクトは [GitHub リポジトリ](https://github.com/Kotlin/kmp-with-cocoapods-multitarget-xcode-sample)にあります。

</tldr>

Kotlin プロジェクト全体を Pod の依存関係として使用できます。これを行うには、プロジェクトの Podfile にそのような依存関係を含め、名前と生成された Podspec があるプロジェクトディレクトリへのパスを指定する必要があります。

> CocoaPods 連携アプローチは、[直接連携](multiplatform-direct-integration.md)で使用される `embedAndSignAppleFrameworkForXcode` メカニズムと併用することはできません。
>
{style="warning"}

この依存関係は、このプロジェクトと共に自動的にビルド（および再ビルド）されます。このようなアプローチにより、対応する Gradle タスクや Xcode のビルドステップを手動で記述する必要がなくなり、Xcode へのインポートがシンプルになります。

1つまたは複数のターゲットを持つ Xcode プロジェクトと Kotlin プロジェクトの間で依存関係を追加できます。また、Kotlin プロジェクトと複数の Xcode プロジェクトの間で依存関係を追加することも可能です。ただしこの場合、Xcode プロジェクトごとに手動で `pod install` を呼び出す必要があります。単一の Xcode プロジェクトの場合は、自動的に実行されます。

> * 依存関係を Kotlin/Native モジュールに正しくインポートするには、Podfile に [`use_modular_headers!`](https://guides.cocoapods.org/syntax/podfile.html#use_modular_headers_bang) または [`use_frameworks!`](https://guides.cocoapods.org/syntax/podfile.html#use_frameworks_bang) ディレクティブのいずれかが含まれている必要があります。
> * 最小デプロイターゲットバージョンを指定せず、依存する Pod がより高いデプロイターゲットを要求している場合、エラーが発生します。
>
{style="note"}

## 1つのターゲットを持つ Xcode プロジェクト {id="xcode-project-with-one-target"}

1つのターゲットを持つ Xcode プロジェクトで Kotlin プロジェクトを Pod の依存関係として使用するには：

1. Xcode プロジェクトがない場合は作成します。
2. Xcode で、アプリケーションターゲットの **Build Options** にある **User Script Sandboxing** を無効にしてください。

   ![Disable sandboxing CocoaPods](disable-sandboxing-cocoapods.png)

3. Kotlin プロジェクトの iOS 部分に Podfile を作成します。
4. 共有モジュールの `build.gradle(.kts)` ファイルで、`podfile = project.file()` を使用して Podfile へのパスを追加します。

   このステップにより、Podfile に対して `pod install` を呼び出すことで、Xcode プロジェクトを Kotlin プロジェクトの依存関係と同期させることができます。
5. Pod ライブラリの最小デプロイターゲットバージョンを指定します。

    ```kotlin
    kotlin {
        iosArm64()

        cocoapods {
            version = "2.0"
            summary = "CocoaPods test library"
            homepage = "https://github.com/JetBrains/kotlin"
            ios.deploymentTarget = "16.0"
   
            pod("SDWebImage") {
                version = "5.20.0"
            }
            podfile = project.file("../ios-app/Podfile")
        }
    }
    ```

6. Podfile に、Xcode プロジェクトに含めたい Kotlin プロジェクトの名前とパスを追加します。

    ```ruby
    target 'ios-app' do
        use_frameworks!
        platform :ios, '16.0'
    
        # Pods for iosApp
        pod 'kotlin_library', :path => '../kotlin-library'
    end
    ```

7. プロジェクトディレクトリで `pod install` を実行します。

   初めて `pod install` を実行すると、`.xcworkspace` ファイルが作成されます。このファイルには、元の `.xcodeproj` と CocoaPods プロジェクトが含まれます。
8. `.xcodeproj` を閉じ、代わりに新しい `.xcworkspace` ファイルを開きます。これにより、プロジェクトの依存関係に関する問題を回避できます。
9. IntelliJ IDEA で **Build** | **Reload All Gradle Projects**（Android Studio では **File** | **Sync Project with Gradle Files**）を実行して、プロジェクトを再インポートします。

## 複数のターゲットを持つ Xcode プロジェクト {id="xcode-project-with-several-targets"}

複数のターゲットを持つ Xcode プロジェクトで Kotlin プロジェクトを Pod の依存関係として使用するには：

1. Xcode プロジェクトがない場合は作成します。
2. Kotlin プロジェクトの iOS 部分に Podfile を作成します。
3. 共有モジュールの `build.gradle(.kts)` ファイルで、`podfile = project.file()` を使用してプロジェクトの Podfile へのパスを追加します。

   このステップにより、Podfile に対して `pod install` を呼び出すことで、Xcode プロジェクトを Kotlin プロジェクトの依存関係と同期させることができます。
4. プロジェクトで使用したい Pod ライブラリへの依存関係を `pod()` で追加します。
5. ターゲットごとに、Pod ライブラリの最小デプロイターゲットバージョンを指定します。

    ```kotlin
    kotlin {
        iosArm64()
        tvosArm64()

        cocoapods {
            version = "2.0"
            summary = "CocoaPods test library"
            homepage = "https://github.com/JetBrains/kotlin"
            ios.deploymentTarget = "16.0"
            tvos.deploymentTarget = "16.0"

            pod("SDWebImage") {
                version = "5.20.0"
            }
            // Podfile へのパスを指定
            podfile = project.file("../severalTargetsXcodeProject/Podfile")
        }
    }
    ```

6. Podfile に、Xcode プロジェクトに含めたい Kotlin プロジェクトの名前とパスを追加します。

    ```ruby
    target 'iosApp' do
      use_frameworks!
      platform :ios, '16.0'
   
      # Pods for iosApp
      pod 'kotlin_library', :path => '../kotlin-library'
    end

    target 'TVosApp' do
      use_frameworks!
      platform :tvos, '16.0'

      # Pods for TVosApp
      pod 'kotlin_library', :path => '../kotlin-library'
    end
    ```

7. プロジェクトディレクトリで `pod install` を実行します。

   初めて `pod install` を実行すると、`.xcworkspace` ファイルが作成されます。このファイルには、元の `.xcodeproj` と CocoaPods プロジェクトが含まれます。
8. `.xcodeproj` を閉じ、代わりに新しい `.xcworkspace` ファイルを開きます。これにより、プロジェクトの依存関係に関する問題を回避できます。
9. IntelliJ IDEA で **Build** | **Reload All Gradle Projects**（Android Studio では **File** | **Sync Project with Gradle Files**）を実行して、プロジェクトを再インポートします。

## 次のステップ {id="what-s-next"}

* [Kotlin プロジェクトに Pod ライブラリへの依存関係を追加する](multiplatform-cocoapods-libraries.md)
* [フレームワークを iOS プロジェクトに接続する方法を確認する](multiplatform-direct-integration.md)
* [CocoaPods Gradle プラグインの完全な DSL リファレンスを参照する](multiplatform-cocoapods-dsl-reference.md)