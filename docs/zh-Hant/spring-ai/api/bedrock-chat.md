# Amazon Bedrock

::: info
遵循 Bedrock 的建議，Spring AI 已針對 Spring AI 中的所有 Chat 對話實作轉換為使用 Amazon Bedrock 的 Converse API。
[Bedrock Converse API](./chat/bedrock-converse.md) 具有以下主要優勢：

- 統一介面：編寫一次程式碼，即可用於任何受支援的 Amazon Bedrock 模型
- 模型彈性：無縫切換不同的對話模型，無需變更程式碼
- 擴充功能：透過專用結構支援特定模型參數
- 工具支援：原生整合函式呼叫與工具使用功能
- 多模態功能：內建支援視覺與其他多模態特性
- 面向未來：與 Amazon Bedrock 推薦的最佳實務保持一致

Converse API 不支援嵌入（embedding）操作，因此這些操作將保留在目前的 API 中，且現有 `InvokeModel API` 中的嵌入模型功能將會繼續維護
:::

[Amazon Bedrock](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html) 是一項受管服務，提供來自各 AI 提供者的基礎模型（foundation models），並可透過統一的 API 進行存取。

Spring AI 透過實作 Spring 的 `EmbeddingModel` 介面，支援透過 Amazon Bedrock 提供的 [Embedding AI 模型](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html)。

此外，Spring AI 為所有用戶端提供了 Spring Auto-Configurations 與 Boot Starters，讓您可以輕鬆地為 Bedrock 模型進行啟動與配置。

## 開始使用 {#_getting_started}

開始使用只需幾個步驟：

- 將適用於 Bedrock 的 Spring Boot starter 新增至您的專案中。
- 取得 AWS 憑據：如果您還沒有 AWS 帳戶且尚未配置 AWS CLI，此影片指南可協助您進行配置：[AWS CLI &amp; SDK Setup in Less Than 4 Minutes!](https://youtu.be/gswVHTrRX8I?si=buaY7aeI0l3-bBVb)。您應該能夠取得存取金鑰與安全金鑰。
- 啟用要使用的模型：前往 [Amazon Bedrock](https://us-east-1.console.aws.amazon.com/bedrock/home)，並從左側的 [Model Access](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/modelaccess) 功能表中，配置您要使用的模型存取權限。

### 專案相依性 {#_project_dependencies}

然後將 Spring Boot Starter 相依性新增至專案的 Maven `pom.xml` 建置檔案中：

```xml
<dependency>
 <artifactId>spring-ai-starter-model-bedrock</artifactId>
 <groupId>org.springframework.ai</groupId>
</dependency>
```

或新增至 Gradle `build.gradle` 建置檔案中。

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock'
}
```

::: tip
請參閱[相依性管理](../getting-started.md#dependency-management)小節，將 Spring AI BOM 新增至您的建置檔案中。
:::

### 連線至 AWS Bedrock {#_connect_to_aws_bedrock}

使用 `BedrockAwsConnectionProperties` 來配置 AWS 憑據與區域：

```shell
spring.ai.bedrock.aws.region=eu-north-1

spring.ai.bedrock.aws.access-key=YOUR_ACCESS_KEY
spring.ai.bedrock.aws.secret-key=YOUR_SECRET_KEY

spring.ai.bedrock.aws.profile.name=YOUR_PROFILE_NAME
spring.ai.bedrock.aws.profile.credentials-path=YOUR_CREDENTIALS_PATH
spring.ai.bedrock.aws.profile.configuration-path=YOUR_CONFIGURATION_PATH

spring.ai.bedrock.aws.timeout=10m
```

AWS 憑據的解析順序如下：

1. Spring AI Bedrock `spring.ai.bedrock.aws.access-key` 與 `spring.ai.bedrock.aws.secret-key` 屬性。
2. Spring AI Bedrock `spring.ai.bedrock.aws.profile.name`，若未指定 `spring.ai.bedrock.aws.profile.credentials-path` 與 `spring.ai.bedrock.aws.profile.configuration-path`，Spring AI 會使用標準 AWS 共享檔案：憑據使用 `~/.aws/credentials`，配置使用 `~/.aws/config`。
3. Java 系統屬性 - `aws.accessKeyId` 與 `aws.secretAccessKey`。
4. 環境變數 - `AWS_ACCESS_KEY_ID` 與 `AWS_SECRET_ACCESS_KEY`。
5. 來自系統屬性或環境變數的 Web 身分權杖（Web Identity Token）憑據。
6. 所有 AWS SDK 與 AWS CLI 共用的預設位置（`~/.aws/credentials`）中的憑據設定檔檔案。
7. 若設定了 `AWS_CONTAINER_CREDENTIALS_RELATIVE_URI` 環境變數且安全管理員有權存取該變數，則透過 Amazon EC2 容器服務傳送的憑據。
8. 透過 Amazon EC2 元資料服務傳送的執行個體設定檔（Instance profile）憑據，或設定 `AWS_ACCESS_KEY_ID` 與 `AWS_SECRET_ACCESS_KEY` 環境變數。

AWS 區域的解析順序如下：

1. Spring AI Bedrock `spring.ai.bedrock.aws.region` 屬性。
2. Java 系統屬性 - `aws.region`。
3. 環境變數 - `AWS_REGION`。
4. 所有 AWS SDK 與 AWS CLI 共用的預設位置（`~/.aws/credentials`）中的憑據設定檔檔案。
5. 透過 Amazon EC2 元資料服務傳送的執行個體設定檔區域。
6. 若未定義區域，則預設為 `US_EAST_1`

除了標準的 Spring AI Bedrock 憑據與區域屬性配置外，Spring AI 還支援自訂的 `AwsCredentialsProvider` 和 `AwsRegionProvider` Bean。

::: info
例如，同時使用 Spring AI 與 [Spring Cloud for Amazon Web Services](https://spring.io/projects/spring-cloud-aws)。Spring AI 與 Spring Cloud for Amazon Web Services 的憑據配置完全相容。
:::

### 啟用選取的 Bedrock 模型 {#_enable_selected_bedrock_model}

::: info
預設情況下，所有模型皆已停用。您必須使用 `spring.ai.model.embedding=<model-name>` 屬性明確啟用所選的 Bedrock 模型。
:::

以下是受支援的 `&lt;model-name&gt;`：

<table>
<tbody>
<tr>
<td>

模型

</td>
</tr>
<tr>
<td>

bedrock-cohere

</td>
</tr>
<tr>
<td>

bedrock-titan（目前尚無批次支援）

</td>
</tr>
</tbody>
</table>

例如，若要啟用 Bedrock Cohere 嵌入模型，您需要設定 `spring.ai.model.embedding=bedrock-cohere`。

接下來，您可以使用 `spring.ai.bedrock.<model>.embedding.*` 屬性來配置提供的各個模型。

如需更多資訊，請參閱以下各受支援模型的文件：

- [Spring AI Bedrock Cohere 嵌入](./embeddings/bedrock-cohere-embedding.md)：`spring.ai.model.embedding=bedrock-cohere`
- [Spring AI Bedrock Titan 嵌入](./embeddings/bedrock-titan-embedding.md)：`spring.ai.model.embedding=bedrock-titan`