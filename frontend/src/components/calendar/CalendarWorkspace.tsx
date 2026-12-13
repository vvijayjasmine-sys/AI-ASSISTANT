import React, { useState, useEffect } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { api } from '../../services/api';
import { CalendarEvent, ViewMode, CATEGORIES } from './types';
import CalendarHeader from './CalendarHeader';
import CalendarSidebar from './CalendarSidebar';
import CalendarMonthView from './CalendarMonthView';
import CalendarWeekView from './CalendarWeekView';
import CalendarDayView from './CalendarDayView';
import CalendarAgendaView from './CalendarAgendaView';
import EventDetailModal from './EventDetailModal';
import EventFormModal from './EventFormModal';
import AISmartSchedulerModal from './AISmartSchedulerModal';
import VirtualMeetingModal from './VirtualMeetingModal';

export default function CalendarWorkspace() {
  const { addToast } = useWorkspace();
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(Object.keys(CATEGORIES));

  // Modal States
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [activeDetailEvent, setActiveDetailEvent] = useState<CalendarEvent | null>(null);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [activeVirtualMeeting, setActiveVirtualMeeting] = useState<CalendarEvent | null>(null);

  // Form pre-fill slots
  const [formInitialDate, setFormInitialDate] = useState<string | undefined>(undefined);
  const [formInitialStartTime, setFormInitialStartTime] = useState<string | undefined>(undefined);
  const [formInitialEndTime, setFormInitialEndTime] = useState<string | undefined>(undefined);
  const [formInitialTitle, setFormInitialTitle] = useState<string | undefined>(undefined);
  const [formInitialCategory, setFormInitialCategory] = useState<string | undefined>(undefined);

  // Load events
  const loadEvents = async () => {
    try {
      const res = await api.listEvents();
      if (Array.isArray(res)) {
        setEvents(res);
      }
    } catch {
      // Local fallback
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  // Filter events by Search Query & Selected Categories
  const filteredEvents = events.filter(event => {
    // Category match
    const cat = event.category || 'work';
    if (!selectedCategories.includes(cat)) return false;

    // Search query match
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = event.title?.toLowerCase().includes(q);
      const matchDesc = event.description?.toLowerCase().includes(q);
      const matchLoc = event.location?.toLowerCase().includes(q);
      const matchAtt = Array.isArray(event.attendees)
        ? event.attendees.some(a => a.toLowerCase().includes(q))
        : (event.attendees || '').toLowerCase().includes(q);
      return matchTitle || matchDesc || matchLoc || matchAtt;
    }
    return true;
  });

  // Navigation handlers
  const handlePrev = () => {
    if (viewMode === 'month') {
      setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    } else if (viewMode === 'week') {
      setCurrentDate(prev => {
        const nextD = new Date(prev);
        nextD.setDate(nextD.getDate() - 7);
        return nextD;
      });
    } else if (viewMode === 'day') {
      setCurrentDate(prev => {
        const nextD = new Date(prev);
        nextD.setDate(nextD.getDate() - 1);
        return nextD;
      });
    } else {
      setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    }
  };

  const handleNext = () => {
    if (viewMode === 'month') {
      setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    } else if (viewMode === 'week') {
      setCurrentDate(prev => {
        const nextD = new Date(prev);
        nextD.setDate(nextD.getDate() + 7);
        return nextD;
      });
    } else if (viewMode === 'day') {
      setCurrentDate(prev => {
        const nextD = new Date(prev);
        nextD.setDate(nextD.getDate() + 1);
        return nextD;
      });
    } else {
      setCurrentDate(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    }
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Category filter handlers
  const handleToggleCategory = (catId: string) => {
    setSelectedCategories(prev =>
      prev.includes(catId) ? prev.filter(id => id !== catId) : [...prev, catId]
    );
  };

  const handleSelectAllCategories = () => {
    if (selectedCategories.length === Object.keys(CATEGORIES).length) {
      setSelectedCategories([]);
    } else {
      setSelectedCategories(Object.keys(CATEGORIES));
    }
  };

  // Create / Edit modal triggers
  const handleOpenCreate = (dateStr?: string, startTime?: string) => {
    setEditingEvent(null);
    setFormInitialDate(dateStr || currentDate.toISOString().split('T')[0]);
    setFormInitialStartTime(startTime || '14:00');
    setFormInitialEndTime(undefined);
    setFormInitialTitle('');
    setFormInitialCategory('work');
    setIsFormModalOpen(true);
  };

  const handleOpenCreateWithSlot = (slot: {
    date: string;
    startTime: string;
    endTime: string;
    title?: string;
    category?: string;
  }) => {
    setEditingEvent(null);
    setFormInitialDate(slot.date);
    setFormInitialStartTime(slot.startTime);
    setFormInitialEndTime(slot.endTime);
    setFormInitialTitle(slot.title || '');
    setFormInitialCategory(slot.category || 'work');
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (event: CalendarEvent) => {
    setActiveDetailEvent(null);
    setEditingEvent(event);
    setIsFormModalOpen(true);
  };

  const handleSaveEvent = async (eventData: Partial<CalendarEvent>) => {
    try {
      if (editingEvent) {
        await api.updateEvent(editingEvent.id, eventData);
        addToast({ title: 'Event Updated', message: eventData.title, type: 'success' });
      } else {
        await api.createEvent(eventData as any);
        addToast({ title: 'Event Scheduled', message: eventData.title, type: 'success' });
      }
      setIsFormModalOpen(false);
      loadEvents();
    } catch {
      addToast({ title: 'Failed to save event', type: 'error' });
    }
  };

  const handleDeleteEvent = async (id: string | number) => {
    try {
      await api.deleteEvent(id);
      setEvents(prev => prev.filter(e => String(e.id) !== String(id)));
      if (activeDetailEvent && String(activeDetailEvent.id) === String(id)) {
        setActiveDetailEvent(null);
      }
      addToast({ title: 'Event Deleted', type: 'info' });
    } catch {
      addToast({ title: 'Failed to delete event', type: 'error' });
    }
  };

  const handleExportIcs = (event: CalendarEvent) => {
    api.exportToIcs({
      title: event.title,
      description: event.description,
      start_time: event.start_time,
      end_time: event.end_time,
      location: event.location
    });
    addToast({ title: 'Calendar Invite Downloaded', message: `${event.title}.ics`, type: 'success' });
  };

  return (
    <div className="view-container" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Calendar Header Navigation & View Switcher */}
      <CalendarHeader
        currentDate={currentDate}
        viewMode={viewMode}
        searchQuery={searchQuery}
        onPrev={handlePrev}
        onNext={handleNext}
        onToday={handleToday}
        onViewModeChange={setViewMode}
        onSearchChange={setSearchQuery}
        onOpenCreate={() => handleOpenCreate()}
        onOpenAiSchedule={() => setIsAiModalOpen(true)}
      />

      {/* Main Layout: Sidebar + Active View Mode */}
      <div
        style={{
          display: 'flex',
          gap: '1.25rem',
          flex: 1,
          alignItems: 'flex-start',
          minHeight: 0
        }}
      >
        {/* Left Sidebar */}
        <CalendarSidebar
          currentDate={currentDate}
          events={events}
          selectedCategories={selectedCategories}
          onSelectDate={date => {
            setCurrentDate(date);
          }}
          onToggleCategory={handleToggleCategory}
          onSelectAllCategories={handleSelectAllCategories}
          onOpenCreateWithSlot={handleOpenCreateWithSlot}
          onJoinMeeting={event => setActiveVirtualMeeting(event)}
          onOpenAiSchedule={() => setIsAiModalOpen(true)}
        />

        {/* Center / Right Active View */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          {viewMode === 'month' && (
            <CalendarMonthView
              currentDate={currentDate}
              events={filteredEvents}
              onOpenCreate={handleOpenCreate}
              onOpenEventDetail={event => setActiveDetailEvent(event)}
            />
          )}

          {viewMode === 'week' && (
            <CalendarWeekView
              currentDate={currentDate}
              events={filteredEvents}
              onOpenCreate={handleOpenCreate}
              onOpenEventDetail={event => setActiveDetailEvent(event)}
            />
          )}

          {viewMode === 'day' && (
            <CalendarDayView
              currentDate={currentDate}
              events={filteredEvents}
              onOpenCreate={handleOpenCreate}
              onOpenEdit={handleOpenEdit}
              onDeleteEvent={handleDeleteEvent}
              onOpenEventDetail={event => setActiveDetailEvent(event)}
              onJoinMeeting={event => setActiveVirtualMeeting(event)}
            />
          )}

          {viewMode === 'agenda' && (
            <CalendarAgendaView
              events={filteredEvents}
              searchQuery={searchQuery}
              onOpenCreate={handleOpenCreate}
              onOpenEdit={handleOpenEdit}
              onDeleteEvent={handleDeleteEvent}
              onOpenEventDetail={event => setActiveDetailEvent(event)}
              onJoinMeeting={event => setActiveVirtualMeeting(event)}
              onExportIcs={handleExportIcs}
            />
          )}
        </div>
      </div>

      {/* Event Details Drawer / Popover Modal */}
      {activeDetailEvent && (
        <EventDetailModal
          event={activeDetailEvent}
          onClose={() => setActiveDetailEvent(null)}
          onOpenEdit={handleOpenEdit}
          onDelete={handleDeleteEvent}
          onJoinMeeting={event => {
            setActiveDetailEvent(null);
            setActiveVirtualMeeting(event);
          }}
        />
      )}

      {/* Event Create / Edit Form Modal */}
      {isFormModalOpen && (
        <EventFormModal
          isOpen={isFormModalOpen}
          editingEvent={editingEvent}
          initialDate={formInitialDate}
          initialStartTime={formInitialStartTime}
          initialEndTime={formInitialEndTime}
          initialTitle={formInitialTitle}
          initialCategory={formInitialCategory}
          onClose={() => setIsFormModalOpen(false)}
          onSave={handleSaveEvent}
          onDelete={handleDeleteEvent}
        />
      )}

      {/* AI Smart Natural Language Scheduler Modal */}
      {isAiModalOpen && (
        <AISmartSchedulerModal
          isOpen={isAiModalOpen}
          onClose={() => setIsAiModalOpen(false)}
          onEventCreated={() => loadEvents()}
        />
      )}

      {/* Interactive ChatVJ Virtual Meeting Room */}
      {activeVirtualMeeting && (
        <VirtualMeetingModal
          event={activeVirtualMeeting}
          onClose={() => setActiveVirtualMeeting(null)}
        />
      )}
    </div>
  );
}
