---
title: "jitLLM"
---

# jitLLM {#_title}

::: info 커뮤니티 유지 관리
jitLLM Spring AI 통합은 Spring AI 프로젝트 외부에서 커뮤니티에 의해 유지 관리되며, 자체 일정에 따라 릴리스됩니다.
해당 [문서](https://github.com/beehive-lab/jitllm/tree/main/spring-ai)가 최신 공식 정보의 기준(source of truth)이며, 질문과 이슈는 [이슈 트래커](https://github.com/beehive-lab/jitllm/issues)에 등록해 주시기 바랍니다.
모든 커뮤니티 프로젝트와 마찬가지로 Spring AI의 지원 및 보안 정책이 적용되지 않습니다. 자세한 내용은 [지원 및 보안](../../community/index.md#community-support)을 참고하세요.
:::

[jitLLM](https://github.com/beehive-lab/jitllm)은 별도의 추론 서버 없이 애플리케이션의 JVM 내에서 직접 GGUF 모델을 실행합니다.
동일한 jar를 사용하여 CPU에서 모델을 실행하거나, [TornadoVM](https://github.com/beehive-lab/TornadoVM)을 통해 NVIDIA(CUDA), Intel 및 AMD(OpenCL), Apple Silicon(Metal) 등의 GPU에서 모델을 실행할 수 있습니다.

이 통합은 jitLLM 프로젝트에 의해 유지 관리되고 jitLLM과 함께 릴리스되며, 관련 아티팩트는 Maven Central의 `io.github.beehive-lab` 그룹 아래에 배포됩니다.

| 모델 유형 | 지원 범위 |
| --- | --- |
| [Chat](./chat.md) | CPU 또는 GPU에서의 채팅 및 스트리밍, 도구 호출(tool calling), 추론(thinking) 제어, Hugging Face 모델 다운로드 및 디바이스 메모리 사전 검사(preflight). |