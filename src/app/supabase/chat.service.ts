import { Injectable, inject } from '@angular/core';
import { SupabaseConnection } from './client';

@Injectable({ providedIn: 'root' })
export class ChatService {
  private readonly supabase = inject(SupabaseConnection).client;

  messages(conversationId: string) {
    return this.supabase
      .from('messages')
      .select('id, sender_id, kind, body, created_at')
      .eq('conversation_id', conversationId)
      .order('id', { ascending: false })
      .limit(50);
  }

  message(id: number) {
    return this.supabase
      .from('messages')
      .select('id, sender_id, kind, body, created_at')
      .eq('id', id)
      .maybeSingle();
  }

  sendMessage(conversationId: string, body: string) {
    return this.supabase.from('messages').insert({ conversation_id: conversationId, body });
  }

  async listenToChat(conversationId: string, onMessage: (id: number) => void) {
    await this.supabase.realtime.setAuth();
    const channel = this.supabase
      .channel(`conversation:${conversationId}`, { config: { private: true } })
      .on('broadcast', { event: 'new_message' }, ({ payload }) => onMessage(payload['id']))
      .subscribe();
    return () => this.supabase.removeChannel(channel);
  }

  conversations() {
    return this.supabase
      .from('conversations')
      .select(
        'id, is_group, title, listing_id, help_request_id, conversation_members(profile_id, last_read_at, profiles(first_name))',
      );
  }

  startListingChat(listingId: string) {
    return this.supabase.rpc('start_listing_chat', { p_listing: listingId });
  }

  startHelpChat(requestId: string) {
    return this.supabase.rpc('start_help_chat', { p_request: requestId });
  }

  joinSlotChat(slotId: number, day: string) {
    return this.supabase.rpc('join_slot_chat', { p_slot: slotId, p_day: day });
  }

  markAsRead(conversationId: string) {
    return this.supabase
      .from('conversation_members')
      .update({ last_read_at: new Date().toISOString() })
      .eq('conversation_id', conversationId);
  }
}
