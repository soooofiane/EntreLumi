import { Injectable, inject } from '@angular/core';
import { SupabaseConnection } from './client';
import { NewListing } from './types';

const LISTING_COLUMNS =
  'id, seller_id, category, campus_id, title, description, price_cents, status, created_at, ' +
  'seller:profiles!seller_id(first_name, level), listing_photos(storage_path, position)';

@Injectable({ providedIn: 'root' })
export class ListingsService {
  private readonly supabase = inject(SupabaseConnection).client;

  activeListings(category?: string) {
    let query = this.supabase
      .from('listings')
      .select(LISTING_COLUMNS)
      .eq('status', 'active')
      .order('created_at', { ascending: false })
      .limit(50);
    if (category) query = query.eq('category', category);
    return query;
  }

  listing(id: string) {
    return this.supabase.from('listings').select(LISTING_COLUMNS).eq('id', id).maybeSingle();
  }

  myListings(userId: string) {
    return this.supabase.from('listings').select(LISTING_COLUMNS).eq('seller_id', userId);
  }

  createListing(listing: NewListing) {
    return this.supabase.from('listings').insert(listing).select('id').single();
  }

  updateListing(id: string, changes: Partial<NewListing>) {
    return this.supabase.from('listings').update(changes).eq('id', id);
  }

  markSold(id: string, buyerId: string | null) {
    return this.supabase
      .from('listings')
      .update({ status: 'sold', buyer_id: buyerId })
      .eq('id', id);
  }

  deleteListing(id: string) {
    return this.supabase.from('listings').delete().eq('id', id);
  }

  async addListingPhoto(userId: string, listingId: string, file: File, position = 0) {
    const path = `${userId}/${crypto.randomUUID()}`;
    const upload = await this.supabase.storage.from('listing-photos').upload(path, file);
    if (upload.error) return upload;
    return this.supabase
      .from('listing_photos')
      .insert({ listing_id: listingId, storage_path: path, position });
  }

  photoUrl(path: string) {
    return this.supabase.storage.from('listing-photos').createSignedUrl(path, 3600);
  }

  favorites() {
    return this.supabase.from('favorites').select('listing_id');
  }

  addFavorite(listingId: string) {
    return this.supabase.from('favorites').insert({ listing_id: listingId });
  }

  removeFavorite(listingId: string) {
    return this.supabase.from('favorites').delete().eq('listing_id', listingId);
  }
}
