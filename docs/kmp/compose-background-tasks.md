[//]: # (title: 在 Compose Multiplatform 中调度和管理后台任务)

当用户未与应用进行主动交互时，应用可能需要同步数据、上传文件或执行其他工作。用于调度此类工作的可用 API 因平台而异：

* Android 提供了 [WorkManager](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started)，以及针对精确闹钟（exact alarm）和前台服务的专用 API。
* iOS 提供了用于刷新和处理工作的 [Background Tasks 框架](https://developer.apple.com/documentation/backgroundtasks)。
* 桌面端应用可以使用 JVM API（例如 [`ScheduledExecutorService`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ScheduledExecutorService.html)）在应用进程中执行工作；如果工作需要在应用退出后继续进行，也可以与操作系统服务集成。
* Web 应用可以使用 [Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)、[Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API) 或诸如 [Background Sync](https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API) 等浏览器 API。可用性与执行行为取决于浏览器。

在移动平台上，操作系统会根据电池状态、网络可用性和系统资源限制等因素来确定后台工作何时可以运行。因此，请将计划的调度时间视为最早可能的启动时间，而不是精确的执行时间。

Compose Multiplatform 本身没有提供通用的后台任务 API。对于 Android 和 iOS，[KMP WorkManager](https://github.com/brewkits/kmpworkmanager) 社区库提供了一套用于调度后台工作的通用 API。

## 在 Android 和 iOS 上使用 KMP WorkManager {id="use-kmp-workmanager-on-android-and-ios"}

KMP WorkManager 在 Android WorkManager 和 iOS `BGTaskScheduler` 之上提供了共享 API。它允许您管理后台工作，而无需在每个平台上分别实现调度逻辑。

该库目前仅支持 Android 和 iOS。支持的平台版本、配置要求和 API 可能会发生变化，因此在使用之前，请查阅该库的[安装与平台设置指南](https://github.com/brewkits/kmpworkmanager/blob/main/docs/platform-setup.md)。

您可以在 `commonMain` 代码中实现后台逻辑，但在对应的 `androidMain` 和 `iosMain` 文件中定义 worker。在本示例中，`scheduleSync()` 调度了一个已注册的 `SyncWorker`，以便在网络连接可用时运行。可以从应用中的协程作用域启动它：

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

使用 `ExistingPolicy.KEEP` 时，复用相同的 `id` 可以防止调度程序添加该任务的另一个实例。要取消该任务，请使用相同的 `id` 调用 `cancel()`：

```kotlin
fun cancelSync() {
    val workManager = KmpWorkManager.getInstance()
    val scheduler = workManager.backgroundTaskScheduler
    scheduler.cancel("sync-pending-changes")
}
```

KMP WorkManager 还支持周期性工作、执行约束、重试、任务状态观察、任务链以及分组取消。有关 worker 注册和调度选项，请参阅该库的[快速入门](https://github.com/brewkits/kmpworkmanager/blob/main/docs/quickstart.md)。

Android 和 iOS 均施加了执行限制。有关平台差异，请参阅该库的[约束与触发器指南](https://github.com/brewkits/kmpworkmanager/blob/main/docs/constraints-triggers.md)，以及 [iOS 最佳做法](https://github.com/brewkits/kmpworkmanager/blob/main/docs/ios-best-practices.md)和[故障排除指南](https://github.com/brewkits/kmpworkmanager/blob/main/docs/TROUBLESHOOTING.md)。

## 后续步骤 {id="what-s-next"}

* 了解如何[添加多平台库依赖项](multiplatform-add-dependencies.md)。