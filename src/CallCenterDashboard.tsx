
import React, { useState } from 'react';
import {
  Headset,
  PhoneCall,
  MessageCircle,
  Send,
  AlertTriangle,
  Store,
  Truck,
  ClipboardList,
  UserCheck,
  X,
  CheckCircle2
} from 'lucide-react';
import { Language, translate, formatMoney } from './translations';
import { normalizeInternationalPhone } from './lib/supabase';


export type CallCenterAccountStatus = 'pending_approval' | 'active' | 'suspended' | 'rejected';

export type CallCenterPermissions = {
  can_view_orders: boolean;
  can_manage_complaints: boolean;
  can_assign_merchant: boolean;
  can_assign_courier: boolean;
  can_edit_customer_contact: boolean;
};

export type CallCenterPartnerRecord = {
  id: string;
  name: string;
  phone: string;
  whatsapp: string;
  email: string;
  password: string;
  address: string;
  idCardImage: string;
  documentsImages: string[];
  status: CallCenterAccountStatus;
  permissions: CallCenterPermissions;
  createdAt: string;
};

export type CallCenterComplaintStatus =
  | 'new'
  | 'in_progress'
  | 'contacted'
  | 'resolved'
  | 'closed';

export type CallCenterComplaintRecord = {
  id: string;
  orderId: string;
  customerName: string;
  customerPhone: string;
  complaintType: string;
  details: string;
  status: CallCenterComplaintStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
  handledBy: string;
};

export type CallCenterActivityLogRecord = {
  id: string;
  actorName: string;
  actorRole: string;
  orderId: string;
  actionType: string;
  actionResult: string;
  notes: string;
  createdAt: string;
};

export type CallCenterOrderView = {
  id: string;
  customerName: string;
  customerPhone?: string;
  customerAddress?: string;
  merchantName: string;
  merchantPhone?: string;
  merchantLocation: string;
  courierName: string;
  courierPhone?: string;
  deliveryCompanyName: string;
  itemSummary: string;
  dateTime: string;
  amount: number;
  deliveryFee: number;
  stage: string;
};

type CallCenterDashboardProps = {
  language: Language;
  currentAgent: CallCenterPartnerRecord | null;
  isAdminViewer: boolean;
  orders: CallCenterOrderView[];
  availableMerchants: Array<{ name: string; phone: string; storeName: string }>;
  availableCouriers: Array<{ name: string; phone: string; role: string }>;
  complaints: CallCenterComplaintRecord[];
  activityLogs: CallCenterActivityLogRecord[];
  onAddComplaint: (complaint: Omit<CallCenterComplaintRecord, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateComplaintStatus: (
    complaintId: string,
    status: CallCenterComplaintStatus,
    notes: string
  ) => void;
  onAssignOrderToMerchant: (params: {
    orderId: string;
    merchantName: string;
    merchantPhone: string;
    channel: string;
    result: string;
    notes: string;
  }) => void;
  onAssignOrderToCourier: (params: {
    orderId: string;
    courierName: string;
    courierPhone: string;
    channel: string;
    result: string;
    notes: string;
  }) => void;
  onUpdateCustomerOrderPhone: (orderId: string, newPhone: string) => void;
  onRecordActivity: (entry: Omit<CallCenterActivityLogRecord, 'id' | 'createdAt'>) => void;
  onLogout: () => void;
  onClose: () => void;
};

export default function CallCenterDashboard({
  language,
  currentAgent,
  isAdminViewer,
  orders,
  availableMerchants,
  availableCouriers,
  complaints,
  activityLogs,
  onAddComplaint,
  onUpdateComplaintStatus,
  onAssignOrderToMerchant,
  onAssignOrderToCourier,
  onUpdateCustomerOrderPhone,
  onRecordActivity,
  onLogout,
  onClose
}: CallCenterDashboardProps) {
  const isArabic = language === 'ar';
  const [activeTab, setActiveTab] = useState<
    'orders' | 'complaints' | 'merchant' | 'courier' | 'logs' | 'profile'
  >('orders');

  const actorName = isAdminViewer
    ? isArabic
      ? 'الإدارة / المدير العام'
      : 'Management / GM'
    : currentAgent?.name || 'Call Center Agent';

  const actorRole = isAdminViewer ? 'management_admin' : 'call_center';

  const perms: CallCenterPermissions = isAdminViewer
    ? {
        can_view_orders: true,
        can_manage_complaints: true,
        can_assign_merchant: true,
        can_assign_courier: true,
        can_edit_customer_contact: true
      }
    : currentAgent?.permissions || {
        can_view_orders: true,
        can_manage_complaints: true,
        can_assign_merchant: true,
        can_assign_courier: true,
        can_edit_customer_contact: false
      };

  // حالات تعديل هاتف العميل وتواصل الكول سنتر
  const [editedPhones, setEditedPhones] = useState<Record<string, string>>({});
  const [messageDrafts, setMessageDrafts] = useState<Record<string, string>>({});
  const [contactResultDrafts, setContactResultDrafts] = useState<Record<string, string>>({});

  // حالات تسجيل شكوى جديدة
  const [complaintType, setComplaintType] = useState('تأخير في التوصيل');
  const [complaintOrderId, setComplaintOrderId] = useState(orders[0]?.id || '');
  const [complaintCustomerName, setComplaintCustomerName] = useState('');
  const [complaintCustomerPhone, setComplaintCustomerPhone] = useState('');
  const [complaintDetails, setComplaintDetails] = useState('');
  const [complaintNotes, setComplaintNotes] = useState('');
  const [complaintStatusUpdateNotes, setComplaintStatusUpdateNotes] = useState<
    Record<string, string>
  >({});

  // حالات إسناد الطلب للتاجر والمندوب
  const [selectedOrderForMerchant, setSelectedOrderForMerchant] = useState(orders[0]?.id || '');
  const [selectedMerchantIndex, setSelectedMerchantIndex] = useState(0);
  const [merchantContactResult, setMerchantContactResult] = useState('');
  const [merchantAssignNotes, setMerchantAssignNotes] = useState('');

  const [selectedOrderForCourier, setSelectedOrderForCourier] = useState(orders[0]?.id || '');
  const [selectedCourierIndex, setSelectedCourierIndex] = useState(0);
  const [courierContactResult, setCourierContactResult] = useState('');
  const [courierAssignNotes, setCourierAssignNotes] = useState('');

  const [feedback, setFeedback] = useState('');

  // حماية صارمة: منع استخدام لوحة الكول سنتر للحساب غير المعتمد أو الموقوف
  if (!isAdminViewer) {
    if (!currentAgent || currentAgent.status === 'pending_approval') {
      return (
        <section className="tavila-workspace-box">
          <div className="tavila-section-head">
            <h2>{translate(language, 'callCenterDashboardTitle')}</h2>
            <button type="button" className="tavila-view-all" onClick={onClose}>
              <X size={14} />
            </button>
          </div>
          <p style={{ color: '#b45309', fontWeight: 800, fontSize: 12 }}>
            {translate(language, 'callCenterPendingNotice')}
          </p>
        </section>
      );
    }

    if (currentAgent.status === 'suspended' || currentAgent.status === 'rejected') {
      return (
        <section className="tavila-workspace-box">
          <div className="tavila-section-head">
            <h2>{translate(language, 'callCenterDashboardTitle')}</h2>
            <button type="button" className="tavila-view-all" onClick={onClose}>
              <X size={14} />
            </button>
          </div>
          <p style={{ color: '#b91c1c', fontWeight: 800, fontSize: 12 }}>
            {translate(language, 'callCenterSuspendedNotice')}
          </p>
        </section>
      );
    }
  }

  const getComplaintStatusLabel = (status: CallCenterComplaintStatus): string => {
    const map: Record<CallCenterComplaintStatus, string> = {
      new: translate(language, 'complaintStatusNew'),
      in_progress: translate(language, 'complaintStatusInProgress'),
      contacted: translate(language, 'complaintStatusContacted'),
      resolved: translate(language, 'complaintStatusResolved'),
      closed: translate(language, 'complaintStatusClosed')
    };
    return map[status];
  };

  const handleCreateComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!perms.can_manage_complaints || !complaintDetails.trim()) return;

    const linkedOrder = orders.find((o) => o.id === complaintOrderId);
    onAddComplaint({
      orderId: complaintOrderId || '-',
      customerName:
        complaintCustomerName.trim() || linkedOrder?.customerName || (isArabic ? 'عميل' : 'Customer'),
      customerPhone:
        complaintCustomerPhone.trim() || linkedOrder?.customerPhone || '01000000000',
      complaintType,
      details: complaintDetails.trim(),
      status: 'new',
      notes: complaintNotes.trim(),
      handledBy: actorName
    });

    setComplaintDetails('');
    setComplaintNotes('');
    setFeedback(isArabic ? 'تم تسجيل الشكوى وحفظها في سجل المتابعة.' : 'Complaint saved and logged.');
  };

  const agentHandledLogs = activityLogs.filter((l) => l.actorName === actorName);

  return (
    <section className="tavila-workspace-box" style={{ borderColor: '#14532d' }}>
      <div className="tavila-section-head">
        <div>
          <h2>
            <Headset size={15} style={{ verticalAlign: 'middle', color: '#ea580c' }} />{' '}
            {translate(language, 'callCenterDashboardTitle')}
          </h2>
          <p>{translate(language, 'callCenterDashboardSubtitle')}</p>
        </div>
        <div style={{ display: 'flex', gap: 5 }}>
          <button type="button" className="tavila-view-all" onClick={onLogout}>
            {isArabic ? 'تسجيل خروج' : 'Logout'}
          </button>
          <button type="button" className="tavila-view-all" onClick={onClose}>
            {translate(language, 'close')} <X size={13} />
          </button>
        </div>
      </div>

      <div className="tavila-role-row">
        {perms.can_view_orders && (
          <button
            type="button"
            className={`tavila-role-chip ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            {translate(language, 'ccTabOrders')} ({orders.length})
          </button>
        )}
        {perms.can_manage_complaints && (
          <button
            type="button"
            className={`tavila-role-chip ${activeTab === 'complaints' ? 'active' : ''}`}
            onClick={() => setActiveTab('complaints')}
          >
            <AlertTriangle size={11} style={{ verticalAlign: 'middle' }} />{' '}
            {translate(language, 'ccTabComplaints')} ({complaints.length})
          </button>
        )}
        {perms.can_assign_merchant && (
          <button
            type="button"
            className={`tavila-role-chip ${activeTab === 'merchant' ? 'active' : ''}`}
            onClick={() => setActiveTab('merchant')}
          >
            <Store size={11} style={{ verticalAlign: 'middle' }} />{' '}
            {translate(language, 'ccTabAssignMerchant')}
          </button>
        )}
        {perms.can_assign_courier && (
          <button
            type="button"
            className={`tavila-role-chip ${activeTab === 'courier' ? 'active' : ''}`}
            onClick={() => setActiveTab('courier')}
          >
            <Truck size={11} style={{ verticalAlign: 'middle' }} />{' '}
            {translate(language, 'ccTabAssignCourier')}
          </button>
        )}
        <button
          type="button"
          className={`tavila-role-chip ${activeTab === 'logs' ? 'active' : ''}`}
          onClick={() => setActiveTab('logs')}
        >
          <ClipboardList size={11} style={{ verticalAlign: 'middle' }} />{' '}
          {translate(language, 'ccTabLogs')} ({activityLogs.length})
        </button>
        <button
          type="button"
          className={`tavila-role-chip ${activeTab === 'profile' ? 'active' : ''}`}
          onClick={() => setActiveTab('profile')}
        >
          <UserCheck size={11} style={{ verticalAlign: 'middle' }} />{' '}
          {translate(language, 'ccTabProfile')}
        </button>
      </div>

      {feedback && (
        <div
          style={{
            margin: '6px 0',
            padding: '5px 8px',
            borderRadius: 8,
            background: '#f0fdf4',
            border: '1px solid #bbf7d0',
            color: '#14532d',
            fontSize: 11,
            fontWeight: 700
          }}
        >
          <CheckCircle2 size={12} style={{ verticalAlign: 'middle' }} /> {feedback}
        </div>
      )}

      {/* 1. استقبال الطلبات والتواصل مع العميل */}
      {activeTab === 'orders' && perms.can_view_orders && (
        <div style={{ display: 'grid', gap: 7, marginTop: 6 }}>
          {orders.map((ord) => {
            const currentPhone = editedPhones[ord.id] ?? ord.customerPhone ?? '01000000000';
            const parsedPhone = normalizeInternationalPhone(currentPhone);
            const waText =
              messageDrafts[ord.id] ||
              (isArabic
                ? `مرحباً أستاذ/ة ${ord.customerName}، معك خدمة عملاء TAVILA بخصوص طلبك رقم ${ord.id}.`
                : `Hello ${ord.customerName}, this is TAVILA Customer Support regarding order ${ord.id}.`);

            return (
              <div className="tavila-order-card" key={ord.id}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: 4
                  }}
                >
                  <strong>
                    {ord.id} — {ord.customerName}
                  </strong>
                  <span style={{ color: '#ea580c', fontWeight: 800 }}>{ord.stage}</span>
                </div>

                <div style={{ marginTop: 3 }}>
                  <strong>{isArabic ? 'المنتجات والكميات:' : 'Items & Quantities:'}</strong>{' '}
                  {ord.itemSummary}
                </div>
                <div>
                  <strong>{isArabic ? 'العنوان:' : 'Address:'}</strong>{' '}
                  {ord.customerAddress || ord.merchantLocation}
                </div>
                <div>
                  <strong>{isArabic ? 'إجمالي الطلب:' : 'Order Total:'}</strong>{' '}
                  {formatMoney(language, ord.amount)} |{' '}
                  <strong>{isArabic ? 'رسوم التوصيل:' : 'Delivery Fee:'}</strong>{' '}
                  {formatMoney(language, ord.deliveryFee)} |{' '}
                  <strong>{isArabic ? 'الوقت:' : 'Time:'}</strong> {ord.dateTime}
                </div>

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: perms.can_edit_customer_contact ? '1fr auto' : '1fr',
                    gap: 5,
                    marginTop: 5
                  }}
                >
                  <input
                    type="tel"
                    className="tavila-input"
                    disabled={!perms.can_edit_customer_contact}
                    value={currentPhone}
                    onChange={(e) =>
                      setEditedPhones((prev) => ({ ...prev, [ord.id]: e.target.value }))
                    }
                  />
                  {perms.can_edit_customer_contact && (
                    <button
                      type="button"
                      className="tavila-role-chip"
                      onClick={() => {
                        onUpdateCustomerOrderPhone(ord.id, currentPhone);
                        onRecordActivity({
                          actorName,
                          actorRole,
                          orderId: ord.id,
                          actionType: 'تعديل رقم هاتف العميل',
                          actionResult: currentPhone,
                          notes: 'تم التحديث وفق الصلاحية'
                        });
                        setFeedback(
                          isArabic ? 'تم تحديث رقم هاتف العميل.' : 'Customer phone updated.'
                        );
                      }}
                    >
                      {isArabic ? 'حفظ الرقم' : 'Save Phone'}
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  className="tavila-input"
                  style={{ marginTop: 5 }}
                  value={messageDrafts[ord.id] ?? ''}
                  onChange={(e) =>
                    setMessageDrafts((prev) => ({ ...prev, [ord.id]: e.target.value }))
                  }
                  placeholder={
                    isArabic
                      ? 'اكتب رسالة للعميل (تُرسل عبر واتساب أو الرسائل)...'
                      : 'Write message to customer...'
                  }
                />

                <div className="tavila-role-row" style={{ marginTop: 5 }}>
                  {parsedPhone.isValid && (
                    <>
                      <a
                        href={parsedPhone.telHref}
                        className="tavila-role-chip active"
                        style={{ textDecoration: 'none' }}
                        onClick={() =>
                          onRecordActivity({
                            actorName,
                            actorRole,
                            orderId: ord.id,
                            actionType: 'اتصال هاتفي بالعميل',
                            actionResult: currentPhone,
                            notes: contactResultDrafts[ord.id] || ''
                          })
                        }
                      >
                        <PhoneCall size={11} style={{ verticalAlign: 'middle' }} />{' '}
                        {translate(language, 'ccCallPhone')}
                      </a>

                      <a
                        href={`https://wa.me/${parsedPhone.e164.replace('+', '')}?text=${encodeURIComponent(waText)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tavila-role-chip"
                        style={{
                          textDecoration: 'none',
                          background: '#dcfce7',
                          color: '#14532d',
                          borderColor: '#86efac'
                        }}
                        onClick={() =>
                          onRecordActivity({
                            actorName,
                            actorRole,
                            orderId: ord.id,
                            actionType: 'تواصل واتساب مع العميل',
                            actionResult: currentPhone,
                            notes: waText
                          })
                        }
                      >
                        <MessageCircle size={11} style={{ verticalAlign: 'middle' }} />{' '}
                        {translate(language, 'ccWhatsApp')}
                      </a>

                      <a
                        href={`sms:${parsedPhone.e164}?body=${encodeURIComponent(waText)}`}
                        className="tavila-role-chip"
                        style={{ textDecoration: 'none' }}
                        onClick={() =>
                          onRecordActivity({
                            actorName,
                            actorRole,
                            orderId: ord.id,
                            actionType: 'إرسال رسالة نصية للعميل',
                            actionResult: currentPhone,
                            notes: waText
                          })
                        }
                      >
                        <Send size={11} style={{ verticalAlign: 'middle' }} />{' '}
                        {translate(language, 'ccSendMessage')}
                      </a>
                    </>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 5, marginTop: 4 }}>
                  <input
                    type="text"
                    className="tavila-input"
                    value={contactResultDrafts[ord.id] || ''}
                    onChange={(e) =>
                      setContactResultDrafts((prev) => ({ ...prev, [ord.id]: e.target.value }))
                    }
                    placeholder={
                      isArabic ? 'نتيجة التواصل / ملاحظات المتابعة' : 'Contact outcome / notes'
                    }
                  />
                  <button
                    type="button"
                    className="tavila-role-chip"
                    onClick={() => {
                      onRecordActivity({
                        actorName,
                        actorRole,
                        orderId: ord.id,
                        actionType: 'تسجيل نتيجة متابعة العميل',
                        actionResult: contactResultDrafts[ord.id] || 'تمت المتابعة',
                        notes: messageDrafts[ord.id] || ''
                      });
                      setFeedback(isArabic ? 'تم تسجيل المتابعة.' : 'Follow-up logged.');
                    }}
                  >
                    {translate(language, 'ccRecordAction')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 2. استقبال شكاوى العملاء ومتابعتها */}
      {activeTab === 'complaints' && perms.can_manage_complaints && (
        <div style={{ display: 'grid', gap: 8, marginTop: 6 }}>
          <form
            onSubmit={handleCreateComplaint}
            className="tavila-order-card"
            style={{ background: '#fff', display: 'grid', gap: 6 }}
          >
            <strong style={{ color: '#14532d' }}>
              {translate(language, 'ccNewComplaint')}
            </strong>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <select
                className="tavila-input"
                value={complaintType}
                onChange={(e) => setComplaintType(e.target.value)}
              >
                <option value="تأخير في التوصيل">
                  {isArabic ? 'تأخير في التوصيل' : 'Delivery Delay'}
                </option>
                <option value="نقص أو اختلاف في المنتجات">
                  {isArabic ? 'نقص أو اختلاف في المنتجات' : 'Missing or Wrong Item'}
                </option>
                <option value="مشكلة في جودة المنتج">
                  {isArabic ? 'مشكلة في جودة المنتج' : 'Product Quality Issue'}
                </option>
                <option value="استفسار مالي / فاتورة">
                  {isArabic ? 'استفسار مالي / فاتورة' : 'Billing / Invoice Inquiry'}
                </option>
                <option value="أخرى">{isArabic ? 'أخرى' : 'Other'}</option>
              </select>

              <select
                className="tavila-input"
                value={complaintOrderId}
                onChange={(e) => setComplaintOrderId(e.target.value)}
              >
                {orders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.id} — {o.customerName}
                  </option>
                ))}
                <option value="GENERAL">{isArabic ? 'شكوى عامة بدون طلب' : 'General Complaint'}</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              <input
                type="text"
                className="tavila-input"
                value={complaintCustomerName}
                onChange={(e) => setComplaintCustomerName(e.target.value)}
                placeholder={isArabic ? 'اسم العميل (اختياري مع الطلب)' : 'Customer name'}
              />
              <input
                type="tel"
                className="tavila-input"
                value={complaintCustomerPhone}
                onChange={(e) => setComplaintCustomerPhone(e.target.value)}
                placeholder={isArabic ? 'هاتف العميل' : 'Customer phone'}
              />
            </div>

            <textarea
              required
              rows={2}
              className="tavila-input"
              value={complaintDetails}
              onChange={(e) => setComplaintDetails(e.target.value)}
              placeholder={translate(language, 'ccComplaintDetails')}
            />
            <input
              type="text"
              className="tavila-input"
              value={complaintNotes}
              onChange={(e) => setComplaintNotes(e.target.value)}
              placeholder={translate(language, 'ccComplaintNotes')}
            />
            <button type="submit" className="tavila-primary">
              {translate(language, 'ccSaveComplaint')}
            </button>
          </form>

          {complaints.map((cmp) => (
            <div className="tavila-order-card" key={cmp.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4 }}>
                <strong>
                  {cmp.id} • {cmp.complaintType} ({cmp.orderId})
                </strong>
                <span style={{ color: '#14532d', fontWeight: 800 }}>
                  {getComplaintStatusLabel(cmp.status)}
                </span>
              </div>
              <div>
                {cmp.customerName} | {cmp.customerPhone} | {cmp.createdAt}
              </div>
              <p style={{ margin: '4px 0', fontWeight: 700 }}>{cmp.details}</p>
              {cmp.notes && (
                <p style={{ margin: '2px 0', color: '#4b5563' }}>
                  {isArabic ? 'ملاحظات:' : 'Notes:'} {cmp.notes}
                </p>
              )}

              <input
                type="text"
                className="tavila-input"
                value={complaintStatusUpdateNotes[cmp.id] ?? cmp.notes}
                onChange={(e) =>
                  setComplaintStatusUpdateNotes((prev) => ({
                    ...prev,
                    [cmp.id]: e.target.value
                  }))
                }
                placeholder={translate(language, 'ccComplaintNotes')}
              />

              <div className="tavila-role-row" style={{ marginTop: 5 }}>
                {(
                  ['new', 'in_progress', 'contacted', 'resolved', 'closed'] as CallCenterComplaintStatus[]
                ).map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`tavila-role-chip ${cmp.status === st ? 'active' : ''}`}
                    onClick={() => {
                      onUpdateComplaintStatus(
                        cmp.id,
                        st,
                        complaintStatusUpdateNotes[cmp.id] ?? cmp.notes
                      );
                      setFeedback(
                        isArabic ? 'تم تحديث حالة الشكوى.' : 'Complaint status updated.'
                      );
                    }}
                  >
                    {getComplaintStatusLabel(st)}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 3. إسناد الطلب للتاجر */}
      {activeTab === 'merchant' && perms.can_assign_merchant && (
        <div className="tavila-order-card" style={{ background: '#fff', marginTop: 6, display: 'grid', gap: 6 }}>
          <strong style={{ color: '#14532d' }}>
            {isArabic
              ? 'إسناد الطلب للتاجر والتواصل معه وفق نظام TAVILA الحالي'
              : 'Assign Order to Merchant & Communicate'}
          </strong>

          <select
            className="tavila-input"
            value={selectedOrderForMerchant}
            onChange={(e) => setSelectedOrderForMerchant(e.target.value)}
          >
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.id} — {o.customerName} ({o.itemSummary})
              </option>
            ))}
          </select>

          <select
            className="tavila-input"
            value={selectedMerchantIndex}
            onChange={(e) => setSelectedMerchantIndex(Number(e.target.value))}
          >
            {availableMerchants.map((m, idx) => (
              <option key={`${m.name}-${idx}`} value={idx}>
                {m.storeName || m.name} ({m.phone})
              </option>
            ))}
          </select>

          {(() => {
            const currentOrder = orders.find((o) => o.id === selectedOrderForMerchant) || orders[0];
            const targetMerchant = availableMerchants[selectedMerchantIndex] || availableMerchants[0];
            const parsed = normalizeInternationalPhone(targetMerchant?.phone || '');
            const orderDetailsText = currentOrder
              ? isArabic
                ? `طلب TAVILA رقم ${currentOrder.id} - الأصناف: ${currentOrder.itemSummary} - الإجمالي: ${currentOrder.amount} جنيه`
                : `TAVILA Order ${currentOrder.id} - Items: ${currentOrder.itemSummary} - Total: ${currentOrder.amount} EGP`
              : '';

            return (
              <>
                <div className="tavila-role-row">
                  {parsed.isValid && (
                    <>
                      <a href={parsed.telHref} className="tavila-role-chip active" style={{ textDecoration: 'none' }}>
                        <PhoneCall size={11} style={{ verticalAlign: 'middle' }} />{' '}
                        {translate(language, 'ccCallPhone')}
                      </a>
                      <a
                        href={`https://wa.me/${parsed.e164.replace('+', '')}?text=${encodeURIComponent(orderDetailsText)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tavila-role-chip"
                        style={{ textDecoration: 'none', background: '#dcfce7', color: '#14532d' }}
                      >
                        <MessageCircle size={11} style={{ verticalAlign: 'middle' }} />{' '}
                        {translate(language, 'ccWhatsApp')}
                      </a>
                      <a
                        href={`sms:${parsed.e164}?body=${encodeURIComponent(orderDetailsText)}`}
                        className="tavila-role-chip"
                        style={{ textDecoration: 'none' }}
                      >
                        <Send size={11} style={{ verticalAlign: 'middle' }} />{' '}
                        {translate(language, 'ccSendMessage')}
                      </a>
                    </>
                  )}
                </div>

                <input
                  type="text"
                  className="tavila-input"
                  value={merchantContactResult}
                  onChange={(e) => setMerchantContactResult(e.target.value)}
                  placeholder={
                    isArabic
                      ? 'نتيجة التواصل مع التاجر (موافق على التجهيز / قيد التحضير...)'
                      : 'Merchant contact result'
                  }
                />
                <input
                  type="text"
                  className="tavila-input"
                  value={merchantAssignNotes}
                  onChange={(e) => setMerchantAssignNotes(e.target.value)}
                  placeholder={isArabic ? 'ملاحظات إضافية' : 'Additional notes'}
                />
                <button
                  type="button"
                  className="tavila-primary"
                  onClick={() => {
                    if (!currentOrder || !targetMerchant) return;
                    onAssignOrderToMerchant({
                      orderId: currentOrder.id,
                      merchantName: targetMerchant.storeName || targetMerchant.name,
                      merchantPhone: targetMerchant.phone,
                      channel: 'whatsapp/phone',
                      result: merchantContactResult || (isArabic ? 'تم الإسناد والتأكيد' : 'Assigned'),
                      notes: merchantAssignNotes
                    });
                    setMerchantContactResult('');
                    setMerchantAssignNotes('');
                    setFeedback(
                      isArabic
                        ? 'تم إسناد الطلب للتاجر وتسجيله في نظام TAVILA وسجل المتابعة.'
                        : 'Order assigned to merchant and logged.'
                    );
                  }}
                >
                  {isArabic ? 'تأكيد إسناد الطلب للتاجر' : 'Confirm Merchant Assignment'}
                </button>
              </>
            );
          })()}
        </div>
      )}

      {/* 4. إسناد والتنسيق مع المندوب */}
      {activeTab === 'courier' && perms.can_assign_courier && (
        <div className="tavila-order-card" style={{ background: '#fff', marginTop: 6, display: 'grid', gap: 6 }}>
          <strong style={{ color: '#14532d' }}>
            {isArabic
              ? 'التنسيق وإسناد الطلب للمندوب / شركة التوصيل ضمن نظام توزيع المهام الحالي'
              : 'Coordinate & Assign Order to Courier / Delivery Company'}
          </strong>

          <select
            className="tavila-input"
            value={selectedOrderForCourier}
            onChange={(e) => setSelectedOrderForCourier(e.target.value)}
          >
            {orders.map((o) => (
              <option key={o.id} value={o.id}>
                {o.id} — {o.merchantName} → {o.customerName}
              </option>
            ))}
          </select>

          <select
            className="tavila-input"
            value={selectedCourierIndex}
            onChange={(e) => setSelectedCourierIndex(Number(e.target.value))}
          >
            {availableCouriers.map((c, idx) => (
              <option key={`${c.name}-${idx}`} value={idx}>
                {c.name} ({c.phone})
              </option>
            ))}
          </select>

          {(() => {
            const currentOrder = orders.find((o) => o.id === selectedOrderForCourier) || orders[0];
            const targetCourier = availableCouriers[selectedCourierIndex] || availableCouriers[0];
            const parsed = normalizeInternationalPhone(targetCourier?.phone || '');
            const courierMsg = currentOrder
              ? isArabic
                ? `مهمة توصيل TAVILA رقم ${currentOrder.id} - الاستلام من: ${currentOrder.merchantName} (${currentOrder.merchantLocation}) - التسليم للعميل: ${currentOrder.customerName}`
                : `TAVILA Delivery ${currentOrder.id} - Pickup: ${currentOrder.merchantName} - Customer: ${currentOrder.customerName}`
              : '';

            return (
              <>
                <div className="tavila-role-row">
                  {parsed.isValid && (
                    <>
                      <a href={parsed.telHref} className="tavila-role-chip active" style={{ textDecoration: 'none' }}>
                        <PhoneCall size={11} style={{ verticalAlign: 'middle' }} />{' '}
                        {translate(language, 'ccCallPhone')}
                      </a>
                      <a
                        href={`https://wa.me/${parsed.e164.replace('+', '')}?text=${encodeURIComponent(courierMsg)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tavila-role-chip"
                        style={{ textDecoration: 'none', background: '#dcfce7', color: '#14532d' }}
                      >
                        <MessageCircle size={11} style={{ verticalAlign: 'middle' }} />{' '}
                        {translate(language, 'ccWhatsApp')}
                      </a>
                      <a
                        href={`sms:${parsed.e164}?body=${encodeURIComponent(courierMsg)}`}
                        className="tavila-role-chip"
                        style={{ textDecoration: 'none' }}
                      >
                        <Send size={11} style={{ verticalAlign: 'middle' }} />{' '}
                        {translate(language, 'ccSendMessage')}
                      </a>
                    </>
                  )}
                </div>

                <input
                  type="text"
                  className="tavila-input"
                  value={courierContactResult}
                  onChange={(e) => setCourierContactResult(e.target.value)}
                  placeholder={
                    isArabic
                      ? 'نتيجة التنسيق مع المندوب (تم قبول المهمة / في الطريق للتاجر...)'
                      : 'Courier coordination result'
                  }
                />
                <input
                  type="text"
                  className="tavila-input"
                  value={courierAssignNotes}
                  onChange={(e) => setCourierAssignNotes(e.target.value)}
                  placeholder={isArabic ? 'ملاحظات التوصيل' : 'Delivery notes'}
                />
                <button
                  type="button"
                  className="tavila-primary"
                  onClick={() => {
                    if (!currentOrder || !targetCourier) return;
                    onAssignOrderToCourier({
                      orderId: currentOrder.id,
                      courierName: targetCourier.name,
                      courierPhone: targetCourier.phone,
                      channel: 'whatsapp/phone',
                      result: courierContactResult || (isArabic ? 'تم التنسيق والإسناد' : 'Assigned'),
                      notes: courierAssignNotes
                    });
                    setCourierContactResult('');
                    setCourierAssignNotes('');
                    setFeedback(
                      isArabic
                        ? 'تم تحديث المندوب المسؤول وتوثيق الإجراء في سجل المتابعة.'
                        : 'Courier assignment updated and logged.'
                    );
                  }}
                >
                  {isArabic ? 'تأكيد التنسيق والإسناد للمندوب' : 'Confirm Courier Assignment'}
                </button>
              </>
            );
          })()}
        </div>
      )}

      {/* 5. سجل المتابعة */}
      {activeTab === 'logs' && (
        <div style={{ display: 'grid', gap: 6, marginTop: 6 }}>
          {activityLogs.map((log) => (
            <div className="tavila-order-card" key={log.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 4 }}>
                <strong>
                  {log.actionType} {log.orderId ? `(${log.orderId})` : ''}
                </strong>
                <span style={{ color: '#6b7280' }}>{log.createdAt}</span>
              </div>
              <div>
                <strong>{isArabic ? 'المنفذ:' : 'Actor:'}</strong> {log.actorName} ({log.actorRole}) |{' '}
                <strong>{isArabic ? 'النتيجة:' : 'Result:'}</strong> {log.actionResult}
              </div>
              {log.notes && (
                <div style={{ color: '#4b5563' }}>
                  <strong>{isArabic ? 'ملاحظات:' : 'Notes:'}</strong> {log.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 6. الملف الشخصي للكول سنتر */}
      {activeTab === 'profile' && (
        <div className="tavila-order-card" style={{ background: '#fff', marginTop: 6 }}>
          {currentAgent ? (
            <>
              <div>
                <strong>{isArabic ? 'الاسم:' : 'Name:'}</strong> {currentAgent.name}
              </div>
              <div>
                <strong>{isArabic ? 'الهاتف:' : 'Phone:'}</strong> {currentAgent.phone} |{' '}
                <strong>{isArabic ? 'واتساب:' : 'WhatsApp:'}</strong> {currentAgent.whatsapp}
              </div>
              <div>
                <strong>{isArabic ? 'البريد:' : 'Email:'}</strong> {currentAgent.email || '-'}
              </div>
              <div>
                <strong>{isArabic ? 'العنوان:' : 'Address:'}</strong> {currentAgent.address}
              </div>
              <div>
                <strong>{isArabic ? 'حالة الحساب:' : 'Account Status:'}</strong>{' '}
                <span style={{ color: '#14532d', fontWeight: 800 }}>
                  {currentAgent.status === 'active'
                    ? translate(language, 'callCenterActiveStatus')
                    : translate(language, 'callCenterSuspendedStatus')}
                </span>
              </div>
              <div style={{ marginTop: 4 }}>
                <strong>{isArabic ? 'إحصائيات الأداء:' : 'Performance Summary:'}</strong>{' '}
                {isArabic
                  ? `عدد العمليات المسجلة: ${agentHandledLogs.length} | الشكاوى المسجلة: ${complaints.length}`
                  : `Logged actions: ${agentHandledLogs.length} | Complaints: ${complaints.length}`}
              </div>
            </>
          ) : (
            <p style={{ margin: 0 }}>
              {isArabic
                ? 'أنت تتصفح لوحة تحكم الكول سنتر بصلاحيات الإدارة / المدير العام.'
                : 'Viewing Call Center Dashboard with Management / General Manager privileges.'}
            </p>
          )}
        </div>
      )}
    </section>
  );
    }
