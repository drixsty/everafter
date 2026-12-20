/** Lien wa.me prêt à envoyer : numéro réduit à ses chiffres, message encodé. */
export const whatsappLink = (phone: string, message: string): string => {
  const digits = phone.replace(/\D/g, "").replace(/^00/, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
};
