import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { CalendarDays, ChevronRight, Phone, X } from 'lucide-react-native';
import { colors, typography } from '../../constants/theme';
import type { ChatMessage, Listing, PlannerBrief, RequestStatus, ServiceRequest, WeddingFunctionId } from '../../../vellure-backend/local-pilot/models';
import { customerPilot, errorText } from '../../services/marketplacePilot';
import { VellureInputField } from '../ui/VellureInputField';
import { functionNames, validEventDate as validDate, type WeddingItinerary } from './WeddingJourney';
import { money, Note, PanelTitle, PilotButton, PilotCard, st } from './PilotControls';
import { CalendarModal } from '../ui/CalendarModal';
import { VellureButton } from '../ui/VellureControls';

type Run = (task: () => Promise<void>) => void;
const statuses: Record<RequestStatus, string> = {
  pending: 'Awaiting vendor response', accepted: 'Request accepted', declined: 'Request declined', booked: 'Booking confirmed',
};

export function RequestForm({ listing, token, busy, run, onRequested, brief, wedding, initialFunction }: {
  listing: Listing;
  token: string | null;
  busy: boolean;
  run: Run;
  onRequested: (value: ServiceRequest) => void;
  brief: PlannerBrief;
  wedding?: WeddingItinerary;
  initialFunction?: WeddingFunctionId | null;
}) {
  const { width } = useWindowDimensions();
  const [calendarOpen, setCalendarOpen] = useState(false);
  const eligible = wedding?.steps.filter((step) => listing.functionIds?.includes(step.id)) ?? [];
  const initial = eligible.find((step) => step.id === initialFunction) ?? (eligible.length === 1 ? eligible[0] : undefined);
  const [functionId, setFunction] = useState<WeddingFunctionId | undefined>(initial?.id);
  const [date, setDate] = useState(initial?.date || brief.date || '');
  const tagged = Boolean(listing.functionIds?.length);
  const validFunction = !tagged || eligible.some((step) => step.id === functionId);
  const [guests, setGuests] = useState(brief.guests ? String(brief.guests) : '');
  const [note, setNote] = useState('');
  const canSubmit = Boolean(token && validFunction && validDate(date) && /^[1-9][0-9]*$/.test(guests) && !busy);
  return <PilotCard>
    <PanelTitle title="Request this service" subtitle={'Only ' + listing.vendorName + ' receives this request. This does not book it.'} />
    {tagged ? <>
      <Text style={st.label}>Wedding function</Text>
      <View style={st.row}>{eligible.map((step) => <PilotButton key={step.id} label={'Select ' + functionNames[step.id]}
        variant={functionId === step.id ? 'primary' : 'outline'} onPress={() => { setFunction(step.id); setDate(step.date || brief.date || ''); }} />)}</View>
      {!eligible.length ? <Note title="No matching itinerary function">Add a wedding function this vendor covers, then return.</Note> : null}
    </> : null}
    <View style={[styles.fields, width >= 600 && styles.fieldsWide]}>
      <View style={width >= 600 && styles.field}>
        <VellureInputField label="Event date (YYYY-MM-DD)" accessibilityLabel="Event date (YYYY-MM-DD)"
          value={date} onChangeText={setDate} maxLength={10} placeholder="YYYY-MM-DD"
          error={date.length === 10 && !validDate(date) ? 'Enter a valid calendar date.' : undefined}
          rightAction={<VellureButton accessibilityLabel="Choose event date" style={styles.calendarButton} onPress={() => setCalendarOpen(true)}>
            <CalendarDays color={colors.primary} size={19} strokeWidth={1.7} />
          </VellureButton>} />
      </View>
      <View style={width >= 600 && styles.field}>
        <VellureInputField label="Guests" accessibilityLabel="Guests" value={guests} onChangeText={setGuests}
          keyboardType="number-pad" maxLength={6} />
      </View>
    </View>
    <CalendarModal visible={calendarOpen} currentDate={validDate(date) ? date : undefined} onClose={() => setCalendarOpen(false)}
      onDateSelect={(next) => { setDate(next); setCalendarOpen(false); }} />
    <VellureInputField label="Note to vendor" accessibilityLabel="Note to vendor" value={note} onChangeText={setNote}
      placeholder="Optional details about your event" multiline maxLength={500} />
    <View style={styles.formFooter}>
      <View><Text style={styles.kicker}>FIXED PRICE</Text><Text style={styles.price}>{money(listing.pricePaise)}</Text></View>
      <PilotButton label="Request service" disabled={!canSubmit}
      onPress={() => {
        if (!token || !canSubmit) return;
        run(async () => onRequested(await customerPilot.request(token,
          { listingId: listing.id, eventDate: date, guests: Number(guests), note: note.trim() || undefined,
            ...(wedding && functionId ? { weddingId: wedding.id, functionId } : {}) })));
      }} />
    </View>
  </PilotCard>;
}

export function RequestsInbox({ requests, onOpen }: { requests: ServiceRequest[]; onOpen: (id: string) => void }) {
  const groups = new Map<string, ServiceRequest[]>();
  for (const request of requests) {
    const group = request.weddingId || 'other';
    groups.set(group, [...(groups.get(group) ?? []), request]);
  }
  return <View style={styles.inbox}>
    <PanelTitle title="Requests & bookings" subtitle={requests.length ? requests.length + ' requests and bookings' : 'Your service activity'} />
    {requests.length ? [...groups].map(([id, items], index) => <View key={id} style={styles.group}>
      {id !== 'other' ? <Text style={styles.kicker}>{'WEDDING ITINERARY ' + (index + 1)}</Text> : null}
      <View style={styles.inboxList}>{items.map((request, row) => <VellureButton key={request.id}
        style={[styles.inboxRow, row > 0 && styles.inboxRule]}
        accessibilityLabel={'Open request: ' + request.listing.title} onPress={() => onOpen(request.id)}>
        <View style={styles.inboxCopy}>
          <Text style={styles.inboxName}>{request.listing.title}</Text>
          <Text style={st.noteBody}>{request.eventDate}{request.functionId ? ' · ' + functionNames[request.functionId] : ''}</Text>
          <Text style={[styles.statusTag, request.status === 'booked' && styles.statusGood, request.status === 'declined' && styles.statusDeclined]}>
            {statuses[request.status]}
          </Text>
        </View>
        <ChevronRight size={19} color={colors.primary} strokeWidth={1.65} />
      </VellureButton>)}</View>
    </View>) : <Note title="No requests yet">Choose an approved listing and request the service.</Note>}
  </View>;
}

export function RequestWorkspace({ request, token, busy, run, onUpdate }: {
  request: ServiceRequest;
  token: string;
  busy: boolean;
  run: Run;
  onUpdate: (request: ServiceRequest) => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatError, setChatError] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [sharing, setSharing] = useState(false);
  const [phone, setPhone] = useState('');
  const canChat = request.status === 'accepted' || request.status === 'booked';
  const canSendPhone = /^\+?[0-9][0-9 -]{6,16}[0-9]$/.test(phone.trim());


  useEffect(() => {
    if (!canChat) return;
    let alive = true;
    let active = false;
    const refresh = async () => {
      if (active) return;
      active = true;
      try {
        const current = await customerPilot.chat(token, request.id);
        if (alive) {
          setMessages((old) => {
            const ids = new Set(current.map((item) => item.id));
            const pending = old.filter((item) => !ids.has(item.id));
            return [...current, ...pending];
          });
          setChatError(null);
        }
      } catch (error) {
        if (alive) setChatError(errorText(error));
      } finally { active = false; }
    };
    void refresh();
    const interval = setInterval(() => { void refresh(); }, 2200);
    return () => { alive = false; clearInterval(interval); };
  }, [canChat, request.id, token]);

  const send = (body: string, after: () => void) => {
    if (!body.trim() || busy) return;
    run(async () => {
      const response = await customerPilot.send(token, request.id, body.trim());
      setMessages((old) => old.some((item) => item.id === response.id) ? old : [...old, response]);
      after();
    });
  };
  const payment = (outcome: 'success' | 'failure') =>
    run(async () => onUpdate(await customerPilot.payment(token, request.id, outcome)));

  return <View style={st.stack}>
    <PilotCard>
      <PanelTitle title={request.listing.title} subtitle={request.listing.vendorName + ' · ' + request.listing.city} />
      {request.functionId ? <Text style={styles.kicker}>{functionNames[request.functionId]}</Text> : null}
      <Note title={statuses[request.status]} tone={request.status === 'booked' ? 'success' : 'neutral'}>
        {request.status === 'pending' ? 'The vendor has been notified.' :
          request.status === 'declined' ? 'This request is closed. Explore another service.' :
            request.status === 'booked' ? 'Confirmed using a simulated payment. No money was charged.' : 'Not booked yet. Confirm the offer before testing checkout.'}
      </Note>
      <Text style={st.noteBody}>{request.eventDate} · {request.guests} guests</Text>
      <Text style={st.label}>Price when requested: {money(request.listedPricePaise)}</Text>
      {request.note ? <Text style={st.noteBody}>{request.note}</Text> : null}
    </PilotCard>
    {canChat ? <PilotCard>
      <PanelTitle title="Chat with vendor" subtitle="Ask what is included or discuss the price. Chat is visible only to this booking’s participants." />
      {chatError ? <Note title="Chat unavailable" tone="error">{chatError}</Note> : null}
      {messages.length ? <View style={styles.conversation}>{messages.map((message) =>
        <View key={message.id} style={[styles.bubble, message.sender === 'customer' && styles.bubbleOwn]}>
          <Text style={styles.messageBy}>{message.sender === 'customer' ? 'You' : request.listing.vendorName}</Text>
          <Text style={styles.messageText}>{message.text}</Text>
        </View>)}</View> : <Text style={st.noteBody}>No messages yet.</Text>}
      <VellureInputField label="Message vendor" accessibilityLabel="Message vendor" value={chatInput} onChangeText={setChatInput}
        maxLength={1000} multiline placeholder="Write a message" />
      <View style={styles.actions}>
        <PilotButton label="Send message" disabled={busy || !chatInput.trim()} onPress={() => send(chatInput, () => setChatInput(''))} />
        <VellureButton accessibilityLabel={sharing ? 'Cancel sharing' : 'Share a test phone number'} style={styles.contactButton}
          onPress={() => setSharing(!sharing)}>
          {sharing ? <X size={16} color={colors.primary} /> : <Phone size={15} color={colors.primary} />}
          <Text style={styles.contactLabel}>{sharing ? 'Cancel' : 'Share test number'}</Text>
        </VellureButton>
      </View>
      {sharing ? <View style={st.stack}>
        <Note title="Only use a fictional phone number">Sending adds the number to the shared local chat.</Note>
        <VellureInputField label="Test phone number" accessibilityLabel="Test phone number" keyboardType="phone-pad"
          value={phone} onChangeText={setPhone} maxLength={18} />
        <View style={styles.actions}><PilotButton label="Send test phone number" variant="outline" disabled={busy || !canSendPhone}
          onPress={() => send('My test phone number: ' + phone.trim(), () => { setPhone(''); setSharing(false); })} /></View>
      </View> : null}
    </PilotCard> : null}
    {request.status === 'accepted' && request.offer ? <PilotCard>
      <PanelTitle title={request.offer.status === 'agreed' ? 'Agreed offer' : 'Review vendor offer'} />
      <Text style={st.label}>{money(request.offer.pricePaise)} · {request.offer.status === 'agreed' ? 'Agreed' : 'Proposed'}</Text>
      {request.offer.status === 'proposed' ? <>
        <Text style={st.noteBody}>Accepting this amount unlocks test checkout. It does not charge anything.</Text>
        <View style={styles.actions}><PilotButton label="Accept offer" disabled={busy}
          onPress={() => run(async () => onUpdate(await customerPilot.acceptOffer(token, request.id, request.offer?.revision)))} /></View>
      </> : <>
        <Note title="Development checkout only">Use these controls to test both payment outcomes. No card, UPI or bank details are needed.</Note>
        {request.payment?.status === 'failed' ? <Note tone="error" title="Simulated payment failed">
          Your booking is not confirmed. You can retry the test.
        </Note> : null}
        <View style={styles.actions}><PilotButton label="Simulate failed payment" variant="outline" disabled={busy} onPress={() => payment('failure')} />
        <PilotButton label="Simulate successful payment" disabled={busy} onPress={() => payment('success')} /></View>
      </>}
    </PilotCard> : null}
    {request.status === 'booked' && request.payment?.status === 'paid' ? <PilotCard>
      <PanelTitle title="Test receipt" subtitle="Not a real payment receipt" />
      <Text style={styles.price}>{money(request.payment.pricePaise)} <Text style={styles.statusGood}>· Simulated paid</Text></Text>
      <Text selectable style={st.noteBody}>{request.payment.reference}</Text>
      <Text style={st.noteBody}>Booking status: confirmed · Event upcoming</Text>
    </PilotCard> : null}
  </View>;
}

const styles = StyleSheet.create({
  fields: { gap: 10 },
  fieldsWide: { flexDirection: 'row', alignItems: 'flex-start' },
  field: { flex: 1, minWidth: 0 },
  calendarButton: { alignItems: 'center', justifyContent: 'center', width: 44, height: 44, marginRight: -8, borderRadius: 10 },
  contactButton: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 7, minHeight: 44, borderRadius: 10 },
  contactLabel: { color: colors.primary, fontSize: 12, fontWeight: '700' },
  formFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap',
    gap: 11, borderTopWidth: 1, borderTopColor: colors.borderLight, paddingTop: 12 },
  price: { color: colors.wineDark, fontFamily: typography.serif, fontSize: 24, lineHeight: 30 },
  kicker: { color: colors.goldDark, fontSize: 11, lineHeight: 17, fontWeight: '800', letterSpacing: 1 },
  inbox: { gap: 17 },
  group: { gap: 7 },
  inboxList: { borderWidth: 1, borderColor: colors.borderLight, borderRadius: 15, backgroundColor: colors.surfaceCard },
  inboxRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 15, paddingVertical: 11, minHeight: 53 },
  inboxRule: { borderTopWidth: 1, borderTopColor: colors.borderLight },
  inboxCopy: { gap: 3, flex: 1 },
  inboxName: { color: colors.wineDark, fontFamily: typography.serif, fontSize: 18, lineHeight: 23 },
  statusTag: { alignSelf: 'flex-start', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 8, overflow: 'hidden',
    backgroundColor: colors.blushLight, color: colors.primary, fontSize: 11, fontWeight: '700' },
  statusGood: { backgroundColor: colors.successLight, color: colors.success, fontSize: 11, fontWeight: '700' },
  statusDeclined: { backgroundColor: colors.errorLight, color: colors.error },
  conversation: { gap: 8 },
  bubble: { alignSelf: 'flex-start', maxWidth: '85%', paddingHorizontal: 12, paddingVertical: 8, gap: 3,
    borderRadius: 12, backgroundColor: colors.surfaceMuted },
  bubbleOwn: { alignSelf: 'flex-end', backgroundColor: colors.blushLight, borderWidth: 1, borderColor: colors.borderLight },
  messageBy: { color: colors.primary, fontWeight: '700', fontSize: 11, lineHeight: 16 },
  messageText: { fontSize: 14, lineHeight: 20, color: colors.textPrimary },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
});
