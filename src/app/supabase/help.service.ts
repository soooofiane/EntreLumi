import { Injectable, inject } from '@angular/core';
import { SupabaseConnection } from './client';

@Injectable({ providedIn: 'root' })
export class HelpService {
  private readonly supabase = inject(SupabaseConnection).client;

  helpRequests() {
    return this.supabase
      .from('help_requests')
      .select(
        'id, author_id, category, title, body, visibility, created_at, author:profiles!author_id(first_name, level), help_offers(count)',
      )
      .eq('status', 'open')
      .order('created_at', { ascending: false })
      .limit(50);
  }

  createHelpRequest(request: {
    category: string;
    title: string;
    body: string;
    visibility: 'all' | 'faculty' | 'level';
  }) {
    return this.supabase.from('help_requests').insert(request).select('id').single();
  }

  closeHelpRequest(id: string) {
    return this.supabase.from('help_requests').update({ status: 'closed' }).eq('id', id);
  }

  offerHelp(requestId: string) {
    return this.supabase.from('help_offers').insert({ request_id: requestId });
  }
}
