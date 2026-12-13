# Amazon Bedrock

::: info
Spring AI는 Bedrock의 권장 사항에 따라 Spring AI의 모든 Chat 대화 구현체에 Amazon Bedrock의 Converse API를 사용하도록 전환했습니다.
[Bedrock Converse API](./chat/bedrock-converse.md)는 다음과 같은 주요 이점을 제공합니다:

- 통합 인터페이스: 코드를 한 번만 작성하면 지원되는 모든 Amazon Bedrock 모델에 동일하게 사용할 수 있습니다.
- 모델 유연성: 코드 변경 없이 서로 다른 대화 모델 간을 매끄럽게 전환할 수 있습니다.
- 확장된 기능: 전용 구조체를 통해 모델별 파라미터를 지원합니다.
- 도구 지원: 함수 호출(Function Calling) 및 도구 사용 기능과의 네이티브 통합을 지원합니다.
- 멀티모달 기능: 비전 및 기타 멀티모달 기능을 기본적으로 지원합니다.
- 미래 지향성: Amazon Bedrock이 권장하는 모범 사례(Best practices)를 준수합니다.

Converse API는 임베딩 작업을 지원하지 않으므로, 임베딩 기능은 현재 API에 그대로 유지되며 기존 `InvokeModel API`의 임베딩 모델 기능이 계속해서 유지됩니다.
:::

[Amazon Bedrock](https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html)은 여러 AI 제공업체의 파운데이션 모델을 단일 통합 API를 통해 제공하는 완전관리형 서비스입니다.

Spring AI는 Spring의 `EmbeddingModel` 인터페이스를 구현하여 Amazon Bedrock을 통해 사용할 수 있는 [임베딩 AI 모델](https://docs.aws.amazon.com/bedrock/latest/userguide/model-ids-arns.html)을 지원합니다.

또한, Spring AI는 모든 클라이언트에 대한 Spring 자동 구성(Auto-Configuration) 및 Boot Starter를 제공하므로 Bedrock 모델을 손쉽게 부트스트랩하고 설정할 수 있습니다.

## 시작하기 {#_getting_started}

시작하기 위한 몇 가지 단계는 다음과 같습니다:

- 프로젝트에 Bedrock용 Spring Boot Starter를 추가합니다.
- AWS 자격 증명(Credentials) 획득: 아직 AWS 계정이 없거나 AWS CLI가 설정되어 있지 않다면 다음 비디오 가이드를 참고하여 설정할 수 있습니다: [AWS CLI &amp; SDK Setup in Less Than 4 Minutes!](https://youtu.be/gswVHTrRX8I?si=buaY7aeI0l3-bBVb). 액세스 키와 시크릿 키를 발급받을 수 있습니다.
- 사용할 모델 활성화: [Amazon Bedrock](https://us-east-1.console.aws.amazon.com/bedrock/home)으로 이동한 후 좌측의 [Model Access](https://us-east-1.console.aws.amazon.com/bedrock/home?region=us-east-1#/modelaccess) 메뉴에서 사용할 모델에 대한 액세스 권한을 설정합니다.

### 프로젝트 의존성 {#_project_dependencies}

그다음 프로젝트의 Maven `pom.xml` 빌드 파일에 Spring Boot Starter 의존성을 추가합니다:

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
빌드 파일에 Spring AI BOM을 추가하는 방법은 [의존성 관리(Dependency Management)](../getting-started.md#dependency-management) 섹션을 참고하세요.
:::

### AWS Bedrock에 연결하기 {#_connect_to_aws_bedrock}

`BedrockAwsConnectionProperties`를 사용하여 AWS 자격 증명과 리전을 설정합니다:

```shell
spring.ai.bedrock.aws.region=eu-north-1

spring.ai.bedrock.aws.access-key=YOUR_ACCESS_KEY
spring.ai.bedrock.aws.secret-key=YOUR_SECRET_KEY

spring.ai.bedrock.aws.profile.name=YOUR_PROFILE_NAME
spring.ai.bedrock.aws.profile.credentials-path=YOUR_CREDENTIALS_PATH
spring.ai.bedrock.aws.profile.configuration-path=YOUR_CONFIGURATION_PATH

spring.ai.bedrock.aws.timeout=10m
```

AWS 자격 증명은 다음 순서에 따라 확인(resolve)됩니다:

1. Spring AI Bedrock의 `spring.ai.bedrock.aws.access-key` 및 `spring.ai.bedrock.aws.secret-key` 프로퍼티.
2. Spring AI Bedrock의 `spring.ai.bedrock.aws.profile.name`. `spring.ai.bedrock.aws.profile.credentials-path` 및 `spring.ai.bedrock.aws.profile.configuration-path`가 지정되지 않은 경우, Spring AI는 표준 AWS 공유 파일인 자격 증명용 `~/.aws/credentials` 및 설정용 `~/.aws/config`를 사용합니다.
3. 자바 시스템 프로퍼티 - `aws.accessKeyId` 및 `aws.secretAccessKey`.
4. 환경 변수 - `AWS_ACCESS_KEY_ID` 및 `AWS_SECRET_ACCESS_KEY`.
5. 시스템 프로퍼티 또는 환경 변수의 웹 자격 증명(Web Identity Token).
6. 모든 AWS SDK 및 AWS CLI에서 공유하는 기본 위치(`~/.aws/credentials`)의 자격 증명 프로필 파일.
7. `AWS_CONTAINER_CREDENTIALS_RELATIVE_URI` 환경 변수가 설정되어 있고 보안 관리자가 해당 변수에 액세스할 수 있는 권한을 가진 경우, Amazon EC2 컨테이너 서비스를 통해 제공되는 자격 증명.
8. Amazon EC2 메타데이터 서비스를 통해 제공되는 인스턴스 프로필 자격 증명 또는 `AWS_ACCESS_KEY_ID` 및 `AWS_SECRET_ACCESS_KEY` 환경 변수 설정값.

AWS 리전은 다음 순서에 따라 확인됩니다:

1. Spring AI Bedrock의 `spring.ai.bedrock.aws.region` 프로퍼티.
2. 자바 시스템 프로퍼티 - `aws.region`.
3. 환경 변수 - `AWS_REGION`.
4. 모든 AWS SDK 및 AWS CLI에서 공유하는 기본 위치(`~/.aws/credentials`)의 자격 증명 프로필 파일.
5. Amazon EC2 메타데이터 서비스를 통해 제공되는 인스턴스 프로필 리전.
6. 리전이 정의되지 않은 경우 기본값인 `US_EAST_1`로 설정

표준 Spring AI Bedrock 자격 증명 및 리전 프로퍼티 구성 외에도, Spring AI는 커스텀 `AwsCredentialsProvider` 및 `AwsRegionProvider` 빈(Bean) 등록을 지원합니다.

::: info
예를 들어, Spring AI와 [Spring Cloud for Amazon Web Services](https://spring.io/projects/spring-cloud-aws)를 동시에 사용하는 경우가 있습니다. Spring AI는 Spring Cloud for Amazon Web Services의 자격 증명 구성과 완벽히 호환됩니다.
:::

### 선택한 Bedrock 모델 활성화 {#_enable_selected_bedrock_model}

::: info
기본적으로 모든 모델은 비활성화되어 있습니다. `spring.ai.model.embedding=<model-name>` 프로퍼티를 사용하여 사용할 Bedrock 모델을 명시적으로 활성화해야 합니다.
:::

지원되는 `&lt;model-name&gt;` 목록은 다음과 같습니다:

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

bedrock-titan (아직 배치 미지원)

</td>
</tr>
</tbody>
</table>

예를 들어 Bedrock Cohere 임베딩 모델을 활성화하려면 `spring.ai.model.embedding=bedrock-cohere`를 설정해야 합니다.

그런 다음 제공되는 `spring.ai.bedrock.<model>.embedding.*` 프로퍼티를 사용하여 각 모델을 설정할 수 있습니다.

자세한 내용은 지원되는 각 모델의 아래 문서를 참조하세요.

- [Spring AI Bedrock Cohere Embeddings](./embeddings/bedrock-cohere-embedding.md): `spring.ai.model.embedding=bedrock-cohere`
- [Spring AI Bedrock Titan Embeddings](./embeddings/bedrock-titan-embedding.md): `spring.ai.model.embedding=bedrock-titan`