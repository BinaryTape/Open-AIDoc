# Amazon Bedrock

::: info
Bedrock의 권장 사항에 따라 Spring AI는 모든 Chat 대화 구현에 Amazon Bedrock의 Converse API를 사용하도록 전환했습니다.
[Bedrock Converse API](./converse.md)는 다음과 같은 주요 이점을 제공합니다.

- 통합 인터페이스: 코드를 한 번만 작성하면 지원되는 모든 Amazon Bedrock 모델에서 사용할 수 있습니다.
- 모델 유연성: 코드 변경 없이 서로 다른 대화 모델 간을 매끄럽게 전환할 수 있습니다.
- 확장된 기능: 전용 구조를 통한 모델별 매개변수 지원
- 도구 지원: 함수 호출(Function Calling) 및 도구 사용 기능과의 네이티브 통합
- 멀티모달 기능: 비전 및 기타 멀티모달 기능 기본 내장 지원
- 미래 대비(Future-Proof): Amazon Bedrock의 권장 모범 사례 준수

Converse API는 임베딩 작업을 지원하지 않으므로 해당 작업은 현재 API에 그대로 유지되며 기존 `InvokeModel API`의 임베딩 모델 기능이 계속 유지됩니다.
:::

[Amazon Bedrock](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html)은 통합 API를 통해 다양한 AI 제공업체의 파운데이션 모델(Foundation Model)을 제공하는 완전관리형 서비스입니다.

Spring AI는 Spring `EmbeddingModel` 인터페이스를 구현하여 Amazon Bedrock을 통해 사용할 수 있는 [임베딩 AI 모델](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html)을 지원합니다.

또한 Spring AI는 모든 클라이언트에 대해 Spring 자동 구성(Auto-Configurations) 및 Boot Starter를 제공하므로 Bedrock 모델을 손쉽게 부트스트랩하고 구성할 수 있습니다.

## 시작하기 {#_getting_started}

시작하기 위한 몇 가지 단계는 다음과 같습니다.

- 프로젝트에 Bedrock용 Spring Boot starter를 추가합니다.
- AWS 자격 증명 획득: 아직 AWS 계정과 AWS CLI가 설정되어 있지 않다면 다음 동영상 가이드가 구성에 도움이 될 수 있습니다: [AWS CLI &amp; SDK Setup in Less Than 4 Minutes!](https://youtu.be/gswVHTrRX8I?si=buaY7aeI0l3-bBVb).
  액세스 키와 시크릿 키를 발급받아야 합니다.
- 사용할 모델 활성화: [Amazon Bedrock](https://us-east-1.console.aws.amazon.com/bedrock/home)으로 이동하여 왼쪽의 [Model Access](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/modelaccess) 메뉴에서 사용할 모델에 대한 접근 권한을 구성합니다.

### 프로젝트 의존성 {#_project_dependencies}

그다음 프로젝트의 Maven `pom.xml` 빌드 파일에 Spring Boot Starter 의존성을 추가합니다.

```xml
<dependency>
 <artifactId>spring-ai-starter-model-bedrock</artifactId>
 <groupId>org.springframework.ai</groupId>
</dependency>
```

또는 Gradle `build.gradle` 빌드 파일에 추가합니다.

```groovy
dependencies {
    implementation 'org.springframework.ai:spring-ai-starter-model-bedrock'
}
```

::: tip
빌드 파일에 Spring AI BOM을 추가하려면 [의존성 관리(Dependency Management)](../../../get-started/project-setup.md#dependency-management) 섹션을 참조하세요.
:::

### AWS Bedrock에 연결 {#_connect_to_aws_bedrock}

`BedrockAwsConnectionProperties`를 사용하여 AWS 자격 증명 및 리전을 구성합니다.

```shell
spring.ai.bedrock.aws.region=eu-north-1

spring.ai.bedrock.aws.access-key=YOUR_ACCESS_KEY
spring.ai.bedrock.aws.secret-key=YOUR_SECRET_KEY

spring.ai.bedrock.aws.profile.name=YOUR_PROFILE_NAME
spring.ai.bedrock.aws.profile.credentials-path=YOUR_CREDENTIALS_PATH
spring.ai.bedrock.aws.profile.configuration-path=YOUR_CONFIGURATION_PATH

spring.ai.bedrock.aws.timeout=10m
```

AWS 자격 증명은 다음 순서로 확인(resolve)됩니다.

1. Spring AI Bedrock `spring.ai.bedrock.aws.access-key` 및 `spring.ai.bedrock.aws.secret-key` 속성.
2. Spring AI Bedrock `spring.ai.bedrock.aws.profile.name`. `spring.ai.bedrock.aws.profile.credentials-path` 및 `spring.ai.bedrock.aws.profile.configuration-path`가 지정되지 않은 경우, Spring AI는 표준 AWS 공유 파일(자격 증명의 경우 `~/.aws/credentials`, 구성의 경우 `~/.aws/config`)을 사용합니다.
3. Java 시스템 속성 - `aws.accessKeyId` 및 `aws.secretAccessKey`.
4. 환경 변수 - `AWS_ACCESS_KEY_ID` 및 `AWS_SECRET_ACCESS_KEY`.
5. 시스템 속성 또는 환경 변수의 웹 ID 토큰(Web Identity Token) 자격 증명.
6. 모든 AWS SDK 및 AWS CLI가 공유하는 기본 위치(`~/.aws/credentials`)의 자격 증명 프로필 파일.
7. `AWS_CONTAINER_CREDENTIALS_RELATIVE_URI` 환경 변수가 설정되어 있고 보안 관리자(security manager)에 해당 변수에 접근할 수 있는 권한이 있는 경우 Amazon EC2 컨테이너 서비스를 통해 전달되는 자격 증명.
8. Amazon EC2 메타데이터 서비스를 통해 전달되는 인스턴스 프로필 자격 증명 또는 설정된 `AWS_ACCESS_KEY_ID` 및 `AWS_SECRET_ACCESS_KEY` 환경 변수.

AWS 리전은 `spring.ai.bedrock.aws.region` 속성이며, 기본값은 `us-east-1`입니다.
해당 속성에는 항상 값이 존재하므로 AWS SDK 리전 체인(`aws.region` 시스템 속성, `AWS_REGION` 환경 변수, 프로필 파일 및 EC2 메타데이터 서비스)은 사용되지 않습니다.
이 체인을 사용하려면 해당 속성을 빈 값(`spring.ai.bedrock.aws.region=`)으로 설정하거나 자체 `AwsRegionProvider` 빈을 정의하세요.

표준 Spring AI Bedrock 자격 증명 및 리전 속성 구성 외에도, Spring AI는 커스텀 `AwsCredentialsProvider` 및 `AwsRegionProvider` 빈을 지원합니다.

::: info
예를 들어 Spring AI와 [Spring Cloud for Amazon Web Services](https://spring.io/projects/spring-cloud-aws)를 동시에 사용하는 경우가 있습니다.
Spring AI는 Spring Cloud for Amazon Web Services 자격 증명 구성과 호환됩니다.
:::

### 선택한 Bedrock 모델 활성화 {#_enable_selected_bedrock_model}

::: info
두 Bedrock 임베딩 모델 모두 기본적으로 활성화되어 있습니다.
그중 하나만 사용하려면 `spring.ai.model.embedding=<model-name>` 속성을 설정하세요.
:::

지원되는 `&lt;model-name&gt;` 목록은 다음과 같습니다.

<table>
<tbody>
<tr>
<td>

Model

</td>
</tr>
<tr>
<td>

bedrock-cohere

</td>
</tr>
<tr>
<td>

bedrock-titan (no batch support yet)

</td>
</tr>
</tbody>
</table>

예를 들어 Bedrock Cohere 임베딩 모델만 사용하려면 `spring.ai.model.embedding=bedrock-cohere`로 설정합니다.

그런 다음 제공된 `spring.ai.bedrock.<model>.embedding.*` 속성을 사용하여 각 모델을 구성할 수 있습니다.

자세한 내용은 지원되는 각 모델에 대한 아래 문서를 참조하세요.

- [Spring AI Bedrock Cohere Embeddings](./cohere-embeddings.md): `spring.ai.model.embedding=bedrock-cohere`
- [Spring AI Bedrock Titan Embeddings](./titan-embeddings.md): `spring.ai.model.embedding=bedrock-titan`