import { Resend } from 'resend';

export interface ContactFormData {
    leadType?: string;
    firstName: string;
    lastName?: string;
    phone: string;
    email?: string;
    message?: string;
    interestedCollege?: string;
    submittedAt: string;
}

/** Form text is untrusted: escape it before putting it into the email's HTML. */
const esc = (v: unknown) =>
    String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string);

/** Clean env values pasted with stray spaces, newlines, or wrapping quotes. */
const cleanEnv = (v: string | undefined) =>
    (v ?? '').trim().replace(/^['"]|['"]$/g, '').trim();

/** Telegram Markdown: escape the characters that would break formatting or the whole message. */
const md = (v: unknown) => String(v ?? '').replace(/([\\_*`\[\]])/g, '\\$1');

/**
 * Send email notification to admin about new contact form submission
 */
export async function sendEmailNotification(data: ContactFormData): Promise<void> {
    const resendApiKey = process.env.RESEND_API_KEY;
    const adminEmail = process.env.ADMIN_EMAIL;

    if (!resendApiKey || !adminEmail) {
        console.warn('Email notification skipped: Missing RESEND_API_KEY or ADMIN_EMAIL');
        return;
    }

    try {
        const resend = new Resend(resendApiKey);
        const leadType = esc(data.leadType || 'Contact Us');

        const result = await resend.emails.send({
            from: 'Akash Talks <onboarding@resend.dev>',
            to: adminEmail,
            subject: `[${data.leadType || 'Contact Us'}] New Lead from ${data.firstName}`.replace(/[\r\n]+/g, ' ').slice(0, 150),
            html: `
          <h2>New ${leadType} Lead</h2>
          <p><strong>Lead Type:</strong> ${leadType}</p>
          <p><strong>Name:</strong> ${esc(data.firstName)} ${esc(data.lastName)}</p>
          <p><strong>Phone:</strong> ${esc(data.phone)}</p>
          <p><strong>Email:</strong> ${esc(data.email || 'Not provided')}</p>
          ${data.interestedCollege ? `<p><strong>Interested College:</strong> ${esc(data.interestedCollege)}</p>` : ''}
          <p><strong>Message:</strong></p>
          <p style="white-space:pre-wrap">${esc(data.message || 'No message')}</p>
          <hr>
          <p><small>Submitted at: ${esc(data.submittedAt)}</small></p>
        `,
        });

        if (result.error) {
            console.error('Resend email error:', result.error);
        } else {
            console.log('Email sent successfully:', result.data?.id);
        }
    } catch (error) {
        console.error('Email notification failed:', error);
    }
}

/**
 * Send Telegram notification to admin
 * 
 * To set up:
 * 1. Message @BotFather on Telegram and create a bot
 * 2. Get the bot token
 * 3. Start a chat with your bot and get your chat ID
 */
export async function sendTelegramNotification(data: ContactFormData): Promise<void> {
    const botToken = cleanEnv(process.env.TELEGRAM_BOT_TOKEN);
    const chatIds = cleanEnv(process.env.TELEGRAM_CHAT_ID)
        .split(',')
        .map((id) => cleanEnv(id))
        .filter(Boolean);

    if (!botToken || chatIds.length === 0) {
        console.warn('Telegram notification skipped: Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID');
        return;
    }

    const leadType = md(data.leadType || 'Contact Us');
    const collegeInfo = data.interestedCollege ? `\n🏫 *College:* ${md(data.interestedCollege)}` : '';

    const markdownMessage =
        `🔔 *New ${leadType} Lead*\n\n` +
        `📋 *Type:* ${leadType}\n` +
        `👤 *Name:* ${md(data.firstName)} ${md(data.lastName)}\n` +
        `📞 *Phone:* ${md(data.phone)}\n` +
        `📧 *Email:* ${md(data.email || 'Not provided')}` +
        collegeInfo +
        `\n💬 *Message:* ${md(data.message || 'No message')}\n\n` +
        `🕐 ${data.submittedAt}`;

    const plainCollegeInfo = data.interestedCollege ? `\n🏫 College: ${data.interestedCollege}` : '';
    const plainMessage =
        `🔔 New ${data.leadType || 'Contact Us'} Lead\n\n` +
        `📋 Type: ${data.leadType || 'Contact Us'}\n` +
        `👤 Name: ${data.firstName} ${data.lastName || ''}\n` +
        `📞 Phone: ${data.phone}\n` +
        `📧 Email: ${data.email || 'Not provided'}` +
        plainCollegeInfo +
        `\n💬 Message: ${data.message || 'No message'}\n\n` +
        `🕐 ${data.submittedAt}`;

    const url = `https://api.telegram.org/bot${botToken}/sendMessage`;

    for (const chatId of chatIds) {
        let response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: chatId,
                text: markdownMessage,
                parse_mode: 'Markdown',
            }),
        });

        // Fall back to plain text if Markdown entity parsing fails on unusual input
        if (!response.ok) {
            const firstError = await response.text();
            if (response.status === 400 && firstError.toLowerCase().includes('parse')) {
                response = await fetch(url, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        chat_id: chatId,
                        text: plainMessage,
                    }),
                });
                if (!response.ok) {
                    console.error(`Telegram notification failed for chat ${chatId} (plain fallback):`, response.status, await response.text());
                }
            } else {
                console.error(`Telegram notification failed for chat ${chatId}:`, response.status, firstError);
            }
        }
    }
}

