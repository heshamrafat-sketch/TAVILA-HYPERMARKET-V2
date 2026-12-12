// «ربط واتساب API» جوه لوحة المدير: نفس شاشة الإعدادات، من غير ما يحتاج راوت تاني.
import WhatsAppSettingsPage from '../whatsapp/WhatsAppSettingsPage';

export default function ManagerWhatsAppApi() {
  return <WhatsAppSettingsPage session={{ role: 'GM' }} onBack={() => {}} />;
}
