[//]: # (title: C、Objective-C、およびSwiftライブラリのインポート)

Kotlin/Nativeは、[C](native-c-interop.md)および[Objective-C](native-objc-interop.md)ライブラリのインポート機能を提供しています。
また、純粋な[Swiftライブラリ](#swift-library-import)をKotlin/Nativeプロジェクトにインポートするための回避策（ワークアラウンド）をとることもできます。

## CおよびObjective-Cライブラリのインポートの安定性 {id="stability-of-c-and-objective-c-library-import"}
<primary-label ref="beta"/>

CおよびObjective-Cライブラリのインポートサポートは、現在[ベータ版（Beta）](components-stability.md#kotlin-native)です。

ベータ版である主な理由の1つは、CおよびObjective-Cライブラリを使用すると、Kotlin、依存関係、Xcodeの異なるバージョン間におけるコードの互換性に影響を与える可能性があるためです。このガイドでは、実際に頻繁に発生する互換性の問題、特定のケースでのみ発生する問題、および想定される潜在的な問題について説明します。

便宜上、ここではCおよびObjective-Cライブラリ（以下、_ネイティブライブラリ_）を次のように分類します。

* [プラットフォームライブラリ](#platform-libraries): 各プラットフォームの「システム」ネイティブライブラリにアクセスするためにKotlinがデフォルトで提供するもの。
* [サードパーティライブラリ](#third-party-libraries): Kotlinで使用するために追加の設定が必要な、その他のすべてのネイティブライブラリ。

これら2種類のネイティブライブラリには、それぞれ異なる互換性の特徴があります。

### プラットフォームライブラリ {id="platform-libraries"}

[_プラットフォームライブラリ_](native-platform-libs.md)は、Kotlin/Nativeコンパイラに同梱されています。
そのため、プロジェクトで異なるバージョンのKotlinを使用すると、プラットフォームライブラリのバージョンも異なることになります。
Appleターゲット（iOSなど）の場合、プラットフォームライブラリは特定のコンパイラバージョンがサポートするXcodeのバージョンに基づいて生成されます。

Xcode SDKに同梱されているネイティブライブラリAPIは、Xcodeのバージョンごとに変更されます。
これらの変更がネイティブ言語内ではソースおよびバイナリ互換性を維持していたとしても、相互運用（インターロップ）の実装の都合上、Kotlinにとっては破壊的変更（breaking change）になる可能性があります。

その結果、プロジェクト内のKotlinバージョンを更新すると、プラットフォームライブラリに破壊的変更がもたらされる可能性があります。これは以下の2つのケースで問題となることがあります。

* プラットフォームライブラリにソースコードの破壊的変更があり、プロジェクト内のソースコードのコンパイルに影響を与える場合。通常、これは簡単に修正できます。
* プラットフォームライブラリにバイナリ破壊的変更があり、一部の依存関係に影響を与える場合。通常、簡単な回避策はなく、ライブラリの開発者がKotlinバージョンを更新するなどして修正するのを待つ必要があります。

  > このようなバイナリの非互換性は、リンク時の警告やランタイム例外として現れます。
  > コンパイル時にこれらを検出したい場合は、コンパイラオプション[`-Xpartial-linkage-loglevel=ERROR`](whatsnew19.md#library-linkage-in-kotlin-native)を使用して、警告をエラーに格上げしてください。
  >
  {style="note"}

JetBrainsチームがプラットフォームライブラリの生成に使用されるXcodeのバージョンを更新する際は、プラットフォームライブラリでの破壊的変更を回避するために相応の努力を行っています。破壊的変更が発生する可能性がある場合は常に影響分析を実施し、（影響を受けるAPIがあまり使われていないため）特定の変更を無視するか、アドホックな修正を適用するかを判断します。

プラットフォームライブラリで破壊的変更が起こるもう1つの潜在的な理由は、ネイティブAPIをKotlinに変換するアルゴリズムの変更です。JetBrainsチームは、このようなケースでも破壊的変更を避けるために相応の努力を行っています。

#### プラットフォームライブラリの新しいObjective-Cクラスの使用 {id="using-new-objective-c-classes-from-platform-libraries"}

Kotlinコンパイラは、指定したデプロイターゲット（deployment target）で利用できないObjective-Cクラスの使用を防ぐことはしません。

例えば、デプロイターゲットがiOS 17.0であるにもかかわらず、iOS 18.0で初めて登場したクラスを使用した場合、コンパイラは警告を出さず、iOS 17.0のデバイス上でアプリの起動中にクラッシュする可能性があります。さらに、このようなクラッシュは該当するコードが実行されない場合でも発生するため、バージョンチェックで保護するだけでは不十分です。

詳細については、[強いリンク（Strong linking）](native-objc-interop.md#strong-linking)を参照してください。

### サードパーティライブラリ {id="third-party-libraries"}

システムのプラットフォームライブラリに加えて、Kotlin/Nativeではサードパーティのネイティブライブラリをインポートすることもできます。
例えば、[CocoaPods連携](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-overview.html)を使用したり、[cinterops設定](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#cinterops)をセットアップしたりできます。

#### Xcodeバージョンが一致しないライブラリのインポート {id="importing-libraries-with-mismatched-xcode-version"}

サードパーティのネイティブライブラリをインポートすると、Xcodeのバージョン差異による互換性の問題が発生する可能性があります。

ネイティブライブラリを処理する際、コンパイラは通常、ローカルにインストールされているXcodeのヘッダーファイルを使用します。これは、ほぼすべてのネイティブライブラリのヘッダーがXcodeから提供される「標準」ヘッダー（例えば`stdint.h`）をインポートしているためです。

そのため、XcodeのバージョンがKotlinへのネイティブライブラリのインポートに影響を与えます。これは、サードパーティのネイティブライブラリを使用している場合に[Mac以外のホストからAppleターゲットへのクロスコンパイル](https://kotlinlang.org/docs/multiplatform/multiplatform-publish-lib-setup.html#compilation-for-apple-targets)が依然として不可能な理由の1つでもあります。

Kotlinの各バージョンには、最も互換性の高い単一のXcodeバージョンが存在します。これが推奨バージョンであり、対応するKotlinバージョンに対して最も手厚くテストされています。特定のXcodeバージョンとの互換性は、[互換性テーブル](https://kotlinlang.org/docs/multiplatform/multiplatform-compatibility-guide.html#version-compatibility)で確認してください。

推奨より新しい、あるいは古いXcodeバージョンを使用することも多くの場合可能ですが、問題が発生する可能性があり、通常はサードパーティのネイティブライブラリのインポートに影響します。

##### 推奨バージョンより新しいXcodeの場合 {id="xcode-version-is-newer-than-recommended"}

推奨バージョンよりも新しいXcodeを使用すると、一部のKotlin機能が動作しなくなる可能性があります。サードパーティのネイティブライブラリのインポートは、これによって最も大きな影響を受けます。サポートされていないバージョンのXcodeでは、まったく機能しないことも珍しくありません。

##### 推奨バージョンより古いXcodeの場合 {id="xcode-version-is-older-than-recommended"}

通常、Kotlinは古いXcodeバージョンでも問題なく動作します。ただし、まれに問題が発生することがあり、大抵は以下のいずれかの結果になります。

* [KT-71694](https://youtrack.jetbrains.com/issue/KT-71694)のように、Kotlin APIが存在しない型を参照してしまう。
* システムライブラリの型が、ネイティブライブラリのKotlin APIに含まれてしまう。この場合、プロジェクトは正常にコンパイルされますが、ネイティブライブラリのパッケージにシステムのネイティブ型が追加されてしまいます。その結果、例えばIDEのコード補完にその型が予期せず表示されるようになります。

古いXcodeバージョンでKotlinライブラリが正常にコンパイルできる場合、[KotlinライブラリのAPIでサードパーティライブラリの型を使用](#using-native-types-in-library-api)していない限り、安全に公開（パブリッシュ）できます。

#### 推移的なサードパーティネイティブ依存関係の使用 {id="using-a-transitive-third-party-native-dependency"}

プロジェクト内のKotlinライブラリが実装の一部としてサードパーティのネイティブライブラリをインポートしている場合、プロジェクトからもそのネイティブライブラリにアクセスできるようになります。
これは、Kotlin/Nativeが`api`と`implementation`という依存関係のタイプを区別せず、ネイティブライブラリが常に`api`依存関係として扱われるためです。

このような推移的（transitive）なネイティブ依存関係を使用すると、より多くの互換性の問題が発生しやすくなります。
例えば、Kotlinライブラリの開発者が変更を加えることでネイティブライブラリのKotlin表現に非互換性が生じ、Kotlinライブラリを更新した際に互換性の問題が発生する可能性があります。

そのため、推移的な依存関係に依存するのではなく、同じネイティブライブラリとの相互運用性を直接設定してください。その際、互換性の問題を防止するために[カスタムパッケージ名を使用する](#use-custom-package-name)のと同様に、そのネイティブライブラリに別のパッケージ名を使用してください。

#### ライブラリAPIでのネイティブ型の使用 {id="using-native-types-in-library-api"}

Kotlinライブラリを公開する場合は、ライブラリAPIでネイティブ型を公開することに注意してください。互換性やその他の問題を修正するために、将来的にこのような使用法に破壊的変更が加えられる可能性があり、ライブラリのユーザーに影響が及ぶことになります。

Kotlinライブラリがネイティブライブラリに対する拡張機能を提供することを主眼としている場合など、ライブラリの目的上APIでネイティブ型を使用することが不可避なケースもあります。そうでない場合は、ライブラリAPIでのネイティブ型の使用を避けるか、最小限に抑えてください。

この推奨事項はライブラリAPIにおけるネイティブ型の使用にのみ適用され、アプリケーションコードには関係ありません。また、ライブラリの内部実装にも適用されません。例：

```kotlin
// 特に注意が必要です！ライブラリAPIでネイティブ型が使用されています:
public fun createUIView(): UIView
public fun handleThirdPartyNativeType(c: ThirdPartyNativeType)

// 通常通りの注意で問題ありません。ライブラリAPIでネイティブ型は使用されていません:
internal fun createUIViewController(): UIViewController
public fun getDate(): String = NSDate().toString()
```

#### サードパーティライブラリを使用するライブラリの公開 {id="publishing-a-library-that-uses-third-party-library"}

サードパーティのネイティブライブラリを使用するKotlinライブラリを公開する場合は、互換性の問題を回避するためにいくつかの対策を講じることができます。

##### カスタムパッケージ名の使用 {id="use-custom-package-name"}

サードパーティのネイティブライブラリにカスタムパッケージ名を使用することで、互換性の問題を防ぐのに役立ちます。

ネイティブライブラリがKotlinにインポートされると、Kotlinのパッケージ名が割り当てられます。これが一意（ユニーク）でない場合、ライブラリのユーザー側で競合が発生する可能性があります。例えば、ユーザーのプロジェクト内の他の場所や他の依存関係で同じパッケージ名を使用してネイティブライブラリがインポートされている場合、それら2つの使用箇所が衝突（clash）します。

そのような場合、コンパイルが`Linking globals named '...': symbol multiply defined!`というエラーで失敗することがあります。ただし、他のエラーが発生する場合や、正常にコンパイルが通ってしまう場合もあります。

サードパーティのネイティブライブラリにカスタム名を使用するには：

* CocoaPods連携を通じてネイティブライブラリをインポートする場合は、Gradleビルドスクリプトの`pod {}`ブロック内にある[`packageName`](https://kotlinlang.org/docs/multiplatform/multiplatform-cocoapods-dsl-reference.html#pod-function)プロパティを使用します。
* `cinterops`設定でネイティブライブラリをインポートする場合は、設定ブロック内の[`packageName`](https://kotlinlang.org/docs/multiplatform/multiplatform-dsl-reference.html#cinterops)プロパティを使用します。

##### 古いKotlinバージョンとの互換性の確認 {id="check-compatibility-with-older-kotlin-versions"}

Kotlinライブラリを公開する際、サードパーティのネイティブライブラリを使用していると、他のKotlinバージョンとのライブラリの互換性に影響を与える可能性があります。具体的には以下のとおりです。

* Kotlin Multiplatformライブラリは、前方互換性（forward compatibility：新しいコンパイラでコンパイルされたライブラリを古いコンパイラで使用できること）を保証していません。

  実際には動作するケースもありますが、ネイティブライブラリを使用すると前方互換性がさらに制限される可能性があります。

* Kotlin Multiplatformライブラリは、後方互換性（backward compatibility：古いバージョンで生成されたライブラリを新しいコンパイラで使用できること）を提供しています。

  Kotlinライブラリ内でネイティブライブラリを使用しても、通常は後方互換性には影響しません。しかし、コンパイラのバグが互換性に影響を及ぼす可能性が高くなります。

##### 静的ライブラリの埋め込みの回避 {id="avoid-embedding-static-libraries"}

ネイティブライブラリをインポートする際、コンパイラオプション`-staticLibrary`または`.def`ファイルの`staticLibraries`プロパティを使用して、関連付けられた[静的ライブラリ](native-definition-file.md#include-a-static-library)（`.a`ファイル）を含めることが可能です。その場合、ライブラリのユーザーはネイティブの依存関係やリンカーオプションを扱う必要がなくなります。

しかし、含まれている静的ライブラリの使用方法を設定することは一切できません（除外することも、置換・代替することもできません）。そのため、ユーザーは同じ静的ライブラリを含む他のKotlinライブラリとの潜在的な競合を解決したり、バージョンを調整したりすることができなくなります。

### ネイティブライブラリサポートの進化 {id="evolution-of-native-library-support"}

現在、KotlinプロジェクトでCおよびObjective-Cを使用すると互換性の問題が発生する可能性があり、その一部はこのガイドに記載されています。これらを修正するために将来的に破壊的変更が必要になる場合があり、それ自体もまた互換性の問題の一因となります。

## Swiftライブラリのインポート {id="swift-library-import"}

Kotlin/Nativeは、純粋なSwiftライブラリの直接インポートをサポートしていません。ただし、これを回避するための方法がいくつかあります。

1つの方法は、手動でObjective-Cブリッジング（bridging）を使用することです。このアプローチでは、カスタムのObjective-Cラッパーと`.def`ファイルを作成し、cinteropを通じてそれらのラッパーを使用する必要があります。

ただし、ほとんどの場合は_逆インポート（reverse import）_アプローチを使用することをお勧めします。これは、Kotlin側で期待される動作を定義し、Swift側で実際の機能を実装して、それをKotlin側に渡すという方法です。

期待される動作は、以下のいずれかの方法で定義できます。

* インターフェースを作成する。インターフェースベースのアプローチは、複数の関数を扱う場合やテスタビリティの面でより拡張性に優れています。
* Swiftのクロージャを使用する。迅速なプロトタイプ作成には適していますが、状態を保持できないなどの制限があります。
* [Swift export](native-swift-export.md)を使用する。Objective-Cのブリッジングなしで、KotlinのインターフェースをSwiftで直接実装し、そのSwiftオブジェクトをKotlinに戻すことができます。

[CryptoKit](https://developer.apple.com/documentation/cryptokit/) SwiftライブラリをKotlinプロジェクトに逆インポートする以下の例を考えてみましょう。

<tabs>
<tab title="Interface">

1. Kotlin側で、KotlinがSwiftに期待する内容を記述したインターフェースを作成します。

   ```kotlin
   // CryptoProvider.kt
   interface CryptoProvider {
       fun hashMD5(input: String): String
   }
   ```

2. Kotlin側で、プラットフォーム固有の実装を`MainViewController`から`App` Composableに関数パラメータとして渡し、必要な場所で使用します。

   ```kotlin
   // App.kt
   @Composable
   fun App(cryptoProvider: CryptoProvider) {
       // UI内での使用例
       val hashed = cryptoProvider.hashMD5("Hello, world!")
       androidx.compose.material3.Text("Compose: $hashed")
   }
   ```

   ```kotlin
   // MainViewController.kt
   fun MainViewController(cryptoProvider: CryptoProvider) = ComposeUIViewController {
       App(cryptoProvider)
   }
   ```

3. Swift側で、純粋なSwiftライブラリであるCryptoKitを使用してMD5ハッシュ機能を実装します。

   ```swift
   // iosApp/ContentView.swift
   import CryptoKit
  
   class IosCryptoProvider: CryptoProvider {
       func hashMD5(input: String) -> String {
           guard let data = input.data(using: .utf8) else { return "failed" }
           return Insecure.MD5.hash(data: data).description
       }
   }
   ```

4. Swiftの実装をKotlinコンポーネントに渡します。

   ```swift
   // iosApp/ContentView.swift
   struct ComposeView: UIViewControllerRepresentable {
       func makeUIViewController(context: Context) -> UIViewController {
           // Kotlin UIのエントリポイントにSwiftの実装を注入する
           MainViewControllerKt.MainViewController(cryptoProvider: IosCryptoProvider())
       }

       func updateUIViewController(_ uiViewController: UIViewController, context: Context) {}
   }
   ```

</tab>
<tab title="Swift closures">

1. Kotlin側で関数パラメータを宣言し、必要な場所で使用します。

    ```kotlin
    // App.kt
    @Composable
    fun App(md5Hasher: (String) -> String) {
        // UI内での使用例
        val hashed = md5Hasher("Hello, world!")
        androidx.compose.material3.Text("Compose: $hashed")
    }
    ```

    ```kotlin
    // MainViewController.kt
    fun MainViewController(md5Hasher: (String) -> String) = ComposeUIViewController {
        App(md5Hasher)
    }
    ```

2. Swift側でCryptoKitライブラリを使用してMD5ハッシャーを構築し、それをクロージャとして渡します。

    ```swift
    // iosApp/ContentView.swift
    import CryptoKit
    import SwiftUI

    struct ComposeView: UIViewControllerRepresentable {
        func makeUIViewController(context: Context) -> UIViewController {
            MainViewControllerKt.MainViewController(md5Hasher: { input in
                guard let data = input.data(using: .utf8) else { return "failed" }
                return Insecure.MD5.hash(data: data).description
            })
        }

        func updateUIViewController(_ uiViewController: UIViewController, context: Context) {}
    }
    ```

</tab>
<tab title="Swift export">

Swift exportを使用すると、SwiftクラスがKotlinのインターフェースを直接実装できるようになります。SwiftクラスはKotlinランタイムの`KotlinBase`クラスを継承します（以下はCryptoKitライブラリの例です）。

1. Kotlin側で、インターフェースとそれを受け取る関数を宣言します。

   ```kotlin
   // CryptoProvider.kt
   interface CryptoProvider {
       fun hashMD5(input: String): String
   }

   fun processHash(provider: CryptoProvider, input: String): String = provider.hashMD5(input)
   ```

2. Swift側で`KotlinBase`を継承し、純粋なSwiftのCryptoKitライブラリを使用してインターフェースを実装し、そのオブジェクトをKotlinに渡します。

   ```swift
   // iosApp/ContentView.swift
   import CryptoKit
   import Shared
   import KotlinRuntime

   final class IosCryptoProvider: KotlinBase, CryptoProvider {
       func hashMD5(input: String) -> String {
           guard let data = input.data(using: .utf8) else { return "failed" }
           return Insecure.MD5.hash(data: data).description
       }
   }

   let provider = IosCryptoProvider()

   // Kotlinの関数を呼び出し、それがSwift側のhashMD5()をコールバックする
   print(processHash(provider: provider, input: "Hello, world!"))
   ```

KotlinがSwiftオブジェクトを受け取ると、通常のKotlinインターフェースの実装として扱われ、Swiftコードが直接呼び出されます。

</tab>
</tabs>

より複雑なプロジェクトでは、Swiftの実装をKotlinに渡すために依存性の注入（DI: Dependency Injection）を使用すると便利です。
詳細については、[依存関係注入フレームワーク（Dependency injection framework）](https://kotlinlang.org/docs/multiplatform/multiplatform-connect-to-apis.html#dependency-injection-framework)を参照するか、[Koinフレームワーク](https://insert-koin.io/docs/reference/koin-mp/kmp/)のドキュメントを確認してください。