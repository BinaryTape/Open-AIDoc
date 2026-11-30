[//]: # (title: カスタムコンパイラープラグイン)

> KotlinコンパイラープラグインAPIは不安定（unstable）であり、リリースごとに破壊的変更が導入されます。
> 
{style="warning"}

コンパイラープラグインはコンパイルプロセスにフックし、コンパイラー自体を変更することなく、コンパイル中のコードを解析または変更します。例えば、コードにアノテーションを付加したり、他のフレームワークやAPIとの互換性を持たせるために新しいコードを生成したりできます。

独自のカスタムコンパイラープラグインを作成する前に、ユースケースに適したプラグインがすでに存在しないか、[利用可能なコンパイラープラグインの一覧](compiler-plugins-overview.md)を確認してください。

また、目的を達成するために [Kotlin Symbol Processing (KSP) API](ksp-overview.md) や [Android lint](https://developer.android.com/studio/write/lint) などの外部リンターを使用できるかどうかも確認できます。

それでも必要なものが見つからない場合は、カスタムコンパイラープラグインを作成できます。ただし、KotlinコンパイラープラグインAPIは**不安定（unstable）**であることに注意してください。コンパイラーの新しいリリースごとに破壊的変更が導入されるため、継続的なメンテナンスに多大な労力を費やす必要があります。

### Kotlinコンパイラーとコンパイラープラグイン {id="the-kotlin-compiler-and-compiler-plugins"}

<p></p> <!-- workaround for MRK057: Paragraph can only contain inline elements-->
<list columns="2">
    <li>
        <p></p>
        <br/>
        <img src="compiler-stages.svg" width="400" alt="Kotlin compiler stages"/>
    </li>
    <li>
        <p>Kotlinコンパイラーの処理の流れ：</p>
        <ol>
            <li>ソースコードをパースし、構造化された構文木に変換します。</li>
            <li>コードの意味の特定、名前解決、型チェック、可視性ルールの適用を行い、コードを解析・解決（resolve）します。</li>
            <li>ソースコードとマシンコードの架け橋となるデータ構造である中間表現（IR: Intermediate Representation）を生成します。</li>
            <li>IRを段階的に、より単純な形式へと変換（Lowering）します。</li>
            <li>LoweringされたIRを、JVMバイトコード、JavaScript、ネイティブマシンコードなどのターゲット固有の出力に変換します。</li>
        </ol>
    </li>
</list>

プラグインはフロントエンドAPIを通じて初期のコンパイラーステージに介入し、コンパイラーがコードを解決する方法を変更できます。
例えば、プラグインはアノテーションを追加したり、本文（body）を持たない新しいメソッドを導入したり、可視性修飾子を変更したりできます。これらの変更はIDE内にも反映されます。

プラグインはバックエンドAPIを通じて後続のステージに介入し、宣言の動作を変更することもできます。これらの変更は、コンパイル完了後に生成されるバイナリに現れます。

実際には、コンパイラープラグインは解析と解決からコード生成に至るまでのステージに介入し、フロントエンドとバックエンドの両方をカバーします。例えば、フロントエンド部分が宣言を生成し、バックエンド部分がそれらの宣言に本文を追加します。

![Kotlin compiler stages with plugins](compiler-stages-with-plugins.svg){width=650}

[Kotlin serializationプラグイン](https://github.com/Kotlin/kotlinx.serialization)が良い例です。このプラグインのフロントエンド部分は、コンパニオンオブジェクトやシリアライザー関数を追加し、名前の競合を防ぐためのチェックを行います。バックエンド部分は、`KSerializer` オブジェクトを通じて目的のシリアライズ動作を実装します。

### Kotlinコンパイラープラグインのテンプレート {id="kotlin-compiler-plugin-template"}

カスタムコンパイラープラグインの作成を始めるには、[Kotlinコンパイラープラグインテンプレート](https://github.com/Kotlin/compiler-plugin-template)を使用できます。
その後、フロントエンドおよびバックエンドのプラグインAPIから拡張ポイントを登録します。

> 現在、カスタムコンパイラープラグインは [Gradle](gradle.md) を使用してのみ開発できます。
> 
{style="note"}

### フロントエンドプラグインAPI {id="frontend-plugin-api"}

フロントエンド中間表現（FIR: frontend intermediate representation）とも呼ばれるフロントエンドプラグインAPIには、解決処理をカスタマイズするための以下の特殊な拡張ポイントが用意されています。

| 拡張機能名 | 説明 |
|---|---|
| [`FirAdditionalCheckersExtension`](https://github.com/JetBrains/kotlin/blob/master/compiler/fir/checkers/src/org/jetbrains/kotlin/fir/analysis/extensions/FirAdditionalCheckersExtension.kt) | カスタムのコンパイラーチェッカーを追加します。 |
| [`FirDeclarationGenerationExtension`](https://github.com/JetBrains/kotlin/blob/master/compiler/fir/providers/src/org/jetbrains/kotlin/fir/extensions/FirDeclarationGenerationExtension.kt) | 新しい宣言を生成します。 |
| [`FirExtensionSessionComponent`](https://github.com/JetBrains/kotlin/blob/master/compiler/fir/tree/src/org/jetbrains/kotlin/fir/extensions/FirExtensionSessionComponent.kt) | プラグインの他の部分で使用されるカスタムコンポーネントを `FirSession` に登録します。 |
| [`FirFunctionTypeKindExtension`](https://github.com/JetBrains/kotlin/blob/master/compiler/fir/tree/src/org/jetbrains/kotlin/fir/extensions/FirFunctionTypeKindExtension.kt) | 新しい関数型のファミリを定義します。 |
| [`FirMetadataSerializerPlugin`](https://github.com/JetBrains/kotlin/blob/master/compiler/fir/fir-serialization/src/org/jetbrains/kotlin/fir/serialization/FirMetadataSerializerPlugin.kt) | 宣言のメタデータへの情報の読み書きを行います。 |
| [`FirStatusTransformerExtension`](https://github.com/JetBrains/kotlin/blob/master/compiler/fir/resolve/src/org/jetbrains/kotlin/fir/extensions/FirStatusTransformerExtension.kt) | 可視性やモダリティ（modality）などの宣言ステータス属性を変更します。 |
| [`FirSupertypeGenerationExtension`](https://github.com/JetBrains/kotlin/blob/master/compiler/fir/resolve/src/org/jetbrains/kotlin/fir/extensions/FirSupertypeGenerationExtension.kt) | 既存のクラスに新しいスーパータイプを追加します。 |
| [`FirTypeAttributeExtension`](https://github.com/JetBrains/kotlin/blob/master/compiler/fir/tree/src/org/jetbrains/kotlin/fir/extensions/FirTypeAttributeExtension.kt) | 型アノテーションに基づいて、特定の型に特殊な属性を追加します。 |

#### IDEとの統合 {id="ide-integration"}

解決の変更は、コードのハイライトや入力候補などのIDEの動作に影響を与えるため、プラグインがIDEと互換性を持っていることが重要です。IntelliJ IDEAとAndroid Studioの各バージョンには、Kotlinコンパイラーの開発バージョンが含まれています。このバージョンはIDE専用であり、リリースされたKotlinコンパイラーとはバイナリ互換性がありません。
そのため、IDEをアップデートする際には、動作を維持するためにコンパイラープラグインもアップデートする必要があります。この理由から、コミュニティプラグインはデフォルトではロードされません。

カスタムコンパイラープラグインが異なるIDEバージョンで動作することを確認するには、各IDEバージョンに対してテストを実施し、見つかった問題を修正してください。

複数のIDEバージョンのサポートを容易にするため、JetBrainsでは[Kotlinコンパイラープラグイン用の試験的devkit](https://github.com/Kotlin/compiler-plugin-dev-kit)を開発しています。
devkitは今すぐ試すことができ、[課題トラッカー](https://youtrack.jetbrains.com/issue/KT-82617)でフィードバックを共有できます。

### バックエンドプラグインAPI {id="backend-plugin-api"}

> バックエンドプラグインの開発は、IDEやデバッガーのパフォーマンスを低下させずに行うことが難しいため、変更は慎重かつ控えめに行ってください。
> 
{style="warning"}

IRとしても知られるバックエンドプラグインAPIには、単一の拡張ポイント [`IrGenerationExtension`](https://github.com/JetBrains/kotlin/blob/master/compiler/ir/backend.common/src/org/jetbrains/kotlin/backend/common/extensions/IrGenerationExtension.kt) があります。
この拡張ポイントを使用して `generate()` 関数をオーバーライドし、フロントエンドによってすでに生成された宣言に本文を追加したり、既存の宣言の本文を変更したりします。

この拡張ポイントを介して行われた変更は、コンパイラーによって**チェックされません**。この段階でコンパイラーが期待する前提条件を破らないように、細心の注意を払う必要があります。例えば、無効な型や誤った関数参照、正しいスコープ外の参照などを誤って導入してしまう可能性があります。

#### バックエンドプラグインのコードを調べる {id="explore-backend-plugin-code"}

Kotlin serializationプラグインのコードを調べることで、バックエンドプラグインのコンパイラーコードが実際にはどのように記述されているかを確認できます。
例えば、[`SerializableCompanionIrGenerator.kt`](https://github.com/JetBrains/kotlin/blob/master/plugins/kotlinx-serialization/kotlinx-serialization.backend/src/org/jetbrains/kotlinx/serialization/compiler/backend/ir/SerializerIrGenerator.kt) は、主要なシリアライザーメンバーの不足している本文を補完します。その一例が [`generateChildSerializersGetter()`](https://github.com/JetBrains/kotlin/blob/9cfa558902abc13d245c825717026af63ef82dd2/plugins/kotlinx-serialization/kotlinx-serialization.backend/src/org/jetbrains/kotlinx/serialization/compiler/backend/ir/SerializerIrGenerator.kt#L242) 関数で、`KSerializer` 式のリストを収集して配列で返します。

#### バックエンドプラグインコードの問題をチェックする {id="check-your-backend-plugin-code-for-problems"}

バックエンドプラグインコードの問題は、次の3つの方法でチェックできます。

1. **IRの検証**

    IRツリーを構築し、`Xverify-ir` コンパイラーオプションを有効にします。このオプションはコンパイル速度にパフォーマンス上の影響を与えるため、テスト時のみ使用してください。

2. **IR出力のダンプと差分比較**

    コンパイルのIR loweringステージの後に、`-Xphases-to-dump-before=ExternalPackageParentPatcherLowering` コンパイラーオプションを使用してダンプファイルを作成します。JVMバックエンドの場合は、`-Xdump-directory=<your-file-directory>` コンパイラーオプションでダンプ先ディレクトリを設定します。期待されるコードを手動で記述し、別のダンプファイルを生成して、両者を比較して差異がないかを確認します。

3. **コンパイラーコードのデバッグ**

    `convertToIr.kt` ファイルの `convertToIrAndActualize()` 関数にブレークポイントを追加し、コンパイラーをデバッグモードで実行することで、コンパイル中のより詳細な情報を取得できます。

### プラグインのテスト {id="test-your-plugin"}

プラグインを実装したら、十分にテストしてください。[Kotlinコンパイラープラグインテンプレート](https://github.com/Kotlin/compiler-plugin-template) は、[Kotlinコンパイラーテストフレームワーク](https://github.com/JetBrains/kotlin/blob/master/compiler/test-infrastructure/ReadMe.md) を使用するようにあらかじめセットアップされています。
以下のディレクトリにテストを追加できます。

* `compiler-plugin/testData`
* コード生成テスト用の `compiler-plugin/testData/box`
* 診断テスト用の `compiler-plugin/testData/diagnostics`

テストが実行されると、フレームワークは次の処理を行います。

1. テストのソースファイルをパースします（例: [`anotherBoxTest.kt`](https://github.com/Kotlin/compiler-plugin-template/blob/master/compiler-plugin/testData/box/anotherBoxTest.kt)）。
2. ファイルごとにFIRとIRを構築します。
3. これらをテキスト形式のダンプファイルとして出力します（例: [`anotherBoxTest.fir.txt`](https://github.com/Kotlin/compiler-plugin-template/blob/master/compiler-plugin/testData/box/anotherBoxTest.fir.txt) や [`anotherBoxTest.fir.ir.txt`](https://github.com/Kotlin/compiler-plugin-template/blob/master/compiler-plugin/testData/box/anotherBoxTest.fir.ir.txt)）。
4. 以前に作成されたファイルが存在する場合は、それらのファイルと比較します。

これらのファイルを使用して、生成された差分に意図しない変更が含まれていないかを確認できます。問題がなければ、新しいダンプファイルが最新の「ゴールデン（*golden*）ファイル」（今後の変更を比較するための、承認された信頼できるソース）になります。

### サポートを受ける {id="get-help"}

カスタムコンパイラープラグインの開発で問題が発生した場合は、[Kotlin Slack](https://surveys.jetbrains.com/s3/kotlin-slack-sign-up) の [#compiler](https://slack-chats.kotlinlang.org/c/compiler) チャンネルにお問い合わせください。必ず解決できるとはお約束できませんが、可能な限りサポートいたします。