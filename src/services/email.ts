import emailjs from '@emailjs/browser';

const EMAIL_CONFIG_KEY = 'emailjs_config';
const RESET_TOKENS_KEY = 'password_reset_tokens';

export interface EmailConfig {
  serviceId: string;
  templateId: string;
  publicKey: string;
  fromEmail: string;
}

export interface ResetToken {
  token: string;
  username: string;
  expires: number;
  newPassword: string;
}

export const getEmailConfig = (): EmailConfig | null => {
  const data = localStorage.getItem(EMAIL_CONFIG_KEY);
  return data ? JSON.parse(data) : null;
};

export const setEmailConfig = (config: EmailConfig) => {
  localStorage.setItem(EMAIL_CONFIG_KEY, JSON.stringify(config));
};

const getResetTokens = (): ResetToken[] => {
  const data = localStorage.getItem(RESET_TOKENS_KEY);
  return data ? JSON.parse(data) : [];
};

const saveResetToken = (token: ResetToken) => {
  const tokens = getResetTokens();
  // Clean expired tokens
  const now = Date.now();
  const valid = tokens.filter(t => t.expires > now);
  valid.push(token);
  localStorage.setItem(RESET_TOKENS_KEY, JSON.stringify(valid));
};

export const generateResetToken = (username: string, newPassword: string): string => {
  const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  const expires = Date.now() + (15 * 60 * 1000); // 15 minutes
  saveResetToken({ token, username, expires, newPassword });
  return token;
};

export const validateResetToken = (token: string): ResetToken | null => {
  const tokens = getResetTokens();
  const now = Date.now();
  const valid = tokens.filter(t => t.expires > now);
  const found = valid.find(t => t.token === token);
  // Save cleaned tokens
  localStorage.setItem(RESET_TOKENS_KEY, JSON.stringify(valid));
  return found || null;
};

export const sendPasswordResetEmail = async (
  toEmail: string,
  toName: string,
  resetToken: string,
  newPassword: string
): Promise<boolean> => {
  const config = getEmailConfig();
  if (!config || !config.serviceId || !config.templateId || !config.publicKey) {
    // For demo, store the token anyway and return true
    console.warn('EmailJS not configured - token generated but email not sent');
    return true;
  }
  try {
    await emailjs.send(
      config.serviceId,
      config.templateId,
      {
        to_email: toEmail,
        to_name: toName,
        reset_token: resetToken,
        new_password: newPassword,
        company_name: 'IT Qan',
      },
      { publicKey: config.publicKey }
    );
    return true;
  } catch (e) {
    console.error('Email failed:', e);
    return false;
  }
};

export const sendTaskNotification = async (
  toEmail: string,
  toName: string,
  taskTitle: string,
  deadline: string,
  description: string
): Promise<boolean> => {
  const config = getEmailConfig();
  if (!config || !config.serviceId || !config.templateId || !config.publicKey) {
    console.warn('EmailJS not configured');
    return false;
  }
  try {
    await emailjs.send(
      config.serviceId,
      config.templateId,
      {
        to_email: toEmail,
        to_name: toName,
        task_title: taskTitle,
        deadline,
        description,
      },
      { publicKey: config.publicKey }
    );
    return true;
  } catch (e) {
    console.error('Email failed:', e);
    return false;
  }
};
