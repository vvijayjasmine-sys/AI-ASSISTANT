import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { useWorkspace } from '../../context/WorkspaceContext';

interface VoiceRecorderProps {
  onTranscript: (text: string) => void;
}

export default function VoiceRecorder({ onTranscript }: VoiceRecorderProps) {
  const { addToast } = useWorkspace();
  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
          const text = event.results[0][0].transcript;
          if (text) {
            onTranscript(text);
            addToast({ title: 'Voice Transcribed', message: text, type: 'info' });
          }
          setIsRecording(false);
        };

        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
          setIsRecording(false);
          addToast({
            title: 'Microphone Notice',
            message: 'Speech recognition ended or microphone permission needed.',
            type: 'warning'
          });
        };

        recognition.onend = () => {
          setIsRecording(false);
        };

        recognitionRef.current = recognition;
      }
    }
  }, [onTranscript, addToast]);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      addToast({
        title: 'Voice Input Unavailable',
        message: 'Browser does not support SpeechRecognition. Please type your message.',
        type: 'warning'
      });
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsRecording(true);
        addToast({ title: 'Listening...', message: 'Speak clearly into your microphone.', type: 'info' });
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={toggleRecording}
      className={`composer-tool-btn ${isRecording ? 'active' : ''}`}
      title={isRecording ? 'Stop Recording' : 'Voice Input (Speech-to-Text)'}
      style={{
        color: isRecording ? 'var(--danger)' : undefined,
        animation: isRecording ? 'pulseDot 1.5s infinite' : 'none'
      }}
    >
      {isRecording ? <MicOff size={18} /> : <Mic size={18} />}
    </button>
  );
}
