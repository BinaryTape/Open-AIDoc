# 평가 및 테스트

모델의 출력은 결정론적이지 않으므로, AI 애플리케이션을 테스트하려면 단언(assertion)뿐만 아니라 답변을 평가해야 합니다.
Spring AI는 두 가지 방식으로 이를 지원합니다.

## 응답 평가 {#_evaluating_responses}

- [Evaluators](./evaluators.md)에서는 `Evaluator` 인터페이스와 Spring AI에서 기본 제공하는 평가기를 설명하며, 응답의 관련성 및 사실적 정확성을 검증하는 방법을 다룹니다.
- [LLM as a Judge](./llm-as-judge.md)에서는 한 모델을 사용하여 다른 모델의 답변을 채점하는 방법을 보여줍니다.

## 로컬에서 모델 및 저장소 실행하기 {#_running_models_and_stores_locally}

- [Testcontainers](./testcontainers.md)는 통합 테스트를 위한 서비스 연결을 제공합니다.
- [Docker Compose Dev Services](./docker-compose.md)는 개발 시 애플리케이션에 필요한 서비스를 시작합니다.