import { Injectable, inject } from '@angular/core';
import { AuthService } from './supabase/auth.service';
import { ProfileService } from './supabase/profile.service';
import { NotificationsService } from './supabase/notifications.service';
import { ListingsService } from './supabase/listings.service';
import { SportsService } from './supabase/sports.service';
import { HelpService } from './supabase/help.service';
import { EventsService } from './supabase/events.service';
import { ChatService } from './supabase/chat.service';
import { SafetyService } from './supabase/safety.service';

export type { Level, Profile, NewListing, NewReport } from './supabase/types';

@Injectable({ providedIn: 'root' })
export class SupabaseService {
  private readonly authService = inject(AuthService);
  readonly signIn = this.authService.signIn.bind(this.authService);
  readonly verifyCode = this.authService.verifyCode.bind(this.authService);
  readonly signOut = this.authService.signOut.bind(this.authService);
  readonly getUser = this.authService.getUser.bind(this.authService);
  readonly authChanges = this.authService.authChanges.bind(this.authService);

  private readonly profileService = inject(ProfileService);
  readonly profile = this.profileService.profile.bind(this.profileService);
  readonly createProfile = this.profileService.createProfile.bind(this.profileService);
  readonly updateProfile = this.profileService.updateProfile.bind(this.profileService);
  readonly faculties = this.profileService.faculties.bind(this.profileService);
  readonly campuses = this.profileService.campuses.bind(this.profileService);

  private readonly notificationsService = inject(NotificationsService);
  readonly notificationSettings = this.notificationsService.notificationSettings.bind(
    this.notificationsService,
  );
  readonly updateNotificationSettings = this.notificationsService.updateNotificationSettings.bind(
    this.notificationsService,
  );

  private readonly listingsService = inject(ListingsService);
  readonly activeListings = this.listingsService.activeListings.bind(this.listingsService);
  readonly listing = this.listingsService.listing.bind(this.listingsService);
  readonly myListings = this.listingsService.myListings.bind(this.listingsService);
  readonly createListing = this.listingsService.createListing.bind(this.listingsService);
  readonly updateListing = this.listingsService.updateListing.bind(this.listingsService);
  readonly markSold = this.listingsService.markSold.bind(this.listingsService);
  readonly deleteListing = this.listingsService.deleteListing.bind(this.listingsService);
  readonly addListingPhoto = this.listingsService.addListingPhoto.bind(this.listingsService);
  readonly photoUrl = this.listingsService.photoUrl.bind(this.listingsService);
  readonly favorites = this.listingsService.favorites.bind(this.listingsService);
  readonly addFavorite = this.listingsService.addFavorite.bind(this.listingsService);
  readonly removeFavorite = this.listingsService.removeFavorite.bind(this.listingsService);

  private readonly sportsService = inject(SportsService);
  readonly sports = this.sportsService.sports.bind(this.sportsService);
  readonly mySports = this.sportsService.mySports.bind(this.sportsService);
  readonly setMySports = this.sportsService.setMySports.bind(this.sportsService);
  readonly sportSlots = this.sportsService.sportSlots.bind(this.sportsService);
  readonly closures = this.sportsService.closures.bind(this.sportsService);
  readonly attendance = this.sportsService.attendance.bind(this.sportsService);
  readonly attend = this.sportsService.attend.bind(this.sportsService);
  readonly cancelAttendance = this.sportsService.cancelAttendance.bind(this.sportsService);
  readonly upcomingSessions = this.sportsService.upcomingSessions.bind(this.sportsService);
  readonly createSession = this.sportsService.createSession.bind(this.sportsService);
  readonly joinSession = this.sportsService.joinSession.bind(this.sportsService);
  readonly leaveSession = this.sportsService.leaveSession.bind(this.sportsService);
  readonly cancelSession = this.sportsService.cancelSession.bind(this.sportsService);

  private readonly helpService = inject(HelpService);
  readonly helpRequests = this.helpService.helpRequests.bind(this.helpService);
  readonly createHelpRequest = this.helpService.createHelpRequest.bind(this.helpService);
  readonly closeHelpRequest = this.helpService.closeHelpRequest.bind(this.helpService);
  readonly offerHelp = this.helpService.offerHelp.bind(this.helpService);

  private readonly eventsService = inject(EventsService);
  readonly upcomingEvents = this.eventsService.upcomingEvents.bind(this.eventsService);
  readonly createEvent = this.eventsService.createEvent.bind(this.eventsService);
  readonly joinEvent = this.eventsService.joinEvent.bind(this.eventsService);
  readonly leaveEvent = this.eventsService.leaveEvent.bind(this.eventsService);

  private readonly chatService = inject(ChatService);
  readonly messages = this.chatService.messages.bind(this.chatService);
  readonly message = this.chatService.message.bind(this.chatService);
  readonly sendMessage = this.chatService.sendMessage.bind(this.chatService);
  readonly listenToChat = this.chatService.listenToChat.bind(this.chatService);
  readonly conversations = this.chatService.conversations.bind(this.chatService);
  readonly startListingChat = this.chatService.startListingChat.bind(this.chatService);
  readonly startHelpChat = this.chatService.startHelpChat.bind(this.chatService);
  readonly joinSlotChat = this.chatService.joinSlotChat.bind(this.chatService);
  readonly markAsRead = this.chatService.markAsRead.bind(this.chatService);

  private readonly safetyService = inject(SafetyService);
  readonly reviewsOf = this.safetyService.reviewsOf.bind(this.safetyService);
  readonly addReview = this.safetyService.addReview.bind(this.safetyService);
  readonly blockedUsers = this.safetyService.blockedUsers.bind(this.safetyService);
  readonly block = this.safetyService.block.bind(this.safetyService);
  readonly unblock = this.safetyService.unblock.bind(this.safetyService);
  readonly uploadScreenshot = this.safetyService.uploadScreenshot.bind(this.safetyService);
  readonly sendReport = this.safetyService.sendReport.bind(this.safetyService);
  readonly myReports = this.safetyService.myReports.bind(this.safetyService);
}
