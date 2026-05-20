import type { AllEvents } from "../types";

type EventHandler<T> = (payload: T) => void;

class EventBus {
  private handlers = new Map<string, Set<EventHandler<unknown>>>();

  on<K extends keyof AllEvents>(event: K, handler: EventHandler<AllEvents[K]>): () => void {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, new Set());
    }
    const set = this.handlers.get(event)!;
    set.add(handler as EventHandler<unknown>);

    return () => {
      set.delete(handler as EventHandler<unknown>);
    };
  }

  emit<K extends keyof AllEvents>(event: K, payload: AllEvents[K]): void {
    const set = this.handlers.get(event);
    if (set) {
      for (const handler of set) {
        handler(payload);
      }
    }
  }

  off<K extends keyof AllEvents>(event: K, handler: EventHandler<AllEvents[K]>): void {
    const set = this.handlers.get(event);
    if (set) {
      set.delete(handler as EventHandler<unknown>);
    }
  }

  clear(): void {
    this.handlers.clear();
  }
}

export const eventBus = new EventBus();
