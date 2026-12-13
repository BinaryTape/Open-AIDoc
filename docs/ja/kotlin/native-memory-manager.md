[//]: # (title: Kotlin/Nativeのメモリ管理)

Kotlin/Nativeは、JVM、Go、およびその他の主流なテクノロジーと同様の最新のメモリマネージャを採用しており、以下の機能を備えています。

* オブジェクトは共有ヒープに保存され、任意のスレッドからアクセスできます。
* ローカル変数やグローバル変数などの「ルート（roots）」から到達できないオブジェクトを回収するために、トレーシングガベージコレクションが定期的に実行されます。

## ガベージコレクタ {id="garbage-collector"}

Kotlin/Nativeのガベージコレクタ（GC）アルゴリズムは常に進化を続けています。現在、ヒープを世代ごとに分割しないコンカレントマーク＆スイープ（CMS: concurrent mark and sweep）コレクタとして動作します。

GCは別スレッドで実行され、メモリプレッシャーのヒューリスティクスまたはタイマーに基づいて開始されます。あるいは、[手動で呼び出す](#enable-garbage-collection-manually)ことも可能です。

GCは、アプリケーションスレッド、GCスレッド、および任意のマーカースレッドを含む複数のスレッドで並行してマークキューを処理します。アプリケーションスレッドと少なくとも1つのGCスレッドがマーキングプロセスに参加します。
デフォルトでは、マークフェーズはアプリケーションスレッドと並行して実行されるため、GCの一時停止時間が短縮されます。
GCのパフォーマンスは[GCログ](#monitor-gc-performance)を通じて監視できます。

> `kotlin.native.binary.gcMarkSingleThreaded=true` コンパイラオプションを使用すると、マークフェーズの並列化を無効にできます。
> ただし、これにより大きなヒープでのガベージコレクタの一時停止時間が増加する可能性があります。
>
{style="tip"}

マークフェーズが完了すると、GCは弱参照を処理し、マークされていないオブジェクトへの参照ポイントをnull化します。
デフォルトでは、GCの一時停止時間を短縮するために弱参照は並行して処理されます。

CMSで問題が発生した場合は、パラレルマーク・コンカレントスイープ（PMCS: parallel mark concurrent sweep）設定に戻すことができます。
これを行うには、`gradle.properties` ファイルで以下の[バイナリオプション](native-binary-options.md)を設定します。

```none
kotlin.native.binary.gc=pmcs
```

### ガベージコレクションを手動で有効化する {id="enable-garbage-collection-manually"}

ガベージコレクタを強制的に開始するには、`kotlin.native.internal.GC.collect()` を呼び出します。このメソッドは新しいコレクションをトリガーし、その完了を待ちます。

### GCのパフォーマンスを監視する {id="monitor-gc-performance"}

GCのパフォーマンスを監視するために、ログを確認して問題を診断できます。ロギングを有効にするには、Gradleビルドスクリプトで以下のコンパイラオプションを設定します。

```none
-Xruntime-logs=gc=info
```

現在、ログは `stderr` にのみ出力されます。

Appleプラットフォームでは、Xcode Instrumentsツールキットを利用してiOSアプリのパフォーマンスをデバッグできます。
ガベージコレクタは、Instrumentsで使用可能なsignpost（サインポスト）を使用して一時停止を報告します。
signpostを使用すると、アプリ内でカスタムロギングが可能になり、GCの一時停止がアプリケーションのフリーズに対応しているかどうかを確認できます。

アプリでGC関連の一時停止を追跡するには、以下の手順を実行します。

1. 機能を有効にするには、`gradle.properties` ファイルで以下のコンパイラオプションを設定します。
  
   ```none
   kotlin.native.binary.enableSafepointSignposts=true
   ```

2. Xcodeを開き、**Product** | **Profile** に移動するか、<shortcut>Cmd + I</shortcut> を押します。この操作によりアプリがコンパイルされ、Instrumentsが起動します。
3. テンプレートの選択で、**os_signpost** を選択します。
4. **subsystem** に `org.kotlinlang.native.runtime`、**category** に `safepoint` を指定して設定します。
5. 赤い録画ボタンをクリックしてアプリを実行し、signpostイベントの記録を開始します。

   ![signpostとしてのGC一時停止の追跡](native-gc-signposts.png){width=700}

   ここで、一番下のグラフにある各青い丸は、個別のsignpostイベント（GCの一時停止）を表しています。

### ガベージコレクションを無効化する {id="disable-garbage-collection"}

GCは有効のままにしておくことを推奨します。ただし、テスト目的の場合や、問題が発生しており短時間しか実行されないプログラムの場合など、特定のケースでは無効化することができます。無効化するには、`gradle.properties` ファイルで以下のバイナリオプションを設定します。

```none
kotlin.native.binary.gc=noop
```

> このオプションを有効にすると、GCはKotlinオブジェクトを回収しなくなるため、プログラムが実行されている限りメモリ消費量が増加し続けます。システムメモリを使い果たさないように注意してください。
>
{style="warning"}

## メモリ消費 {id="memory-consumption"}

Kotlin/Nativeは独自の[メモリアロケータ](https://github.com/JetBrains/kotlin/blob/master/kotlin-native/runtime/src/alloc/custom/README.md)を使用します。
これはシステムメモリをページに分割し、連続した順序で独立したスイープを可能にします。個々の割り当てはページ内のメモリブロックとなり、ページはブロックサイズを追跡します。異なるページタイプは、さまざまな割り当てサイズに合わせて最適化されています。メモリブロックが連続して配置されているため、割り当てられたすべてのブロックを効率的に反復処理できます。

スレッドがメモリを割り当てるときは、割り当てサイズに基づいて適切なページを検索します。スレッドは異なるサイズカテゴリ用のページのセットを保持します。通常は、特定のサイズに対する現在のページで割り当てを収容できます。
収容できない場合、スレッドは共有割り当てスペースから別のページを要求します。このページは既に使用可能であるか、スイープが必要であるか、または最初に作成する必要がある場合があります。

Kotlin/Nativeのメモリアロケータには、メモリ割り当ての急激なスパイクに対する保護機能が備わっています。ミューテータ（アプリケーションスレッド）が大量のゴミを急速に割り当て始め、GCスレッドがそれに追いつけなくなってメモリ使用量が際限なく増加する状況を防ぎます。この場合、GCはイテレーションが完了するまでstop-the-worldフェーズを強制します。

メモリ消費量を自分で監視し、メモリリークをチェックして、メモリ消費を調整することができます。

### メモリ消費量を監視する {id="monitor-memory-consumption"}

メモリの問題をデバッグするために、メモリマネージャのメトリクスを確認できます。さらに、AppleプラットフォームではKotlinのメモリ消費量を追跡することが可能です。

#### メモリリークをチェックする {id="check-for-memory-leaks"}

メモリマネージャのメトリクスにアクセスするには、`kotlin.native.internal.GC.lastGCInfo()` を呼び出します。このメソッドは、ガベージコレクタの前回の実行に関する統計情報を返します。この統計は以下の場合に役立ちます。

* グローバル変数を使用している場合のメモリリークのデバッグ
* テスト実行時のリークチェック

```kotlin
import kotlin.native.internal.*
import kotlin.test.*

class Resource

val global = mutableListOf<Resource>()

@OptIn(ExperimentalStdlibApi::class)
fun getUsage(): Long {
    GC.collect()
    return GC.lastGCInfo!!.memoryUsageAfter["heap"]!!.totalObjectsSizeBytes
}

fun run() {
    global.add(Resource())
    // 次の行を削除するとテストは失敗します
    global.clear()
}

@Test
fun test() {
    val before = getUsage()
    // すべての一時オブジェクトが確実にクリアされるように、別の関数が使用されます
    run()
    val after = getUsage()
    assertEquals(before, after)
}
```

#### Appleプラットフォームでメモリ消費量を追跡する {id="track-memory-consumption-on-apple-platforms"}

Appleプラットフォームでメモリの問題をデバッグする場合、Kotlinコードによってどのくらいのメモリが予約されているかを確認できます。
Kotlinの割り当て分には識別子のタグが付けられ、Xcode InstrumentsのVM Trackerなどのツールを通じて追跡できます。

この機能は、以下の条件が**すべて**満たされている場合にのみ、デフォルトのKotlin/Nativeメモリアロケータで使用できます。

* **タギングが有効であること**。メモリには有効な識別子のタグが付けられている必要があります。Appleは240〜255の間の数値を推奨しています。デフォルト値は246です。

  `kotlin.native.binary.mmapTag=0` Gradleプロパティを設定すると、タギングは無効になります。

* **mmapによる割り当てであること**。アロケータは `mmap` システムコールを使用してファイルをメモリにマップする必要があります。

  `kotlin.native.binary.disableMmap=true` Gradleプロパティを設定すると、デフォルトのアロケータは `mmap` の代わりに `malloc` を使用します。

* **ページングが有効であること**。割り当てのページング（バッファリング）が有効になっている必要があります。

  [`kotlin.native.binary.pagedAllocator=false`](#disable-allocator-paging) Gradleプロパティを設定した場合、メモリは代わりにオブジェクト単位で予約されます。

### メモリ消費を調整する {id="adjust-memory-consumption"}

予期せず高いメモリ消費が発生した場合は、以下の解決策を試してください。

#### Kotlinをアップデートする {id="update-kotlin"}

Kotlinを最新バージョンにアップデートしてください。メモリマネージャは常に改善されているため、単純なコンパイラのアップデートだけでもメモリ消費が改善される場合があります。

#### アロケータのページングを無効化する {id="disable-allocator-paging"}
<primary-label ref="experimental-opt-in"/>

メモリアロケータがオブジェクト単位でメモリを予約するように、割り当てのページング（バッファリング）を無効にすることができます。
場合によっては、これにより厳格なメモリ制限を満たしたり、アプリケーションの起動時のメモリ消費量を削減したりするのに役立つことがあります。

これを行うには、`gradle.properties` ファイルで以下のオプションを設定します。

```none
kotlin.native.binary.pagedAllocator=false
```

> アロケータのページングを無効にすると、[Appleプラットフォームでのメモリ消費量の追跡](#track-memory-consumption-on-apple-platforms)はできなくなります。
> 
{style="note"}

#### Latin-1文字列のサポートを有効化する {id="enable-support-for-latin-1-strings"}
<primary-label ref="experimental-opt-in"/>

デフォルトでは、Kotlinの文字列はUTF-16エンコーディングを使用して保存され、各文字は2バイトで表されます。
場合によっては、これによりソースコードと比較して文字列がバイナリ内で2倍のスペースを占有し、データの読み取りに2倍のメモリを消費することにつながります。

アプリケーションのバイナリサイズを縮小し、メモリ消費を調整するために、Latin-1エンコードされた文字列のサポートを有効にすることができます。[Latin-1 (ISO 8859-1)](https://en.wikipedia.org/wiki/ISO/IEC_8859-1) エンコーディングは、最初の256文字のUnicode文字をわずか1バイトで表します。

有効にするには、`gradle.properties` ファイルで以下のオプションを設定します。

```none
kotlin.native.binary.latin1Strings=true
```

Latin-1サポートが有効な場合、すべての文字がその範囲内に収まる限り、文字列はLatin-1エンコーディングで保存されます。それ以外の場合は、デフォルトのUTF-16エンコーディングが使用されます。

> この機能が実験的（Experimental）である間は、cinterop拡張関数 [`String.pin`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/pin.html)、[`String.usePinned`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/use-pinned.html)、および [`String.refTo`](https://kotlinlang.org/api/core/kotlin-stdlib/kotlinx.cinterop/ref-to.html) の効率が低下します。
> これらの関数を呼び出すたびに、UTF-16への自動文字列変換がトリガーされる可能性があります。
> 
{style="note"}

これらのオプションのいずれでも解決しない場合は、[YouTrack](https://kotl.in/issue) で課題を作成してください。

## バックグラウンドでのユニットテスト {id="unit-tests-in-the-background"}

ユニットテストではメインスレッドのキューを処理するものが何もないため、モックされていない限り `Dispatchers.Main` を使用しないでください。モックは、`kotlinx-coroutines-test` の `Dispatchers.setMain` を呼び出すことで行えます。

`kotlinx.coroutines` に依存していない場合、または何らかの理由で `Dispatchers.setMain` が機能しない場合は、テストランチャーを実装するために以下の回避策を試してください。

```kotlin
package testlauncher

import platform.CoreFoundation.*
import kotlin.native.concurrent.*
import kotlin.native.internal.test.*
import kotlin.system.*

@OptIn(ObsoleteWorkersApi::class)
fun mainBackground(args: Array<String>): Unit = withWorker("main-background") {
    executeAfter(0L) {
        @OptIn(kotlin.experimental.ExperimentalNativeApi::class)
        val result = testLauncherEntryPoint(args)
        exitProcess(result)
    }
    CFRunLoopRun()
    error("CFRunLoopRun should never return")
}
```
{initial-collapse-state="collapsed" collapsible="true"}

その後、`-e testlauncher.mainBackground` コンパイラオプションを使用してテストバイナリをコンパイルします。

## 次のステップ {id="what-s-next"}

* [従来のメモリマネージャからの移行](native-migration-guide.md)
* [Swift/Objective-C ARCとの統合の詳細を確認する](native-arc-integration.md)