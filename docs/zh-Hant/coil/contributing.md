# 貢獻指南

為了保持程式庫精簡與穩定，請將貢獻限制在錯誤修正、文件改進以及測試改進方面。

標記為 [help wanted](https://github.com/coil-kt/coil/labels/help%20wanted) 的問題，是開始向 Coil 做出貢獻的絕佳切入點。

如果您有新功能的想法，請[建立增強功能請求](https://github.com/coil-kt/coil/issues/new?assignees=&labels=enhancement&template=feature_request.md&title=)以便進行討論，或是將其建置在外部程式庫中。

如果您發現了錯誤，請提供一個會失敗的測試案例，以便我們進行研究和修復。

如果您想貢獻程式碼，可以透過 GitHub 分支存儲庫並發送提取要求來進行。

提交程式碼時，請盡力遵循現有的慣例和風格，以保持程式碼盡可能具備高可讀性。同時也請執行 `./test.sh`，確保您的程式碼通過所有測試。

如果您正在變更 API，請執行 `./gradlew updateKotlinAbi`，並在您的提取要求中包含任何已變更的檔案。

*修改自 OkHttp 的 [Contributing](https://lysine.dev/okhttp/contributing/) 章節。*

## 生成式 AI {id="generative-ai"}

只要有人員持續參與監督、理解提議的變更，並在提交之前進行審查，使用生成式 AI 來協助編碼是可以接受的。

敷衍草率的提取要求（例如直接將 Claude 或 Codex 對準某個 GitHub 問題，並在完全不了解變更內容的情況下建立提取要求）將不會被審查或接受。

嚴格禁止使用 AI 產生的評論與註解。