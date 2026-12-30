# Chat Client API

`ChatClient` は、AIモデルと通信するための流暢なAPI（fluent API）を提供します。
同期型およびストリーミング型の両方のプログラミングモデルをサポートしています。

::: info
`ChatClient` における命令型とリアクティブプログラミングモデルの併用については、本ドキュメント末尾の [実装上の注意](./index.md#_implementation_notes) を参照してください。
:::

この流暢なAPIには、AIモデルへの入力として渡される [Prompt](../prompts/index.md#_prompt) の構成要素を組み立てるためのメソッドが用意されています。
`Prompt` には、AIモデルの出力や動作をガイドするための指示テキストが含まれます。
APIの観点からは、プロンプトはメッセージのコレクションで構成されます。

AIモデルは主に2種類のメッセージを処理します。ユーザーからの直接的な入力であるユーザーメッセージと、会話を誘導するためにシステムによって生成されるシステムメッセージです。

これらのメッセージには多くの場合プレースホルダーが含まれており、ユーザーの入力に基づいて実行時に置換され、その入力に対するAIモデルの応答をカスタマイズします。

また、使用するAIモデルの名前や、生成される出力のランダム性や創造性を制御する temperature 設定など、指定可能な Prompt オプションも存在します。

## 実装上の注意 {#_implementation_notes}

`ChatClient` において命令型とリアクティブのプログラミングモデルを併用している点は、このAPIの独自の特徴です。
通常、アプリケーションはリアクティブまたは命令型のいずれか一方であり、両方が混在することはありません。

- Ollama や Mistral AI など、Spring の `RestClient` と `WebClient` をベースに構築されたプロバイダーは、通常の呼び出しに `RestClient` を、ストリーミングに `WebClient` を使用します。
  HTTPクライアントをカスタマイズする場合は、両方を設定してください。
  これらのプロバイダーを使用してストリーミングを行う命令型アプリケーションには、リアクティブスタック（例: `spring-boot-starter-webflux`）が必要です。
  これらの非ストリーミング呼び出しは、リアクティブアプリケーション内であってもブロック（ブロッキング処理）されます。
- OpenAI、Anthropic、Google GenAI など、ベンダーSDKをベースに構築されたプロバイダーは、呼び出しとストリーミングの両方にSDK独自のHTTPクライアントを使用するため、`RestClient` も `WebClient` も必要ありません。
- ツール呼び出し（Tool calling）は命令型です。ツールはブロッキングで実行され、ストリーミング呼び出し時には Reactor の bounded elastic スケジューラー上で実行されます。
- 組み込みの Advisor は、標準の呼び出しではブロッキング操作を実行し、ストリーミング呼び出しではノンブロッキング操作を実行します。
  Advisor のストリーミング呼び出しで使用される Reactor Scheduler は、各 Advisor クラスの Builder を介して設定できます。

## このセクションの内容 {#_in_this_section}

- [クライアントの作成と呼び出し](./basics.md)
- [レスポンスとストリーミング](./responses.md)
- [デフォルト値と変更（Mutation）](./defaults.md)
- [複数のチャットモデルの利用](./multiple-models.md)
- [メッセージメタデータ](./metadata.md)
- [Advisor とメモリ](./advisors.md)
- [レスポンスメタデータとトークン使用量](./response-metadata.md)

`ChatClient` をベースにエージェントを構築する方法については、[Agents](../agents/index.md) セクションの [Agent with ChatClient](../agents/chat-client.md) を参照してください。