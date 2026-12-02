import { Op } from "sequelize";
import GetDefaultWhatsApp from "../../helpers/GetDefaultWhatsApp";
import socketEmit from "../../helpers/socketEmit";
import Contact from "../../models/Contact";
import { logger } from "../../utils/logger";
import ResolveContactProfilePicUrl from "./ResolveContactProfilePicUrl";

const attempts = new Map<string, number>();
const pending = new Map<string, Promise<boolean>>();
const retryDelay = 6 * 60 * 60 * 1000;

const refresh = (contact: Contact, whatsappId?: number): Promise<boolean> => {
  if (contact.profilePicUrl || !contact.isWAContact) return Promise.resolve(false);

  const key = `${contact.tenantId}:${contact.id}`;
  const running = pending.get(key);
  if (running) return running;

  const retryAt = attempts.get(key);
  if (retryAt && retryAt > Date.now()) return Promise.resolve(false);

  const task = (async () => {
    const url = await ResolveContactProfilePicUrl(
      contact.tenantId,
      contact.number,
      contact.remoteJid || contact.lid,
      whatsappId
    );
    if (!url) return false;

    const [updated] = await Contact.update({ profilePicUrl: url }, {
      where: { id: contact.id, tenantId: contact.tenantId, profilePicUrl: contact.profilePicUrl ?? null }
    });
    if (updated) contact.profilePicUrl = url;
    return Boolean(updated);
  })().catch(error => {
    logger.warn(`Contact profile photo refresh failed contact=${contact.id}: ${error.message}`);
    return false;
  }).finally(() => {
    pending.delete(key);
  });

  if (attempts.size >= 5000) {
    const oldest = attempts.keys().next().value;
    if (oldest) attempts.delete(oldest);
  }
  attempts.delete(key);
  attempts.set(key, Date.now() + retryDelay);
  pending.set(key, task);
  return task;
};

export const refreshContactProfilePics = async (
  contacts: Contact[],
  tenantId: string | number,
  whatsappId?: number
): Promise<void> => {
  try {
    const candidates = contacts.filter(contact => contact.isWAContact && !contact.profilePicUrl);
    if (!candidates.length) return;
    const channelId = whatsappId || (await GetDefaultWhatsApp(tenantId).catch(() => null))?.id;
    if (!channelId) return;

    let updated = 0;
    let firstChanged: Contact | undefined;
    for (let index = 0; index < candidates.length; index += 3) {
      const batch = candidates.slice(index, index + 3);
      const results = await Promise.all(batch.map(contact => refresh(contact, channelId)));
      const changes = batch.filter((_, offset) => results[offset]);
      updated += changes.length;
      firstChanged ??= changes[0];
    }
    if (firstChanged) {
      logger.info(`Contact profile photos refreshed tenant=${tenantId} count=${updated}`);
      socketEmit({ tenantId, type: "contact:update", payload: firstChanged });
    }
  } catch (error) {
    logger.warn(`Contact profile photo refresh tenant=${tenantId}: ${error.message}`);
  }
};

export const refreshRecentContactProfilePics = async (
  tenantId: number | string,
  whatsappId: number
): Promise<void> => {
  try {
    const contacts = await Contact.findAll({
      where: {
        tenantId,
        isWAContact: true,
        [Op.or]: [{ profilePicUrl: "" }, { profilePicUrl: null }]
      },
      order: [["updatedAt", "DESC"]],
      limit: 20
    });
    await refreshContactProfilePics(contacts, tenantId, whatsappId);
  } catch (error) {
    logger.warn(`Recent contact profile photo refresh tenant=${tenantId}: ${error.message}`);
  }
};

export default refreshContactProfilePics;
