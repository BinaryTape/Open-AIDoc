---
title: "プロンプト"
---

# プロンプト {#_title}

プロンプトは、AIモデルを誘導して特定の出力を生成させるための入力です。
これらのプロンプトの設計や言い回しは、モデルの応答に大きな影響を与えます。

Spring AIにおけるAIモデルとの最も低レベルな対話において、プロンプトの処理はSpring MVCにおける「View」の管理に多少似ています。
これには、動的コンテンツ用のプレースホルダーを含む広範なテキストを作成することが含まれます。
これらのプレースホルダーは、ユーザーのリクエストやアプリケーション内の他のコードに基づいて置き換えられます。
別の例えとしては、特定の発現（式）のためのプレースホルダーを含むSQLステートメントのようなものです。

Spring AIの進化に伴い、AIモデルと対話するためのより高度な抽象化が導入される予定です。
このセクションで説明する基本的なクラスは、その役割と機能の観点からJDBCに例えることができます。
例えば、`ChatModel` クラスはJDKのコアJDBCライブラリに類似しています。
`ChatClient` クラスは `JdbcClient` に例えることができ、`ChatModel` の上に構築され、`Advisor` を介してモデルとの過去のやり取りを考慮したり、追加のコンテキストドキュメントでプロンプトを補強したり、エージェント的な動作を導入したりするための、より高度な構造を提供します。

プロンプトの構造は、AI分野の中で時間とともに進化してきました。
当初、プロンプトは単純な文字列でした。
時が経つにつれて、AIモデルが認識できる「USER:」のような特定の入力用プレースホルダーが含まれるようになりました。
OpenAIは、AIモデルによって処理される前に複数のメッセージ文字列を異なるロール（役割）に分類することで、プロンプトにさらに多くの構造を導入しました。

## APIの概要 {#_api_overview}

### Prompt {#_prompt}

`Prompt` インスタンスを受け取り、`ChatResponse` を返す `ChatModel` の `call()` メソッドを使用するのが一般的です。

`Prompt` クラスは、体系化された一連の `Message` オブジェクトとリクエスト用の `ChatOptions` を保持するコンテナとして機能します。
各 `Message` はプロンプト内で固有のロールを表し、その内容と意図が異なります。
これらのロールには、ユーザーの問い合わせからAIが生成した応答、関連する背景情報まで、さまざまな要素を含めることができます。
プロンプトは複数のメッセージから構成され、それぞれに対話内で果たすべき特定のロールが割り当てられているため、この構造によってAIモデルとの複雑で詳細な対話が可能になります。

以下は、簡潔にするためにコンストラクタとユーティリティメソッドを省略した、Promptクラスの抜粋です。

```java
public class Prompt implements ModelRequest<List<Message>> {

    private final List<Message> messages;

    private ChatOptions chatOptions;
}
```

#### 便利なメソッド {#_convenience_methods}

`Prompt` クラスには、ロールごとにメッセージへアクセスするための便利なメソッドがいくつか用意されています。

***単一メッセージへのアクセス:***

- `getUserMessage()`: プロンプト内の最後のユーザーメッセージを返します。存在しない場合は空の `UserMessage` を返します。
- `getSystemMessage()`: プロンプト内の最初のシステムメッセージを返します。存在しない場合は空の `SystemMessage` を返します。
- `getLastUserOrToolResponseMessage()`: 最後のユーザーまたはツール応答メッセージを返します。会話の継続性を保つ際に役立ちます。

***複数メッセージへのアクセス:***

- `getUserMessages()`: プロンプト内のすべてのユーザーメッセージのリストを順序を維持して返します。
- `getSystemMessages()`: プロンプト内のすべてのシステムメッセージのリストを順序を維持して返します。

これらのメソッドは、マルチターンの会話を処理する場合や、ロールごとにメッセージを処理する必要がある場合に特に役立ちます。

### Message {#_message}

`Message` インターフェースは、`Prompt` のテキストコンテンツ、メタデータ属性のコレクション、および `MessageType` として知られる分類をカプセル化します。

このインターフェースは次のように定義されています。

```java
public interface Content {

	@Nullable String getText();

	Map<String, Object> getMetadata();
}

public interface Message extends Content {

	MessageType getMessageType();
}
```

マルチモーダルメッセージタイプは、`Media` コンテンツオブジェクトのリストを提供する `MediaContent` インターフェースも実装しています。

```java
public interface MediaContent extends Content {

	List<Media> getMedia();

}
```

`AbstractMessage` のすべてのサブクラスは、そのコンテンツを順序付けられた `MessagePart` エントリのリストとして保持し、`getParts()` から利用できます。
`getText()` は `TextPart` エントリを結合し、`getMedia()`（`UserMessage` 内）はパーツの順序で `MediaPart` エントリを選択するため、この2つのアクセサはパーツに対する有効なビューのままとなります。
したがって、ユーザーメッセージ内ではテキストとメディアを交互に配置できます。モデルに届けるべき順序でパーツを追加してください。

```java
UserMessage message = UserMessage.builder()
    .part(TextPart.of("What is in this picture?"))
    .part(MediaPart.of(image))
    .part(TextPart.of("Answer in one sentence."))
    .build();
```

ビルダーメソッドの `text(…)` と `media(…)` は引き続き機能し、対応するパーツを置き換えるため、`mutate().text(…)` を介して質問を書き直すアドバイザー（Advisor）でもメディアは保持されます。
明示的なパーツのないビルダーは、レガシーな順序（テキストの後にメディア）を生成します。
`AssistantMessage` ビルダーも同じルールに従います。`content(…)`、`toolCalls(…)`、`media(…)` はテキスト、ツール呼び出し、メディアの各パーツをその場で置き換えるため、`mutate().content(…)` は推論やツール呼び出しを移動させることなくテキストを書き直し、`mutate().toolCalls(List.of())` はツール呼び出しを削除します。
同様に、`ToolResponseMessage` ビルダーの `responses(…)` はそのツール結果パーツを置き換えます。
これらのセッターはメッセージ構築時に有効になるため、セッターが呼び出された後にビルダーに追加された同じ型のパーツも置き換えます。
ビルダーにセッターの型のパーツが存在しない場合、新しいパーツは従来の順序で配置されます。すなわち、ツール呼び出しとメディアパーツの前にテキスト、メディアパーツの前にツール呼び出し、最後にメディアが配置されます。
`getMedia()` のリストは変更不可能なビューです。メディアはビルダー経由で追加してください。

`Message` インターフェースの各種実装は、AIモデルが処理できるメッセージのさまざまなカテゴリに対応しています。
モデルは、会話におけるロールに基づいてメッセージカテゴリを区別します。

![The Message API](/spring-ai/spring-ai-message-api.svg)

これらのロールは、以下で説明するように `MessageType` によって効果的にマッピングされます。

#### ロール {#_roles}

各メッセージには特定のロールが割り当てられます。
これらのロールによってメッセージが分類され、プロンプトの各セグメントのコンテキストと目的がAIモデルに対して明確になります。
プロンプトの各部分がインタラクションにおいて個別かつ明確に定義された役割を果たすため、この構造化されたアプローチによってAIとのコミュニケーションのニュアンスと有効性が向上します。

主なロールは次のとおりです。

- システムロール（System Role）: AIの動作や応答スタイルをガイドし、AIがどのように入力を解釈して応答するかについてのパラメータやルールを設定します。会話を開始する前にAIに指示を与えるようなものです。
- ユーザーロール（User Role）: ユーザーの入力（AIに対する質問、コマンド、発言）を表します。このロールはAIの応答の基礎を形成するため、極めて重要です。
- アシスタントロール（Assistant Role）: ユーザーの入力に対するAIの応答です。単なる回答や反応にとどまらず、会話の流れを維持するために不可欠です。システムはAIの過去の応答（「Assistant Role」メッセージ）を追跡することで、一貫性がありコンテキストに適した対話を保証します。アシスタントメッセージには、Function Tool Call（関数のツール呼び出し）リクエスト情報が含まれる場合もあります。これはAIにおける特別な機能のようなもので、会話だけでなく、計算やデータ取得などの特定のタスクを実行する必要がある場合に使用されます。
- ツール/ファンクションロール（Tool/Function Role）: Tool Call Assistant Messages に応じて追加情報を返すことに特化しています。

ロールは、Spring AIでは以下のように列挙型として表現されます。

```java
public enum MessageType {

	USER("user"),

	ASSISTANT("assistant"),

	SYSTEM("system"),

	TOOL("tool");

    ...
}
```

### PromptTemplate {#_prompttemplate}

Spring AIにおけるプロンプトテンプレート作成の主要なコンポーネントは `PromptTemplate` クラスであり、処理のためにAIモデルに送信される構造化されたプロンプトの作成を容易にするように設計されています。

```java
public class PromptTemplate implements PromptTemplateActions, PromptTemplateMessageActions {

    // その他のメソッドについては後述します
}
```

このクラスは、テンプレートのレンダリングに `TemplateRenderer` APIを使用します。
デフォルトでは、Spring AIはTerence Parr氏によって開発されたオープンソースの [StringTemplate](https://www.stringtemplate.org/) エンジンに基づく `StTemplateRenderer` 実装を使用します。
テンプレート変数は `{}` 構文で識別されますが、他の構文を使用するようにデリミタ（区切り文字）を設定することもできます。

```java
public interface TemplateRenderer extends BiFunction<String, Map<String, ? extends @Nullable Object>, String> {

	@Override
	String apply(String template, Map<String, ? extends @Nullable Object> variables);

}
```

Spring AIは `TemplateRenderer` インターフェースを使用して、テンプレート文字列への変数の実際の代入を処理します。
デフォルトの実装では [StringTemplate](https://www.stringtemplate.org/) を使用します。
カスタムロジックが必要な場合は、独自の `TemplateRenderer` 実装を提供できます。
テンプレートのレンダリングが不要なシナリオ（例: テンプレート文字列がすでに完成している場合）では、提供されている `NoOpTemplateRenderer` を使用できます。

**「&lt;」および「&gt;」をデリミタとして使用するカスタムStringTemplateレンダラーの例**

```java
PromptTemplate promptTemplate = PromptTemplate.builder()
    .renderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .template("""
            Tell me the names of 5 movies whose soundtrack was composed by <composer>.
            """)
    .build();

String prompt = promptTemplate.render(Map.of("composer", "John Williams"));
```

このクラスによって実装されているインターフェースは、プロンプト作成のさまざまな側面をサポートしています。

`PromptTemplateStringActions` は、プロンプト生成の最も基本的な形式である、プロンプト文字列の作成とレンダリングに重点を置いています。

`PromptTemplateMessageActions` は、`Message` オブジェクトの生成と操作を通じたプロンプト作成に特化しています。

`PromptTemplateActions` は、応答を生成するために `ChatModel` に渡すことができる `Prompt` オブジェクトを返すように設計されています。

これらのインターフェースは多くのプロジェクトで頻繁に使用されるわけではないかもしれませんが、プロンプト作成に対するさまざまなアプローチを示しています。

実装されているインターフェースは次のとおりです。

```java
public interface PromptTemplateStringActions {

	String render();

	String render(Map<String, Object> model);

}
```

`String render()` メソッド: 外部入力なしでプロンプトテンプレートを最終的な文字列形式にレンダリングします。プレースホルダーや動的コンテンツのないテンプレートに適しています。

`String render(Map<String, Object> model)` メソッド: 動的コンテンツを含めるようにレンダリング機能を拡張します。マップのキーがプロンプトテンプレート内のプレースホルダー名であり、値が挿入される動的コンテンツである `Map<String, Object>` を使用します。

```java
public interface PromptTemplateMessageActions {

	Message createMessage();

    Message createMessage(List<Media> mediaList);

	Message createMessage(Map<String, Object> model);

}
```

`Message createMessage()` メソッド: 追加データなしで `Message` オブジェクトを作成します。静的または事前定義されたメッセージコンテンツに使用されます。

`Message createMessage(List<Media> mediaList)` メソッド: 静的なテキストおよびメディアコンテンツを含む `Message` オブジェクトを作成します。

`Message createMessage(Map<String, Object> model)` メソッド: 動的コンテンツを統合するためにメッセージ作成を拡張します。各エントリがメッセージテンプレート内のプレースホルダーとそれに対応する動的な値を表す `Map<String, Object>` を受け入れます。

```java
public interface PromptTemplateActions extends PromptTemplateStringActions {

	Prompt create();

	Prompt create(ChatOptions modelOptions);

	Prompt create(Map<String, Object> model);

	Prompt create(Map<String, Object> model, ChatOptions modelOptions);

}
```

`Prompt create()` メソッド: 外部データ入力なしで `Prompt` オブジェクトを生成します。静的または事前定義されたプロンプトに最適です。

`Prompt create(ChatOptions modelOptions)` メソッド: 外部データ入力なしで、チャットリクエスト固有のオプションを指定して `Prompt` オブジェクトを生成します。

`Prompt create(Map<String, Object> model)` メソッド: 動的コンテンツを含めるようにプロンプト作成機能を拡張します。各マップエントリがプロンプトテンプレート内のプレースホルダーとそれに関連付けられた動的な値である `Map<String, Object>` を受け取ります。

`Prompt create(Map<String, Object> model, ChatOptions modelOptions)` メソッド: 動的コンテンツを含めるようにプロンプト作成機能を拡張します。各マップエントリがプロンプトテンプレート内のプレースホルダーとそれに関連付けられた動的な値である `Map<String, Object>`、およびチャットリクエストの特定のオプションを受け取ります。

## 使用例 {#_example_usage}

[AI Workshop on PromptTemplates](https://github.com/Azure-Samples/spring-ai-azure-workshop/blob/main/2-README-prompt-templating.md) から引用した簡単な例を以下に示します。

```java
PromptTemplate promptTemplate = new PromptTemplate("Tell me a {adjective} joke about {topic}");

Prompt prompt = promptTemplate.create(Map.of("adjective", adjective, "topic", topic));

return chatModel.call(prompt).getResult();
```

[AI Workshop on Roles](https://github.com/Azure-Samples/spring-ai-azure-workshop/blob/main/3-README-prompt-roles.md) から引用した別の例を以下に示します。

```java
String userText = """
    Tell me about three famous pirates from the Golden Age of Piracy and why they did.
    Write at least a sentence for each pirate.
    """;

Message userMessage = new UserMessage(userText);

String systemText = """
  You are a helpful AI assistant that helps people find information.
  Your name is {name}
  You should reply to the user's request with your name and also in the style of a {voice}.
  """;

SystemPromptTemplate systemPromptTemplate = new SystemPromptTemplate(systemText);
Message systemMessage = systemPromptTemplate.createMessage(Map.of("name", name, "voice", voice));

Prompt prompt = new Prompt(List.of(userMessage, systemMessage));

List<Generation> response = chatModel.call(prompt).getResults();
```

これは、`SystemPromptTemplate` を使用してプレースホルダーの値を渡し、システムロールを持つ `Message` を作成することで、どのように `Prompt` インスタンスを構築できるかを示しています。
その後、ロール `user` のメッセージがロール `system` のメッセージと結合されてプロンプトが形成されます。
次に、生成応答を取得するためにプロンプトが ChatModel に渡されます。

### カスタムテンプレートレンダラーの使用 {#_using_a_custom_template_renderer}

`TemplateRenderer` インターフェースを実装し、`PromptTemplate` ビルダーの `renderer(…)` メソッドに渡すことで、カスタムテンプレートレンダラーを使用できます。
また、デフォルトの `StTemplateRenderer` をカスタム設定で使用し続けることもできます。

デフォルトでは、テンプレート変数は `{}` 構文で識別されます。
プロンプトにJSONを含める予定がある場合は、JSON構文との競合を避けるために別の構文を使用することをお勧めします。
例えば、`<` と `>` のデリミタを使用できます。

```java
PromptTemplate promptTemplate = PromptTemplate.builder()
    .renderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .template("""
            Tell me the names of 5 movies whose soundtrack was composed by <composer>.
            """)
    .build();

String prompt = promptTemplate.render(Map.of("composer", "John Williams"));
```

### テンプレート変数の不足 {#_missing_template_variables}

デフォルトでは、`StTemplateRenderer` はテンプレート内のすべての変数に値があることをチェックし、変数が不足している場合は `IllegalStateException` をスローします。
そのビルダーの `validationMode(…)` メソッドは、このチェックを変更する `ValidationMode`（`org.springframework.ai.template` 内）を受け取ります。

- `THROW`（デフォルト）: 例外をスローします。
- `WARN`: 警告をログに出力し、そのままテンプレートをレンダリングします。
- `NONE`: チェックをスキップします。

```java
PromptTemplate promptTemplate = PromptTemplate.builder()
    .renderer(StTemplateRenderer.builder().validationMode(ValidationMode.WARN).build())
    .template("Tell me a {adjective} joke about {topic}")
    .build();
```

`first` や `length` などのStringTemplate関数名に一致する識別子は、チェックにおいて変数としてカウントされます。
これらを除外するには、ビルダーで `validateStFunctions()` を呼び出します。

### 生の文字列の代わりにリソースを使用する {#_using_resources_instead_of_raw_strings}

Spring AIは `org.springframework.core.io.Resource` の抽象化をサポートしているため、プロンプトデータをファイルに配置し、それを `PromptTemplate` で直接使用できます。
例えば、Spring管理コンポーネントにフィールドを定義して `Resource` を取得できます。

```java
@Value("classpath:/prompts/system-message.st")
private Resource systemResource;
```

その後、そのリソースを `SystemPromptTemplate` に直接渡します。

```java
SystemPromptTemplate systemPromptTemplate = new SystemPromptTemplate(systemResource);
```

## プロンプトエンジニアリング {#_prompt_engineering}

生成AIにおいて、プロンプトの作成は開発者にとって極めて重要なタスクです。
これらのプロンプトの品質と構造は、AIの出力の有効性に大きく影響します。
十分に考え抜かれたプロンプトの設計に時間と労力を費やすことで、AIからの結果を大幅に改善できます。

プロンプトを共有し議論することは、AIコミュニティにおける一般的な慣習です。
この協力的なアプローチは、共通の学習環境を生み出すだけでなく、非常に効果的なプロンプトの特定と活用にもつながります。

この分野の研究では、さまざまな状況における有効性を評価するために、異なるプロンプトを分析および比較することがよくあります。
例えば、ある重要な研究では、プロンプトを「深呼吸をして、この問題に一歩ずつ取り組んでください（Take a deep breath and work on this problem step by step）」から始めることで、問題解決の効率が大幅に向上することが実証されました。
これは、適切に選択された言葉が生成AIシステムのパフォーマンスに与え得る影響を浮き彫りにしています。

特にAI技術の急速な進歩に伴い、最も効果的なプロンプトの活用法を把握することは継続的な課題となっています。
プロンプトエンジニアリングの重要性を認識し、コミュニティや研究からの知見を活用してプロンプト作成戦略を向上させることを検討すべきです。

### 効果的なプロンプトの作成 {#_creating_effective_prompts}

プロンプトを開発する際は、明確さと有効性を確保するためにいくつかの重要な要素を統合することが重要です。

- **指示（Instructions）**: 人間とコミュニケーションをとるのと同じように、明確かつ直接的な指示をAIに提供します。この明確さは、AIが期待されている内容を「理解」するのを助けるために不可欠です。
- **外部コンテキスト（External Context）**: 必要に応じて、AIの応答のための関連する背景情報や具体的なガイダンスを含めます。この「外部コンテキスト」はプロンプトの枠組みを定め、AIが全体のシナリオを把握するのを支援します。
- **ユーザー入力（User Input）**: これは直接的な部分であり、プロンプトの核となるユーザーの直接的なリクエストや質問です。
- **出力インジケーター（Output Indicator）**: この要素は注意が必要です。AIの応答に希望する形式（JSONなど）を指定することが含まれます。ただし、AIが常にこの形式に厳密に従うとは限らないことに注意してください。例えば、実際のJSONデータの前に「これがJSONです」のようなフレーズを付加したり、正確ではないJSONライクな構造を生成したりすることがあります。

プロンプトを作成する際、予想される質問と回答の形式の例をAIに提供することは非常に有益です。
この手法は、AIがクエリの構造と意図を「理解」するのに役立ち、より正確で適切な応答につながります。
このドキュメントではこれらのテクニックについて深く掘り下げてはいませんが、AIプロンプトエンジニアリングのさらなる調査のための出発点を提供します。

以下は、さらに調査するためのリソースのリストです。

#### 基本的なテクニック {#_simple_techniques}

- **https://www.promptingguide.ai/introduction/examples.en#text-summarization[Text Summarization]**:<br>
  長いテキストを簡潔な要約に縮小し、重要性の低い詳細を省きながら要点と主要なアイデアを捉えます。
- **https://www.promptingguide.ai/introduction/examples.en#question-answering[Question Answering]**:<br>
  ユーザーからの質問に基づいて、提供されたテキストから特定の回答を導き出すことに焦点を当てます。クエリに応じて関連情報を特定して抽出します。
- **https://www.promptingguide.ai/introduction/examples.en#text-classification[Text Classification]**:<br>
  テキストを事前定義されたカテゴリやグループに体系的に分類し、テキストを分析してその内容に基づいて最も適したカテゴリに割り当てます。
- **https://www.promptingguide.ai/introduction/examples.en#conversation[Conversation]**:<br>
  AIがユーザーと双方向のコミュニケーションを行い、自然な会話の流れをシミュレートできるインタラクティブな対話を作成します。
- **https://www.promptingguide.ai/introduction/examples.en#code-generation[Code Generation]**:<br>
  ユーザーの特定の要件や説明に基づいて機能的なコードスニペットを生成し、自然言語の指示を実行可能なコードに変換します。

#### 高度なテクニック {#_advanced_techniques}

- **https://www.promptingguide.ai/techniques/zeroshot[Zero-shot], [Few-shot Learning](https://www.promptingguide.ai/techniques/fewshot)**:<br>
  特定の問題タイプの事前サンプルがほとんど、あるいはまったくない状態でもモデルが正確な予測や応答を行えるようにし、学習した一般化を使用して新しいタスクを理解し実行します。
- **https://www.promptingguide.ai/techniques/cot[Chain-of-Thought]**:<br>
  複数のAIの応答をリンクさせて、一貫性がありコンテキストを意識した会話を作成します。AIが議論の筋道を維持するのを助け、妥当性と継続性を確保します。
- **https://www.promptingguide.ai/techniques/react[ReAct (Reason + Act)]**:<br>
  この方法では、AIは最初に入力を分析（推論）し、次に最も適切な行動方針または応答を決定します。理解と意思決定を組み合わせた手法です。

#### Microsoft Guidance {#_microsoft_guidance}

- **https://github.com/microsoft/guidance[Framework for Prompt Creation and Optimization]**:<br>
  Microsoftは、プロンプトの開発と改良のための構造化されたアプローチを提供しています。このフレームワークは、AIモデルから目的の応答を引き出す効果的なプロンプトを作成し、明確さと効率性のためにインタラクションを最適化するようユーザーをガイドします。

## トークン {#_tokens}

トークンは、AIモデルがテキストを処理する上で不可欠なものであり、（私たちが理解する）言葉をAIモデルが処理できる形式へと変換する架け橋として機能します。
この変換は2つの段階で行われます。入力時に単語がトークンに変換され、出力時にこれらのトークンが再び単語に変換されます。

テキストをトークンに分解するプロセスであるトークン化（Tokenization）は、AIモデルが言語を理解し処理する方法の基礎となっています。
AIモデルは、プロンプトを理解して応答するために、このトークン化された形式を処理します。

トークンをよりよく理解するには、単語の一部として考えるとよいでしょう。
通常、1トークンは単語の約4分の3を表します。
例えば、シェイクスピアの全著作（合計約90万語）は、約120万トークンに変換されます。

単語がどのようにトークンに変換されるかを確認するには、[OpenAI Tokenizer UI](https://platform.openai.com/tokenizer) を試してみてください。

トークンには、AI処理における技術的な役割を超えて、特に課金やモデルの機能に関して実用的な意味合いがあります。

- 課金: AIモデルサービスは多くの場合、トークン使用量に基づいて課金されます。入力（プロンプト）と出力（応答）の両方が合計トークン数にカウントされるため、プロンプトを短くするほどコスト効率が高くなります。
- モデルの制限: AIモデルごとに異なるトークン制限があり、これが一度に処理できる情報の最大量である「コンテキストウィンドウ（Context Window）」を定義します。例えば、GPT-3の制限は4Kトークンですが、Claude 2やMeta Llama 2などの他のモデルには100Kトークンの制限があり、一部の研究用モデルでは最大100万トークンを処理できます。
- コンテキストウィンドウ: モデルのトークン制限によって、そのコンテキストウィンドウが決まります。この制限を超える入力はモデルによって処理されません。処理のためには、効果的で最小限の情報セットのみを送信することが重要です。例えば、「ハムレット」について尋ねる際に、シェイクスピアの他のすべての作品のトークンを含める必要はありません。
- 応答メタデータ: AIモデルからの応答のメタデータには使用されたトークン数が含まれており、使用量とコストを管理するための重要な情報となります。