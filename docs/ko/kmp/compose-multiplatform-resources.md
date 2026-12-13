[//]: # (title: 리소스 개요)
<web-summary>Compose Multiplatform에서 리소스를 다루는 방법을 알아봅니다.</web-summary>

Compose Multiplatform은 지원되는 모든 플랫폼의 공통 코드에서 리소스에 접근할 수 있도록 전용 리소스 라이브러리(`org.jetbrains.compose.components:components-resources`)와 Gradle 플러그인 지원을 제공합니다.
리소스는 이미지, 글꼴, 문자열과 같이 애플리케이션에서 사용할 수 있는 정적 콘텐츠를 의미합니다.

Compose Multiplatform에서 리소스를 다룰 때는 다음과 같은 현재 제약 사항 및 특성을 고려해야 합니다.

* 거의 모든 리소스는 호출 스레드(caller thread)에서 동기식으로 읽힙니다.
  유일한 예외는 비동기식으로 읽히는 raw 파일 및 [웹 리소스](compose-web-resources.md)입니다.
* 리소스가 누락된 경우 모든 플랫폼에서 오류가 발생하지만, 다음과 같은 예외가 있습니다.
  * 웹 환경에서는 리소스 로드에 실패할 경우 `painterResource()` 및 `stringResource()`와 같은 컴포저블이 빈 플레이스홀더를 표시합니다.
  * iOS 및 웹 환경에서는 [`Res.getUri()`](compose-multiplatform-resources-usage.md#accessing-multiplatform-resources-from-external-libraries)가 리소스의 존재 여부를 확인하지 않습니다.
* 긴 비디오와 같은 대용량 raw 파일을 스트림으로 읽는 것은 아직 지원되지 않습니다.
  개별 파일을 시스템 API(예: [kotlinx-io](https://github.com/Kotlin/kotlinx-io) 라이브러리)로 전달하려면 [`getUri()`](compose-multiplatform-resources-usage.md#accessing-multiplatform-resources-from-external-libraries) 함수를 사용하세요.

Compose Multiplatform에서 리소스를 사용하는 방법을 자세히 알아보려면 다음 주요 섹션을 참조하세요.

* [멀티플랫폼 리소스 설정 및 구성](compose-multiplatform-resources-setup.md)

  `resources` 라이브러리 의존성을 추가하고 앱에서 접근해야 하는 모든 리소스를 설정합니다.

* [앱에서 멀티플랫폼 리소스 사용하기](compose-multiplatform-resources-usage.md)

  자동 생성된 접근자(accessor)를 사용하여 UI 코드에서 직접 리소스에 접근하는 방법을 알아봅니다.

* [로컬 리소스 환경](compose-resource-environment.md)
  
  인앱 테마 및 언어와 같은 앱의 리소스 환경을 관리합니다.