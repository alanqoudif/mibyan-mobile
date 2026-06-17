const arabicDigits = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

export function toArabicDigits(value: number | string) {
  return String(value).replace(/\d/g, (digit) => arabicDigits[Number(digit)]);
}

export function relativeArabicTime(date: string | Date) {
  const then = new Date(date).getTime();
  const diffSeconds = Math.max(1, Math.floor((Date.now() - then) / 1000));

  if (diffSeconds < 60) return "الآن";

  const minutes = Math.floor(diffSeconds / 60);
  if (minutes < 60) return `قبل ${toArabicDigits(minutes)} دقيقة`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `قبل ${toArabicDigits(hours)} ساعة`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `قبل ${toArabicDigits(days)} يوم`;

  return new Intl.DateTimeFormat("ar-OM", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}
