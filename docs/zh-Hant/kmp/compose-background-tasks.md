[//]: # (title: 在 Compose Multiplatform 中排程與管理背景任務)

應用程式可能需要在使用者未積極與其互動時同步資料、上傳檔案或執行其他工作。可用於排程此工作的 API 因平台而異：

* Android 提供 [WorkManager](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started)，以及用於精確鬧鐘與前景服務的專用 API。
* iOS 提供用於重新整理與處理工作的 [Background Tasks 架構](https://developer.apple.com/documentation/backgroundtasks)。
* 桌面應用程式可以使用 JVM API（例如 [`ScheduledExecutorService`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ScheduledExecutorService.html)）在應用程式程序中執行工作，或者在應用程式結束後仍需繼續工作時與作業系統服務整合。
* Web 應用程式可以使用 [Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)、[Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)，或諸如 [Background Sync](https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API) 等瀏覽器 API。可用性與執行行為取決於瀏覽器。

在行動平台上，作業系統會根據電池狀態、網路可用性與系統資源限制等因素來決定背景工作何時可以執行。因此，請將排程時間視為最早可能的啟動時間，而非精確的執行時間。

Compose Multiplatform 未提供通用的背景任務 API。對於 Android 與 iOS，[KMP WorkManager](https://github.com/brewkits/kmpworkmanager) 社群程式庫提供了用於排程背景工作的通用 API。

## 在 Android 與 iOS 上使用 KMP WorkManager {id="use-kmp-workmanager-on-android-and-ios"}

KMP WorkManager 在 Android WorkManager 與 iOS `BGTaskScheduler` 之上提供了共享 API。它讓您能夠管理背景工作，而無需在各個平台上分別實作排程邏輯。

該程式庫目前僅支援 Android 與 iOS。支援的平台版本、設定需求與 API 可能會有所變動，因此在使用前請查看該程式庫的[安裝與平台設定指南](https://github.com/brewkits/kmpworkmanager/blob/main/docs/platform-setup.md)。

您可以在 `commonMain` 程式碼中實作背景邏輯，但需在相應的 `androidMain` 與 `iosMain` 檔案中定義 worker。在此範例中，`scheduleSync()` 會排程已註冊的 `SyncWorker`，使其在網路連線可用時執行。請從應用程式中的協同程式作用域啟動它：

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

使用 `ExistingPolicy.KEEP` 時，重複使用相同的 `id` 可防止排程器新增該任務的另一個執行個體。若要取消任務，請使用相同的 `id` 呼叫 `cancel()`：

```kotlin
fun cancelSync() {
    val workManager = KmpWorkManager.getInstance()
    val scheduler = workManager.backgroundTaskScheduler
    scheduler.cancel("sync-pending-changes")
}
```

KMP WorkManager 也支援週期性工作、執行約束、重試、任務狀態觀察、任務鏈以及群組取消。有關 worker 註冊與排程選項，請參閱該程式庫的[快速入門指南](https://github.com/brewkits/kmpworkmanager/blob/main/docs/quickstart.md)。

Android 與 iOS 均施加了執行限制。有關平台差異，請參閱該程式庫的[約束與觸發條件指南](https://github.com/brewkits/kmpworkmanager/blob/main/docs/constraints-triggers.md)，以及 [iOS 最佳實務](https://github.com/brewkits/kmpworkmanager/blob/main/docs/ios-best-practices.md)和[疑難排解指南](https://github.com/brewkits/kmpworkmanager/blob/main/docs/TROUBLESHOOTING.md)。

## 後續步驟 {id="what-s-next"}

* 了解如何[新增多平台程式庫的相依性](multiplatform-add-dependencies.md)。