const groups = {
 'Website lead CRM (Supabase)': ['NEXT_PUBLIC_SUPABASE_URL','SUPABASE_SERVICE_ROLE_KEY'],
 'Google Sheets webhook': ['GOOGLE_SHEETS_WEBHOOK_URL'],
 'Google Sheets service account': ['GOOGLE_SERVICE_ACCOUNT_EMAIL','GOOGLE_PRIVATE_KEY','GOOGLE_SHEET_ID'],
 'Google verification token': ['NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION'],
 'Bing verification token': ['NEXT_PUBLIC_BING_SITE_VERIFICATION'],
 'Explicit analytics overrides (archive has defaults)': ['NEXT_PUBLIC_GA4_ID','NEXT_PUBLIC_GOOGLE_ADS_ID','NEXT_PUBLIC_GOOGLE_ADS_LEAD_LABEL'],
 'Email notification': ['RESEND_API_KEY','ADMIN_EMAIL'],
 'Telegram notification': ['TELEGRAM_BOT_TOKEN','TELEGRAM_CHAT_ID'],
 'Zoho CRM': ['ZOHO_CLIENT_ID','ZOHO_CLIENT_SECRET','ZOHO_REFRESH_TOKEN'],
 'Attio CRM': ['ATTIO_API_KEY'],
 'YouTube content': ['YOUTUBE_API_KEY','YOUTUBE_CHANNEL_ID'],
 'IndexNow submission authorization': ['INDEXNOW_SUBMIT_SECRET'],
};
for (const [name, keys] of Object.entries(groups)) console.log(`${name}: ${keys.every(key => Boolean(process.env[key])) ? 'configuration present (not provider-verified)' : 'not configured in this process'}`);
