import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { VellureInputField } from '../ui/VellureInputField';
import { colors } from '../../constants/theme';
import { CalendarDays, Check, Circle, ListChecks, Mail, Trash2, UserRoundCheck, UsersRound } from 'lucide-react-native';
import { VellureButton } from '../ui/VellureControls';
import { Note, PanelTitle, PilotButton, PilotCard, st } from './PilotControls';

type Task = { id: string; text: string; done: boolean };
type Guest = { id: string; text: string; attending: boolean };
type Milestone = { id: string; text: string; time: string };
type Invitation = { title: string; message: string };
interface EventDraft {
  tasks: Task[];
  guests: Guest[];
  timeline: Milestone[];
  invitation: Invitation;
}
const key = 'vellure-local-event-tools-v1';
const blank = (): EventDraft => ({ tasks: [], guests: [], timeline: [], invitation: { title: '', message: '' } });
let memory = blank();
const object = (input: unknown): input is Record<string, unknown> =>
  typeof input === 'object' && input !== null && !Array.isArray(input);
const row = (input: unknown): input is { id: string; text: string } =>
  object(input) && typeof input.id === 'string' && typeof input.text === 'string';
const validTime = (input: string) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(input);
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2);

function read(): EventDraft {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return memory;
    const raw = window.localStorage.getItem(key);
    if (!raw) return blank();
    const data: unknown = JSON.parse(raw);
    if (!object(data)) return blank();
    const invitation = object(data.invitation) ? data.invitation : {};
    return {
      tasks: (Array.isArray(data.tasks) ? data.tasks : []).filter(row).map(item => ({
        id: item.id, text: item.text, done: 'done' in item && item.done === true,
      })),
      guests: (Array.isArray(data.guests) ? data.guests : []).filter(row).map(item => ({
        id: item.id, text: item.text, attending: 'attending' in item && item.attending === true,
      })),
      timeline: (Array.isArray(data.timeline) ? data.timeline : []).filter(row).flatMap(item =>
        'time' in item && typeof item.time === 'string' && validTime(item.time)
          ? [{ id: item.id, text: item.text, time: item.time }] : []),
      invitation: {
        title: typeof invitation.title === 'string' ? invitation.title : '',
        message: typeof invitation.message === 'string' ? invitation.message : '',
      },
    };
  } catch { return memory; }
}

function store(draft: EventDraft) {
  memory = draft;
  if (typeof window === 'undefined') return 'Saved for this app session.';
  try {
    window.localStorage.setItem(key, JSON.stringify(draft));
    return 'Saved on this browser.';
  } catch { return 'Browser storage is unavailable. Changes last for this app session.'; }
}

export function EventWorkspace({ city }: { city: string }) {
  const [draft, setDraft] = useState(read);
  const [task, setTask] = useState('');
  const [guest, setGuest] = useState('');
  const [milestone, setMilestone] = useState('');
  const [time, setTime] = useState('');
  const [invitation, setInvitation] = useState(draft.invitation);
  const [saved, setSaved] = useState('');
  const [section, setSection] = useState<'Checklist' | 'Guests' | 'Timeline' | 'Invitation'>('Checklist');
  const update = (next: EventDraft) => { setDraft(next); setSaved(store(next)); };
  const sections = [
    ['Checklist', ListChecks], ['Guests', UsersRound], ['Timeline', CalendarDays], ['Invitation', Mail],
  ] as const;

  return <View style={st.stack}>
    <PanelTitle title="Event tools" subtitle={(city ? city + ' · ' : '') + 'Private planning notes for this local workspace.'} />
    <View style={styles.tools}>{sections.map(([name, Icon]) => <VellureButton key={name} accessibilityLabel={name}
      accessibilityState={{ selected: section === name }} style={[styles.tool, section === name && styles.activeTool]}
      onPress={() => { setSection(name); setSaved(''); }}>
      <Icon size={17} strokeWidth={1.7} color={section === name ? colors.primary : colors.textSecondary} />
      <Text numberOfLines={1} style={[styles.toolCopy, section === name && styles.toolActiveCopy]}>{name}</Text>
    </VellureButton>)}</View>
    {section === 'Checklist' && <PilotCard>
      <PanelTitle title="Checklist" subtitle={draft.tasks.filter(x => x.done).length + ' of ' + draft.tasks.length + ' completed'} />
      <VellureInputField label="Checklist task" accessibilityLabel="Checklist task" value={task} maxLength={140} onChangeText={setTask} />
      <View style={styles.actions}><PilotButton label="Add task" disabled={!task.trim()} onPress={() => {
        update({ ...draft, tasks: [...draft.tasks, { id: id(), text: task.trim(), done: false }] }); setTask('');
      }} /></View>
      {draft.tasks.length === 0 && <Text style={st.noteBody}>Add your first task to start planning.</Text>}
      {draft.tasks.map(item => <View key={item.id} style={styles.item}>
        <VellureButton style={styles.icon} accessibilityLabel={(item.done ? 'Reopen ' : 'Complete ') + item.text}
          onPress={() => update({ ...draft, tasks: draft.tasks.map(x => x.id === item.id ? { ...x, done: !x.done } : x) })}>
          {item.done ? <Check size={18} color={colors.success} /> : <Circle size={17} color={colors.textSecondary} />}
        </VellureButton>
        <View style={styles.itemCopy}><Text style={[st.label, item.done && styles.complete]}>{item.text}</Text>
          <Text style={st.noteBody}>{item.done ? 'Completed' : 'To do'}</Text></View>
        <VellureButton style={styles.icon} accessibilityLabel={'Remove task ' + item.text}
          onPress={() => update({ ...draft, tasks: draft.tasks.filter(x => x.id !== item.id) })}>
          <Trash2 size={16} strokeWidth={1.7} color={colors.textSecondary} />
        </VellureButton>
      </View>)}
    </PilotCard>}
    {section === 'Guests' && <PilotCard>
      <PanelTitle title="Guest list" subtitle={draft.guests.filter(x => x.attending).length + ' attending · ' + draft.guests.length + ' saved'} />
      <VellureInputField label="Guest name" accessibilityLabel="Guest name" value={guest} maxLength={120} onChangeText={setGuest} />
      <View style={styles.actions}><PilotButton label="Add guest" disabled={!guest.trim()} onPress={() => {
        update({ ...draft, guests: [...draft.guests, { id: id(), text: guest.trim(), attending: false }] }); setGuest('');
      }} /></View>
      {draft.guests.length === 0 && <Text style={st.noteBody}>Use fictional names while testing. Nothing is sent.</Text>}
      {draft.guests.map(item => <View key={item.id} style={styles.item}>
        <VellureButton style={styles.icon} accessibilityLabel={(item.attending ? 'Unconfirm ' : 'Confirm ') + item.text} onPress={() =>
          update({ ...draft, guests: draft.guests.map(x => x.id === item.id ? { ...x, attending: !x.attending } : x) })}>
          {item.attending ? <UserRoundCheck size={19} color={colors.success} /> : <Circle size={17} color={colors.textSecondary} />}
        </VellureButton>
        <View style={styles.itemCopy}><Text style={st.label}>{item.text}</Text>
          <Text style={st.noteBody}>{item.attending ? 'Attending' : 'Not confirmed'}</Text></View>
        <VellureButton style={styles.icon} accessibilityLabel={'Remove guest ' + item.text} onPress={() =>
          update({ ...draft, guests: draft.guests.filter(x => x.id !== item.id) })}>
          <Trash2 size={16} strokeWidth={1.7} color={colors.textSecondary} />
        </VellureButton>
      </View>)}
    </PilotCard>}
    {section === 'Timeline' && <PilotCard>
      <PanelTitle title="Event timeline" subtitle="Build an editable event-day schedule." />
      <VellureInputField label="Timeline item" accessibilityLabel="Timeline item" value={milestone} maxLength={120} onChangeText={setMilestone} />
      <VellureInputField label="Time (HH:MM)" accessibilityLabel="Time (HH:MM)" placeholder="18:30" value={time} maxLength={5} onChangeText={setTime} />
      {!!time && !validTime(time) && <Text style={st.noteBody}>Enter a 24-hour time such as 18:30.</Text>}
      <View style={styles.actions}><PilotButton label="Add to timeline" disabled={!milestone.trim() || !validTime(time)} onPress={() => {
        update({ ...draft, timeline: [...draft.timeline, { id: id(), text: milestone.trim(), time }] }); setMilestone(''); setTime('');
      }} /></View>
      {draft.timeline.length === 0 && <Text style={st.noteBody}>No timeline items yet.</Text>}
      {[...draft.timeline].sort((a, b) => a.time.localeCompare(b.time)).map(item => <View key={item.id} style={styles.item}>
        <View style={styles.itemCopy}><Text style={st.label}>{item.time} · {item.text}</Text></View>
        <VellureButton style={styles.icon} accessibilityLabel={'Remove timeline item ' + item.text} onPress={() =>
          update({ ...draft, timeline: draft.timeline.filter(x => x.id !== item.id) })}>
          <Trash2 size={16} strokeWidth={1.7} color={colors.textSecondary} />
        </VellureButton>
      </View>)}
    </PilotCard>}
    {section === 'Invitation' && <PilotCard>
      <PanelTitle title="Invitation draft" subtitle="Write and preview an invitation. This does not send messages." />
      <VellureInputField label="Invitation title" accessibilityLabel="Invitation title" maxLength={120} value={invitation.title}
        onChangeText={title => setInvitation({ ...invitation, title })} />
      <VellureInputField label="Invitation message" accessibilityLabel="Invitation message" maxLength={800} multiline value={invitation.message}
        onChangeText={message => setInvitation({ ...invitation, message })} />
      <View style={styles.actions}><PilotButton label="Save invitation draft" disabled={!invitation.title.trim() || !invitation.message.trim()}
        onPress={() => update({ ...draft, invitation: { title: invitation.title.trim(), message: invitation.message.trim() } })} /></View>
      {!!draft.invitation.title && <Note title={draft.invitation.title}>{draft.invitation.message}</Note>}
    </PilotCard>}
    {!!saved && <Text style={styles.saved} accessibilityLiveRegion="polite">{saved}</Text>}
  </View>;
}
const styles = StyleSheet.create({
  tools: { flexDirection: 'row', padding: 3, backgroundColor: colors.surfaceMuted, borderRadius: 15 },
  tool: { flex: 1, minWidth: 0, minHeight: 53, alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: 12 },
  activeTool: { backgroundColor: colors.surfaceCard },
  toolCopy: { fontSize: 11, lineHeight: 15, color: colors.textSecondary, fontWeight: '600' },
  toolActiveCopy: { color: colors.primary, fontWeight: '800' },
  actions: { flexDirection: 'row', alignItems: 'center' },
  item: { flexDirection: 'row', alignItems: 'center', gap: 7, borderTopWidth: 1, borderColor: colors.borderLight, minHeight: 53 },
  itemCopy: { flex: 1, paddingVertical: 6 },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12 },
  complete: { textDecorationLine: 'line-through', color: colors.textSecondary },
  saved: { color: colors.success, fontSize: 13, lineHeight: 19 },
});
