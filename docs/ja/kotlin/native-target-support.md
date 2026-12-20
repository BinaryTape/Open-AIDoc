[//]: # (title: Kotlin/Nativeでサポートされているターゲットとホスト)

このドキュメントでは、Kotlin/Nativeコンパイラがサポートしているターゲットとホストについて説明します。

> サポートされているターゲットやホストのリスト、ティア（階層）の数、およびそれらの機能は、今後調整される可能性があります。
>
{style="tip"}

## ターゲットティア {id="target-tiers"}

Kotlin/Nativeコンパイラはさまざまなターゲットをサポートしていますが、そのサポートレベルはターゲットによって異なります。
これらのレベルを明確にするため、コンパイラによるサポート状況に応じてターゲットをいくつかのティアに分類しています。

ティアの表には以下の列があります:

* **Gradle target name** は、ターゲットを有効にするためにKotlin Multiplatform Gradleプラグインで使用される[ターゲット名](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#targets)です。
* **Target triple** は、[コンパイラが一般的に使用する](https://clang.llvm.org/docs/CrossCompilation.html#target-triple) `<architecture>-<vendor>-<system>-<abi>` 構造に沿ったターゲット名です。
* **Running tests** は、GradleおよびIDEで特別な設定なしに（out of the box）テストを実行できるかどうかを示します（ターゲット自体のために実行されるCIテストとは異なります）。
  
  これは、その特定のターゲットに対応するネイティブホスト上でのみ利用可能です。たとえば、`macosArm64` および `iosArm64` のテストは、macOS ARM64ホスト上でのみ実行できます。

### Tier 1 {id="tier-1"}

* ターゲットは、コンパイルおよび実行が可能であることがCIで定期的にテストされています。
* [コンパイラリリース間のソースおよびバイナリ互換性](https://youtrack.jetbrains.com/issue/KT-42293)を提供します。

| Gradle target name      | Target triple                 | Running tests | 説明                                                          |
|-------------------------|-------------------------------|---------------|---------------------------------------------------------------|
| Apple macOS hosts only: |                               |               |                                                               |
| `macosArm64`            | `aarch64-apple-macos`         | ✅            | Apple Siliconプラットフォーム上のApple macOS 12.0以降         |
| `iosSimulatorArm64`     | `aarch64-apple-ios-simulator` | ✅            | Apple Siliconプラットフォーム上のApple iOSシミュレータ 15.0以降 |
| `iosArm64`              | `aarch64-apple-ios`           |               | ARM64プラットフォーム上のApple iOSおよびiPadOS 15.0以降        |

### Tier 2 {id="tier-2"}

* ターゲットは、コンパイル可能であることがCIで定期的にテストされていますが、実行可能性については自動テストされていない場合があります。
* [コンパイラリリース間のソースおよびバイナリ互換性](https://youtrack.jetbrains.com/issue/KT-42293)の提供に最大限努めています。

| Gradle target name      | Target triple                     | Running tests | 説明                                                             |
|-------------------------|-----------------------------------|---------------|------------------------------------------------------------------|
| `linuxX64`              | `x86_64-unknown-linux-gnu`        | ✅            | x86_64プラットフォーム上のLinux                                  |
| `linuxArm64`            | `aarch64-unknown-linux-gnu`       |               | ARM64プラットフォーム上のLinux                                   |
| Apple macOS hosts only: |                                   |               |                                                                  |
| `watchosSimulatorArm64` | `aarch64-apple-watchos-simulator` | ✅            | Apple Siliconプラットフォーム上のApple watchOSシミュレータ 8.0以降 |
| `watchosArm64`          | `arm64_32-apple-watchos`          |               | ILP32を伴うARM64プラットフォーム上のApple watchOS 8.0以降        |
| `tvosSimulatorArm64`    | `aarch64-apple-tvos-simulator`    | ✅            | Apple Siliconプラットフォーム上のApple tvOSシミュレータ 15.0以降  |
| `tvosArm64`             | `aarch64-apple-tvos`              |               | ARM64プラットフォーム上のApple tvOS 15.0以降                     |

### Tier 3 {id="tier-3"}

* ターゲットがCIでテストされていることは保証されません。
* コンパイラの異なるリリース間でのソースおよびバイナリの互換性は保証できませんが、これらのターゲットに対するそのような変更は非常に稀です。

> Tier 3ターゲットは積極的な開発が行われておらず、互換性を損なう問題（breaking issues）が発生する可能性があります。
> 注意して使用してください。
> 
{style="warning"}

| Gradle target name      | Target triple                    | Running tests | 説明                                                                                     |
|-------------------------|----------------------------------|---------------|------------------------------------------------------------------------------------------|
| `mingwX64`              | `x86_64-pc-windows-gnu`          | ✅            | [MinGW](https://www.mingw-w64.org)互換レイヤーを使用した64ビットのWindows 10以降        |
| Apple macOS hosts only: |                                  |               |                                                                                          |
| `watchosDeviceArm64`    | `aarch64-apple-watchos`          |               | ARM64プラットフォーム上のApple watchOS 8.0以降                                           |
| `iosX64`                | `x86_64-apple-ios-simulator`     |               | x86-64プラットフォーム上のApple iOSシミュレータ 15.0以降                                  |

### 非推奨のターゲット {id="deprecated-targets"}

以下のターゲットは非推奨（deprecated）であり、将来の削除が予定されています:

| ターゲット           | 非推奨となったバージョン | 説明                                                                  |
|----------------------|-------------------|-----------------------------------------------------------------------|
| `androidNativeArm32` | Kotlin 2.5.0      | ARM32プラットフォーム上の[Android NDK](https://developer.android.com/ndk)  |
| `androidNativeArm64` | Kotlin 2.5.0      | ARM64プラットフォーム上の[Android NDK](https://developer.android.com/ndk)  |
| `androidNativeX86`   | Kotlin 2.5.0      | x86プラットフォーム上の[Android NDK](https://developer.android.com/ndk)    |
| `androidNativeX64`   | Kotlin 2.5.0      | x86_64プラットフォーム上の[Android NDK](https://developer.android.com/ndk) |
| `watchosArm32`       | Kotlin 2.4.20     | ARM32プラットフォーム上のApple watchOSデバイス                             |
| `macosX64`           | Kotlin 2.3.20     | x86_64プラットフォーム上のApple macOS                                      |
| `watchosX64`         | Kotlin 2.3.20     | x86_64プラットフォーム上のApple watchOS 64ビットシミュレータ              |
| `tvosX64`            | Kotlin 2.3.20     | x86_64プラットフォーム上のApple tvOSシミュレータ                             |
| `linuxArm32Hfp`      | Kotlin 1.8.20     | ARM32プラットフォーム上のLinux                                             |

### 下位のAppleターゲットバージョンのサポート {id="supporting-lower-apple-target-versions"}

現在、Appleターゲットのデフォルトの最小サポートバージョンは以下の通りです:

* iOSおよびtvOS: 15.0
* macOS: 12.0
* watchOS: 8.0

プロジェクトでデフォルトよりも前のバージョンをサポートする必要がある場合は、ビルドファイルで `freeCompilerArgs` オプションを使用してください:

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

### ライブラリ作者向けの情報 {id="for-library-authors"}

ライブラリの作者が、Kotlin/Nativeコンパイラが実施している以上のターゲットをテストしたり、より厳格な保証を提供したりすることは推奨されません。ネイティブターゲットのサポートを検討する際は、以下のアプローチを採用できます:

* Tier 1、2、および3のすべてのターゲットをサポートする。
* すぐにテストを実行できるTier 1および2のターゲットを定期的にテストする。

Kotlinチームも、公式のKotlinライブラリ（例: [kotlinx.coroutines](coroutines-guide.md) や [kotlinx.serialization](serialization.md)）でこのアプローチを採用しています。

## ホスト {id="hosts"}

Kotlin/Nativeコンパイラは以下のホストをサポートしています:

| ホストOS                                           | 最終バイナリのビルド                           | `.klib` アーティファクトの生成                                         |
|----------------------------------------------------|------------------------------------------------|------------------------------------------------------------------------|
| Apple Silicon（ARM64）上のmacOS                    | サポートされている任意のターゲット             | サポートされている任意のターゲット                                     |
| x86_64アーキテクチャのLinux                        | Appleターゲットを除く、サポートされている任意のターゲット | サポートされている任意のターゲット（Appleターゲットはcinterop依存関係がない場合のみ） |
| x86_64アーキテクチャのWindows（MinGWツールチェーン） | Appleターゲットを除く、サポートされている任意のターゲット | サポートされている任意のターゲット（Appleターゲットはcinterop依存関係がない場合のみ） |

> Kotlin 2.5.0以降、Kotlin/NativeコンパイラはホストとしてのIntelチップ（x86_64）上のmacOSをサポートしなくなりました。
> Appleターゲット向けにビルドするには、Apple Silicon（ARM64）上のmacOSホストを使用してください。まだホストを移行できない場合は、2.5.0より前のKotlinバージョンを使用し続けてください。
>
{style="note"}

### 最終バイナリのビルド {id="building-final-binaries"}

最終バイナリを生成するには、_サポートされているホスト_ 上でのみ[サポートされているターゲット](#target-tiers)向けにコンパイルできます。たとえば、FreeBSDやARM64アーキテクチャ上で動作するLinuxマシンではコンパイルできません。

LinuxおよびWindows上でAppleターゲット向けの最終バイナリをビルドすることもできません。

### `.klib` アーティファクトの生成 {id="producing-klib-artifacts"}

一般に、Kotlin/Nativeでは、サポートされているターゲット向けの `.klib` アーティファクトを任意の _サポートされているホスト_ で生成できます。

ただし、LinuxおよびWindowsでのAppleターゲット向けアーティファクトの生成には、依然としていくつかの制限があります。プロジェクトで[cinterop依存関係](native-c-interop.md)（[CocoaPods](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)を含む）を使用している場合は、macOSホストを使用する必要があります。

たとえば、x86_64アーキテクチャ上で動作するWindowsマシンで `macosArm64` ターゲット用の `.klib` を生成できるのは、cinterop依存関係が存在しない場合のみです。

## 次のステップ {id="what-s-next"}

* [最終ネイティブバイナリのビルド](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html)
* [Appleターゲット向けのコンパイル](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-lib-setup.html#compilation-for-apple-targets)