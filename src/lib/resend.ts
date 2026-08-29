import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY!);
const adminEmail = process.env.ADMIN_EMAIL!;
const fromEmail = process.env.FROM_EMAIL || 'onboarding@resend.dev'; // Use verified domain in prod

export async function sendContactNotification({ 
  name, 
  email, 
  subject, 
  message 
}: { 
  name: string; 
  email: string; 
  subject?: string; 
  message: string; 
}) {
  const mailSubject = subject || `${name} from Portfolio`;
  
  return await resend.emails.send({
    from: `Portfolio Contact Form <${fromEmail}>`,
    to: adminEmail,
    subject: mailSubject,
    replyTo: email,
    text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
    html: `
      <div>
        <h2>New Message from Portfolio</h2>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${mailSubject}</p>
        <br />
        <h3>Message:</h3>
        <p>${message.replace(/\n/g, '<br />')}</p>
      </div>
    `,
  });
}

export async function sendVerificationCode(email: string, code: string) {
  return await resend.emails.send({
    from: `Portfolio Auth <${fromEmail}>`,
    to: email,
    subject: 'Your Login Verification Code',
    text: `Your verification code is: ${code}`,
    html: `
      <div>
        <h2>Login Verification</h2>
        <p>Your verification code is: <strong>${code}</strong></p>
        <p>This code will expire in 10 minutes.</p>
      </div>
    `,
  });
}
