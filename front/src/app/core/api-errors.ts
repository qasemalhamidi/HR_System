/** Arabic translations for the API's business-rule messages (English is returned by the backend). */
const EXACT: Record<string, string> = {
  'Invalid email or password': 'البريد الإلكتروني أو كلمة المرور غير صحيحة',
  'Unauthorized': 'انتهت الجلسة، يرجى تسجيل الدخول من جديد',
  'Insufficient permissions': 'ليست لديك صلاحية لتنفيذ هذا الإجراء',
  'Duplicate value (already exists)': 'القيمة موجودة مسبقًا (مثل البريد الإلكتروني أو اسم القسم)',
  'Record is referenced by other data': 'لا يمكن تنفيذ العملية لارتباط السجل ببيانات أخرى',
  'Department not found': 'القسم غير موجود',
  'Employee not found': 'الموظف غير موجود',
  'Department does not exist': 'القسم المحدد غير موجود',
  'Job title does not exist': 'المسمى الوظيفي المحدد غير موجود',
  'Cannot delete a department that has employees': 'لا يمكن حذف قسم يحتوي على موظفين',
  'You cannot delete your own account': 'لا يمكنك حذف حسابك الخاص',
  'You cannot deactivate your own account': 'لا يمكنك تعطيل حسابك الخاص',
  'You cannot remove your own HR role': 'لا يمكنك إزالة صلاحية الموارد البشرية عن حسابك',
  'Current password is incorrect': 'كلمة المرور الحالية غير صحيحة',
  'Today is a weekend': 'اليوم عطلة نهاية الأسبوع',
  'You have already checked in today': 'سجّلت حضورك اليوم مسبقًا',
  'You have already checked out today': 'سجّلت انصرافك اليوم مسبقًا',
  'You have not checked in today': 'لم تسجّل حضورك اليوم بعد',
  'You are on approved leave today': 'أنت في إجازة معتمدة اليوم',
  'End date must be on or after start date': 'تاريخ النهاية يجب أن يكون بعد تاريخ البداية أو مساويًا له',
  'The selected range contains no working days': 'الفترة المحددة لا تحتوي على أيام عمل',
  'You already have a leave request in this period': 'لديك طلب إجازة آخر يتداخل مع هذه الفترة',
  'Annual leave cannot span two calendar years; split the request': 'الإجازة السنوية لا يمكن أن تمتد على سنتين، يرجى تقسيم الطلب',
  'Leave request not found': 'طلب الإجازة غير موجود',
  'Only pending requests can be cancelled': 'يمكن إلغاء الطلبات قيد الانتظار فقط',
  'You cannot review your own request': 'لا يمكنك مراجعة طلبك الخاص',
  'This request has already been reviewed': 'تمت مراجعة هذا الطلب مسبقًا',
  'Employee has insufficient annual leave balance': 'رصيد الإجازة السنوية للموظف غير كافٍ',
  'Cannot generate payroll for a future month': 'لا يمكن إنشاء رواتب لشهر مستقبلي',
  'Payslip not found': 'كشف الراتب غير موجود',
  'Employee cannot be deleted': 'لا يمكن حذف هذا الموظف',
};

export function translateApiError(message: string, lang: 'ar' | 'en'): string {
  if (lang === 'en') return message;
  if (EXACT[message]) return EXACT[message];
  const bal = /^Insufficient annual leave balance \(remaining (-?\d+) days\)$/.exec(message);
  if (bal) return `رصيد الإجازة السنوية غير كافٍ (المتبقي ${bal[1]} يوم)`;
  return message;
}
