import formData from 'form-data';
import Mailgun from 'mailgun.js';

const mailgun = new Mailgun(formData);

let mg: ReturnType<typeof mailgun.client> | null = null;

function getMailgunClient() {
  if (!mg) {
    const apiKey = process.env.MAILGUN_API_KEY!;
    mg = mailgun.client({ username: 'api', key: apiKey });
  }
  return mg;
}

export interface SendEmailOptions {
  to: string;
  subject: string;
  text: string;
  attachment: Buffer;
  filename: string;
}

export async function sendEmailWithAttachment(options: SendEmailOptions): Promise<void> {
  const client = getMailgunClient();
  const domain = process.env.MAILGUN_DOMAIN!;
  const { to, subject, text, attachment, filename } = options;

  try {
    const messageData = {
      from: `Hive Reader <noreply@${domain}>`,
      to: to,
      subject: subject,
      text: text,
      attachment: {
        data: attachment,
        filename: filename
      }
    };

    await client.messages.create(domain, messageData);
    console.log(`Email sent successfully to ${to}`);
  } catch (error) {
    console.error('Error sending email:', error);
    throw new Error(`Failed to send email: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
