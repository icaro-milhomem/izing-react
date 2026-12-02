import AppError from "../errors/AppError";

const removedChannels = new Set([
  "instagram", "facebook", "messenger", "hub_instagram", "hub_facebook", "hub_messenger"
]);

export const isRemovedChannel = (type?: string): boolean =>
  typeof type === "string" && removedChannels.has(type.toLowerCase());

export default function assertSupportedChannel(type?: string): void {
  if (isRemovedChannel(type)) {
    throw new AppError("ERR_CHANNEL_REMOVED", 400);
  }
}
