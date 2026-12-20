# Gradle

為了實現更高的自訂彈性，你可以使用 Gradle DSL 明確宣告資料庫。

## SQLDelight 設定 {id="sqldelight-configuration"}

### `databases` {id="databases"}

資料庫的容器。設定 SQLDelight 以指定的名稱建立各個資料庫。

=== "Kotlin"
    ```kotlin
    sqldelight {
      databases {
        create("MyDatabase") {
          // 在此處進行資料庫設定。
        }
      }
    }
    ```
=== "Groovy"
    ```groovy
    sqldelight {
      databases {
        MyDatabase {
          // 在此處進行資料庫設定。
        }
      }
    }
    ```

----

### `linkSqlite` {id="linksqlite"}

型別：`Property<Boolean>`

用於原生目標（native targets）。控制是否應自動連結 sqlite。
當專案編譯為動態架構（dynamic framework，為近期 KMP 版本的預設行為）時，這會新增連結 sqlite 所需的元資料。

請注意，對於靜態架構（static framework），此旗標沒有任何作用。
匯入該專案的 Xcode 建置作業應在連結器旗標（linker flags）中新增 `-lsqlite3`。
或者透過 cocoapods 外掛程式[新增專案相依性](https://kotlinlang.org/docs/native-cocoapods-libraries.html)至 [sqlite3](https://cocoapods.org/pods/sqlite3) pod。
另一個可行的方法是將 `sqlite3` 新增至 cocoapods 的 [`spec.libraries` 設定](https://guides.cocoapods.org/syntax/podspec.html#libraries)，例如在 Gradle Kotlin DSL 中：`extraSpecAttributes["libraries"] = "'c++', 'sqlite3'"`。

預設為 `true`。

=== "Kotlin"
    ```kotlin
    linkSqlite.set(true)
    ```
=== "Groovy"
    ```groovy
    linkSqlite = true
    ```

## 資料庫設定 {id="database-configuration"}

### `packageName` {id="packagename"}

型別：`Property<String>`

用於資料庫類別的套件名稱。

=== "Kotlin"
    ```kotlin
    packageName.set("com.example.db")
    ```
=== "Groovy"
    ```groovy
    packageName = "com.example.db"
    ```

----

### `srcDirs` {id="srcdirs"}

型別：`ConfigurableFileCollection`

外掛程式用來尋找 `.sq` 與 `.sqm` 檔案的資料夾集合。

預設為 `src/[prefix]main/sqldelight`，前綴取決於所套用的 Kotlin 外掛程式，例如多平台（multiplatform）為 `common`。

=== "Kotlin"
    ```kotlin
    srcDirs.setFrom("src/main/sqldelight")
    ```
=== "Groovy"
    ```groovy
    srcDirs = ['src/main/sqldelight']
    ```

#### `srcDirs(vararg objects: Any)` {id="srcdirsvararg-objects-any"}

外掛程式用來尋找 `.sq` 與 `.sqm` 檔案的物件集合。

=== "Kotlin"
    ```kotlin
    srcDirs("src/main/sqldelight", "main/sqldelight")
    ```
=== "Groovy"
    ```groovy
    srcDirs('src/main/sqldelight', 'main/sqldelight')
    ```

----

### `schemaOutputDirectory` {id="schemaoutputdirectory"}

型別：`DirectoryProperty`

相對於專案根目錄，用來存放 `.db` 架構檔案的目錄。
這些檔案用於驗證遷移（migrations）是否能產生具有最新架構的資料庫。

預設為 `null`。
若為 `null`，則不會建立遷移驗證任務。

=== "Kotlin"
    ```kotlin
    schemaOutputDirectory.set(file("src/main/sqldelight/databases"))
    ```
=== "Groovy"
    ```groovy
    schemaOutputDirectory = file("src/main/sqldelight/databases")
    ```

----

### `dependency` {id="dependency"}

型別：`Project`

（可選）指定對其他 Gradle 專案的架構相依性[（請參閱下方）](#schema-dependencies)。

=== "Kotlin"
    ```kotlin
    dependency(project(":other-project"))
    ```
=== "Groovy"
    ```groovy
    dependency project(":other-project")
    ```

----

### `dialect` {id="dialect"}

型別：`String` 或 `Provider<MinimalExternalModuleDependency>`

你想要針對的 SQL 方言。方言是透過 Gradle 相依性來選取。
這些相依性可以指定為 `app.cash.sqldelight:{dialect module}:{{ versions.sqldelight }}`。
可用的方言請參閱下方。

對於 Android 專案，SQLite 版本會根據你的 `minSdk` 自動選取。
否則預設為 SQLite 3.18。

可用的方言：

* HSQL：`hsql-dialect`
* MySQL：`mysql-dialect`
* PostgreSQL：`postgresql-dialect`
* SQLite 3.18：`sqlite-3-18-dialect`
* SQLite 3.24：`sqlite-3-24-dialect`
* SQLite 3.25：`sqlite-3-25-dialect`
* SQLite 3.30：`sqlite-3-30-dialect`
* SQLite 3.33：`sqlite-3-33-dialect`
* SQLite 3.35：`sqlite-3-35-dialect`
* SQLite 3.37：`sqlite-3-37-dialect`
* SQLite 3.38：`sqlite-3-38-dialect`
* SQLite 3.39：`sqlite-3-39-dialect`
* SQLite 3.44：`sqlite-3-44-dialect`
* SQLite 3.45：`sqlite-3-45-dialect`

=== "Kotlin"
    ```kotlin
    dialect("app.cash.sqldelight:sqlite-3-24-dialect:{{ versions.sqldelight }}")
    ```
=== "Groovy"
    ```groovy
    dialect 'app.cash.sqldelight:sqlite-3-24-dialect:{{ versions.sqldelight }}'
    ```

----

### `verifyMigrations` {id="verifymigrations"}

型別：`Property<Boolean>`

若設為 true，遷移檔案中如果包含任何錯誤，在建置過程中將會失敗。

預設為 `false`。

=== "Kotlin"
    ```kotlin
    verifyMigrations.set(true)
    ```
=== "Groovy"
    ```groovy
    verifyMigrations = true
    ```

----

### `treatNullAsUnknownForEquality` {id="treatnullasunknownforequality"}

型別：`Property<Boolean>`

若設為 true，SQLDelight 在使用 `IS` 時將不會把相等性比較替換為可為 null 型別的值。

預設為 `false`。

=== "Kotlin"
    ```kotlin
    treatNullAsUnknownForEquality.set(true)
    ```
=== "Groovy"
    ```groovy
    treatNullAsUnknownForEquality = true
    ```

----

### `generateAsync` {id="generateasync"}

型別：`Property<Boolean>`

若設為 true，SQLDelight 將產生掛起查詢方法（suspending query methods），以供非同步驅動程式使用。

預設為 `false`。

=== "Kotlin"
    ```kotlin
    generateAsync.set(true)
    ```
=== "Groovy"
    ```groovy
    generateAsync = true
    ```

----

### `deriveSchemaFromMigrations` {id="deriveschemafrommigrations"}

型別：`Property<Boolean>`

若設為 true，你的資料庫架構將從 `.sqm` 檔案衍生，如同每個遷移都已被套用一樣。
若為 false，你的架構則定義在 `.sq` 檔案中。

預設為 `false`。

=== "Kotlin"
    ```kotlin
    deriveSchemaFromMigrations.set(true)
    ```
=== "Groovy"
    ```groovy
    deriveSchemaFromMigrations = true
    ```

----

### `expandSelectStar` {id="expandselectstar"}

型別：`Property<Boolean>`

若設為 true，SQLDelight 會重寫 `SELECT *` 陳述式，以明確參照每個實際產生的結果欄位。

例如，下方的 `getAll` 查詢：
```sql
CREATE TABLE hockey_player (
  id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  number INTEGER NOT NULL
);

getAll:
SELECT * FROM hockey_player;
```
將會被重寫為 `SELECT hockey_player.id, hockey_player.name, hockey_player.number FROM hockey_player;`。

預設為 `true`。

=== "Kotlin"
    ```kotlin
    expandSelectStar.set(true)
    ```
=== "Groovy"
    ```groovy
    expandSelectStar = true
    ```

----

### `codegenExcludedColumns` {id="codegenexcludedcolumns"}

型別：`SetProperty<String>`

一組要從產生的模型和展開的 `SELECT *` 投影中排除的 `table.column` 值。
資料表與欄位名稱的大小寫必須與 SQLDelight 架構原始碼完全一致。
這僅會影響程式碼產生；並不會改變 SQL 架構或產生的遷移輸出。

這可用於在後續的架構遷移刪除該欄位之前，先行更新產生的 Kotlin API。
如果設定的資料表或欄位不存在，或者綁定模型的 insert、`SELECT` 結果欄位或 `RETURNING` 子句中明確列出了排除於程式碼產生之外的欄位，SQLDelight 將會編譯失敗。
由於這僅作用於程式碼產生階段，應用程式有責任確保任何仍存在的被排除欄位在被刪除之前都可以自寫入操作中省略（例如透過設為可為 null 的欄位或提供預設值）。

如果你的 `.sq` 檔案包含 `CREATE TABLE` 架構定義，請在實體架構遷移刪除該欄位之前，將被排除的欄位保留在架構定義中。請移除查詢中對該欄位的明確參照，但仍保留架構原始碼以反映目前的資料庫結構。

預設為空。

=== "Kotlin"
    ```kotlin
    codegenExcludedColumns.set(setOf("hockey_player.number"))
    ```
=== "Groovy"
    ```groovy
    codegenExcludedColumns = ["hockey_player.number"]
    ```

{% include 'common/gradle-dependencies.md' %}