[//]: # (title: コンパイル時間を改善するためのヒント)

<show-structure depth="1"/>

Kotlin/Nativeコンパイラは、パフォーマンス向上のためのアップデートを継続的に受け取っています。最新のKotlin/Nativeコンパイラを使用し、適切に構成されたビルド環境を整えることで、Kotlin/Nativeターゲットを持つプロジェクトのコンパイル時間を大幅に改善できます。

Kotlin/Nativeのコンパイルプロセスを高速化するためのヒントを以下に紹介します。

> [用意されたスキル](https://github.com/Kotlin/kotlin-agent-skills/blob/main/skills/kotlin-tooling-native-build-performance/SKILL.md)を使用することで、好みのAIエージェントにビルドパフォーマンスの分析を任せることもできます。
> ただし、AIによる処理結果は完全に予測可能ではないことに留意してください。
>
{style="tip"}

## 一般的な推奨事項 {id="general-recommendations"}

### 最新バージョンのKotlinを使用する {id="use-the-latest-version-of-kotlin"}

これにより、常に最新のパフォーマンス向上の恩恵を受けられます。最新のKotlinバージョンは %kotlinVersion% です。

### 巨大なクラスの作成を避ける {id="avoid-creating-huge-classes"}

コンパイルや実行時のロードに時間がかかる巨大なクラスの作成は避けるようにしてください。

### ビルド間でダウンロードおよびキャッシュされたコンポーネントを保持する {id="preserve-downloaded-and-cached-components-between-builds"}

プロジェクトをコンパイルする際、Kotlin/Nativeは必要なコンポーネントをダウンロードし、その処理結果の一部を `$USER_HOME/.konan` ディレクトリにキャッシュします。コンパイラはその後のコンパイルでこのディレクトリを使用するため、完了までの時間を短縮できます。

コンテナ（Dockerなど）内やCI（継続的インテグレーション）システムでビルドする場合、コンパイラはビルドごとに `~/.konan` ディレクトリを一から作成しなければならないことがあります。このステップを回避するには、ビルド間で `~/.konan` を保持するように環境を設定してください。たとえば、Gradleプロパティ `konan.data.dir` を使用してその場所を再定義します。

あるいは、`-Xkonan-data-dir` コンパイラオプションを使用して、`cinterop` および `konanc` ツール経由でディレクトリへのカスタムパスを設定することもできます。

## Gradleの設定 {id="gradle-configuration"}

Gradleでの初回コンパイルは、依存関係のダウンロード、キャッシュの構築、追加ステップの実行が必要になるため、通常は2回目以降よりも時間がかかります。実際のコンパイル時間を正確に把握するには、少なくとも2回プロジェクトをビルドする必要があります。

以下に、コンパイルパフォーマンスを向上させるためのGradle設定の推奨事項を挙げます。

### Gradleのヒープサイズを増やす {id="increase-gradle-heap-size"}

[Gradleのヒープサイズ](https://docs.gradle.org/current/userguide/performance.html#adjust_the_daemons_heap_size)を増やすには、`gradle.properties` ファイルに `org.gradle.jvmargs=-Xmx3g` を追加します。

[並列ビルド](https://docs.gradle.org/current/userguide/performance.html#parallel_execution)を使用している場合は、`org.gradle.workers.max` プロパティまたは `--max-workers` コマンドラインオプションを使用して、適切なワーカー数を選択する必要がある場合があります。デフォルト値はCPUプロセッサ数です。

### 必要なバイナリのみをビルドする {id="build-only-necessary-binaries"}

本当に必要でない限り、`build` や `assemble` など、プロジェクト全体をビルドするGradleタスクを実行しないでください。これらのタスクは同じコードを複数回ビルドするため、コンパイル時間が増加します。IntelliJ IDEAからテストを実行したり、Xcodeからアプリを起動したりするような一般的なケースでは、Kotlinツールによって不要なタスクの実行が回避されます。

一般的ではないケースや特殊なビルド構成を使用している場合は、手動で適切なタスクを選択する必要がある場合があります。

* `linkDebug*`: 開発中にコードを実行する際は通常1つのバイナリのみが必要なため、対応する `linkDebug*` タスクを実行するだけで十分です。
* `embedAndSignAppleFrameworkForXcode`: iOSシミュレータと実機ではプロセッサアーキテクチャが異なるため、Kotlin/Nativeバイナリをユニバーサル（ファット）フレームワークとして配布するのが一般的なアプローチです。

  しかし、ローカル開発中は使用しているプラットフォーム向けのみに `.framework` ファイルをビルドする方が高速です。プラットフォーム固有のフレームワークをビルドするには、[embedAndSignAppleFrameworkForXcode](https://kotlinlang.org/docs/multiplatform/multiplatform-direct-integration.html#connect-the-framework-to-your-project) タスクを使用してください。

### 必要なターゲットのみビルドする {id="build-only-for-necessary-targets"}

上記の推奨事項と同様に、すべてのネイティブプラットフォーム向けのバイナリを一度にビルドしないでください。たとえば、（`*XCFramework` タスクを使用して）[XCFramework](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html#build-xcframeworks) をコンパイルすると、すべてのターゲットに対して同じコードがビルドされるため、単一ターゲット向けにビルドするよりも比例して多くの時間がかかります。

セットアップにXCFrameworkが必要な場合でも、ターゲット数を減らすことができます。たとえば、IntelベースのMac上のiOSシミュレータでプロジェクトを実行しないのであれば、`iosX64` は不要です。

> 異なるターゲット向けのバイナリは、`linkDebug*$Target` および `linkRelease*$Target` Gradleタスクでビルドされます。実行されたタスクは、ビルドログ、または `--scan` オプションを付けてGradleビルドを実行することで得られる [Gradle Build Scan](https://docs.gradle.org/current/userguide/build_scans.html) で確認できます。
>
{style="tip"}

### 不要なリリースバイナリをビルドしない {id="don-t-build-unnecessary-release-binaries"}

Kotlin/Nativeは、[debugとrelease](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html#declare-binaries) の2つのビルドモードをサポートしています。Releaseモードは高度に最適化されるため多くの時間を要し、リリースバイナリのコンパイルにはデバッグバイナリと比べて一桁以上多くの時間がかかります。

実際のリリース時を除けば、通常の開発サイクルにおいてこれらの最適化はすべて不要な場合があります。開発プロセス中に名前に `Release` が含まれるタスクを使用している場合は、`Debug` に置き換えることを検討してください。同様に、たとえば `assembleXCFramework` を実行する代わりに `assembleSharedDebugXCFramework` を実行できます。

> リリースバイナリは `linkRelease*` Gradleタスクによってビルドされます。これらはビルドログ、または `--scan` オプションを指定してGradleビルドを実行することで得られる [Gradle Build Scan](https://docs.gradle.org/current/userguide/build_scans.html) で確認できます。
>
{style="tip"}

### リリースバイナリのキャッシュを有効にする {id="enable-caches-for-release-binaries"}
<primary-label ref="experimental-opt-in"/>

デフォルトでは、Kotlin/Nativeはリンク時最適化（LTO: Link-Time Optimization）モードでリリースバイナリをコンパイルします。このモードではすべてのモジュールがまとめてコンパイルおよび最適化されます。これにより実行時のリリースバイナリは高速になりますが、コンパイル時間は大幅に増加します。

コンパイラによる最適化の一部を犠牲にしてでもコンパイル速度を優先したい場合は、リリースモードでキャッシュを有効にすることができます。キャッシュを有効にするには、以下の両方のオプションを `gradle.properties` ファイルに追加します。

```properties
# コンパイラがリリースモードでキャッシュを使用できるようにする
kotlin.native.binary.enableReleaseBinaryCache=true
# Kotlin Gradleプラグインが -Xauto-cache-from および関連オプションを付けてコンパイラを呼び出すようにする
kotlin.internal.native.enableReleaseBinaryCache=true
```

> この機能は活発に開発中であるため、ランタイムパフォーマンスにはまだ改善の余地があります。今後のKotlinリリースでパフォーマンスの向上が予定されています。
> 
{style="warning"}

### リリースバイナリのサイズを削減する {id="reduce-the-size-of-release-binaries"}
<primary-label ref="experimental-opt-in"/>

リリースバイナリのサイズを削減し、ビルド時間を短縮するには、バイナリオプションの `smallBinary` を[有効にしてみてください](native-binary-options.md#how-to-enable)。

これにより、LLVMコンパイルフェーズ中のコンパイラのデフォルト最適化引数として `-Oz` が実質的に設定されます。このオプションはまだ[実験的（Experimental）](components-stability.md#stability-levels-explained)であり、場合によってはランタイムパフォーマンスに影響を与える可能性があります。

### 推移的エクスポートを使用しない {id="don-t-use-transitive-export"}

[`transitiveExport = true`](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html#export-dependencies-to-binaries) を使用すると、多くの場合デッドコード削除（DCE: Dead Code Elimination）が無効になり、コンパイラは多くの未使用コードを処理しなければならなくなります。これによりコンパイル時間が増加します。代わりに、必要なプロジェクトや依存関係をエクスポートする際は明示的に `export` メソッドを使用してください。

### モジュールを過剰にエクスポートしない {id="don-t-export-modules-too-much"}

不要な[モジュールのエクスポート](https://kotlinlang.org/docs/multiplatform/multiplatform-build-native-binaries.html#export-dependencies-to-binaries)は避けるようにしてください。エクスポートされたモジュールごとに、コンパイル時間とバイナリサイズに悪影響が及びます。

### Gradleのビルドキャッシュを使用する {id="use-gradle-build-caching"}

Gradleの[ビルドキャッシュ（build cache）](https://docs.gradle.org/current/userguide/build_cache.html)機能を有効にします。

* **ローカルビルドキャッシュ**: ローカルキャッシュを使用するには、`gradle.properties` ファイルに `org.gradle.caching=true` を追加するか、コマンドラインで `--build-cache` オプションを付けてビルドを実行します。
* **リモートビルドキャッシュ**: 継続的インテグレーション（CI）環境向けに[リモートビルドキャッシュを設定する方法](https://docs.gradle.org/current/userguide/build_cache.html#sec:build_cache_configure_remote)を確認してください。

### Gradleのコンフィギュレーションキャッシュを使用する {id="use-gradle-configuration-cache"}

Gradleの[コンフィギュレーションキャッシュ（configuration cache）](https://docs.gradle.org/current/userguide/configuration_cache.html)は、設定（Configuration）フェーズの結果をキャッシュすることでビルドパフォーマンスを向上させます。また、単一プロジェクト内の独立したタスクの並列実行を可能にし、暗黙的に `org.gradle.parallel` プロパティを有効にすることで、異なるプロジェクト間のタスクを[並列に実行](https://docs.gradle.org/current/userguide/performance.html#sec:enable_parallel_execution)できるようにします。

Gradleのコンフィギュレーションキャッシュを使用するには、`gradle.properties` ファイルに `org.gradle.configuration-cache=true` プロパティを追加します。

> コンフィギュレーションキャッシュを使用すると、`link*` タスクの並列実行も有効になりますが、特にCPUコア数が多いマシンにおいて過大な負荷がかかる可能性があります。この問題は [KT-70915](https://youtrack.jetbrains.com/issue/KT-70915) で修正される予定です。
>
{style="note"}

### 以前に無効化した機能を再度有効にする {id="enable-previously-disabled-features"}

過去にビルドの問題を回避するために、Kotlin/Nativeの一部の機能を無効化したことがあるかもしれません。たとえば：

* `kotlin.native.disableCompilerDaemon=true` は [Gradle daemon](https://docs.gradle.org/current/userguide/gradle_daemon.html) を無効にします。
* `disableNativeCache` は [コンパイルキャッシュ](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#binaries) を無効にします。

これらの回避策が本来必要だった問題は、すでに解決されている可能性があります。`gradle.properties` ファイルやGradleビルドファイルにこれらの行が含まれている場合は、それらを削除してビルドが正常に完了するかどうかを確認してください。

### klibアーティファクトのインクリメンタルコンパイルを試す {id="try-incremental-compilation-of-klib-artifacts"}
<primary-label ref="beta"/>

インクリメンタルコンパイル（漸進的コンパイル）を使用すると、プロジェクトモジュールによって生成された `klib` アーティファクトの一部のみが変更された場合、その `klib` の変更された部分のみがバイナリへと再コンパイルされます。

この機能は[Beta](components-stability.md#stability-levels-explained)段階です。有効にするには、以下のオプションを `gradle.properties` ファイルに追加します。

```properties
kotlin.incremental.native=true
```

何か問題が発生した場合は、[YouTrackで課題を作成](https://kotl.in/issue)してください。

## Windowsの設定 {id="windows-configuration"}

Windows セキュリティによってKotlin/Nativeコンパイラの動作が遅くなることがあります。デフォルトでは `%\USERPROFILE%` に配置されている `.konan` ディレクトリをWindows セキュリティの除外設定に追加することで、これを回避できます。[Windows セキュリティに除外を追加する方法](https://support.microsoft.com/en-us/windows/add-an-exclusion-to-windows-security-811816c0-4dfd-af4a-47e4-c301afe13b26)をご覧ください。

## LLVMの設定 {id="llvm-configuration"}
<primary-label ref="advanced"/>

上記のヒントを適用してもコンパイル時間が改善しない場合は、[LLVMバックエンドのカスタマイズ](native-llvm-passes.md)を検討してください。