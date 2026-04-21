import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { CommitteeMeeting } from '../types/committee.types';
import type { ChangeRequest } from '../types/changeRequest.types';
import { committeeData } from '../data/committee.data';

export function useCommittee(allRequests: ChangeRequest[]) {
  const [meetings, setMeetings] = useState<CommitteeMeeting[]>(committeeData);

  const addMeeting = useCallback((data: Omit<CommitteeMeeting, 'id' | 'olusturmaTarihi' | 'guncellenmeTarihi'>) => {
    const now = new Date().toISOString();
    const newMeeting: CommitteeMeeting = { ...data, id: uuidv4(), olusturmaTarihi: now, guncellenmeTarihi: now };
    setMeetings((prev) => [newMeeting, ...prev]);
    return newMeeting;
  }, []);

  const updateMeeting = useCallback((id: string, data: Partial<CommitteeMeeting>) => {
    setMeetings((prev) =>
      prev.map((m) => m.id === id ? { ...m, ...data, guncellenmeTarihi: new Date().toISOString() } : m)
    );
  }, []);

  const getMeetingById = useCallback((id: string) => {
    return meetings.find((m) => m.id === id);
  }, [meetings]);

  const getLatestMeeting = useCallback(() => {
    if (meetings.length === 0) return undefined;
    return meetings.reduce((latest, m) => m.tarih > latest.tarih ? m : latest);
  }, [meetings]);

  const resolveChanges = useCallback((ids: string[]) => {
    return ids.map((id) => allRequests.find((r) => r.id === id)).filter(Boolean) as ChangeRequest[];
  }, [allRequests]);

  const currentMeeting = getLatestMeeting() ?? null;

  return {
    meetings,
    loading: false,
    currentMeeting,
    addMeeting,
    updateMeeting,
    getMeetingById,
    getLatestMeeting,
    resolveChanges,
  };
}
