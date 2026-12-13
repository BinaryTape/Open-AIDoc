---
title: "プロンプト"
---

# プロンプト {#_title}

プロンプトは、AI モデルを誘導して特定の出力を生成させるための入力です。
これらのプロンプトの設計や言い回しは、モデルの応答に大きな影響を与えます。

Spring AI における AI モデルとの最も低レベルな対話において、プロンプトの取り扱いは Spring MVC における「View」の管理に多少似ています。
これには、動的コンテンツ用のプレースホルダーを含む広範なテキストを作成することが含まれます。
その後、これらのプレースホルダーはユーザーのリクエストやアプリケーション内の他のコードに基づいて置換されます。
もう一つの類似点として、特定の発現（式）に対するプレースホルダーを含む SQL 文が挙げられます。

Spring AI が進化するにつれて、AI モデルと対話するためのより高い抽象化レベルが導入されます。
このセクションで説明する基礎的なクラスは、その役割と機能の観点から JDBC に例えることができます。
例えば、`ChatModel` クラスは JDK のコア JDBC ライブラリに類似しています。
`ChatClient` クラスは `JdbcClient` に例えることができ、`ChatModel` の上に構築され、`Advisor` を介してモデルとの過去のやり取りを考慮したり、プロンプトを追加のコンテキストドキュメントで拡張したり、エージェント的な動作を導入したりするための、より高度な構造を提供します。

プロンプトの構造は、AI の分野において時間の経過とともに進化してきました。
当初、プロンプトは単純な文字列でした。
やがて、AI モデルが認識する "USER:" のような特定の入力用のプレースホルダーを含むように発展しました。
OpenAI は、AI モデルによって処理される前に複数のメッセージ文字列を個別のロール（役割）に分類することで、プロンプトにさらに構造を持たせました。

## API の概要 {#_api_overview}

### Prompt {#_prompt}

一般的には、`Prompt` インスタンスを受け取り `ChatResponse` を返す `ChatModel` の `call()` メソッドを使用します。

`Prompt` クラスは、整理された一連の `Message` オブジェクトとリクエスト用の `ChatOptions` を保持するコンテナとして機能します。
各 `Message` はプロンプト内で一意のロール（役割）を体現し、その内容と意図が異なります。
これらのロールには、ユーザーからの問い合わせから、AI が生成した応答、関連する背景情報まで、さまざまな要素が含まれます。
この仕組みにより、プロンプトが対話において特定の役割を果たすよう割り当てられた複数のメッセージから構築されるため、AI モデルとの複雑で詳細なやり取りが可能になります。

以下は、簡潔にするためにコンストラクタやユーティリティメソッドを省略した Prompt クラスの抜粋です。

```java
public class Prompt implements ModelRequest<List<Message>> {

    private final List<Message> messages;

    private ChatOptions chatOptions;
}
```

#### 便利なメソッド {#_convenience_methods}

`Prompt` クラスは、ロールごとにメッセージにアクセスするための便利なメソッドをいくつか提供しています。

***単一メッセージへのアクセス:***

- `getUserMessage()`: プロンプト内の最後のユーザーメッセージを返します。存在しない場合は空の `UserMessage` を返します。
- `getSystemMessage()`: プロンプト内の最初のシステムメッセージを返します。存在しない場合は空の `SystemMessage` を返します。
- `getLastUserOrToolResponseMessage()`: 最後のユーザーメッセージまたはツール応答メッセージを返します。会話の継続性を保つのに役立ちます。

***複数メッセージへのアクセス:***

- `getUserMessages()`: プロンプト内のすべてのユーザーメッセージのリストを順序を維持して返します。
- `getSystemMessages()`: プロンプト内のすべてのシステムメッセージのリストを順序を維持して返します。

これらのメソッドは、マルチターンの会話を扱う場合や、ロールごとにメッセージを処理する必要がある場合に特に役立ちます。

### Message {#_message}

`Message` インターフェースは、`Prompt` のテキストコンテンツ、メタデータ属性のコレクション、および `MessageType` として知られる分類をカプセル化します。

インターフェースは次のように定義されています。

```java
public interface Content {

	String getContent();

	Map<String, Object> getMetadata();
}

public interface Message extends Content {

	MessageType getMessageType();
}
```

マルチモーダルメッセージタイプは、`Media` コンテンツオブジェクトのリストを提供する `MediaContent` インターフェースも実装しています。

```java
public interface MediaContent extends Content {

	Collection<Media> getMedia();

}
```

`AbstractMessage` のすべてのサブクラスは、コンテンツを順序付けられた `MessagePart` エントリのリストとして保持し、`getParts()` から取得できます。
`getText()` は `TextPart` エントリを結合し、`getMedia()`（`UserMessage` 内）はパート順に `MediaPart` エントリを選択するため、この 2 つのアクセサはパートに対する有効なビューのままとなります。
したがって、テキストとメディアはユーザーメッセージ内で交互に配置できます。モデルに届けるべき順序でパートを追加してください。

```java
UserMessage message = UserMessage.builder()
    .part(TextPart.of("What is in this picture?"))
    .part(MediaPart.of(image))
    .part(TextPart.of("Answer in one sentence."))
    .build();
```

`text(…)` および `media(…)` ビルダーメソッドは引き続き機能し、対応するパートを置き換えるため、`mutate().text(…)` を通じて質問を書き換えるアドバイザーはメディアを保持します。
明示的なパートがないビルダーは、従来の順序である「テキストの後にメディア」を生成します。
`AssistantMessage` ビルダーも同じ規則に従います。`content(…)`、`toolCalls(…)`、および `media(…)` はテキスト、ツール呼び出し、メディアパートをその場で置き換えるため、`mutate().content(…)` は推論やツール呼び出しを移動させることなくテキストを書き換え、`mutate().toolCalls(List.of())` はツール呼び出しを削除します。
同様に、`ToolResponseMessage` ビルダーの `responses(…)` は、そのツール結果パートを置き換えます。
これらのセッターはメッセージがビルドされるときに有効になるため、セッターが呼び出された後にビルダーに追加された同じ型のパートも置き換えます。
ビルダーにセッターの型のパートが含まれていない場合、新しいパートは従来の順序で配置されます。つまり、ツール呼び出しとメディアパートの前にテキスト、メディアパートの前にツール呼び出し、末尾にメディアが配置されます。
`getMedia()` リストは変更不可能なビューです。メディアの追加はビルダーを通じて行ってください。

`Message` インターフェースのさまざまな実装は、AI モデルが処理できるメッセージの異なるカテゴリに対応しています。
モデルは、会話上のロールに基づいてメッセージのカテゴリを区別します。

![Spring AI Message API](/spring-ai/spring-ai-message-api.jpg)

これらのロールは、以下で説明するように `MessageType` によって効果的にマッピングされます。

#### ロール {#_roles}

各メッセージには特定のロールが割り当てられます。
これらのロールはメッセージを分類し、プロンプトの各セグメントのコンテキストと目的を AI モデルに対して明確にします。
この構造化されたアプローチにより、プロンプトの各部分が対話において明確に定義された役割を果たすため、AI とのコミュニケーションのニュアンスと有効性が向上します。

主なロールは以下のとおりです。

- System ロール: AI の動作や応答スタイルをガイドし、AI が入力をどのように解釈して返答するかについてのパラメータやルールを設定します。会話を開始する前に AI に指示を与えるようなものです。
- User ロール: ユーザーの入力を表します（AI に対する質問、コマンド、記述など）。このロールは AI の応答の基礎となるため、基本的かつ不可欠です。
- Assistant ロール: ユーザーの入力に対する AI の応答です。
  単なる回答やリアクションにとどまらず、会話の流れを維持するために不可欠です。
  AI の以前の応答（「Assistant ロール」のメッセージ）を追跡することで、システムは一貫性がありコンテキストに応じた適切なやり取りを保証します。
  Assistant メッセージには、関数ツール呼び出し（Function Tool Call）のリクエスト情報が含まれる場合もあります。
  これは AI の特別な機能のようなもので、単なる会話を超えて計算、データ取得、その他のタスクなどの特定の機能を実行する必要がある場合に使用されます。
- Tool/Function ロール: Tool/Function ロールは、ツール呼び出しの Assistant メッセージに応答して追加情報を返すことに特化しています。

Spring AI では、ロールは以下に示すように列挙型として表現されます。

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

Spring AI におけるプロンプトテンプレート作成のキーコンポーネントは `PromptTemplate` クラスであり、AI モデルに送信して処理させる構造化されたプロンプトの作成を容易にするように設計されています。

```java
public class PromptTemplate implements PromptTemplateActions, PromptTemplateMessageActions {

    // その他のメソッドは後述します
}
```

このクラスは、テンプレートをレンダリングするために `TemplateRenderer` API を使用します。デフォルトでは、Spring AI は Terence Parr 氏によって開発されたオープンソースの [StringTemplate](https://www.stringtemplate.org/) エンジンに基づく `StTemplateRenderer` 実装を使用します。テンプレート変数は `{}` 構文で識別されますが、他の構文を使用するようにデリミタ（区切り文字）を設定することも可能です。

```java
public interface TemplateRenderer extends BiFunction<String, Map<String, Object>, String> {

	@Override
	String apply(String template, Map<String, Object> variables);

}
```

Spring AI は、テンプレート文字列への実際の変数置換を処理するために `TemplateRenderer` インターフェースを使用します。
デフォルトの実装では [StringTemplate](#StringTemplate) が使用されます。
カスタムロジックが必要な場合は、独自の `TemplateRenderer` 実装を提供できます。
テンプレートのレンダリングが不要なシナリオ（例: テンプレート文字列がすでに完成している場合）では、提供されている `NoOpTemplateRenderer` を使用できます。

**'<’ と ‘>’ をデリミタとして使用するカスタム StringTemplate レンダラーの例**

```java
PromptTemplate promptTemplate = PromptTemplate.builder()
    .renderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .template("""
            Tell me the names of 5 movies whose soundtrack was composed by <composer>.
            """)
    .build();

String prompt = promptTemplate.render(Map.of("composer", "John Williams"));
```

このクラスによって実装されているインターフェースは、プロンプト作成のさまざまな側面をサポートします。

`PromptTemplateStringActions` はプロンプト文字列の作成とレンダリングに重点を置いており、プロンプト生成の最も基本的な形式を表します。

`PromptTemplateMessageActions` は、`Message` オブジェクトの生成と操作によるプロンプト作成に特化しています。

`PromptTemplateActions` は、応答を生成するために `ChatModel` に渡すことができる `Prompt` オブジェクトを返すように設計されています。

これらのインターフェースは多くのプロジェクトで広範に使用されるわけではないかもしれませんが、プロンプト作成に対するさまざまなアプローチを示しています。

実装されているインターフェースは以下のとおりです。

```java
public interface PromptTemplateStringActions {

	String render();

	String render(Map<String, Object> model);

}
```

`String render()` メソッド: 外部入力なしでプロンプトテンプレートを最終的な文字列形式にレンダリングします。プレースホルダーや動的コンテンツのないテンプレートに適しています。

`String render(Map<String, Object> model)` メソッド: レンダリング機能を拡張して動的コンテンツを含めます。マップのキーがプロンプトテンプレート内のプレースホルダー名、値が挿入される動的コンテンツとなる `Map<String, Object>` を使用します。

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

`Prompt create(ChatOptions modelOptions)` メソッド: 外部データ入力なしで、チャットリクエスト用の特定のオプションを指定して `Prompt` オブジェクトを生成します。

`Prompt create(Map<String, Object> model)` メソッド: 動的コンテンツを含めるようにプロンプト作成機能を拡張します。各マップエントリがプロンプトテンプレート内のプレースホルダーとそれに関連付けられた動的な値である `Map<String, Object>` を受け取ります。

`Prompt create(Map<String, Object> model, ChatOptions modelOptions)` メソッド: 動的コンテンツを含めるようにプロンプト作成機能を拡張します。各マップエントリがプロンプトテンプレート内のプレースホルダーとそれに関連付けられた動的な値である `Map<String, Object>`、およびチャットリクエスト用の特定のオプションを受け取ります。

## 使用例 {#_example_usage}

[AI Workshop on PromptTemplates](https://github.com/Azure-Samples/spring-ai-azure-workshop/blob/main/2-README-prompt-templating.md) から引用した簡単な例を以下に示します。

```java
PromptTemplate promptTemplate = new PromptTemplate("Tell me a {adjective} joke about {topic}");

Prompt prompt = promptTemplate.create(Map.of("adjective", adjective, "topic", topic));

return chatModel.call(prompt).getResult();
```

[AI Workshop on Roles](https://github.com/Azure-Samples/spring-ai-azure-workshop/blob/main/3-README-prompt-roles.md) から引用したもう一つの例を以下に示します。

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

これは、`SystemPromptTemplate` を使用してプレースホルダーの値を渡しながら system ロールの `Message` を作成し、`Prompt` インスタンスを構築する方法を示しています。
その後、ロールが `user` のメッセージとロールが `system` のメッセージが組み合わされてプロンプトが形成されます。
その後、プロンプトが ChatModel に渡され、生成された応答を取得します。

### カスタムテンプレートレンダラーの使用 {#_using_a_custom_template_renderer}

`TemplateRenderer` インターフェースを実装し、それを `PromptTemplate` コンストラクタに渡すことで、カスタムテンプレートレンダラーを使用できます。デフォルトの `StTemplateRenderer` をそのまま使用しつつ、カスタム設定を適用することも可能です。

デフォルトでは、テンプレート変数は `{}` 構文で識別されます。プロンプトに JSON を含める予定がある場合は、JSON 構文との競合を避けるために別の構文を使用することをお勧めします。例えば、`<` と `>` のデリミタを使用できます。

```java
PromptTemplate promptTemplate = PromptTemplate.builder()
    .renderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .template("""
            Tell me the names of 5 movies whose soundtrack was composed by <composer>.
            """)
    .build();

String prompt = promptTemplate.render(Map.of("composer", "John Williams"));
```

### 生の文字列の代わりにリソースを使用する {#_using_resources_instead_of_raw_strings}

Spring AI は `org.springframework.core.io.Resource` 抽象化をサポートしているため、プロンプトデータをファイルに配置し、それを `PromptTemplate` で直接使用できます。
例えば、Spring で管理されるコンポーネント内にフィールドを定義して `Resource` を取得できます。

```java
@Value("classpath:/prompts/system-message.st")
private Resource systemResource;
```

そして、そのリソースを直接 `SystemPromptTemplate` に渡します。

```java
SystemPromptTemplate systemPromptTemplate = new SystemPromptTemplate(systemResource);
```

## プロンプトエンジニアリング {#_prompt_engineering}

生成 AI において、プロンプトの作成は開発者にとって極めて重要なタスクです。
これらのプロンプトの品質と構造は、AI の出力の有効性に大きく影響します。
思慮深くプロンプトを設計することに時間と労力を投資することで、AI から得られる結果を大幅に向上させることができます。

プロンプトを共有し議論することは、AI コミュニティにおける一般的なプラクティスです。
この協力的なアプローチは、共有の学習環境を生み出すだけでなく、非常に効果的なプロンプトの発見と活用にもつながります。

この分野の研究では、さまざまな状況における有効性を評価するために、異なるプロンプトを分析および比較することがよく行われます。
例えば、ある重要な研究では、プロンプトの冒頭に「深呼吸をして、この問題に一歩ずつ取り組んでください（Take a deep breath and work on this problem step by step）」と付けることで、問題解決の効率が大幅に向上することが示されました。
これは、適切に選ばれた言葉が生成 AI システムのパフォーマンスに与える影響の大きさを浮き彫りにしています。

特に AI 技術の急速な進歩に伴い、プロンプトを最も効果的に使用する方法を把握することは継続的な課題です。
プロンプトエンジニアリングの重要性を認識し、コミュニティや研究からの知見を活用してプロンプト作成戦略を改善することを検討すべきです。

### 効果的なプロンプトの作成 {#_creating_effective_prompts}

プロンプトを作成する際は、明確さと効果を確保するためにいくつかの重要な要素を統合することが重要です。

- **指示（Instructions）**: 人間とコミュニケーションを取るのと同じように、明確かつ直接的な指示を AI に提供します。この明確さは、AI が何が期待されているかを「理解」するのを助けるために不可欠です。
- **外部コンテキスト（External Context）**: 必要に応じて、関連する背景情報や AI の応答に対する特定のガイダンスを含めます。この「外部コンテキスト」はプロンプトの枠組みを規定し、AI が全体的なシナリオを把握するのを支援します。
- **ユーザー入力（User Input）**: これは直接的な部分であり、プロンプトの核をなすユーザーの直接的な要求や質問です。
- **出力インジケーター（Output Indicator）**: この要素は注意が必要です。これには、JSON など、AI の応答に希望する形式を指定することが含まれます。ただし、AI が常にこの形式に厳密に従うとは限らないことに注意してください。例えば、実際の JSON データの前に「こちらが JSON です（here is your JSON）」のようなフレーズを付加したり、不正確な JSON 風の構造を生成したりすることがあります。

プロンプトを作成する際、予想される質問と回答の形式の例を AI に提供することは非常に有益です。
この手法は、AI がクエリの構造と意図を「理解」するのに役立ち、より正確で関連性の高い応答につながります。
このドキュメントではこれらのテクニックについて深く掘り下げてはいませんが、AI プロンプトエンジニアリングにおけるさらなる探求の出発点となります。

以下は、さらに調査するためのリソースのリストです。

#### 基本的なテクニック {#_simple_techniques}

- **https://www.promptingguide.ai/introduction/examples.en#text-summarization[テキスト要約（Text Summarization）]**:<br>
  長大なテキストを簡潔な要約に凝縮し、重要度の低い詳細を省きながらキーポイントや主なアイデアを捉えます。
- **https://www.promptingguide.ai/introduction/examples.en#question-answering[質問応答（Question Answering）]**:<br>
  ユーザーからの質問に基づいて、提供されたテキストから特定の回答を導き出すことに焦点を当てます。クエリに応じた関連情報の特定と抽出を行います。
- **https://www.promptingguide.ai/introduction/examples.en#text-classification[テキスト分類（Text Classification）]**:<br>
  テキストを体系的に事前定義されたカテゴリやグループに分類し、テキストを分析してその内容に基づき最も適切なカテゴリに割り当てます。
- **https://www.promptingguide.ai/introduction/examples.en#conversation[対話（Conversation）]**:<br>
  AI がユーザーと双方向のコミュニケーションを行えるインタラクティブな対話を作成し、自然な会話の流れをシミュレートします。
- **https://www.promptingguide.ai/introduction/examples.en#code-generation[コード生成（Code Generation）]**:<br>
  ユーザーの特定の要件や説明に基づいて機能するコードスニペットを生成し、自然言語の指示を実行可能なコードに変換します。

#### 高度なテクニック {#_advanced_techniques}

- **https://www.promptingguide.ai/techniques/zeroshot[Zero-shot]、[Few-shot Learning](https://www.promptingguide.ai/techniques/fewshot)**:<br>
  特定の問題タイプの事前例がほとんど、あるいはまったくない状態でもモデルが正確な予測や応答を行えるようにし、学習した汎化能力を使用して新しいタスクを理解し実行します。
- **https://www.promptingguide.ai/techniques/cot[Chain-of-Thought]**:<br>
  複数の AI の応答を連携させて、一貫性がありコンテキストを意識した会話を作成します。AI が議論の流れを維持し、関連性と継続性を確保するのを助けます。
- **https://www.promptingguide.ai/techniques/react[ReAct (Reason + Act)]**:<br>
  この手法では、AI は最初に入力を分析（推論：reason）し、次に最も適切な行動方針または応答を決定します。理解と意思決定を組み合わせたアプローチです。

#### Microsoft によるガイダンス {#_microsoft_guidance}

- **https://github.com/microsoft/guidance[プロンプトの作成と最適化のためのフレームワーク]**:<br>
  Microsoft は、プロンプトの開発と推敲のための体系的なアプローチを提供しています。このフレームワークは、AI モデルから望ましい応答を引き出し、明確さと効率性のためにやり取りを最適化する効果的なプロンプトの作成をガイドします。

## トークン {#_tokens}

トークンは、AI モデルがテキストを処理する方法において不可欠であり、（人間が理解する）単語を AI モデルが処理できる形式に変換する架け橋として機能します。
この変換は 2 つの段階で行われます。入力時に単語がトークンに変換され、出力時にこれらのトークンが再び単語に変換されます。

テキストをトークンに分解するプロセスであるトークン化（Tokenization）は、AI モデルが言語を理解し処理する方法の基礎となります。
AI モデルはこのトークン化された形式を操作して、プロンプトを理解し応答します。

トークンをより深く理解するには、単語の構成要素（一部）と考えるとわかりやすいでしょう。通常、1 つのトークンは約 4 分の 3 語を表します。例えば、シェイクスピアの全著作（合計約 90 万語）は、約 120 万トークンに換算されます。

単語がどのようにトークンに変換されるかを確認するには、[OpenAI Tokenizer UI](https://platform.openai.com/tokenizer) を試してみてください。

トークンは、AI 処理における技術的な役割を超えて、特に課金やモデルの機能に関して実用的な影響を持ちます。

- 課金（Billing）: AI モデルサービスは、多くの場合トークン使用量に基づいて課金されます。入力（プロンプト）と出力（応答）の両方が合計トークン数に寄与するため、プロンプトを短くするほどコスト効率が高くなります。
- モデルの制限（Model Limits）: 異なる AI モデルには異なるトークン制限があり、一度に処理できる情報の最大量である「コンテキストウィンドウ（context window）」を規定します。例えば、GPT-3 の制限は 4K トークンですが、Claude 2 や Meta Llama 2 などの他のモデルの制限は 100K トークンであり、一部の研究モデルでは最大 100 万トークンを処理できます。
- コンテキストウィンドウ（Context Window）: モデルのトークン制限によって、そのコンテキストウィンドウが決まります。この制限を超える入力はモデルによって処理されません。処理のためには、効果的な最小限の情報セットのみを送信することが重要です。例えば、「ハムレット」について尋ねる際に、シェイクスピアの他のすべての作品のトークンを含める必要はありません。
- 応答メタデータ（Response Metadata）: AI モデルからの応答のメタデータには使用されたトークン数が含まれており、使用量とコストを管理するための重要な情報となります。