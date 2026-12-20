[//]: # (title: 發布你的程式庫至 Maven Central – 教學)

在本教學中，你將學習如何將 Kotlin Multiplatform 程式庫發布到 [Maven Central](https://central.sonatype.com/) 存儲庫。

若要發布你的程式庫，你需要：

1. 設定憑據，包括 Maven Central 帳戶以及用於簽名的 PGP 金鑰。
2. 在程式庫的專案中配置發布外掛程式。
3. 向發布外掛程式提供你的憑據，以便其能夠對產物進行簽名並上傳。
4. 在本機或使用持續整合執行發布任務。

本教學假設你：

* 正在建立一個開源程式庫。
* 將程式庫的程式碼存放在 GitHub 存儲庫中。
* 使用 macOS 或 Linux。如果你是 Windows 使用者，請使用 [GnuPG 或 Gpg4win](https://gnupg.org/download) 來產生金鑰組。
* 尚未在 Maven Central 上註冊，或者擁有適用於[發布至 Central Portal](https://central.sonatype.org/publish-ea/publish-ea-guide/) 的現有帳戶（建立於 2024 年 3 月 12 日之後，或已由其支援團隊遷移至 Central Portal）。
* 使用 GitHub Actions 進行持續整合。

> 如果你使用不同的環境配置，此處的大多數步驟仍然適用，但可能存在一些需要考量的差異。
> 
> 一個[重要限制](multiplatform-publish-lib-setup.md#host-requirements)是 Apple 目標必須在搭載 macOS 的電腦上建置。
> 
{style="note"}

## 範例程式庫 {id="sample-library"}

在本教學中，你將使用 [fibonacci](https://github.com/Kotlin/multiplatform-library-template/) 程式庫作為範例。
你可以參考該存儲庫的程式碼，了解發布設定是如何運作的。

如果你想要重複使用該程式碼，你**必須將所有範例值替換為**專門針對你專案的值。

## 準備帳戶與憑據 {id="prepare-accounts-and-credentials"}

若要開始發布至 Maven Central，請在 [Maven Central](https://central.sonatype.com/) 入口網站登入（或建立新帳戶）。

### 選擇並驗證命名空間 {id="choose-and-verify-a-namespace"}

你需要一個經過驗證的命名空間，以在 Maven Central 上唯一標識你程式庫的產物。

Maven 產物透過其[座標 (coordinates)](https://central.sonatype.org/publish/requirements/#correct-coordinates) 來識別，例如 `com.example:fibonacci-library:1.0.0`。這些座標由三個部分組成，以冒號分隔：

* 反向 DNS 形式的 `groupId`，例如 `com.example`
* `artifactId`：程式庫本身的唯一名稱，例如 `fibonacci-library`
* `version`：版本字串，例如 `1.0.0`。版本可以是任何字串，但不能以 `-SNAPSHOT` 結尾

你註冊的命名空間可讓你設定在 Maven Central 上的 `groupId` 格式。例如，如果你註冊了 `com.example` 命名空間，則可以發布 `groupId` 設定為 `com.example`、`com.example.libraryname`、`com.example.module.feature` 等的產物。

在 Maven Central 上登入後，前往 [Namespaces](https://central.sonatype.com/publishing/namespaces) 頁面。
接著，點擊 **Add Namespace** 按鈕並註冊你的命名空間：

<Tabs>
<TabItem id="github" title="使用 GitHub 存儲庫">

如果你沒有網域名稱，使用 GitHub 帳戶建立命名空間是一個不錯的選擇：

1. 輸入 `io.github.<your username>` 作為你的命名空間，例如 `io.github.kotlinhandson`，然後點擊 **Submit**。
2. 複製新建立的命名空間下方顯示的 **Verification Key**。
3. 在 GitHub 上，使用你所用的使用者名稱登入，並建立一個以該驗證金鑰作為存儲庫名稱的全新公開存儲庫，例如 `http://github.com/kotlin-hands-on/ex4mpl3c0d`。
4. 返回 Maven Central 並點擊 **Verify Namespace** 按鈕。驗證成功後，你可以刪除建立的存儲庫。

</TabItem>
<TabItem id="domain" title="使用網域名稱">

若要使用你擁有的網域名稱作為命名空間：

1. 使用反向 DNS 格式輸入你的網域作為命名空間。如果你的網域是 `example.com`，請輸入 `com.example`。
2. 複製顯示的 **Verification Key**。
3. 建立一個新的 DNS TXT 記錄，並以該驗證金鑰作為其內容。

   有關如何透過各個網域註冊商執行此操作的詳細資訊，請參閱 [Maven Central 的 FAQ](https://central.sonatype.org/faq/how-to-set-txt-record/)。
4. 返回 Maven Central 並點擊 **Verify Namespace** 按鈕。驗證成功後，你可以刪除建立的 TXT 記錄。

</TabItem>
</Tabs>

#### 產生金鑰組 {id="generate-a-key-pair"}

在向 Maven Central 發布任何內容之前，你需要使用 [PGP 簽名](https://central.sonatype.org/publish/requirements/gpg/) 對產物進行簽名，這允許使用者驗證產物的來源。

若要開始進行簽名，你需要產生一對金鑰組：

* _私密金鑰 (private key)_ 用於簽名你的產物，絕不應與他人共享。
* _公開金鑰 (public key)_ 可以與他人共享，以便他們驗證你產物的簽名。

<Tabs group ="key-pair-tools">
<TabItem title="使用 Kotlin Gradle 外掛程式" group-key="kgp">

Kotlin Gradle 外掛程式提供了一個可用於產生金鑰組的 Gradle 任務。

1. 使用以下指令產生金鑰組。請依以下格式提供私密金鑰庫的密碼及你的姓名：

    ```bash
    ./gradlew -Psigning.password=example-password generatePgpKeys --name "John Smith <john@example.com>"
    ```

   金鑰組會儲存在 `build/pgp` 目錄中。

2. 將金鑰組從 `build/pgp` 目錄移至安全位置，以防止意外刪除或未經授權的存取。

</TabItem>
<TabItem title="使用 gpg 工具" group-key="gpg">

可為你管理簽名的 `gpg` 工具可在 [GnuPG 官方網站](https://gnupg.org/download/index.html) 下載。
你也可以使用封裝管理員（例如 [Homebrew](https://brew.sh/)）進行安裝：

```bash 
brew install gpg
```

1. 使用以下指令開始產生金鑰組，並在出現提示時提供所需資訊：

    ```bash
    gpg --full-generate-key
    ```

2. 為要建立的金鑰類型選擇建議的預設值。
   你可以保留選取空白並按下 <shortcut>Enter 鍵</shortcut> 以接受預設值。

    ```text
    Please select what kind of key you want:
        (1) RSA and RSA
        (2) DSA and Elgamal
        (3) DSA (sign only)
        (4) RSA (sign only)
        (9) ECC (sign and encrypt) *default*
        (10) ECC (sign only)
        (14) Existing key from card
    Your selection? 9
    
    Please select which elliptic curve you want:
        (1) Curve 25519 *default*
        (4) NIST P-384
        (6) Brainpool P-256
    Your selection? 1
    ```

   > 在撰寫本文時，預設為採用 `Curve 25519` 的 `ECC (sign and encrypt)`。
   > 較舊版本的 `gpg` 可能預設為金鑰長度 `3072` 位元的 `RSA`。
   >
   {style="note"}

3. 當系統提示指定金鑰的有效期限時，你可以選擇預設選項（永不過期）。

   如果你選擇建立在一段時間後自動過期的金鑰，則需要在金鑰過期時[延長其有效期限](https://central.sonatype.org/publish/requirements/gpg/#dealing-with-expired-keys)。

    ```text
    Please specify how long the key should be valid.
        0 = key does not expire
        <n>  = key expires in n days
        <n>w = key expires in n weeks
        <n>m = key expires in n months
        <n>y = key expires in n years
    Key is valid for? (0) 0
    Key does not expire at all
    
    Is this correct? (y/N) y
    ```

4. 輸入你的姓名、電子郵件地址以及可選的註解，以將金鑰與身分關聯（你可以將註解欄位保留為空白）：

    ```text
    GnuPG needs to construct a user ID to identify your key.

    Real name: Jane Doe
    Email address: janedoe@example.com
    Comment:
    You selected this USER-ID:
        "Jane Doe <janedoe@example.com>"
    ```

5. 輸入密碼以加密金鑰，並在提示時再次輸入。

   請妥善且隱密地保存此密碼。稍後在簽名產物時，你將需要它來存取私密金鑰。

6. 使用以下指令檢視你建立的金鑰：

   ```bash
   gpg --list-keys
   ```

   輸出內容大致如下：

    ```text
    pub   ed25519 2024-10-06 [SC]
          F175482952A225BFD4A07A713EE6B5F76620B385CE
    uid   [ultimate] Jane Doe <janedoe@example.com>
          sub   cv25519 2024-10-06 [E]
    ```

    在接下來的步驟中，你需要使用輸出中顯示的該長字母數字金鑰識別符號。

</TabItem>
</Tabs>

#### 上傳公開金鑰 {id="upload-the-public-key"}

你需要[將公開金鑰上傳至金鑰伺服器 (keyserver)](https://central.sonatype.org/publish/requirements/gpg/#distributing-your-public-key)，以便 Maven Central 接受它。有多個可用的金鑰伺服器，此處我們使用 `keyserver.ubuntu.com` 作為預設選項。

<Tabs group ="key-pair-tools">
<TabItem title="使用 Kotlin Gradle 外掛程式" group-key="kgp">

Kotlin Gradle 外掛程式包含可用於上傳公開金鑰的 Gradle 任務。

執行以下指令以提供路徑並上傳你的公開金鑰：

```bash
./gradlew uploadPublicPgpKey --keyring /path_to/build/pgp/public_KEY_ID.asc
```

</TabItem>
<TabItem title="使用 gpg 工具" group-key="gpg">

你需要[將公開金鑰上傳至金鑰伺服器](https://central.sonatype.org/publish/requirements/gpg/#distributing-your-public-key)，以便 Maven Central 接受它。有多個可用的金鑰伺服器，此處我們使用 `keyserver.ubuntu.com` 作為預設選項。

執行以下指令以使用 `gpg` 上傳公開金鑰，請在參數中**替換為你自己的金鑰 ID**：

```bash
gpg --keyserver keyserver.ubuntu.com --send-keys F175482952A225BFC4A07A715EE6B5F76620B385CE
```

**匯出你的私密金鑰** {id="export-your-private-key"}

為了讓你的 Gradle 專案能夠存取私密金鑰，你需要將其匯出為檔案。
系統會提示你輸入建立金鑰時所使用的密碼。

使用以下指令，並**將你自己的金鑰 ID 作為參數傳入**：

```bash
gpg --armor --export-secret-keys F175482952A225BFC4A07A715EE6B5F76620B385CE > key.gpg
```

此指令將建立包含你私密金鑰的 `key.gpg` 文字檔。

> 絕不要與任何人分享你的私密金鑰檔案 – 只有你才應該擁有存取權，因為私密金鑰允許使用你的憑據對檔案進行簽名。
>
{style="warning"}

</TabItem>
</Tabs>

## 配置專案 {id="configure-the-project"}

### 準備你的程式庫專案 {id="prepare-your-library-project"}

如果你是從專案範本開始開發程式庫，現在正是變更專案中任何預設名稱以符合你自訂程式庫名稱的好時機。這包括程式庫模組的名稱以及頂層 `build.gradle.kts` 檔案中的根專案名稱。

如果你的專案包含 Android 目標，則應遵循[準備 Android 程式庫發布的步驟](https://developer.android.com/build/publish-library/prep-lib-release)。
這項流程至少需要你為程式庫[指定合適的命名空間](https://developer.android.com/build/publish-library/prep-lib-release#choose-namespace)，以便在其資源編譯時產生唯一的 `R` 類別。
請注意，此命名空間與[先前建立](#choose-and-verify-a-namespace)的 Maven 命名空間不同。

```kotlin
// build.gradle.kts

android {
    namespace = "io.github.kotlinhandson.fibonacci"
}
```

### 設定發布外掛程式 {id="set-up-the-publishing-plugin"}

本教學使用 [vanniktech/gradle-maven-publish-plugin](https://github.com/vanniktech/gradle-maven-publish-plugin) 來協助發布至 Maven Central。
你可以在[此處](https://vanniktech.github.io/gradle-maven-publish-plugin/#advantages-over-maven-publish)閱讀更多關於該外掛程式優勢的資訊。
請參閱[外掛程式文件](https://vanniktech.github.io/gradle-maven-publish-plugin/central/)以深入了解其用法和可用配置選項。

若要將外掛程式新增至你的專案中，請將以下內容新增至程式庫模組的 `build.gradle.kts` 檔案的 `plugins {}` 區塊中：

```kotlin
// <module directory>/build.gradle.kts

plugins {
    id("com.vanniktech.maven.publish") version "%vanniktechPublishPlugin%" 
}
```

> 如需外掛程式的最新可用版本，請查看其 [Releases 頁面](https://github.com/vanniktech/gradle-maven-publish-plugin/releases)。
> 
{style="note"}

在同一個檔案中新增以下配置，請確保為你的程式庫自訂所有值：

```kotlin
// <module directory>/build.gradle.kts

mavenPublishing {
    publishToMavenCentral()
    
    signAllPublications()
    
    coordinates(group.toString(), "fibonacci", version.toString())
    
    pom { 
        name = "Fibonacci library"
        description = "A mathematics calculation library."
        inceptionYear = "2024"
        url = "https://github.com/kotlin-hands-on/fibonacci/"
        licenses {
            license {
                name = "The Apache License, Version 2.0"
                url = "https://www.apache.org/licenses/LICENSE-2.0.txt"
                distribution = "https://www.apache.org/licenses/LICENSE-2.0.txt"
            }
        }
        developers {
            developer {
                id = "kotlin-hands-on"
                name = "Kotlin Developer Advocate"
                url = "https://github.com/kotlin-hands-on/"
            }
        }
        scm {
            url = "https://github.com/kotlin-hands-on/fibonacci/"
            connection = "scm:git:git://github.com/kotlin-hands-on/fibonacci.git"
            developerConnection = "scm:git:ssh://git@github.com/kotlin-hands-on/fibonacci.git"
        }
    }
}
```

> 你也可以使用 [Gradle 屬性](https://docs.gradle.org/current/userguide/build_environment.html)來進行此項配置。
> 
{style="tip"}

此處最重要的設定為：

* `coordinates`：指定程式庫的 `groupId`、`artifactId` 和 `version`。
* [授權條款 (license)](https://central.sonatype.org/publish/requirements/#license-information)：程式庫發布所依據的授權條款。
* [開發者資訊](https://central.sonatype.org/publish/requirements/#developer-information)：列出程式庫的作者。
* [SCM（原始碼管理）資訊](https://central.sonatype.org/publish/requirements/#scm-information)：指定程式庫原始碼代管的位置。

### 執行本機檢查 {id="run-local-checks"}

在發布至 Maven Central 之前，最好先在本機檢查專案配置是否正確。

#### 在本機檢查簽名 {id="check-signing-locally"}

透過執行以下指令驗證金鑰是否已針對簽名進行正確配置：

```bash
./gradlew checkSigningConfiguration
```

此 Gradle 任務會檢查你的公開金鑰是否已上傳至 `keyserver.ubuntu.com` 或 `keys.openpgp.org` 金鑰伺服器。

如果該任務回報錯誤，請檢視輸出以獲取修復方式的詳細資料。

#### 在本機檢查 `pom.xml` 檔案 {id="check-the-pom-xml-file-locally"}

若要將程式庫發布至 Maven Central，`pom.xml` 檔案必須符合 Maven Central 的[規範要求](https://central.sonatype.org/publish/requirements/#required-pom-metadata)。

針對計畫發布的每個程式庫，請執行以下指令，並將 `<PUBLICATION_NAME>` 替換為發布名稱：

```bash
./gradlew checkPomFileFor<PUBLICATION_NAME>Publication
```

使用 [vanniktech/gradle-maven-publish-plugin](https://github.com/vanniktech/gradle-maven-publish-plugin) 時，發布名稱通常為 `Maven`。在這種情況下，任務為：

```bash
./gradlew checkPomFileForMavenPublication
```

如果該任務回報錯誤，請檢視輸出以獲取修復方式的詳細資料。

## 使用持續整合發布至 Maven Central {id="publish-to-maven-central-using-continuous-integration"}

### 產生使用者權杖 {id="generate-the-user-token"}

你需要 Maven 存取權杖以讓 Maven Central 授權你的發布請求。
開啟 [Setup Token-Based Authentication](https://central.sonatype.com/usertoken) 頁面並點擊 **Generate User Token** 按鈕。

輸出結果如下例所示，其中包含使用者名稱和密碼。
如果你遺失了這些憑據，稍後需要重新產生，因為 Maven Central 不會儲存它們。

```xml
<server>
    <id>${server}</id>
    <username>l2nfaPmz</username>
    <password>gh9jT9XfnGtUngWTZwTu/8141keYdmQpipqLPRKeDLTh</password>
</server>
```

### 將 Secret 新增至 GitHub {id="add-secrets-to-github"}

若要在保持私密的前提下，於 GitHub Action 工作流程中使用發布所需的金鑰和憑據，你需要將這些值儲存為 Secret。

1. 在你的 GitHub 存儲庫 **Settings** 頁面中，點擊 **Security** | **Secrets and variables** | **Actions**。
2. 點擊 `New repository secret` 按鈕並新增以下 Secret：

   * `MAVEN_CENTRAL_USERNAME` 與 `MAVEN_CENTRAL_PASSWORD` 是 Central Portal 網站[為使用者權杖產生的值](#generate-the-user-token)。
   * `SIGNING_KEY_ID` 是簽名金鑰識別符號的**最後 8 個字元**，例如 `F175482952A225BFC4A07A715EE6B5F76620B385CE` 的 `20B385CE`。
   * `SIGNING_PASSWORD` 是產生 GPG 金鑰時提供的密碼。
   * `GPG_KEY_CONTENTS` 應包含[你的 `key.gpg` 檔案](#export-your-private-key)的完整內容。

   ![將 Secret 新增至 GitHub](github-secrets.png){width=700}

你將在下一個步驟的 CI 配置中使用這些 Secret 的名稱。

### 將 GitHub Actions 工作流程新增至專案 {id="add-a-github-actions-workflow-to-your-project"}

你可以設定持續整合以自動建置並發布你的程式庫。
我們將使用 [GitHub Actions](https://docs.github.com/en/actions) 作為範例。

若要開始，請在存儲庫的 `.github/workflows/publish.yml` 檔案中新增以下工作流程：

```yaml
# .github/workflows/publish.yml

name: Publish
on:
  release:
    types: [released, prereleased]
jobs:
  publish:
    name: Release build and publish
    runs-on: macOS-latest
    steps:
      - name: Check out code
        uses: actions/checkout@v4
      - name: Set up JDK 21
        uses: actions/setup-java@v4
        with:
          distribution: 'zulu'
          java-version: 21
      - name: Publish to MavenCentral
        run: ./gradlew publishToMavenCentral --no-configuration-cache
        env:
          ORG_GRADLE_PROJECT_mavenCentralUsername: ${{ secrets.MAVEN_CENTRAL_USERNAME }}
          ORG_GRADLE_PROJECT_mavenCentralPassword: ${{ secrets.MAVEN_CENTRAL_PASSWORD }}
          ORG_GRADLE_PROJECT_signingInMemoryKeyId: ${{ secrets.SIGNING_KEY_ID }}
          ORG_GRADLE_PROJECT_signingInMemoryKeyPassword: ${{ secrets.SIGNING_PASSWORD }}
          ORG_GRADLE_PROJECT_signingInMemoryKey: ${{ secrets.GPG_KEY_CONTENTS }}
```

一旦你提交並推送此檔案，每當你在代管專案的 GitHub 存儲庫中建立 release（包含預發布版本）時，該工作流程便會自動執行。該工作流程會簽出你程式碼的目前版本、設定 JDK，接著執行 `publishToMavenCentral` Gradle 任務。

使用 `publishToMavenCentral` 任務時，你仍需要在 Maven Central 網站上手動檢查並[發布你的部署](#create-a-release-on-github)。或者，你也可以使用 `publishAndReleaseToMavenCentral` 任務來完全自動化發布流程。

你也可以將工作流程配置為在[推送標籤 (tag) 至存儲庫時觸發](https://stackoverflow.com/a/61892639)。

> 上述指令碼透過在 Gradle 指令中加入 `--no-configuration-cache`，為發布任務停用了 Gradle [組態快取 (configuration cache)](https://docs.gradle.org/current/userguide/configuration_cache.html)，因為發布外掛程式尚不支援此功能（請參閱此[未解決的問題](https://github.com/gradle/gradle/issues/22779)）。
>
{style="tip"}

此 Action 需要你的簽名詳細資訊以及 Maven Central 憑據，這些資訊已作為[存儲庫 Secret](#add-secrets-to-github) 建立。

工作流程配置會自動將這些 Secret 轉換為環境變數，使其可用於 Gradle 建置過程。

### 在 GitHub 上建立 Release {id="create-a-release-on-github"}

完成工作流程與 Secret 的設定後，你現在已準備好[建立 release](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository#creating-a-release)，這將會觸發程式庫的發布。

1. 確保程式庫 `build.gradle.kts` 檔案中指定的版本號是你想要發布的版本。
2. 前往你的 GitHub 存儲庫主頁。
3. 在右側資訊看板中，點擊 **Releases**。
4. 點擊 **Draft a new release** 按鈕（若你先前未在此存儲庫中建立過 release，則點擊 **Create a new release** 按鈕）。
5. 每個 release 都擁有一個標籤。在標籤下拉式選單中建立新標籤，並設定 release 標題（標籤名稱與標題可以相同）。
   
   通常你會希望這些名稱與你在 `build.gradle.kts` 檔案中指定的程式庫版本號一致。

   ![在 GitHub 上建立 release](create-release-and-tag.png){width=700}

6. 再次確認你想要發布的目標分支（特別是當它不是預設分支時），並為你的新版本新增適當的 release 說明 (release notes)。
7. 使用描述下方的核取方塊將 release 標記為預發布版本（適用於 Alpha、Beta 或 RC 等搶先體驗版本）。
   
   你也可以將該 release 標記為最新版本（如果你先前已在此存儲庫建立過 release）。
8. 點擊 **Publish release** 按鈕以建立新 release。
9. 點擊 GitHub 存儲庫頁面頂部的 **Actions** 分頁。在這裡，你將看到新建立的 release 觸發了你的發布工作流程。
    
   你可以點擊該工作流程以檢視發布任務的輸出內容。
10. 工作流程執行完畢後，導覽至 Maven Central 上的 [Deployments](https://central.sonatype.com/publishing/deployments) 儀表板。你應該會在此處看到新的部署。

    當 Maven Central 執行檢查時，此部署可能會在 _pending_ 或 _validating_ 狀態維持一段時間。

11. 一旦你的部署進入 _validated_ 狀態，請檢查其是否包含你上傳的所有產物。
    如果確認無誤，請點擊 **Publish** 按鈕以發布這些產物。

    ![發布設定](published-on-maven-central.png){width=700}

    > 發布後，產物需要一些時間（通常約 15–30 分鐘，但也可能長達數小時）才能在 Maven Central 存儲庫中公開可用。在 [Maven Central 網站](https://central.sonatype.com/) 上建立索引並可供搜尋可能需要更長的時間。
    >
    {style="tip"}

若要在部署通過驗證後自動發布產物，請將工作流程中的 `publishToMavenCentral` 任務替換為 `publishAndReleaseToMavenCentral`。

## 後續步驟 {id="what-s-next"}

* [深入了解多平台程式庫發布的設定與需求](multiplatform-publish-lib-setup.md)
* [將 shields.io 徽章新增至你的 README](https://shields.io/badges/maven-central-version)
* [使用 Dokka 分享專案的 API 文件](https://kotl.in/dokka)
* [加入 Renovate 以自動更新相依性](https://docs.renovatebot.com/)
* [在 JetBrains 的搜尋平台上推廣你的程式庫](https://klibs.io/)
* [在 `#feed` Kotlin Slack 頻道中與社群分享你的程式庫](https://kotlinlang.slack.com/)（如需註冊，請造訪 https://kotl.in/slack）