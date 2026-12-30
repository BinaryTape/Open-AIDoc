# Amazon Bedrock

::: info
遵循 Bedrock 的建議，Spring AI 已為 Spring AI 中的所有 Chat 對話實作轉換為使用 Amazon Bedrock 的 Converse API。
[Bedrock Converse API](./converse.md) 具有以下主要優點：

- 統一的介面：只需撰寫一次程式碼，即可用於任何受支援的 Amazon Bedrock 模型
- 模型彈性：無須修改程式碼，即可在不同的對話模型之間無縫切換
- 擴充功能性：透過專用結構支援模型特有的參數
- 工具支援：原生整合函式呼叫與工具使用功能
- 多模態能力：內建對視覺和其他多模態特性的支援
- 面向未來：符合 Amazon Bedrock 推薦的最佳實務

Converse API 不支援嵌入 (embedding) 操作，因此這些操作將保留在目前的 API 中，且現有 `InvokeModel API` 中的嵌入模型功能將會繼續維持。
:::

[Amazon Bedrock](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html) 是一項受管服務，提供來自各種 AI 提供者的基礎模型，可透過統一的 API 進行存取。

Spring AI 透過實作 Spring `EmbeddingModel` 介面，支援可透過 Amazon Bedrock 使用的 [AI 嵌入模型](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html)。

此外，Spring AI 為所有用戶端提供了 Spring 自動配置 (Auto-Configurations) 與 Boot Starters，讓你能輕鬆引導啟動並為 Bedrock 模型進行配置。

## 快速入門 {#_getting_started}

快速入門只需幾個步驟：

- 將 Bedrock 的 Spring Boot starter 新增至你的專案中。
- 取得 AWS 憑據：如果你尚未擁有 AWS 帳戶並完成 AWS CLI 的配置，此影片指南可協助你進行配置：[AWS CLI &amp; SDK Setup in Less Than 4 Minutes!](https://youtu.be/gswVHTrRX8I?si=buaY7aeI0l3-bBVb)。
  你應當能夠取得存取金鑰與安全金鑰。
- 啟用要使用的模型：前往 [Amazon Bedrock](https://us-east-1.console.aws.amazon.com/bedrock/home)，並從左側的 [Model Access](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/modelaccess) 功能表中，配置你要使用的模型存取權。

### 專案相依性 {#_project_dependencies}

接著將 Spring Boot Starter 相依性新增至專案的 Maven `pom.xml` 組建檔中：

```xml
<dependency>
 <artifactId>spring-ai-starter-model-bedrock</artifactId>
 <groupId>org.springframework.ai</groupId>
</dependency>
```

或新增至 Gradle `build.gradle` 組建檔中：

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock'
}
```

::: tip
請參閱[相依性管理](../../../get-started/project-setup.md#dependency-management)小節，以將 Spring AI BOM 新增至你的組建檔中。
:::

### 連線至 AWS Bedrock {#_connect_to_aws_bedrock}

使用 `BedrockAwsConnectionProperties` 來配置 AWS 憑據和區域：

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

1. Spring AI Bedrock 的 `spring.ai.bedrock.aws.access-key` 和 `spring.ai.bedrock.aws.secret-key` 屬性。
2. Spring AI Bedrock 的 `spring.ai.bedrock.aws.profile.name`；若未指定 `spring.ai.bedrock.aws.profile.credentials-path` 與 `spring.ai.bedrock.aws.profile.configuration-path`，Spring AI 會使用標準 AWS 共享檔案：`~/.aws/credentials` 作為憑據檔，`~/.aws/config` 作為設定檔。
3. Java 系統屬性 — `aws.accessKeyId` 與 `aws.secretAccessKey`。
4. 環境變數 — `AWS_ACCESS_KEY_ID` 與 `AWS_SECRET_ACCESS_KEY`。
5. 來自系統屬性或環境變數的 Web 身分權杖 (Web Identity Token) 憑據。
6. 位於預設位置 (`~/.aws/credentials`) 的憑據設定檔，由所有 AWS SDK 和 AWS CLI 共享。
7. 若設定了 `AWS_CONTAINER_CREDENTIALS_RELATIVE_URI` 環境變數且安全性管理員具有存取該變數的權限，則透過 Amazon EC2 容器服務傳遞的憑據。
8. 透過 Amazon EC2 元資料服務傳遞的執行個體設定檔憑據，或設定 `AWS_ACCESS_KEY_ID` 與 `AWS_SECRET_ACCESS_KEY` 環境變數。

AWS 區域由 `spring.ai.bedrock.aws.region` 屬性指定，預設值為 `us-east-1`。
由於該屬性一律有值，因此 AWS SDK 區域鏈（`aws.region` 系統屬性、`AWS_REGION` 環境變數、設定檔檔案以及 EC2 元資料服務）將不會被使用。
若要使用該鏈，請將該屬性設為空值 (`spring.ai.bedrock.aws.region=`)，或定義你自己的 `AwsRegionProvider` bean。

除了標準的 Spring AI Bedrock 憑據與區域屬性配置之外，Spring AI 還支援自訂的 `AwsCredentialsProvider` 和 `AwsRegionProvider` bean。

::: info
例如，同時使用 Spring AI 與 [Spring Cloud for Amazon Web Services](https://spring.io/projects/spring-cloud-aws)。
Spring AI 與 Spring Cloud for Amazon Web Services 的憑據配置相容。
:::

### 啟用選定的 Bedrock 模型 {#_enable_selected_bedrock_model}

::: info
兩種 Bedrock 嵌入模型預設皆已啟用。
若只想使用其中一種，請設定 `spring.ai.model.embedding=<model-name>` 屬性。
:::

以下為支援的 `&lt;model-name&gt;`：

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

例如，若要僅使用 Bedrock Cohere 嵌入模型，請設定 `spring.ai.model.embedding=bedrock-cohere`。

接下來，你可以使用提供的 `spring.ai.bedrock.<model>.embedding.*` 屬性來配置各個模型。

如需詳細資訊，請參閱以下各受支援模型的文件。

- [Spring AI Bedrock Cohere 嵌入](./cohere-embeddings.md)：`spring.ai.model.embedding=bedrock-cohere`
- [Spring AI Bedrock Titan 嵌入](./titan-embeddings.md)：`spring.ai.model.embedding=bedrock-titan`