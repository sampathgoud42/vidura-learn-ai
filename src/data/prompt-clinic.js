import { L, M } from './helpers.js';

// Prompt clinic: real-world tasks, each with a weak and a better prompt shown
// side by side (see components/PromptCompare.jsx). Sample answers are written
// to show typical model behaviour; they are illustrations, not captured logs.

// Shared stage layout for clinic lessons: the person on the left, two lanes
// (weak prompt above in red, better prompt below in green) that meet at the
// model, then split again into the bad and the good result.
// Actor order: 0 person, 1 weak prompt, 2 model, 3 better prompt, 4 good result, 5 bad result.
const clinicFlow = (more = {}) => ({
  ...CLINIC_FLOW,
  pos: [...CLINIC_FLOW.pos, ...(more.pos || [])],
  nodes: { ...CLINIC_FLOW.nodes, ...(more.nodes || {}) },
  tones: { ...CLINIC_FLOW.tones, ...(more.tones || {}) },
});

const CLINIC_FLOW = {
  curve: true,
  pos: [[0, 0], [1.75, -1.5], [3.5, 0], [1.75, 1.5], [5.25, 1.5], [5.25, -1.5]],
  nodes: {
    1: { kind: 'doc', role: 'weak prompt', tone: 'bad' },
    3: { kind: 'doc', role: 'better prompt', tone: 'good' },
    4: { kind: 'doc', role: 'result', tone: 'good', mark: 'yes' },
    5: { kind: 'doc', role: 'result', tone: 'bad', mark: 'no' },
  },
  tones: { '0-1': 'bad', '1-2': 'bad', '2-5': 'bad', '0-3': 'good', '3-2': 'good', '2-4': 'good' },
  lanes: [
    { tone: 'bad', label: 'Weak prompt path', u: [0.85, 6.15], v: [-2.45, -0.62], labelU: 3.5 },
    { tone: 'good', label: 'Better prompt path', u: [0.85, 6.15], v: [0.62, 2.45], labelU: 3.5 },
  ],
};

export default M('prompt-clinic', 'AIE 05', 'Prompt Clinic: Good vs Bad', 'Five everyday tasks, each with a weak and a better prompt side by side: how the model reads them, what comes back, and what it costs.', [
  L('clinic-email', 'Summarise an Email Thread', 'B', 8,
    'Sampath asks a model to summarise a long supplier thread. A vague request gets a long recap; a clear one gets the three things he needs to act on.',
    ['Sampath', 'Vague prompt', 'Model', 'Clear prompt', 'Usable summary', 'Unusable long recap'],
    [
      ['The task', 0, 0, '40-message thread', 'Sampath has a 40-message thread with a supplier about a late delivery, and five minutes before a call.'],
      ['The vague ask', 0, 1, '"summarise this"', 'He pastes the thread and writes only "summarise this".'],
      ['What the model guesses', 1, 2, 'who? how long?', 'The model does not know who the summary is for, how long it should be, or what matters, so it retells the thread in order.'],
      ['Long and unfocused', 2, 5, '420 words', 'The answer is accurate but long. The decision and the deadline are buried in paragraph four, so he asks again.'],
      ['The clear ask', 0, 3, 'role + goal + format', 'Now he says who he is, what the summary is for, and the exact format: decision, open questions and deadlines, in under 80 words.'],
      ['Focused reading', 3, 2, 'constraints', 'With an audience, a purpose and a length, the model filters the thread instead of retelling it.'],
      ['Ready to act', 2, 4, '3 bullets', 'He gets three bullets and one date. One attempt, fewer output tokens.'],
    ],
    ['Say who it is for and what they will do with it.', 'Give a format and a length limit.', 'Output tokens cost more than input tokens, so a shorter answer saves money twice: less to pay for and fewer retries.'],
    ['Why did "summarise this" produce a long recap?', ['The model was broken', 'It had no audience, purpose or length, so it played safe and covered everything', 'Emails cannot be summarised', 'The thread was too short'], 1, 'Without constraints the model guesses, and the safe guess is to include everything.'],
    'how to write prompts for summarising emails',
    {
      flow: CLINIC_FLOW,
      compare: {
        task: 'Summarise a 40-message supplier email thread',
        context: 'Both prompts include the same pasted thread (about 3,000 tokens), counted in the input below.',
        bad: {
          label: 'One line, no context',
          prompt: 'summarise this\n\n[40-message email thread pasted here]',
          inTokens: 3005,
          reading: [
            'Audience unknown: writes for a general reader.',
            'Purpose unknown: cannot tell decisions from small talk.',
            'No length limit: retells the thread in order to be safe.',
          ],
          output: 'This email thread is between Lotus Grocers and Green Valley Farms regarding a delayed shipment of organic produce. It begins on 3 November when the supplier informs the team that the refrigerated truck has broken down…\n\n(…continues for about 420 words, with the new delivery date in paragraph four)',
          outTokens: 560,
          outNote: 'He has to ask a second time: "what do I actually need to decide?"',
          attempts: 2,
        },
        good: {
          label: 'Role, goal, format, limit',
          prompt: 'I buy produce for Lotus Grocers and have a call with this supplier in 5 minutes.\nSummarise the thread below for me in under 80 words:\n- Decision needed from me (one line)\n- Open questions\n- Dates and deadlines\n\n[40-message email thread pasted here]',
          inTokens: 3060,
          reading: [
            'Audience: a buyer about to negotiate.',
            'Purpose: decide and ask the right questions.',
            'Format and length are fixed, so it filters hard.',
          ],
          output: '- Decision: accept a 15 Nov delivery with a 10% discount, or cancel.\n- Open: will the replacement truck be refrigerated? Who pays for spoiled stock?\n- Deadline: supplier needs an answer by 12 Nov, 5 pm.',
          attempts: 1,
        },
      },
    }),

  L('clinic-sql', 'Write a SQL Query', 'B', 8,
    'Asking for "a query for top customers" makes the model invent table names and a definition of "top". Giving the schema and the definition gets SQL that runs first time.',
    ['Sampath', 'Vague prompt', 'Model', 'Schema + rules', 'Query that runs', 'Invented query'],
    [
      ['The task', 0, 0, 'top customers', 'Sampath needs last quarter\'s top 10 customers by spend for a loyalty campaign.'],
      ['The vague ask', 0, 1, '"top customers query"', 'He writes: "write a sql query for top customers".'],
      ['Invented details', 1, 2, 'guess tables', 'The model has never seen his database. It invents a customers table and a total_spent column, and guesses "top" means all time.'],
      ['It does not run', 2, 5, 'error', 'The query fails: there is no total_spent column. Two more rounds of pasting errors follow.'],
      ['The clear ask', 0, 3, 'schema + definition', 'Now he pastes the two real table definitions, names the SQL dialect, and defines "top" precisely.'],
      ['Grounded in facts', 3, 2, 'real columns', 'The model only uses columns it was shown and follows the stated date range and tie-break rule.'],
      ['Runs first time', 2, 4, 'SELECT … LIMIT 10', 'One attempt, correct joins, the right quarter.'],
    ],
    ['Paste the real schema; never make the model guess names.', 'Define fuzzy words like "top", "recent" or "active".', 'Name the dialect: PostgreSQL, T-SQL and MySQL differ.'],
    ['What is the main risk of asking for SQL without the schema?', ['The query is too fast', 'The model invents table and column names that do not exist', 'SQL is not supported', 'It always returns JSON'], 1, 'Models fill gaps with plausible guesses, which is called hallucination.'],
    'prompting LLM to write SQL queries schema',
    {
      flow: clinicFlow(),
      compare: {
        task: 'Write SQL for "top 10 customers last quarter"',
        bad: {
          label: 'No schema, no definition',
          prompt: 'write a sql query for top customers',
          reading: [
            'Has never seen your database, so it invents a "customers.total_spent" column.',
            '"Top" is undefined: it picks all-time spend.',
            'Dialect unknown: uses generic SQL.',
          ],
          output: 'SELECT name, total_spent\nFROM customers\nORDER BY total_spent DESC\nLIMIT 10;\n\n-- ERROR: column "total_spent" does not exist',
          outTokens: 180,
          outNote: 'Three rounds of pasting errors back before it works, and each round resends the conversation so far.',
          inTokens: 150,
          attempts: 3,
        },
        good: {
          label: 'Schema, dialect, definition',
          prompt: 'PostgreSQL 16. Tables:\ncustomers(id, name, email)\norders(id, customer_id, total_cents, created_at)\n\nWrite one query returning the 10 customers with the highest total spend\nbetween 2026-07-01 and 2026-09-30 (inclusive).\nReturn name, email, spend in dollars. Break ties by name. Only use these columns.',
          reading: [
            'Uses only the columns it was given.',
            'Date range and tie-break are explicit, so no guessing.',
            'Knows the dialect, so date literals and casts are correct.',
          ],
          output: "SELECT c.name, c.email, SUM(o.total_cents) / 100.0 AS spend\nFROM customers c\nJOIN orders o ON o.customer_id = c.id\nWHERE o.created_at >= '2026-07-01' AND o.created_at < '2026-10-01'\nGROUP BY c.id, c.name, c.email\nORDER BY spend DESC, c.name\nLIMIT 10;",
          attempts: 1,
        },
      },
    }),

  L('clinic-support', 'Customer-Support Reply', 'I', 8,
    'A support draft prompt without policy and tone gets a friendly reply that promises a refund the shop does not offer. Adding the policy, facts and tone gets a safe, kind answer.',
    ['Support agent', 'Vague prompt', 'Model', 'Policy + facts', 'Grounded reply', 'Risky draft', 'Customer'],
    [
      ['A complaint', 6, 0, 'damaged eggs', 'A customer writes that half the eggs in their delivery arrived broken, and they are angry.'],
      ['The vague ask', 0, 1, '"reply to this"', 'The agent pastes the email and writes "reply to this customer".'],
      ['Overpromising', 1, 2, 'be nice', 'The model wants to please. With no policy it offers a full refund and free delivery for a month, which the shop does not do.'],
      ['Risky draft', 2, 5, 'wrong promise', 'The agent catches it, rewrites half of it, and loses the time the model was meant to save.'],
      ['Policy and facts', 0, 3, 'rules', 'The better prompt includes the refund policy, the order facts, the tone, and what the model must not promise.'],
      ['Reads the rules', 3, 2, 'policy + order', 'Now the model knows exactly what it may offer, so it stays inside the policy instead of guessing what would please.'],
      ['Grounded and kind', 2, 4, 'draft', 'The reply apologises, offers exactly what policy allows, and asks for a photo.'],
      ['Sent', 0, 6, 'reply', 'The agent checks it and sends it as written.'],
    ],
    ['Give the model your rules; it cannot know your policy.', 'State what it must not promise.', 'Tone instructions work best with one concrete example of the voice you want.'],
    ['Why did the first draft promise a refund the shop does not offer?', ['The model was lying on purpose', 'It had no policy, so it guessed what would please the customer', 'Refunds are always required', 'The email was too short'], 1, 'Models aim to be helpful; without limits, helpful can mean overpromising.'],
    'prompt engineering customer support replies',
    {
      flow: clinicFlow({ pos: [[-1.75, 0]], nodes: { 0: { kind: 'person', role: 'person' }, 6: { role: 'customer' } }, tones: { '0-6': 'info' } }),
      compare: {
        task: 'Draft a reply to an angry customer about broken eggs',
        context: 'Both prompts include the customer email (about 120 tokens).',
        bad: {
          label: 'Email only',
          prompt: 'reply to this customer\n\n[customer email: "Half my eggs arrived smashed. This is the second time. Fix it."]',
          inTokens: 135,
          reading: [
            'Does not know the refund policy, so it guesses generously.',
            'Tone unknown: writes long and over-apologetic.',
            'No order facts, so it adds placeholders like [order number].',
          ],
          output: 'Dear valued customer,\n\nWe are so incredibly sorry… We will refund your entire order and give you free delivery for the next month as a gesture of goodwill. Your order [ORDER NUMBER]…\n\n(about 230 words)',
          outTokens: 310,
          outNote: 'The promise breaks policy, so the agent rewrites it and asks the model again.',
          attempts: 2,
        },
        good: {
          label: 'Policy, facts, tone, limits',
          prompt: "You draft replies for Lotus Grocers support.\nPolicy: damaged items are refunded per item; no other credits.\nOrder 4821: 12 eggs, 6 damaged, $3.10 refund due. Second complaint this year.\nTone: warm, direct, under 90 words, no exclamation marks.\nDo not promise anything beyond the policy. Ask for a photo for our packer.\n\n[customer email]",
          inTokens: 215,
          reading: [
            'Knows exactly what it may offer: a $3.10 refund.',
            'Has the real order facts, so no placeholders.',
            'Tone and length are set, and there is a clear limit on promises.',
          ],
          output: "Hi, I'm sorry, six broken eggs is not good enough, and I know this is the second time. I've refunded $3.10 for the damaged eggs on order 4821; you'll see it in 3–5 days. Could you reply with a photo of the box? It helps our packing team fix the cause.",
          attempts: 1,
        },
      },
    }),

  L('clinic-json', 'Extract Data to JSON', 'I', 8,
    'Asking a model to "get the details" from invoices returns prose that a program cannot read. A schema, rules for missing values and an example make the output machine-ready.',
    ['Invoice PDF', 'Vague prompt', 'Model', 'Schema + example', 'Valid JSON', 'Prose the app rejects', 'Accounting app'],
    [
      ['The task', 0, 0, '200 invoices', 'Lotus Grocers receives 200 supplier invoices a week and wants them in the accounting app automatically.'],
      ['The vague ask', 0, 1, '"get the details"', 'The first prompt says "get the important details from this invoice".'],
      ['Prose, not data', 1, 2, 'guess format', 'The model chooses its own format: a friendly paragraph, with dates written three different ways.'],
      ['The parser breaks', 2, 5, 'not JSON', 'The app cannot read prose. Someone fixes each invoice by hand.'],
      ['Schema and rules', 0, 3, 'fields + types', 'The better prompt lists the exact fields and types, says to use null for missing values, and shows one example.'],
      ['Reads the schema', 3, 2, 'one example', 'The model now knows every field, its type, and what to write when a value is missing.'],
      ['Valid output', 2, 4, '{ … }', 'The model returns only JSON in that shape.'],
      ['Scale safely', 4, 6, 'validate', 'Each answer is checked against the schema before the app loads it; failures are retried or flagged for a person.'],
    ],
    ['Give an exact schema with types.', 'Say what to do when a value is missing: null, never a guess.', 'Use the provider\'s structured-output or JSON mode where available, and still validate.'],
    ['What should the prompt say about a missing field?', ['Make up a sensible value', 'Return null instead of guessing', 'Skip the whole invoice', 'Write "unknown" in a sentence'], 1, 'Explicit nulls keep bad data out of your systems.'],
    'LLM extract structured data JSON schema prompt',
    {
      flow: clinicFlow({ pos: [[7, 1.5]], nodes: { 0: { kind: 'doc', role: 'input' } }, tones: { '4-6': 'good' } }),
      compare: {
        task: 'Pull supplier invoice details into the accounting app',
        context: 'Both include the invoice text (about 700 tokens). Costs below are per invoice; Lotus Grocers handles 200 a week.',
        bad: {
          label: 'Free-form request',
          prompt: 'get the important details from this invoice\n\n[invoice text]',
          inTokens: 715,
          reading: [
            'No format given, so it writes friendly prose.',
            '"Important" is undefined: it drops the tax line and adds the supplier\'s phone number.',
            'Missing PO number: it guesses one from an old reference.',
          ],
          output: 'Here are the key details from the invoice! The invoice is from Green Valley Farms, dated November 3rd, 2026, for a total of $1,284.50. It includes organic tomatoes and spinach. The PO number appears to be PO-7731.',
          outNote: 'The program cannot parse it, so a person types it in. The guessed PO number is wrong.',
          attempts: 2,
        },
        good: {
          label: 'Schema, null rule, example',
          prompt: 'Extract fields from the invoice. Reply with JSON only, matching:\n{"supplier": string, "invoice_no": string, "date": "YYYY-MM-DD",\n "po_number": string|null, "subtotal": number, "tax": number, "total": number}\nIf a field is not on the invoice, use null. Never guess.\nExample: {"supplier":"Acme","invoice_no":"A-1","date":"2026-01-05","po_number":null,"subtotal":10,"tax":0.5,"total":10.5}\n\n[invoice text]',
          inTokens: 830,
          reading: [
            'Exact fields and types: nothing to decide.',
            'The null rule stops it inventing a PO number.',
            'The example fixes the date format and number style.',
          ],
          output: '{"supplier":"Green Valley Farms","invoice_no":"GVF-20931","date":"2026-11-03","po_number":null,"subtotal":1189.35,"tax":95.15,"total":1284.50}',
          attempts: 1,
        },
      },
    }),

  L('clinic-scale', 'A Prompt That Runs a Million Times', 'A', 9,
    'Better is not always longer. For a ticket classifier running a million times a month, a rambling 1,500-token prompt costs far more than a tight one with a fixed label list, and is less consistent.',
    ['Support tickets', 'Rambling prompt', 'Model', 'Tight prompt', 'One label', 'Reasoning + label', 'Token meter'],
    [
      ['High volume', 0, 0, '1M / month', 'Every support ticket is labelled as billing, delivery, product or account, about a million times a month.'],
      ['The rambling prompt', 0, 1, '1,500 tokens', 'The first version grew over time: company history, pep talk, repeated rules, and a request to "explain your thinking".'],
      ['Paid on every call', 1, 2, '× 1M calls', 'All 1,500 instruction tokens are sent, and paid for, on every one of the million calls.'],
      ['What the model does', 2, 5, '+ explanation', 'It writes a paragraph of reasoning before each label. Output tokens cost five times input here, and they add up fast.'],
      ['Inconsistent labels', 5, 5, '"Shipping?"', 'With no fixed list, it sometimes invents labels such as "Shipping" or "Other issue".'],
      ['The tight prompt', 0, 3, '180 tokens', 'The rewrite gives four allowed labels with one-line definitions, two short examples, and asks for the label only.'],
      ['Fixed instructions', 3, 2, 'cacheable', 'The instructions are identical on every call, so they can be cached, cutting input cost further.'],
      ['One word back', 2, 4, '1 token', 'Output drops to a single label from the allowed list.'],
      ['Measure it', 4, 6, 'evals', 'Run both prompts on 200 labelled tickets: the tight one is cheaper and more accurate.'],
    ],
    ['At volume, every token in the instructions is multiplied by every call.', 'Ask for exactly the output you need; skip explanations you will not read.', 'Fix the label set and test the prompt on real examples.'],
    ['Why is the rambling prompt expensive at scale?', ['It uses a different model', 'Its long instructions and long answers are paid for on every one of a million calls', 'Short prompts are free', 'Labels cost extra'], 1, 'Per-call waste times volume is the bill.'],
    'reduce LLM token cost prompt optimization classification',
    {
      flow: clinicFlow({ pos: [[7, 0]], nodes: { 0: { kind: 'doc', role: 'input' }, 6: { role: 'cost check' } }, tones: { '4-6': 'info' } }),
      compare: {
        task: 'Label 1 million support tickets a month',
        context: 'Each call includes one ticket (about 120 tokens). Costs are per 1,000 tickets; multiply by 1,000 for the monthly bill.',
        bad: {
          label: 'Long prompt, explanation asked for',
          prompt: 'You are a world-class, empathetic customer-experience expert at Lotus Grocers, a family business founded in…\n(…company history, values, 14 overlapping rules…)\nRead the ticket carefully and think about what the customer really means. Explain your reasoning, then give the most suitable category.\n\n[ticket]',
          inTokens: 1620,
          reading: [
            'Most of the instructions do not change the answer, but they are paid for every call.',
            '"Explain your reasoning" means a paragraph before every label.',
            'No fixed list: it sometimes invents categories.',
          ],
          output: 'The customer mentions that their order arrived later than the promised window and that the frozen items had partly thawed. This primarily relates to the delivery experience rather than…\n\nCategory: Shipping',
          outTokens: 120,
          outNote: '"Shipping" is not one of the four real labels, so some tickets are misrouted.',
          attempts: 1,
        },
        good: {
          label: 'Fixed labels, label-only output',
          prompt: 'Classify the support ticket. Reply with one word only:\nbilling = charges, refunds, payment methods\ndelivery = late, missing or damaged deliveries\nproduct = quality or wrong items\naccount = login, address, settings\n\nTicket: "Charged twice for order 5521" -> billing\nTicket: "Driver left it at the wrong house" -> delivery\n\nTicket: [ticket]',
          inTokens: 300,
          reading: [
            'Four allowed labels with definitions, so no invented categories.',
            'Two examples show the exact output shape.',
            'One word out, so output cost almost disappears.',
          ],
          output: 'delivery',
          outTokens: 1,
          attempts: 1,
        },
      },
    }),
]);
