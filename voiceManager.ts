import {
  DumeSpeechRecognizer,
  isSpeechRecognitionSupported,
  type RecognitionErrorReason,
} from "./speechRecognition";
import { speak, stopSpeaking, isSpeechSynthesisSupported } from "./textToSpeech";
import type { OrbState } from "@/lib/types";

interface VoiceManagerCallbacks {
  onStateChange: (state: OrbState) => void;
  onTranscript: (text: string, isFinal: boolean) => void;
  onError?: (reason: RecognitionErrorReason) => void;
}

export class VoiceManager {
  private recognizer = new DumeSpeechRecognizer();
  private callbacks: VoiceManagerCallbacks;

  constructor(callbacks: VoiceManagerCallbacks) {
    this.callbacks = callbacks;
  }

  get supported() {
    return {
      recognition: isSpeechRecognitionSupported(),
      synthesis: isSpeechSynthesisSupported(),
    };
  }

  startListening() {
    if (!isSpeechRecognitionSupported()) {
      this.callbacks.onError?.("unsupported");
      return;
    }
    this.callbacks.onStateChange("listening");
    this.recognizer.start({
      onResult: (text, isFinal) => this.callbacks.onTranscript(text, isFinal),
      onError: (reason) => {
        this.callbacks.onStateChange("error");
        this.callbacks.onError?.(reason);
      },
      onEnd: () => this.callbacks.onStateChange("idle"),
    });
  }

  stopListening() {
    this.recognizer.stop();
  }

  cancelListening() {
    this.recognizer.cancel();
    this.callbacks.onStateChange("idle");
  }

  speakReply(text: string, opts?: { rate?: number; volume?: number; voiceURI?: string }) {
    this.callbacks.onStateChange("speaking");
    speak(text, {
      ...opts,
      onEnd: () => this.callbacks.onStateChange("idle"),
      onError: () => this.callbacks.onStateChange("idle"),
    });
  }

  interruptSpeech() {
    stopSpeaking();
    this.callbacks.onStateChange("idle");
  }
}

/**
 * WakeWordManager — interface stub only.
 *
 * Real always-listening "Hey DUM-E" wake-word detection is NOT implemented
 * here on purpose: browsers do not allow background microphone access when
 * a tab isn't focused, and the Web Speech API isn't reliable for continuous
 * keyword spotting. This class exists so a future implementation (e.g. a
 * WASM keyword-spotting model, or a native Android wrapper) can be dropped
 * in without changing any calling code.
 */
export class WakeWordManager {
  private enabled = false;

  isSupported(): boolean {
    return false; // honestly report: not implemented in the web version yet
  }

  enable(): void {
    throw new Error(
      "Wake-word detection is not implemented in the web version yet. See ROADMAP.md."
    );
  }

  disable(): void {
    this.enabled = false;
  }

  get isEnabled(): boolean {
    return this.enabled;
  }
}
