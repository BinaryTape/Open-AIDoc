# Amazon Bedrock

::: info
遵循 Bedrock 的建議，Spring AI 已針對 Spring AI 中的所有 Chat 對話實作過渡至使用 Amazon Bedrock 的 Converse API。
[Bedrock Converse API](./chat/bedrock-converse.md) 具有以下主要優勢：

- 統一介面：一次撰寫程式碼，即可用於任何支援的 Amazon Bedrock 模型
- 模型彈性：無須變更程式碼即可在不同的對話模型之間無縫切換
- 擴展功能：透過專用結構支援模型專屬的參數
- 工具支援：原生整合函式呼叫與工具使用功能
- 多模態功能：內建支援視覺及其他多模態特性
- 面向未來：符合 Amazon Bedrock 推薦的最佳實務

Converse API 不支援嵌入（embedding）操作，因此這些操作將保留在目前的 API 中，且現有 `InvokeModel API` 中的嵌入模型功能將繼續維持。
:::

[Amazon Bedrock](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html) 是一項託管服務，透過統一的 API 提供來自各 AI 提供商的基礎模型。

Spring AI 透過實作 Spring `EmbeddingModel` 介面，支援透過 Amazon Bedrock 提供的[嵌入 AI 模型](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html)。

此外，Spring AI 為所有用戶端提供了 Spring 自動組態與 Boot Starter，讓您能輕鬆引導啟動並設定 Bedrock 模型。

## 開始使用 {#_getting_started}

開始使用只需幾個步驟：

- 將 Bedrock 的 Spring Boot starter 新增至您的專案中。
- 取得 AWS 憑據：如果您還沒有 AWS 帳戶且尚未設定 AWS CLI，這部影片指南可以協助您進行設定：[AWS CLI &amp; SDK Setup in Less Than 4 Minutes!](https://youtu.be/gswVHTrRX8I?si=buaY7aeI0l3-bBVb)。您應該能夠藉此取得存取金鑰與安全金鑰。
- 啟用要使用的模型：前往 [Amazon Bedrock](https://us-east-1.console.aws.amazon.com/bedrock/home)，並從左側的 [Model Access](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/modelaccess) 功能表中，設定您要使用的模型存取權限。

### 專案相依性 {#_project_dependencies}

接著將 Spring Boot Starter 相依性新增至專案的 Maven `pom.xml` 建置檔案中：

```xml
<dependency>
 <artifactId>spring-ai-starter-model-bedrock</artifactId>
 <groupId>org.springframework.ai</groupId>
</dependency>
```

或是新增至 Gradle 的 `build.gradle` 建置檔案中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock'
}
```

::: tip
請參閱[相依性管理](../getting-started.md#dependency-management)小節，以將 Spring AI BOM 新增至您的建置檔案中。
:::

### 連線至 AWS Bedrock {#_connect_to_aws_bedrock}

使用 `BedrockAwsConnectionProperties` 來設定 AWS 憑據與區域：

```shell
spring.ai.bedrock.aws.region=eu-north-1

spring.ai.bedrock.aws.access-key=YOUR_ACCESS_KEY
spring.ai.bedrock.aws.secret-key=YOUR_SECRET_KEY

spring.ai.bedrock.aws.profile.name=YOUR_PROFILE_NAME
spring.ai.bedrock.aws.profile.credentials-path=YOUR_CREDENTIALS_PATH
spring.ai.bedrock.aws.profile.configuration-path=YOUR_CONFIGURATION_PATH

spring.ai.bedrock.aws.timeout=10m
```

AWS 憑據會依以下順序進行解析：

1. Spring AI Bedrock `spring.ai.bedrock.aws.access-key` 與 `spring.ai.bedrock.aws.secret-key` 屬性。
2. Spring AI Bedrock `spring.ai.bedrock.aws.profile.name`，若未指定 `spring.ai.bedrock.aws.profile.credentials-path` 與 `spring.ai.bedrock.aws.profile.configuration-path`，Spring AI 會使用標準的 AWS 共用檔案：以 `~/.aws/credentials` 作為憑據檔案，以 `~/.aws/config` 作為設定檔案。
3. Java 系統屬性 - `aws.accessKeyId` 與 `aws.secretAccessKey`。
4. 環境變數 - `AWS_ACCESS_KEY_ID` 與 `AWS_SECRET_ACCESS_KEY`。
5. 來自系統屬性或環境變數的 Web Identity Token 憑據。
6. 位於預設位置（`~/.aws/credentials`）的憑據設定檔，供所有 AWS SDK 與 AWS CLI 共用。
7. 透過 Amazon EC2 容器服務傳遞的憑據（若設定了 `AWS_CONTAINER_CREDENTIALS_RELATIVE_URI` 環境變數且安全性管理員擁有存取該變數的權限）。
8. 透過 Amazon EC2 元資料服務傳遞的執行個體設定檔憑據，或設定 `AWS_ACCESS_KEY_ID` 與 `AWS_SECRET_ACCESS_KEY` 環境變數。

AWS 區域會依以下順序進行解析：

1. Spring AI Bedrock `spring.ai.bedrock.aws.region` 屬性。
2. Java 系統屬性 - `aws.region`。
3. 環境變數 - `AWS_REGION`。
4. 位於預設位置（`~/.aws/credentials`）的憑據設定檔，供所有 AWS SDK 與 AWS CLI 共用。
5. 透過 Amazon EC2 元資料服務傳遞的執行個體設定檔區域。
6. 若未定義區域，則預設為 `US_EAST_1`。

除了標準的 Spring AI Bedrock 憑據與區域屬性設定之外，Spring AI 還支援自訂 `AwsCredentialsProvider` 與 `AwsRegionProvider` Bean。

::: info
例如，同時使用 Spring AI 與 [Spring Cloud for Amazon Web Services](https://spring.io/projects/spring-cloud-aws)。Spring AI 與 Spring Cloud for Amazon Web Services 的憑據設定完全相容。
:::

### 啟用選取的 Bedrock 模型 {#_enable_selected_bedrock_model}

::: info
預設情況下，所有模型皆處於停用狀態。您必須使用 `spring.ai.model.embedding=<model-name>` 屬性明確啟用所選的 Bedrock 模型。
:::

以下是支援的 `&lt;model-name&gt;`：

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

bedrock-titan（尚不支援批次處理）

</td>
</tr>
</tbody>
</table>

例如，若要啟用 Bedrock Cohere 嵌入模型，您需要設定 `spring.ai.model.embedding=bedrock-cohere`。

接下來，您可以使用提供的 `spring.ai.bedrock.<model>.embedding.*` 屬性來設定各個模型。

若要了解更多資訊，請參閱以下各支援模型的文件：

- [Spring AI Bedrock Cohere 嵌入](./embeddings/bedrock-cohere-embedding.md)：`spring.ai.model.embedding=bedrock-cohere`
- [Spring AI Bedrock Titan 嵌入](./embeddings/bedrock-titan-embedding.md)：`spring.ai.model.embedding=bedrock-titan`