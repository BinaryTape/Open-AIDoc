# 文件寫入器 (Document Writers)

## 檔案 {#_file}

`FileDocumentWriter` 是一個 `DocumentWriter` 實作，負責將包含 `Document` 物件的清單內容寫入檔案中。

### 用法 {#_usage}

```java
@Component
class MyDocumentWriter {

    public void writeDocuments(List<Document> documents) {
        FileDocumentWriter writer = new FileDocumentWriter("output.txt", true, MetadataMode.ALL, false);
        writer.accept(documents);
    }
}
```

### 建構函式 {#_constructors}

`FileDocumentWriter` 提供了三個建構函式：

1. `FileDocumentWriter(String fileName)`
2. `FileDocumentWriter(String fileName, boolean withDocumentMarkers)`
3. `FileDocumentWriter(String fileName, boolean withDocumentMarkers, MetadataMode metadataMode, boolean append)`

### 參數 {#_parameters}

- `fileName`：要寫入文件的檔案名稱。
- `withDocumentMarkers`：是否在輸出中包含文件標記（預設：false）。
- `metadataMode`：指定要寫入檔案的文件內容（預設：MetadataMode.NONE）。
- `append`：若為 true，資料將寫入檔案結尾而非開頭（預設：false）。

### 行為 {#_behavior}

`FileDocumentWriter` 處理文件的流程如下：

1. 針對指定的檔案名稱開啟 FileWriter。
2. 針對輸入清單中的每一份文件：

   1. 若 `withDocumentMarkers` 為 true，它會寫入包含文件索引和頁碼的文件標記。
   2. 根據指定的 `metadataMode` 寫入格式化後的文件內容。

3. 在所有文件寫入完成後關閉檔案。

### 文件標記 {#_document_markers}

當 `withDocumentMarkers` 設為 true 時，寫入器會以以下格式為每份文件加上標記：

```
### Doc: [index], pages:[start_page_number,end_page_number]
```

### 元資料處理 {#_metadata_handling}

該寫入器使用兩個特定的元資料鍵：

- `page_number`：代表文件的起始頁碼。
- `end_page_number`：代表文件的結束頁碼。

這些鍵值會在寫入文件標記時使用。

### 範例 {#_example}

```java
List<Document> documents = // 初始化您的文件
FileDocumentWriter writer = new FileDocumentWriter("output.txt", true, MetadataMode.ALL, true);
writer.accept(documents);
```

這會將所有文件寫入 "output.txt"，包含文件標記，使用所有可用的元資料，且若檔案已存在則會附加至檔案結尾。

### 附註 {#_notes}

- 該寫入器使用 `FileWriter`，因此會使用作業系統的預設字元編碼寫入文字檔案。
- 若寫入過程中發生錯誤，將會擲出 `RuntimeException`，並以原始例外作為其原因（cause）。
- `metadataMode` 參數可控制現有元資料如何整合至寫入的內容中。
- 此寫入器特別適用於偵錯，或為文件集合建立人類可讀的輸出。

## VectorStore {#_vectorstore}

提供與各種向量存放庫 (vector stores) 的整合。
完整清單請參閱 [向量資料庫文件](../vector-store/index.md)。