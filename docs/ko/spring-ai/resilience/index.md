# 복원력 및 안전성

모델 제공자 측에서 장애가 발생하거나 쓰로틀링(요청 제한) 및 타임아웃이 발생할 수 있으며, 사용자와 모델 모두 그대로 전달하고 싶지 않은 콘텐츠를 생성할 수 있습니다.
이 섹션에서는 애플리케이션이 이러한 상황에 대처할 수 있도록 돕는 기능들을 다룹니다.

- [재시도(Retry)](./retry.md)에서는 실패한 모델 호출을 재시도하는 방법과 이를 조정(튜닝)하는 방법을 설명합니다.
- [가드레일(Guardrails)](./guardrails.md)에서는 원치 않는 입력이 모델에 도달하기 전에 차단하는 방법과 검토(moderation) 모델을 사용하여 콘텐츠를 확인하는 방법을 설명합니다.

관련 주제:

- [스키마 검증 및 자체 수정(Schema Validation and Self-Correction)](../structured-output/validation.md): 모델이 예상된 스키마와 일치하지 않는 출력을 반환할 때 재시도합니다.
- [도구 호출 확인(Tool Call Confirmation)](../tools/confirmation.md): 도구 호출이 실행되기 전에 사람에게 승인을 요청합니다.
- [관찰 가능성(Observability)](../observability/index.md): 애플리케이션과 모델이 수행 중인 작업을 보여줍니다.
- [Spring AI Agent Utils](../agents/agent-utils.md) (커뮤니티): Docker 컨테이너에서 에이전트의 셸 명령을 실행하고, 시그널(signal)을 받으면 실행 중인 에이전트를 중지합니다.