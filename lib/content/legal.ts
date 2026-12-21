export type ContentBlock =
  | { type: "meta"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "list"; items: string[] };

export type LegalDocument = {
  title: string;
  blocks: ContentBlock[];
};

export const privacyPolicy: LegalDocument = {
  title: "Privacy Policy",
  blocks: [
    {
      type: "meta",
      text: "Effective Date: July 29, 2025 · Last Updated: July 29, 2025",
    },
    {
      type: "paragraph",
      text: "Welcome to ThinkFood. Your privacy is important to us. This Privacy Policy explains how we collect, use, disclose, and protect your information when you visit our website, place an order online, make a reservation, or otherwise interact with us. By using our website, you consent to the practices described in this policy.",
    },
    { type: "heading", level: 2, text: "1. Information We Collect" },
    {
      type: "paragraph",
      text: "We may collect the following types of information:",
    },
    { type: "heading", level: 3, text: "a. Personal Information" },
    {
      type: "paragraph",
      text: "When you interact with us, we may collect personal data such as:",
    },
    {
      type: "list",
      items: [
        "Name",
        "Email address",
        "Phone number",
        "Delivery address",
        "Reservation details (date, time, number of guests)",
        "Payment information (processed through secure third-party providers)",
      ],
    },
    { type: "heading", level: 3, text: "b. Non-Personal Information" },
    {
      type: "paragraph",
      text: "We may also collect non-personal information such as:",
    },
    {
      type: "list",
      items: [
        "Browser type and version",
        "Device type",
        "IP address",
        "Website usage data (pages visited, time spent, etc.)",
        "Cookies and tracking technologies",
      ],
    },
    { type: "heading", level: 2, text: "2. How We Use Your Information" },
    {
      type: "paragraph",
      text: "We use the information we collect to:",
    },
    {
      type: "list",
      items: [
        "Provide and improve our food and dining services",
        "Process reservations and orders",
        "Communicate with you (order confirmations, updates, customer support)",
        "Send promotional emails or SMS (only if you’ve opted in)",
        "Improve website functionality and user experience",
        "Comply with legal obligations",
      ],
    },
    { type: "heading", level: 2, text: "3. Sharing Your Information" },
    {
      type: "paragraph",
      text: "We do not sell or rent your personal information. However, we may share your data with trusted third parties for the following purposes:",
    },
    {
      type: "list",
      items: [
        "Payment processing (e.g., through JazzCash, Easypaisa, or other gateways)",
        "Delivery services (if applicable)",
        "Website hosting and analytics providers",
        "Legal compliance or law enforcement, if required",
      ],
    },
    {
      type: "paragraph",
      text: "All third-party partners are obligated to protect your data in accordance with this policy.",
    },
    { type: "heading", level: 2, text: "4. Cookies and Tracking Technologies" },
    {
      type: "paragraph",
      text: "We use cookies and similar technologies to understand user behavior, analyze website performance, customize content, and enable certain features (e.g., remembering preferences). You may disable cookies in your browser settings, but this could affect certain functionalities on our site.",
    },
    { type: "heading", level: 2, text: "5. Data Security" },
    {
      type: "paragraph",
      text: "We implement appropriate security measures to protect your data from unauthorized access, alteration, disclosure, or destruction. These include SSL encryption, secure hosting environments, and regular website maintenance. However, no system is entirely foolproof. We encourage you to exercise caution when sharing personal data online.",
    },
    { type: "heading", level: 2, text: "6. Your Rights and Choices" },
    {
      type: "paragraph",
      text: "You have the right to access, update, or correct your personal information; withdraw consent for marketing communication; and request deletion of your data (subject to legal or operational obligations). To exercise any of these rights, please contact us at hello@thinkfood.pk.",
    },
    { type: "heading", level: 2, text: "7. Children’s Privacy" },
    {
      type: "paragraph",
      text: "Our website is not intended for children under the age of 13. We do not knowingly collect personal data from minors. If you believe your child has provided us with personal data, please contact us immediately.",
    },
    { type: "heading", level: 2, text: "8. External Links" },
    {
      type: "paragraph",
      text: "Our website may contain links to third-party websites. We are not responsible for their privacy practices. Please review their policies before sharing your information.",
    },
    { type: "heading", level: 2, text: "9. Changes to This Privacy Policy" },
    {
      type: "paragraph",
      text: "We may update this Privacy Policy from time to time. The latest version will always be posted on our website. Continued use of our services after changes means you accept the updated policy.",
    },
    { type: "heading", level: 2, text: "10. Contact Us" },
    {
      type: "paragraph",
      text: "If you have any questions about this Privacy Policy or how we handle your data, please contact ThinkFood, Karachi, Pakistan at hello@thinkfood.pk.",
    },
  ],
};

export const termsConditions: LegalDocument = {
  title: "Terms & Conditions",
  blocks: [
    {
      type: "meta",
      text: "Website: thinkfood.pk · Last updated: July 31, 2025",
    },
    {
      type: "paragraph",
      text: "Welcome to ThinkFood, your destination for bold Chinese street food and online ordering. By accessing or using our website, you agree to the following Terms and Conditions. Please read them carefully.",
    },
    { type: "heading", level: 2, text: "1. General Information" },
    {
      type: "paragraph",
      text: "This website is owned and operated by ThinkFood, located in Karachi, Pakistan. Throughout the site, the terms “we,” “us,” and “our” refer to ThinkFood.",
    },
    { type: "heading", level: 2, text: "2. Use of Website" },
    {
      type: "paragraph",
      text: "You agree to use our website for lawful purposes only. You must not misuse our site by introducing malicious software or attempting unauthorized access.",
    },
    { type: "heading", level: 2, text: "3. Food Orders and Delivery" },
    {
      type: "paragraph",
      text: "Orders placed through our online food ordering system are subject to confirmation and availability. We aim for timely delivery, but delays may occur due to traffic or operational constraints. Delivery is currently limited to selected areas within Karachi.",
    },
    { type: "heading", level: 2, text: "4. Pricing and Payment" },
    {
      type: "paragraph",
      text: "All prices are listed in PKR and may be subject to change without notice. We accept cash on delivery and online payment methods listed on the checkout page. Prices may vary between dine-in and online menu.",
    },
    { type: "heading", level: 2, text: "5. Cancellations & Refunds" },
    {
      type: "paragraph",
      text: "Orders can only be cancelled within 5 minutes of placement. Refunds are only processed for failed payments or incorrect deliveries, subject to verification. For refund assistance, email us at hello@thinkfood.pk.",
    },
    { type: "heading", level: 2, text: "6. Intellectual Property" },
    {
      type: "paragraph",
      text: "All content on this website—including logos, text, images, and menus—is the property of ThinkFood and may not be copied or used without written permission.",
    },
    { type: "heading", level: 2, text: "7. User-Generated Content" },
    {
      type: "paragraph",
      text: "Any reviews or comments submitted on our website or social media platforms may be used for marketing purposes. Offensive or misleading content will be removed.",
    },
    { type: "heading", level: 2, text: "8. Third-Party Links" },
    {
      type: "paragraph",
      text: "We may link to third-party services such as Google Maps or food delivery apps. ThinkFood is not responsible for the content or practices of these websites.",
    },
    { type: "heading", level: 2, text: "9. Privacy Policy" },
    {
      type: "paragraph",
      text: "Your data is safe with us. Please refer to our Privacy Policy for details on how we collect and use information.",
    },
    { type: "heading", level: 2, text: "10. Changes to Terms" },
    {
      type: "paragraph",
      text: "We reserve the right to modify these Terms and Conditions at any time. Updated terms will be posted here with the date of revision.",
    },
    { type: "heading", level: 2, text: "11. Contact Information" },
    {
      type: "paragraph",
      text: "For questions or concerns about these Terms, please contact ThinkFood at hello@thinkfood.pk or Shop 12, Food Street, Karachi, Pakistan.",
    },
  ],
};
