[//]: # (title: 直接統合)

<web-summary>Xcodeのビルドスクリプトを使用した直接統合により、Kotlin MultiplatformフレームワークをiOSアプリに接続する方法を学びます。</web-summary>

<tldr>
   これはローカルでの統合方法です。以下の場合に適しています。<br/>

   * ローカルマシン上でiOSをターゲットとするKotlin Multiplatformプロジェクトをすでにセットアップしている場合。
   * Kotlin MultiplatformプロジェクトにCocoaPodsの依存関係がない場合。<br/>

   [最適な統合方法を選択する](multiplatform-ios-integration-overview.md)
</tldr>

Kotlin MultiplatformプロジェクトとiOSプロジェクト間でコードを共有し、両方を同時に開発したい場合は、特別なスクリプトを使用して直接統合をセットアップできます。

このスクリプトは、Xcode内でKotlinフレームワークをiOSプロジェクトに接続するプロセスを自動化します。

![直接統合の図](direct-integration-scheme.svg){width=700}

このスクリプトは、Xcode環境向けに特別に設計された `embedAndSignAppleFrameworkForXcode` Gradleタスクを使用します。
セットアップ中に、このタスクをiOSアプリビルドのRun Scriptフェーズに追加します。これにより、iOSアプリのビルドが実行される前にKotlin成果物がビルドされ、派生データ（Derived Data）に含まれるようになります。

一般的に、このスクリプトは以下の処理を行います。

* コンパイルされたKotlinフレームワークを、iOSプロジェクト構造内の正しいディレクトリにコピーする。
* 埋め込まれたフレームワークのコード署名プロセスを処理する。
* Kotlinフレームワークのコード変更がXcode内のiOSアプリに反映されるようにする。

## セットアップ方法 {id="how-to-set-up"}

現在Kotlinフレームワークの接続にCocoaPodsプラグインを使用している場合は、まず移行を行ってください。
プロジェクトにCocoaPodsの依存関係がない場合は、[このステップをスキップ](#connect-the-framework-to-your-project)してください。

### CocoaPodsプラグインからの移行 {id="migrate-from-the-cocoapods-plugin"}

CocoaPodsプラグインから移行するには:

1. Xcodeで、**Product** | **Clean Build Folder** を選択するか、<shortcut>Cmd + Shift + K</shortcut> ショートカットを使用してビルドディレクトリをクリーンします。
2. Podfileのあるディレクトリで、次のコマンドを実行します。

    ```none
   pod deintegrate
   ```

3. `build.gradle(.kts)` ファイルから `cocoapods {}` ブロックを削除します。
4. `.podspec` ファイルとPodfileを削除します。

### フレームワークをプロジェクトに接続する {id="connect-the-framework-to-your-project"}

マルチプラットフォームプロジェクトから生成されたKotlinフレームワークをXcodeプロジェクトに接続するには:

1. `embedAndSignAppleFrameworkForXcode` タスクは、`binaries.framework` 設定オプションが宣言されている場合にのみ登録されます。Kotlin Multiplatformプロジェクトの `build.gradle.kts` ファイルでiOSターゲットの宣言を確認してください。
2. Xcodeで、プロジェクト名をダブルクリックしてiOSプロジェクトの設定を開きます。
3. 左側の **Targets** セクションでターゲットを選択し、**Build Phases** タブに移動します。
4. **+** をクリックし、**New Run Script Phase** を選択します。

   ![Run Scriptフェーズの追加](xcode-run-script-phase-1.png){width=700}

5. 次のスクリプトを調整し、新しいフェーズのスクリプトテキストフィールドに貼り付けます。

   ```bash
   if [ "YES" = "$OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED" ]; then
       echo "Skipping Gradle build task invocation due to OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED environment variable set to \"YES\""
       exit 0
   fi
   cd "<Path to the root of the multiplatform project>"
   ./gradlew :<Shared module name>:embedAndSignAppleFrameworkForXcode
   ```

   * `cd` コマンドには、Kotlin Multiplatformプロジェクトのルートへのパスを指定します（例: `$SRCROOT/..`）。
   * `./gradlew` コマンドには、共有モジュールの名前を指定します（例: `:shared` や `:sharedUI`）。

     共有コードが他のリポジトリからライブラリとして公開されている場合、これはiOSアプリのリポジトリに保存されたアンブレラモジュール（umbrella module）にすることも可能です。[iOSアプリ向けのアンブレラモジュールの配置](multiplatform-ios-umbrella-module-placement.md)を参照してください。
   
   iOSの実行構成（Run Configuration）を開始すると、IntelliJ IDEAおよびAndroid StudioはXcodeのビルドを開始する前にKotlinフレームワークの依存関係をビルドし、環境変数 `OVERRIDE_KOTLIN_BUILD_IDE_SUPPORTED` を "YES" に設定します。
   提供されたシェルスクリプトはこの変数をチェックし、XcodeからKotlinフレームワークが二重にビルドされるのを防ぎます。
     
   > これをサポートしていないプロジェクトでiOSの実行構成を起動すると、IDEはビルドガードをセットアップするための修正を提案します。
   >
   {style="note"}

6. **Based on dependency analysis** オプションを無効にします。

   ![スクリプトの追加](xcode-run-script-phase-2.png){width=700}

   これにより、Xcodeはビルドごとにスクリプトを確実に実行し、出力の依存関係の欠落に関する警告を毎回出さないようになります。

7. **Run Script** フェーズを上にドラッグし、**Compile Sources** フェーズの前に配置します。

   ![Run Scriptフェーズのドラッグ](xcode-run-script-phase-3.png){width=700}

8. **Build Settings** タブで、**Build Options** の下にある **User Script Sandboxing** オプションを無効にします。

   ![User Script Sandboxing](disable-sandboxing-in-xcode-project-settings.png){width=700}

   > 最初にサンドボックス化を無効にせずにiOSプロジェクトをビルドした場合、Gradleデーモンの再起動が必要になる場合があります。サンドボックス化された可能性のあるGradleデーモンプロセスを停止してください。
   > ```shell
   > ./gradlew --stop
   > ```
   >
   {style="tip"}

9. Xcodeでプロジェクトをビルドします。すべてが正しく設定されていれば、プロジェクトは正常にビルドされます。

> デフォルトの `Debug` や `Release` とは異なるカスタムビルド構成を使用している場合は、**Build Settings** タブの **User-Defined** に `KOTLIN_FRAMEWORK_BUILD_TYPE` 設定を追加し、それを `Debug` または `Release` に設定してください。
>
{style="note"}

## 次のステップ {id="what-s-next"}

Swift Package Managerを使用する場合も、ローカル統合を活用できます。[ローカルパッケージ内のKotlinフレームワークへの依存関係を追加する方法](multiplatform-spm-local-integration.md)をご覧ください。