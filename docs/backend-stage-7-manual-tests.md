# Backend stage 7 · In-app notifications

Use a staging build with migrations through `20261128124440_portal_notifications.sql`.
Use an active non-demo doctor, two fictional onboarded patients, and separate
browser profiles. Earlier events do not populate the inbox retroactively.

1. Sign in as Patient A and Doctor A. Open the bell in each portal. A new
   account shows **No notifications yet**.
2. Have Doctor A publish a future slot and Patient A book it. Open the bell
   in both profiles. Each should receive one unread **Appointment booked**
   item. Patient B should receive none. The bell refreshes when opened, when
   its window regains focus, and every 45 seconds in a visible tab.
3. As Patient A, click the notification. It should mark the item read,
   reduce the badge count, and take you to the corresponding booking in
   **My appointments**. Reload the portal and verify the read status persists
   when you reopen the bell.
4. Cancel the booking before its start. Verify Patient A and Doctor A each
   get one **Appointment cancelled** item. Selecting the item should show the
   cancelled booking. Repeat a booking or cancellation request with the
   same identifiers and verify no duplicate notification.
5. On a separate attended test booking, save a consultation draft. No
   notification should appear. Sign and publish the summary. Patient A
   should receive **Consultation summary available**. Open the notification
   and then **View consultation summary** on that booking.
6. Issue a fictional lab order and have Patient A submit a scanned test
   report. Doctor A should receive **Lab report submitted for review** and
   be taken to the attended booking under **Consultations** when opening it.
   Publish the result review. Patient A should receive **Lab result review
   available**. The inbox should display generic event titles without report
   content or patient details.
7. Click **Mark all as read** as Patient A. Verify the badge clears, items
   remain visible, and Doctor A's unread state is unchanged. On mobile,
   open the bell and check that the panel stays inside the viewport. On
   desktop, open the bell with the keyboard and close it with **Escape**.
8. Open `/api/notifications` while signed out and expect HTTP 401. In a
   controlled staging test, try marking Patient A's notification read as
   Patient B using the API. Expect HTTP 404 and no change to Patient A's
   unread count.

This stage sends updates inside the portal. Email and timed reminders require
a configured provider and a separate delivery worker. Urgent escalation and
provider routing are separate workflows.
