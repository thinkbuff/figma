import EventEmitter from 'eventemitter3';

export type MessageEventTypes<T extends Record<string, unknown>> = EventEmitter.EventNames<T>;

export type MessageEventObject<
  T extends Record<string, unknown>,
  K extends MessageEventTypes<T>,
> = T[K] extends undefined
  ? {
      /**
       * unique message id
       */
      key?: string;
      /**
       * message event type
       */
      type: K;
    }
  : {
      /**
       * unique message id
       */
      key?: string;
      /**
       * message event type
       */
      type: K;
      /**
       * message event data
       */
      data: T[K];
    };

export type MessageEventListener<T extends Record<string, unknown>, K extends MessageEventTypes<T>> = (
  message: MessageEventObject<T, K>,
) => void;

function getEventNameWithKey(type: string | symbol, key: string = '') {
  return key ? `${type.toString()}::${key}` : type;
}

function isInFigmaSandbox(): boolean {
  return typeof globalThis.window === 'undefined';
}

export function createMessageChannel<MessageEvents extends Record<string, unknown> = Record<string, unknown>>() {
  const emitter = new EventEmitter();
  let detachHostListener: (() => void) | null = null;

  function ensureAttached() {
    if (detachHostListener !== null) {
      return;
    }

    try {
      if (isInFigmaSandbox()) {
        if (typeof figma === 'undefined' || !figma?.ui) {
          return;
        }

        function handleSandboxMessage(message: MessageEventObject<MessageEvents, MessageEventTypes<MessageEvents>>) {
          if (!message?.type) {
            return;
          }

          // Intentional request/response asymmetry: sandbox handlers usually register
          // once without a key and receive keyed requests, whereas browser listeners
          // strictly match `type::key` so concurrent responses never crosstalk.
          const keyedEvent = message.key ? getEventNameWithKey(message.type, message.key) : message.type;
          const targetEvent = message.key && emitter.listenerCount(keyedEvent) > 0 ? keyedEvent : message.type;
          emitter.emit(targetEvent, message);
        }

        if (typeof figma.ui.on === 'function') {
          figma.ui.on('message', handleSandboxMessage);
          detachHostListener = () => {
            if (typeof figma.ui.off === 'function') {
              figma.ui.off('message', handleSandboxMessage);
            }
          };
        } else {
          const previousHandler = figma.ui.onmessage;
          figma.ui.onmessage = handleSandboxMessage;
          detachHostListener = () => {
            if (figma.ui.onmessage === handleSandboxMessage) {
              figma.ui.onmessage = previousHandler;
            }
          };
        }
      } else {
        function handleWindowMessage(event: MessageEvent) {
          const message = event.data?.pluginMessage as
            | MessageEventObject<MessageEvents, MessageEventTypes<MessageEvents>>
            | undefined;

          if (!message?.type) {
            return;
          }

          const eventName = getEventNameWithKey(message.type, message.key);
          emitter.emit(eventName, message);
        }

        globalThis.window.addEventListener('message', handleWindowMessage);
        detachHostListener = () => {
          globalThis.window?.removeEventListener?.('message', handleWindowMessage);
        };
      }
    } catch (error) {
      console.warn('[MessageChannel](addMessageEventListener)', error);
    }
  }

  function removeMessageListener<T extends MessageEventTypes<MessageEvents>>(
    type: T,
    listener: MessageEventListener<MessageEvents, T>,
    options: {
      /**
       * unique id for the message
       */
      key?: string;
    } = {},
  ) {
    const { key = '' } = options;
    const eventName = getEventNameWithKey(type, key);
    emitter.off(eventName, listener);
  }

  return {
    /**
     * Registers a listener for a specific message event and returns an unsubscribe function.
     *
     * @param type - The type of the message event.
     * @param listener - The callback function to be executed when the event is triggered.
     * @param [options] - Optional parameters for the event listener.
     * @param [options.key] - A unique identifier for the message.
     * @param [options.once] - Specifies if the listener should be executed only once.
     *
     * @returns Unsubscribe function that removes this listener.
     */
    onMessage<T extends MessageEventTypes<MessageEvents>>(
      type: T,
      listener: MessageEventListener<MessageEvents, T>,
      options: {
        /**
         * unique id for the message
         */
        key?: string;
        /**
         * Add a one-time listener for a given message.
         */
        once?: boolean;
      } = {},
    ): () => void {
      ensureAttached();
      const { key = '', once = false } = options;
      const eventName = getEventNameWithKey(type, key);

      if (once) {
        emitter.once(eventName, listener);
      } else {
        emitter.on(eventName, listener);
      }

      return () => {
        removeMessageListener(type, listener, { key });
      };
    },
    /**
     * Posts a message to the Figma UI or parent window.
     *
     * @param message - The message to be posted.
     */
    postMessage<T extends MessageEventTypes<MessageEvents>>(message: MessageEventObject<MessageEvents, T>) {
      if (isInFigmaSandbox()) {
        figma.ui.postMessage(message);

        return;
      }

      globalThis.window?.parent?.postMessage?.({ pluginMessage: message }, '*');
    },
    /**
     * Removes a message listener for a specific event type and listener function.
     *
     * @param type - The type of the message event.
     * @param listener - The callback function to be removed as a listener.
     * @param [options] - Optional parameters for the event listener.
     * @param [options.key] - A unique identifier for the message.
     */
    removeMessageListener,
    /**
     * Removes all listeners for a specific message event type, or all listeners if no type is
     * provided.
     *
     * @param type - The type of the message event. If not provided, all listeners will be removed.
     */
    removeAllMessageListeners<T extends MessageEventTypes<MessageEvents>>(type?: T) {
      if (type === undefined) {
        emitter.removeAllListeners();

        return;
      }

      const prefix = `${type.toString()}::`;
      emitter.removeAllListeners(type);
      for (const eventName of emitter.eventNames()) {
        if (typeof eventName === 'string' && eventName.startsWith(prefix)) {
          emitter.removeAllListeners(eventName);
        }
      }
    },
    /**
     * Detaches the underlying host (`window` or `figma.ui`) listener and clears all handlers.
     */
    dispose() {
      detachHostListener?.();
      detachHostListener = null;
      emitter.removeAllListeners();
    },
  };
}
