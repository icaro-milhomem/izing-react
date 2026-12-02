import GetDefaultWhatsApp from "../../helpers/GetDefaultWhatsApp";
import persistContactProfilePic from "../../helpers/persistContactProfilePic";
import { getBaileys } from "../../libs/baileys";
import resolveBaileysJid from "../../helpers/resolveBaileysJid";
import Contact from "../../models/Contact";
import { isJidGroup, jidNormalizedUser } from "@whiskeysockets/baileys";
import { logger } from "../../utils/logger";

const ResolveContactProfilePicUrl = async (
  tenantId: string | number,
  number: string,
  serializedJid?: string,
  whatsappId?: number
): Promise<string | undefined> => {
  try {
    const whatsapp = whatsappId
      ? { id: whatsappId }
      : await GetDefaultWhatsApp(tenantId);
    const sock = getBaileys(whatsapp.id);
    if (!sock.isOpen) return undefined;
    const remoteJid = serializedJid?.includes("@") ? serializedJid : undefined;
    const contact = { number, lid: serializedJid } as Contact;
    const jid = remoteJid
      ? (isJidGroup(remoteJid) ? remoteJid : jidNormalizedUser(remoteJid))
      : resolveBaileysJid(contact);

    const remoteUrl = await sock.profilePictureUrl(jid, "preview", 5000);
    if (!remoteUrl) return undefined;

    return persistContactProfilePic(tenantId, number || jid.split("@")[0], remoteUrl);
  } catch (error) {
    const status = error?.output?.statusCode;
    if (status !== 401 && status !== 403 && status !== 404) {
      logger.debug(`ResolveContactProfilePicUrl tenant=${tenantId} status=${status ?? "unavailable"}`);
    }
  }

  return undefined;
};

export default ResolveContactProfilePicUrl;
