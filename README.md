# EntreLumi: backend guide for the frontend

Everything goes through `SupabaseService` (`src/app/supabase.ts`). You don't need to write queries.

```ts
private supabase = inject(SupabaseService)
```

## Service organization

`SupabaseService` remains the compatible entry point for existing components. Its methods delegate to feature services in `src/app/supabase/`:

- `auth.service.ts`: OTP, current user, sessions and sign-out.
- `profile.service.ts`: profiles, faculties and campuses.
- `notifications.service.ts`: notification preferences.
- `listings.service.ts`: listings, photos and favorites.
- `sports.service.ts`: sports preferences, slots, attendance and sessions.
- `help.service.ts`: help requests and offers.
- `events.service.ts`: events and participation.
- `chat.service.ts`: conversations, messages and realtime subscriptions.
- `safety.service.ts`: reviews, blocks and reports.

All feature services use the single client in `client.ts`. Shared interfaces live in `types.ts` and are also exported from `supabase.ts`. New components can inject a feature service directly, for example `inject(ProfileService)` imported from `./supabase/profile.service`.

## Method results

Methods don't throw on a database error. They return `{ data, error }`, so always check `error`.

```ts
const { data, error } = await this.supabase.activeListings()
if (error) { /* show a message */ return }
this.listings.set(data)
```

- **IDs:** users, listings, requests, events, sessions and conversations use text UUIDs. Faculties, campuses, sports and slots use numbers.
- **Dates:** a day is `'2027-01-18'`. A date with a time is an ISO string (`new Date().toISOString()`).
- **Prices:** in cents. `3000` means 30 €, and `0` means free (don).
- **Counts:** `session_participants`, `event_participants` and `help_offers` arrive as `[{ count: 3 }]`.
- **Current user:** `(await this.supabase.getUser())?.id` gives the `userId` some methods need.

## Login and profile

The Angular auth service rejects addresses outside `@univ-lyon2.fr` before requesting or verifying OTPs and returns no current user for non-university accounts. Invalid-domain calls to `signIn` and `verifyCode` reject with an Error; display its message. This frontend check does not replace server-side enforcement.

In Supabase Authentication > Hooks, enable the **Before User Created** Postgres hook using `public.hook_lyon2_email`. The function already exists and has been tested with accepted and rejected domains; its activation must be verified in the dashboard. The hook only restricts new accounts. Existing non-university accounts must be reviewed separately; they have not been deleted or disabled by this change.

| Method | What it does |
|---|---|
| `signIn(email)` | Emails a 6-digit code. Only `@univ-lyon2.fr` can sign up |
| `verifyCode(email, code)` | Checks the code and signs in |
| `signOut()` | Signs out |
| `getUser()` | Current user, or `null` |
| `authChanges(callback)` | Runs on sign-in and sign-out |
| `profile(user)` | Own profile. `data: null` means go to onboarding |
| `createProfile(user, profile)` | End of onboarding. Call only if the consent box is ticked |
| `updateProfile(user, changes)` | Edits the profile |
| `faculties()`, `campuses()`, `sports()` | Lists for dropdowns and chips |
| `mySports(userId)`, `setMySports(userId, ids)` | Chosen sports |
| `notificationSettings(userId)`, `updateNotificationSettings(userId, changes)` | The 4 switches: `new_messages`, `sport_reminder`, `faculty_items`, `weekly_events` |

## Listings (Annonces)

| Method | What it does |
|---|---|
| `activeListings(category?)` | Latest 50. Omit the category for "Tout" |
| `listing(id)`, `myListings(userId)` | One listing, or your own |
| `createListing(listing)` | Returns the new `id` |
| `updateListing(id, changes)`, `deleteListing(id)` | Seller only |
| `markSold(id, buyerId)` | The buyer must have messaged about it. `null` if unknown |
| `addListingPhoto(userId, listingId, file, position)` | JPEG, PNG or WebP, 5 MB max |
| `photoUrl(storagePath)` | `data.signedUrl` for an `<img>`, valid 1 hour |
| `favorites()`, `addFavorite(id)`, `removeFavorite(id)` | Saved listings |

## Sport (Bouger)

| Method | What it does |
|---|---|
| `sportSlots()` | All slots. `weekdays`: 1 = Monday |
| `closures()` | Holiday periods |
| `attendance(slotId, day)` | `count` = number coming |
| `attend(slotId, day)`, `cancelAttendance(slotId, day)` | "Je viens" |
| `upcomingSessions()` | Sessions proposed by students |
| `createSession(session)` | The host is added automatically. 2 to 30 people |
| `joinSession(id)`, `leaveSession(id)`, `cancelSession(id)` | Cancel is host only |

## Help and agenda

| Method | What it does |
|---|---|
| `helpRequests()` | Open requests you're allowed to see |
| `createHelpRequest(request)` | `visibility`: `all`, `faculty` or `level` |
| `offerHelp(id)`, `closeHelpRequest(id)` | Then open the chat with `startHelpChat(id)` |
| `upcomingEvents()` | Events, soonest first |
| `createEvent(event)` | Returns the new `id` |
| `joinEvent(id)`, `leaveEvent(id)` | Participation |

## Chat

| Method | What it does |
|---|---|
| `conversations()` | Your conversations and their members |
| `startListingChat(id)`, `startHelpChat(id)` | `data` = conversation id |
| `joinSlotChat(slotId, day)` | Group chat. Call `attend` first |
| `messages(id)` | Latest 50, **newest first** |
| `message(messageId)` | One message, or `null` if hidden |
| `sendMessage(id, text)` | 1 to 2000 characters |
| `listenToChat(id, callback)` | Signals new message ids. Returns a stop function |
| `markAsRead(id)` | Updates your last read time |

```ts
const stop = await this.supabase.listenToChat(id, async (messageId) => {
  const { data } = await this.supabase.message(messageId)
  if (data) this.messages.update((list) => [...list, data])
})
// in ngOnDestroy: stop()
```

Your own messages arrive this way too, so don't add them twice.

## Reviews, blocks, reports

| Method | What it does |
|---|---|
| `reviewsOf(userId)`, `addReview(review)` | Rating 1 to 5, only between buyer and seller after a sale |
| `block(userId)`, `unblock(userId)`, `blockedUsers()` | Content is hidden both ways |
| `uploadScreenshot(userId, file)` | Returns `path` for the report |
| `sendReport(report)`, `myReports()` | `status`: `En cours` or `Traité` |

## Allowed values (copy exactly)

- **Level:** `L1`, `L2`, `L3`, `LP`, `M1`, `M2`, `Doctorat`, `DU`
- **Interests:** `Acheter et vendre`, `Donner`, `Entraide pour les cours`, `Faire du sport`, `Sorties`, `Trouver un coloc`
- **Listing categories:** `Livres et cours`, `Logement`, `Meubles`, `Électroménager`, `Mobilité`, `Vêtements`, `Tech`, `Dons`, `Autres`
- **Help categories:** `Cours`, `Mémoire`, `Stage et job`, `Logement`, `Administratif`, `Coup de main`, `Autres`
- **Event categories:** `Soirées`, `Sport`, `Culture`, `Révisions`, `Sorties`, `Autres`
- **Report reasons:** `Arnaque ou tentative`, `Propos insultants ou harcèlement`, `Annonce interdite ou trompeuse`, `Ce n'est pas un étudiant de Lyon 2`, `Autre chose`

## Common errors

| Code | Meaning |
|---|---|
| `42501` | Not allowed: not signed in, not the owner, or blocked |
| `23505` | Already done (joined, favorited, reviewed) |
| `23503` | Something referenced is missing, often the profile (finish onboarding) |
| `23514` | A value is outside the allowed list or length |
| `P0001` | A rule refused it, such as a full session. Read `error.message` |

## Not available yet

Account deletion, data download, the yearly account pause and notifications sending.
