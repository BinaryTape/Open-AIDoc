[//]: # (title: Kotlin コマンドラインコンパイラ)

すべての Kotlin リリースには、スタンドアロン版のコンパイラが同梱されています。最新バージョンは手動でダウンロードするか、パッケージマネージャー経由でインストールできます。

> コマンドラインコンパイラのインストールは、Kotlin を使用するために必須の手順ではありません。
> 一般的なアプローチは、[IntelliJ IDEA](https://www.jetbrains.com/idea/) や [Android Studio](https://developer.android.com/studio) など、公式に Kotlin をサポートしている IDE やコードエディタを使用して Kotlin アプリケーションを作成することです。
> これらは最初から完全な Kotlin サポートを提供しています。
> 
> [IDE での Kotlin の始め方](getting-started.md)を参照してください。
> 
{style="note"}

## コンパイラのインストール {id="install-the-compiler"}

### 手動インストール {id="manual-install"}

Kotlin コンパイラを手動でインストールするには:

1. [GitHub Releases](%kotlinLatestUrl%) から最新バージョン（`kotlin-compiler-%kotlinVersion%.zip`）をダウンロードします。
2. スタンドアロンコンパイラを任意のディレクトリに解凍し、必要に応じて `kotlinc/bin` ディレクトリをシステムパスに追加します。
`bin` ディレクトリには、Windows、macOS、Linux で Kotlin をコンパイルおよび実行するために必要なスクリプトが含まれています。

> Windows で Kotlin コマンドラインコンパイラを使用する場合は、手動でインストールすることをお勧めします。
> 
{style="note"}

### SDKMAN! {id="sdkman"}

macOS、Linux、Cygwin、FreeBSD、Solaris などの UNIX ベースのシステムで Kotlin をインストールする簡単な方法は、[SDKMAN!](https://sdkman.io) を使用することです。Bash や ZSH シェルでも動作します。[SDKMAN! のインストール方法](https://sdkman.io/install)を参照してください。

SDKMAN! 経由で Kotlin コンパイラをインストールするには、ターミナルで次のコマンドを実行します:

```bash
sdk install kotlin
```

### Homebrew {id="homebrew"}

あるいは、macOS では [Homebrew](https://brew.sh/) 経由でコンパイラをインストールできます:

```bash
brew update
brew install kotlin
```

### Snap パッケージ {id="snap-package"}

Ubuntu 16.04 以降で [Snap](https://snapcraft.io/) を使用している場合は、コマンドラインからコンパイラをインストールできます:

```bash
sudo snap install --classic kotlin
```

## アプリケーションの作成と実行 {id="create-and-run-an-application"}

1. `"Hello, World!"` を表示するシンプルな Kotlin コンソール JVM アプリケーションを作成します。
   コードエディタで、次のコードを含む `hello.kt` という名前の新しいファイルを作成します:

   ```kotlin
   fun main() {
       println("Hello, World!")
   }
   ```

2. Kotlin コンパイラを使用してアプリケーションをコンパイルします:

   ```bash
   kotlinc hello.kt -include-runtime -d hello.jar
   ```

   * `-d` オプションは、生成されるクラスファイルの出力先パスを指定します。これはディレクトリまたは **.jar** ファイルのいずれかです。
   * `-include-runtime` オプションは、Kotlin ランタイムライブラリを含めることで、生成される **.jar** ファイルを自己完結型にし、単体で実行可能にします。

   使用可能なすべてのオプションを表示するには、次を実行します:

   ```bash
   kotlinc -help
   ```

3. アプリケーションを実行します:

   ```bash
   java -jar hello.jar
   ```

> Kotlin/Native アプリケーションをコンパイルするには、[Kotlin/Native コンパイラ](native-get-started.md#using-the-command-line-compiler)を使用してください。
> 
{style="note"}

## ライブラリのコンパイル {id="compile-a-library"}

他の Kotlin アプリケーションで使用されるライブラリを開発している場合は、Kotlin ランタイムを含めずに **.jar** ファイルをビルドできます:

```bash
kotlinc hello.kt -d hello.jar
```

この方法でコンパイルされたバイナリは Kotlin ランタイムに依存するため、コンパイルしたライブラリを使用する際には、常にクラスパス上にランタイムが存在することを確認する必要があります。

Kotlin コンパイラによって生成されたバイナリを実行するために、`kotlinr` スクリプトを使用することもできます:

```bash
kotlinr -classpath hello.jar HelloKt
```

`HelloKt` は、`hello.kt` という名前のファイルに対して Kotlin コンパイラが生成するメインクラス名です。

> Kotlin/Native ライブラリをコンパイルするには、[Kotlin/Native コンパイラ](native-libraries.md#using-kotlin-native-compiler)を使用してください。
>
{style="note"}

## スクリプトの実行 {id="run-scripts"}

Kotlin をスクリプト言語として使用できます。
Kotlin スクリプトは、トップレベルに実行可能コードを持つ Kotlin ソースファイル（`.kts`）です。

```kotlin
import java.io.File

// 渡されたパス（例: "-d some/path"）を取得するか、現在のパスを使用します。
val path = if (args.contains("-d")) args[1 + args.indexOf("-d")]
           else "."

val folders = File(path).listFiles { file -> file.isDirectory() }
folders?.forEach { folder -> println(folder) }
```

スクリプトを実行するには、対応するスクリプトファイルを指定して `-script` オプションをコンパイラに渡します:

```bash
kotlinc -script list_folders.kts -- -d <path_to_folder_to_inspect>
```

Kotlin は、外部プロパティの追加や静的・動的依存関係の提供など、スクリプトのカスタマイズに対する実験的なサポートを提供しています。
カスタマイズは、いわゆる _スクリプト定義（script definitions）_（適切なサポートコードを備えた、アノテーション付きの Kotlin クラス）によって定義されます。
スクリプトのファイル拡張子が、適切な定義を選択するために使用されます。
詳細については、[Kotlin カスタムスクリプティング](custom-script-deps-tutorial.md)を参照してください。

適切に準備されたスクリプト定義は、対応する jar がコンパイルクラスパスに含まれている場合、自動的に検出されて適用されます。あるいは、コンパイラに `-script-templates` オプションを渡すことで、手動で定義を指定することもできます:

```bash
kotlinc -script-templates org.example.CustomScriptDefinition -script custom.script1.kts
```

詳細については、[KEEP-75](https://github.com/Kotlin/KEEP/blob/master/proposals/scripting-support.md) を参照してください。

## 次のステップ {id="what-s-next"}

[Kotlin/JVM をベースとしたコンソールアプリケーションの作成](jvm-get-started.md)