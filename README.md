# AI Receptionist Widget

This project includes a reusable receptionist chatbot widget and a backend email endpoint for lead capture.

## Installation

1. Clone or copy the widget files to your website project.
2. Include the widget CSS and script in your page:

```html
<link rel="stylesheet" href="path/to/styles.css" />
<script src="path/to/widget.js"></script>
<script>
  window.ReceptionistConfig = {
    businessName: 'Acme Concierge',
    subtitle: 'Ask about hours, services, contact, or book an appointment.',
    ownerEmail: 'owner@acmeconcierge.com',
    businessEmail: 'info@acmeconcierge.com',
    emailSubject: 'New lead from Acme Concierge receptionist',
    leadSendEndpoint: 'http://localhost:3000/api/send-lead',
    keywordsForLead: ['book', 'appointment', 'call me', 'price', 'services'],
    leadFields: [
      { name: 'fullName', label: 'Full Name', type: 'text' },
      { name: 'contact', label: 'Phone or Email', type: 'text' },
      { name: 'message', label: 'Question or details', type: 'textarea' },
    ],
  };
</script>
```

3. If you need custom placement, add `id="receptionist-widget-root"` to a placeholder div and update `widget.js` to support custom containers.

## Backend Setup

1. Install dependencies:

```sh
npm install
```

2. Configure SMTP in `.env`:

```env
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-smtp-username
SMTP_PASS=your-smtp-password
SMTP_FROM=no-reply@your-domain.com
```

3. Start the backend:

```sh
npm start
```

## Usage

- The widget uses keyword matching to provide instant receptionist answers.
- When users ask about booking, appointments, pricing, or services, it collects lead details and sends them to the configured owner email.

## Customization

- Update `window.ReceptionistConfig` for each site.
- `leadSendEndpoint` can point to any compatible backend email service.

## Notes

- This widget is designed to be embedded on any website with minimal setup.
- The backend can be hosted separately from the frontend widget.
# ai-receptionist-backend
