// AI assistant widget. Talks only to the chat function; the API key stays on the server.
(() => {
  // Where the chat function runs:
  // - Live site: /api/chat on the same domain, answered by the Cloudflare Worker.
  // - Local preview that isn't the chat server (Live Server, file): the local `npm run dev` server.
  const LOCAL_PREVIEW = location.protocol === 'file:' ||
    (['localhost', '127.0.0.1'].includes(location.hostname) && location.port !== '3000');
  const ENDPOINT = LOCAL_PREVIEW ? 'http://localhost:3000/api/chat' : '/api/chat';
  const STORE_KEY = 'samir-chat-v1';
  const GREETING = "Hi! I'm Samir's AI assistant. Ask me about Samir's experience, skills or how Samir approaches technical support.";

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

  let history = [];
  let busy = false;
  try { history = JSON.parse(sessionStorage.getItem(STORE_KEY)) || []; } catch { history = []; }
  const save = () => { try { sessionStorage.setItem(STORE_KEY, JSON.stringify(history.slice(-30))); } catch {} };

  // ---------- Safe rendering: escape everything, then allow **bold**, links and "- " lists ----------
  const escapeHTML = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inline = (s) => escapeHTML(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,])/g, '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>')
    .replace(/(^|[\s(])([\w.+-]+@[\w-]+\.[\w.-]*\w)/g, '$1<a href="mailto:$2">$2</a>');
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

  const addBubble = (role, text, extraClass = '') => {
    const el = document.createElement('div');
    el.className = `msg ${role === 'user' ? 'user' : 'bot'} ${extraClass}`.trim();
    if (role === 'user') el.textContent = text;
    else el.innerHTML = render(text);
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  };

  const drawLog = () => {
    log.innerHTML = '';
    addBubble('assistant', GREETING);
    history.forEach((m) => addBubble(m.role, m.content));
    suggest.hidden = history.length > 0;
  };

  // ---------- Open / close ----------
  const setOpen = (open) => {
    panel.hidden = !open;
    chat.classList.toggle('open', open);
    launcher.setAttribute('aria-expanded', String(open));
    launcher.setAttribute('aria-label', open ? 'Close AI assistant' : 'Open AI assistant');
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
    input.focus();
  });

  // ---------- Sending ----------
  const autosize = () => { input.style.height = 'auto'; input.style.height = `${Math.min(input.scrollHeight, 120)}px`; };
  input.addEventListener('input', autosize);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
  });

  const ask = async (text) => {
    text = text.trim().slice(0, 1000);
    if (!text || busy) return;
    busy = true;
    send.disabled = true;
    suggest.hidden = true;

    history.push({ role: 'user', content: text });
    save();
    addBubble('user', text);

    const typing = document.createElement('div');
    typing.className = 'msg bot';
    typing.setAttribute('aria-label', 'Assistant is typing');
    typing.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
    log.appendChild(typing);
    log.scrollTop = log.scrollHeight;

    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history.slice(-16) }),
      });
      const data = await res.json().catch(() => ({}));
      typing.remove();
      if (!res.ok || !data.reply) throw new Error(data.error || 'Something went wrong.');
      history.push({ role: 'assistant', content: data.reply });
      save();
      addBubble('assistant', data.reply);
    } catch (err) {
      typing.remove();
      // Drop the unanswered question so the next request stays a valid conversation
      history.pop();
      save();
      const msg = err instanceof TypeError
        ? (LOCAL_PREVIEW
          ? 'The local chat server isn\'t running. In a terminal in the project folder, run **npm run dev**, then try again.'
          : "I couldn't reach the server. Check your connection, or email sht.samir13@gmail.com.")
        : err.message;
      addBubble('assistant', msg, 'error');
      input.value = input.value || text;
      autosize();
    } finally {
      busy = false;
      send.disabled = false;
      input.focus();
    }
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value;
    input.value = '';
    autosize();
    ask(text);
  });
  suggest.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => ask(b.textContent)));
})();
