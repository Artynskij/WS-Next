export interface IMessage {
  type: string;
  username: string;
  text?: string;
  roomId: string;
  timestamp: string;
  messageId: string;
  roomUsers?: number;
}