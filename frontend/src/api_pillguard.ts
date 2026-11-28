/**
 * API client for PillGuard AI
 */

import type { PillGuardAnalysisResponse, PreloadedTray } from './types_pillguard';

const API_BASE = '/api/pillguard';

export const pillguardApi = {
  async analyze(medicines: string[]): Promise<PillGuardAnalysisResponse> {
    const res = await fetch(`${API_BASE}/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ medicines }),
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`PillGuard analysis failed: ${err}`);
    }
    return res.json();
  },

  async snapTabletopPhoto(file: File): Promise<PillGuardAnalysisResponse> {
    const formData = new FormData();
    formData.append('file', file);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 18000);
    try {
      const res = await fetch(`${API_BASE}/snap`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });
      if (!res.ok) {
        const err = await res.text();
        throw new Error(`Photo vision scan failed: ${err}`);
      }
      return await res.json();
    } catch (err: any) {
      if (err.name === 'AbortError') {
        throw new Error('Photo vision scan timed out after 18 seconds. Please check server or retry.');
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
    }
  },

  async parseTextOrVoice(rawText: string): Promise<string[]> {
    const res = await fetch(`${API_BASE}/parse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ raw_text: rawText }),
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Parsing text failed: ${err}`);
    }
    const data = await res.json();
    return data.medicines || [];
  },

  async getTrays(): Promise<PreloadedTray[]> {
    const res = await fetch(`${API_BASE}/trays`);
    if (!res.ok) {
      throw new Error('Failed to fetch preloaded trays');
    }
    const data = await res.json();
    return data.trays || [];
  },

  async getVoiceBrief(analysis: PillGuardAnalysisResponse, language: 'hi' | 'en' = 'hi'): Promise<{ audio_text: string; language: string }> {
    const res = await fetch(`${API_BASE}/voice-brief`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ analysis, language }),
    });
    if (!res.ok) {
      throw new Error('Failed to generate voice briefing');
    }
    return res.json();
  },

  async crossCheck(
    medicines: string[],
    prescriptionText: string = '',
    voiceNote: string = ''
  ): Promise<import('./types_pillguard').MultimodalCrossCheckResponse> {
    const res = await fetch(`${API_BASE}/cross-check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        medicines,
        prescription_text: prescriptionText,
        voice_note: voiceNote,
      }),
    });
    if (!res.ok) {
      const err = await res.text();
      throw new Error(`Cross check failed: ${err}`);
    }
    return res.json();
  },
};
