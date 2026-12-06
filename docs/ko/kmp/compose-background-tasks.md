[//]: # (title: Compose Multiplatform에서 백그라운드 작업 예약 및 관리)

사용자가 앱과 직접 상호작용하고 있지 않을 때도 데이터를 동기화하거나, 파일을 업로드하거나, 기타 작업을 수행해야 할 수 있습니다. 이러한 작업을 예약하기 위해 제공되는 API는 플랫폼마다 다릅니다.

* Android는 [WorkManager](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started)뿐만 아니라 정확한 알람(exact alarms) 및 포그라운드 서비스(foreground services)를 위한 특화된 API를 제공합니다.
* iOS는 새로고침 및 처리 작업을 위한 [Background Tasks framework](https://developer.apple.com/documentation/backgroundtasks)를 제공합니다.
* 데스크톱 앱은 앱 프로세스 내 작업을 위해 [`ScheduledExecutorService`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ScheduledExecutorService.html)와 같은 JVM API를 사용하거나, 앱이 종료된 후에도 작업이 계속되어야 하는 경우 운영체제 서비스와 연동할 수 있습니다.
* 웹 앱은 [Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API), [Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API) 또는 [Background Sync](https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API)와 같은 브라우저 API를 사용할 수 있습니다. 지원 여부와 실행 동작은 브라우저에 따라 달라집니다.

모바일 플랫폼에서는 배터리 상태, 네트워크 가용성, 시스템 리소스 제한 등의 요소를 기반으로 운영체제가 백그라운드 작업 실행 시점을 결정합니다. 따라서 예약된 시간은 정확한 실행 시간이라기보다는 '가장 빠른 시작 가능 시간'으로 간주해야 합니다.

Compose Multiplatform은 공통 백그라운드 작업 API를 별도로 제공하지 않습니다. Android와 iOS의 경우, 커뮤니티 라이브러리인 [KMP WorkManager](https://github.com/brewkits/kmpworkmanager)가 백그라운드 작업을 예약하기 위한 공통 API를 제공합니다.

## Android 및 iOS에서 KMP WorkManager 사용하기 {id="use-kmp-workmanager-on-android-and-ios"}

KMP WorkManager는 Android WorkManager와 iOS `BGTaskScheduler`를 기반으로 공통 API를 제공합니다. 이를 통해 각 플랫폼별로 예약 로직을 따로 구현하지 않고도 백그라운드 작업을 관리할 수 있습니다.

이 라이브러리는 현재 Android와 iOS만 지원합니다. 지원되는 플랫폼 버전, 설정 요구 사항 및 API는 변경될 수 있으므로, 사용하기 전에 라이브러리의 [설치 및 플랫폼 설정 가이드](https://github.com/brewkits/kmpworkmanager/blob/main/docs/platform-setup.md)를 확인하세요.

백그라운드 로직은 `commonMain` 코드에 구현할 수 있지만, Worker 정의는 각각 해당하는 `androidMain` 및 `iosMain` 파일에서 해야 합니다. 다음 예제에서 `scheduleSync()`는 네트워크 연결이 가능할 때 실행되도록 등록된 `SyncWorker`를 예약합니다. 이 함수를 앱의 코루틴 스코프(coroutine scope)에서 실행하세요.

```kotlin
suspend fun scheduleSync() {
    val workManager = KmpWorkManager.getInstance()
    val scheduler = workManager.backgroundTaskScheduler

    val result = scheduler.enqueue(
        id = "sync-pending-changes",
        trigger = TaskTrigger.OneTime(initialDelayMs = 0),
        workerClassName = "SyncWorker",
        constraints = Constraints(
            requiresNetwork = true,
        ),
        policy = ExistingPolicy.KEEP,
    )

    if (result == ScheduleResult.ACCEPTED) {
        println("Sync scheduled")
    }
}
```

`ExistingPolicy.KEEP`을 사용하면 동일한 `id`를 재사용할 때 스케줄러가 해당 작업의 다른 인스턴스를 추가하지 않도록 방지합니다. 작업을 취소하려면 동일한 `id`로 `cancel()`을 호출합니다.

```kotlin
fun cancelSync() {
    val workManager = KmpWorkManager.getInstance()
    val scheduler = workManager.backgroundTaskScheduler
    scheduler.cancel("sync-pending-changes")
}
```

KMP WorkManager는 주기적 작업, 실행 제약 조건(constraints), 재시도, 작업 상태 관찰, 작업 체이닝(task chains), 그룹 취소도 지원합니다. Worker 등록 및 예약 옵션에 대한 자세한 내용은 라이브러리의 [빠른 시작(quick start)](https://github.com/brewkits/kmpworkmanager/blob/main/docs/quickstart.md) 가이드를 참조하세요.

Android와 iOS 모두 실행 제한이 적용됩니다. 플랫폼별 차이점은 라이브러리의 [제약 조건 및 트리거 가이드](https://github.com/brewkits/kmpworkmanager/blob/main/docs/constraints-triggers.md)를 참고하시고, [iOS 모범 사례](https://github.com/brewkits/kmpworkmanager/blob/main/docs/ios-best-practices.md)와 [문제 해결 가이드](https://github.com/brewkits/kmpworkmanager/blob/main/docs/TROUBLESHOOTING.md)도 함께 확인하세요.

## 다음 단계 {id="what-s-next"}

* [멀티플랫폼 라이브러리에 종속성 추가하기](multiplatform-add-dependencies.md)에 대해 알아보세요.