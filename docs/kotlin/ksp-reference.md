[//]: # (title: Java 注解处理到 KSP 参考)

<web-summary>了解 Java 注解处理 API 如何映射到 KSP，以及程序元素、类型和常见操作对应的 KSP 等效项。</web-summary>

下表将 Java 注解处理 API 映射到了其在 Kotlin 符号处理（KSP）中的对应项。

## 程序元素 {id="program-elements"}

| **Java**               | **KSP 中最接近的机制**                       | **说明**                                       |
| ---------------------- | -------------------------------------------- | ---------------------------------------------- |
| `AnnotationMirror`     | `KSAnnotation`                               |                                                |
| `AnnotationValue`      | `KSValueArgument`                            |                                                |
| `Element`              | `KSDeclaration` / `KSDeclarationContainer`   |                                                |
| `ExecutableElement`    | `KSFunctionDeclaration`                      |                                                |
| `PackageElement`       | `KSFile`                                     | KSP 不将包建模为程序元素                       |
| `Parameterizable`      | `KSDeclaration`                              |                                                |
| `QualifiedNameable`    | `KSDeclaration`                              |                                                |
| `TypeElement`          | `KSClassDeclaration`                         |                                                |
| `TypeParameterElement` | `KSTypeParameter`                            |                                                |
| `VariableElement`      | `KSValueParameter` / `KSPropertyDeclaration` |                                                |

## 类型 {id="types"}

KSP 将未解析的类型表示为 `KSTypeReference`，并且需要显式进行类型解析。
当你需要底层的 `KSType` 时（例如为了检查其声明或为 null 性），调用 `KSTypeReference.resolve()`。要了解更多信息，请参阅[何时解析类型](ksp-kotlin-model.md#when-to-resolve-types)。

| **Java**           | **KSP 中最接近的机制**             | **说明**                                                                                                                       |
| ------------------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `ArrayType`        | `KSBuiltIns.arrayType`             | 仅涵盖 `Array<T>`。基本类型数组映射到专用类，例如 `int[]` 映射到 `IntArray`。                                                   |
| `DeclaredType`     | `KSType` / `KSClassifierReference` |                                                                                                                                |
| `ErrorType`        | `KSType.isError`                   |                                                                                                                                |
| `ExecutableType`   | `KSType` / `KSCallableReference`   |                                                                                                                                |
| `IntersectionType` | `KSType` / `KSTypeParameter`       |                                                                                                                                |
| `NoType`           | `KSBuiltIns.unitType`              | Kotlin 使用 [`Unit`](functions.md#unit-returning-functions) 代替 `void`。其他 `NoType` 类型在 KSP 中没有对应项。               |
| `NullType`         |                                    | 在 KSP 中不适用                                                                                                                |
| `PrimitiveType`    | `KSBuiltIns`                       | Kotlin 内置类型可以在 JVM 上装箱                                                                                               |
| `ReferenceType`    | `KSTypeReference`                  |                                                                                                                                |
| `TypeMirror`       | `KSType`                           |                                                                                                                                |
| `TypeVariable`     | `KSTypeParameter`                  |                                                                                                                                |
| `UnionType`        | 不适用                             | Kotlin 每个 catch 块仅允许一种类型。即使是 Java 注解处理器也无法观察到 `UnionType`。                                           |
| `WildcardType`     | `KSType` / `KSTypeArgument`        |                                                                                                                                |

## 杂项 {id="miscellaneous"}

| **Java**                       | **KSP 中最接近的机制**          | **说明**                                                                                   |
| ------------------------------ | ------------------------------- | ------------------------------------------------------------------------------------------ |
| `Name`                         | `KSName`                        |                                                                                            |
| `ElementKind`                  | `ClassKind` / `FunctionKind`    |                                                                                            |
| `Modifier`                     | `Modifier`                      |                                                                                            |
| `NestingKind`                  | `ClassKind` / `FunctionKind`    |                                                                                            |
| `AnnotationValueVisitor`       |                                 |                                                                                            |
| `ElementVisitor`               | `KSVisitor`                     |                                                                                            |
| `AnnotatedConstruct`           | `KSAnnotated`                   |                                                                                            |
| `TypeVisitor`                  |                                 |                                                                                            |
| `TypeKind`                     | `KSBuiltIns`                    | 内置类型使用 `KSBuiltIns`。对于声明的类型，检查 `KSClassDeclaration`。                     |
| `ElementFilter`                | `Collection.filterIsInstance()` |                                                                                            |
| `ElementKindVisitor`           | `KSVisitor`                     |                                                                                            |
| `ElementScanner`               | `KSTopDownVisitor`              |                                                                                            |
| `SimpleAnnotationValueVisitor` |                                 | KSP 中不需要                                                                               |
| `SimpleElementVisitor`         | `KSVisitor`                     |                                                                                            |
| `SimpleTypeVisitor`            |                                 |                                                                                            |
| `TypeKindVisitor`              |                                 |                                                                                            |
| `Types`                        | `Resolver` / `utils`            | 某些 `utils` 也集成到了符号接口中                                                          |
| `Elements`                     | `Resolver` / `utils`            |                                                                                            |

## 详细信息 {id="details"}

下表展示了如何使用 KSP 执行 Java 注解处理 API 的各项操作。

> 列出的某些 KSP 函数（例如 `getAnnotationsByType()`、`getJvmCheckedException()`、
> `mapToJvmSignature()` 和 `getDeclarationsFromPackage()`）属于实验性功能。如需使用它们，请通过
> `@OptIn(KspExperimental::class)` 进行选择启用。
>
{style="warning"}

### `AnnotationMirror` {id="annotationmirror"}

| **Java**            | **KSP 对应项**                |
| ------------------- | ----------------------------- |
| `getAnnotationType` | `ksAnnotation.annotationType` |
| `getElementValues`  | `ksAnnotation.arguments`      |

### `AnnotationValue` {id="annotationvalue"}

| **Java**   | **KSP 对应项**          |
| ---------- | ----------------------- |
| `getValue` | `ksValueArgument.value` |

### `Element` {id="element"}

| **Java**               | **KSP 对应项**                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------------ |
| `asType`               | `ksClassDeclaration.asType(...)` 仅适用于 `KSClassDeclaration`。需要提供类型实参。               |
| `getAnnotation`        | `ksAnnotated.getAnnotationsByType()`                                                             |
| `getAnnotationMirrors` | `ksDeclaration.annotations`                                                                      |
| `getEnclosedElements`  | `ksDeclarationContainer.declarations`                                                            |
| `getEnclosingElement`  | `ksDeclaration.parentDeclaration`                                                                |
| `getKind`              | 按照 `ClassKind` 或 `FunctionKind` 进行类型检查与转换                                            |
| `getModifiers`         | `ksDeclaration.modifiers`                                                                        |
| `getSimpleName`        | `ksDeclaration.simpleName`                                                                       |

### `ExecutableElement` {id="executableelement"}

| **Java**            | **KSP 对应项**                                                                                                                                             |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getDefaultValue`   | 注解成员使用 `ksAnnotation.defaultArguments`                                                                                                               |
| `getParameters`     | `ksFunctionDeclaration.parameters`                                                                                                                         |
| `getReceiverType`   | 成员函数使用 `ksFunctionDeclaration.parentDeclaration`，扩展函数使用 `ksFunctionDeclaration.extensionReceiver`                                             |
| `getReturnType`     | `ksFunctionDeclaration.returnType`                                                                                                                         |
| `getSimpleName`     | `ksFunctionDeclaration.simpleName`                                                                                                                         |
| `getThrownTypes`    | `resolver.getJvmCheckedException(ksFunctionDeclaration)`                                                                                                   |
| `getTypeParameters` | `ksFunctionDeclaration.typeParameters`                                                                                                                     |
| `isDefault`         | 检查其父声明是否为接口，且该函数不是抽象的（`isAbstract`）、静态的（`functionKind`）或私有的（`isPrivate()`）                                               |
| `isVarArgs`         | `ksFunctionDeclaration.parameters.any { it.isVararg }`                                                                                                     |

### `Parameterizable` {id="parameterizable"}

| **Java**            | **KSP 对应项**                         |
| ------------------- | -------------------------------------- |
| `getTypeParameters` | `ksDeclaration.typeParameters`         |

### `QualifiedNameable` {id="qualifiednameable"}

| **Java**           | **KSP 对应项**                |
| ------------------ | ----------------------------- |
| `getQualifiedName` | `ksDeclaration.qualifiedName` |

### `TypeElement` {id="typeelement"}

<table>
    <tr>
        <td><b>Java</b></td>
        <td><b>KSP 对应项</b></td>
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
// 解析每个超类型以检查其是否为接口
ksClassDeclaration.superTypes
    .map { it.resolve() }
    .filter { (it.declaration as? KSClassDeclaration)?.classKind == ClassKind.INTERFACE }
```

</td>
    </tr>
    <tr>
        <td><code>getNestingKind</code></td>
        <td>检查 <code>KSClassDeclaration.parentDeclaration</code> 以及 <code>inner</code> 修饰符</td>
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
// 解析每个超类型以查找基类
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

| **Java**              | **KSP 对应项**                      |
| --------------------- | ----------------------------------- |
| `getBounds`           | `ksTypeParameter.bounds`            |
| `getEnclosingElement` | `ksTypeParameter.parentDeclaration` |
| `getGenericElement`   | `ksTypeParameter.parentDeclaration` |

### `VariableElement` {id="variableelement"}

| **Java**              | **KSP 对应项**                                                      |
| --------------------- | ------------------------------------------------------------------- |
| `getConstantValue`    | 不受支持。KSP 不提供对属性初始值设定项的访问。                       |
| `getEnclosingElement` | `ksValueParameter.parentDeclaration`                                |
| `getSimpleName`       | `ksValueParameter.simpleName`                                       |

### `ArrayType` {id="arraytype"}

| **Java**           | **KSP 对应项**                                                                                                                                           |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `getComponentType` | 对于 `Array<T>` 使用 `ksType.arguments.first().type?.resolve()`。对于基本类型数组，`ksType.arguments` 为空，因此请使用 `KSBuiltIns` 中的匹配类型。       |

### `DeclaredType` {id="declaredtype"}

| **Java**           | **KSP 对应项**                         |
| ------------------ | -------------------------------------- |
| `asElement`        | `ksType.declaration`                   |
| `getEnclosingType` | `ksType.declaration.parentDeclaration` |
| `getTypeArguments` | `ksType.arguments`                     |

### `ExecutableType` {id="executabletype"}

> 函数的 `KSType` 仅表示由 `FunctionN<T1, T2, ..., TN, R>` 系列所构成的签名。
>
{style="note"}

| **Java**            | **KSP 对应项**                                                                          |
| ------------------- | --------------------------------------------------------------------------------------- |
| `getParameterTypes` | `ksType.declaration.typeParameters`, `ksFunctionDeclaration.parameters.map { it.type }` |
| `getReceiverType`   | `ksFunctionDeclaration.parentDeclaration.asType(...)`                                   |
| `getReturnType`     | `ksType.declaration.typeParameters.last()`                                              |
| `getThrownTypes`    | `resolver.getJvmCheckedException(ksFunctionDeclaration)`                                |
| `getTypeVariables`  | `ksFunctionDeclaration.typeParameters`                                                  |

### `IntersectionType` {id="intersectiontype"}

| **Java**    | **KSP 对应项**           |
| ----------- | ------------------------ |
| `getBounds` | `ksTypeParameter.bounds` |

### `TypeMirror` {id="typemirror"}

| **Java**  | **KSP 对应项**                                                                                |
| --------- | --------------------------------------------------------------------------------------------- |
| `getKind` | 对于基本类型与 `Unit` 类型，与 `KSBuiltIns` 中的类型进行比较；对于其他类型，与声明的类型比较 |

### `TypeVariable` {id="typevariable"}

| **Java**        | **KSP 对应项**                                                                                |
| --------------- | --------------------------------------------------------------------------------------------- |
| `asElement`     | `ksType.declaration`                                                                          |
| `getLowerBound` | 不受支持。Kotlin 类型形参不能声明下界，并且 KSP 不支持捕获转换。                              |
| `getUpperBound` | `ksTypeParameter.bounds`                                                                      |

### `WildcardType` {id="wildcardtype"}

<table>
    <tr>
        <td><b>Java</b></td>
        <td><b>KSP 对应项</b></td>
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
        <td><b>KSP 对应项</b></td>
    </tr>
    <tr>
        <td><code>getAllAnnotationMirrors</code></td>
        <td><code>KSDeclaration.annotations</code></td>
    </tr>
    <tr>
        <td><code>getAllMembers</code></td>
        <td><code>ksClassDeclaration.getAllFunctions()</code> 与 <code>ksClassDeclaration.getAllProperties()</code></td>
    </tr>
    <tr>
        <td><code>getBinaryName</code></td>
        <td>无直接对应项。<code>resolver.mapToJvmSignature()</code> 会返回类的 JVM 描述符（例如 <code>Lcom/example/Outer$Inner;</code>），其中包含其<a href="https://docs.oracle.com/javase/specs/jls/se13/html/jls-13.html#jls-13.1">二进制名称</a></td>
    </tr>
    <tr>
        <td><code>getConstantExpression</code></td>
        <td>KSP 提供常量值，而非表达式</td>
    </tr>
    <tr>
        <td><code>getDocComment</code></td>
        <td><code>ksDeclaration.docString</code></td>
    </tr>
    <tr>
        <td><code>getElementValuesWithDefaults</code></td>
        <td><code>ksAnnotation.arguments</code>，其中包含已省略实参的默认值</td>
    </tr>
    <tr>
        <td><code>getName</code></td>
        <td><code>resolver.getKSNameFromString()</code></td>
    </tr>
    <tr>
        <td><code>getPackageElement</code></td>
        <td>不受支持。要获取包中的声明，请使用 <code>resolver.getDeclarationsFromPackage()</code>。</td>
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
        <td>不受支持</td>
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
        <td>KSP 在大多数类上都提供了基本的 <code>toString()</code> 实现</td>
    </tr>
</table>

### `Types`
{id="type-operations"}

| **Java**           | **KSP 对应项**                                                                       |
| ------------------ | ------------------------------------------------------------------------------------ |
| `asElement`        | `ksType.declaration`                                                                 |
| `asMemberOf`       | `ksPropertyDeclaration.asMemberOf()` / `ksFunctionDeclaration.asMemberOf()`          |
| `boxedClass`       | 不需要                                                                               |
| `capture`          | 不受支持                                                                             |
| `contains`         | `KSType.isAssignableFrom()`                                                          |
| `directSupertypes` | `(ksType.declaration as KSClassDeclaration).superTypes`                              |
| `erasure`          | `ksType.starProjection()`                                                            |
| `getArrayType`     | `ksBuiltIns.arrayType.replace(...)`                                                  |
| `getDeclaredType`  | `ksClassDeclaration.asType(...)`                                                     |
| `getNoType`        | `ksBuiltIns.unitType` / `null`                                                       |
| `getNullType`      | 视上下文而定，`KSType.makeNullable()` 可能会有用                                      |
| `getPrimitiveType` | 不需要，检查 `KSBuiltIns`                                                           |
| `getWildcardType`  | 在预期为 `KSTypeArgument` 的位置使用 `Variance`                                      |
| `isAssignable`     | `ksType.isAssignableFrom()`                                                          |
| `isSameType`       | `ksType.equals()`                                                                    |
| `isSubsignature`   | `functionTypeA == functionTypeB` / `functionTypeA == functionTypeB.starProjection()` |
| `isSubtype`        | `ksType.isAssignableFrom()`                                                          |
| `unboxedType`      | 不需要                                                                               |

## 相关内容 {id="see-also"}

* [KSP 如何对 Kotlin 代码建模](ksp-kotlin-model.md)
* [从 kapt 迁移到 KSP](ksp-kapt-migration.md)
* [附带 Java 注解处理器及其对应 KSP 实现的示例项目](https://github.com/google/ksp/tree/main/examples/playground/processors/src/main/kotlin)