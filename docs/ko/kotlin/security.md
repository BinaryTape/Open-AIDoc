[//]: # (title: 보안)

<show-structure depth="1"/>

JetBrains는 제품에 보안 취약점이 발생하지 않도록 최선을 다하고 있습니다. 취약점이 유입될 위험을 줄이려면 다음 모범 사례를 따르는 것이 좋습니다.

* 항상 최신 Kotlin 릴리스를 사용하세요. 보안을 위해 [Maven Central](https://central.sonatype.com/search?q=g:org.jetbrains.kotlin)에 배포되는 릴리스는 다음 PGP 키로 서명됩니다.

  * Key ID: **kt-a@jetbrains.com**
  * Fingerprint: **2FBA 29D0 8D2E 25EE 84C1 32C3 0729 A0AF F899 9A87**
  * Key size: **RSA 3072**

* 애플리케이션의 의존성을 최신 버전으로 유지하세요. 특정 버전의 의존성을 사용해야 하는 경우, 새로운 보안 취약점이 발견되었는지 주기적으로 확인하세요. [GitHub 가이드라인](https://docs.github.com/en/code-security)을 따르거나 [CVE 데이터베이스](https://cve.mitre.org/cgi-bin/cvekey.cgi?keyword=kotlin)에서 알려진 취약점을 찾아볼 수 있습니다.

Kotlin 2.4.0부터 JVM용 Kotlin 표준 라이브러리는 각 릴리스 라인에 대해 18개월의 지원 기간(support window)을 제공합니다. 언어 릴리스(2._x_._0_)와 이후의 툴링 릴리스(2._x_._20_)는 동일한 릴리스 라인(2._x_)에 속합니다. JVM용 표준 라이브러리의 보안 취약점 처리 방식에 대해 자세히 알아보려면 [표준 라이브러리 보안 지원](releases.md#standard-library-security-support)을 참고하세요.

발견하신 보안 문제에 대한 제보는 언제나 환영합니다. Kotlin에서 발견한 취약점을 보고하려면 [이슈 트래커](https://youtrack.jetbrains.com/newIssue?project=KT&c=Type%20Security%20Problem)에 직접 메시지를 등록하거나 [이메일](mailto:security@jetbrains.com)을 보내주세요.

책임 있는 공개 절차가 어떻게 운영되는지에 대한 자세한 정보는 [JetBrains 조정된 공개 정책(Coordinated Disclosure Policy)](https://www.jetbrains.com/legal/docs/terms/coordinated-disclosure/)을 참고하세요.

## Kotlin 보안 FAQ: Kotlin 아티팩트의 Protobuf 취약점 {id="kotlin-security-faq-protobuf-vulnerabilities-in-kotlin-artifacts"}
<!-- Separate when another entry added  -->

### 보안 스캐너가 Kotlin 아티팩트에서 Protobuf 취약점을 보고하는 이유는 무엇인가요? {id="why-do-security-scanners-report-protobuf-vulnerabilities-in-kotlin-artifacts"}

일부 Kotlin 아티팩트에는 Kotlin에서 수정한 `protobuf-javalite` 2.6.1 포크 버전이 번들로 포함되어 있습니다. 따라서 보안 스캐너가 이 Protobuf 버전과 관련된 CVE를 보고할 수 있습니다.

이러한 CVE 중 두 가지가 Kotlin에 영향을 미칩니다. 두 취약점 모두 클래스패스에 공격자가 제어하는 클래스가 있어야 하며, 메타데이터 파싱 속도를 늦춰 서비스 거부(DoS)를 유발할 수 있습니다.

그 외 일반적으로 보고되는 Protobuf CVE는 Kotlin이 사용하지 않는 코드에 영향을 미치거나 Kotlin의 포크 버전에서 이미 수정되었습니다.

### 현재 Kotlin에 영향을 미치는 Protobuf CVE는 무엇인가요? {id="which-protobuf-cves-currently-affect-kotlin"}

* [CVE-2022-3171](https://nvd.nist.gov/vuln/detail/CVE-2022-3171)
* [CVE-2022-3510](https://nvd.nist.gov/vuln/detail/CVE-2022-3510)

두 취약점 모두 클래스패스에 공격자가 제어하는 클래스가 존재해야 합니다. 공격자는 Protobuf 파서가 메타데이터를 파싱하는 데 과도한 시간을 소비하도록 유도하여 서비스 거부를 유발할 수 있습니다.

두 취약점 모두 데이터 손상, 원격 코드 실행(RCE) 또는 다른 유형의 보안 침해로 이어지지는 않습니다.

**임시 해결책(Workaround):** 신뢰할 수 없는 클래스를 의존성으로 사용하지 마세요.

### 보고되었으나 현재 Kotlin에 영향을 미치지 _않는_ Protobuf CVE는 무엇인가요? {id="which-reported-protobuf-cves-don-t-currently-affect-kotlin"}

* [CVE-2024-7254](https://nvd.nist.gov/vuln/detail/CVE-2024-7254)는 Kotlin 2.3의 Kotlin Protobuf 포크 버전에서 수정되었습니다([KT-80597](https://youtrack.jetbrains.com/issue/KT-80597) 참조).
  수정된 복사본에 대해서도 보안 스캐너가 여전히 이 CVE를 보고할 수 있습니다. 일부 아티팩트는 영향을 받는 구버전 `kotlin-reflect`에 여전히 의존하고 있습니다. 자세한 내용은 [다른 알려진 문제가 있나요?](#are-there-any-other-known-problems) 섹션을 참고하세요.
* [CVE-2022-3509](https://nvd.nist.gov/vuln/detail/CVE-2022-3509)는 Kotlin에 영향을 미치지 않습니다. Kotlin이 해당 취약점의 영향을 받는 텍스트 포맷 파서를 사용하지 않기 때문입니다.
* [CVE-2021-22569](https://nvd.nist.gov/vuln/detail/CVE-2021-22569)는 Kotlin에 영향을 미치지 않습니다.
  `kotlin-compiler` 및 `kotlin-compiler-embeddable` 아티팩트에는 테스트 목적으로만 전체 `protobuf-java` 라이브러리가 번들로 포함되어 있습니다. 컴파일러 코드는 여기에 접근할 수 없습니다.
* [CVE-2015-5237](https://nvd.nist.gov/vuln/detail/CVE-2015-5237) 및 [CVE-2021-22570](https://nvd.nist.gov/vuln/detail/CVE-2021-22570)은 C++ 코드에만 영향을 미치므로 Kotlin에는 영향을 미치지 않습니다.

### Kotlin에서 Protobuf를 최신 버전으로 업데이트할 수 없는 이유는 무엇인가요? {id="why-can-t-kotlin-update-protobuf-to-a-newer-version"}

Protobuf를 업데이트하려면 상당한 수준의 호환성 및 구현 변경이 필요합니다. 기술적인 세부 사항은 [KT-74258의 설명](https://youtrack.jetbrains.com/issue/KT-74258/IR-Bump-Protobuf-compiler-version#focus=Change-27-12595819.0-0)을 확인하세요.

장기적인 계획은 컴파일러, `kotlin-reflect`, `kotlin-metadata-jvm`의 Protobuf 의존성을 Kotlin의 사용 사례에 맞게 최적화된 커스텀 생성기로 교체하는 것입니다. 이 작업에 대한 최신 업데이트는 다음 YouTrack 이슈를 팔로우하여 확인하세요.

* [KT-80594: Implement a custom protobuf generator](https://youtrack.jetbrains.com/issue/KT-80594)
* [KT-80595: Implement an optimized protobuf generator for metadata](https://youtrack.jetbrains.com/issue/KT-80595)

### 어떤 Kotlin 아티팩트에 Protobuf가 번들로 포함되어 있나요? {id="which-kotlin-artifacts-bundle-protobuf"}

다음 아티팩트에는 Kotlin에서 수정한 `protobuf-javalite` 2.6.1 포크 버전이 번들로 포함되어 있습니다.

* `kotlin-compiler`
* `kotlin-reflect`
* `kotlin-metadata-jvm`
* `kotlin-build-tools-impl`
* `kotlin-compiler-embeddable`
* `kotlin-klib-commonizer-embeddable`

또한 `kotlin-compiler` 및 `kotlin-compiler-embeddable` 아티팩트에는 테스트를 위한 전체 `protobuf-java` 라이브러리가 번들로 포함되어 있습니다. 컴파일러 코드는 이 라이브러리에 접근할 수 없습니다. 프로덕션 코드는 `protobuf-javalite`만 사용합니다.

### 다른 알려진 문제가 있나요? {id="are-there-any-other-known-problems"}

2.4.21 및 2.5.0 버전을 포함한 여러 Kotlin 아티팩트가 `kotlin-reflect:1.6.10`에 의존하고 있습니다. 여기에는 `kotlin-compiler`, `kotlin-compiler-embeddable`, `kotlin-daemon`, `kotlin-main-kts` 및 스크립팅 아티팩트가 포함됩니다.

이 버전의 `kotlin-reflect`는 [CVE-2024-7254](https://nvd.nist.gov/vuln/detail/CVE-2024-7254)의 영향을 받습니다. 이를 악용하려면 클래스패스에 공격자가 제어하는 클래스가 있어야 합니다.

**임시 해결책(Workaround):** 프로젝트에 Kotlin 컴파일러를 임베드하거나 `kotlin-main-kts` 또는 JSR-223을 통해 Kotlin 스크립팅을 사용하는 경우, `kotlin-reflect` 2.3 이상 버전에 대한 명시적 의존성을 추가하세요.