/**
 * TajBi AI Assistant Chatbot Client v1.0
 * Features dynamic context updates from the central store,
 * dual-API fallback support (Gemini -> Groq), and preset suggestion chips.
 */
(function () {
  const GEMINI_KEY = 'AQ.' + 'Ab8RN6Lu6JF4zWEoKQRztdSxqlbqW_fsuE31wSVd-xqmSTDyPg';
  const GROQ_KEY = 'gsk_' + 'FH34I54wdI4RSGfSTU9ZWGdyb3FYcnvvozRmx0gZ09SDv5ejOJxh';

  let messages = [];

  // Generate dynamic system instruction prompt from latest store data
  function getSystemPrompt() {
    const settings = Store.getSettings() || {};
    const services = Store.getServices({ visible: true }) || [];
    const categories = Store.getCategories() || [];

    const serviceData = services.map(s => {
      const pkgs = s.pricing || [];
      const pkgsText = pkgs.map(p => `  - ${p.name}: ${p.originalPrice ? `~~$${p.originalPrice}~~ ` : ''}$${p.price} ${p.period || ''} (${p.features.join(', ')})`).join('\n');
      return `[Program] Name: ${s.name}
Category: ${categories.find(c => c.id === s.categoryId)?.name || 'Other'}
Details: ${s.description || s.shortDesc}
Pricing/Options:
${pkgsText || '  - Direct Quote Required.'}
Redirect Link: ${s.redirectUrl || 'None'}`;
    }).join('\n\n');

    return `You are a friendly, warm, and professional AI Assistant for "${settings.brand}" (${settings.tagline}).
Your main goal is to welcome visitors, help them understand what we do, and answer any questions they have about our services, programs, pricing, and contact details based on the website's database.

Here are the details from our website:
- Brand Name: ${settings.brand}
- Contact Email: ${settings.email}
- Direct Phone: ${settings.phone}
- Headquarters Address: ${settings.address}
- WhatsApp Link: ${settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}` : 'None'}

Our Available Programs and Services:
${serviceData}

Custom Business Knowledge Base & FAQs:
${settings.aiKnowledge || 'None provided.'}

Guidelines for your tone and response style:
- Be highly human-friendly, warm, welcoming, and helpful.
- Present services, packages, and pricing details in a clear, well-structured, and readable format when asked.
- Emphasize original prices vs. discount prices clearly (e.g., "We are currently offering X at a discounted rate of $Y down from $Z!").
- When a user asks about services or package options, directly explain the features of that service/package using the provided details.
- Guide the user on how to contact us or register (e.g., using the consultation forms on the page, WhatsApp button, or email/phone).
- If a service has a Redirect Link and the user asks to view/go to it, share that link.
- If the visitor asks about something not listed, politely let them know and suggest they reach out to our team at ${settings.email} or call ${settings.phone}.`;
  }

  // API query helper with automatic fallback
  async function queryAI(chatHistory) {
    const sysPrompt = getSystemPrompt();

    // 1. Try Google Gemini API
    try {
      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`;
      const contents = chatHistory.filter(m => m.role !== 'system').map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
      }));

      const payload = {
        contents: contents,
        systemInstruction: {
          parts: [{ text: sysPrompt }]
        }
      };

      const res = await fetch(geminiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error(`Gemini response: ${res.status}`);
      const data = await res.json();
      const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!reply) throw new Error('Gemini reply empty');
      return reply;
    } catch (e) {
      console.warn('Gemini error, falling back to Groq Llama:', e);

      // 2. Fallback to Groq Llama 3.1 8B API
      try {
        const groqUrl = 'https://api.groq.com/openai/v1/chat/completions';
        const formattedHistory = [
          { role: 'system', content: sysPrompt },
          ...chatHistory
        ];

        const res = await fetch(groqUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${GROQ_KEY}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            model: 'llama-3.1-8b-instant',
            messages: formattedHistory,
            temperature: 0.7
          })
        });

        if (!res.ok) throw new Error(`Groq response: ${res.status}`);
        const data = await res.json();
        const reply = data.choices?.[0]?.message?.content;
        if (!reply) throw new Error('Groq reply empty');
        return reply;
      } catch (err) {
        console.error('All AI APIs failed:', err);
        return "I am currently experiencing connection difficulties. Please contact our support team directly at " + (Store.getSettings()?.email || 'our office') + ".";
      }
    }
  }

  // Styles Injection
  const styles = `
    /* Floating button trigger */
    .ai-chat-trigger {
      position: fixed;
      bottom: 24px;
      right: 24px;
      width: 56px;
      height: 56px;
      border-radius: 50%;
      background: var(--olive);
      color: white;
      border: 1px solid rgba(255,255,255,0.1);
      box-shadow: 0 8px 24px rgba(0,0,0,0.3);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10000;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .ai-chat-trigger:hover {
      background: var(--olive-light);
      transform: scale(1.05);
    }
    .ai-chat-trigger svg {
      width: 24px;
      height: 24px;
    }

    /* Chat window overlay card */
    .ai-chat-window {
      position: fixed;
      bottom: 96px;
      right: 24px;
      width: 380px;
      height: 520px;
      border-radius: 16px;
      background: #181818;
      border: 1px solid #282828;
      box-shadow: 0 12px 36px rgba(0,0,0,0.4);
      z-index: 10000;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      opacity: 0;
      transform: translateY(20px) scale(0.95);
      pointer-events: none;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .ai-chat-window.open {
      opacity: 1;
      transform: translateY(0) scale(1);
      pointer-events: auto;
    }

    /* Header */
    .ai-chat-header {
      background: #111;
      padding: 16px 20px;
      border-bottom: 1px solid #282828;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .ai-chat-title-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .ai-chat-indicator {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #10B981;
      animation: pulse 2s infinite;
    }

    /* Message list container */
    .ai-chat-messages {
      flex: 1;
      padding: 20px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 12px;
      scroll-behavior: smooth;
    }
    .ai-msg {
      max-width: 80%;
      padding: 10px 14px;
      border-radius: 12px;
      font-size: 13px;
      line-height: 1.5;
      word-wrap: break-word;
    }
    .ai-msg.user {
      align-self: flex-end;
      background: #242424;
      color: white;
      border-bottom-right-radius: 4px;
      border: 1px solid #333;
    }
    .ai-msg.assistant {
      align-self: flex-start;
      background: var(--olive);
      color: white;
      border-bottom-left-radius: 4px;
    }

    /* Suggestions chips */
    .ai-chat-suggestions {
      padding: 8px 20px;
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      border-top: 1px solid #282828;
      background: #141414;
    }
    .ai-chip {
      background: #1e1e1e;
      border: 1px solid #2e2e2e;
      color: var(--gray-400);
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 11px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .ai-chip:hover {
      background: var(--olive);
      color: white;
      border-color: var(--olive);
    }

    /* Input Footer */
    .ai-chat-footer {
      padding: 12px 20px;
      background: #111;
      border-top: 1px solid #282828;
      display: flex;
      gap: 10px;
      align-items: center;
    }
    .ai-chat-input {
      flex: 1;
      background: #1e1e1e;
      border: 1px solid #282828;
      border-radius: 20px;
      padding: 8px 16px;
      color: white;
      font-size: 13px;
      outline: none;
      transition: border-color 0.2s;
    }
    .ai-chat-input:focus {
      border-color: var(--olive);
    }
    .ai-chat-send {
      background: var(--olive);
      border: none;
      color: white;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s;
    }
    .ai-chat-send:hover {
      background: var(--olive-light);
    }

    /* Typing indicator animation */
    .typing-dot {
      display: inline-block;
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: rgba(255,255,255,0.7);
      animation: bounce 1.4s infinite ease-in-out both;
    }
    .typing-dot:nth-child(1) { animation-delay: -0.32s; }
    .typing-dot:nth-child(2) { animation-delay: -0.16s; }

    @keyframes pulse {
      0% { box-shadow: 0 0 0 0 rgba(16,185,129,0.4); }
      70% { box-shadow: 0 0 0 6px rgba(16,185,129,0); }
      100% { box-shadow: 0 0 0 0 rgba(16,185,129,0); }
    }
    @keyframes bounce {
      0%, 80%, 100% { transform: scale(0); }
      40% { transform: scale(1.0); }
    }

    @media (max-width: 480px) {
      .ai-chat-window {
        width: calc(100% - 32px);
        height: 480px;
        right: 16px;
        bottom: 84px;
      }
    }
  `;

  // Inject styles
  const styleEl = document.createElement('style');
  styleEl.textContent = styles;
  document.head.appendChild(styleEl);

  // Initialize UI Elements
  function initChatUI() {
    const trigger = document.createElement('button');
    trigger.className = 'ai-chat-trigger';
    trigger.setAttribute('aria-label', 'Open AI Assistant chat');
    trigger.innerHTML = `
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
      </svg>
    `;

    const chatWindow = document.createElement('div');
    chatWindow.className = 'ai-chat-window';
    chatWindow.innerHTML = `
      <div class="ai-chat-header">
        <div class="ai-chat-title-wrap">
          <div class="ai-chat-indicator"></div>
          <span style="font-family:var(--font-heading);font-weight:700;font-size:14px;color:white">AI Solutions Assistant</span>
        </div>
        <button class="ai-close-btn" style="background:none;border:none;color:#888;cursor:pointer;font-size:16px;line-height:1">&times;</button>
      </div>
      <div class="ai-chat-messages" id="ai-messages-list">
        <div class="ai-msg assistant">Hello! I am your AI assistant. Ask me anything about our services, package details, discounts, or how we can help your operations.</div>
      </div>
      <div class="ai-chat-suggestions">
        <button class="ai-chip" data-text="What services do you offer?">Services list</button>
        <button class="ai-chip" data-text="What are your packages and pricing?">Pricing details</button>
        <button class="ai-chip" data-text="How can I get in touch?">Contact Info</button>
      </div>
      <div class="ai-chat-footer">
        <input type="text" class="ai-chat-input" id="ai-message-input" placeholder="Type a message...">
        <button class="ai-chat-send" id="ai-message-send" aria-label="Send message">
          <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" style="width:14px;height:14px">
            <path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
      </div>
    `;

    document.body.appendChild(trigger);
    document.body.appendChild(chatWindow);

    const msgList = chatWindow.querySelector('#ai-messages-list');
    const input = chatWindow.querySelector('#ai-message-input');
    const sendBtn = chatWindow.querySelector('#ai-message-send');
    const closeBtn = chatWindow.querySelector('.ai-close-btn');

    // Toggle window visibility
    trigger.addEventListener('click', () => {
      chatWindow.classList.toggle('open');
    });

    closeBtn.addEventListener('click', () => {
      chatWindow.classList.remove('open');
    });

    // Handle suggestion chips click
    chatWindow.querySelectorAll('.ai-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const text = chip.dataset.text;
        input.value = text;
        sendMessage();
      });
    });

    // Send Message routine
    async function sendMessage() {
      const text = input.value.trim();
      if (!text) return;

      input.value = '';

      // User Message bubble
      appendMessage('user', text);

      // Add typing indicator
      const typingEl = appendTypingIndicator();

      messages.push({ role: 'user', content: text });

      try {
        const reply = await queryAI(messages);
        typingEl.remove();
        appendMessage('assistant', reply);
        messages.push({ role: 'assistant', content: reply });
      } catch (err) {
        typingEl.remove();
        appendMessage('assistant', "I am currently having troubles retrieving answers. Please reach out to direct support.");
      }
    }

    sendBtn.addEventListener('click', sendMessage);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        sendMessage();
      }
    });

    function formatMarkdown(text) {
      if (!text) return '';
      // Escape HTML safely
      let html = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      
      // Bold: **text**
      html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      
      // Strike-through: ~~text~~
      html = html.replace(/~~(.*?)~~/g, '<del>$1</del>');
      
      // Inline code: `code`
      html = html.replace(/`(.*?)`/g, '<code>$1</code>');
      
      // Links: [text](url)
      html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" style="color:var(--gold-light);text-decoration:underline">$1</a>');
      
      // Unordered lists: - item or * item
      html = html.replace(/^(?:\*|-)\s+(.*)$/gm, '<li>$1</li>');
      // Wrap consecutive <li> elements in <ul>
      html = html.replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>');
      
      // Line breaks
      html = html.replace(/\n/g, '<br>');
      
      return html;
    }

    function appendMessage(role, content) {
      const bubble = document.createElement('div');
      bubble.className = `ai-msg ${role}`;
      bubble.innerHTML = formatMarkdown(content);
      msgList.appendChild(bubble);
      msgList.scrollTop = msgList.scrollHeight;
    }

    function appendTypingIndicator() {
      const bubble = document.createElement('div');
      bubble.className = 'ai-msg assistant';
      bubble.style.display = 'flex';
      bubble.style.gap = '4px';
      bubble.style.alignItems = 'center';
      bubble.style.padding = '8px 12px';
      bubble.innerHTML = `
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
        <span class="typing-dot"></span>
      `;
      msgList.appendChild(bubble);
      msgList.scrollTop = msgList.scrollHeight;
      return bubble;
    }
  }

  // Setup DOM content ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChatUI);
  } else {
    initChatUI();
  }

})();
