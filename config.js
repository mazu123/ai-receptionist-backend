window.ReceptionistConfig = {
  businessName: "Acme Concierge",
  subtitle: "Ask about hours, services, contact, or book an appointment.",
  ownerEmail: "owner@acmeconcierge.com",
  businessEmail: "info@acmeconcierge.com",
  emailSubject: "New lead from Acme Concierge receptionist",
  leadSendEndpoint: "http://localhost:3000/api/send-lead",
  keywordsForLead: ['book', 'appointment', 'call me', 'price', 'services'],
  leadFields: [
    { name: 'fullName', label: 'Full Name', type: 'text' },
    { name: 'contact', label: 'Phone or Email', type: 'text' },
    { name: 'message', label: 'Question or details', type: 'textarea' },
  ],
};
