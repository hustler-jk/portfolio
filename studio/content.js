const projects=[
 {name:'REVGUARD',repo:'REVGUARD',subtitle:'Revenue reconciliation',stack:'Python · SQLAlchemy · TypeScript',
  question:'Which missing payments are worth chasing first?',
  intro:'A payment, an invoice and a CRM record can each look correct in isolation. REVGUARD matches records across systems, groups related discrepancies and ranks cases by expected recovery.',
  flow:['Ingest records','Reconcile','Score cases','Review'],
  choice:'Keep the money calculations explicit. The financial engine multiplies exposure by a configured recovery probability. Clustering can surface patterns across cases, while a reviewer can still reproduce the estimate.',
  example:'A ₹10,000 discrepancy at a 40% recovery probability gives a ₹4,000 estimate. The probability matters as much as the invoice amount. These numbers are illustrative.'},
 {name:'aiRAG',repo:'RAG',subtitle:'Document search & generation',stack:'Python · LangChain · ChromaDB',
  question:'How can a model answer questions about a private collection of documents?',
  intro:'This notebook turns PDFs and text files into searchable passages. A sentence transformer embeds each passage, and ChromaDB stores the vectors for later queries.',
  flow:['Split documents','Embed','Retrieve','Generate'],
  choice:'Separate retrieval from generation. The search stage ranks passages before the language model sees them. This makes it possible to inspect the evidence and switch between Groq and OpenRouter.',
  example:'If a question about cancellation returns a page about registration, inspect chunk boundaries and retrieval scores before changing the answer prompt.'},
 {name:'URL Shortener',repo:'Url_shortner',subtitle:'Compact links & redirects',stack:'Java · Spring Boot · Spring Data JPA',
  question:'Can a database ID double as a short link?',
  intro:'A Spring Boot service looks for an existing URL before creating a mapping. It turns the stored ID into a compact string and reverses the process when someone follows a link.',
  flow:['URL lookup','Save mapping','Encode ID','Resolve link'],
  choice:'A reversible code allows a primary-key lookup. The alphabet and its order are part of the link format, so changing either after release would require a migration plan.',
  example:'Two simultaneous saves could both miss the initial lookup. A unique constraint on the long URL would let the database settle that race.'},
 {name:'Humanitarian Data Lab',repo:'Humanitarian-Data-Curation-Env',subtitle:'Agent evaluation environment',stack:'Python · OpenEnv · Pydantic',
  question:'What should an agent do when two incident reports disagree?',
  intro:'An OpenEnv environment puts an agent in charge of cleaning noisy humanitarian records. Three levels cover normalization, duplicate reconciliation and curation under uncertainty.',
  flow:['Reset task','Observe','Take action','Grade'],
  choice:'Preserve provenance while cleaning the data. The harder tasks reward retaining source information and flagging unresolved conflicts for human review.',
  example:'Two reports of an incident can have different counts and dates. Merging them blindly loses evidence. Keeping the original sources lets a reviewer trace each claim.'}
];
// Descriptions follow the four stages in each project.
const stages=[
 ['Bring invoice, payment and CRM records together while keeping each source identifiable.','Match related records and flag discrepancies in the amounts or status.','Rank cases by multiplying the exposed amount by the recovery probability.','Show the underlying assumptions so a reviewer can check the estimate.'],
 ['Read PDFs and text files, then break the text into passages small enough to retrieve individually.','Represent the passages as vectors with a sentence transformer and store them in ChromaDB.','Compare the query with stored passages and rank the closest matches.','Send the selected passages and the question to the language model.'],
 ['Check whether the submitted URL already has a mapping. Reuse the code if it does.','Write a new destination with Spring Data JPA and read its assigned ID.','Express the numeric ID using the short link alphabet. Its character order must stay consistent.','Decode the incoming code, look up the destination by ID and redirect the visitor.'],
 ['Start a fresh curation task with noisy incident reports.','Inspect the fields, source information and evidence of disagreement.','Normalize a value, reconcile duplicate records or flag a conflict for review.','Check the resulting records for accuracy and whether the agent kept the evidence.']
];
const articles=[
 ['Reconciliation','Which invoice deserves a second look?','Imagine two unresolved payments. One is worth ₹10,000 and has a 40% chance of recovery. The other is worth ₹6,250 with an 80% chance. Multiply each amount by its probability and the smaller one comes out ahead, ₹5,000 against ₹4,000.','This is why REVGUARD keeps the recovery probability visible. If both chances were 80%, the order would flip. The example uses sample figures.','Read the REVGUARD case study',0],
 ['Retrieval','What if the right paragraph is missing?','A document pipeline can give a fluent answer even when the search stage returns the wrong text. To isolate the problem, start with a question and mark the passage that would answer it.','Try three retrieved passages, then five. If the expected passage is missing from both, check the text extraction and where the chunks break. If it appears in both but the answer is wrong, check the generation step.','Inspect aiRAG',1],
 ['Data systems','A short link has a long memory','An encoded ID depends on the exact alphabet used to create it. For example, an alphabet beginning with abc gives the first three values different symbols than one beginning with bac. The same link can resolve to a different row after a seemingly harmless edit.','A small set of permanent examples makes a good regression test. Check zero, the largest single digit, the first two-digit value and a few large IDs. A round trip alone can miss a breaking change if the encoder and decoder both change together.','Inspect the shortener',2],
 ['Agent evaluation','Sometimes the correct answer is “review”','Suppose two records for the same event list 120 and 180 affected households. Picking the larger number creates a clean spreadsheet. It also hides the disagreement.','A better evaluation asks whether the agent preserved both sources and signalled uncertainty. Then the reviewer can check whether one report is an update, an estimate or a separate incident.','Explore the environment',3]
];

const historyItems=[
 ['Apr','Humanitarian Data Lab','Evaluate how agents handle conflicting reports.',3],
 ['May','Library Book System','Model a lending library in Java.','LibraryBookSystem'],
 ['Jun','URL Shortener','Resolve compact links with a database lookup.',2],
 ['Aug','REVGUARD','Match payments to invoices and prioritize discrepancies.',0],
 ['Sep','aiRAG','Find evidence in a private document collection.',1],
 ['Oct','Haidronics','Build a TypeScript product catalogue.','HAIDRONICS_FINAL']
];
const evidence=[
 ['Example from the demo data','₹1,20,000','The sample contract specifies ₹6,00,000 over four quarters. Invoices total ₹4,80,000, leaving a ₹1,20,000 gap.','/blob/HEAD/README.md'],
 ['Model integrations','2 providers','The notebook supports Groq and OpenRouter. The retrieval stage stays separate when the generation provider changes.','/blob/HEAD/notebook/document.ipynb'],
 ['Encoding example','61 → wq','The project alphabet starts with q and w. It contains 61 characters, so the first two-digit value, 61, maps to wq.','/blob/HEAD/src/main/java/com/jagath/bitly/util/Base62Converter.java'],
 ['Published rule-based baseline','0.7889','The baseline passed all three tasks. Scores were 0.8454 for normalization, 0.7679 for duplicates and 0.7533 for curation.','/blob/HEAD/README.md#baseline-scores']
];

