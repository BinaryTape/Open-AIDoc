[//]: # (title: マルチプラットフォームリソースのセットアップと設定)
<web-summary>Compose Multiplatform リソースを使用するための Compose Multiplatform プロジェクトのセットアップ方法について説明します。</web-summary>

<show-structure depth="3"/>

マルチプラットフォームリソースを使用するためにプロジェクトを適切に設定する手順は以下の通りです。

1. ライブラリの依存関係を追加します。
2. リソースの種類ごとに必要なディレクトリを作成します。
3. 修飾子付きリソース（例えば、ダーク UI テーマ用の異なる画像やローカライズされた文字列など）用の追加ディレクトリを作成します。

## ビルドスクリプトとディレクトリのセットアップ {id="build-script-and-directory-setup"}

マルチプラットフォームプロジェクトでリソースにアクセスするには、ライブラリの依存関係を追加し、プロジェクトディレクトリ内のファイルを整理します。

1. リソースを配置するモジュール（例: `shared`）の `build.gradle.kts` ファイルで、`commonMain` ソースセットに依存関係を追加します。

   ```kotlin
   kotlin {
       //...
       sourceSets {
           commonMain.dependencies {
               implementation("org.jetbrains.compose.components:components-resources:%org.jetbrains.compose%")
           }
       }
   }
   ```

2. リソースを追加するソースセットディレクトリ（この例では `commonMain`）内に、新しく `composeResources` ディレクトリを作成します。

   ![Compose リソースのプロジェクト構造](compose-resources-structure.png){width=250}

3. 以下のルールに従って `composeResources` ディレクトリ構造を整理します。

   * 画像は `drawable` ディレクトリに配置する必要があります。
     Compose Multiplatform は、ラスター画像（JPEG、PNG、BMP、WebP）、ベクター Android XML 画像（Android リソースへの参照を含まないもの）、および Android 以外の全プラットフォームにおける SVG 画像をサポートしています。
     
     SVG 画像は、Android 用にコンパイルされないソースセットの `drawable` ディレクトリに配置してください。
     SVG 画像を `commonMain` に配置した場合、プロジェクトのビルドは成功しますが、Android 上での実行時にアプリがクラッシュします。
   * フォントは `font` ディレクトリに配置する必要があります。
   * 文字列は `values` ディレクトリに配置する必要があります。
   * その他のファイルは `files` ディレクトリ内に配置し、必要に応じて任意のフォルダ階層を作成できます。

### カスタムリソースディレクトリ {id="custom-resource-directories"}

`build.gradle.kts` ファイルの `compose.resources {}` ブロック内で、各ソースセットに対してカスタムリソースディレクトリを指定できます。
カスタムディレクトリは、そのソースセットのデフォルトの `composeResources` ディレクトリを置き換えます。

カスタムディレクトリは、デフォルトの `composeResources` と同じファイル構造に従う必要があります（画像用の `drawable` サブディレクトリ、フォント用の `font` サブディレクトリなど）。

カスタムリソースディレクトリを指定するには、特定のプロジェクトフォルダを指定します。

```kotlin
compose.resources {
    customDirectory(
        sourceSetName = "jvmMain",
        directoryProvider = provider { layout.projectDirectory.dir("desktopResources") }
    )
}
```

Gradle タスクによって生成（ファイルがダウンロードされるなど）されたフォルダを設定することもできます。
このタスクは、ソースセットのリソースが処理される前に自動的に実行されます。

```kotlin
abstract class DownloadRemoteFiles : DefaultTask() {

    @get:OutputDirectory
    abstract val outputDir: DirectoryProperty

    @TaskAction
    fun run() { /* outputDir にファイルをダウンロードするコード */ }
}

compose.resources {
    customDirectory(
        sourceSetName = "iosMain",
        directoryProvider = tasks.register<DownloadRemoteFiles>("downloadedRemoteFiles") {
            outputDir.set(layout.buildDirectory.dir("downloadedRemoteFiles"))
        }.flatMap { it.outputDir }
    )
}
```
{initial-collapse-state="collapsed" collapsible="true"  collapsed-title="directoryProvider = tasks.register<DownloadRemoteFiles>"}

リソースへのアクセスをカスタマイズする方法について、詳細は[アクセスと使用方法](compose-multiplatform-resources-usage.md#customizing-accessor-class-generation)を参照してください。

### Android ライブラリターゲットにおけるリソース {id="resources-in-an-android-library-target"}

Android ライブラリターゲットにマルチプラットフォームリソースを含めるには、`kotlin.android {}` ブロックで Android リソースを有効にします。

```kotlin
kotlin {
    android {
        androidResources.enable = true
    }
}
```

`Res` クラスとリソースアクセサはこの設定に関係なく生成され、プロジェクトはこれがなくてもコンパイルされます。
ただし、このオプションが無効になっている場合、リソースは Android アーティファクトにパッケージ化されず、実行時にリソースにアクセスすると `MissingResourceException` がスローされます。

## カスタム Web リソースパス {id="custom-web-resource-paths"}

`configureWebResources()` 関数を使用して、Web リソースへのカスタムパスを設定できます。
これは `org.jetbrains.compose.resources` パッケージのランタイム Kotlin 関数です。
Web アプリケーションの `main()` 関数内で、最初のコンポジション（composition）の前に呼び出してください。

```kotlin
// リソースをアプリケーション固有のパスにマッピング
configureWebResources {
    resourcePathMapping { path -> "/myApp/resources/$path" }
}

// リソースを外部 CDN にマッピング
configureWebResources {
    resourcePathMapping { path -> "https://mycdn.com/myApp/res/$path" }
}
```

`resourcePathMapping` ラムダは、リソースの完全な内部パス（例: `composeResources/<Res クラスのパッケージ>/files/myDir/someFile.bin`）を受け取り、リソースをロードするためのパスまたは URL を返します。
デフォルトのマッピングは `path -> "./$path"` です。

ブラウザは、HTML 内のリンクをたどるのと同じ方法で、返されたパスからリソースをロードします。

* `/` で始まるパスは、ドメインのルートから解決されます。
* 絶対 URL（`http://` または `https://` で始まるもの）はそのまま使用されます。
  外部ドメインや CDN でホストされているリソースに使用してください。
* その他の値（例: `./my-resources/`）は、現在のページのディレクトリからの相対パスとして解決されます。

> `configureWebResources()` はすべてのモジュールのリソースにマッピングを適用し、呼び出されるたびに以前のマッピングが置き換えられます。
> デフォルトの動作に戻すには、明示的に設定してください: `configureWebResources { resourcePathMapping { path -> "./$path" } }`
> 
{style="note"}

## 修飾子 {id="qualifiers"}

ロケール、画面密度、インターフェーステーマなどの環境に応じて、同じリソースを異なる形で提示する必要がある場合があります。
そのため、ライブラリには特別な修飾子（qualifier）が用意されています。

> リソース関連の設定の処理方法については、[ローカルリソース環境の管理](compose-resource-environment.md)チュートリアルを参照してください。
>
{style="tip"}

`files` ディレクトリ内の生のファイルを除くすべてのリソースタイプが修飾子をサポートしています。
ハイフンを使用してディレクトリ名に修飾子を追加します。

![マルチプラットフォームリソースの修飾子](compose-resources-qualifiers.png){width=250}

ライブラリは、優先順位の高い順に以下の修飾子をサポートしています: [言語](#language-and-regional-qualifiers)（地域および表記体系を含む）、[テーマ](#theme-qualifier)、および[密度](#density-qualifier)。

異なる種類の修飾子を組み合わせて適用できます。
例えば、`drawable-en-rUS-mdpi-dark` は、ダークテーマの 160 DPI 画面に適した、米国地域の英語用画像です。

コードから要求された修飾子に一致するリソースを検索する際、Compose Multiplatform は以下のルールを使用します。
* 要求された言語またはテーマに一致するリソースがない場合、代わりにデフォルトのリソース（修飾子なし）が使用されます。
  複数の表記体系を持つ言語については、[複数の表記体系を持つ言語のフォールバック](#fallback-for-languages-with-multiple-scripts)を参照してください。
* 要求された密度に一致するリソースがない場合、Compose Multiplatform は[最も近い密度値を持つリソース](#density-qualifier)を探します。
  指定された密度を持つリソースがない場合、Compose はデフォルトのリソースを使用します。
* 修飾子の優先順位に従って、リソースが1つだけ残るまで絞り込まれます。

  例えば、要求された言語に一致するリソースが1つしかない場合、テーマや密度の修飾子が一致していなくても、そのリソースが使用されます。
  プロジェクトに `drawable` ディレクトリと `drawable-en-rUS-mdpi-dark` ディレクトリしか含まれていない場合、米国の英語ロケールでライトテーマのデバイスは、`drawable-en-rUS-mdpi-dark` から画像を取得します。

### 言語および地域修飾子 {id="language-and-regional-qualifiers"}

言語修飾子と地域修飾子は組み合わせることができます。

* 言語は、2文字（ISO 639-1）または3文字（ISO 639-2）の[言語コード](https://www.loc.gov/standards/iso639-2/php/code_list.php)によって定義されます。
* 言語コードに2文字の [ISO 3166-1-alpha-2](https://en.wikipedia.org/wiki/ISO_3166-1_alpha-2) 地域コードを追加できます。
  地域コードには小文字の `r` プレフィックスを付ける必要があります（例: `drawable-es-rMX`）。
* 修飾子はプラットフォームが報告する言語コードと一致する必要があり、プラットフォームは通常2文字のコードを報告します。
  同じ言語の2文字コードと3文字コードは関連付けられていません。例えば、メキシコ・スペイン語に設定されたデバイスは `es-MX` を報告するため、そのデバイスでは `drawable-spa-rMX` 内のリソースが選択されることはありません。
* 言語コードと地域コードは大文字と小文字を区別します。

表記体系（スクリプト）またはその他の [BCP 47](https://www.rfc-editor.org/info/bcp47) サブタグを指定するには、`b+` プレフィックスを使用し、その後に続くサブタグのハイフン（`-`）をすべて `+` 記号に置き換えます（例: `values-b+zh+Hans` および `values-b+zh+Hant`）。

3桁の数値地域コードにも同じ構文を使用します（例: ラテンアメリカ・スペイン語の場合は `values-b+es+419`）。
`values-es-r419` のような `r` プレフィックス形式は正しく解決されません。

> 地域固有の形式の取り扱いについて、詳細は[ローカリゼーション](compose-regional-format.md)を参照してください。
>
{style="tip"}

#### 複数の表記体系を持つ言語のフォールバック {id="fallback-for-languages-with-multiple-scripts"}

プラットフォームは、`zh-Hans` や `zh-Hant` の代わりに、`zh` や `zh-CN` のように表記体系を含まないロケールを報告することがよくあります。
これは Android、デスクトップ、Web で発生します。
特にブラウザでは、通常中国語のロケールが `zh-CN` または `zh-TW` として報告されます。

`values-b+zh+Hans` のような表記体系修飾子を持つディレクトリは、同じ言語に対する表記体系のないリクエストに一致します。
結果は、その言語に表記体系固有のディレクトリがいくつあるかによって異なります。

* 1つしかない場合（例: `values-b+zh+Hans`）、`zh` などの表記体系のないリクエストに対してそれが使用されます。
* 複数ある場合（例: `values-b+zh+Hans` と `values-b+zh+Hant`）、両方が `zh` に一致するため、ライブラリはどちらか一方を選択できません。
  この場合、デフォルトのリソース（修飾子なし）は使用されません。
  代わりに、アプリは `Resource with ID='...' has more than one file` というメッセージとともに `IllegalStateException` をスローします。

例外を回避するには、表記体系固有のディレクトリが複数ある言語ごとに、表記体系のないディレクトリを追加してください。
そうすることで、`zh` や `zh-CN` などの表記体系のないリクエストはこのディレクトリを使用し、`zh-Hans` などの表記体系付きリクエストは表記体系固有のディレクトリを使用するようになります。

```
commonMain/composeResources/
├── values/                 # デフォルトリソース
├── values-zh/              # 表記体系なしの `zh` 用リソース
├── values-b+zh+Hans/
└── values-b+zh+Hant/
```

### テーマ修飾子 {id="theme-qualifier"}

`light` または `dark` 修飾子を追加できます。
Compose Multiplatform は、現在のシステムテーマに応じて必要なリソースを選択します。

### 密度修飾子 {id="density-qualifier"}

以下の密度修飾子を使用できます。

* `ldpi` – 120 DPI、0.75倍密度
* `mdpi` – 160 DPI、1倍密度
* `hdpi` – 240 DPI、1.5倍密度
* `xhdpi` – 320 DPI、2倍密度
* `xxhdpi` – 480 DPI、3倍密度
* `xxxhdpi` – 640 DPI、4倍密度

リソースは、システムで定義されている画面密度に応じて選択されます。

特定の密度用のリソースがない場合、ライブラリはまず最も近い高密度を探し、次に最も近い低密度を探し、それでも見つからない場合にのみデフォルトのリソース（修飾子なし）を使用します。
例えば、`drawable`、`drawable-mdpi`、`drawable-xxhdpi` ディレクトリのみが存在する 1.5倍密度の画面では、Compose は `drawable-xxhdpi` ディレクトリの画像を使用します。

## 公開 (Publication) {id="publication"}

Compose Multiplatform 1.6.10 以降、必要なすべてのリソースが公開用 Maven アーティファクトに含まれるようになりました。

この機能を有効にするには、プロジェクトで Kotlin 2.0.0 以降および Gradle 7.6 以降を使用する必要があります。

## 次のステップ {id="what-s-next"}

* 設定したリソースにアクセスする方法や、デフォルトで生成されるアクセサをカスタマイズする方法については、[アプリでのマルチプラットフォームリソースの使用](compose-multiplatform-resources-usage.md)ページを参照してください。
* iOS、Android、およびデスクトップをターゲットとする Compose Multiplatform プロジェクトでリソースを処理する方法を示す、公式の[デモプロジェクト](https://github.com/JetBrains/compose-multiplatform/tree/master/components/resources/demo)をご確認ください。