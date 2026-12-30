# Quixotic AI Jinfer

::: info 커뮤니티 유지 관리
jinfer Spring AI 연동은 Spring AI 프로젝트 외부의 커뮤니티에서 유지 관리하며, 자체 일정에 따라 릴리스됩니다.
해당 [공식 문서](https://github.com/qxoticai/qxotic/tree/main/jinfer/jinfer-spring-ai)가 기준 문서이며, 질문 및 이슈는 [이슈 트래커](https://github.com/qxoticai/qxotic/issues)에 등록해 주시기 바랍니다.
다른 모든 커뮤니티 프로젝트와 마찬가지로 Spring AI의 지원 및 보안 정책이 적용되지 않습니다. 자세한 내용은 [지원 및 보안](../../community/index.md#community-support)을 참고하세요.
:::

[jinfer](https://github.com/qxoticai/qxotic/tree/main/jinfer)("JVM inference")는 [Quixotic AI](https://qxotic.ai) 프로젝트의 순수 JVM 기반 추론 엔진입니다.
별도의 추론 서버 없이 애플리케이션의 JVM 내부에서 직접 GGUF 모델을 실행합니다.

이 연동은 Quixotic AI 프로젝트에서 유지 관리하며, 아티팩트는 `com.qxotic` 그룹으로 Maven Central에 배포됩니다.

| 모델 유형 | 다루는 내용 |
| --- | --- |
| [Chat](./chat.md) | 이미지, 오디오, 비디오 입력을 지원하는 채팅, 음성 응답, 도구 호출(tool calling), 문법 제약 기반 구조화된 출력(grammar-constrained structured output), 추론(reasoning), 프롬프트 캐싱 및 추측 디코딩(speculative decoding). 여기서 시작하세요: 이 페이지에서는 다른 페이지들과 공유하는 사전 요구 사항, 모델 참조 및 설정 방법도 다룹니다. |
| [Embeddings](./embeddings.md) | 텍스트 및 미디어 임베딩, 쿼리 및 문서 프롬프트 자동 적용, RAG 파이프라인을 위한 리랭킹(reranking). |
| [Text to Speech](./speech.md) | Inflect 및 Kokoro를 활용한 음성 합성(WAV 파일 또는 스트리밍 PCM 지원). |
| [Transcription](./transcription.md) | NVIDIA Parakeet을 활용한 음성 인식(단어별 타이밍 및 신뢰도 제공). |
| [Decision](./decision.md) | Liquid AI d1 및 vLLM Semantic Router d3를 활용한 의사 결정: 텍스트를 생성하지 않고 예/아니오, 선택지, 점수 응답을 해당 확률과 함께 제공. |