[//]: # (title: Swift exportを使用したSwiftとの相互運用性)

<primary-label ref="beta"/>

Kotlinは、現在ベータ版であるSwift exportを通じてSwiftとの相互運用性を提供します。Swift exportを使用すると、Kotlinのソースコードを直接エクスポートしてSwiftから慣用的にKotlinコードを呼び出すことができるようになり、Objective-Cヘッダーが不要になります。

Swift exportは、Appleターゲット向けのマルチプラットフォーム開発を効率化します。例えば、トップレベル関数、sealed階層、または`kotlinx.coroutines`のFlowを含むGradleプロジェクトがある場合、Swift exportはクリーンでプロジェクト固有のインポートを備えた慣用的なSwift APIを生成し、Objective-Cの分かりにくいアンダースコアやマングルされた名前を排除します。

Swift exportの主な機能は以下のとおりです：

* **マルチモジュールサポート**。各Gradleプロジェクトは個別のSwiftモジュールとしてエクスポートされるため、関数呼び出しが簡素化されます。
* **sealed階層**。Swift exportは各sealed型に対して`sealedType()`関数を生成し、Swiftでの網羅的な`switch`文を可能にします。
* **パッケージサポート**。エクスポート中もKotlinパッケージが明示的に保持されるため、生成されたSwiftコード内での名前の衝突を防ぎます。
* **SwiftPMサポート**。Swift exportは、iOSプロジェクトで利用できるSwiftパッケージを生成できます。
* **型エイリアス**。Kotlinの型エイリアスがエクスポートされてSwiftでも保持され、コードの可読性が向上します。
* **プリミティブ型の強化されたNull可能性**。Null可能性を保持するために`Int?`のような型を`KotlinInt`などのラッパークラスにボクシングする必要があったObjective-C相互運用とは異なり、Swift exportはNull可能性の情報を直接変換します。
* **オーバーロード**。SwiftからKotlinのオーバーロードされた関数を曖昧さなしで呼び出すことができます。
* **コラプス（折りたたみ）ルール**。`rootPackage`プロパティを使用して、生成されたSwiftコードから共通のパッケージプレフィックスを削除できます。
* **モジュール名のカスタマイズ**。KotlinプロジェクトのGradle設定で、生成されるSwiftモジュール名をカスタマイズできます。
* **並行処理のサポート**。SwiftからサスペンドするKotlinコードをシームレスに呼び出したり、`kotlinx.coroutines`のFlowをSwiftの`AsyncSequence`として標準でエクスポートしたりできます。
* **[言語間継承](native-swift-export-mappings.md#cross-language-inheritance)**。SwiftからKotlinのインターフェースを実装したりKotlinクラスをサブクラス化したりできるため、[リバースインポート](native-lib-import-stability.md#swift-library-import)パターンが可能になります。

## Swift exportとObjective-C相互運用の選択 {id="choose-between-swift-export-and-objective-c-interop"}

Swift exportはKotlinコードをコンパイルし、エクスポートされたモジュール用のSwift APIを生成します。エクスポートグラフを解決し、モジュールとその依存関係に対するSwift宣言を生成して、Xcodeが利用するSwiftパッケージまたは静的ライブラリを作成します。エクスポートされた各GradleモジュールはSwiftモジュールになります。Objective-C相互運用とは異なり、Swift exportはObjective-Cフレームワークを通じてKotlinを公開しません。生成されたAPIは、Kotlinの宣言をObjective-Cヘッダー経由でルーティングするのではなく、直接Swiftにマップします。

以下のような場合はSwift exportを選択してください：

* エクスポートされた各Gradleモジュールに対して個別のSwiftモジュールが必要な場合。
* Objective-Cフレームワークではなく、ネイティブなSwift APIが必要な場合。
* モダンなSwift Concurrency、`AsyncSequence`、および言語間継承の直接的なサポートが必要な場合。
* Kotlin 2.5.0以降、Xcode 16以降、Appleデプロイメントターゲット（iOSおよびtvOS 18.0以降、macOS 15.0以降、watchOS 11.0以降）などの最小要件を満たせる場合。

以下のような場合はObjective-C相互運用を維持してください：

* プロジェクトが依然としてCocoaPodsまたは既存のObjective-Cフレームワークに依存している場合。
* アプリがiOS 18.0、macOS 15.0、tvOS 18.0、またはwatchOS 11.0未満のAppleデプロイメントターゲットをサポートしなければならない場合。
* Kotlin/Nativeを呼び出すObjective-Cコードがある場合。Objective-C相互運用では、生成されたObjective-CヘッダーをObjective-CとSwiftの両方から呼び出すことができますが、Swift exportはSwiftからしか呼び出すことができません。
* 移行に必要なすべてのSwift呼び出し元の書き換えを行う準備がまだできていない場合。

Swift exportとObjective-C相互運用は同じGradleモジュール内で共存できますが、両方を同じXcodeターゲットにリンクしないでください。2つのKotlinランタイムが組み込まれてしまいます。プロジェクトに複数のAppleターゲットがある場合は、1つずつ移行してください。

<p></p> <!-- workaround for MRK057: Paragraph can only contain inline elements -->
<panels columns="2">
    <panel>
        <title>セットアップ</title>
        <p>マルチプラットフォームプロジェクトでSwift exportをセットアップします。</p>
        <a href="native-swift-export-setup.md" as="button" icon="arrow-right" icon-position="right">セットアップ</a>
    </panel>
    <panel>
        <title>移行</title>
        <p>Objective-C相互運用からSwift exportへ移行します。</p>
        <a href="native-swift-export-migration-guide.md" as="button" icon="arrow-right" icon-position="right">移行</a>
    </panel>
</panels>

Kotlinの概念がSwiftにどのようにマッピングされるかの詳細については、[KotlinとSwift間のマッピング](native-swift-export-mappings.md)を参照してください。
Swift exportの設定とKotlinからSwiftへのマッピングの実行可能なサンプルとして、[`swift-export-sample`](https://github.com/Kotlin/swift-export-sample)プロジェクトをご確認ください。

## フィードバックの送信 {id="leave-feedback"}

KotlinとSwift間の相互運用性を向上させるため、今後のKotlinリリースでSwift exportを拡張し安定化させる予定です。フィードバックは以下からお寄せいただけます：

* Kotlin Slack – [招待を受け取る](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up?_gl=1*ju6cbn*_ga*MTA3MTk5NDkzMC4xNjQ2MDY3MDU4*_ga_9J976DJZ68*MTY1ODMzNzA3OS4xMDAuMS4xNjU4MzQwODEwLjYw)
  して、[#swift-export](https://kotlinlang.slack.com/archives/C073GUW6WN9)チャンネルに参加してください。
* [YouTrack](https://kotl.in/issue)で問題を報告する。

## 次のステップ {id="what-s-next"}

* [プロジェクトにSwift exportをセットアップする](native-swift-export-setup.md)
* [Kotlinの宣言がSwiftにどのようにマッピングされるかを確認する](native-swift-export-mappings.md)
* [Objective-C相互運用からSwift exportへ移行する](native-swift-export-migration-guide.md)