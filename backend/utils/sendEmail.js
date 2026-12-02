import nodemailer from 'nodemailer';

const sendEmail = async (options) => {
  let transporter;
  const hasSMTP = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS;

  if (hasSMTP) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  } else {
    console.log(`\n📧 --- MOCK EMAIL DISPATCH ---`);
    console.log(`Recipient: ${options.email}`);
    console.log(`Subject: ${options.subject}`);
    console.log(`Content Summary: ${options.html ? options.html.replace(/<[^>]*>/g, '').substring(0, 100) + '...' : 'Plaintext content'}`);
    if (options.attachments && options.attachments.length > 0) {
      console.log(`Attachments: ${options.attachments.map(att => att.filename).join(', ')}`);
    }
    console.log(`--------------------------------\n`);

    try {
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass
        }
      });
    } catch (err) {
      console.log('Unable to initialize Ethereal SMTP test account. Falling back to console-only log.');
      return { messageId: 'console-mock-id' };
    }
  }

  const message = {
    from: `"${process.env.FROM_NAME || 'EventFlow'}" <${process.env.FROM_EMAIL || 'noreply@eventflow.com'}>`,
    to: options.email,
    subject: options.subject,
    html: options.html,
    attachments: options.attachments || []
  };

  try {
    const info = await transporter.sendMail(message);
    console.log(`Email successfully sent: ${info.messageId}`);
    if (!hasSMTP && info.messageId !== 'console-mock-id') {
      console.log(`✉️ Preview Ethereal Email at: ${nodemailer.getTestMessageUrl(info)}`);
    }
    return info;
  } catch (error) {
    console.error('Nodemailer transmission error:', error);
    return { error: error.message };
  }
};

export default sendEmail;
