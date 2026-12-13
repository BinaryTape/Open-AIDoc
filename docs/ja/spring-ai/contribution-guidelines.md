---
title: "コントリビューションガイドライン"
---

# コントリビューションガイドライン {#_title}

## コードフォーマットと Javadoc {#_code_formatting_and_javadoc}

PR（プルリクエスト）を送信する前に、以下のコマンドを実行して適切なフォーマットと Javadoc 処理が行われていることを確認してください。

```
./mvnw spring-javaformat:apply javadoc:javadoc -Pjavadoc
```

`-Pjavadoc` は、開発時のビルド時間が長くなるのを避けるために用意された、Javadoc 処理を有効にするプロファイルです。

## 新しい AI モデル実装のコントリビュート {#_contributing_a_new_ai_model_implementation}

このセクションでは、新しい AI モデル実装をコントリビュートする手順の概要を説明します。
AI モデルは多岐にわたり、テキスト入力をテキスト出力に変換するチャットモデルから、テキストの記述から画像を生成する Text-to-Image モデルまで、多様な入力と出力が存在します。
複雑なモデルでは、テキスト、画像、動画を組み合わせてミックスメディア出力を生成するなど、複数の種類の入力と出力を処理する場合もあります。

新しいモデルをコントリビュートするには、以下の手順に従ってください：

1. **低レベルのクライアント API クラスを作成する**: AI モデルに適した既存の Java クライアントがない場合は、低レベルのクライアント API クラスを開発する必要があります。これには多くの場合、`MistralAiApi` クラスと同様に、Spring Framework の `RestClient` クラスを利用することが含まれます。
2. **モデル実装を作成する**
   クライアントが [Generic Model API](https://docs.spring.io/spring-ai/reference/api/generic-model.html) に準拠していることを確認してください。
   モデルの入力と出力がサポートされている場合は、既存のリクエストクラスおよびレスポンスクラスを使用します。
   サポートされていない場合は、Generic Model API 用の新しいクラスを作成し、新しい Java パッケージを設置してください。
   個人を特定できる情報（PII: Personally Identifiable Information）をログ出力する場合は、[`PII_MARKER`](https://github.com/spring-projects/spring-ai/tree/main/spring-ai-core/src/main/java/org/springframework/ai/util/LoggingMarkers.java) Slf4j マーカーでマークしてください。
3. **自動構成（Auto-Configuration）と Spring Boot Starter を実装する**: このステップでは、Spring Boot アプリケーションで新しいモデルを簡単にインスタンス化できるようにするために必要な自動構成と Spring Boot Starter を作成します。
4. **テストを作成する**: すべての新しいクラスには、包括的なテストを用意する必要があります。
   既存のテストは、テストの構成や実装を行う際の有用なリファレンスになります。
5. **コントリビューションのドキュメントを作成する**: ドキュメントが既存のフォーマットに従っていることを確認してください。
   推奨される構成とフォーマットの例については、[Open AI Chat ドキュメント](https://docs.spring.io/spring-ai/reference/api/chat/openai-chat.html) を参照してください。

これらのガイドラインに従うことで、共通の実装およびドキュメントパターンを維持しながら、フレームワークがサポートするモデルの範囲を大幅に拡大することができます。