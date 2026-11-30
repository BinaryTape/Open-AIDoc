# 기여하기

라이브러리의 경량성과 안정성을 유지하기 위해, 기여 범위는 버그 수정, 문서 개선 및 테스트 개선으로 제한해 주시기 바랍니다.

[help wanted](https://github.com/coil-kt/coil/labels/help%20wanted) 태그가 지정된 이슈는 Coil에 처음 기여를 시작하기에 좋은 이슈입니다.

새로운 기능 아이디어가 있다면 논의가 이루어질 수 있도록 [기능 개선 요청을 등록](https://github.com/coil-kt/coil/issues/new?assignees=&labels=enhancement&template=feature_request.md&title=)하거나, 외부 라이브러리로 직접 구축해 주세요.

버그를 발견하셨다면 문제를 분석하고 수정할 수 있도록 실패하는 테스트 케이스를 기여해 주시기 바랍니다.

코드 기여를 원하시면 GitHub에서 저장소를 포크(fork)한 후 풀 리퀘스트(pull request)를 보내주시면 됩니다.

코드를 제출할 때는 코드의 가독성을 최대한 유지할 수 있도록 기존 컨벤션과 스타일을 준수해 주시기 바랍니다. 또한 `./test.sh`를 실행하여 작성한 코드가 모든 테스트를 통과하는지 확인해 주세요.

API를 변경하는 경우, `./gradlew updateKotlinAbi`를 실행하고 변경된 모든 파일을 풀 리퀘스트에 포함해 주세요.

*OkHttp의 [Contributing](https://lysine.dev/okhttp/contributing/) 섹션을 참고하여 수정되었습니다.*

## 생성형 AI {id="generative-ai"}

사람이 작업 과정에 직접 참여하여 제안된 변경 사항을 완전히 이해하고 제출 전에 검토한다면, 코딩 보조 용도로 생성형 AI를 사용하는 것은 허용됩니다.

GitHub 이슈를 Claude나 Codex에 입력한 후 어떤 변경이 이루어지는지 이해하지도 못한 채 그대로 풀 리퀘스트를 생성하는 것과 같은 무성의한 풀 리퀘스트는 검토되거나 승인되지 않습니다.

AI가 생성한 코멘트는 금지됩니다.