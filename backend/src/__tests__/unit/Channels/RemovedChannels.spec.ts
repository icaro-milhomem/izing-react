import assertSupportedChannel from "../../../helpers/assertSupportedChannel";
import SendMessageSystemProxy from "../../../helpers/SendMessageSystemProxy";
import SendWhatsAppMessage from "../../../services/WbotServices/SendWhatsAppMessage";
import SendWhatsAppMedia from "../../../services/WbotServices/SendWhatsAppMedia";

jest.mock("../../../libs/tbot", () => ({ getTbot: jest.fn() }));
jest.mock("../../../services/TbotServices/TelegramSendMessagesSystem", () => jest.fn());
jest.mock("../../../services/WbotServices/SendWhatsAppMessage", () => jest.fn());
jest.mock("../../../services/WbotServices/SendWhatsAppMedia", () => jest.fn());

beforeEach(() => jest.clearAllMocks());

it.each(["instagram", "facebook", "messenger", "hub_instagram", "hub_facebook", "hub_messenger"])(
  "rejects removed channel %s before it can fall through to WhatsApp",
  async channel => {
    expect(() => assertSupportedChannel(channel)).toThrow("ERR_CHANNEL_REMOVED");
    for (const media of [undefined, { filename: "attachment.png" }]) {
      await expect(SendMessageSystemProxy({
        ticket: { channel, whatsappId: 1 },
        messageData: media ? { mediaName: media.filename } : { body: "test" },
        media,
        userId: 1
      })).rejects.toMatchObject({ message: "ERR_CHANNEL_REMOVED", statusCode: 400 });
    }
    expect(SendWhatsAppMessage).not.toHaveBeenCalled();
    expect(SendWhatsAppMedia).not.toHaveBeenCalled();
  }
);

it("preserves WhatsApp text and quoted message dispatch", async () => {
  const ticket = { channel: "whatsapp", whatsappId: 1 };
  const quotedMsg = { id: "quoted-message" };
  (SendWhatsAppMessage as jest.Mock).mockResolvedValue({ id: "sent" });
  await expect(SendMessageSystemProxy({
    ticket, messageData: { body: "Hello", quotedMsg }, media: undefined, userId: 2
  })).resolves.toEqual({ id: "sent" });
  expect(SendWhatsAppMessage).toHaveBeenCalledWith({ body: "Hello", ticket, quotedMsg });
  expect(SendWhatsAppMedia).not.toHaveBeenCalled();
});

it("preserves WhatsApp media dispatch", async () => {
  const ticket = { channel: "whatsapp", whatsappId: 1 };
  const media = { filename: "attachment.png" };
  (SendWhatsAppMedia as jest.Mock).mockResolvedValue({ id: "media-sent" });
  await expect(SendMessageSystemProxy({
    ticket, messageData: { mediaName: media.filename }, media, userId: 2
  })).resolves.toEqual({ id: "media-sent" });
  expect(SendWhatsAppMedia).toHaveBeenCalledWith({ media, ticket, userId: 2 });
  expect(SendWhatsAppMessage).not.toHaveBeenCalled();
});
