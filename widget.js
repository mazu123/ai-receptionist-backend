(function () {
  const defaultConfig = {
    businessName: 'Receptionist',
    subtitle: 'Ask about hours, services, contact, and more.',
    ownerEmail: 'owner@example.com',
    businessEmail: 'reception@example.com',
    emailSubject: 'New lead from website receptionist',
    leadSendEndpoint: 'http://localhost:3000/api/send-lead',
    keywordsForLead: ['book', 'appointment', 'call me', 'price', 'services'],
    leadFields: [
      { name: 'fullName', label: 'Full Name', type: 'text' },
      { name: 'contact', label: 'Phone or Email', type: 'text' },
      { name: 'message', label: 'Question or details', type: 'textarea' },
    ],
  };

  const widgetCSS = `:root {
  --bg: #f4f7ff;
  --panel: #ffffff;
  --primary: #3b61ff;
  --primary-soft: #edf1ff;
  --text: #1f2640;
  --muted: #65708a;
  --border: #d8dceb;
  --shadow: 0 32px 90px rgba(23, 56, 173, 0.12);
}

.receptionist-widget {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 999999;
  font-size: 14px;
  font-family: Inter, system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
}

.chat-toggle,
.close-btn,
.chat-form button {
  border: none;
  cursor: pointer;
}

.chat-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 140px;
  padding: 14px 18px;
  border-radius: 999px;
  background: linear-gradient(135deg, #5165ff 0%, #3b61ff 100%);
  color: white;
  font-weight: 600;
  box-shadow: var(--shadow);
}

.chat-panel {
  width: min(360px, calc(100vw - 32px));
  max-height: 520px;
  margin-top: 12px;
  border-radius: 28px;
  background: var(--panel);
  border: 1px solid var(--border);
  box-shadow: var(--shadow);
  overflow: hidden;
  display: none;
  flex-direction: column;
}

.chat-panel.open {
  display: flex;
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 20px;
  background: #f7f9ff;
}

.chat-header strong {
  display: block;
  font-size: 16px;
  margin-bottom: 4px;
}

.chat-header span {
  color: var(--muted);
  font-size: 13px;
}

.close-btn {
  width: 36px;
  height: 36px;
  border-radius: 14px;
  background: white;
  color: var(--text);
  font-size: 18px;
  box-shadow: inset 0 0 0 1px rgba(16, 24, 40, 0.08);
}

.chat-messages {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
  min-height: 260px;
  max-height: 240px;
}

.lead-form-panel {
  padding: 0 16px 16px;
}

.lead-form {
  display: grid;
  gap: 12px;
}

.lead-form-group {
  display: grid;
  gap: 6px;
}

.lead-form label {
  font-size: 13px;
  color: var(--muted);
}

.lead-form input,
.lead-form textarea {
  width: 100%;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-radius: 16px;
  outline: none;
  font-size: 14px;
}

.lead-form textarea {
  resize: vertical;
  min-height: 90px;
}

.lead-form button {
  width: 100%;
  padding: 14px 18px;
  border-radius: 18px;
  background: var(--primary);
  color: white;
  font-weight: 600;
  border: none;
  cursor: pointer;
}

.message {
  max-width: 90%;
  line-height: 1.6;
  padding: 14px 16px;
  border-radius: 18px;
}

.message.user {
  align-self: flex-end;
  background: var(--primary);
  color: white;
  border-bottom-right-radius: 6px;
}

.message.bot {
  align-self: flex-start;
  background: var(--primary-soft);
  color: var(--text);
  border-bottom-left-radius: 6px;
}

.chat-form {
  display: flex;
  gap: 10px;
  padding: 16px;
  border-top: 1px solid var(--border);
  background: #ffffff;
}

.chat-form input {
  flex: 1;
  min-width: 0;
  padding: 14px 16px;
  border: 1px solid var(--border);
  border-radius: 18px;
  outline: none;
  font-size: 14px;
}

.chat-form button {
  padding: 14px 18px;
  border-radius: 18px;
  background: var(--primary);
  color: white;
  font-weight: 600;
}

.chat-form input:focus,
.chat-form button:focus,
.chat-toggle:focus,
.close-btn:focus {
  outline: 2px solid rgba(59, 97, 255, 0.28);
  outline-offset: 2px;
}

@media (max-width: 420px) {
  .receptionist-widget {
    right: 12px;
    bottom: 12px;
  }
}
`;

  function injectStyles() {
    if (window.__ReceptionistWidgetStylesInjected) {
      return;
    }
    const style = document.createElement('style');
    style.textContent = widgetCSS;
    document.head.appendChild(style);
    window.__ReceptionistWidgetStylesInjected = true;
  }

  function createElement(tag, attrs = {}, children = []) {
    const el = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => {
      if (key === 'className') {
        el.className = value;
      } else if (key === 'textContent') {
        el.textContent = value;
      } else if (key.startsWith('aria')) {
        el.setAttribute(key, value);
      } else if (key === 'html') {
        el.innerHTML = value;
      } else {
        el.setAttribute(key, value);
      }
    });

    (Array.isArray(children) ? children : [children]).forEach((child) => {
      if (child) el.appendChild(child);
    });
    return el;
  }

  function mergeConfig(customConfig) {
    return Object.assign({}, defaultConfig, customConfig || {});
  }

  function initReceptionistWidget(customConfig) {
    const config = mergeConfig(customConfig || window.ReceptionistConfig);
    injectStyles();

    const root = document.createElement('div');
    root.className = 'receptionist-widget';
    root.id = config.containerId || 'receptionist-widget-root';

    const chatToggle = createElement('button', {
      type: 'button',
      className: 'chat-toggle',
      id: 'chatToggle',
      ariaExpanded: 'false',
      textContent: config.toggleText || 'Receptionist',
    });

    const chatTitle = createElement('strong', {
      id: 'chatTitle',
      textContent: config.businessName,
    });
    const chatSubtitle = createElement('span', {
      id: 'chatSubtitle',
      textContent: config.subtitle,
    });

    const closeChat = createElement('button', {
      type: 'button',
      className: 'close-btn',
      id: 'closeChat',
      ariaLabel: 'Close chat',
      textContent: '✕',
    });

    const chatHeader = createElement('div', { className: 'chat-header' }, [
      createElement('div', {}, [chatTitle, chatSubtitle]),
      closeChat,
    ]);

    const chatMessages = createElement('div', {
      className: 'chat-messages',
      id: 'chatMessages',
      'aria-live': 'polite',
    });

    const leadFormPanel = createElement('div', {
      className: 'lead-form-panel',
      id: 'leadFormPanel',
    });
    leadFormPanel.hidden = true;

    const chatInput = createElement('input', {
      type: 'text',
      id: 'chatInput',
      placeholder: 'Type a question...',
      autocomplete: 'off',
    });

    const chatForm = createElement('form', { className: 'chat-form', id: 'chatForm' }, [
      chatInput,
      createElement('button', { type: 'submit', textContent: 'Send' }),
    ]);

    const chatPanel = createElement('div', {
      className: 'chat-panel',
      id: 'chatPanel',
      ariaHidden: 'true',
    }, [chatHeader, chatMessages, leadFormPanel, chatForm]);

    root.appendChild(chatToggle);
    root.appendChild(chatPanel);
    document.body.appendChild(root);

    const responses = [
      {
        keywords: ['hours', 'open', 'opening', 'close', 'closed', 'schedule'],
        reply: 'We are open Monday through Friday from 8:30 AM to 6:00 PM, and Saturday from 9:00 AM to 2:00 PM. We are closed on Sundays.',
      },
      {
        keywords: ['location', 'address', 'where', 'parking'],
        reply: 'Our reception desk is located at 123 Main Street, Suite 204. Visitor parking is available in the lot behind the building.',
      },
      {
        keywords: ['contact', 'phone', 'email', 'call', 'reach'],
        reply: `You can reach us at ${config.businessEmail} or by using the contact details on our website.`,
      },
      {
        keywords: ['appointment', 'book', 'reserve', 'schedule'],
        reply: 'To book an appointment, please share the service you need and your preferred date. I can help get that request started.',
      },
      {
        keywords: ['services', 'offer', 'help', 'assist'],
        reply: 'We provide a range of services. Ask me about the service you are interested in and I can share more details.',
      },
      {
        keywords: ['wifi', 'internet', 'network'],
        reply: 'Yes, we provide complimentary guest Wi-Fi. The network information is available at reception.',
      },
      {
        keywords: ['covid', 'health', 'safety', 'procedure'],
        reply: 'We follow health and safety protocols. Please let us know if you would like extra assistance when you arrive.',
      },
    ];

    const fallbackReplies = [
      'I can help with business hours, location, contact info, services, wifi, and appointments. What would you like to know?',
      'I’m here to help! Ask me about hours, location, contact details, or how to make an appointment.',
      'Please tell me your question again and I’ll do my best to help with receptionist info.',
    ];

    function appendMessage(text, type) {
      const messageEl = createElement('div', { className: `message ${type}`, textContent: text });
      chatMessages.appendChild(messageEl);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function getReceptionistReply(message) {
      const normalized = message.toLowerCase();
      let bestMatch = null;
      let matchedKeywords = 0;

      responses.forEach((response) => {
        const matches = response.keywords.filter((keyword) => normalized.includes(keyword));
        if (matches.length > matchedKeywords) {
          bestMatch = response.reply;
          matchedKeywords = matches.length;
        }
      });

      return bestMatch || fallbackReplies[Math.floor(Math.random() * fallbackReplies.length)];
    }

    function shouldCollectLead(message) {
      const normalized = message.toLowerCase();
      return Array.isArray(config.keywordsForLead) && config.keywordsForLead.some((keyword) => normalized.includes(keyword));
    }

    function createLeadForm() {
      leadFormPanel.innerHTML = '';
      const form = createElement('form', { className: 'lead-form' });

      (Array.isArray(config.leadFields) ? config.leadFields : defaultConfig.leadFields).forEach((field) => {
        const group = createElement('div', { className: 'lead-form-group' });
        const label = createElement('label', { for: field.name, textContent: field.label });
        let input;

        if (field.type === 'textarea') {
          input = createElement('textarea', { id: field.name, name: field.name, rows: 4 });
        } else {
          input = createElement('input', { type: field.type || 'text', id: field.name, name: field.name });
        }

        input.required = true;
        group.appendChild(label);
        group.appendChild(input);
        form.appendChild(group);
      });

      const submit = createElement('button', { type: 'submit', textContent: 'Send request' });
      form.appendChild(submit);

      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const formData = Object.fromEntries(new FormData(form).entries());
        submitLead(formData);
      });

      leadFormPanel.appendChild(form);
      leadFormPanel.hidden = false;
    }

    function submitLead(formData) {
      appendMessage('Thanks! I’m sending your request to the business owner now.', 'bot');
      leadFormPanel.hidden = true;
      leadFormPanel.innerHTML = '';

      fetch(config.leadSendEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: config.businessName,
          ownerEmail: config.ownerEmail,
          businessEmail: config.businessEmail,
          subject: config.emailSubject,
          lead: formData,
        }),
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error('Network response was not ok');
          }
          appendMessage('Your request has been sent successfully. Someone will contact you shortly.', 'bot');
        })
        .catch(() => {
          appendMessage('There was a problem sending your request. Please try again or contact the business directly.', 'bot');
        });
    }

    function openChat() {
      chatPanel.classList.add('open');
      chatToggle.setAttribute('aria-expanded', 'true');
      chatPanel.setAttribute('aria-hidden', 'false');
      chatInput.focus();
    }

    function closeChatPanel() {
      chatPanel.classList.remove('open');
      chatToggle.setAttribute('aria-expanded', 'false');
      chatPanel.setAttribute('aria-hidden', 'true');
    }

    chatToggle.addEventListener('click', () => {
      if (chatPanel.classList.contains('open')) {
        closeChatPanel();
      } else {
        openChat();
      }
    });

    closeChat.addEventListener('click', closeChatPanel);

    chatForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const question = chatInput.value.trim();
      if (!question) return;

      appendMessage(question, 'user');
      chatInput.value = '';

      if (shouldCollectLead(question)) {
        appendMessage('I can help you with that. Please provide your details below and we will pass them along to the business owner.', 'bot');
        createLeadForm();
        return;
      }

      setTimeout(() => {
        appendMessage(getReceptionistReply(question), 'bot');
      }, 300);
    });

    chatInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        chatForm.requestSubmit();
      }
    });

    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && chatPanel.classList.contains('open')) {
        closeChatPanel();
      }
    });

    appendMessage(`Hello! I’m your virtual receptionist for ${config.businessName}. Ask me about hours, location, contact, services, or booking.`, 'bot');

    return { openChat, closeChat: closeChatPanel, config };
  }

  window.initReceptionistWidget = initReceptionistWidget;

  if (window.ReceptionistConfig) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => initReceptionistWidget(window.ReceptionistConfig));
    } else {
      initReceptionistWidget(window.ReceptionistConfig);
    }
  }
})();
