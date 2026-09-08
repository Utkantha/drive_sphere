import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export const sendShareEmail = async (to, sharerName, fileName, shareLink) => {
  try {
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject: `${sharerName} shared a file with you`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>File Shared with You</h2>
          <p>${sharerName} has shared <strong>${fileName}</strong> with you.</p>
          <p>Click the link below to access the file:</p>
          <a href="${shareLink}" style="display: inline-block; padding: 10px 20px; background-color: #4CAF50; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0;">
            Access File
          </a>
          <p style="color: #666; font-size: 12px; margin-top: 30px;">
            This link was sent by ${sharerName}. If you didn't expect this email, you can safely ignore it.
          </p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
};

