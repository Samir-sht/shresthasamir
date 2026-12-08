// Portfolio assistant. Answers questions about Samir from the facts below, entirely in the
// browser: no server, no API key, works on any static host such as GitHub Pages.
(() => {
  const STORE_KEY = 'samir-chat-v2';
  const EMAIL = 'sht.samir13@gmail.com';
  const LINKEDIN = 'https://www.linkedin.com/in/samir-stha/';
  const GREETING = "Hi! I can answer questions about Samir's experience, skills, results and how Samir approaches technical support. What would you like to know?";

  // ---------- Knowledge base ----------
  // keywords: single words (matched loosely, e.g. "skill" matches "skills")
  // phrases:  multi-word matches, weighted higher
  // next:     follow-up suggestions shown after the answer
  const INTENTS = [
    {
      id: 'greeting',
      keywords: ['hi', 'hello', 'hey', 'namaste', 'morning', 'afternoon', 'evening', 'yo'],
      phrases: ['good morning', 'good evening'],
      answer: "Hello! I'm here to help you learn about Samir. You can ask about Samir's current role, skills, results or how to get in touch.",
      next: ['What does Samir do at ThemeGrill?', "What are Samir's core skills?", 'How can I contact Samir?'],
    },
    {
      id: 'thanks',
      keywords: ['thanks', 'thank', 'thx', 'great', 'awesome', 'cool', 'nice', 'helpful', 'perfect'],
      answer: `You're welcome! If you'd like to talk to Samir directly, email **${EMAIL}**.`,
      next: ['How can I contact Samir?', "What are Samir's results?"],
    },
    {
      id: 'bye',
      keywords: ['bye', 'goodbye', 'later', 'cya'],
      phrases: ['see you'],
      answer: `Thanks for visiting! You can reach Samir anytime at **${EMAIL}**.`,
      next: [],
    },
    {
      id: 'about',
      keywords: ['who', 'about', 'introduce', 'summary', 'overview', 'yourself', 'background', 'profile'],
      phrases: ['who is samir', 'tell me about', 'about samir', 'who are you'],
      answer: "Samir Shrestha is a **Technical Support Engineer** based in Madhyapur Thimi, Nepal, with **2+ years** of experience troubleshooting software issues, supporting global customers, investigating bugs and improving support operations.\nSamir currently works at **ThemeGrill**, supporting WordPress themes and the Masteriyo LMS plugin.",
      next: ['What does Samir do at ThemeGrill?', "What are Samir's results?", "Show Samir's work history"],
    },
    {
      id: 'themegrill',
      keywords: ['themegrill', 'current', 'currently', 'now', 'present', 'masteriyo', 'lms', 'job', 'role', 'position', 'work', 'works', 'working', 'company', 'employer', 'specialist', 'day'],
      phrases: ['current job', 'current role', 'where does samir work', 'day to day', 'right now'],
      answer: `Since **March 2025**, Samir has been a **Technical Support Specialist at ThemeGrill Pvt. Ltd.** in Kathmandu:\n- Resolves requests from global customers via live chat and email for WordPress themes and the Masteriyo LMS plugin\n- Cut average first-response time **from 10 minutes to 6 (40% faster)** through queue monitoring and fast triage\n- Keeps live chat first responses **under 2 minutes** on average\n- Escalates confirmed bugs with logs and reproduction steps, and writes knowledge base articles and troubleshooting guides`,
      next: ['How does Samir troubleshoot an issue?', "Show Samir's work history", "What are Samir's core skills?"],
    },
    {
      id: 'history',
      keywords: ['experience', 'history', 'career', 'previous', 'past', 'jobs', 'companies', 'worked', 'timeline', 'resume', 'cv', 'before'],
      phrases: ['work history', 'work experience', 'previous jobs', 'where has samir worked'],
      answer: "Samir's work history:\n- **Technical Support Specialist**, ThemeGrill Pvt. Ltd., Kathmandu (Mar 2025 – present)\n- **Support Engineer**, Synergy Tech Software Pvt. Ltd., Lalitpur (Sep 2024 – Feb 2025)\n- **Frontend Trainee**, Rapid Web Solutions Pvt. Ltd., Kathmandu (Jul 2024 – Sep 2024)\n- **Frontend Developer**, Softbenz Infosys Pvt. Ltd., Kathmandu (Mar 2023 – Aug 2023)",
      next: ['What did Samir do at Synergy Tech?', 'What does Samir do at ThemeGrill?', "What is Samir's education?"],
    },
    {
      id: 'synergy',
      keywords: ['synergy', 'lalitpur'],
      phrases: ['support engineer', 'synergy tech'],
      answer: "At **Synergy Tech Software Pvt. Ltd.** in Lalitpur (Sep 2024 – Feb 2025), Samir was a **Support Engineer**:\n- Reduced ticket resolution time by **10%** through clearer incident classification and consistent prioritisation\n- Supported users across chat, email and phone\n- Handed over open tickets between shifts",
      next: ['What does Samir do at ThemeGrill?', "Show Samir's work history"],
    },
    {
      id: 'frontend',
      keywords: ['frontend', 'front', 'developer', 'development', 'html', 'css', 'javascript', 'js', 'bootstrap', 'jquery', 'coding', 'code', 'programming', 'rapid', 'softbenz', 'trainee', 'web'],
      phrases: ['front end', 'rapid web', 'web development'],
      answer: "Before moving into support, Samir worked in frontend development:\n- **Frontend Trainee**, Rapid Web Solutions (Jul – Sep 2024): built responsive websites with HTML, CSS and JavaScript and fixed cross-browser layout issues\n- **Frontend Developer**, Softbenz Infosys (Mar – Aug 2023): built responsive interfaces with HTML5, CSS3, Bootstrap 5 and jQuery, and investigated user-reported issues\nThat background helps Samir debug theme, layout and browser problems quickly.",
      next: ["What tools does Samir use?", "What are Samir's core skills?"],
    },
    {
      id: 'skills',
      keywords: ['skill', 'skills', 'expertise', 'good', 'strength', 'strengths', 'abilities', 'capable', 'specialise', 'specialize', 'competencies', 'knowledge', 'offer', 'bring'],
      phrases: ['core skills', 'what can samir do', 'good at'],
      answer: "Samir's core expertise:\n- **Technical troubleshooting:** WordPress, plugin configuration, theme compatibility, plugin conflicts, account & licensing, server connectivity, browser & UI issues\n- **Incident & ticket management:** triage, classification, priority and first-response management, escalation, shift handover\n- **Debugging & investigation:** error log analysis, bug reproduction, root cause analysis, environment investigation, manual and regression testing\n- **Customer support:** live chat, email and phone support, technical communication, follow-up, knowledge base creation",
      next: ['What tools does Samir use?', 'How does Samir troubleshoot an issue?', 'How does Samir escalate bugs?'],
    },
    {
      id: 'tools',
      keywords: ['tool', 'tools', 'technologies', 'technology', 'software', 'stack', 'jira', 'git', 'mysql', 'sql', 'database', 'office', 'ticketing', 'helpdesk', 'platform'],
      answer: "Tools and technologies Samir works with:\n- WordPress\n- Jira\n- Git\n- MySQL (basic)\n- Live chat and ticketing tools\n- Microsoft Office\nPlus HTML, CSS, JavaScript, Bootstrap and jQuery from Samir's frontend work.",
      next: ["What are Samir's core skills?", 'Does Samir know WordPress?'],
    },
    {
      id: 'wordpress',
      keywords: ['wordpress', 'wp', 'plugin', 'plugins', 'theme', 'themes', 'woocommerce', 'conflict', 'conflicts', 'compatibility'],
      answer: "Yes. WordPress is at the centre of Samir's work. At ThemeGrill, Samir supports WordPress themes and the Masteriyo LMS plugin every day: plugin configuration, theme compatibility, plugin conflicts, licensing and browser/UI issues.\nA typical approach: check the environment and error logs, test for conflicts by disabling other plugins or switching themes, reproduce the problem, then fix it or escalate it with evidence.",
      next: ['How does Samir troubleshoot an issue?', 'How does Samir escalate bugs?'],
    },
    {
      id: 'workflow',
      keywords: ['troubleshoot', 'troubleshooting', 'approach', 'process', 'workflow', 'method', 'steps', 'handle', 'solve', 'fix', 'debug', 'debugging', 'investigate', 'methodology'],
      phrases: ['problem solving', 'step by step'],
      answer: "Samir follows a five-step troubleshooting workflow:\n- **1. Receive & understand:** log the request, read the context, confirm what the customer actually needs\n- **2. Triage & prioritise:** classify the incident and set priority so urgent issues get a fast first response\n- **3. Investigate:** check logs, environment and plugin or theme conflicts; reproduce the problem\n- **4. Resolve or escalate:** apply the fix, or escalate confirmed bugs with evidence to development and QA\n- **5. Verify & document:** confirm the fix with the user, then record it in a knowledge base article",
      next: ['How does Samir escalate bugs?', "What are Samir's results?"],
    },
    {
      id: 'escalation',
      keywords: ['escalate', 'escalation', 'escalates', 'bug', 'bugs', 'qa', 'developers', 'report', 'reporting', 'reproduce', 'reproduction'],
      answer: "Samir uses **evidence-first escalation**: confirmed bugs go to development and QA with logs, reproduction steps, environment details and user impact, so nothing needs to be asked twice.",
      next: ['How does Samir troubleshoot an issue?', 'Does Samir write documentation?'],
    },
    {
      id: 'docs',
      keywords: ['documentation', 'document', 'docs', 'article', 'articles', 'guide', 'guides', 'kb', 'writing', 'write', 'writes'],
      phrases: ['knowledge base'],
      answer: "Yes. Samir writes knowledge base articles and troubleshooting guides at ThemeGrill, and closes every resolved issue by documenting it so the next customer (or teammate) can solve it faster.",
      next: ['How does Samir troubleshoot an issue?', 'What does Samir do at ThemeGrill?'],
    },
    {
      id: 'results',
      keywords: ['result', 'results', 'achievement', 'achievements', 'impact', 'metrics', 'numbers', 'accomplishments', 'improved', 'improvement', 'kpi', 'performance', 'proud'],
      answer: "Samir's measurable results:\n- **40% faster first response** at ThemeGrill: average cut from 10 minutes to 6\n- **Under 2 minutes** average first response on live chat\n- **10% faster ticket resolution** at Synergy Tech through clearer incident classification and prioritisation\n- **2+ years** supporting global customers through chat, email and phone",
      next: ['How did Samir speed up first response?', 'How does Samir troubleshoot an issue?'],
    },
    {
      id: 'response',
      keywords: ['response', 'respond', 'fast', 'faster', 'quick', 'quickly', 'speed', 'minutes', 'frt', 'sla', 'reply'],
      phrases: ['first response', 'response time'],
      answer: "At ThemeGrill, Samir cut the average first-response time **from 10 minutes to 6 (40% faster)** by monitoring the queue closely and triaging fast, and keeps live chat first responses **under 2 minutes** on average.",
      next: ["What are Samir's results?", 'How does Samir troubleshoot an issue?'],
    },
    {
      id: 'resolution',
      keywords: ['resolution', 'resolve', 'resolved', 'resolving'],
      phrases: ['resolution time', 'ticket resolution'],
      answer: "At Synergy Tech, Samir reduced ticket resolution time by **10%** through clearer incident classification and consistent prioritisation.",
      next: ["What are Samir's results?", 'What did Samir do at Synergy Tech?'],
    },
    {
      id: 'years',
      keywords: ['years', 'long', 'senior', 'junior', 'level', 'seniority'],
      phrases: ['how many years', 'how long', 'years of experience'],
      answer: "Samir has **2+ years** of experience in technical support, plus earlier frontend development work starting in 2023.",
      next: ["Show Samir's work history", "What are Samir's results?"],
    },
    {
      id: 'support',
      keywords: ['customer', 'customers', 'support', 'chat', 'email', 'phone', 'channels', 'communication', 'global', 'clients', 'users', 'international'],
      phrases: ['customer support', 'live chat'],
      answer: "Samir supports **global customers** through live chat, email and phone, focusing on clear technical communication, following up until issues are fully resolved, and turning complex problems into understandable solutions so customers feel supported throughout.",
      next: ['How fast does Samir respond?', 'How does Samir troubleshoot an issue?'],
    },
    {
      id: 'education',
      keywords: ['education', 'degree', 'study', 'studied', 'college', 'university', 'graduate', 'graduated', 'bim', 'tribhuvan', 'orchid', 'qualification', 'qualifications', 'school'],
      answer: "Samir holds a **Bachelor in Information Management (BIM)** from Orchid International College, Tribhuvan University, graduating in **2023**.",
      next: ["Show Samir's work history", "What are Samir's core skills?"],
    },
    {
      id: 'location',
      keywords: ['location', 'located', 'based', 'live', 'lives', 'country', 'city', 'nepal', 'kathmandu', 'where', 'timezone', 'remote', 'relocate'],
      phrases: ['where is samir from', 'where does samir live', 'where is samir based', 'time zone'],
      answer: "Samir is based in **Madhyapur Thimi, Nepal** (Kathmandu Valley) and already supports customers around the world. For questions about remote work or time zones, email **" + EMAIL + "**.",
      next: ['How can I contact Samir?', 'Is Samir open to opportunities?'],
    },
    {
      id: 'contact',
      keywords: ['contact', 'email', 'mail', 'reach', 'touch', 'message', 'connect', 'call', 'talk', 'linkedin', 'social'],
      phrases: ['get in touch', 'reach out', 'how can i contact'],
      answer: `You can reach Samir by:\n- **Email:** ${EMAIL}\n- **LinkedIn:** ${LINKEDIN}`,
      next: ['Is Samir open to opportunities?', "What are Samir's results?"],
    },
    {
      id: 'hire',
      keywords: ['hire', 'hiring', 'available', 'availability', 'open', 'opportunity', 'opportunities', 'job', 'interview', 'freelance', 'recruit', 'recruiter', 'position', 'vacancy', 'join', 'team'],
      phrases: ['open to work', 'looking for', 'job offer'],
      answer: `Samir is happy to hear about technical support opportunities. The best way to start the conversation is an email to **${EMAIL}** or a message on LinkedIn (${LINKEDIN}).`,
      next: ["What are Samir's results?", "What are Samir's core skills?"],
    },
    {
      id: 'salary',
      keywords: ['salary', 'pay', 'rate', 'rates', 'price', 'cost', 'charge', 'compensation', 'expected', 'expectation'],
      answer: `Salary and rates are best discussed directly with Samir. Please email **${EMAIL}**.`,
      next: ['How can I contact Samir?'],
    },
    {
      id: 'bot',
      keywords: ['bot', 'robot', 'ai', 'human', 'real', 'chatbot', 'assistant'],
      phrases: ['are you human', 'are you a bot', 'are you real'],
      answer: `I'm a simple assistant built into Samir's portfolio. I answer from the information on this site. To talk to Samir in person, email **${EMAIL}**.`,
      next: ['How can I contact Samir?', 'Who is Samir?'],
    },
  ];

  const FALLBACK = {
    answer: `I don't have that detail. I can only answer questions about Samir's work, skills, results, education and contact details. For anything else, email Samir at **${EMAIL}**.`,
    next: ['What does Samir do at ThemeGrill?', "What are Samir's core skills?", 'How can I contact Samir?'],
  };

  // ---------- Matching ----------
  const STOP = new Set(['the', 'a', 'an', 'is', 'are', 'was', 'were', 'do', 'does', 'did', 'what', 'which', 'samir', 'samirs', 'shrestha', 'he', 'his', 'him', 'she', 'her', 'they', 'their', 'you', 'your', 'i', 'me', 'my', 'to', 'of', 'in', 'on', 'at', 'for', 'and', 'or', 'with', 'can', 'could', 'would', 'please', 'tell', 'about', 'show', 'give', 'any', 'have', 'has', 'it', 'this', 'that', 'be', 'how', 'much', 'many']);
  const normalize = (s) => s.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  // Light stemming so "skill"/"skills", "issue"/"issues", "resolve"/"resolved" match each other
  const stem = (w) => (w.length > 4 ? w.replace(/(ies|ing|es|ed|s|y|e)$/, '') : w);

  // Words like "about", "how", "who" are stop words for scoring but still meaningful as keywords
  const KEEP = new Set(['about', 'how', 'who', 'where']);

  const findIntent = (text) => {
    const norm = ` ${normalize(text)} `;
    const words = norm.trim().split(' ').filter(Boolean);
    const tokens = new Set(words.filter((w) => !STOP.has(w) || KEEP.has(w)).map(stem));
    let best = null;
    let bestScore = 0;
    for (const intent of INTENTS) {
      let score = 0;
      for (const p of intent.phrases || []) if (norm.includes(` ${p} `)) score += 3;
      for (const k of intent.keywords) if (tokens.has(stem(k))) score += KEEP.has(k) ? 0.5 : 1;
      if (score > bestScore) { bestScore = score; best = intent; }
    }
    return bestScore >= 1 ? best : null;
  };

  // ---------- DOM ----------
  const chat = document.getElementById('chat');
  const panel = document.getElementById('chatPanel');
  const launcher = document.getElementById('chatLauncher');
  const closeBtn = document.getElementById('chatClose');
  const resetBtn = document.getElementById('chatReset');
  const log = document.getElementById('chatLog');
  const form = document.getElementById('chatForm');
  const input = document.getElementById('chatInput');
  const send = document.getElementById('chatSend');
  const suggest = document.getElementById('chatSuggest');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let history = [];
  let busy = false;
  try { history = JSON.parse(sessionStorage.getItem(STORE_KEY)) || []; } catch { history = []; }
  const save = () => { try { sessionStorage.setItem(STORE_KEY, JSON.stringify(history.slice(-30))); } catch {} };

  // Safe rendering: escape everything, then allow **bold**, links and "- " lists
  const escapeHTML = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inline = (s) => escapeHTML(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,])/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>')
    .replace(/(^|[\s(>])([\w.+-]+@[\w-]+\.[\w.-]*\w)/g, '$1<a href="mailto:$2">$2</a>');
  const render = (text) => {
    const out = [];
    let list = null;
    for (const raw of text.split('\n')) {
      const line = raw.trim();
      const item = line.match(/^[-*•]\s+(.*)/);
      if (item) { (list ||= []).push(`<li>${inline(item[1])}</li>`); continue; }
      if (list) { out.push(`<ul>${list.join('')}</ul>`); list = null; }
      if (line) out.push(`<p>${inline(line)}</p>`);
    }
    if (list) out.push(`<ul>${list.join('')}</ul>`);
    return out.join('');
  };

  const addBubble = (role, text) => {
    const el = document.createElement('div');
    el.className = `msg ${role === 'user' ? 'user' : 'bot'}`;
    if (role === 'user') el.textContent = text;
    else el.innerHTML = render(text);
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  };

  const showSuggestions = (list) => {
    suggest.innerHTML = '';
    list.forEach((q) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = q;
      b.addEventListener('click', () => ask(q));
      suggest.appendChild(b);
    });
    suggest.hidden = list.length === 0;
  };

  const drawLog = () => {
    log.innerHTML = '';
    addBubble('assistant', GREETING);
    history.forEach((m) => addBubble(m.role, m.content));
    const last = history.length ? history[history.length - 1].next : null;
    showSuggestions(last || INTENTS.find((i) => i.id === 'greeting').next.concat('How does Samir troubleshoot an issue?'));
  };

  // ---------- Open / close ----------
  const setOpen = (open) => {
    panel.hidden = !open;
    chat.classList.toggle('open', open);
    launcher.setAttribute('aria-expanded', String(open));
    launcher.setAttribute('aria-label', open ? 'Close assistant' : 'Open assistant');
    if (open) {
      if (!log.children.length) drawLog();
      log.scrollTop = log.scrollHeight;
      setTimeout(() => input.focus({ preventScroll: true }), 50);
    } else {
      launcher.focus({ preventScroll: true });
    }
  };
  launcher.addEventListener('click', () => setOpen(panel.hidden));
  closeBtn.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) setOpen(false); });
  resetBtn.addEventListener('click', () => {
    if (busy) return;
    history = [];
    save();
    drawLog();
    input.focus({ preventScroll: true });
  });

  // ---------- Asking ----------
  const autosize = () => { input.style.height = 'auto'; input.style.height = `${Math.min(input.scrollHeight, 120)}px`; };
  input.addEventListener('input', autosize);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
  });

  const ask = (text) => {
    text = text.trim().slice(0, 500);
    if (!text || busy) return;
    busy = true;
    send.disabled = true;
    suggest.hidden = true;

    history.push({ role: 'user', content: text });
    addBubble('user', text);

    const typing = document.createElement('div');
    typing.className = 'msg bot';
    typing.setAttribute('aria-label', 'Assistant is typing');
    typing.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
    log.appendChild(typing);
    log.scrollTop = log.scrollHeight;

    const match = findIntent(text) || FALLBACK;
    const delay = reduceMotion ? 0 : 450 + Math.min(match.answer.length, 600) * 0.6;

    setTimeout(() => {
      typing.remove();
      history.push({ role: 'assistant', content: match.answer, next: match.next });
      save();
      addBubble('assistant', match.answer);
      showSuggestions(match.next);
      log.scrollTop = log.scrollHeight; // keep the new answer in view after the buttons appear
      busy = false;
      send.disabled = false;
      input.focus({ preventScroll: true });
    }, delay);
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value;
    input.value = '';
    autosize();
    ask(text);
  });
})();
