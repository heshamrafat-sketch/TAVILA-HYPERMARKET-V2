// مدخل «آخر الحركة والإشعارات» جوه شاشة المدير القديمة: نفس الشاشة اللي في
// البوابة الجديدة، بس من غير ما يحتاج يفتح راوت تاني.
import ActivityPage from './ActivityPage';

export default function ManagerActivity() {
  return <ActivityPage session={{ role: 'GM' }} onBack={() => {}} />;
}
