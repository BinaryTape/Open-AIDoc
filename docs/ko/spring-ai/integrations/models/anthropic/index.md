---
title: "Anthropic"
---

# Anthropic {#_title}

`spring-ai-anthropic` 모듈은 Anthropic Claude 모델을 통합합니다.
이를 자동 구성하려면 `spring-ai-starter-model-anthropic` 스타터를 추가하세요.

- [Chat](./chat.md)에서는 설정, 인증, 채팅 옵션, 도구 호출(tool calling), 스트리밍, 확장 사고(extended thinking), 멀티모달 입력 및 구조화된 출력을 다룹니다.
- [Prompt Caching](./prompt-caching.md)에서는 캐싱 전략과 캐시 토큰 사용량을 다룹니다.
- [Citations](./citations.md)에서는 인용 문서 및 응답에서 인용 내용을 읽어오는 방법을 다룹니다.
- [Skills and Web Search](./skills-and-web-search.md)에서는 Anthropic 스킬과 웹 검색 도구를 다룹니다.

이 모듈의 이전 구현에서 이전하는 경우 [Anthropic 모듈을 공식 Java SDK로 마이그레이션하기](../../../upgrading/anthropic-sdk.md)를 참조하세요.

## Anthropic 호환 엔드포인트 {#_anthropic_compatible_endpoints}

### MiniMax {#_minimax}

Spring AI 2.0부터, 그리고 [MiniMax 문서에서 권장하는 대로](https://platform.minimax.io/docs/api-reference/text-anthropic-api) MiniMax 모델은 Anthropic 지원을 통해 접근해야 합니다.
`spring.ai.anthropic.base-url=https://api.minimax.io/anthropic`으로 설정하고, 예를 들어 `spring.ai.anthropic.chat.model=MiniMax-M3`과 같이 MiniMax 모델 중 하나를 선택하세요.