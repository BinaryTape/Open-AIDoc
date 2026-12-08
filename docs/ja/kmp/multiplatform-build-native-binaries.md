[//]: # (title: 最終的なネイティブバイナリのビルド)

デフォルトでは、Kotlin/Nativeのターゲットは `*.klib` ライブラリアーティファクトにコンパイルされます。これはKotlin/Native自体が依存関係として使用できますが、実行したりネイティブライブラリとして使用したりすることはできません。

実行可能ファイルや共有ライブラリなどの最終的なネイティブバイナリを宣言するには、ネイティブターゲットの `binaries` プロパティを使用します。このプロパティは、デフォルトの `*.klib` アーティファクトに加えて、このターゲット用にビルドされるネイティブバイナリのコレクションを表し、それらを宣言および設定するための一連のメソッドを提供します。

> `kotlin-multiplatform` プラグインは、デフォルトではプロダクションバイナリを作成しません。デフォルトで使用可能な唯一のバイナリは、`test` コンパイルからユニットテストを実行できるようにするデバッグテスト実行可能ファイルです。
>
{style="note"}

Kotlin/Nativeコンパイラによって生成されたバイナリには、サードパーティのコード、データ、または派生物が含まれる場合があります。
これは、Kotlin/Nativeでコンパイルされた最終バイナリを配布する場合、バイナリの配布物に必ず必要な[ライセンスファイル](https://kotlinlang.org/docs/native-binary-licenses.html)を含める必要があることを意味します。

## バイナリの宣言 {id="declare-binaries"}

`binaries` コレクションの要素を宣言するには、以下のファクトリメソッドを使用します。

| ファクトリメソッド | バイナリの種類 | 利用可能な対象 |
|----------------|-----------------------|--------------------------------------------|
| `executable`   | プロダクト実行可能ファイル | すべてのネイティブターゲット |
| `test`         | テスト実行可能ファイル | すべてのネイティブターゲット |
| `sharedLib`    | 共有ネイティブライブラリ | すべてのネイティブターゲット |
| `staticLib`    | 静的ネイティブライブラリ | すべてのネイティブターゲット |
| `framework`    | Objective-Cフレームワーク | macOS、iOS、watchOS、およびtvOSターゲットのみ |

最も単純なバージョンでは追加のパラメータは不要で、ビルドタイプごとに1つのバイナリが作成されます。現在、2つのビルドタイプが利用可能です：

* `DEBUG` – [デバッガツール](https://kotlinlang.org/docs/native-debugging.html)を使用する際に役立つ追加のメタデータを含む、最適化されていないバイナリを生成します
* `RELEASE` – デバッグ情報のない最適化されたバイナリを生成します

以下のスニペットは、debugとreleaseの2つの実行可能バイナリを作成します：

```kotlin
kotlin {
    linuxX64 { // 代わりに独自のターゲットを定義してください。
        binaries {
            executable {
                // バイナリ設定。
            }
        }
    }
}
```

[追加の設定](multiplatform-dsl-reference.md#native-targets)が不要な場合は、ラムダを省略できます：

```kotlin
binaries {
    executable()
}
```

どのビルドタイプに対してバイナリを作成するかを指定できます。次の例では、`debug` 実行可能ファイルのみが作成されます：

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
binaries {
    executable(listOf(DEBUG)) {
        // バイナリ設定。
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
binaries {
    executable([DEBUG]) {
        // バイナリ設定。
    }
}
```

</TabItem>
</Tabs>

カスタム名を指定してバイナリを宣言することもできます：

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
binaries {
    executable("foo", listOf(DEBUG)) {
        // バイナリ設定。
    }

    // ビルドタイプのリストは省略可能です
    // （その場合、利用可能なすべてのビルドタイプが使用されます）。
    executable("bar") {
        // バイナリ設定。
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
binaries {
    executable('foo', [DEBUG]) {
        // バイナリ設定。
    }

    // ビルドタイプのリストは省略可能です
    // （その場合、利用可能なすべてのビルドタイプが使用されます）。
    executable('bar') {
        // バイナリ設定。
    }
}
```

</TabItem>
</Tabs>

第1引数には名前プレフィックスを設定します。これがバイナリファイルのデフォルト名になります。たとえば、Windowsの場合、このコードは `foo.exe` と `bar.exe` というファイルを生成します。また、名前プレフィックスを使用して[ビルドスクリプト内でバイナリにアクセス](#access-binaries)することもできます。

## バイナリへのアクセス {id="access-binaries"}

バイナリにアクセスして[設定を行う](multiplatform-dsl-reference.md#native-targets)ことや、そのプロパティ（出力ファイルへのパスなど）を取得することができます。

一意の名前によってバイナリを取得できます。この名前は、名前プレフィックス（指定されている場合）、ビルドタイプ、およびバイナリの種類に基づいており、`<任意の名前プレフィックス><ビルドタイプ><バイナリの種類>` というパターンに従います（例：`releaseFramework` や `testDebugExecutable`）。

> 静的ライブラリと共有ライブラリには、それぞれ `static` および `shared` のサフィックスが付きます（例：`fooDebugStatic` や `barReleaseShared`）。
>
{style="note"}

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
// 該当するバイナリが存在しない場合は失敗します。
binaries["fooDebugExecutable"]
binaries.getByName("fooDebugExecutable")

// 該当するバイナリが存在しない場合はnullを返します。
binaries.findByName("fooDebugExecutable")
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
// 該当するバイナリが存在しない場合は失敗します。
binaries['fooDebugExecutable']
binaries.fooDebugExecutable
binaries.getByName('fooDebugExecutable')

// 該当するバイナリが存在しない場合はnullを返します。
binaries.findByName('fooDebugExecutable')
```

</TabItem>
</Tabs>

または、型付けされたゲッターを使用して、名前プレフィックスとビルドタイプでバイナリにアクセスすることもできます。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
// 該当するバイナリが存在しない場合は失敗します。
binaries.getExecutable("foo", DEBUG)
binaries.getExecutable(DEBUG)          // 名前のプレフィックスが設定されていない場合は第1引数を省略します。
binaries.getExecutable("bar", "DEBUG") // ビルドタイプには文字列を使用することもできます。

// 他のバイナリの種類向けにも同様のゲッターが用意されています：
// getFramework、getStaticLib、getSharedLib。

// 該当するバイナリが存在しない場合はnullを返します。
binaries.findExecutable("foo", DEBUG)

// 他のバイナリの種類向けにも同様のゲッターが用意されています：
// findFramework、findStaticLib、findSharedLib。
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
// 該当するバイナリが存在しない場合は失敗します。
binaries.getExecutable('foo', DEBUG)
binaries.getExecutable(DEBUG)          // 名前のプレフィックスが設定されていない場合は第1引数を省略します。
binaries.getExecutable('bar', 'DEBUG') // ビルドタイプには文字列を使用することもできます。

// 他のバイナリの種類向けにも同様のゲッターが用意されています：
// getFramework、getStaticLib、getSharedLib。

// 該当するバイナリが存在しない場合はnullを返します。
binaries.findExecutable('foo', DEBUG)

// 他のバイナリの種類向けにも同様のゲッターが用意されています：
// findFramework、findStaticLib、findSharedLib。
```

</TabItem>
</Tabs>

## 依存関係をバイナリにエクスポートする {id="export-dependencies-to-binaries"}

Objective-Cフレームワークまたはネイティブライブラリ（共有または静的）をビルドする際、現在のプロジェクトのクラスだけでなく、その依存関係のクラスもパッケージ化する必要がある場合があります。どの依存関係をバイナリにエクスポートするかは、`export` メソッドを使用して指定します。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
kotlin {
    //...
    sourceSets {
        macosMain.dependencies {
            // エクスポートされます。
            api(project(":dependency"))
            api("org.example:exported-library:1.0")
            // エクスポートされません。
            api("org.example:not-exported-library:1.0")
        }
    }
    macosArm64("macos").binaries {
        framework {
            export(project(":dependency"))
            export("org.example:exported-library:1.0")
        }
        sharedLib {
            // 異なるバイナリに異なる依存関係のセットをエクスポートすることも可能です。
            export(project(':dependency'))
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
kotlin {
    //...
    sourceSets {
        macosMain.dependencies {
            // エクスポートされます。
            api project(':dependency')
            api 'org.example:exported-library:1.0'
            // エクスポートされません。
            api 'org.example:not-exported-library:1.0'
        }
    }
    macosArm64("macos").binaries {
        framework {
            export project(':dependency')
            export 'org.example:exported-library:1.0'
        }
        sharedLib {
            // 異なるバイナリに異なる依存関係のセットをエクスポートすることも可能です。
            export project(':dependency')
        }
    }
}
```

</TabItem>
</Tabs>

たとえば、Kotlinでいくつかのモジュールを実装し、それらにSwiftからアクセスしたいとします。Swiftアプリケーションで複数のKotlin/Nativeフレームワークを使用することには制限がありますが、アンブレラフレームワーク（umbrella framework）を作成し、これらすべてのモジュールをその中にエクスポートすることができます。

> エクスポートできるのは、対応するソースセットの[`api`依存関係](https://kotlinlang.org/docs/gradle-configure-project.html#dependency-types)のみです。
>
{style="note"}

依存関係をエクスポートすると、そのすべてのAPIがフレームワークのAPIに含まれます。ごく一部しか使用していない場合であっても、コンパイラはその依存関係のコードをフレームワークに追加します。これにより、エクスポートされた依存関係（およびある程度はその依存先）に対するデッドコード削除が無効になります。

デフォルトでは、エクスポートは推移的（transitive）には機能しません。つまり、ライブラリ `bar` に依存しているライブラリ `foo` をエクスポートした場合、出力されるフレームワークに追加されるのは `foo` のメソッドのみです。

この動作は `transitiveExport` オプションを使用して変更できます。`true` に設定すると、ライブラリ `bar` の宣言もエクスポートされます。

> `transitiveExport` の使用は推奨されません。エクスポートされた依存関係のすべての推移的依存関係がフレームワークに追加されるためです。
> これにより、コンパイル時間とバイナリサイズの両方が増加する可能性があります。
>
> ほとんどの場合、これらの依存関係をすべてフレームワークのAPIに追加する必要はありません。
> SwiftまたはObjective-Cコードから直接アクセスする必要がある依存関係に対してのみ、明示的に `export` を使用してください。
>
{style="warning"}

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
binaries {
    framework {
        export(project(":dependency"))
        // 推移的にエクスポートします。
        transitiveExport = true
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
binaries {
    framework {
        export project(':dependency')
        // 推移的にエクスポートします。
        transitiveExport = true
    }
}
```

</TabItem>
</Tabs>

## ユニバーサルフレームワークのビルド {id="build-universal-frameworks"}

デフォルトでは、Kotlin/Nativeによって生成されるObjective-Cフレームワークは1つのプラットフォームのみをサポートします。ただし、[`lipo` ツール](https://llvm.org/docs/CommandGuide/llvm-lipo.html)を使用することで、そのようなフレームワークを単一のユニバーサル（fat）バイナリにマージできます。
この操作は、特に32ビットと64ビットのiOSフレームワークで有用です。この場合、生成されたユニバーサルフレームワークを32ビットと64ビットの両方のデバイスで使用できます。

> fatフレームワークは、元のフレームワークと同じベース名（base name）を持つ必要があります。そうでない場合、エラーが発生します。
>
{style="warning"}

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.tasks.FatFrameworkTask

kotlin {
    // ターゲットを作成して設定します。
    val watchossimulator64 = watchosSimulatorArm64("watchossimulator64")
    val watchos64 = watchosArm64("watchos64")
    configure(listOf(watchossimulator64, watchos64)) {
        binaries.framework {
            baseName = "MyFramework"
        }
    }
    // fatフレームワークをビルドするタスクを作成します。
    tasks.register<FatFrameworkTask>("debugFatFramework") {
        // fatフレームワークは元のフレームワークと同じベース名を持つ必要があります。
        baseName = "MyFramework"
        // デフォルトの出力先ディレクトリは "<build directory>/fat-framework" です。
        destinationDirProperty.set(layout.buildDirectory.dir("fat-framework/debug"))
        // マージするフレームワークを指定します。
        from(
            watchossimulator64.binaries.getFramework("DEBUG"),
            watchos64.binaries.getFramework("DEBUG")
        )
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
import org.jetbrains.kotlin.gradle.tasks.FatFrameworkTask

kotlin {
    // ターゲットを作成して設定します。
    targets {
        watchosSimulatorArm64("watchossimulator64")
        watchosArm64("watchos64")
        configure([watchossimulator64, watchos64]) {
            binaries.framework {
                baseName = "MyFramework"
            }
        }
    }
    // fatフレームワークをビルドするタスクを作成します。
    tasks.register("debugFatFramework", FatFrameworkTask) {
        // fatフレームワークは元のフレームワークと同じベース名を持つ必要があります。
        baseName = "MyFramework"
        // デフォルトの出力先ディレクトリは "<build directory>/fat-framework" です。
        destinationDirProperty.set(layout.buildDirectory.dir("fat-framework/debug"))
        // マージするフレームワークを指定します。
        from(
            targets.watchossimulator64.binaries.getFramework("DEBUG"),
            targets.watchos64.binaries.getFramework("DEBUG")
        )
    }
}
```

</TabItem>
</Tabs>

## XCFrameworkのビルド {id="build-xcframeworks"}

すべてのKotlin Multiplatformプロジェクトでは、出力としてXCFrameworkを使用し、すべてのターゲットプラットフォームおよびアーキテクチャのロジックを単一のバンドルにまとめることができます。
[ユニバーサル（fat）フレームワーク](#build-universal-frameworks)とは異なり、App Storeにアプリケーションを公開する前に不要なアーキテクチャをすべて削除する必要がありません。

<Tabs group="build-script">
<TabItem title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.plugin.mpp.apple.XCFramework

plugins {
    kotlin("multiplatform") version "%kotlinVersion%"
}

kotlin {
    val xcf = XCFramework()
    val iosTargets = listOf(iosArm64(), iosSimulatorArm64())
    
    iosTargets.forEach {
        it.binaries.framework {
            baseName = "shared"
            xcf.add(this)
        }
    }
}
```

</TabItem>
<TabItem title="Groovy" group-key="groovy">

```groovy
import org.jetbrains.kotlin.gradle.plugin.mpp.apple.XCFrameworkConfig

plugins {
    id 'org.jetbrains.kotlin.multiplatform' version '%kotlinVersion%'
}

kotlin {
    def xcf = new XCFrameworkConfig(project)
    def iosTargets = [iosArm64(), iosSimulatorArm64()]
    
    iosTargets.forEach {
        it.binaries.framework {
            baseName = 'shared'
            xcf.add(it)
        }
    }
}
```

</TabItem>
</Tabs>

XCFrameworkを宣言すると、Kotlin GradleプラグインはいくつかのGradleタスクを登録します：

* `assembleXCFramework`
* `assemble<Framework name>DebugXCFramework`
* `assemble<Framework name>ReleaseXCFramework`

<a id="build-frameworks"></a>

プロジェクトで[CocoaPods連携](multiplatform-cocoapods-overview.md)を使用している場合は、Kotlin CocoaPods Gradleプラグインを使用してXCFrameworkをビルドできます。これには、登録されているすべてのターゲットでXCFrameworkをビルドし、podspecファイルを生成する以下のタスクが含まれています：

* `podPublishReleaseXCFramework`: podspecファイルとともにリリース用XCFrameworkを生成します。
* `podPublishDebugXCFramework`: podspecファイルとともにデバッグ用XCFrameworkを生成します。
* `podPublishXCFramework`: podspecファイルとともにデバッグ用およびリリース用両方のXCFrameworkを生成します。

これにより、プロジェクトの共有部分をモバイルアプリとは別にCocoaPods経由で配布することができます。また、プライベートまたはパブリックのpodspecリポジトリへの公開にXCFrameworkを使用することもできます。

> 異なるバージョンのKotlin向けにビルドされたKotlinフレームワークをパブリックリポジトリに公開することは推奨されません。エンドユーザーのプロジェクトで競合が発生する可能性があります。
>
{style="warning"}

## Info.plistファイルのカスタマイズ {id="customize-the-info-plist-file"}

フレームワークを生成する際、Kotlin/Nativeコンパイラは情報プロパティリストファイル `Info.plist` を生成します。
対応するバイナリオプションを使用して、そのプロパティをカスタマイズできます：

| プロパティ | バイナリオプション |
|------------------------------|----------------------------|
| `CFBundleIdentifier`         | `bundleId`                 |
| `CFBundleShortVersionString` | `bundleShortVersionString` |
| `CFBundleVersion`            | `bundleVersion`            |

この機能を有効にするには、コンパイラフラグ `-Xbinary=$option=$value` を渡すか、特定のフレームワークに対してGradle DSLの `binaryOption("option", "value")` を設定します：

```kotlin
binaries {
    framework {
        binaryOption("bundleId", "com.example.app")
        binaryOption("bundleVersion", "2")
    }
}
```