const chatToggle = document.getElementById('chatToggle');
const chatPanel = document.getElementById('chatPanel');
const chatMessages = document.getElementById('chatMessages');
const leadFormPanel = document.getElementById('leadFormPanel');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const closeChat = document.getElementById('closeChat');
const chatTitle = document.getElementById('chatTitle');
const chatSubtitle = document.getElementById('chatSubtitle');

const config = window.ReceptionistConfig || {};
const leadEndpoint = config.leadSendEndpoint || 'https://example.com/api/send-lead';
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
    reply: 'You can reach us at (555) 123-4567 or reception@example.com. We are happy to help with questions and bookings.',
  },
  {
    keywords: ['appointment', 'book', 'reserve', 'schedule'],
    reply: 'To book an appointment, please tell me the service you need and your preferred date. I can help you get started with our available options.',
  },
  {
    keywords: ['services', 'offer', 'help', 'assist'],
    reply: 'We offer guided tours, visitor registration, meeting room support, and guest assistance. Ask me about any service and I can share more details.',
  },
  {
    keywords: ['wifi', 'internet', 'network'],
    reply: 'Yes, we provide complimentary guest Wi-Fi. The network is easy to connect to and the password is available at reception.',
  },
  {
    keywords: ['covid', 'health', 'safety', 'procedure'],
    reply: 'We follow standard health and safety protocols. Please sanitize your hands at the entrance and wear a mask if you feel more comfortable.',
  },
];

const fallbackReplies = [
  'I can help with business hours, location, contact info, services, wifi, and appointments. What would you like to know?',
  'I’m here to help! Ask me about hours, location, contact details, or how to make an appointment.',
  'Please tell me your question again and I’ll do my best to help with receptionist info.',
];

function appendMessage(text, type) {
  const messageEl = document.createElement('div');
  messageEl.className = `message ${type}`;
  messageEl.textContent = text;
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

  if (bestMatch) {
    return bestMatch;
  }

  return fallbackReplies[Math.floor(Math.random() * fallbackReplies.length)];
}

function shouldCollectLead(message) {
  const normalized = message.toLowerCase();
  const keywords = Array.isArray(config.keywordsForLead) ? config.keywordsForLead : [];
  return keywords.some((keyword) => normalized.includes(keyword));
}

function createLeadForm() {
  leadFormPanel.innerHTML = '';
  const form = document.createElement('form');
  form.className = 'lead-form';

  config.leadFields.forEach((field) => {
    const group = document.createElement('div');
    group.className = 'lead-form-group';

    const label = document.createElement('label');
    label.setAttribute('for', field.name);
    label.textContent = field.label;

    let input;
    if (field.type === 'textarea') {
      input = document.createElement('textarea');
      input.rows = 4;
    } else {
      input = document.createElement('input');
      input.type = field.type;
    }

    input.id = field.name;
    input.name = field.name;
    input.required = true;
    group.appendChild(label);
    group.appendChild(input);
    form.appendChild(group);
  });

  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.textContent = 'Send request';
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
  const payload = {
    businessName: config.businessName,
    ownerEmail: config.ownerEmail,
    businessEmail: config.businessEmail,
    subject: config.emailSubject,
    lead: formData,
  };

  appendMessage('Thanks! I’m sending your request to the business owner now.', 'bot');
  leadFormPanel.hidden = true;
  leadFormPanel.innerHTML = '';

  fetch(leadEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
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

function applyConfig() {
  chatTitle.textContent = config.businessName || 'Receptionist';
  chatSubtitle.textContent = config.subtitle || 'Ask about hours, services, contact, and more.';
}

applyConfig();
appendMessage(`Hello! I’m your virtual receptionist for ${config.businessName || 'the business'}. Ask me about hours, location, contact, services, or booking.`, 'bot');
