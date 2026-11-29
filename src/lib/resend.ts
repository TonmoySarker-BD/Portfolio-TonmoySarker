import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY!);
const adminEmail = process.env.ADMIN_EMAIL!;
const fromEmail = process.env.FROM_EMAIL || 'onboarding@resend.dev'; // Use verified domain in prod

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function sendContactNotification({
  name,
  email,
  subject,
  message,
}: {
  name: string;
  email: string;
  subject?: string;
  message: string;
}) {
  const mailSubject = subject || `${name} from Portfolio`;
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeSubject = escapeHtml(mailSubject);
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');

  return await resend.emails.send({
    from: `Portfolio Contact Form <${fromEmail}>`,
    to: adminEmail,
    subject: mailSubject,
    replyTo: email,
    text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
    html: `
      <div>
        <h2>New Message from Portfolio</h2>
        <p><strong>Name:</strong> ${safeName}</p>
        <p><strong>Email:</strong> ${safeEmail}</p>
        <p><strong>Subject:</strong> ${safeSubject}</p>
        <br />
        <h3>Message:</h3>
        <p>${safeMessage}</p>
      </div>
    `,
  });
}

export async function sendVerificationCode(email: string, code: string) {
  const safeCode = escapeHtml(code);

  return await resend.emails.send({
    from: `Portfolio Auth <${fromEmail}>`,
    to: email,
    subject: 'Your Login Verification Code',
    text: `Your verification code is: ${code}`,
    html: `
      <div>
        <h2>Login Verification</h2>
        <p>Your verification code is: <strong>${safeCode}</strong></p>
        <p>This code will expire in 10 minutes.</p>
      </div>
    `,
  });
}
