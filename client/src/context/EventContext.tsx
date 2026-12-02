import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiFetch } from '../lib/api';

export interface EventConfig {
  id: string;
  hackathonName: string;
  edition: string;
  tagline: string;
  idPrefix: string;
  institutionName: string;
  departmentName: string;
  venue: string;
  eventStartDate: string | null;
  eventEndDate: string | null;
  registrationOpenDate: string | null;
  registrationCloseDate: string | null;
  submissionDeadline: string | null;
  minTeamSize: number;
  maxTeamSize: number;
  registrationFeeEnabled: boolean;
  registrationFeeAmount: number;
  currency: string;
  officialEmail: string;
  emergencyContact: string;
  websiteUrl: string;
  prizesJson: Array<{ rank: string; amount: string; perks: string }> | null;
  judgingCriteriaJson: Array<{ key: string; label: string; maxScore: number }> | null;
  winnersPublished: boolean;
}

export interface TrackItem {
  id: string;
  slug: string;
  name: string;
  shortDesc: string;
  description: string;
  icon: string;
  accentColor: string;
  _count?: { problems: number };
}

export interface EventStats {
  totalParticipants: number;
  totalTeams: number;
  totalTracks: number;
  totalProblems: number;
  approvedRegistrations: number;
}

interface EventContextValue {
  config: EventConfig | null;
  tracks: TrackItem[];
  stats: EventStats | null;
  refreshEvent: () => Promise<void>;
}

const EventContext = createContext<EventContextValue | null>(null);

export function EventProvider({ children }: { children: React.ReactNode }) {
  const [config, setConfig] = useState<EventConfig | null>(null);
  const [tracks, setTracks] = useState<TrackItem[]>([]);
  const [stats, setStats] = useState<EventStats | null>(null);

  const refreshEvent = useCallback(async () => {
    try {
      const [cfgRes, trkRes, stRes] = await Promise.all([
        apiFetch<{ config: EventConfig }>('/api/public/config'),
        apiFetch<{ tracks: TrackItem[] }>('/api/public/tracks'),
        apiFetch<{ stats: EventStats }>('/api/public/stats'),
      ]);
      setConfig(cfgRes.config);
      setTracks(trkRes.tracks);
      setStats(stRes.stats);
    } catch {
      // keep existing state on transient error
    }
  }, []);

  useEffect(() => {
    refreshEvent();
  }, [refreshEvent]);

  return (
    <EventContext.Provider value={{ config, tracks, stats, refreshEvent }}>
      {children}
    </EventContext.Provider>
  );
}

export function useEvent() {
  const ctx = useContext(EventContext);
  if (!ctx) throw new Error('useEvent must be used within EventProvider');
  return ctx;
}
