# ChatClient の作成と呼び出し

## ChatClient の作成 {#_creating_a_chatclient}

`ChatClient` は `ChatClient.Builder` オブジェクトを使用して作成されます。
任意の [ChatModel](../models/chat.md) Spring Boot 自動構成（autoconfiguration）から自動構成された `ChatClient.Builder` インスタンスを取得するか、プログラムによって手動で作成できます。

### 自動構成された ChatClient.Builder の使用 {#_using_an_autoconfigured_chatclient_builder}

最もシンプルなユースケースでは、Spring AI が提供する Spring Boot 自動構成によって prototype の `ChatClient.Builder` Bean が作成され、それをクラスにインジェクトできます。
以下は、単純なユーザーリクエストに対して `String` のレスポンスを取得する簡単な例です。

```java
@RestController
class MyController {

    private final ChatClient chatClient;

    public MyController(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    @GetMapping("/ai")
    String generation(String userInput) {
        return this.chatClient.prompt()
            .user(userInput)
            .call()
            .content();
    }
}
```

このシンプルな例では、ユーザー入力によってユーザーメッセージの内容が設定されます。
`call()` メソッドは AI モデルにリクエストを送信し、`content()` メソッドは AI モデルのレスポンスを `String` として返します。

::: tip
自動構成されたビルダーは 1 つの `ChatModel` Bean にバインドされています。
複数のモデルや複数のプロバイダーを使用する場合は、[複数の Chat Model の操作](./multiple-models.md) を参照してください。
:::

## ChatClient Fluent API {#_chatclient_fluent_api}

`ChatClient` の Fluent API では、オーバーロードされた `prompt` メソッドを使用して Fluent API を開始し、3 つの異なる方法でプロンプトを作成できます。

- `prompt()`: 引数なしのこのメソッドを使用すると、Fluent API の使用を開始でき、プロンプトのユーザー、システム、その他の部分を構築できます。
- `prompt(Prompt prompt)`: このメソッドは `Prompt` 引数を受け取り、Prompt の非 Fluent API を使用して作成した `Prompt` インスタンスを渡すことができます。
- `prompt(String content)`: 前のオーバーロードと同様の便利なメソッドです。ユーザーのテキストコンテンツを受け取ります。

## プロンプトテンプレート {#_prompt_templates}

`ChatClient` の Fluent API を使用すると、実行時に置換される変数を含むテンプレートとしてユーザーテキストやシステムテキストを指定できます。

```java
String answer = ChatClient.create(chatModel).prompt()
    .user(u -> u
            .text("Tell me the names of 5 movies whose soundtrack was composed by {composer}")
            .param("composer", "John Williams"))
    .call()
    .content();
```

内部的には、ChatClient は `PromptTemplate` クラスを使用してユーザーテキストとシステムテキストを処理し、指定された `TemplateRenderer` 実装を利用して実行時に提供された値で変数を置換します。
デフォルトでは、Spring AI は Terence Parr 氏によって開発されたオープンソースの [StringTemplate](https://www.stringtemplate.org/) エンジンに基づく `StTemplateRenderer` 実装を使用します。

Spring AI は、テンプレート処理を行わない場合のために `NoOpTemplateRenderer` も提供しています。

::: info
`ChatClient` に直接設定された `TemplateRenderer`（`.templateRenderer()` 経由）は、`ChatClient` のビルダーチェーンで直接定義されたプロンプトコンテンツ（例: `.user()`, `.system()` 経由）にのみ適用されます。
独自のテンプレートカスタマイズメカニズムを持つ `QuestionAnswerAdvisor` などの [Advisor](../rag/index.md#_questionansweradvisor) が内部で使用するテンプレートには影響**しません**（[カスタム Advisor テンプレート](../rag/index.md#_custom_template) を参照）。
:::

別のテンプレートエンジンを使用したい場合は、`TemplateRenderer` インターフェースのカスタム実装を直接 ChatClient に指定できます。
また、デフォルトの `StTemplateRenderer` を使い続けながら、カスタム設定を適用することも可能です。

たとえば、デフォルトではテンプレート変数は `{}` 構文によって識別されます。
プロンプトに JSON を含める予定がある場合は、JSON 構文との競合を避けるために別の構文を使用したい場合があります。
たとえば、区切り文字として `<` と `>` を使用できます。

```java
String answer = ChatClient.create(chatModel).prompt()
    .user(u -> u
            .text("Tell me the names of 5 movies whose soundtrack was composed by <composer>")
            .param("composer", "John Williams"))
    .templateRenderer(StTemplateRenderer.builder().startDelimiterToken('<').endDelimiterToken('>').build())
    .call()
    .content();
```