# 向量存储

以下是 `VectorStore` 接口的可用实现：

- [Azure AI Search](./azure.md) - [Azure](https://learn.microsoft.com/en-us/azure/search/vector-search-overview) 向量存储。
- [Apache Cassandra](./apache-cassandra.md) - [Apache Cassandra](https://cassandra.apache.org/doc/latest/cassandra/vector-search/overview.html) 向量存储。
- [Amazon Bedrock Knowledge Base](./bedrock-knowledge-base.md) - [Amazon Bedrock Knowledge Bases](https://aws.amazon.com/bedrock/knowledge-bases/) 向量存储（仅限相似度搜索）。
- [Chroma Vector Store](./chroma.md) - [Chroma](https://www.trychroma.com/) 向量存储。
- [Oracle Coherence Vector Store](./coherence.md) - [Oracle Coherence](https://coherence.community/) 向量存储。
- [Couchbase Vector Store](./couchbase.md) - [Couchbase](https://www.couchbase.com/) 向量存储。
- [Elasticsearch Vector Store](./elasticsearch.md) - [Elasticsearch](https://www.elastic.co/) 向量存储。
- [GemFire Vector Store](./gemfire.md) - [GemFire](https://tanzu.vmware.com/content/blog/vmware-gemfire-vector-database-extension) 向量存储。
- [MariaDB Vector Store](./mariadb.md) - [MariaDB](https://mariadb.com/) 向量存储。
- [Milvus Vector Store](./milvus.md) - [Milvus](https://milvus.io/) 向量存储。
- [MongoDB Atlas Vector Store](./mongodb.md) - [MongoDB Atlas](https://www.mongodb.com/atlas/database) 向量存储。
- [Neo4j Vector Store](./neo4j.md) - [Neo4j](https://neo4j.com/) 向量存储。
- [OpenSearch Vector Store](./opensearch.md) - [OpenSearch](https://opensearch.org/platform/search/vector-database.html) 向量存储。
- [Oracle Vector Store](./oracle.md) - [Oracle Database](https://docs.oracle.com/en/database/oracle/oracle-database/23/vecse/overview-ai-vector-search.html) 向量存储。
- [PgVector Store](./pgvector.md) - [PostgreSQL/PGVector](https://github.com/pgvector/pgvector) 向量存储。
- [Pinecone Vector Store](./pinecone.md) - [Pinecone](https://www.pinecone.io/) 向量存储。
- [Qdrant Vector Store](./qdrant.md) - [Qdrant](https://www.qdrant.tech/) 向量存储。
- [Redis Vector Store](./redis.md) - [Redis](https://redis.io/) 向量存储。
- [Typesense Vector Store](./typesense.md) - [Typesense](https://typesense.org/docs/27.1/api/vector-search.html) 向量存储。
- [Weaviate Vector Store](./weaviate.md) - [Weaviate](https://weaviate.io/) 向量存储。
- [S3 Vector Store](./s3-vector-store.md) - [AWS S3](https://aws.amazon.com/s3/features/vectors/) 向量存储。
- [SimpleVectorStore](https://github.com/spring-projects/spring-ai/blob/main/spring-ai-vector-store/src/main/java/org/springframework/ai/vectorstore/SimpleVectorStore.java) - 向量存储的一个简单实现，仅适用于测试目的。

::: info
Azure Cosmos DB 向量存储支持作为外部模块提供，由 Azure Cosmos DB 团队维护。
有关更多信息，请参阅 [azurecosmosdb.github.io/spring-ai/docs/index.html](https://azurecosmosdb.github.io/spring-ai/docs/index.html)。
:::

::: warning
`SimpleVectorStore` 实现并非针对生产环境使用而设计，仅应用于测试或演示目的。
:::

未来版本中可能会支持更多实现。

如果希望 Spring AI 支持某种向量数据库，可以在 GitHub 上提交问题，或者更进一步，直接提交包含相应实现的拉取请求。

有关每个 `VectorStore` 实现的详细信息，请参阅本章各小节。