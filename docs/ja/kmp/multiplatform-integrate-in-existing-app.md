[//]: # (title: Android アプリケーションを iOS で動作させる – チュートリアル)

<secondary-label ref="Android Studio"/>

このチュートリアルでは、既存の Android アプリケーションをクロスプラットフォーム化し、Android と iOS の両方で動作させる方法を解説します。
同じ場所で、Android と iOS の両方のコードを一度に作成できるようになります。

このチュートリアルでは、ユーザー名とパスワードを入力するための単一画面を持つ [Android サンプルアプリケーション](https://github.com/Kotlin/kmp-integration-sample) を使用します。認証情報はバリデーションされ、インメモリデータベースに保存されます。

アプリケーションを iOS と Android の両方で動作させるために、まずはコードの一部を共有モジュールに移動してクロスプラットフォーム化します。
その後、そのクロスプラットフォームコードを Android アプリケーションで使用し、続いて新しい iOS アプリケーションでも同じコードを使用します。

> Kotlin Multiplatform に慣れていない場合は、まず [クロスプラットフォームアプリケーションをゼロから作成する](quickstart.md) 方法を確認してください。
>
{style="tip"}

## 開発環境の準備 {id="prepare-an-environment-for-development"}

1. クイックスタートに従って、[Kotlin Multiplatform 開発用の環境設定](quickstart.md#set-up-the-environment) を完了します。

   > iOS アプリケーションの実行など、このチュートリアルの特定の手順を完了するには macOS を搭載した Mac が必要です。これは Apple の要件によるものです。
   >
   {style="note"}

2. Android Studio で、バージョン管理から新しいプロジェクトを作成します：

   ```text
   https://github.com/Kotlin/kmp-integration-sample
   ```

   `master` ブランチにはプロジェクトの初期状態（シンプルな Android アプリケーション）が含まれています。
   iOS アプリケーションと共有モジュールを含む最終状態を確認するには、`final` ブランチに切り替えてください。
   
3. **Project** ビューに切り替えます：

   ![Project ビュー](switch-to-project.png){width="513"}

## コードをクロスプラットフォーム化する {id="make-your-code-cross-platform"}

コードをクロスプラットフォーム化するには、次の手順を実行します：

1. [クロスプラットフォーム化するコードの選定](#decide-what-code-to-make-cross-platform)
2. [クロスプラットフォームコード用の共有モジュールを作成する](#create-a-shared-module-for-cross-platform-code)
3. [コード共有をテストする](#add-code-to-the-shared-module)
4. [共有モジュールへの依存関係を Android アプリケーションに追加する](#add-a-dependency-on-the-shared-module-to-your-android-application)
5. [ビジネスロジックをクロスプラットフォーム化する](#make-the-business-logic-cross-platform)
6. [クロスプラットフォームアプリケーションを Android で実行する](#run-your-cross-platform-application-on-android)

### クロスプラットフォーム化するコードの選定 {id="decide-what-code-to-make-cross-platform"}

Android アプリケーションのどのコードを iOS と共有し、どのコードをネイティブのまま保持するかを決定します。シンプルなルールとして、可能な限り再利用したいものを共有します。多くの場合、ビジネスロジックは Android と iOS で同じであるため、再利用の最適な候補となります。

サンプル Android アプリケーションでは、ビジネスロジックは `com.jetbrains.simplelogin.androidapp.data` パッケージに格納されています。今後作成する iOS アプリケーションでも同じロジックを使用するため、これもクロスプラットフォーム化する必要があります。

![共有するビジネスロジック](business-logic-to-share.png){width=366}

### クロスプラットフォームコード用の共有モジュールを作成する {id="create-a-shared-module-for-cross-platform-code"}

iOS と Android の両方で使用されるクロスプラットフォームコードは、共有モジュールに格納されます。
Android Studio と IntelliJ IDEA の両方に、Kotlin Multiplatform 用の共有モジュールを作成するためのウィザードが用意されています。

既存の Android アプリケーションと今後作成する iOS アプリケーションの両方に接続するための共有モジュールを作成します：

1. Android Studio のメインメニューから、**File** | **New** | **New Module** を選択します。
2. テンプレートのリストから、**Kotlin Multiplatform Shared Module** を選択します。
   モジュール名は `shared` のままにし、以下のパッケージ名を入力します：
   
   ```text
   com.jetbrains.simplelogin.shared
   ```
   
3. **Finish** をクリックします。ウィザードによって共有モジュールが作成され、それに応じてビルドスクリプトが変更され、Gradle 同期が開始されます。
4. 同期が完了するのを待ちます。
   `shared` ディレクトリ内に以下のファイル構造が表示されます：

   ![shared ディレクトリ内の最終的なファイル構造](shared-directory-structure.png){width="341"}

   生成されたプロジェクトのレイアウトについて詳しく理解したい場合は、[Kotlin Multiplatform プロジェクト構造の基本](multiplatform-discover-project.md) を参照してください。

5. `shared` モジュールは Android アプリケーションのライブラリとして使用されるため、`shared/build.gradle.kts` 内の `kotlin.android {}` ブロックを以下の `androidLibrary {}` ブロックに置き換えます：

    ```kotlin
    import org.jetbrains.kotlin.gradle.dsl.JvmTarget

    kotlin {
        androidLibrary {
            namespace = "com.jetbrains.simplelogin.shared"
            compileSdk = libs.versions.android.compileSdk.get().toInt()
            compilerOptions {
                jvmTarget = JvmTarget.JVM_11
            }
        
            androidResources {
                enable = true
            }
        
            withHostTestBuilder {
            }
        
            withDeviceTestBuilder {
                sourceSetTreeName = "test"
            }.configure {
                instrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
            }
        }
        //...
    }
    ```
   
### コード共有をテストする {id="add-code-to-the-shared-module"}

共有モジュールが作成できたので、共有する共通コードを `shared/src/commonMain/kotlin/com.jetbrains.simplelogin.shared` ディレクトリに追加します：

1. 以下のコードを含む新しい `Greeting` クラスを作成します：

    ```kotlin
    package com.jetbrains.simplelogin.shared

    class Greeting {
        private val platform = getPlatform()

        fun greet(): String {
            return "Hello, ${platform.name}!"
        }
    }
    ```

2. 既存のファイルのコードを以下のように置き換えます：

     * `commonMain/Platform.kt`：

         ```kotlin
         package com.jetbrains.simplelogin.shared
       
         interface Platform {
             val name: String
         }
        
         expect fun getPlatform(): Platform
         ```
     
     * `androidMain/Platform.android.kt`：

         ```kotlin
         package com.jetbrains.simplelogin.shared
         
         import android.os.Build

         class AndroidPlatform : Platform {
             override val name: String = "Android ${Build.VERSION.SDK_INT}"
         }

         actual fun getPlatform(): Platform = AndroidPlatform()
         ```
     * `iosMain/Platform.ios.kt`：

         ```kotlin
         package com.jetbrains.simplelogin.shared
       
         import platform.UIKit.UIDevice

         class IOSPlatform: Platform {
             override val name: String = UIDevice.currentDevice.systemName() + " " + UIDevice.currentDevice.systemVersion
         }

         actual fun getPlatform(): Platform = IOSPlatform()
         ```

これで、プラットフォーム名をプロパティとして持つプラットフォーム固有のオブジェクトを返す共通の `getPlatform()` 関数が用意できました。

### 共有モジュールへの依存関係を Android アプリケーションに追加する {id="add-a-dependency-on-the-shared-module-to-your-android-application"}

Android アプリケーションでクロスプラットフォームコードを使用するには、共有モジュールを接続し、ビジネスロジックコードをそこへ移動してクロスプラットフォーム化します。

1. `app/build.gradle.kts` ファイルに共有モジュールへの依存関係を追加します：

    ```kotlin
    dependencies {
        // ...
        implementation(project(":shared"))
    }
    ```

2. IDE の提案に従うか、**File** | **Sync Project with Gradle Files** メニュー項目を使用して Gradle ファイルを同期します。
3. `app/src/main/java/` ディレクトリ配下にある、`com.jetbrains.simplelogin.androidapp.ui.login` パッケージ内の `LoginActivity.kt` ファイルを開きます。
4. 共有モジュールがアプリケーションに正常に接続されていることを確認するために、`onCreate()` メソッドに `Log.i()` 呼び出しを追加して `greet()` 関数の結果をログに出力します：

    ```kotlin
    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)

        Log.i("Login Activity", "Hello from shared module: " + (Greeting().greet()))
   
        // ...
    }
    ```
5. IDE の提案に従って不足しているクラスをインポートします。
6. ツールバーの実行構成ドロップダウンの横にあるデバッグアイコンをクリックします：

   ![デバッグ対象のアプリ一覧](app-list-android.png){width="300"}

7. **Logcat** ツールウィンドウで、ログ内を "Hello" で検索すると、共有モジュールからの挨拶（greeting）が見つかります：

   ![共有モジュールからの挨拶ログ](shared-module-greeting.png){width="700"}

### ビジネスロジックをクロスプラットフォーム化する {id="make-the-business-logic-cross-platform"}

これで、ビジネスロジックコードを Kotlin Multiplatform 共有モジュールの `commonMain` ソースセットに抽出できるようになりました。これにより、そのコードを Android と iOS の両方で使用できるようになります。

1. `app` ディレクトリから `com.jetbrains.simplelogin.androidapp.data` のビジネスロジックコードを、`shared/src/commonMain` ディレクトリの `com.jetbrains.simplelogin.shared` パッケージに移動します。

   ![ビジネスロジックコードが含まれるパッケージをドラッグ＆ドロップ](moving-business-logic.png){width=300}

2. Android Studio から操作の確認を求められたら、パッケージの移動を選択してリファクタリングを承認します。

   ![ビジネスロジックパッケージのリファクタリング](refactor-business-logic-package.png){width=300}

3. プラットフォーム依存コードに関する警告はすべて無視し、**Refactor Anyway** をクリックします。

   ![プラットフォーム依存コードに関する警告](warnings-android-specific-code.png){width=450}

4. Android 固有のコードをクロスプラットフォームの Kotlin コードに置き換えるか、[expect/actual 宣言](multiplatform-connect-to-apis.md) を使用して Android 固有の API に接続することで、Android 固有のコードを削除します。詳細については、以下のセクションを参照してください：

   #### Android 固有のコードをクロスプラットフォームコードに置き換える {initial-collapse-state="collapsed" collapsible="true" id="replace-android-specific-code-with-cross-platform-code"}
   
   コードを Android と iOS の両方で適切に動作させるために、移動した `data` ディレクトリ内の JVM 依存関係を可能な限り Kotlin 依存関係に置き換えます。

   1. `LoginDataValidator` クラスで、`android.utils` パッケージの `Patterns` クラスを、メール検証パターンに一致する Kotlin の正規表現に置き換えます：
   
       ```kotlin
       // Before
       private fun isEmailValid(email: String) = Patterns.EMAIL_ADDRESS.matcher(email).matches()
       ```
   
       ```kotlin
       // After
       private fun isEmailValid(email: String) = emailRegex.matches(email)
       
       companion object {
           private val emailRegex = 
               ("[a-zA-Z0-9\\+\\.\\_\\%\\-\\+]{1,256}" +
                   "\\@" +
                   "[a-zA-Z0-9][a-zA-Z0-9\\-]{0,64}" +
                   "(" +
                   "\\." +
                   "[a-zA-Z0-9][a-zA-Z0-9\\-]{0,25}" +
                   ")+").toRegex()
       }
       ```
   
   2. `Patterns` クラスの import ディレクティブを削除します：
   
       ```kotlin
       import android.util.Patterns
       ```

   3. `LoginDataSource` クラスの `login()` 関数内で、`IOException` を `RuntimeException` に置き換えます。`IOException` は Kotlin/JVM 以外では利用できません。

          ```kotlin
          // Before
          return Result.Error(IOException("Error logging in", e))
          ```

          ```kotlin
          // After
          return Result.Error(RuntimeException("Error logging in", e))
          ```

   4. `IOException` の import ディレクティブも削除します：

       ```kotlin
       import java.io.IOException
       ```

   #### プラットフォーム固有の UUID 生成を実装する {initial-collapse-state="collapsed" collapsible="true" id="implement-platform-specific-uuid-generation"}
   
   `LoginDataSource` クラスでは、`fakeUser` の汎用一意識別子（UUID）が iOS では利用できない `java.util.UUID` クラスを使用して生成されています。
   
   ```kotlin
   val fakeUser = LoggedInUser(java.util.UUID.randomUUID().toString(), "Jane Doe")
   ```
   
   Kotlin 標準ライブラリには [UUID 生成用のクラス](https://kotlinlang.org/docs/uuids.html) が用意されていますが、ここではプラットフォーム固有の機能を使用する練習として、プラットフォーム固有の機能を実装してみましょう。
   
   共有コードで `randomUUID()` 関数の `expect` 宣言を提供し、Android と iOS の各プラットフォームに対応するソースセットでその `actual` 実装を提供します。詳細については、[プラットフォーム固有の API への接続](multiplatform-connect-to-apis.md) を参照してください。
   
   1. `login()` 関数内の `java.util.UUID.randomUUID()` 呼び出しを、各プラットフォーム向けに実装する `randomUUID()` 呼び出しに変更します：
   
       ```kotlin
       val fakeUser = LoggedInUser(randomUUID(), "Jane Doe")
       ```
   
   2. `shared/src/commonMain` ディレクトリの `com.jetbrains.simplelogin.shared` パッケージに `Utils.kt` ファイルを作成し、`expect` 宣言を記述します：
   
       ```kotlin
       package com.jetbrains.simplelogin.shared
       
       expect fun randomUUID(): String
       ```
   
   3. `shared/src/androidMain` ディレクトリの `com.jetbrains.simplelogin.shared` パッケージに `Utils.android.kt` ファイルを作成し、Android における `randomUUID()` の `actual` 実装を提供します：
   
       ```kotlin
       package com.jetbrains.simplelogin.shared
       
       import java.util.*
      
       actual fun randomUUID() = UUID.randomUUID().toString()
       ```
   
   4. `shared/src/iosMain` ディレクトリの `com.jetbrains.simplelogin.shared` パッケージに `Utils.ios.kt` ファイルを作成し、iOS における `randomUUID()` の `actual` 実装を提供します：
   
       ```kotlin
       package com.jetbrains.simplelogin.shared
       
       import platform.Foundation.NSUUID
      
       actual fun randomUUID(): String = NSUUID().UUIDString()
       ```
   
   5. `shared/src/commonMain` ディレクトリの `LoginDataSource.kt` ファイルで `randomUUID` 関数をインポートします：
   
      ```kotlin
      import com.jetbrains.simplelogin.shared.randomUUID
      ```
   
これで、Kotlin は Android と iOS でそれぞれのプラットフォーム固有の UUID 実装を使用するようになります。

### クロスプラットフォームアプリケーションを Android で実行する {id="run-your-cross-platform-application-on-android"}

`app` 実行構成を実行し、Android アプリが以前とまったく同じように動作することを確認します。

![Android ログインアプリケーション](android-login.png){width=300}

## クロスプラットフォームアプリケーションを iOS で動作させる {id="make-your-cross-platform-application-work-on-ios"}

Android アプリケーションをクロスプラットフォーム化できたので、iOS アプリケーションを作成し、共有されたビジネスロジックを再利用できます。

1. [Xcode で iOS プロジェクトを作成する](#create-an-ios-project-in-xcode)
2. [KMP フレームワークを使用するように iOS プロジェクトを設定する](#configure-the-ios-project-to-use-a-kmp-framework)
3. [Android Studio で iOS 実行構成を設定する](#set-up-an-ios-run-configuration-in-android-studio)
4. [iOS プロジェクトで共有モジュールを使用する](#use-the-shared-module-in-the-ios-project)

### Xcode で iOS プロジェクトを作成する {id="create-an-ios-project-in-xcode"}

1. Xcode で、**File** | **New** | **Project** をクリックします。
2. ダイアログで、**iOS** タブに切り替えます：

   ![iOS プロジェクトテンプレート](ios-project-wizard-1.png){width=700}

3. **App** テンプレートを選択し、**Next** をクリックします。

4. プロダクト名（Product Name）として「simpleLoginIOS」を指定し、**Next** をクリックします。

   ![iOS プロジェクト設定](ios-project-wizard-2.png){width=700}

5. プロジェクトの保存場所として、クロスプラットフォームアプリケーションが保存されているディレクトリ（例: `kmp-integration-sample`）を選択します。

    Android Studio では、次のような構造になります：
    
    ![Android Studio 内の iOS プロジェクト](ios-project-in-as.png){width=194}

6. クロスプラットフォームプロジェクトの他のトップレベルディレクトリとの一貫性を保つため、Xcode を閉じて、`simpleLoginIOS` ディレクトリの名前を `iosApp` に変更します。

   > Xcode を開いたままフォルダーの名前を変更すると警告が表示され、プロジェクトが破損する可能性があります。
   >
   {style="warning"}

   ![Android Studio で名前が変更された iOS プロジェクトディレクトリ](ios-directory-renamed-in-as.png){width=194}

### KMP フレームワークを使用するように iOS プロジェクトを設定する {id="configure-the-ios-project-to-use-a-kmp-framework"}

iOS アプリと、Kotlin Multiplatform によってビルドされたフレームワークの連携を直接設定できます。

> この方法の代替手段（SwiftPM および CocoaPods）については、[iOS 統合方法の概要](multiplatform-ios-integration-overview.md) で説明されています。
> 
{style="note"}

1. Android Studio で、`iosApp/simpleLoginIOS.xcodeproj` ディレクトリを右クリックし、**Open In** | **Open In Associated Application** を選択して Xcode で iOS プロジェクトを開きます。
2. Xcode で、**Project** ナビゲーター内のプロジェクト名をクリックして、iOS プロジェクト設定を開きます。

3. 左側の **Targets** セクションで **simpleLoginIOS** を選択し、**Build Phases** タブをクリックします。

4. **+** アイコンをクリックし、**New Run Script Phase** を選択します。

    ![Run Script Phase の追加](xcode-run-script-phase-1.png){width=700}

5. 実行スクリプトフィールドに次のスクリプトを貼り付けます：

    ```bash
    if [ "YES" = "$OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED" ]; then
        echo "Skipping Gradle build task invocation due to OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED environment variable set to \"YES\""
        exit 0
    fi
    cd "$SRCROOT/.."
    ./gradlew :shared:embedAndSignAppleFrameworkForXcode
    ```

6. **Based on dependency analysis** オプションを無効にします。
   これにより、Xcode はビルドごとにスクリプトを確実に実行し、出力の依存関係が見つからないという警告が毎回表示されるのを防ぎます。

   ![スクリプトの追加](xcode-run-script-phase-2.png){width=700}

7. **Run Script** フェーズを上に移動し、**Compile Sources** フェーズの前に配置します：

   ![Run Script フェーズの移動](xcode-run-script-phase-3.png){width=700}

8. **Build Settings** タブで、**Build Options** の下にある **User Script Sandboxing** オプションを無効（No）にします：

   ![User Script Sandboxing](disable-sandboxing-in-xcode-project-settings.png){width=700}

   > デフォルトの `Debug` や `Release` と異なるカスタムビルド構成を使用している場合は、**Build Settings** タブの **User-Defined** に `KOTLIN_FRAMEWORK_BUILD_TYPE` 設定を追加し、`Debug` または `Release` に設定してください。
   >
   {style="note"}

9. **Info** タブで、カスタムの `CADisableMinimumFrameDurationOnPhone` プロパティを追加し、値を `YES` に設定して iOS での高リフレッシュレートを有効にします。

10. **Signing & Capabilities** タブで、開発チーム（Development Team）を選択するか、まだ作成していない場合は作成します。
    これにより、KMP モジュールによって生成された `shared` フレームワークのコード署名が有効になります。

    また、ここで **Bundle Identifier** が一意の値に設定されていることを確認してください。そうでない場合、Xcode でビルドが失敗することがあります。

11. Xcode でプロジェクトをビルドします（メインメニューの **Product** | **Build**）。
    すべてが正しく設定されていれば、プロジェクトは正常にビルドされます
    （「build phase will be run during every build」という警告は無視して問題ありません）。
   
    > **User Script Sandboxing** オプションを無効にする前にプロジェクトをビルドした場合、ビルドが失敗することがあります。
    > Gradle デーモンプロセスがサンドボックス化されている可能性があるため、再起動が必要です。
    > プロジェクトディレクトリ（この例では `kmp-integration-sample`）で次のコマンドを実行して、プロジェクトを再度ビルドする前にデーモンを停止してください：
    > 
    > ```shell
    > ./gradlew --stop
    > ```
    > 
    {style="note"}

### Android Studio で iOS 実行構成を設定する {id="set-up-an-ios-run-configuration-in-android-studio"}

Xcode の設定が正しく完了したことを確認したら、Android Studio に戻ります：

1. メインメニューで **File | Sync Project with Gradle Files** を選択します。

   Android Studio は自動的に **simpleLoginIOS** という実行構成を生成し、`iosApp` ディレクトリをリンクされた Xcode プロジェクトとしてマークします。

2. 実行構成のリストから **simpleLoginIOS** を選択します。
   iOS エミュレーターを選択し、**Run** をクリックして、iOS 実行構成が正しく動作することを確認します。

   ![実行構成リスト内の iOS 実行構成](ios-run-configuration-simplelogin.png)

### iOS プロジェクトで共有モジュールを使用する {id="use-the-shared-module-in-the-ios-project"}

`shared/build.gradle.kts` ファイルでは、各 iOS ターゲットの `binaries.framework.baseName` プロパティが `sharedKit` として定義されています。
これは、iOS アプリが使用するために Kotlin Multiplatform がビルドするフレームワークの名前です。

連携をテストするために、Swift コードから共通コードの呼び出しを追加します：

1. Android Studio で、`iosApp/simpleloginIOS/ContentView.swift` ファイルを開き、フレームワークをインポートします：

   ```swift
   import sharedKit
   ```

2. 適切に接続されていることを確認するために、`ContentView` 構造体のコードを更新して、`shared` モジュールの `greet()` 関数を使用するようにします：

   ```swift
   struct ContentView: View {
       var body: some View {
           Text(Greeting().greet())
           .padding()
       }
   }
   ```

3. Android Studio の iOS 実行構成を使用してアプリを実行し、結果を確認します：

   ![共有モジュールからの挨拶](xcode-iphone-hello.png){width=300}

4. アプリケーションの UI を描画するために共有モジュールのビジネスロジックを使用するよう、`ContentView.swift` ファイルのコードを再度更新します：

   ```kotlin
   import SwiftUI
   import Combine
   import sharedKit
   
   struct ContentView: View {
       @State private var username: String = ""
       @State private var password: String = ""
   
       @ObservedObject var viewModel: ContentView.ViewModel
   
       var body: some View {
           VStack(spacing: 15.0) {
               ValidatedTextField(titleKey: "Username", secured: false, text: $username, errorMessage: viewModel.formState.usernameError, onChange: {
                   viewModel.loginDataChanged(username: username, password: password)
               })
               ValidatedTextField(titleKey: "Password", secured: true, text: $password, errorMessage: viewModel.formState.passwordError, onChange: {
                   viewModel.loginDataChanged(username: username, password: password)
               })
               Button("Login") {
                   viewModel.login(username: username, password: password)
               }.disabled(!viewModel.formState.isDataValid || (username.isEmpty && password.isEmpty))
           }
           .padding(.all)
       }
   }
   
   struct ValidatedTextField: View {
       let titleKey: String
       let secured: Bool
       @Binding var text: String
       let errorMessage: String?
       let onChange: () -> ()
   
       @ViewBuilder var textField: some View {
           if secured {
               SecureField(titleKey, text: $text)
           }  else {
               TextField(titleKey, text: $text)
           }
       }
   
       var body: some View {
           ZStack {
               textField
                   .textFieldStyle(RoundedBorderTextFieldStyle())
                   .autocapitalization(.none)
                   .onChange(of: text) { _ in
                       onChange()
                   }
               if let errorMessage = errorMessage {
                   HStack {
                       Spacer()
                       FieldTextErrorHint(error: errorMessage)
                   }.padding(.horizontal, 5)
               }
           }
       }
   }
   
   struct FieldTextErrorHint: View {
       let error: String
       @State private var showingAlert = false
   
       var body: some View {
           Button(action: { self.showingAlert = true }) {
               Image(systemName: "exclamationmark.triangle.fill")
                   .foregroundColor(.red)
           }
           .alert(isPresented: $showingAlert) {
               Alert(title: Text("Error"), message: Text(error), dismissButton: .default(Text("Got it!")))
           }
       }
   }
   
   extension ContentView {
   
       struct LoginFormState {
           let usernameError: String?
           let passwordError: String?
           var isDataValid: Bool {
               get { return usernameError == nil && passwordError == nil }
           }
       }
   
       class ViewModel: ObservableObject {
           @Published var formState = LoginFormState(usernameError: nil, passwordError: nil)
   
           let loginValidator: LoginDataValidator
           let loginRepository: LoginRepository
   
           init(loginRepository: LoginRepository, loginValidator: LoginDataValidator) {
               self.loginRepository = loginRepository
               self.loginValidator = loginValidator
           }
   
           func login(username: String, password: String) {
               if let result = loginRepository.login(username: username, password: password) as? ResultSuccess  {
                   print("Successful login. Welcome, \(result.data.displayName)")
               } else {
                   print("Error while logging in")
               }
           }
   
           func loginDataChanged(username: String, password: String) {
               formState = LoginFormState(
                   usernameError: (loginValidator.checkUsername(username: username) as? LoginDataValidator.ResultError)?.message,
                   passwordError: (loginValidator.checkPassword(password: password) as? LoginDataValidator.ResultError)?.message)
           }
       }
   }
   ```
   {initial-collapse-state="collapsed" collapsible="true"}

5. `simpleLoginIOSApp.swift` ファイルで `sharedKit` モジュールをインポートし、`ContentView()` 関数の引数を指定します：

    ```swift
    import SwiftUI
    import sharedKit
    
    @main
    struct SimpleLoginIOSApp: App {
        var body: some Scene {
            WindowGroup {
                ContentView(viewModel: .init(loginRepository: LoginRepository(dataSource: LoginDataSource()), loginValidator: LoginDataValidator()))
            }
        }
    }
    ```

6. 再度 iOS 実行構成を実行し、iOS アプリにログインフォームが表示されることを確認します。
7. ユーザー名に「Jane」、パスワードに「password」と入力します。
8. [事前に連携を設定した](#configure-the-ios-project-to-use-a-kmp-framework) ため、iOS アプリは共通コードを使用して入力をバリデーションします：

   ![シンプルなログインアプリケーション](xcode-iphone-login.png){width=300}

## 結果の確認 – ロジックの更新は一度だけ {id="enjoy-the-results-update-the-logic-only-once"}

これでアプリケーションがクロスプラットフォーム化されました。`shared` モジュールのビジネスロジックを更新するだけで、Android と iOS の両方に結果が反映されます。

1. ユーザーパスワードのバリデーションロジックを変更します: 「password」を無効な値にします。
    これを行うには、`LoginDataValidator` クラスの `checkPassword()` 関数を更新します
    （すばやく見つけるには、<shortcut>Shift</shortcut> を2回押し、クラス名を貼り付けて、**Classes** タブに切り替えます）：

   ```kotlin
   package com.jetbrains.simplelogin.shared.data
   
   class LoginDataValidator {
   //...
       fun checkPassword(password: String): Result {
           return when {
               password.length < 5 -> Result.Error("Password must be >5 characters")
               password.lowercase() == "password" -> Result.Error("Password shouldn't be \"password\"")
               else -> Result.Success
           }
       }
   //...
   }
   ```

2. Android Studio から iOS と Android の両方のアプリケーションを実行して、変更を確認します
   （iOS のエラーメッセージは、赤い警告三角形をタップすると表示されます）：

   ![Android と iOS アプリケーションのパスワードエラー](android-iphone-password-error.png){width=600}

[このチュートリアルの最終コード](https://github.com/Kotlin/kmp-integration-sample/tree/final) を確認できます。

## その他に何を共有できるか？ {id="what-else-to-share"}

ここではアプリケーションのビジネスロジックを共有しましたが、アプリケーションの他のレイヤーも共有対象として検討できます。
たとえば、`ViewModel` クラスのコードは [Android](https://github.com/Kotlin/kmp-integration-sample/blob/final/app/src/main/java/com/jetbrains/simplelogin/androidapp/ui/login/LoginViewModel.kt) と [iOS アプリケーション](https://github.com/Kotlin/kmp-integration-sample/blob/final/iosApp/SimpleLoginIOS/ContentView.swift#L84) でほぼ同じであるため、モバイルアプリケーションで同じプレゼンテーション層を持たせたい場合は、これを共有することも可能です。

## 次のステップ {id="what-s-next"}

Android アプリケーションをクロスプラットフォーム化できたら、次のステップに進むことができます：

* [マルチプラットフォームライブラリへの依存関係を追加する](multiplatform-add-dependencies.md)
* [Android 依存関係を追加する](multiplatform-android-dependencies.md)
* [iOS 依存関係を追加する](multiplatform-ios-dependencies.md)

Compose Multiplatform を使用して、すべてのプラットフォームで統一された UI を作成できます：

* [Compose Multiplatform と Jetpack Compose について学ぶ](compose-multiplatform-and-jetpack-compose.md)
* [Compose Multiplatform で利用可能なリソースを確認する](compose-multiplatform-resources.md)
* [共有ロジックと UI を持つアプリを作成する](compose-multiplatform-new-project.md)

コミュニティリソースも確認してみてください：

* [動画：How to migrate an Android project to Kotlin Multiplatform](https://www.youtube.com/watch?v=vb-Pt8SdfEE&t=1s)
* [動画：3 ways to get your Kotlin JVM code ready for Kotlin Multiplatform](https://www.youtube.com/watch?v=X6ckI1JWjqo)