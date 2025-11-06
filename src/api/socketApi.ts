import { Platform } from "react-native";
import { Observable } from "rxjs";
import store from "../store/store";
import { SOCKET_URL } from "../utils/constants";
import { getStoredValueForKey } from "../utils/LocalStorage";
import { AUTH } from "../utils/strings";

interface SocketParams {
  token: string;
  userId: string;
}

class SocketApis {
  private static instance: SocketApis | null = null;
  private socket: any;

  private constructor({ token, userId }: SocketParams) {
    if (Platform.OS === "web") {
      console.warn("Socket.IO not initialized on web.");
      return;
    }

    const socketIOClient = require("socket.io-client");
    const io = socketIOClient.io;

    const queryParams = {
      userId,
      authToken: token,
    };

    this.socket = io(SOCKET_URL, {
      path: "/socket/socket.io",
      query: queryParams,
      autoConnect: true,
    });

    this.socket.on("connect", () => {
      console.log("Socket connected");
    });
    this.socket.on("reconnect", (attempt) => {
      console.log("Socket reconnect", attempt);
    });
    this.socket.on("reconnect_error", (err) => {
      console.log("Socket reconnect error", err);
    });
    this.socket.on("reconnect_failed", () => {
      console.log("Socket reconnect failed");
    });
    this.socket.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
    });
  }

  public static async getInstance(): Promise<SocketApis> {
    if (!SocketApis.instance) {
      const token = await getStoredValueForKey(AUTH);
      const userId = store.getState().login.loginDetails?.userId;
      SocketApis.instance = new SocketApis({ token, userId });
    }
    return SocketApis.instance!;
  }

  public unSubscribe(): void {
    if (this.socket) {
      this.socket.disconnect();
    }
    SocketApis.instance = null;
  }

  public async sendMessage({
    senderId,
    members,
    message,
  }: {
    senderId: string;
    members: string[];
    message: string;
  }): Promise<void> {
    if (!this.socket) return;

    try {
      const authToken = await getStoredValueForKey(AUTH);
      this.socket.emit("sendMessage", {
        senderId,
        authToken,
        members,
        message,
      });
    } catch (error) {
      console.error("socket sendMessage error", error);
    }
  }

  public updateMessageStatusEvent({
    senderId,
    conversationId,
    members,
    status,
  }: {
    senderId: string;
    conversationId: string;
    members: string[];
    status: string;
  }): void {
    if (!this.socket) return;

    try {
      this.socket.emit("updateMessageStatus", {
        senderId,
        conversationId,
        members,
        status,
      });
    } catch (error) {
      console.error("socket updateMessageStatus error", error);
    }
  }

  public messageStatusChangedEvent(): Observable<any> {
    return new Observable((observer) => {
      if (!this.socket) {
        observer.complete();
        return;
      }

      this.socket.on("messageStatusChanged", (data) => observer.next(data));

      return () => {
        this.socket.off("messageStatusChanged");
      };
    });
  }

  public getMessage(): Observable<any> {
    return new Observable((observer) => {
      if (!this.socket) {
        observer.complete();
        return;
      }

      this.socket.on("getMessage", (data) => observer.next(data));

      return () => {
        this.socket.off("getMessage");
      };
    });
  }

  public getUsers(): Observable<any> {
    return new Observable((observer) => {
      if (!this.socket) {
        observer.complete();
        return;
      }

      try {
        this.socket.on("getUsers", (data) => {
          observer.next(data);
        });
      } catch (error) {
        console.error("socket getUsers error", error);
        observer.error(error);
      }
    });
  }
}

export default SocketApis;
