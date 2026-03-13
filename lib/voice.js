/**
 * BEATRICE Voice Module
 * Text-to-speech using Amazon Polly (Amy - British English)
 */

export class BeatriceVoice {
  constructor() {
    this.enabled = false;
    this.voice = 'Amy'; // British English
    this.speaking = false;
    this.queue = [];
    this.pollyEndpoint = null; // Configure with your AWS endpoint
    
    this.loadSettings();
  }
  
  async loadSettings() {
    const result = await chrome.storage.local.get(['voiceEnabled', 'voiceSettings']);
    this.enabled = result.voiceEnabled || false;
    
    if (result.voiceSettings) {
      this.voice = result.voiceSettings.voice || 'Amy';
    }
  }
  
  async saveSettings() {
    await chrome.storage.local.set({
      voiceEnabled: this.enabled,
      voiceSettings: {
        voice: this.voice
      }
    });
  }
  
  async speak(text, options = {}) {
    if (!this.enabled) return;
    
    const utterance = {
      text,
      priority: options.priority || 'normal'
    };
    
    if (this.speaking && options.priority !== 'high') {
      this.queue.push(utterance);
      return;
    }
    
    await this.synthesize(text);
  }
  
  async synthesize(text) {
    this.speaking = true;
    
    try {
      // Option 1: Use AWS Polly API directly
      if (this.pollyEndpoint) {
        const audioUrl = await this.pollySynthesize(text);
        await this.playAudio(audioUrl);
      } 
      // Option 2: Fallback to Web Speech API with British voice
      else {
        await this.webSpeechSynthesize(text);
      }
    } catch (error) {
      console.error('Speech synthesis error:', error);
    } finally {
      this.speaking = false;
      this.processQueue();
    }
  }
  
  async pollySynthesize(text) {
    // TODO: Implement AWS Polly API call
    // This requires AWS credentials and endpoint configuration
    
    // Wrap text in SSML with BEATRICE's voice characteristics
    const ssml = this.toSSML(text);
    
    const response = await fetch(this.pollyEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        text: ssml,
        textType: 'ssml',
        voiceId: 'Amy',
        engine: 'neural',
        languageCode: 'en-GB',
        outputFormat: 'mp3'
      })
    });
    
    const data = await response.json();
    return data.audioUrl;
  }
  
  toSSML(text) {
    // BEATRICE voice characteristics:
    // - Rate: 90% (measured, deliberate)
    // - Pitch: -2% (slightly lower, authoritative)
    // - Pauses between statements
    
    // Split into sentences and add pauses
    const sentences = text.split(/([.!?])\s+/).filter(s => s.trim());
    const processedText = sentences
      .map((s, i) => {
        if (s.match(/[.!?]/)) {
          return s + '<break time="400ms"/>';
        }
        return s;
      })
      .join(' ');
    
    return `<speak>
  <prosody rate="90%" pitch="-2%">
    ${processedText}
  </prosody>
</speak>`;
  }
  
  async webSpeechSynthesize(text) {
    return new Promise((resolve, reject) => {
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Try to find British English voice
      const voices = speechSynthesis.getVoices();
      const britishVoice = voices.find(v => 
        v.lang === 'en-GB' || 
        v.name.includes('British') ||
        v.name.includes('UK')
      );
      
      if (britishVoice) {
        utterance.voice = britishVoice;
      }
      
      // BEATRICE voice characteristics
      utterance.rate = 0.95;    // Slightly slower, measured
      utterance.pitch = 1.0;     // Neutral, professional
      utterance.volume = 0.9;    // Clear but not loud
      
      utterance.onend = resolve;
      utterance.onerror = reject;
      
      speechSynthesis.speak(utterance);
    });
  }
  
  async playAudio(url) {
    return new Promise((resolve, reject) => {
      const audio = new Audio(url);
      audio.onended = resolve;
      audio.onerror = reject;
      audio.play();
    });
  }
  
  processQueue() {
    if (this.queue.length > 0 && !this.speaking) {
      const next = this.queue.shift();
      this.synthesize(next.text);
    }
  }
  
  stop() {
    speechSynthesis.cancel();
    this.queue = [];
    this.speaking = false;
  }
  
  toggle() {
    this.enabled = !this.enabled;
    this.saveSettings();
    
    if (!this.enabled) {
      this.stop();
    }
    
    return this.enabled;
  }
  
  // Pre-defined BEATRICE phrases with optional follow-up questions
  getPhrases() {
    return {
      sessionStart: "Session timer started.",
      sessionEnd: "Session complete.",
      
      outcomeAlert: (outcomeId) => 
        `Outcome ${outcomeId} has no summative assessment artifact. Would you like to review where it should appear?`,
      
      outcomeWeakCoverage: (outcomeId) =>
        `Outcome ${outcomeId} is weakly covered. Consider adding a formative assessment.`,
      
      confusionDetected: (count, topic) =>
        `${count} students confused about ${topic}. Recommend a brief clarification.`,
      
      transitionPrompt: (minutesRemaining) =>
        `Consider transitioning to next section in ${minutesRemaining} minutes.`,
      
      rubricGenerated: "Rubric draft complete. Review criterion two for measurable verbs.",
      
      evidenceReady: "Evidence packet ready for export.",
      
      completionRate: (rate) =>
        `${rate} percent completion rate. Lab difficulty index: moderate.`,
      
      clarificationNeeded: (step) =>
        `Recommend small clarification in step ${step}.`
    };
  }
}

// Singleton instance
export const beatriceVoice = new BeatriceVoice();
