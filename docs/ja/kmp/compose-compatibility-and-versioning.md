[//]: # (title: 互換性とバージョン)

Compose Multiplatformのリリースは、KotlinやJetpack Composeのリリースとは別に行われます。このページには、Compose Multiplatformのリリース、Composeのリリースサイクル、およびコンポーネントの互換性に関する情報が記載されています。
サポートされているIDEバージョンの詳細については、[推奨されるIDEとコードエディタ](recommended-ides.md)を参照してください。

Compose MultiplatformはKotlin Multiplatform上に構築されているため、[Kotlin Multiplatformの互換性ガイド](multiplatform-compatibility-guide.md)に記載されているKotlin Multiplatform Gradleプラグイン、Gradle、Android Gradle Plugin、Xcodeとのバージョン互換性の影響も受けます。

## サポートされているプラットフォーム {id="supported-platforms"}

Compose Multiplatform %org.jetbrains.compose% は以下のプラットフォームをサポートしています：

| プラットフォーム | 最小バージョン |
|----------|------------------------------------------------------------------------------------------------------|
| Android  | Android 5.0 (API level 21)                                                                           |
| iOS      | iOS 14                                                                                               |
| macOS    | macOS 13 arm64                                                                                       |
| Windows  | Windows 10 (x86-64, arm64)                                                                           |
| Linux    | Ubuntu 20.04 (x86-64, arm64)                                                                         |
| Web      | [WasmGCをサポート](https://kotlinlang.org/docs/wasm-configuration.html#browser-versions)するブラウザ |

> すべてのCompose Multiplatformリリースは、64ビットプラットフォームのみをサポートしています。
> 
{style="note"}

## Kotlinとの互換性 {id="kotlin-compatibility"}

最新のCompose Multiplatformは、常に最新バージョンのKotlinと互換性があります。
手動でバージョンを揃える必要はありません。
なお、いずれかの製品のEAPバージョンを使用する場合は、依然として不安定である可能性がある点に注意してください。

Compose Multiplatformでは、Compose Compiler GradleプラグインがKotlin Multiplatformプラグインと同じバージョンで適用されている必要があります。
詳細については、[Compose Multiplatformプロジェクトの移行](compose-compiler.md#migrating-a-compose-multiplatform-project)を参照してください。

Compose Multiplatform 1.8.0以降、このUIフレームワークはK2コンパイラへと完全に移行しました。
最新のCompose Multiplatformリリースを使用するには、以下を行ってください：

 * プロジェクトで少なくともKotlin 2.1.0を使用する
 * 少なくともKotlin 2.1.0に対してコンパイルされている場合にのみ、Compose Multiplatformベースのライブラリに依存する
 * iOSやWebなど、急速に進化しているプラットフォームをターゲットとするプロジェクトでは、Kotlin **2.2.20**にアップグレードする
 
すべての依存関係が更新されるまでの後方互換性の問題に対する回避策として、Gradleビルドファイルで[`disableNativeCache`](multiplatform-dsl-reference.md#binaries) DSLを使用してGradleキャッシュを無効化できます。
これにより、古いライブラリとの互換性は確保されますが、コンパイル時間が増加します。

## デスクトップ向けCompose Multiplatformリリースの制限事項 {id="limitations-of-compose-multiplatform-for-desktop-releases"}

[Skia](https://skia.org/)バインディングで使用されているメモリ管理スキームのため、デスクトップ向けCompose MultiplatformではJDK 11以降のみがサポートされています。

また、以下の制限もあります：
* [`jpackage`](https://docs.oracle.com/en/java/javase/17/docs/specs/man/jpackage.html)の制限により、ネイティブディストリビューションのパッケージングにはJDK 17以降のみがサポートされています。
* macOSでキーボードレイアウトを切り替える際に、OpenJDK 11.0.12で既知の[問題](https://github.com/JetBrains/compose-multiplatform/issues/940)があります。この問題はOpenJDK 11.0.15では再現しません。

## Jetpack ComposeとCompose Multiplatformのリリースサイクル {id="jetpack-compose-and-compose-multiplatform-release-cycles"}

Compose Multiplatformは、Googleによって開発されたAndroid向けのフレームワークである[Jetpack Compose](https://developer.android.com/jetpack/compose)と多くのコードを共有しています。共通コードが適切にテストされ安定化するように、Compose MultiplatformのリリースサイクルはJetpack Composeのリリースサイクルに合わせて調整されています。

Jetpack Composeの新しいバージョンがリリースされると、JetBrainsは以下を行います：

1. そのリリースコミットを次の[Compose Multiplatform](https://github.com/JetBrains/androidx)バージョンのベースとして使用する。
2. 新しいプラットフォーム機能のサポートを追加する。
3. すべてのプラットフォームを安定化させる。
4. Compose Multiplatformの新しいバージョンをリリースする。

Compose MultiplatformのリリースとJetpack Composeのリリースの間の期間は、通常1〜3か月です。

### Compose Multiplatformの開発バージョン {id="development-versions-of-compose-multiplatform"}

Compose Multiplatformコンパイラプラグインの開発バージョン（例えば、`1.8.2+dev2544`）は、正式リリース間のアップデートをテストするために、決まったスケジュールなしでビルドされます。

これらのビルドは[Maven Central](https://central.sonatype.com/)では利用できません。
これらにアクセスするには、リポジトリのリストに以下の行を追加してください：

```kotlin
maven("https://redirector.kotlinlang.org/maven/compose-dev")
```

### 使用されるJetpack Composeアーティファクト {id="jetpack-compose-artifacts-used"}

Android向けにアプリケーションをビルドする際、Compose MultiplatformはGoogleによって公開されたアーティファクトを使用します。

以下の表は、Compose Multiplatformの各バージョンで使用されているJetpack Composeアーティファクトのバージョンをまとめたものです：

| Compose Multiplatformのバージョン | Jetpack Composeのバージョン |
|-----------------------------------------------------------------------------------|-------------------------|
| [1.13.0](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.13.0) | 1.13.0                  |
| [1.12.2](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.12.2) | 1.12.1                  |
| [1.11.1](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.11.1) | 1.11.2                  |
| [1.10.3](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.10.3) | 1.10.5                  |
| [1.9.3](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.9.3)   | 1.9.4                   |
| [1.8.2](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.8.2)   | 1.8.2                   |
| [1.7.3](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.7.3)   | 1.7.6                   |
| [1.7.1](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.7.1)   | 1.7.5                   |
| [1.7.0](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.7.0)   | 1.7.1                   |
| [1.6.11](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.6.11) | 1.6.7                   |
| [1.6.10](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.6.10) | 1.6.7                   |
| [1.6.2](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.6.2)   | 1.6.4                   |   
| [1.6.1](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.6.1)   | 1.6.3                   |
| [1.6.0](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.6.0)   | 1.6.1                   |
| [1.5.12](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.5.12) | 1.5.4                   |
| [1.5.11](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.5.11) | 1.5.4                   |
| [1.5.10](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.5.10) | 1.5.4                   |
| [1.5.1](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.5.1)   | 1.5.0                   |
| [1.5.0](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.5.0)   | 1.5.0                   |
| [1.4.3](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.4.3)   | 1.4.3                   |
| [1.4.1](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.4.1)   | 1.4.3                   |
| [1.4.0](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.4.0)   | 1.4.0                   |
| [1.3.1](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.3.1)   | 1.3.3                   |
| [1.3.0](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.3.0)   | 1.3.3                   |
| [1.2.1](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.2.1)   | 1.2.1                   |
| [1.2.0](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.2.0)   | 1.2.1                   |
| [1.1.1](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.1.1)   | 1.1.0                   |
| [1.1.0](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.1.0)   | 1.1.0                   |
| [1.0.1](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.0.1)   | 1.1.0-beta02            |
| [1.0.0](https://github.com/JetBrains/compose-multiplatform/releases/tag/v1.0.0)   | 1.1.0-beta02            |