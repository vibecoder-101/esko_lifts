import { BRAND_INFO } from '../data/eskoData';
import { useEskoStore } from '../context/EskoStoreContext';

/** Digits only, with India's country code added to plain 10-digit numbers. */
function toDialable(phone: string): string {
  const digits = phone.replace(/\D/g, '').replace(/^0+/, '');
  return digits.length === 10 ? `91${digits}` : digits;
}

export const telHref = (phone: string) => `tel:+${toDialable(phone)}`;

export const whatsappHref = (phone: string, message: string) =>
  `https://wa.me/${toDialable(phone)}?text=${encodeURIComponent(message)}`;

/** Phone and WhatsApp details from the site settings, editable in the admin panel. */
export function useContact() {
  const { settings } = useEskoStore();
  const phone = settings?.phone || BRAND_INFO.phone;
  const whatsapp = settings?.whatsapp || phone;
  return {
    phone,
    callHref: telHref(phone),
    whatsappLink: (message = 'Hello ESKO LIFTS, I would like to know more about your lifts.') =>
      whatsappHref(whatsapp, message),
  };
}
