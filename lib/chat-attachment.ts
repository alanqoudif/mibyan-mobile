type AttachmentHandler = (text: string) => void;

let handler: AttachmentHandler | null = null;

export function registerAttachmentHandler(next: AttachmentHandler) {
  handler = next;
  return () => {
    if (handler === next) handler = null;
  };
}

export function submitAttachment(text: string) {
  handler?.(text);
}
