[//]: # (title: 設定多平台程式庫發布)

你可以設定將多平台程式庫發布到不同位置：

* [發布至本機 Maven 存儲庫](#publishing-to-a-local-maven-repository)
* 發布至 Maven Central 存儲庫。在[我們的教學](multiplatform-publish-libraries-to-maven.md)中了解如何設定帳戶憑證、自訂程式庫元資料，以及設定發布外掛程式。
* 發布至 GitHub 存儲庫。如需詳細資訊，請參閱 GitHub 關於 [GitHub Packages](https://docs.github.com/en/packages) 的文件。

## 發布至本機 Maven 存儲庫 {id="publishing-to-a-local-maven-repository"}

你可以使用 `maven-publish` Gradle 外掛程式將多平台程式庫發布至本機 Maven 存儲庫：

1. 在 `shared/build.gradle.kts` 檔案中，新增 [`maven-publish` Gradle 外掛程式](https://docs.gradle.org/current/userguide/publishing_maven.html)。
2. 指定程式庫的 group 與 version，以及應發布到的[存儲庫](https://docs.gradle.org/current/userguide/publishing_maven.html#publishing_maven:repositories)：

   ```kotlin
   plugins {
       // ...
       id("maven-publish")
   }

   group = "com.example"
   version = "1.0"

   publishing {
       repositories {
           maven {
               //...
           }
       }
   }
   ```

與 `maven-publish` 搭配使用時，Kotlin 外掛程式會自動為可以在目前主機上建構的每個目標建立發布項，但 Android 目標除外，它需要[額外的步驟來設定發布](#publish-an-android-library)。

## 發布結構 {id="structure-of-publications"}

Kotlin 多平台程式庫的發布包含多個 Maven 發布項，每個發布項對應一個特定的目標。
此外，還會發布一個代表整個程式庫的總體*根 (root)* 發布項 `kotlinMultiplatform`。

當作為[相依性](multiplatform-add-dependencies.md)新增至通用原始碼集時，根發布項會自動解析為相應的特定平台產物。

### 特定目標與根發布項 {id="target-specific-and-root-publications"}

Kotlin Multiplatform Gradle 外掛程式會為每個目標設定單獨的發布項。
請參考以下專案設定：

```kotlin
// projectName = "lib"
group = "test"
version = "1.0"

kotlin {
    jvm()
    iosArm64()
}
```

此設定會產生以下 Maven 發布項：

**特定目標發布項**

* 針對 `jvm` 目標：`test:lib-jvm:1.0`
* 針對 `iosArm64` 目標：`test:lib-iosarm64:1.0`

每個特定目標發布項都是獨立的。例如，執行 `publishJvmPublicationTo<MavenRepositoryName>` 只會發布 JVM 模組，保留其他模組不發布。

**根發布項**

`kotlinMultiplatform` 根發布項：`test:lib:1.0`。

根發布項作為參照所有特定目標發布項的入口點。
它包含元資料產物，並透過包含對其他發布項的參照（個別平台產物的預期 URL 與座標）來確保適當的相依性解析。

* 某些存儲庫（例如 Maven Central）要求根模組包含沒有分類器 (classifier) 的 JAR 產物，例如 `kotlinMultiplatform-1.0.jar`。Kotlin Multiplatform 外掛程式會自動產生包含嵌入元資料產物的所需產物。這意味著你不必為了滿足存儲庫的要求而向程式庫的根模組新增空的產物。

  > 進一步了解使用 [Gradle](multiplatform-configure-compilations.md#compilation-for-jvm) 與 [Maven](https://kotlinlang.org/docs/maven.html#create-jar-file) 建構系統產生 JAR 產物。
  >
  {style="tip"}

* 如果存儲庫有要求，`kotlinMultiplatform` 發布項可能還需要原始碼與文件產物。在這種情況下，請在發布項作用域中使用 [`artifact()`](https://docs.gradle.org/current/javadoc/org/gradle/api/publish/maven/MavenPublication.html#artifact-java.lang.Object-)。

### 發布完整程式庫 {id="publishing-a-complete-library"}

若要一次發布所有必要的產物，請使用 `publishAllPublicationsTo<MavenRepositoryName>` 統整任務。
例如：

```bash
./gradlew publishAllPublicationsToGithubPackagesRepository
```

發布至 Maven Local 時，你可以使用專用任務：

```bash
./gradlew publishToMavenLocal
```

這些任務確保所有特定目標與根發布項一起發布，使程式庫能完整用於相依性解析。

或者，你也可以使用個別的發布任務。先執行根發布項：

```bash
./gradlew publishKotlinMultiplatformPublicationToMavenLocal
```

此任務會發布一個包含特定目標發布項資訊的 `*.module` 檔案，但目標本身仍未發布。若要完成程序，請分別發布每個特定目標發布項：

```bash
./gradlew publish<TargetName>PublicationToMavenLocal
```

這保證了所有產物均可用且被正確參照。

## 發布格式 {id="publication-format"}
<primary-label ref="Experimental"/>

預設情況下，Kotlin Multiplatform 會單獨發布各平台產物。你可以選擇加入將平台產物發布為單一 `.kar` 封存檔的格式（JVM 和 Android 除外）。`.kar` 檔案是額外使用 XZ 壓縮的 ZIP 封存檔。

此格式減少了發布檔案的數量與大小，有助於程式庫保持在 [Maven Central 的發布大小限制](https://central.sonatype.org/publish/maven-central-publishing-limits/)之內。新增目標不再會產生額外的檔案，且整體發布大小甚至可能小於先前單一目標的發布。

若要為特定模組啟用 `.kar` 格式發布，請在模組的建置指令碼中進行設定：

```kotlin
kotlin {
    publishing {
        publicationFormat.set(KotlinPublicationFormat.KOTLIN_ARCHIVE)
    }
}
```

若要為專案中的所有模組啟用它，請將此屬性新增至 `gradle.properties`：

```properties
kotlin.publicationFormat=KOTLIN_ARCHIVE
```

> 以 `.kar` 格式發布目前為[實驗功能](supported-platforms.md#compose-multiplatform-ui-framework-stability-levels)，而所有專案皆已支援使用此類產物。
>
{style="note"}

## 主機需求 {id="host-requirements"}

Kotlin/Native 支援交叉編譯，允許任何主機產生必要的 `.klib` 產物。
然而，仍有一些限制需要牢記在心。

### 針對 Apple 目標編譯 {id="compilation-for-apple-targets"}

你可以使用任何主機為包含 Apple 目標的專案產生產物。
但如果遇到以下情況，你仍然需要使用 Mac 電腦：

* 你的程式庫或相依模組具有 [cinterop 相依性](https://kotlinlang.org/docs/native-c-interop.html)。
* 你的專案中設定了 [CocoaPods 整合](multiplatform-cocoapods-overview.md)。
* 你需要針對 Apple 目標建構或測試[最終二進位檔](multiplatform-build-native-binaries.md)。

### 重複發布 {id="duplicating-publications"}

為避免在存儲庫中產生重複發布項，請從單一主機發布所有產物。
例如，Maven Central 明確禁止重複發布，若產生重複發布則會導致程序失敗。

## 發布 Android 程式庫 {id="publish-an-android-library"}

若要發布 Android 程式庫，你需要提供額外設定。
預設情況下，不會發布 Android 程式庫的任何產物。

> 本節假設你使用的是 Android Gradle Library 外掛程式。
> 有關設定該外掛程式或從舊版 `com.android.library` 外掛程式遷移的指南，
> 請參閱 Android 文件中的[設定 Android Gradle Library 外掛程式](https://developer.android.com/kotlin/multiplatform/plugin#migrate)頁面。
> 
{style="note"}

若要發布產物，請在 `shared/build.gradle.kts` 檔案中新增 `androidLibrary {}` 區塊，
並使用 KMP DSL 設定發布。
例如：

```kotlin
kotlin {
    androidLibrary {
        namespace = "org.example.library"
        compileSdk = libs.versions.android.compileSdk.get().toInt()
        minSdk = libs.versions.android.minSdk.get().toInt()

        // 啟用 Java 編譯支援。
        // 當不需要 Java 編譯時，這有助於縮短建置時間
        withJava()

        compilations.configureEach {
            compilerOptions.configure {
                jvmTarget.set(
                    JvmTarget.JVM_11
                )
            }
        }
    }
}
```

請注意，Android Gradle Library 外掛程式不支援 product flavor 和建置變體，從而簡化了設定。
因此，你需要明確宣告加入以建立測試原始碼集與設定。例如：

```kotlin
kotlin {
    androidLibrary {
        // ...

        // 選擇加入以啟用並設定主機端 (單元) 測試
        withHostTestBuilder {}.configure {}

        // 選擇加入以啟用裝置測試，並指定原始碼集名稱
        withDeviceTestBuilder {
            sourceSetTreeName = "test"
        }

        // ...
    }
}
```

以往使用 GitHub Action 等執行測試時，需要分別指定 debug 與 release 變體：

```yaml
- target: testDebugUnitTest
  os: ubuntu-latest
- target: testReleaseUnitTest
  os: ubuntu-latest
```

有了 Android Gradle Library 外掛程式，你只需指定包含原始碼集名稱的一般目標：

```yaml
- target: testAndroidHostTest
  os: ubuntu-latest
```

## 停用原始碼發布 {id="disable-sources-publication"}

預設情況下，Kotlin Multiplatform Gradle 外掛程式會為所有指定的目標發布原始碼。不過，
你可以在 `shared/build.gradle.kts` 檔案中使用 `withSourcesJar()` API 來設定並停用原始碼發布：

* 停用所有目標的原始碼發布：

  ```kotlin
  kotlin {
      withSourcesJar(publish = false)

      jvm()
      linuxX64()
  }
  ```

* 僅停用指定目標的原始碼發布：

  ```kotlin
  kotlin {
       // 僅停用 JVM 的原始碼發布：
      jvm {
          withSourcesJar(publish = false)
      }
      linuxX64()
  }
  ```

* 停用除指定目標外所有目標的原始碼發布：

  ```kotlin
  kotlin {
      // 停用除 JVM 外所有目標的原始碼發布：
      withSourcesJar(publish = false)

      jvm {
          withSourcesJar(publish = true)
      }
      linuxX64()
  }
  ```

## 推廣你的程式庫 {id="promote-your-library"}

你的程式庫可以在 [JetBrains 的多平台程式庫目錄](https://klibs.io/)中展示。
該目錄旨在讓人們能夠輕鬆依據目標平台尋找 Kotlin Multiplatform 程式庫。

符合標準的程式庫會自動新增。有關如何確保你的程式庫出現在目錄中的詳細資訊，
請參閱[常見問題 (FAQ)](https://klibs.io/faq)。

## 後續步驟 {id="what-s-next"}

* [了解如何將你的 Kotlin Multiplatform 程式庫發布至 Maven Central 存儲庫](multiplatform-publish-libraries-to-maven.md)
* [參閱程式庫作者指南以取得設計 Kotlin Multiplatform 程式庫的最佳實務與秘訣](https://kotlinlang.org/docs/api-guidelines-build-for-multiplatform.html)