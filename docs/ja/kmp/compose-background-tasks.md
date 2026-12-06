[//]: # (title: Compose Multiplatform でのバックグラウンドタスクのスケジュールと管理)

アプリは、ユーザーがアクティブに操作していないときに、データの同期、ファイルのアップロード、またはその他の処理を実行する必要がある場合があります。この作業をスケジュールするために利用できる API は、プラットフォームによって異なります。

* Android は [WorkManager](https://developer.android.com/develop/background-work/background-tasks/persistent/getting-started) や、正確なアラーム（exact alarms）およびフォアグラウンドサービス向けの専用 API を提供しています。
* iOS は、リフレッシュや処理作業のために [Background Tasks framework](https://developer.apple.com/documentation/backgroundtasks) を提供しています。
* デスクトップアプリは、アプリのプロセス内で処理を行うために [`ScheduledExecutorService`](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/ScheduledExecutorService.html) などの JVM API を使用したり、アプリ終了後も処理を継続する必要がある場合にオペレーティングシステムのサービスと連携したりできます。
* Web アプリは、[Web Workers](https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API)、[Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)、または [Background Sync](https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API) などのブラウザ API を使用できます。利用可否および実行動作はブラウザに依存します。

モバイルプラットフォームでは、バッテリーの状態、ネットワークの利用可否、システムリソースの制限などの要因に基づいて、OS（オペレーティングシステム）がバックグラウンド処理を実行可能なタイミングを決定します。したがって、スケジュールされた時間は正確な実行時間ではなく、可能な限り早い開始時間として扱ってください。

Compose Multiplatform には共通のバックグラウンドタスク API は提供されていません。Android と iOS については、コミュニティライブラリである [KMP WorkManager](https://github.com/brewkits/kmpworkmanager) がバックグラウンド処理をスケジュールするための共通 API を提供しています。

## Android および iOS で KMP WorkManager を使用する {id="use-kmp-workmanager-on-android-and-ios"}

KMP WorkManager は、Android の WorkManager と iOS の `BGTaskScheduler` の上に共通 API を提供します。これにより、プラットフォームごとにスケジュールロジックを個別に実装することなく、バックグラウンド処理を管理できます。

このライブラリは現在、Android と iOS のみをサポートしています。サポートされるプラットフォームのバージョン、セットアップ要件、API は変更される可能性があるため、使用する前にライブラリの[インストールおよびプラットフォームのセットアップガイド](https://github.com/brewkits/kmpworkmanager/blob/main/docs/platform-setup.md)を確認してください。

バックグラウンドロジックは `commonMain` コードに実装できますが、Worker の定義は対応する `androidMain` および `iosMain` ファイル内で行います。この例では、`scheduleSync()` がネットワーク接続が利用可能なときに登録済みの `SyncWorker` を実行するようにスケジュールします。アプリ内のコルーチンスコープから起動してください。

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

`ExistingPolicy.KEEP` を指定すると、同じ `id` を再利用した場合にスケジューラがそのタスクの別のインスタンスを追加するのを防ぎます。タスクをキャンセルするには、同じ `id` を指定して `cancel()` を呼び出します。

```kotlin
fun cancelSync() {
    val workManager = KmpWorkManager.getInstance()
    val scheduler = workManager.backgroundTaskScheduler
    scheduler.cancel("sync-pending-changes")
}
```

KMP WorkManager は、定期的な処理、実行制約、リトライ、タスク状態の監視、タスクチェーン、およびグループキャンセルもサポートしています。Worker の登録とスケジューリングオプションについては、ライブラリの[クイックスタート](https://github.com/brewkits/kmpworkmanager/blob/main/docs/quickstart.md)を参照してください。

Android と iOS の両方で実行制限が課されます。プラットフォームの違いについては、ライブラリの[制約とトリガーのガイド](https://github.com/brewkits/kmpworkmanager/blob/main/docs/constraints-triggers.md)、ならびに [iOS のベストプラクティス](https://github.com/brewkits/kmpworkmanager/blob/main/docs/ios-best-practices.md)および[トラブルシューティングガイド](https://github.com/brewkits/kmpworkmanager/blob/main/docs/TROUBLESHOOTING.md)を参照してください。

## 次のステップ {id="what-s-next"}

* [マルチプラットフォームライブラリへの依存関係の追加](multiplatform-add-dependencies.md)方法を確認する。