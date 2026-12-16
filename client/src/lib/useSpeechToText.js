import { useCallback, useEffect, useRef, useState } from "react";
import { speechSupported } from "./speech";

export function useSpeechToText(onText) {
  const [listening, setListening] = useState(false);
  const [supported] = useState(() => speechSupported());
  const onTextRef = useRef(onText);
  onTextRef.current = onText;

  const recRef = useRef(null);
  const activeRef = useRef(false);
  const baseRef = useRef("");
  const finalRef = useRef("");

  useEffect(() => {
    if (!speechSupported()) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-IN";

    rec.onresult = (event) => {
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        if (res.isFinal) finalRef.current += res[0].transcript + " ";
        else interim += res[0].transcript;
      }
      const merged = (baseRef.current + " " + finalRef.current + interim).replace(/\s+/g, " ").trimStart();
      onTextRef.current(merged);
    };
    rec.onerror = (event) => {
      if (["not-allowed", "service-not-allowed", "audio-capture"].includes(event.error)) {
        activeRef.current = false;
        setListening(false);
      }
    };
    rec.onend = () => {
      if (activeRef.current) {
        try {
          rec.start();
        } catch {
          /* already started */
        }
      } else {
        setListening(false);
      }
    };
    recRef.current = rec;
    return () => {
      activeRef.current = false;
      try {
        rec.onend = null;
        rec.stop();
      } catch {
        /* noop */
      }
    };
  }, []);

  const start = useCallback((baseText = "") => {
    const rec = recRef.current;
    if (!rec) return;
    baseRef.current = baseText || "";
    finalRef.current = "";
    activeRef.current = true;
    setListening(true);
    try {
      rec.start();
    } catch {
      /* already running */
    }
  }, []);

  const stop = useCallback(() => {
    activeRef.current = false;
    setListening(false);
    try {
      recRef.current?.stop();
    } catch {
      /* noop */
    }
  }, []);

  return { listening, supported, start, stop };
}
