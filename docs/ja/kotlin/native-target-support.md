[//]: # (title: Kotlin/Native でサポートされているターゲットとホスト)

このドキュメントでは、Kotlin/Native コンパイラでサポートされているターゲットとホストについて説明します。

> サポートされるターゲットやホストのリスト、Tier の数、およびそれらの機能は、今後の状況に応じて調整される可能性があります。
>
{style="tip"}

## ターゲット Tier {id="target-tiers"}

Kotlin/Native コンパイラはさまざまなターゲットをサポートしていますが、そのサポートレベルはターゲットによって異なります。
これらのレベルを明確にするため、コンパイラによるサポート状況に応じてターゲットをいくつかの Tier（階層）に分類しています。

各 Tier の表には以下の列があります。

* **Gradle ターゲット名**: Kotlin Multiplatform Gradle プラグインでターゲットを有効にするために使用される[ターゲット名](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#targets)。
* **ターゲットトリプル**: [コンパイラで一般的に使用される](https://clang.llvm.org/docs/CrossCompilation.html#target-triple) `<architecture>-<vendor>-<system>-<abi>` 構造に準拠したターゲット名。
* **テストの実行**: Gradle や IDE でそのまま特別な設定なしにテストを実行できるかどうかを示します（ターゲット自体のために実行される CI テストとは異なります）。
  
  これは、特定のターゲットに対するネイティブホスト上でのみ利用可能です。例えば、`macosArm64` および `iosArm64` のテストは、macOS ARM64 ホスト上でのみ実行できます。

### Tier 1 {id="tier-1"}

* このターゲットは、コンパイルおよび実行が可能であることが CI で定期的にテストされています。
* ソースおよび[コンパイラリリース間のバイナリ互換性](https://youtrack.jetbrains.com/issue/KT-42293)が提供されます。

| Gradle ターゲット名      | ターゲットトリプル                 | テストの実行 | 説明                                                   |
|-------------------------|-------------------------------|---------------|---------------------------------------------------------------|
| Apple macOS ホストのみ: |                               |               |                                                               |
| `macosArm64`            | `aarch64-apple-macos`         | ✅            | Apple Silicon プラットフォーム上の Apple macOS 12.0 以降         |
| `iosSimulatorArm64`     | `aarch64-apple-ios-simulator` | ✅            | Apple Silicon プラットフォーム上の Apple iOS シミュレーター 15.0 以降 |
| `iosArm64`              | `aarch64-apple-ios`           |               | ARM64 プラットフォーム上の Apple iOS および iPadOS 15.0 以降        |

### Tier 2 {id="tier-2"}

* このターゲットはコンパイルが可能であることが CI で定期的にテストされていますが、実行が可能であることについては自動テストされていない場合があります。
* ソースおよび[コンパイラリリース間のバイナリ互換性](https://youtrack.jetbrains.com/issue/KT-42293)を提供できるよう最大限努めています。

| Gradle ターゲット名      | ターゲットトリプル                     | テストの実行 | 説明                                                      |
|-------------------------|-----------------------------------|---------------|------------------------------------------------------------------|
| `linuxX64`              | `x86_64-unknown-linux-gnu`        | ✅            | x86_64 プラットフォーム上の Linux                                        |
| `linuxArm64`            | `aarch64-unknown-linux-gnu`       |               | ARM64 プラットフォーム上の Linux                                         |
| Apple macOS ホストのみ: |                                   |               |                                                                  |
| `watchosSimulatorArm64` | `aarch64-apple-watchos-simulator` | ✅            | Apple Silicon プラットフォーム上の Apple watchOS シミュレーター 8.0 以降 |
| `watchosArm64`          | `arm64_32-apple-watchos`          |               | ILP32 を備えた ARM64 プラットフォーム上の Apple watchOS 8.0 以降        |
| `tvosSimulatorArm64`    | `aarch64-apple-tvos-simulator`    | ✅            | Apple Silicon プラットフォーム上の Apple tvOS シミュレーター 15.0 以降   |
| `tvosArm64`             | `aarch64-apple-tvos`              |               | ARM64 プラットフォーム上の Apple tvOS 15.0 以降                     |

### Tier 3 {id="tier-3"}

* このターゲットは、CI でテストされる保証はありません。
* コンパイラの異なるリリース間でのソースおよびバイナリ互換性は保証できませんが、これらのターゲットに対するそのような変更は非常に稀です。

> Tier 3 のターゲットは活発に開発されておらず、互換性を破る問題（breaking changes）が含まれる可能性があります。
> 注意して使用してください。
> 
{style="warning"}

| Gradle ターゲット名      | ターゲットトリプル                    | テストの実行 | 説明                                                                              |
|-------------------------|----------------------------------|---------------|------------------------------------------------------------------------------------------|
| `mingwX64`              | `x86_64-pc-windows-gnu`          | ✅            | [MinGW](https://www.mingw-w64.org) 互換レイヤーを使用した 64 ビット Windows 10 以降 |
| Apple macOS ホストのみ: |                                  |               |                                                                                          |
| `watchosDeviceArm64`    | `aarch64-apple-watchos`          |               | ARM64 プラットフォーム上の Apple watchOS 8.0 以降                                           |
| `iosX64`                | `x86_64-apple-ios-simulator`     |               | x86-64 プラットフォーム上の Apple iOS シミュレーター 15.0 以降                                   |

### 非推奨のターゲット {id="deprecated-targets"}

以下のターゲットは非推奨となっており、将来的に削除が予定されています。

| ターゲット               | 非推奨の開始バージョン | 説明                                                          |
|----------------------|-------------------|---------------------------------------------------------------|
| `androidNativeArm32` | Kotlin 2.5.0      | ARM32 プラットフォーム上の [Android NDK](https://developer.android.com/ndk)  |
| `androidNativeArm64` | Kotlin 2.5.0      | ARM64 プラットフォーム上の [Android NDK](https://developer.android.com/ndk)  |
| `androidNativeX86`   | Kotlin 2.5.0      | x86 プラットフォーム上の [Android NDK](https://developer.android.com/ndk)    |
| `androidNativeX64`   | Kotlin 2.5.0      | x86_64 プラットフォーム上の [Android NDK](https://developer.android.com/ndk) |
| `watchosArm32`       | Kotlin 2.4.20     | ARM32 プラットフォーム上の Apple watchOS デバイス                             |
| `macosX64`           | Kotlin 2.3.20     | x86_64 プラットフォーム上の Apple macOS                                      |
| `watchosX64`         | Kotlin 2.3.20     | x86_64 プラットフォーム上の Apple watchOS 64 ビットシミュレーター                   |
| `tvosX64`            | Kotlin 2.3.20     | x86_64 プラットフォーム上の Apple tvOS シミュレーター                             |
| `linuxArm32Hfp`      | Kotlin 1.8.20     | ARM32 プラットフォーム上の Linux                                             |

### より低い Apple ターゲットバージョンのサポート {id="supporting-lower-apple-target-versions"}

現在、デフォルトでサポートされる Apple ターゲットの最小バージョンは以下の通りです。

* iOS および tvOS: 15.0
* macOS: 12.0
* watchOS: 8.0

プロジェクトでデフォルトよりも低いバージョンをサポートする必要がある場合は、ビルドファイルで `freeCompilerArgs` オプションを使用します。

```kotlin
kotlin {
    targets.withType<org.jetbrains.kotlin.gradle.plugin.mpp.KotlinNativeTarget>().configureEach {
        binaries.configureEach {
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.ios=14.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.macos=11.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.tvos=14.0"
            freeCompilerArgs += "-Xoverride-konan-properties=minVersion.watchos=7.0"
        }
    }
}
```

### ライブラリ作成者向け {id="for-library-authors"}

ライブラリ作成者に対しては、Kotlin/Native コンパイラ自体が実施している以上のターゲットのテストや、より厳格な保証を提供することは推奨していません。Native ターゲットのサポートを検討する際は、以下のアプローチをとることができます。

* Tier 1、2、および 3 のすべてのターゲットをサポートする。
* すぐにテストの実行をサポートしている Tier 1 および Tier 2 のターゲットを定期的にテストする。

Kotlin チームは、[kotlinx.coroutines](coroutines-guide.md) や [kotlinx.serialization](serialization.md) などの公式 Kotlin ライブラリでこのアプローチを採用しています。

## ホスト {id="hosts"}

Kotlin/Native コンパイラは以下のホストをサポートしています。

| ホスト OS                                            | 最終バイナリのビルド                        | `.klib` アーティファクトの生成                                            |
|----------------------------------------------------|------------------------------------------------|------------------------------------------------------------------------|
| Apple Silicon 搭載 macOS (ARM64)                     | サポートされているすべてのターゲット                           | サポートされているすべてのターゲット                                                   |
| Intel チップ搭載 macOS (x86_64)                      | サポートされているすべてのターゲット                           | サポートされているすべてのターゲット                                                   |
| x86_64 アーキテクチャの Linux                     | Apple ターゲットを除く、サポートされているすべてのターゲット | サポートされているすべてのターゲット（Apple ターゲットは cinterop 依存関係がない場合のみ） |
| x86_64 アーキテクチャの Windows (MinGW ツールチェーン) | Apple ターゲットを除く、サポートされているすべてのターゲット | サポートされているすべてのターゲット（Apple ターゲットは cinterop 依存関係がない場合のみ） |

### 最終バイナリのビルド {id="building-final-binaries"}

最終バイナリを生成する場合、[サポートされているターゲット](#target-tiers)向けのコンパイルは**サポートされているホスト**上でのみ行えます。例えば、FreeBSD 上や ARM64 アーキテクチャで動作している Linux マシン上では実行できません。

また、Linux や Windows 上で Apple ターゲット向けの最終バイナリをビルドすることもできません。

### `.klib` アーティファクトの生成 {id="producing-klib-artifacts"}

一般的に、Kotlin/Native では**サポートされているホスト**であれば、サポートされているターゲット向けの `.klib` アーティファクトを生成できます。

ただし、Linux や Windows 上での Apple ターゲット向けアーティファクトの生成には、依然としていくつかの制限があります。プロジェクトで [cinterop 依存関係](native-c-interop.md)（[CocoaPods](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html) を含む）を使用している場合は、macOS ホストを使用する必要があります。

例えば、x86_64 アーキテクチャで動作している Windows マシン上で `macosArm64` ターゲット用の `.klib` を生成できるのは、cinterop 依存関係が存在しない場合に限られます。

## 次のステップ {id="what-s-next"}

* [ネイティブ最終バイナリのビルド](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)
* [Apple ターゲット向けのコンパイル](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-lib-setup.html#compilation-for-apple-targets)