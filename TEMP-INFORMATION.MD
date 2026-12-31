Off-topic:

Procore: A single platform for managing whole construction project. like total constractors, site teams, documents, architecture drawings, progress, communication, cost, etc. Anyone can use as Construction owner(admin), foremen, workers, etc. This one has chat feature like whatsapp you can export to this app!



Ingest Screen (Main Screen):

Dumping Ground. Filter, read, track, proceeds(discovery page)

1. Ingest / dumps all legal raw data into this screen from different sources(whatsapp, slack, procore, csv).
2. Check File by SHA 256 Checksum to verify if its tempered or not
3. Dedupe - duplicate files omit out by body hashes after extraction
4. Job queue: Track pending, processing, completed and failed job
5. Operations: Check errors, retry failed jobs and monitor progress

Process: Upload -> File SHA-256 Check -> File Dedupe -> Content Extract -> Normalization -> Body SHA 256 Check -> Body Dedupe -> Validation -> Job COmplete



Discovery Screen:

View your processed dumped Documents. Filter search understand evidence and some risk. bulk pass the documents for export page.

aka ECA (early case assessment) and evidence culling(removing weak, irrelevant records) workspace.

decides what to forward to legal review or production.

1. find evidence by search, filter(whatsapp, procore) (failed, pending)
2. understand the evicence (Chats, documents)
3. find or identify the risk  (Personal info, financial info) by indicators. Let the User know this contains the sensitive info or important document.
4. Triage. Human review and mark(include, exclude, not reviewed) before export.

search, filter, tag, mark chats and docs (WhatsApp, Slack, CSV) for export.


Construction(for ProCore platform handling):

Same as Discovery Page but handles Exclusively for Construction Management data from platforms as such as ProCore, primavera, etc.

Normal eDiscovery tools handles email and PDFs but break on structured and construction Records from platforms as such as ProCore.

ProCore Records are Like Jira Ticket or Github Issue (Box) contains status, dates, comments, approvals, attached Drawings. Flatten them into pdf === lose proof of who approved what and when.

inspect File-Triplet, verify SHA-256, tag, mark Procore/Primavera for export.

