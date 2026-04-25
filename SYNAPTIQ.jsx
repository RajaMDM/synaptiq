import React, { useState, useEffect, useRef } from 'react';

// --- STAGE CONFIGURATION ---
const STAGES = {
  sources: { id: 'sources', icon: '🗄️', title: 'Data Sources', subtitle: 'Ingestion & Landing', color: '#0EA5E9', bg: '#0EA5E915' },
  etl: { id: 'etl', icon: '⚙️', title: 'ETL / ELT', subtitle: 'Processing & Orchestration', color: '#F97316', bg: '#F9731615' },
  dq: { id: 'dq', icon: '✅', title: 'Data Quality', subtitle: 'Validation & Gates', color: '#10B981', bg: '#10B98115' },
  mdm: { id: 'mdm', icon: '👑', title: 'MDM', subtitle: 'Golden Record Creation', color: '#F59E0B', bg: '#F59E0B15' },
  consumption: { id: 'consumption', icon: '📊', title: 'Consumption', subtitle: 'Value Delivery', color: '#8B5CF6', bg: '#8B5CF615' },
  reverse: { id: 'reverse', icon: '🔄', title: 'Reverse Sync', subtitle: 'Source System Update', color: '#F43F5E', bg: '#F43F5E15' }
};

const STAGE_KEYS = Object.keys(STAGES);

// --- ENTERPRISE CONTENT DATABASE ---
const CONTENT = {
  sources: {
    intro: "The genesis of the data lifecycle. Enterprise data arrives in varying formats, cadences, and quality levels. Modern architectures must decouple raw ingestion from downstream processing using scalable landing zones.",
    cards: [
      { id: 'src-1', title: 'Flat Files & Object Storage', subtitle: 'CSV, JSON, Parquet, Avro', type: 'deepdive', content: 'Legacy systems and third-party vendors often rely on file drops. Modern data lakes use columnar formats like Parquet for analytical efficiency and Avro for row-based schema evolution. Object storage (S3, ADLS) serves as the infinite, decoupled landing zone.', tools: ['AWS S3', 'Azure ADLS', 'MinIO'], pitfalls: ['Silent schema drift in CSVs', 'Encoding mismatch (UTF-8 vs Windows-1252)', 'The "Small File Problem" killing HDFS/S3 list performance'], bestPractices: ['Enforce data contracts on file arrival', 'Use partitioned folder structures (year/month/day)', 'Transition to Parquet/Iceberg for read performance'] },
      { id: 'src-2', title: 'APIs & Event Streams', subtitle: 'REST, GraphQL, Kafka', type: 'deepdive', content: 'Real-time and microservice architectures emit data continuously. Event streams provide a durable log of immutable facts. APIs allow targeted extraction but require strict handling of rate limits and pagination.', tools: ['Apache Kafka', 'Confluent', 'AWS Kinesis'], scenarios: ['Mobile app clickstream ingestion', 'Real-time fraud detection payload capturing'], pitfalls: ['Failing to handle API pagination loops', 'Unordered message consumption in Kafka'], bestPractices: ['Implement dead-letter queues (DLQ)', 'Use Schema Registry to prevent poison pills'] },
      { id: 'src-3', title: 'RDBMS & CDC', subtitle: 'PostgreSQL, Oracle, SQL Server', type: 'deepdive', content: 'Relational databases hold core operational state. Instead of expensive batch extracts, Change Data Capture (CDC) reads the database transaction log (WAL/binlog) to stream row-level changes (INSERT, UPDATE, DELETE) with minimal performance impact on the source.', tools: ['Debezium', 'Qlik Replicate', 'Fivetran'], alert: 'Do NOT use timestamp-based polling for critical RDBMS syncs. It cannot detect hard DELETEs and misses rapid intra-second updates.', bestPractices: ['Use log-based CDC for transactional systems', 'Map CDC events to append-only Delta/Iceberg tables'] },
      { id: 'src-4', title: 'Unstructured Data', subtitle: 'PDFs, Images, Audio', type: 'deepdive', content: 'Up to 80% of enterprise data is unstructured. Extracting value requires NLP, OCR, and embedding models to convert text/images into structured vectors or metadata tags for downstream consumption.', tools: ['AWS Textract', 'Pinecone', 'LangChain'], scenarios: ['KYC document parsing', 'Customer service call transcriptions'] },
      { id: 'src-5', title: 'Cloud Lakehouse', subtitle: 'Snowflake, Databricks, Delta Lake', type: 'deepdive', content: 'The convergence of Data Lakes (cheap storage, unstructured) and Data Warehouses (ACID, governance). Open table formats allow concurrent reads/writes, time travel, and schema evolution directly on cloud object storage.', tools: ['Databricks', 'Snowflake', 'Apache Iceberg'], bestPractices: ['Adopt the Medallion Architecture (Bronze/Silver/Gold)', 'Regularly run compaction/OPTIMIZE routines'] }
    ],
    ai: { title: 'AI in Data Sources', problem: 'Manual schema mapping and extracting value from dark (unstructured) data is unscalable.', approach: 'Computer vision for OCR; LLMs for schema inference and API payload parsing.', value: 'Reduces onboarding time for new data sources from weeks to hours.', technique: 'Transformer-based Named Entity Recognition (NER) on raw text.' },
    quiz: [
      { q: 'Which of the following CDC strategies captures DELETEs from a source RDBMS?', options: ['Timestamp-based polling', 'Full extract', 'Transaction log reading', 'Trigger-based audit tables'], answer: 2, exp: 'Log-based CDC (like Debezium) reads the WAL/binlog, capturing all events including DELETEs.' },
      { q: 'What is the primary advantage of Parquet over CSV for analytical workloads?', options: ['Human readability', 'Universal compatibility', 'Columnar storage enabling predicate pushdown', 'Smaller metadata overhead'], answer: 2, exp: 'Parquet is columnar, allowing analytics engines to read only required columns and skip blocks of data.' },
      { q: 'Apache Kafka guarantees message ordering within:', options: ['A topic', 'A broker', 'A partition', 'A consumer group'], answer: 2, exp: 'Kafka strictly guarantees order only within a specific partition.' },
      { q: 'Schema Registry in Kafka serves which purpose?', options: ['Store broker config', 'Enforce Avro/Protobuf schema at produce/consume time', 'Balance partitions', 'Store consumer offsets'], answer: 1, exp: 'It ensures producers and consumers agree on the data contract, preventing "poison pill" messages.' },
      { q: 'The "small file problem" in Delta Lake/Iceberg is addressed by:', options: ['Increasing partitions', 'OPTIMIZE / COMPACTION operations', 'Upgrading to Parquet v2', 'Larger Spark executors'], answer: 1, exp: 'OPTIMIZE bin-packs small files into larger, efficient files for better read performance.' }
    ],
    scenario: {
      title: 'FinTrust Bank — Multi-Source Data Ingestion Strategy',
      company: 'FinTrust Bank — $45B regional bank, 2.1M retail customers.',
      role: 'Lead Data Architect',
      problem: '14 disjointed source systems including Oracle, Salesforce, custom Java/MySQL, and a Fiserv mainframe with no API. No unified ingestion strategy exists.',
      tasks: [
        'Map each of the 14 systems to an ingestion pattern (batch / CDC / streaming / API / file).',
        'Identify PII sensitivity tiers across sources.',
        'Design the Bronze layer folder hierarchy and partitioning.',
        'Design the ingestion strategy for the API-less Fiserv mainframe.',
        'Configure Debezium CDC for the MySQL loan database.',
        'Define ingestion SLAs and monitoring requirements.'
      ],
      deliverables: 'Source-to-Bronze mapping, PII matrix, Bronze design spec.',
      hints: ['Mainframes usually require SFTP batch drops or specialized MQ gateways.', 'For MySQL Debezium, ensure binlog_format=ROW is enabled on the source.'],
      difficulty: 'Advanced'
    },
    diagram: {
      zones: [
        { id: 'z1', name: 'Operational Systems', color: 'teal', x: 2, y: 5, w: 25, h: 90 },
        { id: 'z2', name: 'Ingestion Layer', color: 'orange', x: 35, y: 5, w: 25, h: 90 },
        { id: 'z3', name: 'Landing Zone (Bronze)', color: 'blue', x: 70, y: 5, w: 25, h: 90 }
      ],
      nodes: [
        { id: 'n1', label: 'Oracle ERP', zone: 'z1', x: 5, y: 15, icon: '🗄️', tooltip: 'Core financials' },
        { id: 'n2', label: 'Kafka Stream', zone: 'z1', x: 5, y: 45, icon: '⚡', tooltip: 'Clickstream events' },
        { id: 'n3', label: 'SFTP Files', zone: 'z1', x: 5, y: 75, icon: '📄', tooltip: '3rd party data drops' },
        { id: 'n4', label: 'Debezium CDC', zone: 'z2', x: 38, y: 15, icon: '🔄', tooltip: 'Log-based capture' },
        { id: 'n5', label: 'Spark Stream', zone: 'z2', x: 38, y: 45, icon: '🌊', tooltip: 'Micro-batch ingest' },
        { id: 'n6', label: 'Airflow Batch', zone: 'z2', x: 38, y: 75, icon: '⏱️', tooltip: 'Scheduled file loads' },
        { id: 'n7', label: 'Raw CDC Log', zone: 'z3', x: 73, y: 15, icon: '🪣', tooltip: 'Immutable delta tables' },
        { id: 'n8', label: 'Raw Events', zone: 'z3', x: 73, y: 45, icon: '🪣', tooltip: 'JSON/Avro event dump' },
        { id: 'n9', label: 'Raw Files', zone: 'z3', x: 73, y: 75, icon: '🪣', tooltip: 'Unmodified source files' }
      ],
      edges: [
        { from: 'n1', to: 'n4' }, { from: 'n2', to: 'n5' }, { from: 'n3', to: 'n6' },
        { from: 'n4', to: 'n7' }, { from: 'n5', to: 'n8' }, { from: 'n6', to: 'n9' }
      ]
    }
  },
  etl: {
    intro: "Transforming raw bytes into business value. Modern architectures favor ELT (Extract, Load, Transform) where computation happens inside scalable cloud warehouses, orchestrated by code-driven DAGs.",
    cards: [
      { id: 'etl-1', title: 'ETL vs. ELT Architecture', subtitle: 'Pushdown Compute', type: 'deepdive', content: 'Legacy ETL relies on external transformation engines (Informatica, DataStage). ELT loads raw data into Snowflake/BigQuery first, utilizing their massive MPP compute to run transformations via SQL.', tools: ['dbt', 'Snowflake', 'BigQuery'], scenarios: ['Migrating legacy on-prem SSIS to cloud dbt models'], pitfalls: ['Using ELT for highly sensitive PII that shouldn\'t land in the warehouse raw'] },
      { id: 'etl-2', title: 'Medallion Architecture', subtitle: 'Bronze, Silver, Gold', type: 'deepdive', content: 'A logical data layout pattern. Bronze = raw, immutable history. Silver = cleansed, conformed, deduplicated. Gold = business-level aggregates, dimensional models, and feature stores ready for consumption.', tools: ['Databricks', 'Delta Lake'], bestPractices: ['Never mutate Bronze data', 'Enforce strict schema at the Silver layer'] },
      { id: 'etl-3', title: 'Pipeline Orchestration', subtitle: 'Airflow, Dagster, Prefect', type: 'deepdive', content: 'DAGs (Directed Acyclic Graphs) define task dependencies. Modern orchestration is moving from purely "task-centric" (run this script) to "asset-centric" (update this specific table).', tools: ['Apache Airflow', 'Dagster', 'Astronomer'], pitfalls: ['Creating monolithic DAGs with hundreds of tasks', 'Hardcoding dates instead of using execution context variables'] },
      { id: 'etl-4', title: 'Transformation Engineering', subtitle: 'SQL & Data Contracts', type: 'deepdive', content: 'Transformations should be version-controlled, tested, and idempotent. Tools like dbt bring software engineering principles (CI/CD, DRY macros, staging environments) to data analysts.', tools: ['dbt Core', 'SQLMesh'], bestPractices: ['Use incremental models for large tables', 'Write data tests for primary keys and not-null constraints'] },
      { id: 'etl-5', title: 'Observability & Lineage', subtitle: 'Data Downtime Prevention', type: 'deepdive', content: 'Understanding data flow and health. Lineage tracks column-level dependencies from source to dashboard. Observability uses anomaly detection to alert on volume drops or freshness delays before stakeholders notice.', tools: ['Monte Carlo', 'OpenLineage', 'DataHub'], alert: 'Without column-level lineage, deprecating a legacy source system becomes a dangerous guessing game.' }
    ],
    ai: { title: 'AI in Data Engineering', problem: 'Writing boilerplate SQL transformations and diagnosing pipeline failures is time-consuming.', approach: 'LLMs for code generation (Text-to-dbt); ML anomaly detection on pipeline metadata (execution times, row counts).', value: 'Pipeline self-healing and rapid prototype development.', technique: 'Vectorizing DAG execution logs to predict failure patterns.' },
    quiz: [
      { q: 'In ELT architecture, transformations happen:', options: ['In an external compute engine', 'Inside the data warehouse/lakehouse', 'At the source system', 'In the Kafka consumer'], answer: 1, exp: 'ELT loads raw data first, then uses the warehouse\'s MPP engine to Transform.' },
      { q: 'dbt\'s is_incremental() macro enables:', options: ['Full table refresh', 'Schema evolution', 'Processing only new/changed records', 'Automatic partitioning'], answer: 2, exp: 'It filters the source data to only process rows newer than the target table\'s max timestamp.' },
      { q: 'Which orchestration tool uses an "asset-centric" paradigm instead of task-centric DAGs?', options: ['Apache Airflow', 'Prefect', 'Dagster', 'AWS Step Functions'], answer: 2, exp: 'Dagster focuses on the data assets being produced rather than just the tasks being executed.' },
      { q: 'Exactly-once semantics in Kafka streaming requires:', options: ['Manual offset commits', 'Producer idempotence + transactional APIs', 'Increasing replication factor', 'Consumer group rebalancing'], answer: 1, exp: 'It requires transactional APIs to commit offsets and output data atomically.' },
      { q: 'OpenLineage is best described as:', options: ['A data catalog product', 'An open standard for emitting data lineage events', 'A dbt plugin', 'A Kafka schema format'], answer: 1, exp: 'It is an open framework for collection and analysis of data lineage.' }
    ],
    scenario: {
      title: 'RetailMax — Medallion Architecture Build-Out',
      company: 'RetailMax — 800-store retailer migrating from legacy ETL.',
      role: 'Senior Data Engineer',
      problem: 'Informatica jobs run 8 hours. Spaghetti logic. No data tests. Moving to Databricks + dbt + Airflow.',
      tasks: [
        'Design Bronze/Silver/Gold layer structures for the Customer domain.',
        'Write dbt macro logic for legacy address normalization.',
        'Design Airflow DAG with SLAs and alerts.',
        'Optimize long-running Silver Databricks jobs (partitioning/Z-ORDER).',
        'Write dbt incremental model logic for Gold tables.',
        'Define observability metrics and runbooks.'
      ],
      deliverables: 'Medallion design, dbt macros, Airflow DAG, Optimization plan.',
      hints: ['Use Databricks Liquid Clustering instead of strict partitioning for better performance on high-cardinality queries.'],
      difficulty: 'Expert'
    },
    diagram: {
      zones: [
        { id: 'z1', name: 'Bronze Layer (Raw)', color: 'teal', x: 2, y: 15, w: 20, h: 80 },
        { id: 'z2', name: 'Silver Layer (Clean)', color: 'orange', x: 28, y: 15, w: 20, h: 80 },
        { id: 'z3', name: 'Gold Layer (Agg)', color: 'amber', x: 54, y: 15, w: 20, h: 80 },
        { id: 'z4', name: 'Orchestration', color: 'blue', x: 78, y: 15, w: 20, h: 80 }
      ],
      nodes: [
        { id: 'n1', label: 'Raw JSON', zone: 'z1', x: 4, y: 25, icon: '📄', tooltip: 'Immutable history' },
        { id: 'n2', label: 'Raw CSV', zone: 'z1', x: 4, y: 65, icon: '📄', tooltip: 'Untyped data' },
        { id: 'n3', label: 'Spark Cleansing', zone: 'z2', x: 30, y: 25, icon: '✨', tooltip: 'Type casting, deduplication' },
        { id: 'n4', label: 'Silver Delta', zone: 'z2', x: 30, y: 65, icon: '🪣', tooltip: 'Conformed schema' },
        { id: 'n5', label: 'dbt Models', zone: 'z3', x: 56, y: 25, icon: '🛠️', tooltip: 'Business logic & joins' },
        { id: 'n6', label: 'Gold Agg', zone: 'z3', x: 56, y: 65, icon: '🌟', tooltip: 'Analytics-ready tables' },
        { id: 'n7', label: 'Airflow DAG', zone: 'z4', x: 80, y: 45, icon: '🕸️', tooltip: 'Dependency management' }
      ],
      edges: [
        { from: 'n1', to: 'n3' }, { from: 'n2', to: 'n3' }, { from: 'n3', to: 'n4' },
        { from: 'n4', to: 'n5' }, { from: 'n5', to: 'n6' },
        { from: 'n7', to: 'n3', label: 'Triggers' }, { from: 'n7', to: 'n5', label: 'Triggers' }
      ]
    }
  },
  dq: {
    intro: "Data is a liability if it cannot be trusted. Enterprise Data Quality establishes automated gates to measure, route, and remediate data based on strict business dimensions before it infects downstream systems.",
    cards: [
      { id: 'dq-1', title: 'The 6 DQ Dimensions', subtitle: 'Measurement Framework', type: 'deepdive', content: 'Accuracy (reflects reality), Completeness (missing values), Consistency (matches across systems), Timeliness (available when needed), Uniqueness (no duplicates), Validity (conforms to formats).', tools: ['DAMA DMBOK Framework'], pitfalls: ['Measuring technical validity (e.g., string length) but ignoring business accuracy (e.g., fake phone numbers)'] },
      { id: 'dq-2', title: 'DQ Rule Engines', subtitle: 'Automated Assertions', type: 'deepdive', content: 'Executable contracts that test data payloads. Rules check column constraints, distributional anomalies, and cross-table references. Runs natively in Spark/SQL.', tools: ['Great Expectations', 'Deequ', 'Soda.io'], scenarios: ['Validating daily batch loads against historical volume averages'], bestPractices: ['Version control DQ rules as code', 'Map every technical rule to a business glossary term'] },
      { id: 'dq-3', title: 'Composite Scoring & Profiling', subtitle: 'Data Health Metrics', type: 'deepdive', content: 'Individual rule results aggregate into dimensional scores, which roll up to a record-level or dataset-level composite score (0-100). This provides executive visibility into data health trends.', tools: ['Collibra', 'Atlan'], bestPractices: ['Weight critical fields higher than optional fields in scoring'] },
      { id: 'dq-4', title: 'The DQ Architecture Gate', subtitle: 'Routing Logic', type: 'deepdive', content: 'Data flowing into MDM/Warehouses must pass a gate. High score = Auto-Promote. Medium score = Steward Queue (human review). Low score = Quarantine (rejected). Critical Error = Pipeline Halt.', alert: 'Never allow sub-threshold data into the Master Data Hub. It creates the "MDM Death Spiral" where users lose trust.', bestPractices: ['Send quarantine alerts back to the original source system owners'] },
      { id: 'dq-5', title: 'Remediation & Feedback Loops', subtitle: 'Fixing Root Causes', type: 'deepdive', content: 'Cleaning data downstream is a band-aid. True DQ requires a feedback loop: identifying the source system workflow that caused the error and changing the application UI to prevent it.', tools: ['Jira (for DQ issues)'], pitfalls: ['Stewardship teams manually fixing the same errors every month without addressing the source'] }
    ],
    ai: { title: 'AI in Data Quality', problem: 'Manually defining thousands of static DQ rules is rigid and unmaintainable.', approach: 'ML-based anomaly detection on data distributions (unsupervised learning). LLMs generating rules from plain-text business policies.', value: 'Detects "unknown unknowns" (e.g., sudden shift in geographic distribution) without explicit rules.', technique: 'Isolation Forests for multidimensional outlier detection.' },
    quiz: [
      { q: 'Which DQ dimension asks "does the data correctly reflect the real-world entity it represents?"', options: ['Completeness', 'Timeliness', 'Accuracy', 'Uniqueness'], answer: 2, exp: 'Accuracy ensures the data matches reality (e.g., a real vs fake address).' },
      { q: 'A record\'s email field contains "john@company" — which dimension fails?', options: ['Completeness', 'Validity', 'Consistency', 'Timeliness'], answer: 1, exp: 'Validity ensures data conforms to a defined format or standard (like standard email regex).' },
      { q: 'Great Expectations\' "Checkpoint" concept refers to:', options: ['A backup of results', 'A validation job that runs expectations and triggers actions', 'A data snapshot', 'A Spark RDD checkpoint'], answer: 1, exp: 'Checkpoints bundle batches of data with Expectation Suites and define actions to take on success/failure.' },
      { q: 'A DQ composite score of 58/100 should generally trigger:', options: ['Auto-promotion', 'Promotion with warning', 'Steward review', 'Quarantine and alert'], answer: 3, exp: 'Scores below minimum operational thresholds (typically 70-80) must be quarantined to prevent downstream pollution.' },
      { q: 'The "feedback loop" in DQ architecture refers to:', options: ['Rerunning pipelines', 'Sending quarantine stats back to source owners to fix root causes', 'Re-scoring records', 'Alerting BI users'], answer: 1, exp: 'Fixing data at the source is the only sustainable DQ strategy.' }
    ],
    scenario: {
      title: 'MedCore Health — Patient Data Quality Framework',
      company: 'MedCore Health — 47 hospitals, preparing for Epic EHR migration.',
      role: 'Chief Data Quality Officer',
      problem: 'Current patient master has 12.3% duplicate rate. Epic migration requires >=99% completeness and <=0.5% duplicates. 6 months remaining.',
      tasks: [
        'Define the DQ framework prioritizing Patient domains.',
        'Design the composite scoring model with weights.',
        'Write Great Expectations logic for disparate address formats.',
        'Design stewardship workflows and SLAs.',
        'Automate DOB remediation (e.g., default 1900/9999 dates).',
        'Establish Day Zero migration gate criteria.'
      ],
      deliverables: 'Framework doc, Scoring model, GE rules, Stewardship workflow, Gate criteria.',
      hints: ['For DOB defaults like "01-01-1900", write a validity rule that checks if age > 110, flagging for steward review.'],
      difficulty: 'Expert'
    },
    diagram: {
      zones: [
        { id: 'z1', name: 'Rule Engine', color: 'teal', x: 2, y: 15, w: 20, h: 80 },
        { id: 'z2', name: 'Scoring Engine', color: 'emerald', x: 28, y: 15, w: 20, h: 80 },
        { id: 'z3', name: 'Routing Logic', color: 'orange', x: 54, y: 15, w: 20, h: 80 },
        { id: 'z4', name: 'Endpoints', color: 'amber', x: 78, y: 15, w: 20, h: 80 }
      ],
      nodes: [
        { id: 'n1', label: 'Raw Payload', zone: 'z1', x: 4, y: 45, icon: '📦', tooltip: 'Incoming data row' },
        { id: 'n2', label: 'Run Assertions', zone: 'z1', x: 4, y: 75, icon: '⚖️', tooltip: 'Execute GE rules' },
        { id: 'n3', label: 'Dim. Scores', zone: 'z2', x: 30, y: 25, icon: '📊', tooltip: 'Aggregate by dimension' },
        { id: 'n4', label: 'Composite Score', zone: 'z2', x: 30, y: 75, icon: '💯', tooltip: 'Weighted final score' },
        { id: 'n5', label: 'Check Threshold', zone: 'z3', x: 56, y: 45, icon: '🔀', tooltip: 'Gate logic' },
        { id: 'n6', label: 'MDM Ingest (>80)', zone: 'z4', x: 80, y: 20, icon: '✅', tooltip: 'Auto-promote' },
        { id: 'n7', label: 'Steward (60-79)', zone: 'z4', x: 80, y: 50, icon: '🧑‍💻', tooltip: 'Human review queue' },
        { id: 'n8', label: 'Quarantine (<60)', zone: 'z4', x: 80, y: 80, icon: '🚫', tooltip: 'Reject and alert source' }
      ],
      edges: [
        { from: 'n1', to: 'n2' }, { from: 'n2', to: 'n3' }, { from: 'n3', to: 'n4' },
        { from: 'n4', to: 'n5' }, { from: 'n5', to: 'n6' }, { from: 'n5', to: 'n7' }, { from: 'n5', to: 'n8' }
      ]
    }
  },
  mdm: {
    intro: "Master Data Management is the crucible where fragmented data becomes the 'Golden Record'. It resolves identities across systems to create a single, trusted source of truth for core enterprise entities.",
    cards: [
      { id: 'mdm-1', title: 'The Golden Record', subtitle: 'Single Source of Truth', type: 'deepdive', content: 'When 5 systems have 5 different addresses for "Acme Corp", MDM consolidates them. The Golden Record is the best, most accurate representation of an entity, enriched with cross-reference IDs mapping back to original sources.', tools: ['Informatica MDM', 'Reltio', 'Semarchy'], scenarios: ['Consolidating B2B customers across SAP and Salesforce'] },
      { id: 'mdm-2', title: 'Matching & Resolution', subtitle: 'Finding the Duplicates', type: 'deepdive', content: 'Deterministic matching uses exact keys (SSN, Email). Probabilistic matching uses statistical models (Fellegi-Sunter) and string distance (Levenshtein, Jaro-Winkler) to link "Jon Doe" and "Johnathan Doe".', tools: ['Seneca', 'Tamr'], bestPractices: ['Implement blocking/binning to reduce O(N²) comparison overhead', 'Tune match weights based on data profiling'] },
      { id: 'mdm-3', title: 'Survivorship Rules', subtitle: 'Who Wins?', type: 'deepdive', content: 'Once records are matched, survivorship determines which system\'s value populates the Golden Record. Rules can be source-system based (SAP wins billing address), recency-based (latest update wins), or frequency-based (most common value wins).', alert: 'Conflicting survivorship rules cause flip-flopping Golden Records, severely damaging downstream trust.', bestPractices: ['Establish data ownership matrix before writing rules'] },
      { id: 'mdm-4', title: 'MDM Architecture Patterns', subtitle: 'Registry to Centralized', type: 'deepdive', content: 'Registry: MDM just holds IDs linking source systems. Consolidation: MDM creates a Golden Record for reporting, but sources still run operations. Coexistence: Golden records sync back to some sources. Centralized: MDM is the operational system of record (rare).', pitfalls: ['Attempting a Centralized architecture on day one'] },
      { id: 'mdm-5', title: 'Graph & Hierarchies', subtitle: 'Relationships Matter', type: 'deepdive', content: 'Entities don\'t exist in a vacuum. MDM manages complex hierarchies: Corporate rollups (Parent -> Subsidiary -> Branch) or Product taxonomies. Graph databases excel at traversing these relationships.', tools: ['Neo4j', 'TigerGraph'], scenarios: ['Calculating total risk exposure across all subsidiaries of a holding company'] }
    ],
    ai: { title: 'AI in Master Data Management', problem: 'Rule-based matching engines struggle with complex, multi-language variations and typos.', approach: 'Using vector embeddings to identify semantic similarity between entity records. Graph neural networks for relationship inference.', value: 'Dramatically reduces false negatives in matching; accelerates stewardship via AI confidence scores.', technique: 'Transformer-based Entity Resolution.' },
    quiz: [
      { q: 'The "survivorship" process in MDM determines:', options: ['Which sources contribute to MDM', 'Which system\'s attribute value becomes the golden record', 'Retention periods', 'DQ thresholds'], answer: 1, exp: 'Survivorship is the logic of assembling the "best of breed" attributes from matched records.' },
      { q: 'A "false positive" match in MDM entity resolution means:', options: ['Two different entities incorrectly merged', 'Same entity correctly identified', 'Record failing DQ gate', 'A system crash'], answer: 0, exp: 'False positive = over-merging. It is highly destructive as it commingles data from distinct entities.' },
      { q: 'The MDM pattern where MDM is the system of record and all sources read/write to it is:', options: ['Registry', 'Consolidation', 'Centralized', 'Coexistence'], answer: 2, exp: 'Centralized MDM is the ultimate (but hardest to achieve) state where applications directly author master data in the hub.' },
      { q: 'Probabilistic matching commonly uses which statistical model?', options: ['K-means clustering', 'Fellegi-Sunter model', 'Random forest', 'Naive Bayes'], answer: 1, exp: 'The Fellegi-Sunter model calculates statistical weights for field agreement/disagreement to determine a match probability.' },
      { q: 'In MDM, "blocking" is used to:', options: ['Prevent dirty records entering', 'Reduce O(N²) comparison problem', 'Block sources from writing', 'Prevent concurrent updates'], answer: 1, exp: 'Blocking groups similar records (e.g., same ZIP code and first initial) to avoid comparing every record against every other record.' }
    ],
    scenario: {
      title: 'GlobalChem — Customer MDM Greenfield',
      company: 'GlobalChem — $12B chemicals, 140k B2B customers, 9 source systems.',
      role: 'MDM Program Lead',
      problem: 'Same B2B company exists in 9 systems with different IDs. Sales blind spots. Double billing.',
      tasks: [
        'Design deterministic and probabilistic matching strategy.',
        'Model the B2B entity hierarchy (Holding -> Subsidiary -> Site).',
        'Select and justify an MDM architecture pattern.',
        'Define survivorship logic for 5 core fields.',
        'Design DQ gate thresholds.',
        'Model dual-role entities (Customer + Distributor).'
      ],
      deliverables: 'Matching spec, Hierarchy model, ADR (Arch Decision Record), Survivorship matrix.',
      hints: ['For B2B, standardizing legal entity suffixes (LLC, Inc, GmbH) is a critical pre-matching step.'],
      difficulty: 'Expert'
    },
    diagram: {
      zones: [
        { id: 'z1', name: 'Source Systems', color: 'teal', x: 2, y: 15, w: 18, h: 80 },
        { id: 'z2', name: 'Match Engine', color: 'emerald', x: 24, y: 15, w: 24, h: 80 },
        { id: 'z3', name: 'Survivorship & Hub', color: 'amber', x: 52, y: 15, w: 24, h: 80 },
        { id: 'z4', name: 'Distribution', color: 'violet', x: 80, y: 15, w: 18, h: 80 }
      ],
      nodes: [
        { id: 'n1', label: 'Salesforce (CRM)', zone: 'z1', x: 4, y: 25, icon: '☁️', tooltip: 'Customer frontend' },
        { id: 'n2', label: 'SAP (ERP)', zone: 'z1', x: 4, y: 65, icon: '🏭', tooltip: 'Billing & Logistics' },
        { id: 'n3', label: 'Blocking', zone: 'z2', x: 26, y: 45, icon: '🧱', tooltip: 'Pre-grouping candidates' },
        { id: 'n4', label: 'Scoring', zone: 'z2', x: 38, y: 45, icon: '💯', tooltip: 'Fellegi-Sunter prob. match' },
        { id: 'n5', label: 'Rules Engine', zone: 'z3', x: 54, y: 45, icon: '⚖️', tooltip: 'Apply survivorship rules' },
        { id: 'n6', label: 'Golden Record', zone: 'z3', x: 66, y: 45, icon: '👑', tooltip: 'Trusted unified entity' },
        { id: 'n7', label: 'MDM API', zone: 'z4', x: 82, y: 45, icon: '🔌', tooltip: 'Serve to downstream' }
      ],
      edges: [
        { from: 'n1', to: 'n3' }, { from: 'n2', to: 'n3' }, { from: 'n3', to: 'n4' },
        { from: 'n4', to: 'n5' }, { from: 'n5', to: 'n6' }, { from: 'n6', to: 'n7' }
      ]
    }
  },
  consumption: {
    intro: "Data has no intrinsic value until it is consumed to drive decisions or automate actions. The consumption layer standardizes access via semantic models, feature stores, and data products.",
    cards: [
      { id: 'con-1', title: 'The Semantic Layer', subtitle: 'Metrics as Code', type: 'deepdive', content: 'Decouples business logic from physical tables. It ensures that "Active Customer" means the same thing in Tableau, PowerBI, and custom APIs. Enables governed self-service.', tools: ['Cube', 'dbt Semantic Layer', 'LookML'], pitfalls: ['Re-implementing complex joins in BI tools instead of the semantic layer'] },
      { id: 'con-2', title: 'Data Mesh & Products', subtitle: 'Decentralized Ownership', type: 'deepdive', content: 'A socio-technical shift treating data as a product. Domains own their data, expose it via strict Data Contracts, and ensure SLAs. Consumers discover products via a centralized catalog.', tools: ['DataHub', 'Atlan'], bestPractices: ['Define schemas, quality SLAs, and deprecation policies in data contracts'] },
      { id: 'con-3', title: 'ML Feature Stores', subtitle: 'Training & Inference', type: 'deepdive', content: 'Machine learning requires consistent features across training (historical batch) and inference (real-time). Feature stores manage this lifecycle, ensuring "point-in-time correctness" to prevent data leakage.', tools: ['Feast', 'Tecton', 'Hopsworks'], scenarios: ['Serving real-time fraud risk scores to a checkout application'] },
      { id: 'con-4', title: 'Regulatory & Compliance Sharing', subtitle: 'BCBS 239 / GDPR', type: 'deepdive', content: 'Consumption isn\'t just internal. Regulators demand complete lineage from report figures back to raw sources. External data sharing using clean rooms prevents PII exposure while enabling cross-company analytics.', tools: ['Snowflake Secure Sharing', 'AWS Clean Rooms'], alert: 'Failing a regulatory lineage audit can result in massive fines and capital requirements.' },
      { id: 'con-5', title: 'Reverse ETL (Operational Analytics)', subtitle: 'Warehouse to CRM', type: 'deepdive', content: 'Moving analytical insights (e.g., "Likelihood to Churn" score) from the warehouse into operational tools (Salesforce, Marketo) so business users can take immediate action.', tools: ['Hightouch', 'Census', 'Rudderstack'] }
    ],
    ai: { title: 'AI in Data Consumption', problem: 'Business users struggle to write SQL; dashboards are often static and non-prescriptive.', approach: 'Text-to-SQL LLMs on top of the Semantic Layer. Automated insight generation.', value: 'Democratizes data access. Alerts users to metric anomalies without requiring dashboard checks.', technique: 'RAG (Retrieval-Augmented Generation) constrained by Semantic Layer definitions.' },
    quiz: [
      { q: 'The "semantic layer" in BI architecture serves which primary purpose?', options: ['Storing golden records', 'Providing consistent KPI definitions and access control', 'Running transformations', 'Caching records'], answer: 1, exp: 'It translates raw database tables into governed business concepts (metrics, dimensions) accessible by any tool.' },
      { q: 'Reverse ETL refers to:', options: ['Writing golden records back', 'Moving analytical warehouse data to operational tools', 'Reading CDC events', 'Rolling back pipelines'], answer: 1, exp: 'Reverse ETL syncs warehouse data (like calculated scores/segments) directly into SaaS apps like Salesforce.' },
      { q: '"Point-in-time correctness" in ML feature stores means:', options: ['Features are up-to-date', 'Historical training data uses values as they were at observation time', 'Inference runs on schedule', 'Features expire'], answer: 1, exp: 'It prevents "future leakage" by ensuring a model trained on past data doesn\'t accidentally use future feature values.' },
      { q: 'A data contract in data mesh specifies:', options: ['Vendor legal agreements', 'SLA, schema, quality guarantees between producer/consumer', 'Cloud cost allocation', 'Backup schedules'], answer: 1, exp: 'Data contracts formalize the interface and expectations between domain owners and downstream data consumers.' },
      { q: 'Which regulation requires lineage traceable from risk reports to source systems?', options: ['GDPR', 'CCPA', 'BCBS 239', 'SOX'], answer: 2, exp: 'BCBS 239 enforces strict risk data aggregation and reporting capabilities for global banks, mandating full lineage.' }
    ],
    scenario: {
      title: 'Telecom Nordic — Golden Record Value Delivery',
      company: 'Telecom Nordic — 8.2M subscribers, newly minted 6.1M golden records.',
      role: 'Head of Data Products',
      problem: 'MDM is live but unadopted. ML team uses dirty CRM data. Data Mesh initiative stalled. Regulators demanding lineage.',
      tasks: [
        'Design semantic layer on top of Golden Records.',
        'Plan ML model retraining strategy handling deduplicated historical labels.',
        'Draft a Data Contract for "Customer 360 v2".',
        'Design Finance reconciliation report (Billing vs CRM revenue).',
        'Map end-to-end lineage for regulatory metric.',
        'Design Reverse ETL pipeline to Salesforce.'
      ],
      deliverables: 'Semantic design, ML plan, Data Contract, Rec Report, Lineage map.',
      hints: ['When retraining ML models after MDM, previous "duplicate" instances must be collapsed carefully to avoid skewing historical event frequencies.'],
      difficulty: 'Expert'
    },
    diagram: {
      zones: [
        { id: 'z1', name: 'Golden Data Storage', color: 'amber', x: 2, y: 15, w: 20, h: 80 },
        { id: 'z2', name: 'Semantic Layer', color: 'teal', x: 28, y: 15, w: 20, h: 80 },
        { id: 'z3', name: 'Consumption Tools', color: 'violet', x: 54, y: 15, w: 20, h: 80 },
        { id: 'z4', name: 'Activation', color: 'rose', x: 78, y: 15, w: 20, h: 80 }
      ],
      nodes: [
        { id: 'n1', label: 'Golden Records', zone: 'z1', x: 4, y: 45, icon: '👑', tooltip: 'Trusted source' },
        { id: 'n2', label: 'Metrics Model', zone: 'z2', x: 30, y: 25, icon: '📐', tooltip: 'Defines logic' },
        { id: 'n3', label: 'Access Control', zone: 'z2', x: 30, y: 65, icon: '🔐', tooltip: 'Row/column security' },
        { id: 'n4', label: 'BI Dashboard', zone: 'z3', x: 56, y: 25, icon: '📊', tooltip: 'Tableau / PowerBI' },
        { id: 'n5', label: 'ML Feature Store', zone: 'z3', x: 56, y: 65, icon: '🤖', tooltip: 'Model serving' },
        { id: 'n6', label: 'Reverse ETL', zone: 'z4', x: 80, y: 45, icon: '🔄', tooltip: 'Syncing to SaaS' }
      ],
      edges: [
        { from: 'n1', to: 'n2' }, { from: 'n1', to: 'n3' }, 
        { from: 'n2', to: 'n4' }, { from: 'n3', to: 'n4' },
        { from: 'n3', to: 'n5' }, { from: 'n4', to: 'n6' }
      ]
    }
  },
  reverse: {
    intro: "Closing the loop. After MDM creates a pristine Golden Record, those corrected attributes must flow BACK to the originating operational systems, ensuring the entire enterprise operates on trusted data.",
    cards: [
      { id: 'rev-1', title: 'What is Reverse Integration?', subtitle: 'The Write-Back Loop', type: 'deepdive', content: 'Not to be confused with Reverse ETL (which moves analytics to operational apps). Reverse Integration specifically pushes MDM Golden Record corrections (standardized addresses, deduplicated IDs, resolved names) back to the contributing source systems (CRM, ERP) to replace dirty data.', tools: ['Custom APIs', 'MDM Native Sync'], scenarios: ['Updating an incorrect billing address in SAP after MDM validates it against USPS standards'] },
      { id: 'rev-2', title: 'Field-Level Ownership Matrix', subtitle: 'Who Owns What?', type: 'deepdive', content: 'Source systems do not accept blanket overwrites. A rigorous matrix defines ownership. MDM owns canonical attributes (Name, Standardized Address, Golden ID). Source systems own operational attributes (Order Status, Last Login). Reverse Sync only targets MDM-owned fields.', bestPractices: ['Maintain the ownership matrix natively within your Data Catalog'] },
      { id: 'rev-3', title: 'Conflict Resolution', subtitle: 'Three-Way Merge', type: 'deepdive', content: 'What if a sales rep updates the CRM address while the MDM sync is processing? A three-way merge compares: 1) Current Golden Record, 2) Current Source System value, 3) Source System value at time of MDM ingest. Discrepancies require escalation to human stewards or last-write-wins logic.', alert: 'Blind full-syncs will overwrite legitimate operational updates made by humans. Always use Delta syncs.' },
      { id: 'rev-4', title: 'Consent & GDPR Compliance', subtitle: 'Right to Rectification', type: 'deepdive', content: 'GDPR Article 16 grants the Right to Rectification. When a customer corrects their data, Reverse Sync ensures that correction propagates across all disconnected legacy systems automatically, generating the required audit trail for regulatory compliance.', tools: ['OneTrust', 'BigID'], bestPractices: ['Log every reverse sync operation immutably for audit evidence'] },
      { id: 'rev-5', title: 'Source System Readiness', subtitle: 'API vs. Staging tables', type: 'deepdive', content: 'Many legacy systems lack robust APIs for direct inbound writes. The safest pattern is writing to an "MDM_PROPOSED_UPDATES" staging table within the source system\'s database. The source application then runs a native batch job to safely ingest the proposed changes.', pitfalls: ['Directly updating source application database tables via SQL (bypassing application logic/triggers)'] },
      { id: 'rev-6', title: 'Reconciliation & Monitoring', subtitle: 'Drift Detection', type: 'deepdive', content: 'After syncing, you must verify success. Reconciliation reports compare Golden Records to source system states 24 hours post-sync. "Drift Detection" uses ML to identify source systems that rapidly regress back to dirty data due to flawed UI validations.', tools: ['Datadog', 'Custom Airflow Sensors'] }
    ],
    ai: { title: 'AI in Reverse Sync', problem: 'Conflict resolution during write-backs often requires tedious manual steward review.', approach: 'ML classification of conflicts; Predictive identification of systems likely to reject syncs.', value: 'Automates 80% of write-back conflict decisions safely.', technique: 'Decision trees trained on historical steward resolution logs.' },
    quiz: [
      { q: 'Reverse integration in MDM context means:', options: ['Running ETL in reverse', 'Flowing MDM attributes back to contributing sources', 'Reversing CDC events', 'Rolling back merges'], answer: 1, exp: 'It closes the loop by pushing standardized master data back to the operational systems.' },
      { q: 'In field-level ownership, which fields should MDM "win" over source systems?', options: ['Operational status', 'System timestamps', 'Mastered attributes like canonical name and validated address', 'Internal application codes'], answer: 2, exp: 'MDM is the system of record for mastered core entity attributes, while sources own operational state.' },
      { q: 'A "three-way merge" in reverse sync conflict resolution compares:', options: ['Three source systems', 'Golden record, current source value, and source value at ingest time', 'MDM, staging, and target', 'CRM, ERP, Support'], answer: 1, exp: 'This detects if the source system was updated independently between the time MDM extracted the data and attempted to write it back.' },
      { q: 'Which GDPR article makes reverse sync relevant for correcting inaccurate personal data?', options: ['Article 5', 'Article 13', 'Article 16 — Right to rectification', 'Article 20'], answer: 2, exp: 'Article 16 requires controllers to rectify inaccurate personal data across their systems without undue delay.' },
      { q: 'Delta sync in reverse integration is preferred over full sync because:', options: ['It requires more API credentials', 'It only pushes changed fields, preventing overwrites of operational updates', 'Full sync cannot handle JSON', 'It works without auth'], answer: 1, exp: 'Delta sync minimizes risk and API load by only updating precisely what has changed in the mastered fields.' }
    ],
    scenario: {
      title: 'InsureAll — Closing the Loop',
      company: 'InsureAll — P&C insurer, 5.4M policyholders. 4.1M golden records.',
      role: 'Data Integration Architect',
      problem: 'MDM has clean data, but source systems (Guidewire, Salesforce, legacy claims) still hold dirty data. Billing goes to wrong addresses. GDPR rectification fails.',
      tasks: [
        'Design field ownership matrix across 5 systems.',
        'Design staged reverse sync for Guidewire (highly sensitive).',
        'Design conflict resolution for simultaneous Salesforce updates.',
        'Design end-to-end GDPR Article 16 workflow & audit.',
        'Build reconciliation SLA monitoring framework.',
        'Design reverse sync channel for API-less legacy claims platform.'
      ],
      deliverables: 'Ownership matrix, Staged sync design, Conflict spec, GDPR workflow, Rec monitoring plan.',
      hints: ['For legacy mainframe claims platforms, SFTP batch file drops ingested by a native COBOL routine is often the only safe write-path.'],
      difficulty: 'Expert'
    },
    diagram: {
      zones: [
        { id: 'z1', name: 'MDM Zone', color: 'amber', x: 2, y: 15, w: 20, h: 80 },
        { id: 'z2', name: 'Reverse ETL Engine', color: 'rose', x: 28, y: 15, w: 20, h: 80 },
        { id: 'z3', name: 'Source Systems', color: 'teal', x: 54, y: 15, w: 20, h: 80 },
        { id: 'z4', name: 'Audit & Compliance', color: 'indigo', x: 78, y: 15, w: 20, h: 80 }
      ],
      nodes: [
        { id: 'n1', label: 'Golden Record', zone: 'z1', x: 4, y: 25, icon: '👑', tooltip: 'Updated attributes' },
        { id: 'n2', label: 'Change Event', zone: 'z1', x: 4, y: 65, icon: '🔔', tooltip: 'Delta trigger' },
        { id: 'n3', label: 'Conflict Engine', zone: 'z2', x: 30, y: 25, icon: '⚔️', tooltip: '3-way merge logic' },
        { id: 'n4', label: 'Write Queue', zone: 'z2', x: 30, y: 65, icon: '📨', tooltip: 'Rate-limited push' },
        { id: 'n5', label: 'CRM API', zone: 'z3', x: 56, y: 25, icon: '☁️', tooltip: 'Direct API PATCH' },
        { id: 'n6', label: 'ERP Staging DB', zone: 'z3', x: 56, y: 65, icon: '🗄️', tooltip: 'Safe DB staging' },
        { id: 'n7', label: 'Audit Log', zone: 'z4', x: 80, y: 45, icon: '📜', tooltip: 'Immutable compliance trail' }
      ],
      edges: [
        { from: 'n1', to: 'n3' }, { from: 'n2', to: 'n3' }, 
        { from: 'n3', to: 'n4' }, { from: 'n4', to: 'n5' }, { from: 'n4', to: 'n6' },
        { from: 'n5', to: 'n7' }, { from: 'n6', to: 'n7' },
        { from: 'n3', to: 'n7', label: 'Log conflicts' }
      ]
    }
  }
};

// --- COMPONENTS ---

const NeuralBg = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationFrameId;
    let particles = [];
    const NUM_PARTICLES = 60;
    const MAX_DIST = 150;

    const resize = () => {
      canvas.width = canvas.parentElement.clientWidth;
      canvas.height = canvas.parentElement.clientHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    // Initialize particles
    for (let i = 0; i < NUM_PARTICLES; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = 'rgba(14, 165, 233, 0.5)';
      ctx.lineWidth = 0.5;

      // Update and draw particles
      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;

        // Bounce off edges
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fill();

        // Connect near particles
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < MAX_DIST) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(139, 92, 246, ${1 - dist / MAX_DIST})`;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }} />;
};

const ArchDiagram = ({ diagram, color }) => {
  const [hoverNodeId, setHoverNodeId] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);

  // Constants for perfect rendering scale
  const SCALE = 14;
  const NODE_W = 11 * SCALE; // 154px width
  const NODE_H = 8 * SCALE;  // 112px height
  
  // Smart dynamic edge routing to prevent tangles
  const renderEdges = () => {
    return diagram.edges.map((edge, idx) => {
      const fromNode = diagram.nodes.find(n => n.id === edge.from);
      const toNode = diagram.nodes.find(n => n.id === edge.to);
      if (!fromNode || !toNode) return null;

      const fx = fromNode.x * SCALE;
      const fy = fromNode.y * SCALE;
      const tx = toNode.x * SCALE;
      const ty = toNode.y * SCALE;

      let x1, y1, x2, y2, cp1X, cp1Y, cp2X, cp2Y;
      const offset = 14; // Arrowhead clearance

      // Route mapping based on relative positioning
      if (fx + NODE_W < tx) {
        // Normal Left to Right flow
        x1 = fx + NODE_W; y1 = fy + NODE_H / 2;
        x2 = tx - offset; y2 = ty + NODE_H / 2;
        cp1X = x1 + (x2 - x1) / 2; cp1Y = y1;
        cp2X = x1 + (x2 - x1) / 2; cp2Y = y2;
      } else if (fx > tx + NODE_W) {
        // Reverse Right to Left flow
        x1 = fx; y1 = fy + NODE_H / 2;
        x2 = tx + NODE_W + offset; y2 = ty + NODE_H / 2;
        cp1X = x1 - (x1 - x2) / 2; cp1Y = y1;
        cp2X = x1 - (x1 - x2) / 2; cp2Y = y2;
      } else if (fy + NODE_H < ty) {
        // Top to Bottom flow
        x1 = fx + NODE_W / 2; y1 = fy + NODE_H;
        x2 = tx + NODE_W / 2; y2 = ty - offset;
        cp1X = x1; cp1Y = y1 + (y2 - y1) / 2;
        cp2X = x2; cp2Y = y1 + (y2 - y1) / 2;
      } else {
        // Bottom to Top flow
        x1 = fx + NODE_W / 2; y1 = fy;
        x2 = tx + NODE_W / 2; y2 = ty + NODE_H + offset;
        cp1X = x1; cp1Y = y1 - (y1 - y2) / 2;
        cp2X = x2; cp2Y = y1 - (y1 - y2) / 2;
      }

      const pathData = `M ${x1} ${y1} C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, ${x2} ${y2}`;
      
      const isHovered = hoverNodeId === edge.from || hoverNodeId === edge.to;
      const isSelected = selectedNode && (selectedNode.id === edge.from || selectedNode.id === edge.to);
      const isActive = isHovered || isSelected;
      const isFaded = (hoverNodeId || selectedNode) && !isActive;

      return (
        <g key={idx} className="transition-opacity duration-300" style={{ opacity: isFaded ? 0.15 : (isActive ? 1 : 0.4) }}>
          <path 
            d={pathData} 
            fill="none" 
            stroke={isActive ? color : '#94a3b8'} 
            strokeWidth={isActive ? "3" : "2"} 
            markerEnd={isActive ? "url(#arrowhead-active)" : "url(#arrowhead-dim)"} 
            className="transition-all duration-300" 
          />
          {edge.label && (
            <foreignObject x={((x1 + x2) / 2) - 80} y={((y1 + y2) / 2) - 20} width={160} height={40}>
              <div className="flex items-center justify-center w-full h-full pointer-events-none">
                <span className="bg-white/95 px-3 py-1 rounded text-sm font-bold tracking-wide text-slate-500 border border-slate-200 shadow-sm uppercase">
                  {edge.label}
                </span>
              </div>
            </foreignObject>
          )}
        </g>
      );
    });
  };

  return (
    <div className="relative w-full bg-white border rounded-xl shadow-sm overflow-hidden mt-8" style={{borderColor: '#E2E8FF'}}>
      <div className="p-4 border-b bg-slate-50 flex justify-between items-center" style={{borderColor: '#E2E8FF'}}>
        <h3 className="text-xl font-bold text-slate-800" style={{fontFamily: 'Sora'}}>Interactive Architecture</h3>
        <div className="text-xs font-mono text-slate-500 bg-white px-3 py-1 rounded border border-slate-200 shadow-sm">
          {selectedNode ? '1 Component Selected' : 'Select a component to inspect'}
        </div>
      </div>

      <div className="w-full overflow-x-auto bg-[#FAFBFF]">
        <div className="min-w-[1000px] p-8">
          <svg viewBox="0 0 1400 1350" width="100%" style={{ height: 'auto' }}>
            <defs>
              <marker id="arrowhead-active" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
                <polygon points="0 0, 6 3, 0 6" fill={color} />
              </marker>
              <marker id="arrowhead-dim" markerWidth="6" markerHeight="6" refX="4" refY="3" orient="auto">
                <polygon points="0 0, 6 3, 0 6" fill="#94a3b8" />
              </marker>
            </defs>

            {/* Render Zones */}
            {diagram.zones.map(zone => (
              <g key={zone.id}>
                <rect 
                  x={zone.x * SCALE} 
                  y={zone.y * SCALE} 
                  width={zone.w * SCALE} 
                  height={zone.h * SCALE} 
                  fill={zone.color} 
                  fillOpacity="0.04" 
                  stroke={zone.color} 
                  strokeWidth="2" 
                  strokeDasharray="8,8" 
                  rx="12" 
                />
                <rect 
                  x={zone.x * SCALE} 
                  y={zone.y * SCALE} 
                  width={zone.w * SCALE} 
                  height={50} 
                  fill={zone.color} 
                  fillOpacity="0.15" 
                  rx="12" 
                />
                <text 
                  x={zone.x * SCALE + 16} 
                  y={zone.y * SCALE + 34} 
                  fill="#334155" 
                  fontSize="24" 
                  fontWeight="bold" 
                  letterSpacing="1.5" 
                  style={{fontFamily: 'Sora'}}
                >
                  {zone.name.toUpperCase()}
                </text>
              </g>
            ))}

            {/* Render Edges */}
            {renderEdges()}

            {/* Render Nodes (HTML rendered inside scaled SVG via foreignObject) */}
            {diagram.nodes.map(node => {
              const isHovered = hoverNodeId === node.id;
              const isSelected = selectedNode && selectedNode.id === node.id;
              const isFaded = (hoverNodeId || selectedNode) && !isHovered && !isSelected;

              return (
                <foreignObject 
                  key={node.id} 
                  x={node.x * SCALE} 
                  y={node.y * SCALE} 
                  width={NODE_W} 
                  height={NODE_H}
                  onMouseEnter={() => setHoverNodeId(node.id)}
                  onMouseLeave={() => setHoverNodeId(null)}
                  onClick={() => setSelectedNode(node === selectedNode ? null : node)}
                  className="cursor-pointer transition-opacity duration-300"
                  style={{ opacity: isFaded ? 0.3 : 1 }}
                >
                  <div 
                    className={`w-full h-full flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all duration-200 ${isSelected ? 'shadow-md scale-105' : (isHovered ? 'shadow scale-105' : 'shadow-sm bg-white')}`}
                    style={{
                      borderColor: isSelected || isHovered ? color : '#cbd5e1',
                      backgroundColor: isSelected || isHovered ? '#ffffff' : '#f8fafc'
                    }}
                  >
                    <span className="text-5xl mb-3 drop-shadow-sm">{node.icon}</span>
                    <span className="text-base font-bold text-slate-800 text-center leading-tight" style={{fontFamily: 'Sora'}}>
                      {node.label}
                    </span>
                  </div>
                </foreignObject>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Inspection Panel */}
      <div className="bg-slate-900 text-white p-5 border-t transition-all duration-300 min-h-[140px] flex items-center" style={{borderColor: '#E2E8FF'}}>
        {selectedNode ? (
          <div className="animate-fadeUp flex items-start gap-4 w-full">
            <div className="w-14 h-14 flex-shrink-0 rounded-lg bg-white/10 flex items-center justify-center text-3xl border border-white/20 shadow-inner">
              {selectedNode.icon}
            </div>
            <div>
              <h4 className="text-xl font-bold mb-1" style={{fontFamily: 'Sora', color: color}}>{selectedNode.label}</h4>
              <p className="text-sm text-slate-300 font-mono leading-relaxed">{selectedNode.tooltip}</p>
              <div className="mt-2 inline-flex items-center gap-2">
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider bg-white/10 px-2 py-0.5 rounded">
                  Zone Identity
                </span>
                <span className="text-xs font-bold" style={{color}}>
                  {diagram.zones.find(z => z.id === selectedNode.zone)?.name.toUpperCase() || 'UNKNOWN'}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="w-full flex flex-col items-center justify-center text-slate-500 space-y-2 opacity-60 py-2">
            <span className="text-2xl animate-pulse">👆</span>
            <p className="text-sm font-mono tracking-wide">Select a component above to inspect its architectural profile</p>
          </div>
        )}
      </div>
    </div>
  );
};

const ModuleQuiz = ({ quiz, color }) => {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const handleSelect = (qIdx, oIdx) => {
    if (submitted) return;
    setAnswers({ ...answers, [qIdx]: oIdx });
  };

  const handleSubmit = () => {
    let s = 0;
    quiz.forEach((q, idx) => { if (answers[idx] === q.answer) s++; });
    setScore(s);
    setSubmitted(true);
  };

  const reset = () => {
    setAnswers({});
    setSubmitted(false);
    setScore(0);
  };

  const allAnswered = Object.keys(answers).length === quiz.length;

  return (
    <div className="mt-8 border rounded-xl overflow-hidden shadow-sm" style={{borderColor: '#E2E8FF'}}>
      <div className="p-4 text-white flex justify-between items-center" style={{backgroundColor: color}}>
        <h3 className="text-xl font-bold" style={{fontFamily: 'Sora'}}>Knowledge Check</h3>
        {submitted && <span className="font-bold text-lg px-3 py-1 bg-white/20 rounded">Score: {score}/5</span>}
      </div>
      <div className="p-6 bg-white space-y-8">
        {quiz.map((q, idx) => (
          <div key={idx} className="space-y-3">
            <p className="font-bold text-slate-800" style={{fontFamily: 'Sora'}}><span style={{color}}>Q{idx+1}.</span> {q.q}</p>
            <div className="space-y-2 pl-4">
              {q.options.map((opt, oIdx) => {
                const isSelected = answers[idx] === oIdx;
                const isCorrect = submitted && oIdx === q.answer;
                const isWrong = submitted && isSelected && !isCorrect;
                
                let btnClass = "w-full text-left p-3 rounded border transition-all text-sm font-medium ";
                if (isCorrect) btnClass += "bg-green-50 border-green-500 text-green-900";
                else if (isWrong) btnClass += "bg-red-50 border-red-500 text-red-900";
                else if (isSelected) btnClass += "bg-slate-100 border-slate-400";
                else btnClass += "border-slate-200 hover:bg-slate-50";

                return (
                  <button key={oIdx} className={btnClass} onClick={() => handleSelect(idx, oIdx)} disabled={submitted}>
                    <span className="mr-2 font-mono text-slate-400">{String.fromCharCode(65 + oIdx)}.</span> {opt}
                  </button>
                );
              })}
            </div>
            {submitted && (
              <div className="pl-4 mt-2 text-sm text-slate-600 bg-slate-50 p-3 rounded italic" style={{borderLeft: `3px solid ${color}`}}>
                <strong>Explanation:</strong> {q.exp}
              </div>
            )}
          </div>
        ))}

        {!submitted ? (
          <button 
            className={`w-full py-3 rounded font-bold text-white transition-opacity ${allAnswered ? 'opacity-100 hover:opacity-90' : 'opacity-50 cursor-not-allowed'}`}
            style={{backgroundColor: color}}
            onClick={allAnswered ? handleSubmit : null}
          >
            Submit Answers
          </button>
        ) : (
          <button className="w-full py-3 rounded font-bold border-2 transition-colors hover:bg-slate-50" style={{borderColor: color, color: color}} onClick={reset}>
            Retry Quiz
          </button>
        )}
      </div>
    </div>
  );
};

const DeepDiveCard = ({ card, color }) => {
  const [expanded, setExpanded] = useState(false);
  
  return (
    <div className="border rounded-xl overflow-hidden bg-white shadow-sm transition-all duration-300 transform hover:-translate-y-1 hover:shadow-md mb-4" style={{borderColor: '#E2E8FF'}}>
      <div className="p-5 cursor-pointer flex justify-between items-center" onClick={() => setExpanded(!expanded)}>
        <div>
          <h4 className="font-bold text-lg text-slate-800" style={{fontFamily: 'Sora'}}>{card.title}</h4>
          <p className="text-sm text-slate-500 font-mono mt-1">{card.subtitle}</p>
        </div>
        <div className="text-2xl" style={{color}}>
          {expanded ? '−' : '+'}
        </div>
      </div>
      
      {expanded && (
        <div className="p-5 border-t bg-slate-50 animate-fadeUp" style={{borderColor: '#E2E8FF'}}>
          <p className="text-slate-700 leading-relaxed mb-4">{card.content}</p>
          
          {card.tools && (
            <div className="mb-4">
              <span className="text-xs font-bold uppercase text-slate-500 mr-2">Tools:</span>
              {card.tools.map(t => <span key={t} className="inline-block px-2 py-1 text-xs rounded mr-2 mb-2 font-mono" style={{backgroundColor: `${color}20`, color}}>{t}</span>)}
            </div>
          )}
          
          {card.bestPractices && (
            <div className="bg-green-50 border border-green-200 rounded p-4 mb-3">
              <h5 className="font-bold text-green-800 text-sm mb-2 flex items-center">✅ Best Practices</h5>
              <ul className="list-disc pl-5 text-sm text-green-900 space-y-1">
                {card.bestPractices.map((bp, i) => <li key={i}>{bp}</li>)}
              </ul>
            </div>
          )}
          
          {card.pitfalls && (
            <div className="bg-orange-50 border border-orange-200 rounded p-4 mb-3">
              <h5 className="font-bold text-orange-800 text-sm mb-2 flex items-center">⚠️ Common Pitfalls</h5>
              <ul className="list-disc pl-5 text-sm text-orange-900 space-y-1">
                {card.pitfalls.map((p, i) => <li key={i}>{p}</li>)}
              </ul>
            </div>
          )}

          {card.alert && (
            <div className="bg-red-50 border border-red-200 rounded p-4 border-l-4" style={{borderLeftColor: '#EF4444'}}>
              <h5 className="font-bold text-red-800 text-sm mb-1 flex items-center">🚨 Critical Alert</h5>
              <p className="text-sm text-red-900">{card.alert}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// --- MAIN APPLICATION ---

export default function SYNAPTIQApp() {
  const [activeStage, setActiveStage] = useState('sources');

  // Trigger scroll to top when stage changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeStage]);

  const currentConfig = STAGES[activeStage];
  const currentData = CONTENT[activeStage];

  return (
    <div className="min-h-screen bg-[#FAFBFF] text-slate-800 font-sans pb-20">
      {/* CSS Styles injection for custom animations/fonts */}
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Lora:ital,wght@0,400;0,600;1,400&family=Sora:wght@400;700;800&display=swap');
        @keyframes fadeUp { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }
        @keyframes streamFlow { from{transform:translateX(-100%)} to{transform:translateX(250%)} }
        @keyframes pulseDot { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.4;transform:scale(0.8)} }
        .animate-fadeUp { animation: fadeUp 0.5s ease-out forwards; }
        .stream-divider { position: relative; height: 3px; background: #E2E8FF; overflow: hidden; margin: 3rem 0; border-radius: 3px;}
        .stream-divider::after { content: ''; position: absolute; top: 0; left: 0; height: 100%; width: 30%; background: linear-gradient(90deg, transparent, currentColor, transparent); animation: streamFlow 2s infinite linear; }
        .card-stagger:nth-child(1) { animation-delay: 0.05s; }
        .card-stagger:nth-child(2) { animation-delay: 0.1s; }
        .card-stagger:nth-child(3) { animation-delay: 0.15s; }
        .card-stagger:nth-child(4) { animation-delay: 0.2s; }
        .card-stagger:nth-child(5) { animation-delay: 0.25s; }
      `}} />

      {/* HERO HEADER */}
      <header className="relative bg-[#0D1B3E] text-white overflow-hidden py-24 px-6 shadow-xl">
        <NeuralBg />
        <div className="relative z-10 max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-6 backdrop-blur-sm">
            <div className="w-2 h-2 rounded-full bg-emerald-400 mr-2" style={{animation: 'pulseDot 2s infinite'}} />
            <span className="text-sm font-mono tracking-wider text-slate-200">ENTERPRISE ARCHITECTURE MODE</span>
          </div>
          <h1 className="text-6xl md:text-7xl font-extrabold mb-4 tracking-tight" style={{fontFamily: 'Sora'}}>
            SYNAPT<span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-violet-400">IQ</span>
          </h1>
          <p className="text-xl md:text-2xl text-slate-300 font-light mb-2">The Intelligent Data Management Learning System</p>
          <p className="text-md text-slate-400 italic mb-8" style={{fontFamily: 'Lora'}}>Where Data Architecture Meets Machine Intelligence</p>
          
          <div className="max-w-2xl mx-auto bg-white/5 border border-white/10 p-5 rounded-xl backdrop-blur-md text-left shadow-2xl mt-4">
            <p className="text-sm text-slate-300 font-mono mb-2"><span className="text-teal-400 font-bold tracking-widest">SYN·AP·TIQ</span> <span className="opacity-50 ml-2">/siˈnaptik/</span></p>
            <p className="text-sm text-slate-300 leading-relaxed font-light">
              The deliberate convergence of <strong className="text-white">Synaptic</strong> neural networks (Machine AI) and Data <strong className="text-white">Intelligence (IQ)</strong>. An architectural paradigm where raw, fragmented data is systematically engineered into an automated, enterprise-grade cognitive network.
            </p>
          </div>
        </div>
      </header>

      {/* STICKY NAV */}
      <div className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm px-4 py-4 overflow-x-auto">
        <div className="max-w-6xl mx-auto flex items-center justify-between min-w-max gap-2">
          {STAGE_KEYS.map((key, idx) => {
            const stg = STAGES[key];
            const isActive = activeStage === key;
            return (
              <React.Fragment key={key}>
                <button
                  onClick={() => setActiveStage(key)}
                  className={`flex flex-col items-center p-3 rounded-lg transition-all duration-300 border-2 w-36 ${isActive ? 'bg-white shadow-md transform -translate-y-1' : 'bg-transparent border-transparent hover:bg-slate-50'}`}
                  style={{borderColor: isActive ? stg.color : 'transparent'}}
                >
                  <span className="text-2xl mb-1">{stg.icon}</span>
                  <span className="text-sm font-bold text-slate-800" style={{fontFamily: 'Sora'}}>{stg.title}</span>
                  <span className="text-[10px] text-slate-500 font-mono uppercase text-center">{stg.subtitle}</span>
                </button>
                {idx < STAGE_KEYS.length - 1 && (
                  <div className="text-slate-300 font-bold mx-1 animate-pulse">→</div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* MAIN STAGE CONTENT */}
      <main className="max-w-5xl mx-auto px-6 py-12">
        
        {/* Stage Header */}
        <div className="animate-fadeUp flex items-start gap-6 mb-12">
          <div className="flex-shrink-0 w-20 h-20 rounded-2xl flex items-center justify-center text-4xl shadow-lg" style={{backgroundColor: currentConfig.color}}>
            {currentConfig.icon}
          </div>
          <div>
            <h2 className="text-4xl font-extrabold text-slate-800 mb-3" style={{fontFamily: 'Sora'}}>Stage {STAGE_KEYS.indexOf(activeStage)+1}: {currentConfig.title}</h2>
            <p className="text-lg text-slate-600 leading-relaxed font-serif" style={{fontFamily: 'Lora'}}>{currentData.intro}</p>
          </div>
        </div>

        {/* AI Benefits Panel */}
        <div className="animate-fadeUp mb-12 bg-slate-900 rounded-xl p-6 text-white shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-transparent to-white opacity-5 transform rotate-45 pointer-events-none" />
          <h3 className="text-xl font-bold mb-4 flex items-center" style={{fontFamily: 'Sora'}}>
            <span className="text-2xl mr-2 text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-violet-400">✨</span> 
            {currentData.ai.title}
          </h3>
          <div className="grid md:grid-cols-2 gap-6 relative z-10">
            <div>
              <p className="text-sm text-slate-400 mb-1 uppercase font-mono">The Problem</p>
              <p className="text-slate-200 text-sm mb-4">{currentData.ai.problem}</p>
              <p className="text-sm text-slate-400 mb-1 uppercase font-mono">AI Approach</p>
              <p className="text-slate-200 text-sm">{currentData.ai.approach}</p>
            </div>
            <div className="bg-white/10 rounded border border-white/20 p-4 backdrop-blur-sm">
              <p className="text-sm text-slate-400 mb-1 uppercase font-mono">Business Value</p>
              <p className="text-emerald-300 font-bold text-sm mb-4">{currentData.ai.value}</p>
              <p className="text-sm text-slate-400 mb-1 uppercase font-mono">Core Technique</p>
              <p className="text-indigo-300 font-mono text-xs">{currentData.ai.technique}</p>
            </div>
          </div>
        </div>

        {/* Stream Flow Divider */}
        <div className="stream-divider" style={{color: currentConfig.color}} />

        {/* Deep Dive Cards Grid */}
        <h3 className="text-2xl font-bold mb-6 text-slate-800" style={{fontFamily: 'Sora'}}>Architectural Constructs</h3>
        <div className="grid md:grid-cols-2 gap-4">
          {currentData.cards.map(card => (
            <div key={card.id} className="card-stagger opacity-0 animate-fadeUp">
              <DeepDiveCard card={card} color={currentConfig.color} />
            </div>
          ))}
        </div>

        {/* Stream Flow Divider */}
        <div className="stream-divider" style={{color: currentConfig.color}} />

        {/* Interactive Architecture Diagram */}
        <div className="animate-fadeUp">
          <ArchDiagram diagram={currentData.diagram} color={currentConfig.color} />
        </div>

        {/* Stream Flow Divider */}
        <div className="stream-divider" style={{color: currentConfig.color}} />

        {/* Scenario Assignment */}
        <div className="animate-fadeUp mt-12 border-2 rounded-xl overflow-hidden" style={{borderColor: currentConfig.color}}>
          <div className="p-4 text-white flex justify-between items-center" style={{backgroundColor: currentConfig.color}}>
            <h3 className="text-xl font-bold font-mono tracking-tight uppercase">Mission Brief: {currentData.scenario.difficulty}</h3>
            <span className="text-2xl">🎯</span>
          </div>
          <div className="p-6 bg-white">
            <h4 className="text-2xl font-bold mb-2 text-slate-800">{currentData.scenario.title}</h4>
            <div className="bg-slate-100 p-4 rounded mb-6 border-l-4" style={{borderLeftColor: currentConfig.color}}>
              <p className="text-sm font-bold text-slate-700 mb-1 font-mono">{currentData.scenario.company}</p>
              <p className="text-sm text-slate-600 mb-3"><span className="font-bold">Role:</span> {currentData.scenario.role}</p>
              <p className="text-slate-800">{currentData.scenario.problem}</p>
            </div>
            
            <h5 className="font-bold text-lg mb-3">Tasks Required:</h5>
            <ol className="list-decimal pl-5 space-y-2 mb-6 text-slate-700">
              {currentData.scenario.tasks.map((t, i) => <li key={i}>{t}</li>)}
            </ol>

            <div className="flex flex-col md:flex-row gap-4 border-t pt-4 border-slate-200">
              <div className="flex-1">
                <span className="text-xs font-bold text-slate-500 uppercase">Deliverables Expected:</span>
                <p className="text-sm font-mono mt-1 text-slate-800">{currentData.scenario.deliverables}</p>
              </div>
              <div className="flex-1 bg-amber-50 p-3 rounded border border-amber-200">
                <span className="text-xs font-bold text-amber-800 uppercase flex items-center">💡 Architect Hints:</span>
                <ul className="list-disc pl-4 text-xs text-amber-900 mt-1">
                  {currentData.scenario.hints.map((h, i) => <li key={i}>{h}</li>)}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Stream Flow Divider */}
        <div className="stream-divider" style={{color: currentConfig.color}} />

        {/* Module Quiz */}
        <div className="animate-fadeUp">
          <ModuleQuiz quiz={currentData.quiz} color={currentConfig.color} />
        </div>

        {/* Pagination/Next Stage */}
        <div className="mt-16 flex justify-between items-center pt-6 border-t border-slate-200">
          {STAGE_KEYS.indexOf(activeStage) > 0 ? (
            <button 
              onClick={() => setActiveStage(STAGE_KEYS[STAGE_KEYS.indexOf(activeStage) - 1])}
              className="px-6 py-3 rounded text-slate-600 font-bold hover:bg-slate-100 transition-colors"
            >
              ← Previous Stage
            </button>
          ) : <div />}
          
          {STAGE_KEYS.indexOf(activeStage) < STAGE_KEYS.length - 1 ? (
            <button 
              onClick={() => setActiveStage(STAGE_KEYS[STAGE_KEYS.indexOf(activeStage) + 1])}
              className="px-6 py-3 rounded text-white font-bold transition-transform hover:scale-105 shadow-md"
              style={{backgroundColor: currentConfig.color}}
            >
              Next Stage: {STAGES[STAGE_KEYS[STAGE_KEYS.indexOf(activeStage) + 1]].title} →
            </button>
          ) : (
            <div className="px-6 py-3 bg-slate-800 text-white rounded font-bold">
              Journey Complete 🏁
            </div>
          )}
        </div>
      </main>

      {/* CREATOR & INITIATIVE SECTION */}
      <section className="max-w-4xl mx-auto px-6 mb-12 animate-fadeUp">
        <div className="bg-white border-2 border-slate-200 rounded-xl p-8 text-center shadow-lg relative overflow-hidden">
          <div className="absolute -right-10 -top-10 w-32 h-32 bg-slate-100 rounded-full blur-2xl pointer-events-none" />
          <h3 className="text-3xl font-extrabold text-slate-800 mb-2" style={{fontFamily: 'Sora'}}>About the Creator</h3>
          <p className="text-slate-600 mb-8 max-w-2xl mx-auto font-serif" style={{fontFamily: 'Lora'}}>
            SYNAPTIQ is a visionary educational initiative architected to bridge the gap between enterprise data management and machine intelligence.
          </p>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-8">
            <div className="w-28 h-28 border-4 border-slate-800 bg-slate-50 rounded-full flex items-center justify-center text-4xl shadow-inner relative overflow-hidden flex-shrink-0" style={{borderColor: currentConfig.color}}>
              <span className="relative z-10 font-bold" style={{fontFamily: 'Sora', color: currentConfig.color}}>RS</span>
            </div>
            
            <div className="text-left space-y-4">
              <div>
                <h4 className="font-bold text-2xl text-slate-800 mb-1" style={{fontFamily: 'Sora'}}>Raja Shahnawaz Soni</h4>
                <p className="text-sm text-slate-700 font-mono font-bold uppercase tracking-wide">Principal Enterprise Data & AI Architect</p>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed max-w-lg">
                  With over 21 years of battle-tested experience engineering global data ecosystems, Raja architects the critical intersection of robust master data governance and applied machine learning.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a 
                  href="mailto:raja.cloudmdm@gmail.com" 
                  className="bg-slate-800 text-white px-5 py-2.5 rounded font-bold hover:bg-slate-700 transition-colors flex items-center text-sm shadow-md"
                >
                  <span className="mr-2">✉️</span> raja.cloudmdm@gmail.com
                </a>
                <a 
                  href="https://www.linkedin.com/in/raja-shahnawaz/" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-white px-5 py-2.5 rounded font-bold transition-colors flex items-center text-sm shadow-md hover:opacity-90"
                  style={{backgroundColor: '#0077b5'}}
                >
                  <span className="mr-2">🔗</span> Connect on LinkedIn
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COPYRIGHT FOOTER */}
      <footer className="bg-slate-900 text-slate-400 py-12 px-6 border-t-4" style={{borderColor: currentConfig.color}}>
        <div className="max-w-5xl mx-auto text-center">
          <h4 className="text-2xl font-bold text-white mb-2" style={{fontFamily: 'Sora'}}>SYNAPT<span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-violet-400">IQ</span></h4>
          <p className="mb-6 font-mono text-sm uppercase tracking-widest text-slate-500">The Intelligent Data Management Learning System</p>
          
          <div className="flex justify-center gap-2 mb-8">
            {STAGE_KEYS.map(k => (
              <div key={k} className="w-3 h-3 rounded-full" style={{backgroundColor: STAGES[k].color, opacity: activeStage === k ? 1 : 0.3}} />
            ))}
          </div>
          
          <div className="flex justify-center flex-wrap gap-3 mb-8 text-xs font-bold">
            <span className="bg-white/10 px-3 py-1 rounded-full text-white">AI-Augmented</span>
            <span className="bg-white/10 px-3 py-1 rounded-full text-white">Architecture-First</span>
            <span className="bg-white/10 px-3 py-1 rounded-full text-white">Enterprise-Grade</span>
            <span className="bg-white/10 px-3 py-1 rounded-full text-white">Open-Learning</span>
          </div>
          
          <p className="text-sm">Designed for data professionals, architects & students worldwide.</p>
          <p className="mt-4 text-xs font-mono opacity-60">
            © 2026 Raja Shahnawaz Soni · All Rights Reserved · SYNAPTIQ Data Management Learning Series
          </p>
        </div>
      </footer>
    </div>
  );
}