[//]: # (title: Java 註解處理到 KSP 參考)

<web-summary>了解 Java 註解處理 API 如何對應到 KSP，包含程式元素、型別和常見操作的 KSP 對等項目。</web-summary>

以下表格將 Java 註解處理 API 對應到其在 Kotlin 符號處理 (KSP) 中的對等項目。

## 程式元素 {id="program-elements"}

| **Java**               | **KSP 中最接近的功能**                       | **備註**                                       |
| ---------------------- | -------------------------------------------- | ---------------------------------------------- |
| `AnnotationMirror`     | `KSAnnotation`                               |                                                |
| `AnnotationValue`      | `KSValueArgument`                            |                                                |
| `Element`              | `KSDeclaration` / `KSDeclarationContainer`   |                                                |
| `ExecutableElement`    | `KSFunctionDeclaration`                      |                                                |
| `PackageElement`       | `KSFile`                                     | KSP 不會將套件建模為程式元素                   |
| `Parameterizable`      | `KSDeclaration`                              |                                                |
| `QualifiedNameable`    | `KSDeclaration`                              |                                                |
| `TypeElement`          | `KSClassDeclaration`                         |                                                |
| `TypeParameterElement` | `KSTypeParameter`                            |                                                |
| `VariableElement`      | `KSValueParameter` / `KSPropertyDeclaration` |                                                |

## 型別 {id="types"}

KSP 將未解析的型別表示為 `KSTypeReference`，並需要明確的型別解析。
當你需要底層的 `KSType` 時（例如檢查其宣告或可 null 性），請呼叫 `KSTypeReference.resolve()`。若要了解更多資訊，請參閱[何時解析型別](ksp-kotlin-model.md#when-to-resolve-types)。

| **Java**           | **KSP 中最接近的功能**             | **備註**                                                                                                                       |
| ------------------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `ArrayType`        | `KSBuiltIns.arrayType`             | 僅涵蓋 `Array<T>`。基本型別陣列對應到專用類別，例如 `int[]` 對應到 `IntArray`。                                                |
| `DeclaredType`     | `KSType` / `KSClassifierReference` |                                                                                                                                |
| `ErrorType`        | `KSType.isError`                   |                                                                                                                                |
| `ExecutableType`   | `KSType` / `KSCallableReference`   |                                                                                                                                |
| `IntersectionType` | `KSType` / `KSTypeParameter`       |                                                                                                                                |
| `NoType`           | `KSBuiltIns.unitType`              | Kotlin 使用 [`Unit`](functions.md#unit-returning-functions) 取代 `void`。其他 `NoType` 種類在 KSP 中沒有對等項目。            |
| `NullType`         |                                    | 在 KSP 中不適用                                                                                                                |
| `PrimitiveType`    | `KSBuiltIns`                       | Kotlin 內建型別可在 JVM 上被裝箱                                                                                               |
| `ReferenceType`    | `KSTypeReference`                  |                                                                                                                                |
| `TypeMirror`       | `KSType`                           |                                                                                                                                |
| `TypeVariable`     | `KSTypeParameter`                  |                                                                                                                                |
| `UnionType`        | N/A                                | Kotlin 的每個 catch 區塊只有一種型別。即使是 Java 註解處理器也無法觀察到 `UnionType`。                                         |
| `WildcardType`     | `KSType` / `KSTypeArgument`        |                                                                                                                                |

## 其他雜項 {id="miscellaneous"}

| **Java**                       | **KSP 中最接近的功能**          | **備註**                                                                                   |
| ------------------------------ | ------------------------------- | ------------------------------------------------------------------------------------------ |
| `Name`                         | `KSName`                        |                                                                                            |
| `ElementKind`                  | `ClassKind` / `FunctionKind`    |                                                                                            |
| `Modifier`                     | `Modifier`                      |                                                                                            |
| `NestingKind`                  | `ClassKind` / `FunctionKind`    |                                                                                            |
| `AnnotationValueVisitor`       |                                 |                                                                                            |
| `ElementVisitor`               | `KSVisitor`                     |                                                                                            |
| `AnnotatedConstruct`           | `KSAnnotated`                   |                                                                                            |
| `TypeVisitor`                  |                                 |                                                                                            |
| `TypeKind`                     | `KSBuiltIns`                    | 對於內建型別，請使用 `KSBuiltIns`。對於宣告的型別，請檢查 `KSClassDeclaration`。           |
| `ElementFilter`                | `Collection.filterIsInstance()` |                                                                                            |
| `ElementKindVisitor`           | `KSVisitor`                     |                                                                                            |
| `ElementScanner`               | `KSTopDownVisitor`              |                                                                                            |
| `SimpleAnnotationValueVisitor` |                                 | 在 KSP 中不需要                                                                            |
| `SimpleElementVisitor`         | `KSVisitor`                     |                                                                                            |
| `SimpleTypeVisitor`            |                                 |                                                                                            |
| `TypeKindVisitor`              |                                 |                                                                                            |
| `Types`                        | `Resolver` / `utils`            | 部分 `utils` 也已整合至符號介面中                                                          |
| `Elements`                     | `Resolver` / `utils`            |                                                                                            |

## 詳細資訊 {id="details"}

以下表格顯示如何使用 KSP 執行 Java 註解處理 API 的個別操作。

> 部分列出的 KSP 函式（例如 `getAnnotationsByType()`、`getJvmCheckedException()`、
> `mapToJvmSignature()` 和 `getDeclarationsFromPackage()`）屬於實驗性質。若要使用它們，請使用
> `@OptIn(KspExperimental::class)` 加入選擇性使用。
>
{style="warning"}

### `AnnotationMirror` {id="annotationmirror"}

| **Java**            | **KSP 對等項目**              |
| ------------------- | ----------------------------- |
| `getAnnotationType` | `ksAnnotation.annotationType` |
| `getElementValues`  | `ksAnnotation.arguments`      |

### `AnnotationValue` {id="annotationvalue"}

| **Java**   | **KSP 對等項目**        |
| ---------- | ----------------------- |
| `getValue` | `ksValueArgument.value` |

### `Element` {id="element"}

| **Java**               | **KSP 對等項目**                                                                                                 |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `asType`               | `ksClassDeclaration.asType(...)` 僅適用於 `KSClassDeclaration`。需要提供型別引數。                               |
| `getAnnotation`        | `ksAnnotated.getAnnotationsByType()`                                                                             |
| `getAnnotationMirrors` | `ksDeclaration.annotations`                                                                                      |
| `getEnclosedElements`  | `ksDeclarationContainer.declarations`                                                                            |
| `getEnclosingElement`  | `ksDeclaration.parentDeclaration`                                                                                |
| `getKind`              | 依據 `ClassKind` 或 `FunctionKind` 進行型別檢查與轉換                                                            |
| `getModifiers`         | `ksDeclaration.modifiers`                                                                                        |
| `getSimpleName`        | `ksDeclaration.simpleName`                                                                                       |

### `ExecutableElement` {id="executableelement"}

| **Java**            | **KSP 對等項目**                                                                                                                                           |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getDefaultValue`   | 註解成員使用 `ksAnnotation.defaultArguments`                                                                                                               |
| `getParameters`     | `ksFunctionDeclaration.parameters`                                                                                                                         |
| `getReceiverType`   | 成員函式使用 `ksFunctionDeclaration.parentDeclaration`，擴充函式使用 `ksFunctionDeclaration.extensionReceiver`                                            |
| `getReturnType`     | `ksFunctionDeclaration.returnType`                                                                                                                         |
| `getSimpleName`     | `ksFunctionDeclaration.simpleName`                                                                                                                         |
| `getThrownTypes`    | `resolver.getJvmCheckedException(ksFunctionDeclaration)`                                                                                                   |
| `getTypeParameters` | `ksFunctionDeclaration.typeParameters`                                                                                                                     |
| `isDefault`         | 檢查父宣告是否為介面，且函式非抽象 (`isAbstract`)、非 static (`functionKind`) 或非 private (`isPrivate()`)                                                 |
| `isVarArgs`         | `ksFunctionDeclaration.parameters.any { it.isVararg }`                                                                                                     |

### `Parameterizable` {id="parameterizable"}

| **Java**            | **KSP 對等項目**                       |
| ------------------- | -------------------------------------- |
| `getTypeParameters` | `ksDeclaration.typeParameters`         |

### `QualifiedNameable` {id="qualifiednameable"}

| **Java**           | **KSP 對等項目**              |
| ------------------ | ----------------------------- |
| `getQualifiedName` | `ksDeclaration.qualifiedName` |

### `TypeElement` {id="typeelement"}

<table>
    <tr>
        <td><b>Java</b></td>
        <td><b>KSP 對等項目</b></td>
    </tr>
    <tr>
        <td><code>getEnclosedElements</code></td>
        <td><code>ksClassDeclaration.declarations</code></td>
    </tr>
    <tr>
        <td><code>getEnclosingElement</code></td>
        <td><code>ksClassDeclaration.parentDeclaration</code></td>
    </tr>
    <tr>
        <td><code>getInterfaces</code></td>
<td>

```kotlin
// 解析每個超型別以檢查其是否為介面
ksClassDeclaration.superTypes
    .map { it.resolve() }
    .filter { (it.declaration as? KSClassDeclaration)?.classKind == ClassKind.INTERFACE }
```

</td>
    </tr>
    <tr>
        <td><code>getNestingKind</code></td>
        <td>檢查 <code>KSClassDeclaration.parentDeclaration</code> 和 <code>inner</code> 修飾詞</td>
    </tr>
    <tr>
        <td><code>getQualifiedName</code></td>
        <td><code>ksClassDeclaration.qualifiedName</code></td>
    </tr>
    <tr>
        <td><code>getSimpleName</code></td>
        <td><code>ksClassDeclaration.simpleName</code></td>
    </tr>
    <tr>
        <td><code>getSuperclass</code></td>
<td>

```kotlin
// 解析每個超型別以尋找超類別
ksClassDeclaration.superTypes
    .map { it.resolve() }
    .firstOrNull { (it.declaration as? KSClassDeclaration)?.classKind == ClassKind.CLASS }
```

</td>
    </tr>
    <tr>
        <td><code>getTypeParameters</code></td>
        <td><code>ksClassDeclaration.typeParameters</code></td>
    </tr>
</table>

### `TypeParameterElement` {id="typeparameterelement"}

| **Java**              | **KSP 對等項目**                    |
| --------------------- | ----------------------------------- |
| `getBounds`           | `ksTypeParameter.bounds`            |
| `getEnclosingElement` | `ksTypeParameter.parentDeclaration` |
| `getGenericElement`   | `ksTypeParameter.parentDeclaration` |

### `VariableElement` {id="variableelement"}

| **Java**              | **KSP 對等項目**                                                    |
| --------------------- | ------------------------------------------------------------------- |
| `getConstantValue`    | 不支援。KSP 不提供對屬性初始設定式的存取。                           |
| `getEnclosingElement` | `ksValueParameter.parentDeclaration`                                |
| `getSimpleName`       | `ksValueParameter.simpleName`                                       |

### `ArrayType` {id="arraytype"}

| **Java**           | **KSP 對等項目**                                                                                                                                         |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getComponentType` | 對於 `Array<T>`，使用 `ksType.arguments.first().type?.resolve()`。對於基本型別陣列，`ksType.arguments` 為空，因此請使用 `KSBuiltIns` 中相符的型別。      |

### `DeclaredType` {id="declaredtype"}

| **Java**           | **KSP 對等項目**                       |
| ------------------ | -------------------------------------- |
| `asElement`        | `ksType.declaration`                   |
| `getEnclosingType` | `ksType.declaration.parentDeclaration` |
| `getTypeArguments` | `ksType.arguments`                     |

### `ExecutableType` {id="executabletype"}

> 函式的 `KSType` 僅是由 `FunctionN<T1, T2, ..., TN, R>` 系列所表示的簽章。
>
{style="note"}

| **Java**            | **KSP 對等項目**                                                                        |
| ------------------- | --------------------------------------------------------------------------------------- |
| `getParameterTypes` | `ksType.declaration.typeParameters`, `ksFunctionDeclaration.parameters.map { it.type }` |
| `getReceiverType`   | `ksFunctionDeclaration.parentDeclaration.asType(...)`                                   |
| `getReturnType`     | `ksType.declaration.typeParameters.last()`                                              |
| `getThrownTypes`    | `resolver.getJvmCheckedException(ksFunctionDeclaration)`                                |
| `getTypeVariables`  | `ksFunctionDeclaration.typeParameters`                                                  |

### `IntersectionType` {id="intersectiontype"}

| **Java**    | **KSP 對等項目**         |
| ----------- | ------------------------ |
| `getBounds` | `ksTypeParameter.bounds` |

### `TypeMirror` {id="typemirror"}

| **Java**  | **KSP 對等項目**                                                                              |
| --------- | --------------------------------------------------------------------------------------------- |
| `getKind` | 基本型別與 `Unit` 型別與 `KSBuiltIns` 中的型別進行比對，否則為宣告型別                         |

### `TypeVariable` {id="typevariable"}

| **Java**        | **KSP 對等項目**                                                                                              |
| --------------- | ------------------------------------------------------------------------------------------------------------- |
| `asElement`     | `ksType.declaration`                                                                                          |
| `getLowerBound` | 不支援。Kotlin 型別參數無法宣告下界，且 KSP 不支援捕獲轉換 (capture conversion)。                             |
| `getUpperBound` | `ksTypeParameter.bounds`                                                                                      |

### `WildcardType` {id="wildcardtype"}

<table>
    <tr>
        <td><b>Java</b></td>
        <td><b>KSP 對等項目</b></td>
    </tr>
    <tr>
        <td><code>getExtendsBound</code></td>
<td>

```kotlin
if (ksTypeArgument.variance == Variance.COVARIANT) ksTypeArgument.type else null
```

</td>
    </tr>
    <tr>
        <td><code>getSuperBound</code></td>
<td>

```kotlin
if (ksTypeArgument.variance == Variance.CONTRAVARIANT) ksTypeArgument.type else null
```

</td>
    </tr>
</table>

### `Elements` {id="elements"}

<table>
    <tr>
        <td><b>Java</b></td>
        <td><b>KSP 對等項目</b></td>
    </tr>
    <tr>
        <td><code>getAllAnnotationMirrors</code></td>
        <td><code>KSDeclaration.annotations</code></td>
    </tr>
    <tr>
        <td><code>getAllMembers</code></td>
        <td><code>ksClassDeclaration.getAllFunctions()</code> 與 <code>ksClassDeclaration.getAllProperties()</code></td>
    </tr>
    <tr>
        <td><code>getBinaryName</code></td>
        <td>無直接對等項目。<code>resolver.mapToJvmSignature()</code> 會回傳類別的 JVM 描述項，例如 <code>Lcom/example/Outer$Inner;</code>，其中包含其<a href="https://docs.oracle.com/javase/specs/jls/se13/html/jls-13.html#jls-13.1">二進位名稱 (binary name)</a></td>
    </tr>
    <tr>
        <td><code>getConstantExpression</code></td>
        <td>KSP 提供常數值，而非運算式</td>
    </tr>
    <tr>
        <td><code>getDocComment</code></td>
        <td><code>ksDeclaration.docString</code></td>
    </tr>
    <tr>
        <td><code>getElementValuesWithDefaults</code></td>
        <td><code>ksAnnotation.arguments</code>，其中包含省略引數的預設值</td>
    </tr>
    <tr>
        <td><code>getName</code></td>
        <td><code>resolver.getKSNameFromString()</code></td>
    </tr>
    <tr>
        <td><code>getPackageElement</code></td>
        <td>不支援。若要取得套件中的宣告，請使用 <code>resolver.getDeclarationsFromPackage()</code>。</td>
    </tr>
    <tr>
        <td><code>getPackageOf</code></td>
        <td><code>ksDeclaration.packageName</code></td>
    </tr>
    <tr>
        <td><code>getTypeElement</code></td>
        <td><code>Resolver.getClassDeclarationByName()</code></td>
    </tr>
    <tr>
        <td><code>hides</code></td>
        <td>不支援</td>
    </tr>
    <tr>
        <td><code>isDeprecated</code></td>
<td>

```kotlin
ksDeclaration.annotations.any {
    it.annotationType.resolve().declaration.qualifiedName?.asString() == Deprecated::class.qualifiedName
}
```

</td>
    </tr>
    <tr>
        <td><code>overrides</code></td>
        <td><code>resolver.overrides()</code></td>
    </tr>
    <tr>
        <td><code>printElements</code></td>
        <td>KSP 在大多數類別上都具備基本的 <code>toString()</code> 實作</td>
    </tr>
</table>

### `Types`
{id="type-operations"}

| **Java**           | **KSP 對等項目**                                                                     |
| ------------------ | ------------------------------------------------------------------------------------ |
| `asElement`        | `ksType.declaration`                                                                 |
| `asMemberOf`       | `ksPropertyDeclaration.asMemberOf()` / `ksFunctionDeclaration.asMemberOf()`          |
| `boxedClass`       | 不需要                                                                               |
| `capture`          | 不支援                                                                               |
| `contains`         | `KSType.isAssignableFrom()`                                                          |
| `directSupertypes` | `(ksType.declaration as KSClassDeclaration).superTypes`                              |
| `erasure`          | `ksType.starProjection()`                                                            |
| `getArrayType`     | `ksBuiltIns.arrayType.replace(...)`                                                  |
| `getDeclaredType`  | `ksClassDeclaration.asType(...)`                                                     |
| `getNoType`        | `ksBuiltIns.unitType` / `null`                                                       |
| `getNullType`      | 視上下文而定，`KSType.makeNullable()` 可能有用                                       |
| `getPrimitiveType` | 不需要，請檢查 `KSBuiltIns`                                                          |
| `getWildcardType`  | 在預期使用 `KSTypeArgument` 的位置使用 `Variance`                                    |
| `isAssignable`     | `ksType.isAssignableFrom()`                                                          |
| `isSameType`       | `ksType.equals()`                                                                    |
| `isSubsignature`   | `functionTypeA == functionTypeB` / `functionTypeA == functionTypeB.starProjection()` |
| `isSubtype`        | `ksType.isAssignableFrom()`                                                          |
| `unboxedType`      | 不需要                                                                               |

## 另請參閱 {id="see-also"}

* [KSP 如何為 Kotlin 程式碼建模](ksp-kotlin-model.md)
* [從 kapt 遷移至 KSP](ksp-kapt-migration.md)
* [包含同時撰寫 Java 註解處理器與其 KSP 對應項目的範例專案](https://github.com/google/ksp/tree/main/examples/playground/processors/src/main/kotlin)