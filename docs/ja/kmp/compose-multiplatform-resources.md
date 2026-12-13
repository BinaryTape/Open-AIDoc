[//]: # (title: リソースの概要)
<web-summary>Compose Multiplatform でのリソースの扱い方について説明します。</web-summary>

Compose Multiplatform は、サポートされているすべてのプラットフォーム間で共通コードからリソースにアクセスするための専用リソースライブラリ（`org.jetbrains.compose.components:components-resources`）および Gradle プラグインのサポートを提供しています。
リソースとは、画像、フォント、文字列など、アプリケーションで使用できる静的コンテンツのことです。

Compose Multiplatform でリソースを扱う際は、現在の以下の仕様・制限事項を考慮してください。

* ほぼすべてのリソースは、呼び出し元スレッドで同期的に読み込まれます。
  唯一の例外は、非同期で読み込まれる raw ファイルと [Web リソース](compose-web-resources.md) です。
* リソースが存在しない場合、以下のケースを除き、すべてのプラットフォームでエラーが発生します。
  * Web では、リソースの読み込みに失敗した場合、`painterResource()` や `stringResource()` などのコンポーザブルは空のプレースホルダーを表示します。
  * iOS および Web では、[`Res.getUri()`](compose-multiplatform-resources-usage.md#accessing-multiplatform-resources-from-external-libraries) はリソースが存在するかどうかを確認しません。
* 長時間の動画など、サイズの大きい raw ファイルをストリームとして読み込むことはまだサポートされていません。
  ファイルを個別にシステム API（たとえば [kotlinx-io](https://github.com/Kotlin/kotlinx-io) ライブラリなど）へ渡すには、[`getUri()`](compose-multiplatform-resources-usage.md#accessing-multiplatform-resources-from-external-libraries) 関数を使用してください。

Compose Multiplatform でのリソースの扱い方について詳しくは、以下の主要セクションを参照してください。

* [マルチプラットフォームリソースのセットアップと設定](compose-multiplatform-resources-setup.md)

  `resources` ライブラリの依存関係を追加し、アプリがアクセスできるようにすべきすべてのリソースをセットアップします。

* [アプリでのマルチプラットフォームリソースの使用](compose-multiplatform-resources-usage.md)

  自動生成されたアクセサーを使用して、UI コードから直接リソースにアクセスする方法を学びます。

* [ローカルリソース環境](compose-resource-environment.md)
  
  アプリ内テーマや言語など、アプリのリソース環境を管理します。