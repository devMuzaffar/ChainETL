Ingest Screen (Main Screen):

Dumping Ground. Filter, read, track, proceeds()

1. Ingest / dumps all legal raw data into this screen from different sources(whatsapp, slack, procore, csv).
2. Check File by SHA 256 Checksum to verify if its tempered or not
3. Dedupe - duplicate files omit out by body hashes after extraction
4. Job queue: Track pending, processing, completed and failed job
5. Operations: Check errors, retry failed jobs and monitor progress

Process: Upload -> File SHA-256 Check -> File Dedupe -> Content Extract -> Normalization -> Body SHA 256 Check -> Body Dedupe -> Validation -> Job COmplete

