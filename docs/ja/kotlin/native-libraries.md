[//]: # (title: Kotlin/Nativeライブラリ)

## ライブラリのコンパイル {id="library-compilation"}

プロジェクトのビルドファイルまたはKotlin/Nativeコンパイラを使用して、ライブラリの `*.klib` アーティファクトを生成できます。

### Gradleビルドファイルの使用 {id="using-gradle-build-file"}

Gradleビルドファイルで[Kotlin/Nativeターゲット](native-target-support.md)を指定することにより、`*.klib` ライブラリアーティファクトをコンパイルできます:

1. `build.gradle(.kts)` ファイルで、少なくとも1つのKotlin/Nativeターゲットを宣言します。例えば:

   ```kotlin
   // build.gradle.kts
   plugins {
       kotlin("multiplatform") version "%kotlinVersion%"
   }
 
   kotlin {
       macosArm64()    // macOSの場合
       // linuxArm64() // Linuxの場合
       // mingwX64()   // Windowsの場合
   }
   ```

2. `<target>Klib` タスクを実行します。例えば:

   ```bash
   ./gradlew macosArm64Klib
   ```

Gradleはそのターゲットのソースファイルを自動的にコンパイルし、プロジェクトの `build/libs` ディレクトリに `.klib` アーティファクトを生成します。

### Kotlin/Nativeコンパイラの使用 {id="using-kotlin-native-compiler"}

Kotlin/Nativeコンパイラでライブラリを生成するには:

1. [Kotlin/Nativeコンパイラをダウンロードしてインストールします。](native-get-started.md#download-and-install-the-compiler)
2. Kotlin/Nativeソースファイルをライブラリにコンパイルするには、`-produce library` または `-p library` オプションを使用します:

   ```bash
   kotlinc-native foo.kt -p library -o bar
   ```

   このコマンドは、`foo.kt` ファイルの内容を `bar` という名前のライブラリにコンパイルし、`bar.klib` アーティファクトを生成します。

3. 別のファイルをライブラリにリンクするには、`-library <name>` または `-l <name>` オプションを使用します。例えば:

   ```bash
   kotlinc-native qux.kt -l bar
   ```
   
   このコマンドは、`qux.kt` ソースファイルと `bar.klib` ライブラリの内容をコンパイルし、最終的な実行可能バイナリ `program.kexe` を生成します。

## klibユーティリティ {id="klib-utility"}

**klib** ライブラリ管理ユーティリティを使用すると、次の構文でライブラリを検査できます:

```bash
klib <command> <library path> [<option>]
```

現在、以下のコマンドが利用可能です:

| コマンド                       | 説明                                                                                                                                                                                                                                                                                                                            |
|-------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `info`                        | ライブラリに関する一般情報。                                                                                                                                                                                                                                                                                                   |
| `dump-abi`                    | ライブラリのABIスナップショットをダンプします。スナップショットの各行は1つの宣言に対応しています。宣言にABI非互換の変更が発生した場合、スナップショットの対応する行で確認できます。                                                                                                                                           |
| `dump-ir`                     | ライブラリ宣言の中間表現（IR）を出力にダンプします。デバッグ用途のみに使用してください。                                                                                                                                                                                                                                        |
| `dump-ir-signatures`          | ライブラリのすべての非プライベート宣言、およびこのライブラリによって消費されるすべての非プライベート宣言のIRシグネチャをダンプします（2つの個別のリストとして）。このコマンドは、純粋にIR内のデータのみに依存します。                                                                                                          |
| `dump-ir-inlinable-functions` | ライブラリ内のインライン展開可能関数（inlinable functions）のIRを出力にダンプします。デバッグ用途のみに使用してください。                                                                                                                                                                                                      |
| `dump-metadata`               | すべてのライブラリ宣言のメタデータを出力にダンプします。デバッグ用途のみに使用してください。                                                                                                                                                                                                                                  |
| `dump-metadata-signatures`    | ライブラリのメタデータに基づいて、すべての非プライベートライブラリ宣言のIRシグネチャをダンプします。ほとんどの場合、出力はIRに基づいてシグネチャをレンダリングする `dump-ir-signatures` コマンドと同じです。ただし、コンパイル中にIR変換コンパイラプラグイン（Composeなど）が使用されている場合、パッチ適用後の宣言は異なるシグネチャを持つ可能性があります。 |

上記のすべてのダンプコマンドは、シグネチャをダンプする際にどのIRシグネチャバージョンをレンダリングするかをklibユーティリティに指示する追加の `-signature-version {N}` 引数を受け入れます。指定しない場合は、ライブラリでサポートされている最新のバージョンが使用されます。例えば:

```bash
klib dump-metadata-signatures mylib.klib -signature-version 1
```

さらに、`dump-metadata` コマンドは、出力内のすべての宣言に対してIRシグネチャを出力するようにklibユーティリティに指示する `-print-signatures {true|false}` 引数を受け入れます。

## ライブラリの作成と使用 {id="creating-and-using-a-library"}

1. ソースコードを `kotlinizer.kt` に配置してライブラリを作成します:

   ```kotlin
   package kotlinizer

   val String.kotlinized
       get() = "Kotlin $this"
   ```

2. ライブラリを `.klib` にコンパイルします:

   ```bash
   kotlinc-native kotlinizer.kt -p library -o kotlinizer
   ```

3. 作成されたライブラリを現在のディレクトリで確認します:

   ```bash
   ls kotlinizer.klib
   ```

4. ライブラリに関する一般情報を確認します:

   ```bash
   klib info kotlinizer.klib
   ```

5. `use.kt` ファイルに短いプログラムを作成します:

   ```kotlin
   import kotlinizer.*

   fun main(args: Array<String>) {
       println("Hello, ${"world".kotlinized}!")
   }
   ```

6. `use.kt` ソースファイルをライブラリにリンクしてプログラムをコンパイルします:

   ```bash
   kotlinc-native use.kt -l kotlinizer -o kohello
   ```

7. プログラムを実行します:

   ```bash
   ./kohello.kexe
   ```

出力に `Hello, Kotlin world!` と表示されるはずです。

## ライブラリの検索順序 {id="library-search-sequence"}

> ライブラリの検索メカニズムは近々変更される予定です。このセクションの更新をお待ちください。また、非推奨のオプションに依存しないようにしてください。
> 
{style="note"}

`-library foo` オプションが指定された場合、コンパイラは以下の順序で `foo` ライブラリを検索します:

1. 現在のコンパイルディレクトリ、または絶対パス。
2. デフォルトのリポジトリにインストールされているライブラリ。

   > デフォルトのリポジトリは `~/.konan` です。`konan.data.dir` Gradleプロパティを設定することで変更できます。
   > 
   > または、`-Xkonan-data-dir` コンパイラオプションを使用して、`cinterop` および `konanc` ツール経由でディレクトリへのカスタムパスを設定することもできます。
   > 
   {style="note"}

3. `$installation/klib` ディレクトリにインストールされているライブラリ。

## ライブラリフォーマット {id="library-format"}

Kotlin/Nativeライブラリは、事前に定義されたディレクトリ構造を含むzipファイルであり、以下のようなレイアウトになっています:

`foo.klib` を `foo/` として解凍すると、以下のようになります:

```text
- foo/
  - $component_name/
    - ir/
      - シリアル化されたKotlin IR。
    - targets/
      - $platform/
        - kotlin/
          - LLVMビットコードにコンパイルされたKotlin。
        - native/
          - 追加のネイティブオブジェクトのビットコードファイル。
      - $another_platform/
        - プラットフォーム固有のkotlinとnativeのペアが複数存在することもあります。
    - linkdata/
      - シリアル化されたリンケージメタデータを含むProtoBufファイルのセット。
    - resources/
      - 画像などの一般的なリソース。（現在は未使用）。
    - manifest - ライブラリを記述するJavaプロパティ形式のファイル。
```

Kotlin/Nativeコンパイラのインストール先にある `klib/common/stdlib` ディレクトリにレイアウトの例があります。

## klibでの相対パスの使用 {id="using-relative-paths-in-klibs"}

ソースファイルのシリアル化されたIR表現は、`klib` ライブラリの[構成要素の一部](#library-format)です。これには適切なデバッグ情報を生成するためのファイルパスが含まれています。デフォルトでは、保存されるパスは絶対パスです。

`-Xklib-relative-path-base` コンパイラオプションを使用すると、フォーマットを変更してアーティファクト内で相対パスのみを使用することができます。これを機能させるには、ソースファイルの1つまたは複数のベースパスを引数として渡します:

<tabs group="build-script">
<tab title="Kotlin" group-key="kotlin">

```kotlin
import org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask
// ...

tasks.named<KotlinCompilationTask<*>>("compileKotlin").configure {
    // $base はソースファイルのベースパス
    compilerOptions.freeCompilerArgs.add("-Xklib-relative-path-base=$base")
}
```

</tab>
<tab title="Groovy" group-key="groovy">

```groovy
import org.jetbrains.kotlin.gradle.tasks.KotlinCompilationTask
// ...

tasks.named('compileKotlin', KotlinCompilationTask) {
    compilerOptions {
        // $base はソースファイルのベースパス
        freeCompilerArgs.add("-Xklib-relative-path-base=$base")
    }
}
``` 

</tab>
</tabs>

## 次のステップ {id="what-s-next"}

[cinteropツールを使用して `*.klib` アーティファクトを生成する方法を学ぶ](native-definition-file.md)