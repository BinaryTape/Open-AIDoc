---
status: deprecated
---

# A2A 0.3 SDK

--8<-- "a2a-snippets.md:v0_3-deprecated"

--8<-- "versioning-snippets.md:beta"

Koog 包含 A2A（Agent-to-Agent）通訊協定 0.3 版的凍結實作，並作為獨立的 `a2a-v0_3-*` 和 `agents-features-a2a-v0_3-*` 模組發佈。
保留它是為了讓現有應用程式在遷移至目前 A2A SDK 的過渡期間能繼續運作。
0.3 SDK 已被棄用，且不再提供任何新功能。

若要遷移至目前的 SDK，請參閱[從 0.3 遷移](../migration-from-v0_3.md)。
關於通訊協定本身，請參閱 [A2A 概觀](../index.md)。

## 0.3 SDK 有何不同 {id="what-is-different-in-the-03-sdk"}

- 套件為 `ai.koog.a2a.v0_3.*` 與 `ai.koog.agents.a2a.v0_3.*`。
- 構件為 `a2a-v0_3-*` 與 `agents-features-a2a-v0_3-*`。
- Koog 訊息元資料鍵為 `a2a_0_3_metadata`。
- 本節中的文件頁面說明了 0.3 版 API。其程式碼片段會在文件建置時一併編譯，並已隱藏棄用警告。

## 文件 {id="documentation"}

- [A2A 伺服器](a2a-server.md)：透過 A2A 通訊協定公開 Agent。
- [A2A 用戶端](a2a-client.md)：與符合 A2A 規範的 Agent 進行通訊。
- [A2A 與 Koog 整合](a2a-koog-integration.md)：將 Koog Agent 公開為 A2A 伺服器，並將 Koog Agent 連線至其他 A2A Agent。

如需可執行的範例，請參閱 [0.3 範例](https://github.com/JetBrains/koog/tree/develop/examples/simple-examples/src/main/kotlin/ai/koog/agents/example/a2a/v0_3)。
它們的 Gradle 執行任務帶有 `V0_3` 後綴，例如 `runExampleSimpleJokeAgentServerV0_3`。