# Gradle

要进行更多自定义，可以使用 Gradle DSL 显式声明数据库。

## SQLDelight 配置 {id="sqldelight-configuration"}

### `databases` {id="databases"}

数据库的容器。配置 SQLDelight 使用给定的名称创建每个数据库。

=== "Kotlin"
    ```kotlin
    sqldelight {
      databases {
        create("MyDatabase") {
          // Database configuration here.
        }
      }
    }
    ```
=== "Groovy"
    ```groovy
    sqldelight {
      databases {
        MyDatabase {
          // Database configuration here.
        }
      }
    }
    ```

----

### `linkSqlite` {id="linksqlite"}

类型：`Property<Boolean>`

适用于原生目标。是否应自动链接 sqlite。
这会在项目编译为动态 framework（在 KMP 的最新版本中为默认设置）时添加链接 sqlite 所需的元数据。

请注意，对于静态 framework，该标志不起作用。
导入该项目的 XCode 构建应将 `-lsqlite3` 添加到链接器标志中。
或者，通过 cocoapods 插件[添加对 sqlite3 pod 的项目依赖项](https://kotlinlang.org/docs/native-cocoapods-libraries.html)（针对 [sqlite3](https://cocoapods.org/pods/sqlite3)）。
另一个可能有效的方法是将 `sqlite3` 添加到 cocoapods 的 [`spec.libraries` 设置](https://guides.cocoapods.org/syntax/podspec.html#libraries)中，例如在 Gradle Kotlin DSL 中：`extraSpecAttributes["libraries"] = "'c++', 'sqlite3'"`。

默认值为 `true`。

=== "Kotlin"
    ```kotlin
    linkSqlite.set(true)
    ```
=== "Groovy"
    ```groovy
    linkSqlite = true
    ```

## 数据库配置 {id="database-configuration"}

### `packageName` {id="packagename"}

类型：`Property<String>`

用于数据库类的包名。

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

类型：`ConfigurableFileCollection`

插件将在其中查找 `.sq` 和 `.sqm` 文件的文件夹集合。

默认值为 `src/[prefix]main/sqldelight`，其中前缀取决于所应用的 Kotlin 插件，例如多平台为 `common`。

=== "Kotlin"
    ```kotlin
    srcDirs.setFrom("src/main/sqldelight")
    ```
=== "Groovy"
    ```groovy
    srcDirs = ['src/main/sqldelight']
    ```

#### `srcDirs(vararg objects: Any)` {id="srcdirsvararg-objects-any"}

插件将在其中查找 `.sq` 和 `.sqm` 文件的对象集合。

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

类型：`DirectoryProperty`

存放 `.db` 架构文件的目录，相对于项目根目录。
这些文件用于验证迁移是否能生成包含最新架构的数据库。

默认值为 `null`。
如果为 `null`，则不会创建迁移验证任务。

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

类型：`Project`

可选地指定对其他 gradle 项目的架构依赖项[（见下文）](#schema-dependencies)。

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

类型：`String` 或 `Provider<MinimalExternalModuleDependency>`

要作为目标的 SQL 方言。方言通过 gradle 依赖项进行选择。
这些依赖项可以指定为 `app.cash.sqldelight:{dialect module}:{{ versions.sqldelight }}`。
有关可用的方言，请参阅下文。

对于 Android 项目，SQLite 版本会根据你的 `minSdk` 自动选择。
否则默认使用 SQLite 3.18。

可用方言：

* HSQL: `hsql-dialect`
* MySQL: `mysql-dialect`
* PostgreSQL: `postgresql-dialect`
* SQLite 3.18: `sqlite-3-18-dialect`
* SQLite 3.24: `sqlite-3-24-dialect`
* SQLite 3.25: `sqlite-3-25-dialect`
* SQLite 3.30: `sqlite-3-30-dialect`
* SQLite 3.33: `sqlite-3-33-dialect`
* SQLite 3.35: `sqlite-3-35-dialect`
* SQLite 3.37: `sqlite-3-37-dialect`
* SQLite 3.38: `sqlite-3-38-dialect`
* SQLite 3.39: `sqlite-3-39-dialect`
* SQLite 3.44: `sqlite-3-44-dialect`
* SQLite 3.45: `sqlite-3-45-dialect`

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

类型：`Property<Boolean>`

如果设置为 true，迁移文件中如果存在任何错误，在构建过程中将会失败。

默认值为 `false`。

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

类型：`Property<Boolean>`

如果设置为 true，当使用 `IS` 时，SQLDelight 将不会把可空类型值的相等比较进行替换。

默认值为 `false`。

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

类型：`Property<Boolean>`

如果设置为 true，SQLDelight 将生成挂起查询方法（suspending query methods），以供异步驱动程序使用。

默认值为 `false`。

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

类型：`Property<Boolean>`

如果设置为 true，数据库的架构将从 `.sqm` 文件推导出来，如同已应用了每次迁移一样。
如果为 false，则架构在 `.sq` 文件中定义。

默认值为 `false`。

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

类型：`Property<Boolean>`

如果设置为 true，SQLDelight 将重写 `SELECT *` 语句以显式引用实际返回的每个列。

例如，下面的 `getAll` 查询
```sql
CREATE TABLE hockey_player (
  id INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  number INTEGER NOT NULL
);

getAll:
SELECT * FROM hockey_player;
```
将被重写为 `SELECT hockey_player.id, hockey_player.name, hockey_player.number FROM hockey_player;`。

默认值为 `true`。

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

类型：`SetProperty<String>`

在生成的模型和展开的 `SELECT *` 投影中忽略的 `table.column` 值的集合。
表名和列名必须与 SQLDelight 架构源中的大小写保持一致。
这仅影响代码生成；它不会更改 SQL 架构或生成的迁移输出。

这可用于在后续的架构迁移删除该列之前更新生成的 Kotlin API。
如果配置的表或列不存在，或者与模型绑定的插入、`SELECT` 结果列或 `RETURNING` 子句显式列出了排除在代码生成之外的列，SQLDelight 将编译失败。
由于这仅影响代码生成，因此应用程序需要负责确保任何仍然存在的被排除列在被删除之前可以从写入操作中忽略，例如通过使用可空列或默认值。

如果你的 `.sq` 文件包含 `CREATE TABLE` 架构定义，请在物理架构迁移删除该列之前，将该排除的列保留在架构定义中。移除对该列的显式查询引用，但保留架构源以反映当前数据库的结构形态。

默认值为空。

=== "Kotlin"
    ```kotlin
    codegenExcludedColumns.set(setOf("hockey_player.number"))
    ```
=== "Groovy"
    ```groovy
    codegenExcludedColumns = ["hockey_player.number"]
    ```

{% include 'common/gradle-dependencies.md' %}