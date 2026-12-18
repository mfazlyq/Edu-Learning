export interface PublicTestimonialDto {
  id: string;
  displayName: string;
  participantRole: string | null;
  rating: number;
  comment: string;
  totalScoreSnapshot: number | null;
  createdAt: string;
}

/**
 * Menyamarkan nama lengkap menjadi nama depan + inisial kata berikutnya
 * (mis. "Ahmad Rahman" -> "Ahmad R.", "Budi" -> "B***").
 */
export function maskTestimonialName(fullName: string): string {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "Peserta Digilearn";
  if (parts.length === 1) {
    const first = parts[0];
    return first.length <= 2
      ? `${first[0]}*`
      : `${first.slice(0, 2)}${"*".repeat(Math.min(4, first.length - 2))}`;
  }
  const firstWord = parts[0];
  const restInitials = parts
    .slice(1, 3)
    .map((word) => `${word[0].toUpperCase()}.`)
    .join(" ");
  return `${firstWord} ${restInitials}`;
}

export function getRatingLabel(rating: number): string {
  switch (rating) {
    case 5:
      return "Sangat Puas";
    case 4:
      return "Puas";
    case 3:
      return "Cukup Baik";
    case 2:
      return "Kurang Puas";
    case 1:
      return "Perlu Perbaikan";
    default:
      return "Pilih Rating 1–5 Bintang";
  }
}
