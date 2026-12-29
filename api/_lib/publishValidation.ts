export function validateDocumentBeforePublish(doc: any): string[] {
  const errors: string[] = [];
  if (!doc || !Array.isArray(doc.sections) || doc.sections.length === 0) {
    errors.push("يجب أن تحتوي الصفحة على قسم واحد على الأقل.");
    return errors;
  }

  for (const s of doc.sections) {
    if (!s.enabled) continue;
    if (s.startsAt && s.endsAt && new Date(s.endsAt).getTime() <= new Date(s.startsAt).getTime()) {
      errors.push(`تاريخ انتهاء القسم (${s.sectionKey}) يجب أن يكون بعد تاريخ البداية.`);
    }
    if (s.type === "hero" && s.props?.showHeading) {
      if (!String(s.props.headingLine1?.ar || "").trim() && !String(s.props.headingLine2?.ar || "").trim()) {
        errors.push("العنوان الرئيسي في قسم البداية لا يمكن أن يكون فارغًا عند تفعيله.");
      }
    }
    if (s.type === "promo_banner" && s.props?.showText && !String(s.props.title?.ar || "").trim()) {
      errors.push("نص البانر الترويجي مطلوب عند تفعيله.");
    }
  }
  return errors;
}
