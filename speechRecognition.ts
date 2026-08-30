export type RecognitionErrorReason =
  | "unsupported"
  | "permission-denied"
  | "no-speech"
  | "network"
  | "unknown";

interface RecognitionHandlers {
  onResult: (transcript: string, isFinal: boolean) => void;
  onError: (reason: RecognitionErrorReason) => void;
  onEnd: () => void;
}

function getRecognitionCtor(): (new () => SpeechRecognition) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognition;
    webkitSpeechRecognition?: new () => SpeechRecognition;
  };
  return w.SpeechRecognition || w.webkitSpeechRecognition || null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getRecognitionCtor() !== null;
}

export class DumeSpeechRecognizer {
  private recognition: SpeechRecognition | null = null;
  private handlers: RecognitionHandlers | null = null;

  start(handlers: RecognitionHandlers): boolean {
    const Ctor = getRecognitionCtor();
    if (!Ctor) {
      handlers.onError("unsupported");
      return false;
    }

    this.handlers = handlers;
    this.recognition = new Ctor();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = "en-IN";

    this.recognition.onresult = (event: SpeechRecognitionEvent) => {
      const result = event.results[event.results.length - 1];
      const transcript = result[0].transcript;
      handlers.onResult(transcript, result.isFinal);
    };

    this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        handlers.onError("permission-denied");
      } else if (event.error === "no-speech") {
        handlers.onError("no-speech");
      } else if (event.error === "network") {
        handlers.onError("network");
      } else {
        handlers.onError("unknown");
      }
    };

    this.recognition.onend = () => handlers.onEnd();

    try {
      this.recognition.start();
      return true;
    } catch {
      handlers.onError("unknown");
      return false;
    }
  }

  stop() {
    this.recognition?.stop();
  }

  cancel() {
    this.recognition?.abort();
    this.handlers = null;
  }
}
