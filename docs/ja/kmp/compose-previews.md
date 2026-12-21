[//]: # (title: Compose UI プレビュー)

コンポーザブルに `@Preview` アノテーションを付加することで、エミュレーターを実行しなくても IDE（IntelliJ IDEA および Android Studio）上でレンダリングされた UI を確認できます。

![IDE でコンポーザブルをプレビュー](compose-preview-split.png){width=700 style="block"}

[コアの Jetpack Compose の `@Preview` アノテーション](https://developer.android.com/develop/ui/compose/tooling/previews)を使用すると、さまざまな構成のテストデータで個々のコンポーネントを視覚化できます。
さらに、[Compose Hot Reload](compose-hot-reload.md) を使用して、デスクトップ JVM ターゲットで実行中のライブアプリケーションにコードの変更を即座に反映させることもできます。

> Kotlin Multiplatform プロジェクトの共通コードで Compose プレビューを有効にするには、プレビューが Android ライブラリに依存しているため、Android ターゲットが必要です。
> 
{style="note"}

Compose Multiplatform 1.10.0 以降、オリジナルの AndroidX `@Preview` アノテーションがマルチプラットフォーム対応になりました。
これにより、以前のバージョンにあった[限定的な実装](#deprecated-annotation)が置き換えられます。

このページでは、以下について説明します：

* さまざまなプロジェクト構成の共通コードで[プレビューを有効にする方法](#preview-setup)
* 追加のパラメータを使用して[プレビューを使用およびカスタマイズする方法](#use-previews)
* Compose Multiplatform、AGP、アノテーションの[サポートされている組み合わせの概要](#alternative-configurations)

## プレビューのセットアップ {id="preview-setup"}

### 新規プロジェクト {id="new-project"}

ゼロから開始する場合は、プレビューサポートがあらかじめ構成されている IDE ウィザードを使用して新規プロジェクトを作成します：

1. IntelliJ IDEA と Android Studio の両方で利用可能な [Kotlin Multiplatform IDE プラグイン](https://plugins.jetbrains.com/plugin/14936-kotlin-multiplatform)をインストールします。
2. Kotlin Multiplatform クイックスタートガイドの[プロジェクトの作成セクション](quickstart.md#create-a-project)の手順に従います。

ウィザードで作成された新規プロジェクトには、`@Preview` アノテーションが付加された `App()` 関数が含まれています：

![IDE でコンポーザブルをプレビュー](compose-preview-split-wizard.png){width=700 style="block"}

### 既存のプロジェクト {id="existing-project"}

既存のプロジェクトでプレビューサポートを有効にするには：

> このセットアップは、プロジェクトが以下のように構成されていることを前提としています：
> * Compose Multiplatform 1.10 以降。
> * AGP 9.0 以降で構成された Android。
> 
> これら以外の構成については、[専用のセクション](#alternative-configurations)で説明しています。
>
{style="quote"}

1. 共有 UI を含む KMP モジュールの `build.gradle.kts` ファイルに必要な依存関係を追加します：
   * `commonMain` ソースセット用のアノテーション依存関係：

     ```kotlin
     kotlin {
         sourceSets {
             commonMain.dependencies {
                 implementation("org.jetbrains.compose.ui:ui-tooling-preview:%org.jetbrains.compose%")
             }
         }
     }
     ```

   * Android ランタイムクラスパス上のツール依存関係。トップレベルの `dependencies {}` ブロックで依存関係を宣言します：

     ```kotlin
     dependencies {
         androidRuntimeClasspath("org.jetbrains.compose.ui:ui-tooling:%org.jetbrains.compose%")
     }
     ```

2. コンポーザブルに `@Preview` アノテーションを追加します：

   ```kotlin
   import androidx.compose.foundation.layout.Box
   import androidx.compose.material3.Text
   import androidx.compose.runtime.Composable
   import androidx.compose.ui.tooling.preview.Preview
   
   @Preview(widthDp = 50, heightDp = 50)
   @Composable
   fun SquareComposablePreview() {
       Box {
           Text("Hello World")
       }
   }
   ```

プレビューを表示するには、エディターを **Split**（分割）モードまたは **Design**（デザイン）モードに切り替えます：

![IDE でコンポーザブルをプレビュー](compose-preview-split-existing-project.png){width=700 style="block"}

プレビューが空の場合は、プロジェクトをビルドするか、Gradle ファイルと同期してください。

## プレビューの使用 {id="use-previews"}

Compose Multiplatform は、Android ツールが提供するすべてのプレビュー機能をサポートしています。
プレビューをインタラクティブに操作したり、プレビューを画像としてコピーしたり、異なるパラメータで同じ `@Preview` コンポーザブルの複数のバージョンを表示したりできます。

利用可能な機能の詳細については、[プレビューに関する Android ガイド](https://developer.android.com/develop/ui/compose/tooling/previews)を参照してください。

<video src="compose_preview_interactive_mode.mp4" alt="Interactive mode" width="350" preview-src="compose_preview_interactive_mode.png"/>

追加のパラメータを構成することで、デザイン時のプレビューで `@Composable` 関数がどのようにレンダリングされるかを制御できます。
`androidx.compose.ui.tooling.preview.Preview` アノテーションは、共通コードでも Android と同じパラメータをサポートしています。たとえば以下のようなものがあります：

* `name`: プレビューの表示名。
* `group`: プレビューのグループ名。関連するプレビューの論理的な整理と選択的な表示を可能にします。
* `widthDp`: [dp](https://developer.android.com/reference/kotlin/androidx/compose/ui/unit/Dp) 単位の最大幅。
* `heightDp`: dp 単位の最大高さ。
* `locale`: アプリケーションの現在のロケール。
* `fontScale`: 基本の密度スケーリングに対するフォントの倍率。
* `showBackground`: プレビューにデフォルトの背景色を適用するかどうかを決定するフラグ。

> 利用可能なパラメータの完全なリストは、[Android ドキュメント](https://developer.android.com/develop/ui/compose/tooling/previews#preview-parameters)に記載されています。
> 
{style="tip"}

`androidx.compose.ui.tooling.preview` パッケージは、共通コードで他のプレビューツールも提供しています：
* マルチプレビューアノテーション: `@PreviewLightDark`、`@PreviewScreenSizes`、`@PreviewFontScale`。
* プレビューにサンプルデータを渡すための `PreviewParameterProvider` を伴う `@PreviewParameter` アノテーション。

## 代替構成 {id="alternative-configurations"}

Compose Multiplatform および Android Gradle Plugin の古いバージョンでもプレビューを有効にできます：

* Compose Multiplatform 1.10 以降（[非推奨の `@Preview` アノテーション](#deprecated-annotation)を使用）および AGP 9.0 以降で構成された Android。
* Compose Multiplatform 1.10 以降（新しいアノテーションまたは[非推奨の `@Preview` アノテーション](#deprecated-annotation)を使用）および AGP 8.x で構成された Android。
* Compose Multiplatform 1.9（[非推奨の `@Preview` アノテーション](#deprecated-annotation)を使用）および AGP 8.x で構成された Android。

AGP 8.x を使用している場合は、`androidRuntimeClasspath` の代わりに `debugImplementation` を使用して[ツールの依存関係を宣言](#existing-project)してください。

### 非推奨のアノテーション（Compose Multiplatform 1.10.0 より前の場合） {id="deprecated-annotation"}

`org.jetbrains.compose.ui.tooling.preview.Preview` は、Android 専用のエクスペリエンスをエミュレートする `@Preview` アノテーションの最初のマルチプラットフォーム実装です。
サポートされるパラメータの数は限られていますが、基本的なプレビュー機能を提供します。
共有コードで使用するには、[`commonMain` ソースセットにランタイムの依存関係を追加](#existing-project)します：

```kotlin
kotlin {
    sourceSets {
        commonMain.dependencies {
            implementation("org.jetbrains.compose.components:components-ui-tooling-preview:<your-CMP-version>")
        }
    }
}
```

このアノテーションは Compose Multiplatform 1.10 以降非推奨となっています。使用するたびにコンパイラが警告を出力します。

## 次のステップ {id="what-s-next"}

* [Compose Hot Reload](compose-hot-reload.md) を使用して、実行中のデスクトップアプリでコードの変更を確認する。
* [Compose Multiplatform UI をテストする](compose-test.md)方法を学ぶ。
* [Compose Multiplatform と Jetpack Compose の関係](compose-multiplatform-and-jetpack-compose.md)について学ぶ。
* [プロジェクトを AGP 9.0 に移行する](multiplatform-project-agp-9-migration.md)方法を学ぶ。
* [プレビューに関する Android ガイド](https://developer.android.com/develop/ui/compose/tooling/previews)を確認する。